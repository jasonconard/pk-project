/**
 * The fights' sounds, each one built for what it tells (a blade, an arrow, fire, ice…) rather than a few notes:
 * noise through filters that move, tones that slide, ringing metal, crackles. Like the lightning strike (sfx.ts),
 * never twice quite the same. Made on the fly, no file. Each maker plays its sound now and returns its length (s).
 */
export type SoundMaker = (
  ctx: BaseAudioContext,
  out: AudioNode,
  pitch: number
) => number;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** 3 s of noise, made once: white (a clap), or brown (a deep rumble: each sample a small step from the last). */
const noises = new Map<string, AudioBuffer>();

export function noise(
  ctx: BaseAudioContext,
  kind: "white" | "brown"
): AudioBuffer {
  const key = `${kind}-${ctx.sampleRate}`;
  let buffer = noises.get(key);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === "white") {
        data[i] = white;
      } else {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
    }
    noises.set(key, buffer);
  }
  return buffer;
}

/** A loudness that rises in `attack` seconds then dies away until the end. */
function envelope(
  ctx: BaseAudioContext,
  at: number,
  len: number,
  level: number,
  attack: number
): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + Math.min(attack, len * 0.8));
  gain.gain.exponentialRampToValueAtTime(0.001, at + len);
  return gain;
}

/** A frequency that goes from one value to another (through a third one on the way, if any). */
function slide(
  param: AudioParam,
  at: number,
  len: number,
  from: number,
  to = from,
  via?: number
): void {
  param.setValueAtTime(from, at);
  if (via) {
    param.exponentialRampToValueAtTime(via, at + len * 0.4);
  }
  if (via || to !== from) {
    param.exponentialRampToValueAtTime(to, at + len);
  }
}

interface Hiss {
  at: number;
  len: number;
  level: number;
  /** The filter's frequency: from, to (and through `via`). */
  from: number;
  to?: number;
  via?: number;
  type?: BiquadFilterType;
  q?: number;
  kind?: "white" | "brown";
  attack?: number;
}

/** Noise through a filter that moves: a whoosh, a hiss, a roar, a thud's body. */
function hiss(ctx: BaseAudioContext, out: AudioNode, o: Hiss): void {
  const source = ctx.createBufferSource();
  source.buffer = noise(ctx, o.kind ?? "white");
  const filter = ctx.createBiquadFilter();
  filter.type = o.type ?? "bandpass";
  filter.Q.value = o.q ?? 1;
  slide(filter.frequency, o.at, o.len, o.from, o.to, o.via);
  source
    .connect(filter)
    .connect(envelope(ctx, o.at, o.len, o.level, o.attack ?? 0.005))
    .connect(out);
  source.start(o.at, Math.random() * 2, o.len + 0.05);
}

interface Tone {
  at: number;
  len: number;
  level: number;
  from: number;
  to?: number;
  wave?: OscillatorType;
  attack?: number;
  /** A quiver: how fast (Hz) and how wide (Hz). */
  vibrato?: { rate: number; depth: number };
  /** A low-pass that closes (or opens) on a harsh wave. */
  lowpass?: { from: number; to: number };
}

/** A tone that slides: a thump, a bell's note, a string. */
function tone(ctx: BaseAudioContext, out: AudioNode, o: Tone): void {
  const osc = ctx.createOscillator();
  osc.type = o.wave ?? "sine";
  slide(osc.frequency, o.at, o.len, o.from, o.to);
  if (o.vibrato) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = o.vibrato.rate;
    const depth = ctx.createGain();
    depth.gain.value = o.vibrato.depth;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(o.at);
    lfo.stop(o.at + o.len + 0.05);
  }
  let last: AudioNode = osc;
  if (o.lowpass) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    slide(filter.frequency, o.at, o.len, o.lowpass.from, o.lowpass.to);
    last = osc.connect(filter);
  }
  last
    .connect(envelope(ctx, o.at, o.len, o.level, o.attack ?? 0.004))
    .connect(out);
  osc.start(o.at);
  osc.stop(o.at + o.len + 0.05);
}

/** Metal or glass ringing: several pure tones that do not line up, the high ones dying first. */
function ring(
  ctx: BaseAudioContext,
  out: AudioNode,
  at: number,
  len: number,
  base: number,
  partials: [ratio: number, level: number][]
): void {
  for (const [i, [ratio, level]] of partials.entries()) {
    tone(ctx, out, {
      at,
      len: len / (1 + i * 0.45),
      level,
      from: base * ratio * rand(0.995, 1.005),
      attack: 0.002,
    });
  }
}

/**
 * Crackling at random moments, like the weather's embers: tiny clicks of bright noise, and now and then a deeper
 * pop (`pops`: their share, 0 to 1).
 */
function crackle(
  ctx: BaseAudioContext,
  out: AudioNode,
  o: {
    at: number;
    len: number;
    count: number;
    level: number;
    from: number;
    pops?: number;
  }
): void {
  for (let i = 0; i < o.count; i++) {
    const pop = Math.random() < (o.pops ?? 0);
    const at = o.at + rand(0, o.len);
    const len = pop ? rand(0.03, 0.06) : rand(0.006, 0.02);
    const source = ctx.createBufferSource();
    source.buffer = noise(ctx, "white");
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = pop ? rand(600, 1200) : o.from * rand(0.6, 1.7);
    band.Q.value = pop ? 2 : 1;
    const gain = ctx.createGain();
    // (no rise: a click starts at once)
    gain.gain.setValueAtTime(o.level * (pop ? 1.6 : rand(0.4, 1)), at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + len);
    source.connect(band).connect(gain).connect(out);
    source.start(at, Math.random() * 2, len + 0.02);
  }
}

/** One thick bubble popping, like the poisoned weather's: a muffled tone sliding up. */
function blop(
  ctx: BaseAudioContext,
  out: AudioNode,
  at: number,
  freq: number,
  len: number,
  level: number
): void {
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(freq * rand(2, 3.2), at + len);
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 1200;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + len * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.001, at + len);
  osc.connect(lowpass).connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + len + 0.02);
}

/**
 * A sound maker with its start time and its pitch (a little different each time). `level` evens the sounds out:
 * measured so that each one peaks where it should (a heavy blow above a blade, a miss well under).
 */
function maker(
  length: number,
  level: number,
  build: (ctx: BaseAudioContext, out: AudioNode, t: number, p: number) => void
): SoundMaker {
  return (ctx, out, pitch) => {
    const gain = ctx.createGain();
    gain.gain.value = level;
    gain.connect(out);
    build(ctx, gain, ctx.currentTime + 0.01, pitch * rand(0.95, 1.05));
    return length;
  };
}

export const FIGHT_SOUNDS: Record<string, SoundMaker> = {
  // A blade: a thin whistle through the air, then the cut, sharp and dry (no ringing: it is not a pipe)
  slash: maker(0.3, 0.7, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.11,
      level: 0.5,
      from: 2200 * p,
      to: 7500 * p,
      q: 3,
      attack: 0.05,
    });
    const cut = t + 0.08;
    // (the edge: a very short, very bright tear)
    hiss(ctx, out, {
      at: cut,
      len: 0.07,
      level: 1.3,
      from: 9000 * p,
      to: 3500 * p,
      q: 1.2,
      attack: 0.002,
    });
    hiss(ctx, out, {
      at: cut,
      len: 0.035,
      level: 1,
      from: 5500 * p,
      type: "highpass",
      attack: 0.001,
    });
    // (what it cuts: a short dull tear under it)
    hiss(ctx, out, {
      at: cut + 0.01,
      len: 0.09,
      level: 0.7,
      from: 1100 * p,
      to: 500 * p,
      q: 0.8,
      attack: 0.003,
    });
  }),

  // A wide swing, slower and deeper, then a blow that shakes
  heavy: maker(0.6, 0.6, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.2,
      level: 0.7,
      from: 400 * p,
      via: 2200 * p,
      to: 600 * p,
      q: 1.5,
      attack: 0.08,
    });
    const blow = t + 0.17;
    tone(ctx, out, { at: blow, len: 0.32, level: 1.3, from: 150 * p, to: 38 });
    hiss(ctx, out, {
      at: blow,
      len: 0.35,
      level: 1.6,
      from: 1400 * p,
      to: 180,
      type: "lowpass",
      kind: "brown",
    });
    hiss(ctx, out, {
      at: blow,
      len: 0.07,
      level: 0.8,
      from: 1800 * p,
      type: "highpass",
    });
    ring(ctx, out, blow, 0.25, 900 * p, [
      [1, 0.2],
      [1.41, 0.15],
      [2.2, 0.1],
    ]);
  }),

  // A plain blow: a fist, a paw, a club
  hit: maker(0.2, 0.8, (ctx, out, t, p) => {
    tone(ctx, out, { at: t, len: 0.14, level: 1.1, from: 200 * p, to: 60 });
    hiss(ctx, out, {
      at: t,
      len: 0.09,
      level: 0.9,
      from: 1400 * p,
      to: 500 * p,
    });
    hiss(ctx, out, {
      at: t,
      len: 0.12,
      level: 0.8,
      from: 600 * p,
      type: "lowpass",
      kind: "brown",
    });
  }),

  // The string, the arrow whistling, then it stuck in and quivering
  arrow: maker(0.42, 0.9, (ctx, out, t, p) => {
    tone(ctx, out, {
      at: t,
      len: 0.12,
      level: 0.5,
      from: 240 * p,
      to: 170 * p,
      wave: "triangle",
      vibrato: { rate: 38, depth: 25 },
    });
    hiss(ctx, out, {
      at: t + 0.02,
      len: 0.2,
      level: 1.2,
      from: 4200 * p,
      to: 2000 * p,
      q: 9,
      attack: 0.02,
    });
    hiss(ctx, out, {
      at: t + 0.02,
      len: 0.2,
      level: 0.3,
      from: 2500 * p,
      to: 1200 * p,
      q: 2,
      attack: 0.02,
    });
    const stuck = t + 0.22;
    tone(ctx, out, {
      at: stuck,
      len: 0.09,
      level: 0.9,
      from: 320 * p,
      to: 110,
    });
    hiss(ctx, out, {
      at: stuck,
      len: 0.05,
      level: 0.8,
      from: 1500 * p,
      type: "lowpass",
    });
    tone(ctx, out, {
      at: stuck,
      len: 0.16,
      level: 0.15,
      from: 620 * p,
      to: 560 * p,
      wave: "triangle",
      vibrato: { rate: 30, depth: 40 },
    });
  }),

  // A blow stopped: metal on metal
  guard: maker(0.6, 0.45, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.03,
      level: 0.9,
      from: 3000 * p,
      type: "highpass",
    });
    ring(ctx, out, t, 0.55, rand(880, 1040) * p, [
      [1, 0.5],
      [2.76, 0.35],
      [5.4, 0.22],
      [8.93, 0.12],
    ]);
    tone(ctx, out, { at: t, len: 0.08, level: 0.6, from: 160 * p, to: 90 });
  }),

  // Through the air, nothing touched
  miss: maker(0.25, 2.3, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.22,
      level: 0.6,
      from: 2600 * p,
      to: 700 * p,
      q: 1.2,
      attack: 0.06,
    });
  }),

  // Soft bells going up, a warm note under them, a shimmer
  heal: maker(1, 1.2, (ctx, out, t, p) => {
    for (const [i, freq] of [784, 988, 1175, 1568].entries()) {
      const at = t + i * 0.085;
      tone(ctx, out, {
        at,
        len: 0.55,
        level: 0.4,
        from: freq * p,
        attack: 0.01,
      });
      tone(ctx, out, { at, len: 0.35, level: 0.1, from: freq * 2 * p });
    }
    tone(ctx, out, {
      at: t,
      len: 0.8,
      level: 0.15,
      from: 392 * p,
      wave: "triangle",
      attack: 0.2,
    });
    hiss(ctx, out, {
      at: t + 0.1,
      len: 0.7,
      level: 0.12,
      from: 6000,
      type: "highpass",
      attack: 0.25,
    });
  }),

  // Strength rising, then it shines
  boost: maker(0.85, 1.2, (ctx, out, t, p) => {
    tone(ctx, out, {
      at: t,
      len: 0.38,
      level: 0.5,
      from: 220 * p,
      to: 660 * p,
      wave: "triangle",
      attack: 0.03,
    });
    tone(ctx, out, {
      at: t + 0.06,
      len: 0.36,
      level: 0.35,
      from: 330 * p,
      to: 990 * p,
      wave: "triangle",
      attack: 0.03,
    });
    hiss(ctx, out, {
      at: t,
      len: 0.4,
      level: 0.35,
      from: 600 * p,
      to: 4000 * p,
      q: 3,
      attack: 0.3,
    });
    ring(ctx, out, t + 0.38, 0.45, 1320 * p, [
      [1, 0.4],
      [1.5, 0.3],
      [2, 0.2],
    ]);
  }),

  // A burst of flames: the roar swells and falls, the fire crackles all along and a little after
  fire: maker(1.2, 1.2, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.75,
      level: 1.7,
      from: 300 * p,
      via: 2600 * p,
      to: 500 * p,
      type: "lowpass",
      kind: "brown",
      attack: 0.12,
    });
    hiss(ctx, out, {
      at: t,
      len: 0.6,
      level: 0.4,
      from: 700 * p,
      via: 2400 * p,
      to: 900 * p,
      q: 0.8,
      attack: 0.1,
    });
    tone(ctx, out, {
      at: t,
      len: 0.5,
      level: 0.5,
      from: 95 * p,
      to: 50,
      attack: 0.05,
    });
    crackle(ctx, out, {
      at: t + 0.03,
      len: 0.7,
      count: 34,
      level: 0.9,
      from: 3500,
      pops: 0.25,
    });
    crackle(ctx, out, {
      at: t + 0.7,
      len: 0.4,
      count: 9,
      level: 0.6,
      from: 3500,
      pops: 0.2,
    });
  }),

  // Ice forming at once: a crack, glass notes, a cold hiss
  ice: maker(0.6, 0.7, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.04,
      level: 1,
      from: 5000,
      type: "highpass",
      attack: 0.001,
    });
    for (let i = 0; i < 5; i++) {
      tone(ctx, out, {
        at: t + rand(0, 0.14),
        len: rand(0.18, 0.4),
        level: rand(0.12, 0.25),
        from: rand(2200, 5200) * p,
        attack: 0.002,
      });
    }
    ring(ctx, out, t, 0.5, 2640 * p, [
      [1, 0.3],
      [1.34, 0.2],
      [1.83, 0.15],
    ]);
    hiss(ctx, out, {
      at: t + 0.03,
      len: 0.35,
      level: 0.25,
      from: 4500,
      to: 7000,
      type: "highpass",
      attack: 0.05,
    });
    crackle(ctx, out, {
      at: t + 0.1,
      len: 0.3,
      count: 6,
      level: 0.3,
      from: 6000,
    });
  }),

  // A gust that swells and whistles, two blades of air in it
  wind: maker(0.9, 1.6, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.85,
      level: 1.1,
      from: 500 * p,
      via: 1900 * p,
      to: 700 * p,
      q: 1.4,
      attack: 0.3,
    });
    hiss(ctx, out, {
      at: t,
      len: 0.8,
      level: 0.5,
      from: 1300 * p,
      via: 2700 * p,
      to: 1500 * p,
      q: 10,
      attack: 0.35,
    });
    for (const at of [0.3, 0.45]) {
      hiss(ctx, out, {
        at: t + at,
        len: 0.12,
        level: 0.6,
        from: 3000 * p,
        to: 900 * p,
        q: 3,
        attack: 0.03,
      });
    }
  }),

  // The ground rumbles, rocks hit one after the other, gravel falls
  earth: maker(0.75, 0.9, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.7,
      level: 2.5,
      from: 500 * p,
      to: 200,
      type: "lowpass",
      kind: "brown",
      attack: 0.05,
    });
    const rocks = [0, rand(0.12, 0.2), rand(0.28, 0.4)];
    for (const [i, at] of rocks.entries()) {
      tone(ctx, out, {
        at: t + at,
        len: 0.25,
        level: 1.1 * (1 - 0.25 * i),
        from: rand(70, 95) * p,
        to: 38,
      });
      hiss(ctx, out, {
        at: t + at,
        len: 0.08,
        level: 0.6,
        from: rand(500, 900) * p,
      });
    }
    crackle(ctx, out, {
      at: t + 0.05,
      len: 0.6,
      count: 12,
      level: 0.45,
      from: 1400,
    });
  }),

  // A ray rising, then a bright chord that hangs
  light: maker(1.1, 1, (ctx, out, t, p) => {
    tone(ctx, out, {
      at: t,
      len: 0.22,
      level: 0.3,
      from: 700 * p,
      to: 3000 * p,
      attack: 0.05,
    });
    const shine = t + 0.18;
    for (const freq of [1760, 2217, 2637, 3520]) {
      tone(ctx, out, {
        at: shine,
        len: 0.9,
        level: 0.22,
        from: freq * p * rand(0.997, 1.003),
        attack: 0.01,
      });
    }
    hiss(ctx, out, {
      at: shine,
      len: 0.6,
      level: 0.15,
      from: 7000,
      type: "highpass",
      attack: 0.02,
    });
  }),

  // Something heavy and wrong coming down: two voices out of tune sinking, a breath
  dark: maker(1, 0.9, (ctx, out, t, p) => {
    for (const freq of [196, 207]) {
      tone(ctx, out, {
        at: t,
        len: 0.9,
        level: 0.5,
        from: freq * p,
        to: (freq / 3) * p,
        wave: "sawtooth",
        attack: 0.25,
        lowpass: { from: 900, to: 200 },
      });
    }
    tone(ctx, out, { at: t, len: 0.9, level: 0.7, from: 55 * p, attack: 0.3 });
    hiss(ctx, out, {
      at: t,
      len: 0.8,
      level: 0.5,
      from: 500 * p,
      to: 250 * p,
      q: 4,
      attack: 0.3,
    });
  }),

  // Thick bubbles, like the poisoned weather's: a big one, a gurgle of small ones, a big one again
  poison: maker(0.9, 1, (ctx, out, t, p) => {
    blop(ctx, out, t, rand(110, 200) * p, rand(0.12, 0.2), 1);
    let at = t + rand(0.12, 0.18);
    for (let i = Math.floor(rand(5, 8)); i > 0; i--) {
      blop(ctx, out, at, rand(220, 520) * p, rand(0.05, 0.1), rand(0.4, 0.8));
      at += rand(0.04, 0.12);
    }
    blop(ctx, out, at + 0.03, rand(110, 200) * p, rand(0.12, 0.2), 0.9);
    hiss(ctx, out, {
      at: t,
      len: 0.7,
      level: 0.08,
      from: 2600 * p,
      to: 1800 * p,
      q: 2,
      attack: 0.15,
    });
  }),

  // A spell without an element: sparks climbing a scale, a shimmer after
  magic: maker(0.8, 1.8, (ctx, out, t, p) => {
    for (const [i, freq] of [880, 1047, 1319, 1568, 1760, 2093].entries()) {
      tone(ctx, out, {
        at: t + i * 0.05,
        len: 0.25,
        level: 0.28,
        from: freq * p,
        wave: "triangle",
      });
    }
    tone(ctx, out, {
      at: t,
      len: 0.35,
      level: 0.2,
      from: 500 * p,
      to: 2400 * p,
      attack: 0.1,
    });
    hiss(ctx, out, {
      at: t + 0.2,
      len: 0.5,
      level: 0.12,
      from: 5000,
      type: "highpass",
      attack: 0.1,
    });
  }),

  // An enemy gone in a puff: the air closes on it, a voice falling away
  defeat: maker(0.5, 1.2, (ctx, out, t, p) => {
    hiss(ctx, out, {
      at: t,
      len: 0.45,
      level: 0.9,
      from: 3500 * p,
      to: 250,
      type: "lowpass",
      attack: 0.01,
    });
    tone(ctx, out, {
      at: t,
      len: 0.4,
      level: 0.5,
      from: 520 * p,
      to: 70,
      wave: "triangle",
      vibrato: { rate: 22, depth: 30 },
    });
  }),
};

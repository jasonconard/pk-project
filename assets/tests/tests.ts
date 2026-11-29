import { TestPreset } from '../../app/modules/game/shared/model/test-preset';
import { WeatherType } from '../../app/modules/game/shared/weather/Weather';

/**
 * The tests the game comes with (Debug → Mode test), until the browser keeps its own list. « Tout pour tester » fills
 * every screen of the game's menu: a team of two with one member hurt and poisoned, every kind of item in the bag,
 * money, a link with a team member and one with a villager.
 */
export const CODE_TESTS: TestPreset[] = [
  {
    id: 'test-everything',
    name: 'Tout pour tester',
    map: 'world',
    pos: { x: 0, z: 0 },
    day: 0,
    moment: 'morning',
    weather: WeatherType.NEUTRAL,
    variables: {},
    team: ['ch-hugo', 'ch-jason'],
    levels: { 'ch-hugo': 6, 'ch-jason': 5 },
    // (a share of the bars, and states: what a potion, a remedy and the Soin skill are for)
    hurt: {
      'ch-hugo': { hp: 0.4, mp: 0.5, states: ['st-poison'] },
      'ch-jason': { hp: 0.75 },
    },
    items: {
      'it-potion': 5,
      'it-remedy': 2,
      'it-strength-seed': 1,
      'it-fire-crystal': 2,
      'it-short-sword': 1,
      'it-short-bow': 1,
      'it-wood-shield': 1,
      'it-ice-amulet': 1,
      'it-miner-helmet': 1,
      'it-prism-core': 1,
      'it-rusty-key': 1,
      'it-hoe': 1,
      'it-watering-can': 1,
      'it-music-box': 1,
      'it-crystal-shard': 3,
      'it-raw-ore': 2,
      'it-seed-lunelle': 4,
      'it-seed-braisepomme': 2,
      'it-lunelle': 1,
      'it-braisepomme': 2,
    },
    money: 1250,
    links: { 'ch-jason': 3, 'npc-bernard': 4 },
    cutscenesSeen: [],
  },
];

// The whole game state in one place: the day clock, coins, gear tiers,
// bait stock, the creel (unsold catch), the collection log with records,
// and the live cast/bite/reel machine. Rendering reads this; input and
// the update loop in main.js write it.

import { SPECIES } from './species.js';
import { RODS, REELS, LINES, baitById } from './gear.js';

export const DAY_START_HOUR = 6;
export const DAY_END_HOUR = 22;
export const DAY_TARGET_COINS = 600;

export function newGame() {
  const log = {};
  for (const sp of SPECIES) log[sp.id] = { caught: 0, bestKg: 0 };
  return {
    screen: 'title', // title | play | help | pause | dayend
    overlay: null,   // null | shop | log
    day: 1,
    hour: 17.4, // late afternoon: the first cast is a sunset cast
    coins: 120,
    spotId: 'estuary',
    gear: { rod: 0, reel: 0, line: 0 },
    baitId: 'worm',
    baitStock: { worm: Infinity, shrimp: 3, glow: 0, royal: 0 },
    creel: [], // specimens not yet sold: {speciesId, kg, value, giant}
    log,
    catchCount: 0,
    dayEarned: 0,
    bestCatch: null,
    message: '',
    messageT: 0,
    // live fishing machine
    phase: 'idle', // idle | charging | casting | waiting | bite | reeling | landed
    power: 0,
    powerDir: 1,
    bobber: null, // {x, y, tx, ty, t, depth}
    biteTimer: 0,
    nibbleTimer: 0,
    biteWindow: 0,
    hooked: null, // {specimen, species, dist, maxDist, tension, strain, mood, moodT, stamina, x, y, leapT}
    landed: null, // specimen just caught, for the catch card
    landedT: 0,
    splash: [], // particles {x,y,vx,vy,t,life,r}
    ripples: [], // {x,y,t}
    time: 0,
    reelClickT: 0,
    strainSfxT: 0,
  };
}

export function rodOf(state) { return RODS[state.gear.rod]; }
export function reelOf(state) { return REELS[state.gear.reel]; }
export function lineOf(state) { return LINES[state.gear.line]; }
export function baitOf(state) { return baitById(state.baitId); }

export function creelValue(state) {
  return state.creel.reduce((sum, f) => sum + f.value, 0);
}

export function speciesDiscovered(state) {
  return SPECIES.filter((sp) => state.log[sp.id].caught > 0).length;
}

export function clockLabel(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function setMessage(state, text, seconds = 2.6) {
  state.message = text;
  state.messageT = seconds;
}

// Record a landed fish: creel, collection log, records, catch counter.
export function recordCatch(state, specimen) {
  state.creel.push(specimen);
  state.catchCount += 1;
  const entry = state.log[specimen.speciesId];
  const isRecord = specimen.kg > entry.bestKg;
  entry.caught += 1;
  if (isRecord) entry.bestKg = specimen.kg;
  if (!state.bestCatch || specimen.value > state.bestCatch.value) state.bestCatch = specimen;
  return isRecord;
}

// Sell everything in the creel at the shop counter.
export function sellCreel(state) {
  const value = creelValue(state);
  const count = state.creel.length;
  state.coins += value;
  state.dayEarned += value;
  state.creel = [];
  return { value, count };
}

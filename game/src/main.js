// Duskwater Angler — the game loop and the fishing machine.
//
// The loop of play: charge a cast (power picks shallow / mid / the deep
// drop), wait out the nibbles, strike on the real bite, then fight the fish
// home by reading its moods — wind in while it is calm, give line when it
// surges or thrashes, and never let the tension sit in the red. Landed fish
// fill the creel and the collection log; the shop turns them into better
// rod, reel, line and bait; the clock turns dawn into the legendary dusk.

import { newGame, recordCatch, sellCreel, setMessage, rodOf, reelOf, lineOf, baitOf, DAY_END_HOUR } from './state.js';
import { SPECIES, speciesById, pickSpecies, rollSpecimen, RARITY } from './species.js';
import { SPOTS, spotById, timeForHour, spotActivity } from './spots.js';
import { BAITS } from './gear.js';
import { drawScene, rodTip, PANEL_X, HORIZON } from './scene.js';
import { drawSidePanel, drawPowerMeter, drawTensionBar, drawBiteShout, drawPromptBanner, drawLandedCard, drawMessage } from './hud.js';
import { drawTitle, drawHelp, drawPause, drawShop, drawLog, drawDayEnd, shopRows } from './overlays.js';
import { attachInput } from './input.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

// Seeded randomness so screenshot setups and play-tests are reproducible.
let seed = Number(params.get('seed') || 7) >>> 0;
function rand() {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const state = newGame();
state.dayCatch = 0;
let holding = false;
let hiddenFish = null; // species chosen when the bobber lands

function splash(x, y, count, power = 1) {
  for (let i = 0; i < count; i++) {
    state.splash.push({
      x, y,
      vx: (rand() - 0.5) * 190 * power,
      vy: -(60 + rand() * 190) * power,
      t: 0, life: 0.55 + rand() * 0.5, r: 2 + rand() * 4,
    });
  }
  state.ripples.push({ x, y: y + 4, t: 0 });
}

function advanceClock(hours) {
  state.hour += hours;
  if (state.hour >= DAY_END_HOUR && state.screen === 'play' && state.phase === 'idle') {
    state.screen = 'dayend';
  }
}

function depthForPower(power) {
  if (power < 0.38) return 'shallow';
  if (power < 0.72) return 'mid';
  return 'deep';
}

function startCharge() {
  if (state.phase !== 'idle') return;
  state.phase = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

function releaseCast() {
  if (state.phase !== 'charging') return;
  const power = Math.max(0.12, state.power);
  const rod = rodOf(state);
  const targetX = 400 + power * 520 * Math.min(1.06, rod.cast);
  const targetY = HORIZON + 66 + power * 128;
  const tip = rodTip(state);
  state.bobber = { x: tip.x, y: tip.y, sx: tip.x, sy: tip.y, tx: Math.min(952, targetX), ty: targetY, t: 0, depth: depthForPower(power), power };
  state.phase = 'casting';
  // bait is spent on the cast
  const bait = baitOf(state);
  if (state.baitStock[state.baitId] !== Infinity) {
    state.baitStock[state.baitId] -= 1;
    if (state.baitStock[state.baitId] <= 0) {
      setMessage(state, `Out of ${bait.name} — back to garden worms.`);
      state.baitId = 'worm';
    }
  }
  sfx.cast();
  advanceClock(0.4);
}

function bobberLands() {
  const b = state.bobber;
  b.x = b.tx; b.y = b.ty;
  state.phase = 'waiting';
  splash(b.x, b.y, 16, 0.8);
  sfx.plop();
  const time = timeForHour(state.hour);
  const bait = baitOf(state);
  hiddenFish = pickSpecies({
    spotId: state.spotId, timeId: time.id, depth: b.depth,
    bait, luck: lineOf(state).luck, rand,
  });
  const activity = spotActivity(state.spotId, time.id, SPECIES);
  const base = 7.5 - activity * 0.85;
  state.biteTimer = Math.max(1.6, (base * (0.55 + rand() * 0.9)) / bait.biteSpeed);
  state.nibbleTimer = 0.7 + rand() * 1.1;
}

function strike() {
  if (state.phase === 'bite') {
    const specimen = rollSpecimen(hiddenFish, rand);
    const dist = 16 + state.bobber.power * 34;
    state.hooked = {
      specimen, dist, maxDist: dist, tension: 34, strain: 0,
      mood: 'calm', moodT: 1.6 + rand() * 1.6, leapT: 0,
      x: state.bobber.x, y: state.bobber.y + 16,
    };
    state.phase = 'reeling';
    splash(state.bobber.x, state.bobber.y, 26, 1.2);
    sfx.hook();
    setMessage(state, `Hooked! Something ${RARITY[hiddenFish.rarity].label.toLowerCase()} is on…`);
  } else if (state.phase === 'waiting') {
    // struck at a nibble: the fish spooks, reel in empty
    state.phase = 'idle';
    state.bobber = null;
    hiddenFish = null;
    setMessage(state, 'Too soon — that was only a nibble. It spooked.');
    sfx.denied();
  }
}

function landFish() {
  const hk = state.hooked;
  const isRecord = recordCatch(state, hk.specimen);
  state.dayCatch += 1;
  state.landed = hk.specimen;
  state.landedT = 2.6;
  state.phase = 'landed';
  state.hooked = null;
  state.bobber = null;
  splash(360, 500, 34, 1.3);
  sfx.caught(speciesById(hk.specimen.speciesId).rarity);
  if (isRecord && state.log[hk.specimen.speciesId].caught > 1) {
    setMessage(state, 'New personal record for the log!');
  }
  advanceClock(0.25);
}

function snapLine() {
  const hk = state.hooked;
  splash(hk.x, hk.y, 22, 1);
  sfx.snap();
  setMessage(state, `The line snapped! The ${speciesById(hk.specimen.speciesId).name} is gone…`, 3.4);
  state.hooked = null;
  state.bobber = null;
  state.phase = 'idle';
  advanceClock(0.2);
}

function updateReeling(dt) {
  const hk = state.hooked;
  const sp = speciesById(hk.specimen.speciesId);
  const fight = sp.fight * (0.8 + hk.specimen.kg / Math.max(4, sp.maxKg));
  // mood cycle: calm windows to wind in, surges and thrashes to respect
  hk.moodT -= dt;
  if (hk.moodT <= 0) {
    if (hk.mood === 'calm') {
      hk.mood = rand() < 0.62 ? 'surge' : 'thrash';
      hk.moodT = hk.mood === 'surge' ? 1.3 + rand() * 0.9 : 0.9 + rand() * 0.6;
      if (hk.mood === 'surge' && rand() < 0.55) hk.leapT = 0.62;
      splash(hk.x, hk.y - 6, 18, 1.1);
      sfx.splash();
    } else {
      hk.mood = 'calm';
      hk.moodT = (2.0 + rand() * 1.8) / Math.max(0.6, fight);
    }
  }
  const moodPush = hk.mood === 'surge' ? 2.1 : hk.mood === 'thrash' ? 1.55 : 1;
  if (holding) {
    hk.tension += (24 + fight * 17) * moodPush * dt / lineOf(state).hold;
    const wind = reelOf(state).wind * Math.max(1.6, 6.4 - fight * 2.1);
    hk.dist -= wind * dt * (hk.mood === 'calm' ? 1 : 0.32);
    state.reelClickT -= dt;
    if (state.reelClickT <= 0) { sfx.reelClick(); state.reelClickT = 0.09; }
  } else {
    hk.tension -= 42 * dt;
    if (hk.mood === 'surge') hk.dist += fight * 3.4 * dt;
    else if (hk.mood === 'thrash') hk.dist += fight * 1.4 * dt;
  }
  hk.tension = Math.max(4, Math.min(112, hk.tension));
  if (hk.tension > 92) {
    hk.strain += dt / (1.7 * lineOf(state).hold);
    state.strainSfxT -= dt;
    if (state.strainSfxT <= 0) { sfx.strain(); state.strainSfxT = 0.34; }
    if (hk.strain >= 1) { snapLine(); return; }
  } else {
    hk.strain = Math.max(0, hk.strain - dt * 0.5);
  }
  hk.dist = Math.min(hk.maxDist * 1.25, hk.dist);
  // fish position: distance maps across the water, leaps arc out of it
  const frac = hk.dist / hk.maxDist;
  hk.x = 352 + frac * (state.bobber ? state.bobber.tx - 352 : 520);
  const baseY = 512 + Math.sin(state.time * 5.2) * 7 + frac * 40;
  if (hk.leapT > 0) {
    hk.leapT -= dt;
    const p = 1 - Math.max(0, hk.leapT) / 0.62;
    hk.y = baseY - Math.sin(p * Math.PI) * 128;
    if (hk.leapT <= 0) splash(hk.x, baseY, 24, 1.2);
  } else {
    hk.y = baseY;
    if (rand() < dt * 2.2) state.ripples.push({ x: hk.x, y: hk.y + 12, t: 0 });
  }
  if (hk.dist <= 1.6) landFish();
}

function update(dt) {
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  for (const p of state.splash) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
  }
  state.splash = state.splash.filter((p) => p.t < p.life);
  for (const r of state.ripples) r.t += dt;
  state.ripples = state.ripples.filter((r) => r.t < 1.5);
  if (state.screen !== 'play' || state.overlay) return;

  if (state.phase === 'charging') {
    state.power += state.powerDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.phase === 'casting') {
    const b = state.bobber;
    b.t += dt / 0.72;
    const p = Math.min(1, b.t);
    b.x = b.sx + (b.tx - b.sx) * p;
    b.y = b.sy + (b.ty - b.sy) * p - Math.sin(p * Math.PI) * 150;
    if (p >= 1) bobberLands();
  } else if (state.phase === 'waiting') {
    state.biteTimer -= dt;
    state.nibbleTimer -= dt;
    if (state.nibbleTimer <= 0 && state.biteTimer > 0.5) {
      state.nibbleTimer = 0.8 + rand() * 1.4;
      state.ripples.push({ x: state.bobber.x, y: state.bobber.y + 6, t: 0 });
      sfx.nibble();
    }
    if (state.biteTimer <= 0) {
      state.phase = 'bite';
      state.biteWindow = hiddenFish.rarity === 'legendary' || hiddenFish.rarity === 'epic' ? 0.85 : 1.1;
      splash(state.bobber.x, state.bobber.y, 20, 1);
      sfx.bite();
    }
  } else if (state.phase === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.phase = 'idle';
      state.bobber = null;
      hiddenFish = null;
      setMessage(state, 'It spat the hook… strike faster on the !');
      sfx.denied();
    }
  } else if (state.phase === 'reeling') {
    updateReeling(dt);
  } else if (state.phase === 'landed') {
    state.landedT -= dt;
    if (state.landedT <= 0) {
      state.phase = 'idle';
      state.landed = null;
      if (state.hour >= DAY_END_HOUR) state.screen = 'dayend';
    }
  }
}

function render() {
  drawScene(ctx, state);
  drawSidePanel(ctx, state);
  drawPromptBanner(ctx, state);
  drawMessage(ctx, state);
  drawPowerMeter(ctx, state);
  drawTensionBar(ctx, state);
  drawBiteShout(ctx, state);
  drawLandedCard(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'help') drawHelp(ctx, state);
  else if (state.screen === 'pause') drawPause(ctx, state);
  else if (state.screen === 'dayend') drawDayEnd(ctx, state);
  else if (state.overlay === 'shop') drawShop(ctx, state);
  else if (state.overlay === 'log') drawLog(ctx, state);
}

// ---- actions (shared by keyboard, mouse and the play-test hook) ----
const actions = {
  press() {
    if (state.screen === 'title') { state.screen = 'play'; return; }
    if (state.screen !== 'play' || state.overlay) return;
    holding = true;
    if (state.phase === 'idle') startCharge();
    else if (state.phase === 'bite' || state.phase === 'waiting') strike();
  },
  release() {
    holding = false;
    if (state.screen === 'play' && !state.overlay) releaseCast();
  },
  confirm() {
    if (state.screen === 'title') state.screen = 'play';
    else if (state.screen === 'dayend') {
      state.day += 1;
      state.hour = 6.3;
      state.dayEarned = 0;
      state.dayCatch = 0;
      state.screen = 'play';
      setMessage(state, `Day ${state.day} dawns over ${spotById(state.spotId).name}.`);
    }
  },
  spot(index) {
    if (state.screen !== 'play' || state.overlay) return;
    if (state.phase !== 'idle') { setMessage(state, 'Reel in before moving spots.'); return; }
    const spot = SPOTS[index];
    if (spot.id === state.spotId) return;
    state.spotId = spot.id;
    advanceClock(0.5);
    setMessage(state, `${spot.name} — ${spot.note}`, 3.6);
    sfx.ui();
  },
  toggleShop() {
    if (state.screen !== 'play') return;
    if (state.phase !== 'idle' && !state.overlay) { setMessage(state, 'Finish this cast first.'); return; }
    state.overlay = state.overlay === 'shop' ? null : 'shop';
    sfx.ui();
  },
  toggleLog() {
    if (state.screen !== 'play') return;
    state.overlay = state.overlay === 'log' ? null : 'log';
    sfx.ui();
  },
  toggleHelp() {
    if (state.screen === 'help') state.screen = state.helpFrom || 'play';
    else { state.helpFrom = state.screen === 'title' ? 'title' : 'play'; state.screen = 'help'; }
    sfx.ui();
  },
  pauseOrClose() {
    if (state.overlay) state.overlay = null;
    else if (state.screen === 'help') state.screen = state.helpFrom || 'play';
    else if (state.screen === 'play') state.screen = 'pause';
    else if (state.screen === 'pause') state.screen = 'play';
  },
  mute() { setMessage(state, toggleMute() ? 'Sound off (M)' : 'Sound on (M)'); },
  cycleBait() {
    const usable = BAITS.filter((b) => state.baitStock[b.id] === Infinity || state.baitStock[b.id] > 0);
    const i = usable.findIndex((b) => b.id === state.baitId);
    const next = usable[(i + 1) % usable.length];
    state.baitId = next.id;
    setMessage(state, `Bait: ${next.name}`);
    sfx.ui();
  },
  click(x, y) {
    if (state.screen === 'title') { state.screen = 'play'; return true; }
    if (state.overlay === 'shop') {
      for (const row of shopRows(state)) {
        if (x >= row.x && x <= row.x + row.w && y >= row.y && y <= row.y + row.h) {
          buyRow(row);
          return true;
        }
      }
      return true; // clicks inside the shop never cast
    }
    if (state.overlay === 'log') return true;
    if (x >= PANEL_X) return true; // panel clicks never cast
    return false;
  },
};

function buyRow(row) {
  if (row.kind === 'sell') {
    if (state.creel.length === 0) { sfx.denied(); return; }
    const { value, count } = sellCreel(state);
    setMessage(state, `Sold ${count} fish for ${value} coins.`);
    sfx.coin();
  } else if (row.kind === 'gear' && row.item) {
    if (state.coins < row.item.price) { setMessage(state, 'Not enough coins yet.'); sfx.denied(); return; }
    state.coins -= row.item.price;
    state.gear[row.trackId] = row.item.tier;
    setMessage(state, `${row.item.name} is yours.`);
    sfx.buy();
  } else if (row.kind === 'bait') {
    if (state.coins < row.bait.price) { setMessage(state, 'Not enough coins yet.'); sfx.denied(); return; }
    state.coins -= row.bait.price;
    state.baitStock[row.bait.id] = (state.baitStock[row.bait.id] || 0) + row.bait.perPack;
    state.baitId = row.bait.id;
    setMessage(state, `${row.bait.name} stocked and tied on.`);
    sfx.buy();
  }
}

attachInput(canvas, actions);

// ---- screenshot setups: real game state, posed for the camera ----
// ?shot=cover|shop|night|reel renders one rich, frozen frame of the actual
// game (same code paths a player reaches), for the entry screenshots.
function seedRichDay() {
  state.screen = 'play';
  state.coins = 486;
  state.catchCount = 17;
  state.dayCatch = 17;
  state.dayEarned = 342;
  const haul = [
    ['embertetra', 0.8, 54], ['brinebream', 2.4, 115], ['tidehunter', 4.6, 506],
    ['sunperch', 1.1, 24], ['gildedsturgeon', 9.8, 2548],
  ];
  state.creel = haul.map(([speciesId, kg, value]) => ({ speciesId, kg, value, giant: kg > 9 }));
  const logSeed = {
    mudminnow: [6, 0.5], sunperch: [4, 1.3], reedcarp: [3, 3.9], glassdarter: [2, 0.8],
    embertetra: [3, 1.0], fogpike: [1, 4.2], brinebream: [3, 3.0], lanterneel: [1, 2.6],
    coralgrouper: [1, 6.4], tidehunter: [2, 5.1], moonkoi: [1, 3.3], gildedsturgeon: [1, 9.8],
  };
  for (const [id, [caught, bestKg]] of Object.entries(logSeed)) state.log[id] = { caught, bestKg };
  state.gear = { rod: 1, reel: 1, line: 1 };
  state.baitStock = { worm: Infinity, shrimp: 4, glow: 3, royal: 1 };
  state.time = 12.34;
}

function setupShot(name) {
  seedRichDay();
  state.frozen = true;
  if (name === 'cover') {
    // sunset at the Ember Estuary, the Duskwater King leaping on the line
    state.spotId = 'estuary';
    state.hour = 18.6;
    state.baitId = 'royal';
    state.phase = 'reeling';
    state.bobber = { x: 838, y: 548, tx: 838, ty: 548, depth: 'deep', power: 0.92 };
    state.hooked = {
      specimen: { speciesId: 'duskwaterking', kg: 18.4, value: 11960, giant: true },
      dist: 24, maxDist: 47, tension: 63, strain: 0, mood: 'surge', moodT: 1,
      leapT: 0.34, x: 668, y: 398,
    };
    splash(668, 540, 30, 1.3);
    setMessage(state, 'THE DUSKWATER KING IS ON THE LINE!', 99);
  } else if (name === 'shop') {
    state.spotId = 'pier';
    state.hour = 10.2;
    state.overlay = 'shop';
    state.coins = 1240;
  } else if (name === 'night') {
    // Mistfall Lake after dark: the bite moment, lantern eel water
    state.spotId = 'lake';
    state.hour = 21.4;
    state.baitId = 'glow';
    state.phase = 'bite';
    state.bobber = { x: 716, y: 540, tx: 716, ty: 540, depth: 'deep', power: 0.8 };
    state.biteWindow = 0.9;
    splash(716, 540, 24, 1.1);
  } else if (name === 'reel') {
    // midday reef: a storm marlin surging, tension in the amber
    state.spotId = 'reef';
    state.hour = 13.1;
    state.baitId = 'shrimp';
    state.phase = 'reeling';
    state.bobber = { x: 884, y: 566, tx: 884, ty: 566, depth: 'deep', power: 0.88 };
    state.hooked = {
      specimen: { speciesId: 'stormmarlin', kg: 14.2, value: 2982, giant: false },
      dist: 31, maxDist: 46, tension: 84, strain: 0.38, mood: 'surge', moodT: 1,
      leapT: 0.4, x: 738, y: 452,
    };
    splash(738, 536, 26, 1.2);
  }
}

const shot = params.get('shot');
if (shot) setupShot(shot);

// Play-test / automation hook: the same actions the keyboard drives.
window.__duskwater = { state, actions, SPECIES, SPOTS };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) update(dt);
  else {
    // frozen screenshot frame: keep splashes/ripples posed, redraw only
    for (const p of state.splash) { p.t += dt * 0.35; p.x += p.vx * dt * 0.35; p.y += p.vy * dt * 0.35; p.vy += 620 * dt * 0.35; }
    for (const r of state.ripples) r.t += dt * 0.35;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

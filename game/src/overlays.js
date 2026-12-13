// Full-screen overlays drawn over the living scene: the title card, help,
// pause, the tackle shop (sell the creel, buy rod/reel/line tiers and bait
// packs — every row is clickable) and the collection log with all fourteen
// species, their records and what each is worth. The day-end summary closes
// the loop: haul, target, best catch, then tomorrow.

import { W, H } from './scene.js';
import { panel, text } from './hud.js';
import { SPECIES, RARITY } from './species.js';
import { SPOTS } from './spots.js';
import { GEAR_TRACKS, BAITS } from './gear.js';
import { creelValue, speciesDiscovered, DAY_TARGET_COINS } from './state.js';
import { drawFish } from './fish-art.js';

function dim(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(6,14,24,${alpha})`;
  ctx.fillRect(0, 0, W, H);
}

export function drawTitle(ctx, state) {
  dim(ctx, 0.34);
  const x = 190, y = 96, w = 620, h = 470;
  ctx.fillStyle = 'rgba(10,24,38,0.92)';
  panel(ctx, x, y, w, h, 26);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.stroke();
  text(ctx, 'DUSKWATER', x + w / 2, y + 74, 64, '#ffd9a0', 'center', '900');
  text(ctx, 'A N G L E R', x + w / 2, y + 122, 30, '#8fcbe8', 'center', '700');
  text(ctx, 'One dock, four waters, fourteen fish —', x + w / 2, y + 172, 21, '#e8f2f7', 'center', '600');
  text(ctx, 'and a legend that only rises at dusk.', x + w / 2, y + 202, 21, '#e8f2f7', 'center', '600');
  // a parade of the catch to come
  const parade = ['sunperch', 'embertetra', 'moonkoi', 'duskwaterking'];
  parade.forEach((id, i) => {
    const sp = SPECIES.find((s) => s.id === id);
    drawFish(ctx, sp, x + 110 + i * 138, y + 282, 104, 1, state.time, { phase: i * 1.7, wagSpeed: 5 });
  });
  const pulse = 0.75 + 0.25 * Math.sin(state.time * 3.4);
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER or click to cast off', x + w / 2, y + 366, 26, '#ffd23c', 'center', '900');
  ctx.globalAlpha = 1;
  text(ctx, 'Hold Space to charge · release to cast · strike on the !', x + w / 2, y + 408, 18, '#a8c4d4', 'center', '600');
  text(ctx, 'Reel in the green, give line on the surge. B shop · L log · H help', x + w / 2, y + 436, 18, '#a8c4d4', 'center', '600');
}

export function drawHelp(ctx, state) {
  dim(ctx, 0.62);
  const x = 250, y = 74, w = 780, h = 572;
  ctx.fillStyle = 'rgba(10,24,38,0.96)';
  panel(ctx, x, y, w, h, 22);
  text(ctx, 'HOW TO FISH DUSKWATER', x + w / 2, y + 46, 32, '#ffd9a0', 'center', '900');
  const lines = [
    ['CAST', 'Hold Space / mouse: the power meter sweeps. Release to throw.'],
    ['', 'Far casts reach the deep drop, where the big, rare fish live.'],
    ['BITE', 'Small bobber dips are nibbles — do not strike. On the big'],
    ['', 'dip and the red !, press Space fast to set the hook.'],
    ['REEL', 'Hold to wind in, release to give line. Keep tension in the'],
    ['', 'green: red tension strains the line until it snaps. Fish'],
    ['', 'telegraph SURGE and THRASH — read them, do not mash.'],
    ['SPOTS', 'Keys 1-4: Lantern Pier, Mistfall Lake, Coral Reef Edge,'],
    ['', 'Ember Estuary. Each water and each hour wakes other fish.'],
    ['DAY', 'The clock runs 06:00-22:00. Sell your creel (B), upgrade'],
    ['', 'rod, reel, line and bait, and chase the 600c daily target.'],
    ['KEYS', 'Q cycles bait · L collection log · P pause · M mute'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 102 + i * 36;
    if (head) text(ctx, head, x + 44, ly, 19, '#ffb347', 'left', '900');
    text(ctx, body, x + 150, ly, 19, '#e8f2f7', 'left', '600');
  });
  text(ctx, 'Press H or Esc to return to the water', x + w / 2, y + h - 34, 18, '#8fb6c9', 'center', '600');
}

export function drawPause(ctx, state) {
  dim(ctx, 0.5);
  text(ctx, 'PAUSED', W / 2, H / 2 - 30, 54, '#ffd9a0', 'center', '900');
  text(ctx, 'The fish wait. Press P to resume.', W / 2, H / 2 + 24, 21, '#e8f2f7', 'center', '600');
}

// Shop rows are shared geometry: overlays draw them, input clicks them.
export function shopRows(state) {
  const rows = [];
  const x = 150, w = 620;
  let y = 196;
  rows.push({ kind: 'sell', x, y, w, h: 54 });
  y += 70;
  for (const track of GEAR_TRACKS) {
    const next = track.items[state.gear[track.id] + 1];
    rows.push({ kind: 'gear', trackId: track.id, item: next || null, x, y, w, h: 52 });
    y += 62;
  }
  for (const bait of BAITS.slice(1)) {
    rows.push({ kind: 'bait', bait, x, y, w, h: 52 });
    y += 62;
  }
  return rows;
}

export function drawShop(ctx, state) {
  dim(ctx, 0.6);
  const x = 110, y = 56, w = 700, h = 608;
  ctx.fillStyle = 'rgba(10,24,38,0.97)';
  panel(ctx, x, y, w, h, 22);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.stroke();
  text(ctx, '⚓ TACKLE SHOP', x + 36, y + 44, 34, '#ffd9a0', 'left', '900');
  text(ctx, `${state.coins} coins`, x + w - 36, y + 44, 28, '#ffd23c', 'right', '900');
  text(ctx, `Creel: ${state.creel.length} fish worth ${creelValue(state)}c · sold today ${state.dayEarned}c · target ${DAY_TARGET_COINS}c`,
    x + 36, y + 84, 18, '#a8c4d4', 'left', '600');
  for (const row of shopRows(state)) {
    const ry = row.y;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    panel(ctx, row.x, ry, row.w, row.h, 12);
    if (row.kind === 'sell') {
      const v = creelValue(state);
      text(ctx, `Sell the whole creel (${state.creel.length} fish)`, row.x + 20, ry + row.h / 2, 21, '#ffffff');
      text(ctx, v > 0 ? `+${v}c` : 'empty', row.x + row.w - 20, ry + row.h / 2, 22, v > 0 ? '#7fd08a' : '#5f7d90', 'right', '900');
    } else if (row.kind === 'gear') {
      const track = GEAR_TRACKS.find((t) => t.id === row.trackId);
      const current = track.items[state.gear[row.trackId]];
      if (row.item) {
        text(ctx, `${track.label}: ${current.name} → ${row.item.name}`, row.x + 20, ry + 18, 20, '#ffffff');
        text(ctx, row.item.note, row.x + 20, ry + 40, 15, '#8fb6c9', 'left', '600');
        text(ctx, `${row.item.price}c`, row.x + row.w - 20, ry + row.h / 2, 22,
          state.coins >= row.item.price ? '#ffd23c' : '#e87a6a', 'right', '900');
      } else {
        text(ctx, `${track.label}: ${current.name} — finest there is`, row.x + 20, ry + row.h / 2, 20, '#a8c4d4');
        text(ctx, 'MAX', row.x + row.w - 20, ry + row.h / 2, 20, '#7fd08a', 'right', '900');
      }
    } else if (row.kind === 'bait') {
      const b = row.bait;
      const stock = state.baitStock[b.id] || 0;
      text(ctx, `${b.name} ×${b.perPack}  (have ${stock})`, row.x + 20, ry + 18, 20, '#ffffff');
      text(ctx, b.note, row.x + 20, ry + 40, 15, '#8fb6c9', 'left', '600');
      text(ctx, `${b.price}c`, row.x + row.w - 20, ry + row.h / 2, 22,
        state.coins >= b.price ? '#ffd23c' : '#e87a6a', 'right', '900');
    }
  }
  text(ctx, 'Click a row to buy · Q cycles bait · B or Esc to leave', x + w / 2, y + h - 28, 17, '#8fb6c9', 'center', '600');
  drawLogMini(ctx, state);
}

// The collection beside the shop: what the day was worth, species by species.
function drawLogMini(ctx, state) {
  const x = 838, y = 56, w = 392, h = 608;
  ctx.fillStyle = 'rgba(10,24,38,0.97)';
  panel(ctx, x, y, w, h, 22);
  ctx.strokeStyle = '#5fb6e8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.stroke();
  text(ctx, 'COLLECTION LOG', x + 28, y + 42, 26, '#a8dcf5', 'left', '900');
  text(ctx, `${speciesDiscovered(state)}/${SPECIES.length} species · ${state.catchCount} caught`, x + 28, y + 74, 16, '#8fb6c9', 'left', '600');
  SPECIES.forEach((sp, i) => {
    const ry = y + 104 + i * 35;
    const entry = state.log[sp.id];
    const known = entry.caught > 0;
    ctx.globalAlpha = known ? 1 : 0.32;
    drawFish(ctx, sp, x + 50, ry, 54, 1, state.time, { wagSpeed: 3, phase: i });
    ctx.globalAlpha = 1;
    text(ctx, known ? sp.name : '???', x + 94, ry - 7, 17, known ? RARITY[sp.rarity].color : '#5f7d90');
    text(ctx, known ? `×${entry.caught} · best ${entry.bestKg.toFixed(1)} kg` : 'not yet caught',
      x + 94, ry + 12, 14, '#8fb6c9', 'left', '600');
  });
}

export function drawLog(ctx, state) {
  dim(ctx, 0.6);
  const x = 130, y = 52, w = 1020, h = 616;
  ctx.fillStyle = 'rgba(10,24,38,0.97)';
  panel(ctx, x, y, w, h, 22);
  ctx.strokeStyle = '#5fb6e8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.stroke();
  text(ctx, '📖 COLLECTION LOG', x + 36, y + 44, 34, '#a8dcf5', 'left', '900');
  text(ctx, `${speciesDiscovered(state)}/${SPECIES.length} species · ${state.catchCount} fish caught · creel worth ${creelValue(state)}c`,
    x + w - 36, y + 44, 19, '#8fb6c9', 'right', '600');
  SPECIES.forEach((sp, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = x + 36 + col * 500;
    const cy = y + 104 + row * 72;
    const entry = state.log[sp.id];
    const known = entry.caught > 0;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    panel(ctx, cx, cy - 30, 470, 62, 12);
    ctx.globalAlpha = known ? 1 : 0.3;
    drawFish(ctx, sp, cx + 62, cy, 92, 1, state.time, { wagSpeed: 3.4, phase: i * 1.3 });
    ctx.globalAlpha = 1;
    text(ctx, known ? sp.name : '??? unknown fish', cx + 126, cy - 12, 20, known ? RARITY[sp.rarity].color : '#5f7d90');
    const where = sp.spots.map((id) => SPOTS.find((s) => s.id === id).name.split(' ')[0]).join(' · ');
    text(ctx, known ? `${RARITY[sp.rarity].label} · ×${entry.caught} · best ${entry.bestKg.toFixed(1)} kg · ${where}`
      : `${RARITY[sp.rarity].label} · lives at ${where}`,
      cx + 126, cy + 14, 15, '#8fb6c9', 'left', '600');
  });
  text(ctx, 'L or Esc to return to the water', x + w / 2, y + h - 26, 17, '#8fb6c9', 'center', '600');
}

export function drawDayEnd(ctx, state) {
  dim(ctx, 0.66);
  const x = 330, y = 120, w = 620, h = 460;
  ctx.fillStyle = 'rgba(10,24,38,0.97)';
  panel(ctx, x, y, w, h, 24);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.stroke();
  text(ctx, `DAY ${state.day} — THE HAUL`, x + w / 2, y + 56, 36, '#ffd9a0', 'center', '900');
  const total = state.dayEarned + creelValue(state);
  const rows = [
    ['Fish caught today', `${state.dayCatch || 0}`],
    ['Sold at the shop', `${state.dayEarned}c`],
    ['Still in the creel', `${creelValue(state)}c`],
    ['Day total', `${total}c / ${DAY_TARGET_COINS}c target`],
    ['Coins in pocket', `${state.coins}c`],
    ['Species discovered', `${speciesDiscovered(state)}/${SPECIES.length}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 122 + i * 42;
    text(ctx, k, x + 70, ry, 21, '#a8c4d4', 'left', '600');
    text(ctx, v, x + w - 70, ry, 21, '#ffffff', 'right');
  });
  text(ctx, total >= DAY_TARGET_COINS ? '★ Target smashed. The dock applauds. ★' : 'The King still swims. Tomorrow, then.',
    x + w / 2, y + h - 84, 20, '#ffd23c', 'center', '700');
  text(ctx, 'Press ENTER for the next dawn', x + w / 2, y + h - 42, 20, '#8fb6c9', 'center', '600');
}

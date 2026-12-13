// Heads-up display, kept out of the water: a solid right-hand panel with
// the day, clock, spot, coins, the catch counter, what the creel is worth
// and the daily target; plus in-scene instruments that belong to the act
// of fishing itself — the cast power meter, the bite shout, the tension
// bar with its safe zone, and the landed-fish card.

import { PANEL_X, W, H } from './scene.js';
import { timeForHour, spotById, spotActivity } from './spots.js';
import { SPECIES, speciesById, RARITY } from './species.js';
import { clockLabel, creelValue, rodOf, reelOf, lineOf, baitOf, DAY_TARGET_COINS } from './state.js';
import { drawFish } from './fish-art.js';

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawSidePanel(ctx, state) {
  const x = PANEL_X;
  const grad = ctx.createLinearGradient(x, 0, W, 0);
  grad.addColorStop(0, '#16283a');
  grad.addColorStop(1, '#0d1a28');
  ctx.fillStyle = grad;
  ctx.fillRect(x, 0, W - x, H);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(x, 0, 4, H);
  const px = x + 24;
  const pw = W - x - 48;
  const time = timeForHour(state.hour);
  const spot = spotById(state.spotId);

  text(ctx, 'DUSKWATER', px, 36, 25, '#ffd9a0');
  text(ctx, 'A N G L E R', px + 2, 64, 16, '#8fb6c9', 'left', '600');
  text(ctx, `Day ${state.day}`, W - 24, 36, 20, '#ffffff', 'right');
  text(ctx, `${clockLabel(state.hour)} · ${time.label}`, W - 24, 64, 16, '#8fb6c9', 'right', '600');

  // spot card with activity pips
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  panel(ctx, px, 86, pw, 74);
  text(ctx, spot.name, px + 16, 110, 21, '#ffffff');
  const act = spotActivity(state.spotId, time.id, SPECIES);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < act ? '#7fd08a' : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(px + 22 + i * 20, 140, 6.5, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'fish activity', px + 124, 140, 14, '#8fb6c9', 'left', '600');
  text(ctx, '1-4', W - 40, 140, 14, '#5f7d90', 'right', '600');

  // coins + catch counter, big enough to read shrunk
  ctx.fillStyle = 'rgba(255,179,71,0.14)';
  panel(ctx, px, 174, pw, 92);
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath(); ctx.arc(px + 30, 204, 15, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'c', px + 30, 205, 18, '#8a6414', 'center', '900');
  text(ctx, `${state.coins}`, px + 56, 204, 34, '#ffe9b0');
  text(ctx, 'coins', px + 56 + ctx.measureText(`${state.coins}`).width + 12, 210, 15, '#c9a86a', 'left', '600');
  text(ctx, `${state.catchCount} caught`, px + 16, 244, 25, '#ffffff');
  text(ctx, `${state.creel.length} in creel`, W - 40, 246, 15, '#8fb6c9', 'right', '600');

  // what the day is worth: creel value + earned + target progress
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  panel(ctx, px, 280, pw, 116);
  text(ctx, 'TODAY\'S HAUL', px + 16, 302, 14, '#8fb6c9', 'left', '800');
  text(ctx, `creel worth  ${creelValue(state)}c`, px + 16, 330, 19, '#ffffff');
  text(ctx, `sold today    ${state.dayEarned}c`, px + 16, 356, 19, '#ffffff');
  const total = creelValue(state) + state.dayEarned;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  panel(ctx, px + 16, 374, pw - 32, 12, 6);
  ctx.fillStyle = total >= DAY_TARGET_COINS ? '#7fd08a' : '#ffb347';
  const frac = Math.min(1, total / DAY_TARGET_COINS);
  if (frac > 0) panel(ctx, px + 16, 374, Math.max(12, (pw - 32) * frac), 12, 6);
  text(ctx, `target ${DAY_TARGET_COINS}c`, W - 40, 302, 14, '#8fb6c9', 'right', '600');

  // gear + bait summary
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  panel(ctx, px, 410, pw, 108);
  text(ctx, 'TACKLE', px + 16, 432, 14, '#8fb6c9', 'left', '800');
  text(ctx, `Rod    ${rodOf(state).name}`, px + 16, 458, 17, '#e8f2f7', 'left', '600');
  text(ctx, `Reel   ${reelOf(state).name}`, px + 16, 482, 17, '#e8f2f7', 'left', '600');
  const bait = baitOf(state);
  const stock = state.baitStock[state.baitId];
  text(ctx, `Bait   ${bait.name}${stock === Infinity ? '' : ` ×${stock}`}`, px + 16, 506, 17, '#e8f2f7', 'left', '600');

  // recent catches mini-log
  text(ctx, 'RECENT CATCHES', px, 544, 14, '#8fb6c9', 'left', '800');
  const recent = state.creel.slice(-3).reverse();
  if (recent.length === 0) {
    text(ctx, 'nothing yet — cast!', px, 572, 16, '#5f7d90', 'left', '600');
  }
  recent.forEach((f, i) => {
    const sp = speciesById(f.speciesId);
    const y = 574 + i * 34;
    drawFish(ctx, sp, px + 42, y, 52, 1, state.time, { wagSpeed: 4 });
    text(ctx, sp.name, px + 80, y - 7, 16, RARITY[sp.rarity].color);
    text(ctx, `${f.kg.toFixed(1)} kg · ${f.value}c`, px + 80, y + 12, 14, '#8fb6c9', 'left', '600');
  });

  text(ctx, 'B shop · L log · H help', px, H - 44, 15, '#8fb6c9', 'left', '600');
  text(ctx, 'Space cast / hook / reel', px, H - 20, 15, '#8fb6c9', 'left', '600');
}

export function drawPowerMeter(ctx, state) {
  if (state.phase !== 'charging') return;
  const x = 330, y = 596, w = 380, h = 30;
  ctx.fillStyle = 'rgba(10,22,34,0.82)';
  panel(ctx, x - 16, y - 44, w + 32, 92, 16);
  text(ctx, 'CAST POWER — release to throw!', x + w / 2, y - 22, 19, '#ffffff', 'center');
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a');
  grad.addColorStop(0.55, '#ffd23c');
  grad.addColorStop(1, '#e8542e');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  panel(ctx, x, y, w, h, 8);
  ctx.fillStyle = grad;
  panel(ctx, x, y, Math.max(14, w * state.power), h, 8);
  // depth zones under the meter
  text(ctx, 'shallow', x + w * 0.16, y + h + 16, 14, '#a8d8c8', 'center', '600');
  text(ctx, 'mid-water', x + w * 0.52, y + h + 16, 14, '#8fcbe8', 'center', '600');
  text(ctx, 'the deep drop', x + w * 0.86, y + h + 16, 14, '#c792ea', 'center', '600');
}

export function drawTensionBar(ctx, state) {
  if (state.phase !== 'reeling' || !state.hooked) return;
  const hk = state.hooked;
  const sp = speciesById(hk.specimen.speciesId);
  const x = 250, y = 566, w = 520, h = 34;
  ctx.fillStyle = 'rgba(10,22,34,0.85)';
  panel(ctx, x - 18, y - 58, w + 36, 142, 16);
  const moodLabel = hk.mood === 'surge' ? '⚠ SURGE — let it run!' : hk.mood === 'thrash' ? '⚠ THRASHING — ease off!' : 'calm — wind it in!';
  const moodColor = hk.mood === 'calm' ? '#7fd08a' : '#ff9a7a';
  text(ctx, `${sp.name} · ${hk.specimen.kg.toFixed(1)} kg`, x, y - 36, 20, RARITY[sp.rarity].color);
  text(ctx, moodLabel, x + w, y - 36, 19, moodColor, 'right');
  // tension track: green safe zone, amber, red snap zone
  ctx.fillStyle = '#3f7d4a'; panel(ctx, x, y, w * 0.55, h, 8);
  ctx.fillStyle = '#c9a13c'; ctx.fillRect(x + w * 0.55, y, w * 0.25, h);
  ctx.fillStyle = '#b03a2e'; panel(ctx, x + w * 0.8, y, w * 0.2, h, 8);
  ctx.fillStyle = '#3f7d4a'; ctx.fillRect(x + w * 0.55 - 8, y, 8, h);
  const tx = x + w * Math.min(1, hk.tension / 100);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(tx, y - 8); ctx.lineTo(tx - 9, y - 22); ctx.lineTo(tx + 9, y - 22);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(tx - 3, y - 4, 6, h + 8);
  text(ctx, 'LINE TENSION', x, y + h + 20, 14, '#8fb6c9', 'left', '800');
  if (hk.strain > 0.05) {
    text(ctx, `line straining ${(hk.strain * 100).toFixed(0)}%!`, x + w, y + h + 20, 16, '#ff7a5e', 'right');
  } else {
    text(ctx, 'hold Space / mouse to reel · release to give line', x + w, y + h + 20, 14, '#8fb6c9', 'right', '600');
  }
  // distance-to-dock bar
  const dy = y + h + 34;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  panel(ctx, x, dy, w, 10, 5);
  ctx.fillStyle = '#5fb6e8';
  panel(ctx, x, dy, Math.max(10, w * (1 - hk.dist / hk.maxDist)), 10, 5);
}

export function drawBiteShout(ctx, state) {
  if (state.phase !== 'bite' || !state.bobber) return;
  const b = state.bobber;
  const pulse = 1 + Math.sin(state.time * 18) * 0.12;
  ctx.save();
  ctx.translate(b.x, b.y - 96);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e8542e';
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, '!', 0, 2, 46, '#ffffff', 'center', '900');
  ctx.restore();
  ctx.fillStyle = 'rgba(10,22,34,0.85)';
  panel(ctx, b.x - 128, b.y - 168, 256, 40, 12);
  text(ctx, 'BITE! Press Space!', b.x, b.y - 147, 21, '#ffd9a0', 'center');
}

export function drawPromptBanner(ctx, state) {
  if (state.screen !== 'play' || state.overlay) return;
  let label = '';
  if (state.phase === 'idle') label = 'Hold SPACE or mouse to charge your cast · 1-4 change spot';
  else if (state.phase === 'waiting') label = 'Waiting… watch the bobber. Small dips are nibbles — strike on the big one!';
  else if (state.phase === 'casting') label = '';
  if (!label) return;
  ctx.font = '700 19px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(label).width + 44;
  ctx.fillStyle = 'rgba(10,22,34,0.78)';
  panel(ctx, (PANEL_X - w) / 2, 22, w, 44, 14);
  text(ctx, label, PANEL_X / 2, 45, 19, '#ffffff', 'center');
}

export function drawLandedCard(ctx, state) {
  if (state.phase !== 'landed' || !state.landed) return;
  const f = state.landed;
  const sp = speciesById(f.speciesId);
  const x = 262, y = 150, w = 480, h = 252;
  ctx.fillStyle = 'rgba(10,22,34,0.92)';
  panel(ctx, x, y, w, h, 20);
  ctx.strokeStyle = RARITY[sp.rarity].color;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.stroke();
  text(ctx, f.giant ? '★ GIANT CATCH! ★' : 'CAUGHT!', x + w / 2, y + 36, 30, '#ffd9a0', 'center', '900');
  drawFish(ctx, sp, x + w / 2, y + 118, 250, 1, state.time, { wagSpeed: 8 });
  text(ctx, sp.name, x + w / 2, y + 196, 30, RARITY[sp.rarity].color, 'center', '900');
  text(ctx, `${RARITY[sp.rarity].label} · ${f.kg.toFixed(1)} kg · worth ${f.value} coins`, x + w / 2, y + 228, 19, '#e8f2f7', 'center', '600');
}

export function drawMessage(ctx, state) {
  if (state.messageT <= 0 || !state.message) return;
  ctx.font = '700 20px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(state.message).width + 48;
  ctx.fillStyle = 'rgba(10,22,34,0.88)';
  panel(ctx, (PANEL_X - w) / 2, 76, w, 46, 14);
  text(ctx, state.message, PANEL_X / 2, 100, 20, '#ffd9a0', 'center');
}

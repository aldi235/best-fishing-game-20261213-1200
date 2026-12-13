// The painted world: sky and sun/moon by the hour, hills and shore dressing
// per spot, animated water with a light column, the dock, the angler and a
// rod that bends under load, the line (slack curve when waiting, taut and
// singing when a fish surges), bobber, splashes and ripples. The right-hand
// panel column is HUD territory; the water ends where the panel begins.

import { timeForHour, spotById } from './spots.js';
import { speciesById } from './species.js';
import { drawFish } from './fish-art.js';

export const W = 1280;
export const H = 720;
export const PANEL_X = 1004;
export const HORIZON = 396;
export const DOCK_Y = 486;
export const ANGLER_X = 196;

function seeded(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawSky(ctx, state) {
  const time = timeForHour(state.hour);
  const grad = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  grad.addColorStop(0, time.skyTop);
  grad.addColorStop(0.55, time.skyMid);
  grad.addColorStop(1, time.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_X, HORIZON + 2);
  // stars at night
  if (time.id === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = seeded(i * 3 + 1) * PANEL_X;
      const y = seeded(i * 3 + 2) * HORIZON * 0.72;
      const r = seeded(i * 3 + 3) * 1.6 + 0.5;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(state.time * 0.7 + i));
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // sun or moon with halo
  const sunX = PANEL_X * 0.68;
  const sunY = 60 + time.sunY * HORIZON;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, time.glow);
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = time.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, time.id === 'night' ? 34 : 44, 0, Math.PI * 2); ctx.fill();
  if (time.id === 'night') {
    ctx.fillStyle = time.skyTop;
    ctx.beginPath(); ctx.arc(sunX + 16, sunY - 8, 30, 0, Math.PI * 2); ctx.fill();
  }
  // clouds drifting
  ctx.fillStyle = time.id === 'night' ? 'rgba(40,55,90,0.55)' : 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 6; i++) {
    const speed = 4 + i * 1.7;
    const cx = ((seeded(i * 7 + 4) * 1200 + state.time * speed) % (PANEL_X + 320)) - 160;
    const cy = 46 + seeded(i * 7 + 5) * 150;
    const s = 0.7 + seeded(i * 7 + 6) * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44 * s, cy + 6 * s, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48 * s, cy + 8 * s, 46 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds at dawn and sunset
  if (time.id === 'dawn' || time.id === 'dusk') {
    ctx.strokeStyle = 'rgba(30,25,45,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const bx = ((seeded(i * 11 + 2) * 1100 + state.time * (16 + i * 3)) % (PANEL_X + 120)) - 60;
      const by = 90 + seeded(i * 11 + 3) * 130 + Math.sin(state.time * 2 + i) * 5;
      const flap = Math.sin(state.time * 7 + i * 1.6) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }
}

export function drawHills(ctx, state) {
  const spot = spotById(state.spotId);
  const time = timeForHour(state.hour);
  // far ridge
  ctx.fillStyle = spot.hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= PANEL_X; x += 40) {
    const y = HORIZON - 58 - Math.sin(x * 0.006 + spot.id.length) * 34 - seeded(Math.floor(x / 40) + spot.id.length * 9) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(PANEL_X, HORIZON);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // near shore ridge with pine silhouettes
  ctx.fillStyle = spot.hill;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= PANEL_X; x += 34) {
    const y = HORIZON - 16 - Math.sin(x * 0.009 + 2) * 15 - seeded(Math.floor(x / 34) * 3 + 1) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(PANEL_X, HORIZON);
  ctx.closePath();
  ctx.fill();
  if (state.spotId === 'lake' || state.spotId === 'pier') {
    ctx.fillStyle = time.id === 'night' ? '#101c16' : '#1d3325';
    for (let i = 0; i < 26; i++) {
      const x = 24 + seeded(i * 13 + 7) * (PANEL_X - 60);
      const base = HORIZON - 12 - Math.sin(x * 0.009 + 2) * 13;
      const hgt = 34 + seeded(i * 13 + 8) * 42;
      ctx.beginPath();
      ctx.moveTo(x, base - hgt);
      ctx.lineTo(x - hgt * 0.24, base);
      ctx.lineTo(x + hgt * 0.24, base);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (state.spotId === 'reef') {
    // coral rocks breaking the surface
    ctx.fillStyle = '#8a5a52';
    for (const [x, s] of [[838, 1], [902, 0.7], [768, 0.55]]) {
      ctx.beginPath();
      ctx.ellipse(x, HORIZON + 6, 52 * s, 20 * s, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c97a6a';
      ctx.beginPath();
      ctx.ellipse(x - 12 * s, HORIZON - 4, 22 * s, 10 * s, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a5a52';
    }
  }
  if (state.spotId === 'estuary') {
    // reed beds on the far bank
    ctx.strokeStyle = time.id === 'night' ? '#1a2a22' : '#4a5a34';
    ctx.lineWidth = 3;
    for (let i = 0; i < 60; i++) {
      const x = 330 + seeded(i * 17 + 3) * (PANEL_X - 360);
      const hgt = 26 + seeded(i * 17 + 4) * 34;
      const sway = Math.sin(state.time * 1.3 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(x, HORIZON + 4);
      ctx.quadraticCurveTo(x + sway, HORIZON - hgt * 0.6, x + sway * 1.6, HORIZON - hgt);
      ctx.stroke();
    }
  }
}

export function drawWater(ctx, state) {
  const time = timeForHour(state.hour);
  const grad = ctx.createLinearGradient(0, HORIZON, 0, H);
  grad.addColorStop(0, time.waterTop);
  grad.addColorStop(1, time.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, HORIZON, PANEL_X, H - HORIZON);
  // light column under the sun/moon
  const sunX = PANEL_X * 0.68;
  ctx.fillStyle = time.glow;
  for (let i = 0; i < 42; i++) {
    const y = HORIZON + 8 + i * 7.4;
    const spread = 26 + i * 3.4;
    const wob = Math.sin(state.time * 2.2 + i * 1.35) * (10 + i * 0.7);
    const len = spread * (0.5 + seeded(i * 5 + Math.floor(state.time * 2)) * 0.8);
    ctx.globalAlpha = 0.16 + 0.2 * seeded(i * 3 + 9);
    ctx.fillRect(sunX + wob - len / 2, y, len, 3);
  }
  ctx.globalAlpha = 1;
  // wave strokes
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = HORIZON + 22 + row * 36;
    for (let i = 0; i < 14; i++) {
      const x = ((seeded(row * 31 + i * 7) * PANEL_X + state.time * (7 + row * 2.4)) % (PANEL_X + 90)) - 45;
      const len = 26 + seeded(row * 17 + i) * 44 + row * 4;
      ctx.globalAlpha = 0.1 + row * 0.028;
      ctx.beginPath();
      ctx.moveTo(x, y + Math.sin(state.time * 1.8 + i + row) * 2.4);
      ctx.quadraticCurveTo(x + len / 2, y - 3.4, x + len, y);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // underwater silhouettes: fish shadows cruising (reef gets coral)
  ctx.fillStyle = 'rgba(8,30,44,0.35)';
  for (let i = 0; i < 5; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const speed = 13 + i * 4;
    let x = (seeded(i * 23 + 5) * PANEL_X + state.time * speed * dir) % (PANEL_X + 220);
    if (x < -110) x += PANEL_X + 220;
    const y = 560 + seeded(i * 23 + 6) * 120;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 10, 0, 0, Math.PI * 2);
    ctx.moveTo(-32, 0); ctx.lineTo(-48, -11); ctx.lineTo(-48, 11); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (state.spotId === 'reef') {
    const corals = [['#ff8a7a', 640], ['#ffb37a', 730], ['#e87ab0', 830], ['#ff8a7a', 920]];
    for (const [color, x] of corals) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(x, H - 6);
        ctx.quadraticCurveTo(x + b * 16, H - 44, x + b * 26, H - 66 - Math.abs(b) * -8);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.lineCap = 'butt';
  }
  // ripples
  for (const r of state.ripples) {
    const p = r.t / 1.4;
    if (p > 1) continue;
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - p)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 8 + p * 54, (8 + p * 54) * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawDockAndAngler(ctx, state) {
  const time = timeForHour(state.hour);
  const spot = spotById(state.spotId);
  // dock posts + planks
  ctx.fillStyle = '#4a3524';
  for (const x of [36, 150, 264, 352]) ctx.fillRect(x, DOCK_Y, 16, H - DOCK_Y - 40);
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(0, DOCK_Y - 14, 392, 16);
  ctx.fillStyle = '#8f6c48';
  for (let x = 4; x < 388; x += 34) ctx.fillRect(x, DOCK_Y - 14, 30, 5);
  ctx.strokeStyle = 'rgba(40,26,16,0.5)';
  ctx.lineWidth = 1.6;
  for (let x = 34; x < 392; x += 34) {
    ctx.beginPath(); ctx.moveTo(x, DOCK_Y - 14); ctx.lineTo(x, DOCK_Y + 2); ctx.stroke();
  }
  // lantern posts on the pier (and a single lamp elsewhere at night)
  const lanterns = state.spotId === 'pier' ? [52, 330] : [52];
  for (const x of lanterns) {
    ctx.fillStyle = '#3a2c20';
    ctx.fillRect(x, DOCK_Y - 128, 8, 116);
    ctx.fillRect(x - 4, DOCK_Y - 140, 34, 7);
    const lit = time.id === 'night' || time.id === 'dusk' || time.id === 'dawn';
    if (lit) {
      const glow = ctx.createRadialGradient(x + 24, DOCK_Y - 118, 4, x + 24, DOCK_Y - 118, 74);
      glow.addColorStop(0, 'rgba(255,190,90,0.75)');
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 56, DOCK_Y - 198, 160, 160);
    }
    ctx.fillStyle = lit ? '#ffcf7a' : '#9aa4a8';
    ctx.fillRect(x + 14, DOCK_Y - 132, 20, 26);
    ctx.strokeStyle = '#3a2c20';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x + 14, DOCK_Y - 132, 20, 26);
  }
  // tackle box + creel basket beside the angler
  ctx.fillStyle = '#b0483c';
  ctx.fillRect(96, DOCK_Y - 46, 58, 32);
  ctx.fillStyle = '#8c362c';
  ctx.fillRect(96, DOCK_Y - 52, 58, 9);
  ctx.strokeStyle = '#5e241d';
  ctx.lineWidth = 2;
  ctx.strokeRect(96, DOCK_Y - 46, 58, 32);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.moveTo(300, DOCK_Y - 14);
  ctx.lineTo(310, DOCK_Y - 52);
  ctx.lineTo(356, DOCK_Y - 52);
  ctx.lineTo(364, DOCK_Y - 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,50,0.8)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(304 + i * 3, DOCK_Y - 24 - i * 8);
    ctx.lineTo(360 - i * 2, DOCK_Y - 24 - i * 8);
    ctx.stroke();
  }
  // fish tails poking out of the basket when the creel has fish
  if (state.creel.length > 0) {
    const sp = speciesById(state.creel[state.creel.length - 1].speciesId);
    drawFish(ctx, sp, 332, DOCK_Y - 58, 62, -1, state.time, { angle: -0.9, wagSpeed: 3 });
  }

  // ---- the angler ----
  const ax = ANGLER_X;
  const ay = DOCK_Y - 14; // feet
  const bob = Math.sin(state.time * 1.7) * 2;
  const lean = state.phase === 'reeling' ? 0.16 : state.phase === 'charging' ? -0.1 - state.power * 0.12 : 0.05;
  ctx.save();
  ctx.translate(ax, ay + bob * 0.3);
  ctx.rotate(lean * 0.4);
  // legs + boots
  ctx.strokeStyle = '#2e3a4a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -64); ctx.lineTo(-14, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -64); ctx.lineTo(20, -6); ctx.stroke();
  ctx.fillStyle = '#24303e';
  ctx.fillRect(-28, -10, 26, 10);
  ctx.fillRect(10, -10, 28, 10);
  // coat
  ctx.fillStyle = spot.accent === '#ffb347' ? '#c95d3c' : '#3c6e7a';
  ctx.beginPath();
  ctx.moveTo(-20, -128);
  ctx.quadraticCurveTo(0, -140, 22, -126);
  ctx.lineTo(26, -58);
  ctx.quadraticCurveTo(0, -48, -24, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(-3, -132, 6, 76);
  // head + wide hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(4, -146, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath(); ctx.ellipse(4, -158, 34, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -164, 19, 12, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f5e';
  ctx.fillRect(-15, -162, 38, 5);
  ctx.restore();
  ctx.lineCap = 'butt';

  // ---- rod + line ----
  const handX = ax + 30;
  const handY = ay - 112 + bob * 0.3;
  const bend = rodBend(state);
  const tip = rodTip(state);
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax - 6, ay - 96);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  // arms to the grip
  ctx.strokeStyle = '#b04e32';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 122); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.strokeStyle = '#8c3e28';
  ctx.beginPath(); ctx.moveTo(ax + 10, ay - 112); ctx.lineTo(handX - 14, handY + 12); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(handX, handY, 7.5, 0, Math.PI * 2); ctx.fill();
  // rod blank, curved by the bend
  const midX = handX + (tip.x - handX) * 0.55;
  const midY = handY + (tip.y - handY) * 0.55 - bend * 26;
  const grad = ctx.createLinearGradient(handX, handY, tip.x, tip.y);
  grad.addColorStop(0, '#6e4a2e');
  grad.addColorStop(1, '#c9a86a');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(handX + (tip.x - handX) * 0.6, handY + (tip.y - handY) * 0.6 - bend * 14);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // reel under the grip
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a5f66';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 16, 5.5, 0, Math.PI * 2); ctx.fill();

  drawLineAndBobber(ctx, state, tip);
}

// How far the rod tip is pulled down: charging winds it back, a hooked fish
// hauls it toward the water in proportion to tension.
export function rodBend(state) {
  if (state.phase === 'charging') return -0.4 - state.power * 0.7;
  if (state.phase === 'casting') return 0.55;
  if (state.phase === 'reeling' && state.hooked) return 0.35 + state.hooked.tension * 0.011;
  if (state.phase === 'bite') return 0.5;
  return 0.12 + Math.sin(state.time * 1.7) * 0.03;
}

export function rodTip(state) {
  const bend = rodBend(state);
  return {
    x: ANGLER_X + 30 + 196 - bend * 34,
    y: DOCK_Y - 14 - 112 - 138 + bend * 92,
  };
}

function lineTarget(state) {
  if (state.phase === 'reeling' && state.hooked) return { x: state.hooked.x, y: state.hooked.y };
  if (state.bobber) return { x: state.bobber.x, y: state.bobber.y };
  return null;
}

function drawLineAndBobber(ctx, state, tip) {
  const target = lineTarget(state);
  if (!target) {
    // idle: lure dangling from the tip
    const lx = tip.x + Math.sin(state.time * 1.9) * 7;
    const ly = tip.y + 74;
    ctx.strokeStyle = 'rgba(240,248,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#e8542e';
    ctx.beginPath(); ctx.arc(lx, ly + 5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(lx, ly + 1, 6, Math.PI, Math.PI * 2); ctx.fill();
    return;
  }
  const tension = state.phase === 'reeling' && state.hooked ? state.hooked.tension : 12;
  const sag = Math.max(4, 64 - tension * 0.62);
  const midX = (tip.x + target.x) / 2;
  const midY = (tip.y + target.y) / 2 + sag;
  const hot = tension > 78;
  ctx.strokeStyle = hot ? 'rgba(255,120,90,0.95)' : 'rgba(240,248,255,0.85)';
  ctx.lineWidth = hot ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();

  if (state.phase === 'reeling' && state.hooked) {
    const hk = state.hooked;
    const sp = speciesById(hk.specimen.speciesId);
    const size = 74 + Math.min(120, hk.specimen.kg * 7);
    const leaping = hk.leapT > 0;
    drawFish(ctx, sp, hk.x, hk.y, size, hk.x > ANGLER_X + 300 ? -1 : 1, state.time, {
      angle: leaping ? -0.5 : Math.sin(state.time * 6) * 0.14,
      wagSpeed: hk.mood === 'surge' ? 15 : 9,
      shadow: true,
    });
    return;
  }
  // bobber
  const b = state.bobber;
  const dip = state.phase === 'bite' ? 9 : Math.sin(state.time * 3.1) * 2.6;
  ctx.fillStyle = '#e8542e';
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e8542e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(b.x, b.y + dip - 9); ctx.lineTo(b.x, b.y + dip - 24); ctx.stroke();
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath(); ctx.arc(b.x, b.y + dip - 27, 4.5, 0, Math.PI * 2); ctx.fill();
}

export function drawSplashes(ctx, state) {
  for (const p of state.splash) {
    const a = 1 - p.t / p.life;
    ctx.fillStyle = `rgba(235,248,255,${0.9 * a})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // fireflies over the lake at night
  if (timeForHour(state.hour).id === 'night') {
    for (let i = 0; i < 22; i++) {
      const x = 60 + seeded(i * 19 + 2) * (PANEL_X - 140) + Math.sin(state.time * 0.9 + i * 2.1) * 26;
      const y = 330 + seeded(i * 19 + 3) * 190 + Math.cos(state.time * 1.2 + i) * 16;
      const a = 0.25 + 0.65 * Math.abs(Math.sin(state.time * 1.6 + i * 1.3));
      ctx.fillStyle = `rgba(255,240,160,${a})`;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawHills(ctx, state);
  drawWater(ctx, state);
  drawDockAndAngler(ctx, state);
  drawSplashes(ctx, state);
}

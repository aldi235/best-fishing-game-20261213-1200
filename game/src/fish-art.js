// Hand-drawn canvas fish: each species gets its body plan (round perch,
// long pike, flat bream, eel, bulky grouper, sleek marlin), its pattern
// (bands, spots, stripes, saddle, glow) and a wagging tail, so a fish on
// the line reads as that species at a glance, even shrunk in a screenshot.

function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === 'round') {
    ctx.ellipse(0, 0, L * 0.5, H * 0.52, 0, 0, Math.PI * 2);
  } else if (shape === 'flat') {
    ctx.ellipse(0, 0, L * 0.42, H * 0.62, 0, 0, Math.PI * 2);
  } else if (shape === 'eel') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.42, L * 0.25, -H * 0.34, L * 0.5, -H * 0.05);
    ctx.bezierCurveTo(L * 0.25, H * 0.3, -L * 0.2, H * 0.4, -L * 0.5, 0);
  } else if (shape === 'bulky') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.34, -H * 0.55, L * 0.3, -H * 0.58, L * 0.5, -H * 0.12);
    ctx.bezierCurveTo(L * 0.42, H * 0.42, -L * 0.3, H * 0.55, -L * 0.5, 0);
  } else if (shape === 'long') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.3, -H * 0.34, L * 0.28, -H * 0.3, L * 0.52, 0);
    ctx.bezierCurveTo(L * 0.28, H * 0.3, -L * 0.3, H * 0.34, -L * 0.5, 0);
  } else { // sleek
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.25, -H * 0.46, L * 0.3, -H * 0.4, L * 0.54, 0);
    ctx.bezierCurveTo(L * 0.3, H * 0.38, -L * 0.25, H * 0.44, -L * 0.5, 0);
  }
  ctx.closePath();
}

function drawPattern(ctx, sp, L, H) {
  ctx.save();
  bodyPath(ctx, sp.shape, L, H);
  ctx.clip();
  ctx.fillStyle = sp.accent;
  if (sp.pattern === 'bands') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      const x = -L * 0.28 + i * L * 0.2;
      ctx.beginPath();
      ctx.ellipse(x, 0, L * 0.055, H * 0.62, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'stripes') {
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 6; i++) {
      const x = -L * 0.38 + i * L * 0.15;
      ctx.fillRect(x, -H * 0.6, L * 0.045, H * 1.2);
    }
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha = 0.65;
    const spots = [[-0.3, -0.18], [-0.12, 0.12], [0.02, -0.26], [0.16, 0.05], [0.3, -0.14], [-0.2, 0.28], [0.08, 0.3], [0.36, 0.18]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.arc(fx * L, fy * H, L * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'saddle') {
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(-L * 0.05, -H * 0.28, L * 0.3, H * 0.34, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(L * 0.34, -H * 0.1, L * 0.1, H * 0.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (sp.pattern === 'glow') {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = sp.accent;
    for (let i = 0; i < 7; i++) {
      const x = -L * 0.36 + i * L * 0.13;
      const y = Math.sin(i * 1.7) * H * 0.16;
      ctx.beginPath();
      ctx.arc(x, y, L * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.42, H * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // pale belly
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = sp.belly;
  ctx.beginPath();
  ctx.ellipse(L * 0.02, H * 0.42, L * 0.46, H * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Draw one fish centred at (x, y), `size` = body length in px, facing
// `dir` (+1 right, -1 left), tail wagging with time t (seconds).
export function drawFish(ctx, sp, x, y, size, dir, t, opts = {}) {
  const L = size;
  const H = size * (sp.shape === 'flat' ? 0.78 : sp.shape === 'round' ? 0.62 : sp.shape === 'eel' ? 0.3 : sp.shape === 'bulky' ? 0.55 : sp.shape === 'long' ? 0.36 : 0.42);
  const wag = Math.sin(t * (opts.wagSpeed || 7) + (opts.phase || 0)) * 0.28;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.angle) ctx.rotate(opts.angle);
  if (opts.shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, H * 0.75, L * 0.5, H * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // tail fin
  ctx.save();
  ctx.translate(-L * 0.48, 0);
  ctx.rotate(wag);
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-L * 0.3, -H * 0.55);
  ctx.quadraticCurveTo(-L * 0.18, 0, -L * 0.3, H * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // dorsal fin (a sail on the marlin, a ridge on the eel)
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.id === 'stormmarlin') {
    ctx.moveTo(-L * 0.3, -H * 0.3);
    ctx.quadraticCurveTo(-L * 0.05, -H * 1.15, L * 0.22, -H * 0.34);
    ctx.quadraticCurveTo(-L * 0.02, -H * 0.42, -L * 0.3, -H * 0.3);
  } else if (sp.shape === 'eel') {
    ctx.moveTo(-L * 0.42, -H * 0.2);
    ctx.quadraticCurveTo(0, -H * 0.62, L * 0.4, -H * 0.16);
    ctx.quadraticCurveTo(0, -H * 0.34, -L * 0.42, -H * 0.2);
  } else {
    ctx.moveTo(-L * 0.28, -H * 0.38);
    ctx.quadraticCurveTo(-L * 0.02, -H * 0.85, L * 0.26, -H * 0.4);
    ctx.quadraticCurveTo(0, -H * 0.5, -L * 0.28, -H * 0.38);
  }
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -H * 0.6, 0, H * 0.6);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.58, sp.body);
  grad.addColorStop(1, sp.belly);
  bodyPath(ctx, sp.shape, L, H);
  ctx.fillStyle = grad;
  ctx.fill();
  drawPattern(ctx, sp, L, H);
  bodyPath(ctx, sp.shape, L, H);
  ctx.strokeStyle = 'rgba(10,20,30,0.35)';
  ctx.lineWidth = Math.max(1.5, L * 0.012);
  ctx.stroke();
  // pectoral fin
  ctx.save();
  ctx.translate(L * 0.08, H * 0.18);
  ctx.rotate(0.7 + wag * 0.5);
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, L * 0.09, L * 0.05, L * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  // marlin bill / pike jaw
  if (sp.id === 'stormmarlin') {
    ctx.strokeStyle = sp.accent;
    ctx.lineWidth = Math.max(2, L * 0.02);
    ctx.beginPath();
    ctx.moveTo(L * 0.5, -H * 0.04);
    ctx.lineTo(L * 0.86, -H * 0.1);
    ctx.stroke();
  }
  // gill curve + eye + mouth
  ctx.strokeStyle = 'rgba(10,20,30,0.4)';
  ctx.lineWidth = Math.max(1.5, L * 0.014);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, H * 0.34, -1.1, 1.1);
  ctx.stroke();
  const eyeR = Math.max(2.2, L * 0.034);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.14, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12202c';
  ctx.beginPath(); ctx.arc(L * 0.395, -H * 0.14, eyeR * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,30,0.55)';
  ctx.beginPath();
  ctx.arc(L * 0.5, H * 0.08, L * 0.05, 0.4, 2.4);
  ctx.stroke();
  // lantern eel tail light
  if (sp.id === 'lanterneel') {
    const pulse = 0.7 + 0.3 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(255,233,138,${pulse})`;
    ctx.beginPath(); ctx.arc(-L * 0.52, 0, L * 0.05, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

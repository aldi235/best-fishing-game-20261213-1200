// Synthesized WebAudio: cast whoosh, bobber plop, bite blip, reel clicks,
// line-strain creak, splash and a little catch arpeggio. No audio files,
// nothing loaded. M toggles mute; audio starts on the first input.

let ctx = null;
let muted = false;

export function audioMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain, filterFreq) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 900;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain || 0.15, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 0.1, 1600); tone(320, 0.3, 'sine', 0.05, 720); },
  plop() { tone(420, 0.16, 'sine', 0.14, 130); noise(0.12, 0.08, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.07); },
  bite() { tone(1180, 0.12, 'square', 0.08); setTimeout(() => tone(1560, 0.16, 'square', 0.08), 90); },
  hook() { tone(520, 0.14, 'triangle', 0.14, 980); noise(0.2, 0.12, 1100); },
  reelClick() { tone(1900, 0.03, 'square', 0.025); },
  strain() { tone(140, 0.22, 'sawtooth', 0.05, 190); },
  splash() { noise(0.4, 0.16, 800); },
  snap() { tone(900, 0.2, 'sawtooth', 0.12, 120); noise(0.15, 0.1, 2400); },
  caught(rarity) {
    const base = rarity === 'legendary' ? 523 : rarity === 'epic' ? 494 : 440;
    [0, 4, 7, 12].forEach((semi, i) => {
      setTimeout(() => tone(base * Math.pow(2, semi / 12), 0.28, 'triangle', 0.13), i * 95);
    });
    noise(0.35, 0.1, 900);
  },
  coin() { tone(1320, 0.09, 'square', 0.06); setTimeout(() => tone(1760, 0.14, 'square', 0.06), 70); },
  buy() { tone(660, 0.1, 'triangle', 0.12); setTimeout(() => tone(990, 0.16, 'triangle', 0.12), 80); },
  denied() { tone(220, 0.18, 'square', 0.07, 180); },
  ui() { tone(740, 0.06, 'triangle', 0.06); },
};

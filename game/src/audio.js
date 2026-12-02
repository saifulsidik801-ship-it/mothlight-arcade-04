// audio.js — synthesized sound: no audio files, everything is WebAudio.
// One job: make the game sound alive without a single network request.

let ctx = null;
let muted = false;

/** Create the context on the first user gesture. Safe to call any time. */
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

export function setMuted(m) { muted = m; }

/** A short oscillator blip with an exponential falloff. */
function blip(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

export const sfx = {
  shoot() { blip(880, 0.07, 'square', 0.05, 1320); },
  hit() { blip(220, 0.08, 'triangle', 0.09, 110); },
  down() { blip(520, 0.16, 'sawtooth', 0.08, 90); },
  petal() { blip(1320, 0.12, 'sine', 0.08, 1980); },
  graze() { blip(1560, 0.05, 'sine', 0.05, 2100); },
  dash() { blip(300, 0.14, 'sine', 0.07, 900); },
  hurt() { blip(140, 0.3, 'sawtooth', 0.12, 55); },
  boss() { blip(90, 0.6, 'sawtooth', 0.1, 45); blip(135, 0.6, 'square', 0.05, 60); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.22, 'sine', 0.08), i * 90)); },
  over() { [392, 311, 233, 175].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'triangle', 0.09), i * 140)); },
};

/** A soft ambient drone: two detuned sines through a slow LFO. Started once. */
let droneOn = false;
export function startDrone() {
  if (!ctx || droneOn) return;
  droneOn = true;
  try {
    const g = ctx.createGain(); g.gain.value = 0.035; g.connect(ctx.destination);
    for (const f of [110, 164.8]) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      o.connect(g); o.start();
    }
  } catch { /* silence is fine */ }
}

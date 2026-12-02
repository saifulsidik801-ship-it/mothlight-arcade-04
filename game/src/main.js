// SPDX-License-Identifier: MIT
// MOTHLIGHT v4 — entry module. Owns the game loop, input, spawning,
// collisions, graze scoring, boss fights and the WebAudio synth.
// Rendering lives in scene.js, panels in hud.js, numbers in state.js.

import {
  freshState, groveForWave, bossForWave, waveName,
  MOTHS, WEAPONS, FOES, TOTAL_WAVES, GRAZE_SCORE, PETAL_MAX, GROVES, UPGRADES,
} from './state.js';
import { drawScene, loadImages } from './scene.js';
import { refreshHUD } from './hud.js';
import { freshShotState } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 640;

let st = freshState();
let imgs = {};
let lastT = 0;
let fireCd = 0;
let wispCd = 0;
let spawnLeft = { wasp: 0, bat: 0, mote: 0 };
let spawnT = 0;
let bossShotT = 0;

// ---------- tiny WebAudio synth (no audio files) ----------
let audioCtx = null;
function ac() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  return audioCtx;
}
function tone(freq, dur, type, vol, slideTo) {
  if (st.muted) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.08, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur);
}
const sfx = {
  shoot: () => tone(880, 0.07, 'square', 0.03, 440),
  hit: () => tone(180, 0.12, 'sawtooth', 0.09, 90),
  graze: () => tone(1320, 0.09, 'sine', 0.06, 1760),
  pickup: () => { tone(660, 0.1, 'sine', 0.07, 990); },
  boss: () => { tone(110, 0.7, 'sawtooth', 0.12, 55); tone(165, 0.7, 'sawtooth', 0.08, 82); },
  over: () => { tone(330, 0.9, 'triangle', 0.1, 110); },
  clear: () => { tone(523, 0.12, 'sine', 0.07); setTimeout(() => tone(784, 0.16, 'sine', 0.07), 110); },
};

// ---------- input ----------
const keys = {};
let mouse = { x: 640, y: 300, down: false };
window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
  if (e.key === ' ' || e.key === 'Enter') {
    if (st.mode === 'title') startGame();
  }
  if (e.key.toLowerCase() === 'r') startGame();
  if (e.key.toLowerCase() === 'p' && st.mode === 'play') st.paused = !st.paused;
  if (e.key.toLowerCase() === 'm') { st.muted = !st.muted; }
  const pick = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='].indexOf(e.key);
  if (pick >= 0 && pick < MOTHS.length) { st.mothIndex = pick; refreshHUD(st); }
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * 1280;
  mouse.y = ((e.clientY - r.top) / r.height) * 640;
});
canvas.addEventListener('mousedown', (e) => {
  mouse.down = true;
  if (st.mode === 'title') startGame();
});
window.addEventListener('mouseup', () => { mouse.down = false; });

// ---------- moth perks ----------
function mothSpeed() {
  return 260 * (MOTHS[st.mothIndex].perk === 'swift' ? 1.25 : 1);
}
function mothDamage() {
  const w = WEAPONS[st.weaponIndex];
  return w.dmg * (MOTHS[st.mothIndex].perk === 'heavy' ? 1.3 : 1);
}
function scoreMult() {
  return MOTHS[st.mothIndex].perk === 'rich' ? 1.5 : 1;
}
function fuelDrain() {
  return MOTHS[st.mothIndex].perk === 'thrifty' ? 0.55 : 0.9;
}
function dashCooldown() {
  return MOTHS[st.mothIndex].perk === 'dash' ? 0.7 : 1.2;
}

function addScore(n) {
  st.score += Math.round(n * scoreMult());
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 120;
    st.sparks.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.5 + Math.random() * 0.3, max: 0.8, size: 2 + Math.random() * 3, color,
    });
  }
}

function dropOrb(x, y) {
  st.orbs.push({ x, y, vy: 24 + Math.random() * 20 });
}

// ---------- waves & bosses ----------
function startWave(n) {
  st.wave = n;
  st.groveIndex = groveForWave(n);
  st.bg = GROVES[st.groveIndex].bg;
  st.waveKills = 0;
  spawnLeft = { wasp: 8 + n * 2, bat: 4 + n, mote: 3 + Math.floor(n / 2) };
  st.waveTotal = spawnLeft.wasp + spawnLeft.bat + spawnLeft.mote;
  st.waveLeft = st.waveTotal;
  spawnT = 0;
  const boss = bossForWave(n);
  if (boss) {
    st.boss = { name: boss.name, hp: boss.hp, max: boss.hp, pattern: boss.pattern, img: boss.img, x: 830, y: 300, r: 150, t: 0 };
    st.banner = {
      big: `BOSS: ${boss.name.toUpperCase()}`,
      sub: `${boss.hp.toLocaleString('en-US')} HP · ${boss.pattern} pattern · fell it for +1,000`,
      bossHp: { name: boss.name, hp: boss.hp, max: boss.hp },
    };
    bossShotT = 1.2;
    sfx.boss();
  } else {
    st.boss = null;
    st.banner = { big: `WAVE ${n} — ${waveName(n).toUpperCase()}`, sub: 'Clear every foe to light the next grove' };
  }
  st.bannerT = 2.6;
  refreshHUD(st);
}

function spawnOne() {
  const kinds = [];
  if (spawnLeft.wasp > 0) kinds.push('wasp');
  if (spawnLeft.bat > 0) kinds.push('bat');
  if (spawnLeft.mote > 0) kinds.push('mote');
  if (!kinds.length) return;
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  spawnLeft[kind] -= 1;
  const max = FOES[kind].hp;
  const elite = Math.random() < 0.08;
  st.foes.push({
    kind, x: 260 + Math.random() * 760, y: -30, hp: elite ? max * 2 : max,
    max: elite ? max * 2 : max, seed: Math.random() * 10, elite,
    vx: 0, vy: 34 + Math.random() * 26,
  });
}

function bossFan() {
  const b = st.boss;
  if (!b) return;
  for (let i = 0; i < 11; i++) {
    const a = Math.PI / 2 + ((i - 5) / 5) * 0.9;
    st.foeShots.push({ x: b.x, y: b.y + 40, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, grazed: false });
  }
}

function startGame() {
  const best = Math.max(st.best, st.score);
  st = freshState();
  st.best = best;
  st.mode = 'play';
  st.moth.x = 640;
  st.moth.y = 470;
  const wispOwned = UPGRADES.find((u) => u.name === 'Wisp Ally')?.owned;
  if (wispOwned || MOTHS[st.mothIndex].perk === 'wisp') st.wisp = { x: 600, y: 440 };
  startWave(1);
}

function loseLife(cause) {
  st.lives -= 1;
  st.combo = 0;
  st.fuel = 55;
  st.moth.invuln = 2;
  burst(st.moth.x, st.moth.y, '#ff6b6b', 18);
  if (st.lives <= 0) {
    st.mode = 'over';
    st.felledBy = cause || 'the dark';
    st.waveHistory.push({ wave: st.wave, score: st.score, down: st.waveKills, petals: st.petalsRun });
    st.best = Math.max(st.best, st.score);
    sfx.over();
  } else {
    st.banner = { big: 'THE LANTERN FLICKERS', sub: 'A life is lost — gather moonpetals to refuel' };
    st.bannerT = 2.2;
  }
  refreshHUD(st);
}

// ---------- per-frame update ----------
function stepMoth(dt) {
  const m = st.moth;
  let dx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let dy = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  const sp = mothSpeed();
  m.x = Math.max(240, Math.min(1040, m.x + (dx / len) * sp * dt));
  m.y = Math.max(80, Math.min(545, m.y + (dy / len) * sp * dt));
  m.aim = Math.atan2(mouse.y - m.y, mouse.x - m.x);
  if (m.dashCd > 0) m.dashCd -= dt;
  if (m.invuln > 0) m.invuln -= dt;
  if (keys['shift'] && m.dashCd <= 0) {
    m.dashCd = dashCooldown();
    m.x = Math.max(240, Math.min(1040, m.x + (dx / len) * 90));
    m.y = Math.max(80, Math.min(545, m.y + (dy / len) * 90));
    m.invuln = Math.max(m.invuln, 0.35);
    burst(m.x, m.y, '#6ee7ff', 8);
  }
}

function stepFire(dt) {
  fireCd -= dt;
  const firing = keys[' '] || mouse.down;
  if (!firing || fireCd > 0) return;
  const w = WEAPONS[st.weaponIndex];
  fireCd = 1 / w.rate;
  const pierce = MOTHS[st.mothIndex].perk === 'pierce';
  for (let i = 0; i < w.spread; i++) {
    const off = (i - (w.spread - 1) / 2) * 0.14;
    const a = st.moth.aim + off;
    st.bolts.push({ x: st.moth.x + Math.cos(a) * 24, y: st.moth.y + Math.sin(a) * 24, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, pierce });
    st.shotsFired += 1;
  }
  sfx.shoot();
  // The wisp ally snipes the nearest foe on its own clock.
  wispCd -= dt;
  if (st.wisp && wispCd <= 0 && st.foes.length) {
    wispCd = 0.5;
    const near = st.foes.reduce((a, b) => (Math.hypot(a.x - st.moth.x, a.y - st.moth.y) < Math.hypot(b.x - st.moth.x, b.y - st.moth.y) ? a : b));
    const a = Math.atan2(near.y - st.moth.y, near.x - st.moth.x);
    st.bolts.push({ x: st.moth.x, y: st.moth.y, vx: Math.cos(a) * 460, vy: Math.sin(a) * 460, pierce: false });
  }
}

function stepFoes(dt, now) {
  spawnT -= dt;
  if (spawnT <= 0 && (spawnLeft.wasp + spawnLeft.bat + spawnLeft.mote) > 0) {
    spawnT = 0.55;
    spawnOne();
    spawnOne();
  }
  for (const f of st.foes) {
    f.y += f.vy * dt;
    f.x += Math.sin(now * 1.4 + f.seed) * 26 * dt;
    if (f.y > 620) { f.y = -20; f.x = 260 + Math.random() * 760; }
  }
  if (st.boss) {
    const b = st.boss;
    b.t += dt;
    b.x = 830 + Math.sin(b.t * 0.5) * 60;
    b.y = 300 + Math.sin(b.t * 0.8) * 24;
    bossShotT -= dt;
    if (bossShotT <= 0) { bossShotT = 1.6; bossFan(); }
    if (st.banner && st.banner.bossHp) {
      st.banner.bossHp.hp = b.hp;
    }
  }
  // Wave cleared: every foe spawned and felled.
  if (!st.boss && st.foes.length === 0 && (spawnLeft.wasp + spawnLeft.bat + spawnLeft.mote) === 0 && st.waveTotal > 0) {
    addScore(100 * st.wave);
    sfx.clear();
    if (st.wave >= TOTAL_WAVES) {
      st.mode = 'over';
      st.felledBy = null;
      st.waveHistory.push({ wave: st.wave, score: st.score, down: st.waveKills, petals: st.petalsRun });
      st.best = Math.max(st.best, st.score);
    } else {
      startWave(st.wave + 1);
    }
  }
}

function stepShots(dt) {
  for (const b of st.bolts) { b.x += b.vx * dt; b.y += b.vy * dt; }
  st.bolts = st.bolts.filter((b) => b.x > -20 && b.x < 1300 && b.y > -20 && b.y < 660);
  for (const s of st.foeShots) { s.x += s.vx * dt; s.y += s.vy * dt; }
  st.foeShots = st.foeShots.filter((s) => s.x > -20 && s.x < 1300 && s.y > -20 && s.y < 660);
  for (const o of st.orbs) { o.y += o.vy * dt; if (o.y > 600) o.y = 80; }
  for (const p of st.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  st.sparks = st.sparks.filter((p) => p.life > 0);
  for (const f of st.floats) { f.y -= 22 * dt; f.life -= dt; }
  st.floats = st.floats.filter((f) => f.life > 0);
}

function stepCollisions() {
  const m = st.moth;
  // Bolts vs foes (and the boss).
  for (const b of st.bolts) {
    if (b.spent) continue;
    for (const f of st.foes) {
      if (f.hp <= 0) continue;
      if (Math.hypot(b.x - f.x, b.y - f.y) < 26) {
        f.hp -= mothDamage();
        st.shotsHit += 1;
        if (!b.pierce) b.spent = true;
        if (f.hp <= 0) {
          addScore(FOES[f.kind].score + st.combo * 2);
          st.kills += 1;
          st.waveKills += 1;
          st.waveLeft = Math.max(0, st.waveTotal - st.waveKills);
          burst(f.x, f.y, f.kind === 'wasp' ? '#ff5fd2' : '#6ee7ff', 10);
          if (f.elite || Math.random() < 0.25) dropOrb(f.x, f.y);
          if (MOTHS[st.mothIndex].perk === 'vampire') st.fuel = Math.min(100, st.fuel + 4);
        }
        break;
      }
    }
    if (!b.spent && st.boss) {
      const bo = st.boss;
      if (Math.hypot(b.x - bo.x, b.y - bo.y) < bo.r) {
        bo.hp -= mothDamage();
        st.shotsHit += 1;
        if (!b.pierce) b.spent = true;
        burst(b.x, b.y, '#ff5fd2', 4);
        if (bo.hp <= 0) {
          addScore(1000);
          st.bossBonus += 1000;
          st.bossesFelled += 1;
          burst(bo.x, bo.y, '#f5c542', 40);
          st.banner = { big: `${bo.name.toUpperCase()} FELLED`, sub: '+1,000 — the grove breathes again' };
          st.bannerT = 2.6;
          st.boss = null;
          sfx.clear();
        }
      }
    }
  }
  st.bolts = st.bolts.filter((b) => !b.spent);
  st.foes = st.foes.filter((f) => f.hp > 0);
  // Enemy bullets: graze close, hurt on contact.
  for (const s of st.foeShots) {
    const d = Math.hypot(s.x - m.x, s.y - m.y);
    if (!s.grazed && d < 52 && d >= 18) {
      s.grazed = true;
      st.grazes += 1;
      st.combo += 1;
      st.comboBest = Math.max(st.comboBest, st.combo);
      st.comboTimer = 3;
      addScore(GRAZE_SCORE);
      st.grazeFlash = 0.7;
      st.floats.push({ x: m.x, y: m.y - 30, text: 'GRAZE +25', color: '#7dff9a', big: true, life: 0.9, max: 0.9 });
      sfx.graze();
    }
    if (d < 18 && m.invuln <= 0) {
      s.spent = true;
      loseLife('a thornwasps’ bullet');
    }
  }
  st.foeShots = st.foeShots.filter((s) => !s.spent);
  // Foes that reach the moth.
  for (const f of st.foes) {
    if (Math.hypot(f.x - m.x, f.y - m.y) < 30 && m.invuln <= 0) {
      f.hp -= 10;
      loseLife(f.kind === 'wasp' ? 'a thornwasp' : f.kind === 'bat' ? 'a sporebat' : 'a spore mote');
      break;
    }
  }
  // Moonpetal pickups feed the lantern.
  for (const o of st.orbs) {
    if (Math.hypot(o.x - m.x, o.y - m.y) < 34) {
      o.spent = true;
      const val = MOTHS[st.mothIndex].perk === 'petals' ? 2 : 1;
      st.petals = Math.min(PETAL_MAX, st.petals + val);
      st.petalsRun += val;
      st.fuel = Math.min(100, st.fuel + 12);
      addScore(25);
      sfx.pickup();
    }
  }
  st.orbs = st.orbs.filter((o) => !o.spent);
}

function update(dt, now) {
  if (st.mode !== 'play' || st.paused) return;
  st.timeSec += dt;
  st.fuel -= fuelDrain() * dt;
  if (st.fuel <= 0) {
    st.fuel = 0;
    loseLife('an empty lantern');
    if (st.mode !== 'play') return;
  }
  if (st.comboTimer > 0) {
    st.comboTimer -= dt;
    if (st.comboTimer <= 0) st.combo = 0;
  }
  if (st.bannerT > 0) {
    st.bannerT -= dt;
    if (st.bannerT <= 0 && !(st.boss && st.banner && st.banner.bossHp)) st.banner = null;
  }
  if (st.grazeFlash > 0) st.grazeFlash -= dt;
  stepMoth(dt);
  stepFire(dt);
  stepFoes(dt, now);
  stepShots(dt);
  stepCollisions();
}

function frame(t) {
  const now = t / 1000;
  const dt = Math.min(0.05, Math.max(0, (t - lastT) / 1000 || 0.016));
  lastT = t;
  update(dt, now);
  drawScene(ctx, st, imgs, now);
  refreshHUD(st);
  requestAnimationFrame(frame);
}

// ---------- boot ----------
const shotParam = new URLSearchParams(location.search).get('shot');
loadImages().then((loaded) => {
  imgs = loaded;
  if (shotParam) {
    // Frozen staged scene: render once with a fixed clock so the capture
    // is identical every time the page loads.
    st = freshShotState(shotParam);
    drawScene(ctx, st, imgs, 8.0);
    refreshHUD(st);
    document.title = `MOTHLIGHT — shot ${shotParam}`;
    return;
  }
  refreshHUD(st);
  requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
});

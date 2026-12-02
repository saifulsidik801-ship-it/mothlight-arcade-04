// main.js — boot, game loop, collisions, wave flow, input.
// One job: turn the modules into a playable game, and stage screenshots on demand.

import { freshState, MOTHS, groveForWave, bossForWave } from './state.js';
import { buildQueue, nextWaveLabel, waveComp } from './waves.js';
import { spawnEnemy, spawnBoss, stepEnemy } from './enemies.js';
import { freshMoth, stepMoth, fireBolts } from './moth.js';
import { drawScene, loadImages } from './scene.js';
import { buildHud, updateHud, logEvent, showBanner, hideBanner, showGraze } from './hud.js';
import { ensureAudio, setMuted, sfx, startDrone } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
let W = 1280, H = 640;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = freshState();
state.mothDef = MOTHS[0];
state.spread = 3;
state.groveName = groveForWave(1).name;
state.boss = null; state.bossName = ''; state.bossHp = 0; state.bossMax = 0;
state.bullets = [];

const g = {
  state, images: {}, grove: groveForWave(1), wisp: false,
  moth: freshMoth(W, H), enemies: [], bullets: state.bullets,
  petals: [], floats: [], parts: [],
  banner: null, grazeFlash: false,
};
state.bullets = g.bullets;

const keys = new Set();
let spawnQueue = [];
let spawnT = 0;
let petalT = 6;
let lastTs = 0;
let elapsed = 0;

function resize() {
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W; canvas.height = H;
}
window.addEventListener('resize', resize);
resize();

/** Start a wave: queue, HUD, grove, banner. */
function startWave(n) {
  state.wave = n;
  state.waveKills = 0; state.waveHitsTaken = 0; state.petalsThisWave = 0;
  const { queue, comp, boss } = buildQueue(n);
  spawnQueue = queue;
  state.waveTotal = comp.total + (boss ? 1 : 0);
  state.waveLeft = state.waveTotal;
  state.waveKills = 0;
  spawnT = 0.8;
  g.grove = groveForWave(n);
  state.groveName = g.grove.name;
  document.getElementById('hud-nextwave').innerHTML = nextWaveLabel(n + 1);
  if (boss) {
    state.boss = boss.name; state.bossName = boss.name;
    state.bossHp = boss.hp; state.bossMax = boss.hp;
    if (state.phase === 'play') showBanner(`BOSS: ${boss.name.toUpperCase()}`, `${boss.hp.toLocaleString()} HP · ${boss.pattern} pattern · fel it for +1,000`, 2600);
    sfx.boss();
  } else if (state.phase === 'play') {
    showBanner(`WAVE ${n}`, `${g.grove.name} · ${state.waveTotal} foes · feed the lantern`, 2000);
  }
  logEvent(state, `<b>WAVE ${n}</b> begins — ${g.grove.name}`);
}

/** Score a kill: combo, points, bestiary, particles, sound. */
function killEnemy(e, idx) {
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo || 0, state.combo);
  state.comboTimer = 3;
  const pts = e.score + state.combo * 5;
  state.score += pts;
  state.kills += 1; state.waveKills += 1;
  state.waveLeft = Math.max(0, state.waveLeft - 1);
  state.bestiary[e.kind === 'boss' ? 'boss' : e.kind] = (state.bestiary[e.kind === 'boss' ? 'boss' : e.kind] || 0) + 1;
  g.floats.push({ x: e.x, y: e.y - 20, txt: `+${pts}`, color: '#f5c542', life: 1, max: 1 });
  for (let i = 0; i < 8; i++) {
    g.parts.push({ x: e.x, y: e.y, r: 2 + Math.random() * 2, color: e.color || '#ffd76a', life: 0.7, max: 0.7, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160 });
  }
  if (e.kind === 'boss') {
    state.score += 1000;
    state.boss = null;
    logEvent(state, `<span class="g">BOSS DOWN</span> — <b>${e.name}</b> felled · <b>+1,000</b>`);
    showBanner('BOSS FELLED', `${e.name} is ash · +1,000 · the grove breathes`, 2400);
    sfx.clear();
  } else {
    logEvent(state, `${e.kind === 'boss' ? 'BOSS' : (e.elite ? 'ELITE ' : '')}${e.kind} down · <b>+${pts}</b>`);
    sfx.down();
  }
  g.enemies.splice(idx, 1);
}

/** Lose a life. `why` is shown in the log and the banner. */
function loseLife(why) {
  if (g.moth.invuln > 0 || state.phase !== 'play') return;
  state.lives -= 1;
  state.combo = 0;
  state.waveHitsTaken += 1;
  state.fuel = 50;
  g.moth.invuln = 2;
  sfx.hurt();
  logEvent(state, `<span class="p">HIT</span> — ${why} · lives left <b>${state.lives}</b>`);
  if (state.lives <= 0) return gameOver(why);
  showBanner('THE LANTERN FLICKERS', `${why} · ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left`, 1800);
}

/** End the run: fill the game-over screen and show it. */
function gameOver(why) {
  state.phase = 'over';
  state.over = true;
  state.best = Math.max(state.best, state.score);
  document.getElementById('over-score').textContent = state.score.toLocaleString('en-US');
  const acc = state.shots ? Math.round(100 * state.hits / state.shots) : 0;
  const rows = [
    ['Waves reached', `Wave ${state.wave} / 40`],
    ['Foes felled', String(state.kills)],
    ['Grazes', String(state.grazes)],
    ['Moonpetals', `${state.petals} / 12`],
    ['Best combo', `×${state.bestCombo || state.combo}`],
    ['Accuracy', `${acc}% (${state.hits}/${state.shots})`],
    ['Time alive', `${Math.floor(state.time / 60)}:${String(Math.floor(state.time % 60)).padStart(2, '0')}`],
    ['Felled by', why],
  ];
  document.getElementById('over-stats').innerHTML = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
  document.getElementById('over-waves').innerHTML = state.history.slice(-5).map((h) =>
    `<tr><td>Wave ${h.wave}</td><td>${h.score.toLocaleString('en-US')} · ${h.kills} down · ${h.petals} petals</td></tr>`).join('') || '<tr><td>—</td><td>No waves cleared</td></tr>';
  document.getElementById('over-bestiary').innerHTML =
    `Thornwasps ×${state.bestiary.wasp ?? 0}<br>Sporebats ×${state.bestiary.bat ?? 0}<br>Spore motes ×${state.bestiary.spore ?? 0}<br>Bosses ×${state.bestiary.boss ?? 0} / 8<br><span class="dim">The grove keeps your best: ${state.best.toLocaleString('en-US')}</span>`;
  document.getElementById('over-screen').classList.remove('hidden');
  document.getElementById('banner').classList.add('hidden');
  document.getElementById('stage').classList.add('overlay-mode');
  sfx.over();
  logEvent(state, `<span class="p">GAME OVER</span> — ${why} · final <b>${state.score.toLocaleString('en-US')}</b>`);
}

/** Wave cleared: bonus, history, next wave. */
function waveClear() {
  const bonus = 500 + state.wave * 25;
  state.score += bonus;
  state.history.push({ wave: state.wave, score: state.score, kills: state.waveKills, petals: state.petalsThisWave });
  logEvent(state, `<span class="g">WAVE ${state.wave} CLEARED</span> · bonus <b>+${bonus}</b>`);
  showBanner(`WAVE ${state.wave} CLEARED`, `+${bonus} bonus · ${state.waveKills} down · ${state.petalsThisWave} petals`, 2200);
  sfx.clear();
  startWave(state.wave + 1);
}

/** One tick of the simulation. */
function update(dt) {
  if (state.phase !== 'play') return;
  state.time += dt;
  state.fuel -= dt * 1.2;
  if (state.fuel <= 0) { state.fuel = 0; loseLife('The lantern burned dry'); }
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }
  // Moth movement, dash and graze (stepMoth's contract: moth, keys, dt,
  // state, W, H, enemies — it reads state.mothDef and state.bullets).
  const ev = stepMoth(g.moth, keys, dt, state, W, H, g.enemies);
  if (ev.graze) {
    state.grazes += ev.graze;
    state.combo += ev.graze;
    state.bestCombo = Math.max(state.bestCombo || 0, state.combo);
    state.comboTimer = 3;
    state.score += 25 * ev.graze;
    g.floats.push({ x: g.moth.x, y: g.moth.y - 34, txt: `GRAZE +${25 * ev.graze}`, color: '#7dff9a', life: 0.8, max: 0.8 });
    g.grazeFlash = true;
    showGraze();
    sfx.graze();
  }
  if (ev.dash) sfx.dash();
  // Fire on hold — fireBolts(moth, dt, state) reads m.fireHeld and state.spread.
  g.moth.fireHeld = keys.has(' ') || g.mouseDown;
  const newBolts = fireBolts(g.moth, dt, state);
  if (newBolts.length) { g.bullets.push(...newBolts); sfx.shoot(); }
  // Spawn the wave queue. spawnEnemy(kind, wave, comp, W, H, images);
  // bosses come from spawnBoss, not the generic spawner.
  if (spawnQueue.length) {
    spawnT -= dt;
    if (spawnT <= 0) {
      const k = spawnQueue.shift();
      if (k === 'boss') {
        const b = bossForWave(state.wave);
        if (b) g.enemies.push(spawnBoss(b, W, g.images));
      } else {
        g.enemies.push(spawnEnemy(k, state.wave, waveComp(state.wave), W, H, g.images));
      }
      spawnT = 0.35;
    }
  }
  // Enemies move and shoot; stepEnemy(e, dt, moth, W, H) returns new bullets.
  for (const e of g.enemies) {
    e.flash = Math.max(0, (e.flash || 0) - dt);
    const nb = stepEnemy(e, dt, g.moth, W, H);
    if (nb && nb.length) g.bullets.push(...nb);
  }
  for (const b of g.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
  // Own bolts hit enemies.
  for (let bi = g.bullets.length - 1; bi >= 0; bi--) {
    const b = g.bullets[bi];
    if (b.foe) continue;
    for (let ei = g.enemies.length - 1; ei >= 0; ei--) {
      const e = g.enemies[ei];
      const dx = b.x - e.x, dy = b.y - e.y;
      const rr = (e.kind === 'boss' ? e.r : e.r) + 8;
      if (dx * dx + dy * dy < rr * rr) {
        e.hp -= 12; e.flash = 0.12;
        if (e.kind === 'boss') state.bossHp = Math.max(0, e.hp);
        state.hits += 1;
        g.bullets.splice(bi, 1);
        if (e.hp <= 0) {
          if (e.kind === 'boss') state.bossHp = 0;
          killEnemy(e, ei);
        }
        break;
      }
    }
  }
  // Foe bullets: graze (close pass) or hit.
  for (let bi = g.bullets.length - 1; bi >= 0; bi--) {
    const b = g.bullets[bi];
    if (!b.foe) continue;
    // Graze is awarded by stepMoth (it marks b.grazed); here only the hit counts.
    const dx = b.x - g.moth.x, dy = b.y - g.moth.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < 20 * 20) {
      g.bullets.splice(bi, 1);
      loseLife('Struck by thornfire');
    }
  }
  // Enemy touches moth.
  for (let ei = g.enemies.length - 1; ei >= 0; ei--) {
    const e = g.enemies[ei];
    const dx = e.x - g.moth.x, dy = e.y - g.moth.y;
    const rr = e.r + 16;
    if (dx * dx + dy * dy < rr * rr) {
      g.enemies.splice(ei, 1);
      if (e.kind !== 'boss') loseLife(`A ${e.kind === 'wasp' ? 'thornwasp' : e.kind === 'bat' ? 'sporebat' : 'spore'} rammed the light`);
      else loseLife(`The ${e.name} crushed the light`);
    }
  }
  // Petals: drift in, refuel on touch.
  petalT -= dt;
  if (petalT <= 0) {
    petalT = 6;
    g.petals.push({ x: 260 + Math.random() * (W - 520), y: 130 + Math.random() * (H - 300), seed: Math.random() * 9 });
  }
  for (let pi = g.petals.length - 1; pi >= 0; pi--) {
    const p = g.petals[pi];
    const dx = p.x - g.moth.x, dy = p.y - g.moth.y;
    if (dx * dx + dy * dy < 34 * 34) {
      g.petals.splice(pi, 1);
      state.petals += 1; state.petalsThisWave += 1;
      state.fuel = Math.min(100, state.fuel + 9);
      state.score += 15;
      g.floats.push({ x: p.x, y: p.y - 12, txt: '+15 fuel', color: '#6ee7ff', life: 0.8, max: 0.8 });
      sfx.petal();
    }
  }
  // Decay floats and particles.
  for (let i = g.floats.length - 1; i >= 0; i--) { g.floats[i].life -= dt; if (g.floats[i].life <= 0) g.floats.splice(i, 1); }
  for (let i = g.parts.length - 1; i >= 0; i--) {
    const p = g.parts[i];
    p.life -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
    if (p.life <= 0) g.parts.splice(i, 1);
  }
  // Off-screen cleanup.
  g.bullets = g.bullets.filter((b) => b.y > -30 && b.y < H + 30 && b.x > -30 && b.x < W + 30);
  state.bullets = g.bullets;
  // Wave cleared when the queue is empty and no foes remain.
  if (!spawnQueue.length && !g.enemies.length && state.phase === 'play') waveClear();
}

/** Render loop. */
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  elapsed += dt;
  // In shot mode the staged scene is frozen: no simulation, so the seeded
  // bolts, floats and particles are still on screen at capture time.
  if (!shot) update(dt);
  drawScene(ctx, g, W, H, elapsed);
  if (state.phase === 'play' || state.phase === 'over') updateHud(state, g.moth);
  g.grazeFlash = false;
  requestAnimationFrame(frame);
}

/** Start a fresh run from the title screen. */
function startGame() {
  if (state.phase === 'play') return;
  const keep = state.best;
  const mi = state.mothIndex;
  Object.assign(state, freshState());
  state.best = keep;
  state.mothIndex = mi;
  state.phase = 'play';
  state.mothDef = MOTHS[state.mothIndex];
  state.spread = 3;
  state.groveName = groveForWave(1).name;
  state.bullets = [];
  g.moth = freshMoth(W, H);
  g.moth.tint = state.mothDef.hue;
  g.enemies = []; g.bullets = state.bullets; g.petals = []; g.floats = []; g.parts = [];
  g.grove = groveForWave(1);
  g.wisp = false;
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('over-screen').classList.add('hidden');
  document.getElementById('stage').classList.remove('overlay-mode');
  document.getElementById('hud-nextwave').innerHTML = nextWaveLabel(2);
  ensureAudio(); startDrone();
  startWave(1);
  logEvent(state, `<b>WAVE 1</b> begins — Moonpetal Grove`);
}

/** Restart after game over. */
function restart() {
  if (state.phase !== 'over') return;
  startGame();
}

/* ---------- input ---------- */
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') { e.preventDefault(); keys.add(' '); }
  else keys.add(e.key.toLowerCase());
  if (state.phase === 'title' && (e.key === ' ' || e.key === 'Enter')) startGame();
  if (state.phase === 'over' && (e.key === 'r' || e.key === 'R')) restart();
  if (e.key === 'p' || e.key === 'P') {
    if (state.phase === 'play') { state.phase = 'pause'; showBanner('PAUSED', 'Press P to resume', 0); }
    else if (state.phase === 'pause') { state.phase = 'play'; hideBanner(); }
  }
  if (e.key === 'm' || e.key === 'M') { g.muted = !g.muted; setMuted(g.muted); }
  if (state.phase === 'title') {
    const map = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 0: 9, '-': 10, '=': 11 };
    if (e.key in map) {
      state.mothIndex = map[e.key];
      state.mothDef = MOTHS[state.mothIndex];
      buildHud(state);
    }
  }
});
window.addEventListener('keyup', (e) => { keys.delete(e.key === ' ' ? ' ' : e.key.toLowerCase()); });
window.addEventListener('mousemove', (e) => { g.mouse = { x: e.clientX, y: e.clientY }; });
window.addEventListener('mousedown', (e) => {
  g.mouseDown = true;
  if (state.phase === 'title') startGame();
});
window.addEventListener('mouseup', () => { g.mouseDown = false; });

/* ---------- boot ---------- */
loadImages({
  'moth-hero.png': 'assets/moth-hero.png',
  'bg-grove.jpg': 'assets/bg-grove.jpg',
  'bg-title.jpg': 'assets/bg-title.jpg',
  'bg-ember.jpg': 'assets/bg-ember.jpg',
  'bg-over.jpg': 'assets/bg-over.jpg',
  'boss-thornqueen.png': 'assets/boss-thornqueen.png',
  'boss-gloomshroom.png': 'assets/boss-gloomshroom.png',
  'boss-motheater.jpg': 'assets/boss-motheater.jpg',
  'enemy-wasp.png': 'assets/enemy-wasp.png',
  'enemy-bat.png': 'assets/enemy-bat.png',
  'companion-wisp.png': 'assets/companion-wisp.png',
  'orb-moonpetal.png': 'assets/orb-moonpetal.png',
  'powerup-lantern.png': 'assets/powerup-lantern.png',
}).then((imgs) => {
  g.images = imgs;
  buildHud(state);
  logEvent(state, 'The last lantern is lit — <b>40 waves</b> stand between you and the dawn.');
  logEvent(state, 'A <span class="g">moonpetal</span> drifts by — gather them to keep the flame alive.');
  logEvent(state, '<span class="p">Thornwasps</span> stir in the thorns — graze them <b>CLOSE</b> for +25.');
  g.moth.tint = state.mothDef.hue;
  if (shot) {
    state.phase = 'play';
    stageShot(g, shot, W, H);
    if (shot === 'title') {
      document.getElementById('stage').classList.add('overlay-mode');
    } else if (shot === 'over') {
      // gameOver fills the stats tables and shows the over screen.
      document.getElementById('title-screen').classList.add('hidden');
      gameOver('Felled by the Thorn Queen');
    } else {
      document.getElementById('title-screen').classList.add('hidden');
      document.getElementById('stage').classList.remove('overlay-mode');
    }
    if (g.banner) {
      showBanner(g.banner.big, g.banner.sub, 0);
      if (g.banner.big.startsWith('BOSS')) document.getElementById('banner-boss').classList.remove('hidden');
    }
  }
  requestAnimationFrame(frame);
});

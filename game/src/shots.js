// shots.js — deterministic staged states for the four screenshots.
// One job: put the game into a dense, readable moment on demand (?shot=...).
// These are real renders of the game's own code: same loop, same HUD, fixed state.

import { freshState, groveForWave, bossForWave } from './state.js';
import { nextWaveLabel } from './waves.js';

/** Stage the game for a screenshot. `g` is the game object from main.js. */
export function stageShot(g, shot, W, H) {
  const s = g.state;
  if (shot === 'title') {
    s.phase = 'title';
    s.score = 7925; s.best = 7925; s.wave = 3; s.time = 167; s.fuel = 68;
    s.combo = 7; s.petals = 7; s.kills = 18; s.waveLeft = 10; s.waveTotal = 28;
    s.groveName = 'Moonpetal Grove';
    seedField(g, 'title', W, H);
    return;
  }
  if (shot === 'play') {
    s.phase = 'play';
    s.score = 9410; s.best = 9410; s.wave = 3; s.time = 214; s.fuel = 71;
    s.combo = 11; s.petals = 9; s.kills = 26; s.grazes = 12; s.waveLeft = 6; s.waveTotal = 34;
    s.groveName = 'Moonpetal Grove';
    g.grove = groveForWave(3);
    seedField(g, 'play', W, H);
    g.banner = { big: 'WAVE 3 — FRENZY', sub: 'Thornwasps at the lantern · graze them CLOSE for +25', until: 1e9 };
    g.grazeFlash = true;
    return;
  }
  if (shot === 'boss') {
    const boss = bossForWave(10);
    s.phase = 'play';
    s.score = 14230; s.best = 14230; s.wave = 10; s.time = 542; s.fuel = 54;
    s.combo = 14; s.petals = 9; s.kills = 104; s.grazes = 21; s.waveLeft = 1; s.waveTotal = 31;
    s.groveName = groveForWave(10).name;
    s.boss = boss.name; s.bossName = boss.name; s.bossHp = 812; s.bossMax = 1500;
    g.grove = groveForWave(10);
    document.getElementById('hud-nextwave').innerHTML = nextWaveLabel(11);
    seedField(g, 'boss', W, H);
    g.banner = { big: 'BOSS: THORN QUEEN', sub: '1,500 HP · thorn-fan pattern · fel it for +1,000', until: 1e9 };
    return;
  }
  // over
  s.phase = 'over';
  s.score = 7925; s.best = 7925; s.wave = 11; s.time = 612; s.fuel = 0; s.lives = 0;
  s.combo = 0; s.bestCombo = 11; s.petals = 11; s.kills = 143; s.grazes = 37; s.shots = 812; s.hits = 611;
  s.groveName = 'Gloomwood';
  g.grove = groveForWave(11);
  s.history = [
    { wave: 1, score: 420, kills: 9, petals: 3 },
    { wave: 2, score: 980, kills: 14, petals: 4 },
    { wave: 3, score: 1840, kills: 22, petals: 5 },
    { wave: 5, score: 3120, kills: 31, petals: 7 },
    { wave: 7, score: 4400, kills: 41, petals: 8 },
    { wave: 10, score: 6110, kills: 58, petals: 9 },
    { wave: 11, score: 7925, kills: 63, petals: 11 },
  ];
  seedField(g, 'over', W, H);
}

/** Fixed entity placement per shot: enemies, petals, bolts, floats, particles. */
function seedField(g, shot, W, H) {
  const cx = W / 2, cy = H * 0.62;
  g.moth.x = cx - 40; g.moth.y = cy;
  g.enemies = []; g.bullets = []; g.petals = []; g.floats = []; g.parts = [];
  if (shot === 'title') {
    // A calm grove: wasps drifting, petals floating, wisp beside the moth.
    g.enemies = [
      { kind: 'wasp', x: cx - 260, y: 220, r: 22, hp: 30, maxHp: 30, t: 1.2, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'bat', x: cx + 300, y: 260, r: 20, hp: 20, maxHp: 20, t: 2.4, flash: 0, art: 'enemy-bat.png' },
      { kind: 'wasp', x: cx + 180, y: 180, r: 22, hp: 30, maxHp: 30, t: 0.6, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'spore', x: cx - 120, y: 180, r: 14, hp: 12, maxHp: 12, t: 1.8, flash: 0, art: 'orb-moonpetal.png' },
      { kind: 'bat', x: cx + 380, y: 200, r: 20, hp: 20, maxHp: 20, t: 0.9, flash: 0, art: 'enemy-bat.png' },
    ];
    g.petals = [
      { x: cx - 180, y: 300, seed: 1 }, { x: cx + 120, y: 340, seed: 2 }, { x: cx + 260, y: 420, seed: 3 },
      { x: cx - 320, y: 380, seed: 4 }, { x: cx + 40, y: 440, seed: 5 },
    ];
    g.wisp = true;
    return;
  }
  if (shot === 'play') {
    g.enemies = [
      { kind: 'wasp', x: cx - 300, y: 200, r: 22, hp: 12, maxHp: 30, t: 1.1, flash: 0, elite: true, art: 'enemy-wasp.png' },
      { kind: 'wasp', x: cx - 140, y: 150, r: 22, hp: 30, maxHp: 30, t: 0.4, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'bat', x: cx + 60, y: 180, r: 20, hp: 20, maxHp: 20, t: 2.2, flash: 0, art: 'enemy-bat.png' },
      { kind: 'bat', x: cx + 240, y: 240, r: 20, hp: 8, maxHp: 20, t: 3.1, flash: 0, art: 'enemy-bat.png' },
      { kind: 'wasp', x: cx + 330, y: 160, r: 22, hp: 30, maxHp: 30, t: 1.8, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'spore', x: cx - 60, y: 250, r: 14, hp: 12, maxHp: 12, t: 0.9, flash: 0, art: 'orb-moonpetal.png' },
      { kind: 'wasp', x: cx - 380, y: 330, r: 22, hp: 30, maxHp: 30, t: 2.8, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'bat', x: cx - 210, y: 300, r: 20, hp: 20, maxHp: 20, t: 1.5, flash: 0, art: 'enemy-bat.png' },
      { kind: 'wasp', x: cx + 150, y: 300, r: 22, hp: 18, maxHp: 30, t: 2.6, flash: 0.2, art: 'enemy-wasp.png' },
      { kind: 'spore', x: cx + 340, y: 330, r: 14, hp: 12, maxHp: 12, t: 0.5, flash: 0, art: 'orb-moonpetal.png' },
      { kind: 'bat', x: cx - 60, y: 160, r: 20, hp: 20, maxHp: 20, t: 3.4, flash: 0, art: 'enemy-bat.png' },
      { kind: 'wasp', x: cx + 420, y: 260, r: 22, hp: 30, maxHp: 30, t: 1.3, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'spore', x: cx - 420, y: 200, r: 14, hp: 12, maxHp: 12, t: 2.1, flash: 0, art: 'orb-moonpetal.png' },
    ];
    g.bullets = [
      { x: cx - 40, y: cy - 60, vx: 0, vy: -520, r: 5, foe: false },
      { x: cx - 26, y: cy - 44, vx: 46, vy: -518, r: 5, foe: false },
      { x: cx - 54, y: cy - 44, vx: -46, vy: -518, r: 5, foe: false },
      { x: cx + 90, y: cy - 120, vx: 0, vy: -520, r: 5, foe: false },
      { x: cx - 120, y: cy - 90, vx: -30, vy: -520, r: 5, foe: false },
      { x: cx + 30, y: cy - 70, vx: 20, vy: -520, r: 5, foe: false },
      { x: cx - 200, y: 300, vx: 90, vy: 120, r: 5, foe: true, grazed: false },
      { x: cx + 150, y: 320, vx: -70, vy: 130, r: 5, foe: true, grazed: false },
      { x: cx - 90, y: 380, vx: 40, vy: 140, r: 5, foe: true, grazed: false },
      { x: cx + 260, y: 260, vx: -80, vy: 110, r: 5, foe: true, grazed: false },
      { x: cx - 320, y: 280, vx: 60, vy: 125, r: 5, foe: true, grazed: false },
      { x: cx + 40, y: 240, vx: 10, vy: 150, r: 5, foe: true, grazed: true },
    ];
    g.petals = [
      { x: cx - 200, y: 420, seed: 1 }, { x: cx + 90, y: 450, seed: 2 }, { x: cx + 290, y: 400, seed: 3 },
      { x: cx - 330, y: 440, seed: 4 }, { x: cx + 380, y: 430, seed: 5 },
    ];
    g.floats = [
      { x: cx - 300, y: 180, txt: '+50', color: '#f5c542', life: 0.9, max: 1 },
      { x: cx + 240, y: 220, txt: '+40', color: '#f5c542', life: 0.7, max: 1 },
      { x: cx + 90, y: 320, txt: 'GRAZE +25', color: '#7dff9a', life: 0.8, max: 1 },
      { x: cx + 150, y: 280, txt: '+65', color: '#f5c542', life: 0.85, max: 1 },
      { x: cx - 210, y: 280, txt: '+50', color: '#f5c542', life: 0.6, max: 1 },
      { x: cx - 60, y: 230, txt: 'GRAZE +25', color: '#7dff9a', life: 0.75, max: 1 },
    ];
    g.parts = [
      { x: cx - 300, y: 200, r: 3, color: '#ffd76a', life: 0.8, max: 1 },
      { x: cx - 290, y: 210, r: 2, color: '#ff9d2e', life: 0.6, max: 1 },
      { x: cx + 240, y: 240, r: 3, color: '#ff5fd2', life: 0.7, max: 1 },
      { x: cx + 150, y: 300, r: 3, color: '#ffd76a', life: 0.9, max: 1 },
      { x: cx - 210, y: 300, r: 2, color: '#6ee7ff', life: 0.7, max: 1 },
      { x: cx + 340, y: 330, r: 2, color: '#ff5fd2', life: 0.6, max: 1 },
      { x: cx - 60, y: 250, r: 3, color: '#7dff9a', life: 0.8, max: 1 },
      { x: cx + 420, y: 260, r: 2, color: '#ffd76a', life: 0.5, max: 1 },
    ];
    g.wisp = true;
    return;
  }

  if (shot === 'boss') {
    const boss = bossForWave(10);
    g.enemies = [
      { kind: 'boss', name: boss.name, x: cx + 120, y: 300, r: 88, hp: 812, maxHp: 1500, t: 1.0, flash: 0, art: boss.art, tint: boss.tint, pattern: boss.pattern },
      { kind: 'wasp', x: cx - 320, y: 200, r: 22, hp: 30, maxHp: 30, t: 0.7, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'bat', x: cx - 180, y: 160, r: 20, hp: 20, maxHp: 20, t: 1.9, flash: 0, art: 'enemy-bat.png' },
      { kind: 'wasp', x: cx + 330, y: 180, r: 22, hp: 30, maxHp: 30, t: 2.5, flash: 0, art: 'enemy-wasp.png' },
      { kind: 'spore', x: cx - 100, y: 160, r: 14, hp: 12, maxHp: 12, t: 1.3, flash: 0, art: 'orb-moonpetal.png' },
      { kind: 'bat', x: cx + 380, y: 320, r: 20, hp: 20, maxHp: 20, t: 2.2, flash: 0, art: 'enemy-bat.png' },
      { kind: 'wasp', x: cx - 420, y: 330, r: 22, hp: 30, maxHp: 30, t: 3.0, flash: 0, art: 'enemy-wasp.png' },
    ];
    g.bullets = [
      { x: cx - 40, y: cy - 60, vx: 0, vy: -520, r: 5, foe: false },
      { x: cx - 26, y: cy - 44, vx: 46, vy: -518, r: 5, foe: false },
      { x: cx - 54, y: cy - 44, vx: -46, vy: -518, r: 5, foe: false },
      { x: cx + 30, y: cy - 70, vx: 20, vy: -520, r: 5, foe: false },
      { x: cx + 120, y: 340, vx: 60, vy: 90, r: 5, foe: true, grazed: false },
      { x: cx + 60, y: 350, vx: -40, vy: 120, r: 5, foe: true, grazed: false },
      { x: cx + 180, y: 360, vx: 0, vy: 140, r: 5, foe: true, grazed: false },
      { x: cx + 220, y: 300, vx: 80, vy: 100, r: 5, foe: true, grazed: false },
      { x: cx + 20, y: 330, vx: -60, vy: 130, r: 5, foe: true, grazed: false },
      { x: cx + 90, y: 300, vx: 30, vy: 110, r: 5, foe: true, grazed: false },
      { x: cx - 200, y: 280, vx: 70, vy: 120, r: 5, foe: true, grazed: false },
      { x: cx + 260, y: 320, vx: -70, vy: 125, r: 5, foe: true, grazed: false },
    ];
    g.petals = [
      { x: cx - 240, y: 430, seed: 1 }, { x: cx + 60, y: 460, seed: 2 }, { x: cx + 310, y: 420, seed: 3 },
      { x: cx - 380, y: 400, seed: 4 },
    ];
    g.floats = [
      { x: cx + 120, y: 120, txt: '+150', color: '#f5c542', life: 0.9, max: 1 },
      { x: cx - 320, y: 180, txt: '+50', color: '#f5c542', life: 0.7, max: 1 },
      { x: cx + 60, y: 330, txt: 'GRAZE +25', color: '#7dff9a', life: 0.8, max: 1 },
      { x: cx + 220, y: 280, txt: '+40', color: '#f5c542', life: 0.75, max: 1 },
    ];
    g.parts = [
      { x: cx + 120, y: 240, r: 3, color: '#ff5fd2', life: 0.8, max: 1 },
      { x: cx + 90, y: 260, r: 2, color: '#ffd76a', life: 0.6, max: 1 },
      { x: cx + 150, y: 270, r: 3, color: '#ff5fd2', life: 0.7, max: 1 },
      { x: cx - 320, y: 200, r: 3, color: '#ffd76a', life: 0.9, max: 1 },
      { x: cx + 330, y: 180, r: 2, color: '#6ee7ff', life: 0.7, max: 1 },
      { x: cx - 100, y: 160, r: 2, color: '#7dff9a', life: 0.6, max: 1 },
    ];
    g.wisp = true;
    return;
  }
  // over — the run's last stand: a few embers, no foes, no wisp.
  g.enemies = [];
  g.bullets = [];
  g.petals = [
    { x: cx - 260, y: 400, seed: 1 }, { x: cx + 140, y: 430, seed: 2 }, { x: cx + 320, y: 390, seed: 3 },
  ];
  g.floats = [
    { x: cx - 40, y: 330, txt: '+50', color: '#f5c542', life: 0.4, max: 1 },
  ];
  g.parts = [
    { x: cx - 120, y: 380, r: 2, color: '#ff9d2e', life: 0.6, max: 1 },
    { x: cx + 80, y: 410, r: 3, color: '#ff5fd2', life: 0.7, max: 1 },
    { x: cx + 220, y: 360, r: 2, color: '#ffd76a', life: 0.5, max: 1 },
  ];
  g.wisp = false;
}

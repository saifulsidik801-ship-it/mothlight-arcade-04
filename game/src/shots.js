// SPDX-License-Identifier: MIT
// MOTHLIGHT v4 — staged screenshots. Each shot is a state with fixed
// numbers, frozen in place so the capture never drifts. The same numbers
// flow through state.js and hud.js, so a shot is exactly what a player
// would see at that moment of a run.

import { freshState } from './state.js';

/** Shared reset: a clean run, frozen, with the live entities emptied. */
function baseShot(st) {
  st.foes = [];
  st.bolts = [];
  st.foeShots = [];
  st.orbs = [];
  st.sparks = [];
  st.floats = [];
  st.boss = null;
  st.banner = null;
  st.bannerT = 0;
  st.grazeFlash = 0;
  st.frozen = true;
  st.paused = false;
  st.wisp = { x: 0, y: 0 };
  return st;
}

function foe(kind, x, y, seed, elite = false) {
  const max = kind === 'wasp' ? 30 : kind === 'bat' ? 20 : 12;
  return { kind, x, y, hp: max, max, seed, elite, vx: 0, vy: 0 };
}

function floatNote(x, y, text, color, big = false) {
  return { x, y, text, color, big, life: 1, max: 1 };
}

/** Wave 3 frenzy in the Moonpetal Grove: score 9,410, combo ×11. */
function stagePlay(st) {
  baseShot(st);
  Object.assign(st, {
    mode: 'play', wave: 3, score: 9410, best: 9410, timeSec: 214,
    fuel: 71, lives: 3, combo: 11, comboBest: 11, comboTimer: 2,
    grazes: 12, kills: 26, waveKills: 26, waveLeft: 6, waveTotal: 32,
    petals: 9, petalsRun: 9, bossBonus: 2000, bossesFelled: 2,
    mothIndex: 0, mothLevel: 1, groveIndex: 0, bg: 'bg-grove.jpg',
    banner: { big: 'WAVE 3 — FRENZY', sub: 'Thornwasps at the lantern · graze them CLOSE for +25' },
    nextWave: { title: 'WAVE 4 — WASP SWARM', lines: ['×14 thornwasps · 2 elites', 'Elites drop double petals.'] },
  });
  st.moth.x = 640; st.moth.y = 470; st.moth.aim = -Math.PI / 2;
  st.foes = [
    foe('wasp', 620, 215, 1), foe('wasp', 710, 265, 2), foe('wasp', 470, 305, 3),
    foe('wasp', 890, 195, 4), foe('wasp', 555, 335, 5), foe('wasp', 770, 385, 6),
    foe('bat', 560, 180, 7), foe('bat', 905, 345, 8), foe('bat', 375, 265, 9),
    foe('bat', 1010, 385, 10), foe('mote', 640, 385, 11), foe('mote', 765, 300, 12),
    foe('mote', 520, 200, 13),
  ];
  st.bolts = [
    { x: 600, y: 400, vx: 0, vy: -520 }, { x: 680, y: 380, vx: 60, vy: -500 },
    { x: 560, y: 350, vx: -40, vy: -520 }, { x: 720, y: 420, vx: 30, vy: -500 },
  ];
  st.foeShots = [
    { x: 700, y: 320, vx: 0, vy: 60 }, { x: 520, y: 280, vx: 0, vy: 60 },
    { x: 820, y: 360, vx: 0, vy: 60 },
  ];
  st.orbs = [
    { x: 640, y: 300 }, { x: 760, y: 250 }, { x: 520, y: 360 },
    { x: 880, y: 280 }, { x: 700, y: 200 },
  ];
  st.floats = [
    floatNote(335, 190, '+50', '#ff5fd2'),
    floatNote(565, 240, 'GRAZE +25', '#7dff9a', true),
    floatNote(415, 290, '+50', '#f5c542'),
    floatNote(830, 230, '+40', '#ff5fd2'),
    floatNote(765, 300, '+65', '#ff5fd2'),
    floatNote(705, 330, 'GRAZE +25', '#7dff9a', true),
  ];
  st.sparks = [
    { x: 620, y: 240, vx: 0, vy: 0, life: 1, max: 1, size: 3, color: '#f5c542' },
    { x: 760, y: 330, vx: 0, vy: 0, life: 1, max: 1, size: 3, color: '#6ee7ff' },
    { x: 480, y: 300, vx: 0, vy: 0, life: 1, max: 1, size: 2, color: '#ff5fd2' },
  ];
  return st;
}

/** Wave 10 boss fight in the Spore Hollow: Thorn Queen at 812 / 1,500 HP. */
function stageBoss(st) {
  baseShot(st);
  Object.assign(st, {
    mode: 'play', wave: 10, score: 14230, best: 14230, timeSec: 542,
    fuel: 54, lives: 3, combo: 14, comboBest: 14, comboTimer: 2,
    grazes: 21, kills: 104, waveKills: 104, waveLeft: 1, waveTotal: 105,
    petals: 9, petalsRun: 9, bossBonus: 2000, bossesFelled: 2,
    mothIndex: 0, mothLevel: 3, groveIndex: 1, bg: 'bg-ember.jpg',
    banner: {
      big: 'BOSS: THORN QUEEN',
      sub: '1,500 HP · thorn-fan pattern · fell it for +1,000',
      bossHp: { name: 'Thorn Queen', hp: 812, max: 1500 },
    },
    boss: { name: 'Thorn Queen', hp: 812, max: 1500, pattern: 'thorn-fan', img: 'boss-thornqueen.png', x: 830, y: 330, r: 150, t: 0 },
    nextWave: { title: 'WAVE 11 — WASP SWARM', lines: ['×17 thornwasps · ×10 sporebats · ×8 spores · 2 elites', 'Elites drop double petals.'] },
  });
  st.moth.x = 640; st.moth.y = 470; st.moth.aim = -Math.PI / 2;
  st.foes = [
    foe('wasp', 350, 200, 1), foe('wasp', 560, 190, 2), foe('wasp', 980, 180, 3),
    foe('wasp', 1020, 300, 4), foe('bat', 420, 300, 5), foe('bat', 1080, 220, 6),
    foe('mote', 520, 380, 7),
  ];
  st.bolts = [
    { x: 600, y: 400, vx: 0, vy: -520 }, { x: 700, y: 380, vx: 60, vy: -500 },
    { x: 560, y: 350, vx: -40, vy: -520 },
  ];
  st.foeShots = [
    { x: 450, y: 280, vx: 0, vy: 60 }, { x: 950, y: 350, vx: 0, vy: 60 },
    { x: 700, y: 250, vx: 0, vy: 60 }, { x: 850, y: 420, vx: 0, vy: 60 },
  ];
  st.orbs = [{ x: 640, y: 300 }, { x: 760, y: 250 }];
  st.floats = [
    floatNote(335, 190, '+50', '#ff5fd2'),
    floatNote(700, 330, 'GRAZE +25', '#7dff9a', true),
    floatNote(830, 230, '+40', '#ff5fd2'),
  ];
  return st;
}

/** The run ends on wave 11 in the Gloomwood, felled by the Thorn Queen. */
function stageOver(st) {
  baseShot(st);
  Object.assign(st, {
    mode: 'over', wave: 11, score: 7925, best: 7925, timeSec: 612,
    fuel: 0, lives: 0, combo: 11, comboBest: 11, comboTimer: 0,
    grazes: 37, kills: 143, waveKills: 63, waveLeft: 0, waveTotal: 63,
    petals: 11, petalsRun: 11, bossBonus: 2000, bossesFelled: 2,
    mothIndex: 0, mothLevel: 1, groveIndex: 4, bg: 'bg-over.jpg',
    felledBy: 'Thorn Queen', shotsFired: 812, shotsHit: 611,
    waveHistory: [
      { wave: 3, score: 1840, down: 22, petals: 5 },
      { wave: 5, score: 3120, down: 31, petals: 7 },
      { wave: 7, score: 4400, down: 41, petals: 8 },
      { wave: 10, score: 6110, down: 58, petals: 9 },
      { wave: 11, score: 7925, down: 63, petals: 11 },
    ],
  });
  st.wisp = null;
  return st;
}

/** Title screen: the keeper picks a moth before the first wave. */
function stageTitle(st) {
  baseShot(st);
  Object.assign(st, {
    mode: 'title', wave: 1, score: 0, best: 7925, timeSec: 0,
    fuel: 100, lives: 3, combo: 0, comboBest: 0, comboTimer: 0,
    grazes: 0, kills: 0, waveKills: 0, waveLeft: 0, waveTotal: 0,
    petals: 0, petalsRun: 0, bossBonus: 0, bossesFelled: 2,
    mothIndex: 0, mothLevel: 1, groveIndex: 0, bg: 'bg-title.jpg',
  });
  st.moth.x = 960; st.moth.y = 140; st.moth.aim = -Math.PI / 4;
  st.wisp = null;
  return st;
}

/** Stage one of the four screenshot scenes onto a fresh state. */
export function stageShot(name, st) {
  const shots = { title: stageTitle, play: stagePlay, boss: stageBoss, over: stageOver };
  const fn = shots[name] || stageTitle;
  st.shot = name;
  return fn(st);
}

/** A fresh state already staged for a shot name (used by main.js). */
export function freshShotState(name) {
  return stageShot(name, freshState());
}

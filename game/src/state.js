// SPDX-License-Identifier: MIT
// MOTHLIGHT v4 — game state. Every number the HUD and the renderer show
// lives here, so a staged screenshot is just a state with fixed values.

export const VIEW_W = 1280;
export const VIEW_H = 640;
export const TOTAL_WAVES = 40;
export const GRAZE_SCORE = 25;
export const PETAL_MAX = 12;

// The six groves the lantern travels through, one every five waves.
export const GROVES = [
  { name: 'Moonpetal Grove', bg: 'bg-grove.jpg' },
  { name: 'Spore Hollow', bg: 'bg-ember.jpg' },
  { name: 'Thorn Thicket', bg: 'bg-ember.jpg' },
  { name: 'Lantern Fen', bg: 'bg-grove.jpg' },
  { name: 'Gloomwood', bg: 'bg-over.jpg' },
  { name: 'Ember Canopy', bg: 'bg-ember.jpg' },
];

// The twelve lantern moths. `perk` is a short key main.js interprets;
// `blurb` is the one-line trait the roster shows.
export const MOTHS = [
  { name: 'Ember Moth', blurb: 'Balanced flight', color: '#f5c542', perk: 'balanced' },
  { name: 'Frost Moth', blurb: '+25% speed', color: '#6ee7ff', perk: 'swift' },
  { name: 'Thorn Moth', blurb: '+30% damage', color: '#ff5fd2', perk: 'heavy' },
  { name: 'Petal Moth', blurb: 'Petals worth ×2', color: '#7dff9a', perk: 'petals' },
  { name: 'Gloom Moth', blurb: 'Lantern drains slower', color: '#b78cff', perk: 'thrifty' },
  { name: 'Gold Moth', blurb: 'Score ×1.5', color: '#ffd94d', perk: 'rich' },
  { name: 'Storm Moth', blurb: 'Dash recharges fast', color: '#5aa8ff', perk: 'dash' },
  { name: 'Wisp Moth', blurb: 'Starts with a wisp ally', color: '#ffe9a8', perk: 'wisp' },
  { name: 'Blood Moth', blurb: 'Kills restore fuel', color: '#ff6b6b', perk: 'vampire' },
  { name: 'Mist Moth', blurb: 'Harder to hit', color: '#7fe8d8', perk: 'elusive' },
  { name: 'Iron Moth', blurb: '+1 life', color: '#e8ecf5', perk: 'sturdy' },
  { name: 'Star Moth', blurb: 'Bolts pierce', color: '#d9a0ff', perk: 'pierce' },
];

// One boss every fifth wave. `img` is the portrait file in game/assets.
export const BOSSES = [
  { name: 'Gloomshroom', hp: 900, wave: 5, pattern: 'spore-ring', img: 'boss-gloomshroom.png' },
  { name: 'Thorn Queen', hp: 1500, wave: 10, pattern: 'thorn-fan', img: 'boss-thornqueen.png' },
  { name: 'Spore Mother', hp: 2200, wave: 15, pattern: 'spore-ring', img: 'boss-gloomshroom.png' },
  { name: 'Bat Baron', hp: 2800, wave: 20, pattern: 'thorn-fan', img: 'boss-motheater.jpg' },
  { name: 'Wasp King', hp: 3400, wave: 25, pattern: 'thorn-fan', img: 'boss-thornqueen.png' },
  { name: 'Moth-Eater', hp: 4500, wave: 30, pattern: 'moth-swallow', img: 'boss-motheater.jpg' },
  { name: 'Lantern Leech', hp: 5200, wave: 35, pattern: 'spore-ring', img: 'boss-gloomshroom.png' },
  { name: 'The Hollow King', hp: 6500, wave: 40, pattern: 'moth-swallow', img: 'boss-motheater.jpg' },
];

// The six trials shown on the title screen and the missions rail.
// Three are already cleared on the keeper's best run.
export const TRIALS = [
  { name: 'First light', desc: 'Score 1,000 in one run', reward: 100, done: true },
  { name: 'Petal picker', desc: 'Gather 12 moonpetals', reward: 150, done: true },
  { name: 'Grazer', desc: 'Graze 10 enemies in one wave', reward: 200, done: false },
  { name: 'Untouchable', desc: 'Clear a wave without taking a hit', reward: 250, done: false },
  { name: 'Combo ×10', desc: 'Hold a ×10 combo', reward: 300, done: true },
  { name: 'Wasp wrangler', desc: 'Down 25 thornwasps', reward: 150, done: false },
];

export const CLANS = [
  { name: 'Thorn Clan', foe: 'Thornwasp', count: 12 },
  { name: 'Spore Clan', foe: 'Sporebat', count: 8 },
  { name: 'Mote Clan', foe: 'Spore mote', count: 5 },
];

export const UPGRADES = [
  { name: 'Bolt II', owned: true },
  { name: 'Spread ×3', owned: true },
  { name: 'Wisp Ally', owned: true },
  { name: 'Shield', owned: false },
  { name: 'Pierce', owned: false },
  { name: 'Siphon', owned: false },
  { name: 'Dash ×2', owned: false },
  { name: 'Magnet', owned: false },
  { name: 'Graze ×2', owned: false },
];

export const WEAPONS = [
  { name: 'Moonbolt', owned: true, dmg: 12, rate: 6.2, spread: 3, range: 420 },
  { name: 'Thornlance', owned: false, dmg: 18, rate: 3.4, spread: 1, range: 520 },
  { name: 'Spore', owned: false, dmg: 8, rate: 8.0, spread: 5, range: 300 },
  { name: 'Flare', owned: false, dmg: 26, rate: 1.8, spread: 1, range: 640 },
  { name: 'Reaper', owned: false, dmg: 34, rate: 2.2, spread: 2, range: 460 },
];

export const FOES = {
  wasp: { name: 'Thornwasp', hp: 30, sub: 'swarms the grove', img: 'enemy-wasp.png', score: 50 },
  bat: { name: 'Sporebat', hp: 20, sub: 'swarms the grove', img: 'enemy-bat.png', score: 40 },
  mote: { name: 'Spore mote', hp: 12, sub: 'swarms the grove', img: null, score: 30 },
};

/** Grove index for a wave: a new grove opens every five waves. */
export function groveForWave(wave) {
  return Math.min(GROVES.length - 1, Math.floor((wave - 1) / 5));
}

/** The boss that wakes on this wave, or null on ordinary waves. */
export function bossForWave(wave) {
  return BOSSES.find((b) => b.wave === wave) || null;
}

const WAVE_NAMES = [
  'First light', 'Wasp swarm', 'Frenzy', 'Wasp swarm', 'Spore bloom',
  'Thorn drift', 'Mothfall', 'Spore bloom', 'Ember drift', 'Thorn Queen',
];

/** Flavor name for a wave number (cycles after the first ten). */
export function waveName(wave) {
  return WAVE_NAMES[(wave - 1) % WAVE_NAMES.length];
}

/** A brand-new run: title screen, Ember moth, full lantern. */
export function freshState() {
  return {
    mode: 'title', // 'title' | 'play' | 'over'
    paused: false,
    muted: false,
    frozen: false, // shot mode: render once, never step the sim
    shot: null,

    wave: 1,
    score: 0,
    best: 7925,
    timeSec: 0,
    fuel: 100,
    lives: 3,
    combo: 0,
    comboBest: 0,
    comboTimer: 0, // seconds left before the combo decays back to ×0
    grazes: 0,
    kills: 0,
    waveKills: 0,
    waveLeft: 0,
    waveTotal: 0,
    petals: 0,
    petalsRun: 0,
    bossBonus: 0,
    bossesFelled: 0,
    weaponIndex: 0,
    nextWave: null, // { title, lines } card for the right rail; null = derive
    shotsFired: 0,
    shotsHit: 0,

    mothIndex: 0,
    mothLevel: 1,
    groveIndex: 0,
    bg: 'bg-title.jpg',

    // Live entities (canvas space, 1280x640).
    moth: { x: 640, y: 470, vx: 0, vy: 0, r: 16, aim: -Math.PI / 2, dashCd: 0, invuln: 0 },
    wisp: null, // { x, y } when the Wisp Ally upgrade is owned
    foes: [],
    bolts: [],
    foeShots: [],
    orbs: [],
    sparks: [],
    floats: [],

    boss: null, // { name, hp, max, pattern, img, x, y, r, t }
    banner: null, // { big, sub, bossHp }
    bannerT: 0,
    grazeFlash: 0,
    ticker: [
      '<b>Thornwasps</b> stir in the thorns — graze them <b>CLOSE</b> for +25.',
      'A <b>moonpetal</b> drifts by — gather them to keep the flame alive.',
      'The last lantern is lit — <b>40 waves</b> stand between you and the dawn.',
    ],
    waveHistory: [],
    felledBy: null,
    overStats: null,
  };
}

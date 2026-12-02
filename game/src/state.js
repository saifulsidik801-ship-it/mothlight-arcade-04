// state.js — the game's data: groves, moths, bosses, trials, waves.
// One job: hold every named thing the HUD and the director enumerate.
// v4: each grove names its illustrated backdrop; the Moth-Eater finally
// has its own portrait instead of a re-tinted Thorn Queen.

/** Six groves, one per 5-wave block. `bg` is the illustrated backdrop. */
export const GROVES = [
  { name: 'Moonpetal Grove', bg: 'bg-grove.jpg', tint: 'rgba(80,140,255,0.10)', sky: '#0a1a3a' },
  { name: 'Spore Hollow', bg: 'bg-ember.jpg', tint: 'rgba(120,80,255,0.14)', sky: '#160a33' },
  { name: 'Thorn Thicket', bg: 'bg-grove.jpg', tint: 'rgba(255,95,210,0.10)', sky: '#2b0a24' },
  { name: 'Lantern Fen', bg: 'bg-grove.jpg', tint: 'rgba(60,220,190,0.10)', sky: '#07271f' },
  { name: 'Gloomwood', bg: 'bg-grove.jpg', tint: 'rgba(40,40,60,0.22)', sky: '#05060a' },
  { name: 'Ember Canopy', bg: 'bg-ember.jpg', tint: 'rgba(255,140,40,0.12)', sky: '#2b1503' },
];

/** Twelve lantern moths. `hue` tints the hero sprite; `perk` is the real modifier. */
export const MOTHS = [
  { name: 'Ember Moth', hue: 0, perk: 'Balanced flight', speed: 1.0, dmg: 1.0, color: '#ffb347' },
  { name: 'Frost Moth', hue: 180, perk: '+25% speed', speed: 1.25, dmg: 0.9, color: '#6ee7ff' },
  { name: 'Thorn Moth', hue: 300, perk: '+30% damage', speed: 0.9, dmg: 1.3, color: '#ff5fd2' },
  { name: 'Petal Moth', hue: 120, perk: 'Petals worth ×2', speed: 1.0, dmg: 1.0, color: '#7dff9a' },
  { name: 'Gloom Moth', hue: 240, perk: 'Lantern drains slower', speed: 0.95, dmg: 1.0, color: '#9d8cff' },
  { name: 'Gold Moth', hue: 45, perk: 'Score ×1.5', speed: 1.0, dmg: 1.0, color: '#f5c542' },
  { name: 'Storm Moth', hue: 210, perk: 'Dash recharges fast', speed: 1.1, dmg: 1.0, color: '#5fa8ff' },
  { name: 'Wisp Moth', hue: 60, perk: 'Starts with a wisp ally', speed: 1.05, dmg: 0.95, color: '#fff3a0' },
  { name: 'Blood Moth', hue: 0, perk: 'Kills restore fuel', speed: 1.0, dmg: 1.1, color: '#ff6b6b' },
  { name: 'Mist Moth', hue: 160, perk: 'Harder to hit', speed: 1.15, dmg: 0.9, color: '#a0ffe8' },
  { name: 'Iron Moth', hue: 0, perk: '+1 life', speed: 0.9, dmg: 1.0, color: '#c8d2e0' },
  { name: 'Star Moth', hue: 280, perk: 'Bolts pierce', speed: 1.0, dmg: 1.0, color: '#e0a0ff' },
];

/** Eight bosses, one every 5th wave. `art` is the sprite file; `tint` recolours it. */
export const BOSSES = [
  { wave: 5, name: 'Gloomshroom', art: 'boss-gloomshroom.png', hp: 900, speed: 42, tint: 0, pattern: 'spore-ring' },
  { wave: 10, name: 'Thorn Queen', art: 'boss-thornqueen.png', hp: 1500, speed: 55, tint: 0, pattern: 'thorn-fan' },
  { wave: 15, name: 'Spore Mother', art: 'boss-gloomshroom.png', hp: 2100, speed: 48, tint: 120, pattern: 'spore-ring' },
  { wave: 20, name: 'Bat Baron', art: 'enemy-bat.png', hp: 2800, speed: 90, tint: 280, pattern: 'dive-bomb' },
  { wave: 25, name: 'Wasp King', art: 'enemy-wasp.png', hp: 3600, speed: 80, tint: 40, pattern: 'thorn-fan' },
  { wave: 30, name: 'Moth-Eater', art: 'boss-motheater.jpg', hp: 4500, speed: 60, tint: 0, pattern: 'thorn-fan' },
  { wave: 35, name: 'Lantern Leech', art: 'boss-gloomshroom.png', hp: 5600, speed: 52, tint: 300, pattern: 'spore-ring' },
  { wave: 40, name: 'The Hollow King', art: 'boss-thornqueen.png', hp: 8000, speed: 70, tint: 0, pattern: 'dive-bomb' },
];

/** Twenty-four named trials. `reward` is the score paid. */
export const TRIALS = [
  { name: 'First light', desc: 'Score 1,000 in one run', reward: 100 },
  { name: 'Petal picker', desc: 'Gather 12 moonpetals', reward: 150 },
  { name: 'Grazer', desc: 'Graze 10 enemies in one wave', reward: 200 },
  { name: 'Untouchable', desc: 'Clear a wave without taking a hit', reward: 250 },
  { name: 'Combo ×10', desc: 'Hold a ×10 combo', reward: 300 },
  { name: 'Wasp wrangler', desc: 'Down 25 thornwasps', reward: 150 },
  { name: 'Bat banisher', desc: 'Down 20 sporebats', reward: 150 },
  { name: 'Boss breaker', desc: 'Fell your first boss', reward: 400 },
  { name: 'Five waves', desc: 'Reach wave 5', reward: 200 },
  { name: 'Ten waves', desc: 'Reach wave 10', reward: 300 },
  { name: 'Fuel saver', desc: 'Finish a wave above 80% fuel', reward: 200 },
  { name: 'Daredevil', desc: 'Graze 5 in a row without firing', reward: 250 },
  { name: 'Sharpshooter', desc: '80% accuracy over a wave', reward: 250 },
  { name: 'Night owl', desc: 'Play 10 minutes in one run', reward: 200 },
  { name: 'Thornproof', desc: 'Dash through 10 bullets', reward: 300 },
  { name: 'Petal storm', desc: 'Gather 5 petals in 10 seconds', reward: 200 },
  { name: 'Boss hunter', desc: 'Fell 3 bosses in one run', reward: 500 },
  { name: 'Grove keeper', desc: 'Clear all 6 groves once', reward: 400 },
  { name: 'Twenty waves', desc: 'Reach wave 20', reward: 500 },
  { name: 'Perfect wave', desc: 'Clear a wave: no hits, all petals', reward: 400 },
  { name: 'Wisp friend', desc: 'Keep a wisp alive a whole wave', reward: 200 },
  { name: 'Lantern saint', desc: 'Never let fuel drop under 25%', reward: 350 },
  { name: 'Relighter', desc: 'Reach wave 40', reward: 1000 },
  { name: 'Legend of the grove', desc: 'Score 25,000 in one run', reward: 1000 },
];

/** Enemy types. `art` is the sprite; `hp`/`speed` scale with wave. */
export const ENEMIES = {
  wasp: { name: 'Thornwasp', art: 'enemy-wasp.png', hp: 30, speed: 95, score: 50, color: '#ff9d2e' },
  bat: { name: 'Sporebat', art: 'enemy-bat.png', hp: 20, speed: 130, score: 40, color: '#c44dff' },
  spore: { name: 'Spore mote', art: 'orb-moonpetal.png', hp: 12, speed: 70, score: 25, color: '#6ee7ff' },
};

/** Three enemy clans, each with its own swarm behaviour. */
export const CLANS = [
  { name: 'Thorn Clan', leader: 'Thornwasp', count: 12, note: 'dives the lantern in lines' },
  { name: 'Spore Clan', leader: 'Sporebat', count: 8, note: 'swoops, drops spore motes' },
  { name: 'Mote Clan', leader: 'Spore mote', count: 5, note: 'drifts, blocks your bolts' },
];

/** Five weapons. Moonbolt is the starter; the rest unlock by trials. */
export const WEAPONS = [
  { name: 'Moonbolt', short: 'MOONBOLT', dmg: 12, rate: '6.2/s', spread: '×3', owned: true, note: 'the lantern\'s own bolt' },
  { name: 'Thornlance', short: 'THORNLANCE', dmg: 22, rate: '3.1/s', spread: '×1', owned: false, note: 'pierces 3 foes — trial: Boss breaker' },
  { name: 'Sporeburst', short: 'SPORE', dmg: 8, rate: '9.0/s', spread: '×5', owned: false, note: 'a fan of spores — trial: Wasp wrangler' },
  { name: 'Lantern Flare', short: 'FLARE', dmg: 40, rate: '1.2/s', spread: '×1', owned: false, note: 'one huge flare — trial: Ten waves' },
  { name: 'Gloomreaper', short: 'REAPER', dmg: 16, rate: '5.0/s', spread: '×2', owned: false, note: 'reaps grazes — trial: Grazer' },
];

/** Nine lantern upgrades. */
export const UPGRADES = [
  ['BOLT II', true], ['SPREAD ×3', true], ['WISP ALLY', true], ['SHIELD', false],
  ['PIERCE', false], ['SIPHON', false], ['DASH ×2', false], ['MAGNET', false], ['GRAZE×2', false],
];

/** Fresh run state. */
export function freshState() {
  return {
    phase: 'title', // title | play | over
    score: 0, best: 7925, lives: 3, fuel: 100, combo: 0, comboTimer: 0,
    wave: 1, time: 0, petals: 0, petalsThisWave: 0, kills: 0, grazes: 0,
    shots: 0, hits: 0, dashes: 0, mothIndex: 0, groveIndex: 0,
    waveKills: 0, waveLeft: 0, waveTotal: 0, waveHitsTaken: 0,
    boss: null, bossHp: 0, bossMax: 0,
    trialsDone: new Set([0, 1, 4]),
    log: [],
    history: [], // {wave, score, kills, petals}
    bestiary: { wasp: 12, bat: 8, spore: 5, boss: 2 },
    paused: false, muted: false, over: false,
  };
}

/** The grove for a wave number (1-based). */
export function groveForWave(wave) {
  return GROVES[Math.min(GROVES.length - 1, Math.floor((wave - 1) / 5))];
}

/** The boss for a wave number, or null. */
export function bossForWave(wave) {
  return BOSSES.find((b) => b.wave === wave) ?? null;
}

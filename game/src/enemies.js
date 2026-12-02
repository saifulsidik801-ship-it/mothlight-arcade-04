// enemies.js — enemy and boss objects: movement, attacks, hit points.
// One job: make things that fly at the lantern and can be shot down.

import { ENEMIES, BOSSES } from './state.js';

/** Spawn one enemy at the top of the playfield. `kind` may be wasp-elite. */
export function spawnEnemy(kind, wave, comp, W, H, images) {
  const elite = kind === 'wasp-elite';
  const base = ENEMIES[elite ? 'wasp' : kind] ?? ENEMIES.wasp;
  const x = 240 + Math.random() * (W - 480);
  const e = {
    kind: elite ? 'wasp' : kind, elite,
    x, y: -30, r: elite ? 26 : kind === 'bat' ? 20 : kind === 'spore' ? 14 : 22,
    hp: Math.round(base.hp * comp.hpScale * (elite ? 3 : 1)),
    maxHp: Math.round(base.hp * comp.hpScale * (elite ? 3 : 1)),
    speed: base.speed * comp.speedScale * (0.85 + Math.random() * 0.3),
    score: base.score * (elite ? 4 : 1),
    color: base.color, art: images[base.art],
    vx: (Math.random() - 0.5) * 40, vy: base.speed * comp.speedScale,
    t: Math.random() * 6.28, shootT: 1 + Math.random() * 2,
    flash: 0, dead: false,
  };
  return e;
}

/** Spawn the boss for this wave. */
export function spawnBoss(boss, W, images) {
  return {
    kind: 'boss', name: boss.name, art: images[boss.art], tint: boss.tint,
    x: W / 2, y: 110, r: 74, hp: boss.hp, maxHp: boss.hp,
    speed: boss.speed, score: 1000, pattern: boss.pattern,
    vx: boss.speed * 0.5, t: 0, shootT: 1.2, flash: 0, dead: false,
  };
}

/** Step one enemy one frame. Returns bullets it fires (for bosses). */
export function stepEnemy(e, dt, moth, W, H) {
  e.t += dt;
  if (e.kind === 'boss') {
    e.x += e.vx * dt;
    if (e.x < 300 || e.x > W - 300) e.vx *= -1;
    e.y = 110 + Math.sin(e.t * 0.7) * 26;
    e.shootT -= dt;
    if (e.shootT <= 0) {
      e.shootT = e.pattern === 'thorn-fan' ? 1.1 : 1.6;
      const n = e.pattern === 'thorn-fan' ? 5 : 8;
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = Math.PI / 2 + (i - (n - 1) / 2) * (e.pattern === 'thorn-fan' ? 0.22 : 0.5);
        out.push({ x: e.x, y: e.y + 30, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, r: 6, foe: true });
      }
      return out;
    }
    return [];
  }
  // Drifters: wasps weave, bats swoop, spores float down.
  if (e.kind === 'wasp') { e.x += Math.sin(e.t * 2.2) * 34 * dt + e.vx * dt; e.y += e.vy * dt; }
  else if (e.kind === 'bat') { e.x += Math.sin(e.t * 3.1) * 70 * dt; e.y += e.vy * 1.25 * dt; }
  else { e.x += Math.sin(e.t * 1.3) * 18 * dt; e.y += e.vy * 0.7 * dt; }
  if (e.x < 236) e.x = 236;
  if (e.x > W - 236) e.x = W - 236;
  // Wasps spit a slow spore at the moth now and then.
  e.shootT -= dt;
  if (e.kind === 'wasp' && e.shootT <= 0 && e.y > 60 && e.y < H * 0.6) {
    e.shootT = 2.4 + Math.random();
    const dx = moth.x - e.x, dy = moth.y - e.y, d = Math.hypot(dx, dy) || 1;
    return [{ x: e.x, y: e.y + 12, vx: (dx / d) * 150, vy: (dy / d) * 150, r: 5, foe: true }];
  }
  return [];
}

/** Boss lookup by wave for the HUD. */
export function bossNameFor(wave) {
  return BOSSES.find((b) => b.wave === wave)?.name ?? null;
}

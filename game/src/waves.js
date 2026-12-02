// waves.js — the wave director: 40 waves, escalating composition, boss waves.
// One job: decide what spawns, when, and how hard it hits.

import { bossForWave } from './state.js';

/** Composition of a wave: how many of each enemy, and the spawn interval. */
export function waveComp(wave) {
  const t = wave - 1;
  const wasps = Math.min(6 + Math.floor(t * 1.1), 26);
  const bats = Math.min(2 + Math.floor(t * 0.8), 18);
  const spores = Math.min(3 + Math.floor(t * 0.5), 12);
  const elites = wave >= 4 ? Math.min(1 + Math.floor((wave - 4) / 5), 4) : 0;
  const interval = Math.max(0.55, 1.5 - wave * 0.03);
  const hpScale = 1 + t * 0.09;
  const speedScale = 1 + Math.min(0.6, t * 0.015);
  return { wasps, bats, spores, elites, interval, hpScale, speedScale, total: wasps + bats + spores };
}

/** Build the spawn queue for a wave: a shuffled list of enemy kinds. */
export function buildQueue(wave) {
  const c = waveComp(wave);
  const q = [];
  for (let i = 0; i < c.wasps; i++) q.push('wasp');
  for (let i = 0; i < c.bats; i++) q.push('bat');
  for (let i = 0; i < c.spores; i++) q.push('spore');
  for (let i = 0; i < c.elites; i++) q.push('wasp-elite');
  // Deterministic shuffle with a wave-seeded generator so replays match.
  let s = wave * 2654435761 >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = q.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [q[i], q[j]] = [q[j], q[i]];
  }
  const boss = bossForWave(wave);
  if (boss) q.unshift('boss');
  return { queue: q, comp: c, boss };
}

/** Short label for the next wave, for the HUD card. */
export function nextWaveLabel(wave) {
  const c = waveComp(wave);
  const boss = bossForWave(wave);
  const head = boss ? `WAVE ${wave} — BOSS: ${boss.name.toUpperCase()}` : `WAVE ${wave} — ${wave % 2 ? 'WASP SWARM' : 'BAT CLOUD'}`;
  const body = boss
    ? `${boss.hp.toLocaleString()} HP · ${boss.pattern} pattern<br>Fel it for +1,000 and a full lantern.`
    : `×${c.wasps} thornwasps · ×${c.bats} sporebats · ×${c.spores} spores${c.elites ? ` · ${c.elites} elites` : ''}<br>Elites drop double petals.`;
  return `<b>${head}</b><br>${body}`;
}

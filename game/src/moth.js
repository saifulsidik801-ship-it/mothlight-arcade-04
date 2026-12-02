// moth.js — the player moth: movement, dash, fire, graze.
// One job: turn keys and mouse into a moth that answers in the same frame.

/** Fresh player object, centre of the playfield. */
export function freshMoth(W, H) {
  return {
    x: W / 2, y: H * 0.62, r: 20, vx: 0, vy: 0,
    aimX: W / 2, aimY: H * 0.3, fireHeld: false, fireT: 0,
    dashT: 0, dashCd: 0, invuln: 0, tilt: 0, flap: 0,
  };
}

/** Step the moth one frame. Returns events: {graze, dash}. */
export function stepMoth(m, keys, dt, state, W, H, enemies) {
  const moth = state.mothDef;
  const speed = 330 * moth.speed;
  let ax = 0, ay = 0;
  if (keys.has('arrowleft') || keys.has('a')) ax -= 1;
  if (keys.has('arrowright') || keys.has('d')) ax += 1;
  if (keys.has('arrowup') || keys.has('w')) ay -= 1;
  if (keys.has('arrowdown') || keys.has('s')) ay += 1;
  const len = Math.hypot(ax, ay) || 1;
  const dashing = m.dashT > 0;
  const sp = speed * (dashing ? 2.6 : 1);
  m.vx = (ax / len) * sp; m.vy = (ay / len) * sp;
  m.x += m.vx * dt; m.y += m.vy * dt;
  m.x = Math.max(240, Math.min(W - 240, m.x));
  m.y = Math.max(90, Math.min(H - 110, m.y));
  m.tilt = (m.vx / speed) * 0.35;
  m.flap += dt * (dashing ? 26 : 12);
  m.dashT = Math.max(0, m.dashT - dt);
  m.dashCd = Math.max(0, m.dashCd - dt);
  m.invuln = Math.max(0, m.invuln - dt);
  if (keys.has('shift') && m.dashCd <= 0 && (ax || ay)) {
    m.dashT = 0.22; m.dashCd = 1.1; m.invuln = Math.max(m.invuln, 0.3);
    return { dash: true };
  }
  // Graze: an enemy bullet passing within 46px without hitting feeds the combo.
  let grazed = 0;
  for (const b of state.bullets) {
    if (!b.foe || b.grazed) continue;
    const d = Math.hypot(b.x - m.x, b.y - m.y);
    if (d < 52 && d > m.r + b.r) { b.grazed = true; grazed++; }
  }
  return { graze: grazed };
}

/** Fire moonbolts. Returns new bolts. */
export function fireBolts(m, dt, state) {
  m.fireT -= dt;
  if (!m.fireHeld || m.fireT > 0) return [];
  m.fireT = 1 / 6.2;
  const spread = state.spread;
  const out = [];
  const n = spread;
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * 0.09;
    out.push({
      x: m.x + (i - (n - 1) / 2) * 14, y: m.y - 18,
      vx: Math.sin(off) * 520, vy: -Math.cos(off) * 520,
      r: 5, foe: false, dmg: Math.round(12 * state.mothDef.dmg),
    });
  }
  state.shots += n;
  return out;
}

// SPDX-License-Identifier: MIT
// MOTHLIGHT v4 — canvas renderer. Draws the grove, the moth, the foes,
// the boss and every floating score note on the 1280x640 scene canvas.
// The DOM panels live in hud.js; this file only paints pixels.

import { VIEW_W, VIEW_H } from './state.js';

const ASSETS = {
  bgTitle: 'bg-title.jpg',
  bgGrove: 'bg-grove.jpg',
  bgEmber: 'bg-ember.jpg',
  bgOver: 'bg-over.jpg',
  thornQueen: 'boss-thornqueen.png',
  gloomshroom: 'boss-gloomshroom.png',
  mothEater: 'boss-motheater.jpg',
  mothHero: 'moth-hero.png',
  wasp: 'enemy-wasp.png',
  bat: 'enemy-bat.png',
  wisp: 'companion-wisp.png',
  orb: 'orb-moonpetal.png',
  lantern: 'powerup-lantern.png',
};

/** Load every illustration. A missing file resolves to null, never hangs. */
export function loadImages() {
  const out = {};
  const jobs = Object.entries(ASSETS).map(([key, file]) => new Promise((done) => {
    const img = new Image();
    img.onload = () => { out[key] = img; done(); };
    img.onerror = () => { out[key] = null; done(); };
    img.src = `assets/${file}`;
  }));
  return Promise.all(jobs).then(() => out);
}

/** Deterministic 0..1 hash for a small integer — stable firefly placement. */
function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function cover(ctx, img) {
  const scale = Math.max(VIEW_W / img.width, VIEW_H / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (VIEW_W - w) / 2, (VIEW_H - h) / 2, w, h);
}

function glowDot(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Draw an illustration whose file has an opaque black background: the
    'screen' blend drops the black and keeps only the lit creature. */
function drawLit(ctx, img, x, y, w, h) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

/** Paint the backdrop plus drifting fireflies for the current grove. */
function paintBackdrop(ctx, st, imgs, now) {
  const key = { 'bg-title.jpg': 'bgTitle', 'bg-grove.jpg': 'bgGrove', 'bg-ember.jpg': 'bgEmber', 'bg-over.jpg': 'bgOver' }[st.bg] || 'bgGrove';
  const img = imgs[key];
  if (img) {
    cover(ctx, img);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#0a1428');
    g.addColorStop(1, '#04060c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // A thin dark wash so the DOM panels stay readable over bright art.
  ctx.fillStyle = 'rgba(4,6,12,0.18)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Fireflies: 26 dots that drift slowly across the grove.
  for (let i = 0; i < 26; i++) {
    const fx = (hash01(i * 3 + 1) * VIEW_W + now * (6 + hash01(i) * 10)) % VIEW_W;
    const fy = 90 + hash01(i * 5 + 2) * 430 + Math.sin(now * 0.7 + i) * 14;
    const tw = 0.35 + 0.45 * Math.abs(Math.sin(now * 1.3 + i * 2.1));
    glowDot(ctx, fx, fy, 5 + hash01(i * 7) * 5, '#ffe9a8', tw);
  }
}

/** Moonpetal pickups: a glowing orb with a soft halo. */
function paintOrbs(ctx, st, imgs) {
  for (const o of st.orbs) {
    glowDot(ctx, o.x, o.y, 26, 'rgba(110,231,255,0.55)', 0.8);
    if (imgs.orb) drawLit(ctx, imgs.orb, o.x - 11, o.y - 11, 22, 22);
    else { ctx.fillStyle = '#6ee7ff'; ctx.beginPath(); ctx.arc(o.x, o.y, 8, 0, Math.PI * 2); ctx.fill(); }
  }
}

/** Thornwasps, sporebats and spore motes. Motes are drawn, not imaged. */
function paintFoes(ctx, st, imgs, now) {
  for (const f of st.foes) {
    const bob = Math.sin(now * 2.2 + f.seed) * 4;
    if (f.kind === 'mote') {
      glowDot(ctx, f.x, f.y + bob, 22, 'rgba(125,255,154,0.5)', 0.9);
      ctx.fillStyle = '#bfffd2';
      ctx.beginPath();
      ctx.arc(f.x, f.y + bob, 6 + Math.sin(now * 3 + f.seed) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    const img = f.kind === 'wasp' ? imgs.wasp : imgs.bat;
    const size = f.kind === 'wasp' ? 52 : 46;
    glowDot(ctx, f.x, f.y + bob, size * 0.7, f.kind === 'wasp' ? 'rgba(255,95,210,0.35)' : 'rgba(110,231,255,0.35)', 0.8);
    if (img) {
      ctx.save();
      ctx.translate(f.x, f.y + bob);
      ctx.rotate(Math.sin(now * 1.8 + f.seed) * 0.18);
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
      ctx.restore();
    } else {
      ctx.fillStyle = f.kind === 'wasp' ? '#ff5fd2' : '#6ee7ff';
      ctx.beginPath();
      ctx.arc(f.x, f.y + bob, size / 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Elite foes wear a thin gold ring.
    if (f.elite) {
      ctx.strokeStyle = 'rgba(245,197,66,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(f.x, f.y + bob, size / 2 + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Small HP pip above damaged foes.
    if (f.hp < f.max) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(f.x - 16, f.y + bob - size / 2 - 9, 32, 4);
      ctx.fillStyle = '#ff5fd2';
      ctx.fillRect(f.x - 16, f.y + bob - size / 2 - 9, 32 * (f.hp / f.max), 4);
    }
  }
}

/** The boss: huge portrait, thorn aura ring, live name plate. */
function paintBoss(ctx, st, imgs, now) {
  const b = st.boss;
  if (!b) return;
  const img = { 'boss-thornqueen.png': imgs.thornQueen, 'boss-gloomshroom.png': imgs.gloomshroom, 'boss-motheater.jpg': imgs.mothEater }[b.img] || null;
  const pulse = 1 + Math.sin(now * 1.6) * 0.03;
  const size = b.r * 2 * pulse;
  glowDot(ctx, b.x, b.y, b.r * 1.5, 'rgba(255,95,210,0.4)', 0.85);
  ctx.strokeStyle = 'rgba(255,95,210,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 1.08, 0, Math.PI * 2);
  ctx.stroke();
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, b.x - size / 2, b.y - size / 2, size, size);
    ctx.restore();
  } else {
    ctx.fillStyle = '#c44dff';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Name plate under the boss, matching the staged shot.
  ctx.textAlign = 'center';
  ctx.font = '900 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ff5fd2';
  ctx.shadowColor = 'rgba(255,95,210,0.8)';
  ctx.shadowBlur = 14;
  ctx.fillText(b.name.toUpperCase(), b.x, b.y + b.r + 34);
  ctx.shadowBlur = 0;
  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${Math.max(0, Math.ceil(b.hp))} / ${b.max} HP · ${b.pattern.toUpperCase().replace('-', ' ')}`, b.x, b.y + b.r + 56);
  ctx.textAlign = 'left';
}

/** The keeper's moth, its wisp ally, bolts and enemy bullets. */
function paintMoth(ctx, st, imgs, now) {
  const m = st.moth;
  if (st.wisp) {
    const wx = m.x + Math.cos(now * 2.4) * 44;
    const wy = m.y + Math.sin(now * 2.4) * 30 - 12;
    glowDot(ctx, wx, wy, 18, 'rgba(255,233,168,0.6)', 0.9);
    if (imgs.wisp) drawLit(ctx, imgs.wisp, wx - 12, wy - 12, 24, 24);
  }
  const flap = Math.sin(now * 9) * 0.06;
  glowDot(ctx, m.x, m.y, 46, 'rgba(245,197,66,0.45)', 0.9);
  if (imgs.mothHero) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(flap + (m.aim + Math.PI / 2) * 0.25);
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(imgs.mothHero, -26, -26, 52, 52);
    ctx.restore();
  } else {
    ctx.fillStyle = '#f5c542';
    ctx.beginPath();
    ctx.arc(m.x, m.y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brief shield ring right after a dash.
  if (m.dashCd > 0.4) {
    ctx.strokeStyle = 'rgba(110,231,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Low-fuel warning: a pulsing red ring when the lantern is nearly dry.
  if (st.fuel < 25 && st.mode === 'play') {
    ctx.strokeStyle = `rgba(255,107,107,${0.45 + 0.35 * Math.sin(now * 5)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 38, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintShots(ctx, st) {
  for (const b of st.bolts) {
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    glowDot(ctx, b.x, b.y, 7, 'rgba(245,197,66,0.8)', 0.9);
  }
  for (const s of st.foeShots) {
    glowDot(ctx, s.x, s.y, 12, 'rgba(255,95,210,0.7)', 0.95);
    ctx.fillStyle = '#ffd7f2';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of st.sparks) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'center';
  for (const f of st.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.5));
    ctx.font = `900 ${f.big ? 22 : 16}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = f.color;
    ctx.shadowColor = f.color;
    ctx.shadowBlur = 10;
    ctx.fillText(f.text, f.x, f.y);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** One frame. `now` is seconds; shot mode passes a fixed value so the
    staged scene never drifts between capture and screenshot. */
export function drawScene(ctx, st, imgs, now) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintBackdrop(ctx, st, imgs, now);
  paintOrbs(ctx, st, imgs);
  paintFoes(ctx, st, imgs, now);
  paintBoss(ctx, st, imgs, now);
  if (st.mode !== 'over') paintMoth(ctx, st, imgs, now);
  paintShots(ctx, st);
  // Soft vignette so the rails read over any backdrop.
  const v = ctx.createRadialGradient(640, 320, 260, 640, 320, 720);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,4,10,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

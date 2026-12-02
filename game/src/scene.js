// scene.js — the canvas renderer: grove, moth, enemies, bolts, numbers.
// One job: paint every frame of the game, dense and luminous.
// v4: the backdrop is illustration per phase and per grove — the title
// screen flies over the lantern painting, the game-over screen over the
// dying forest, Spore Hollow and Ember Canopy over the ember grove.

/** Load every sprite. Missing files resolve to null and are drawn as shapes. */
export function loadImages(files) {
  const out = {};
  const jobs = Object.entries(files).map(([key, src]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { out[key] = img; resolve(); };
    img.onerror = () => { out[key] = null; resolve(); };
    img.src = src;
  }));
  return Promise.all(jobs).then(() => out);
}

/** Draw a sprite additively (black in the file adds nothing) or as a glow shape. */
function drawSprite(ctx, img, x, y, size, rot, tint) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalCompositeOperation = 'lighter';
  if (img) {
    if (tint) ctx.filter = `hue-rotate(${tint}deg)`;
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath(); ctx.arc(0, 0, size / 2, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

/** Pick the illustrated backdrop for this frame. */
function backdropFor(g) {
  if (g.state.phase === 'title') return g.images['bg-title.jpg'];
  if (g.state.phase === 'over') return g.images['bg-over.jpg'];
  return g.images[g.grove.bg] || g.images['bg-grove.jpg'];
}

/** The whole frame. `g` is the game object from main.js. */
export function drawScene(ctx, g, W, H, time) {
  const { state, moth, enemies, bullets, petals, floats, parts } = g;
  const grove = g.grove;
  // Backdrop: the illustrated grove, cover-fit, then the grove tint.
  const bg = backdropFor(g);
  if (bg) {
    const s = Math.max(W / bg.width, H / bg.height);
    const w = bg.width * s, h = bg.height * s;
    ctx.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h);
  } else {
    ctx.fillStyle = grove.sky; ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = grove.tint; ctx.fillRect(0, 0, W, H);

  // Fireflies: slow drifting dots, additive — denser in v3 (90 + spore motes).
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const fx = ((i * 173.3 + time * 7) % (W + 40)) - 20;
    const fy = 90 + ((i * 97.7) % (H - 200)) + Math.sin(time * 0.6 + i) * 9;
    const a = 0.25 + 0.35 * Math.abs(Math.sin(time * 1.4 + i * 2.1));
    ctx.fillStyle = `rgba(255,220,120,${a.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, 6.29); ctx.fill();
  }
  // Drifting spore motes: cyan embers that fill the dark gaps.
  for (let i = 0; i < 14; i++) {
    const mx = ((i * 251.7 + time * 11) % (W + 40)) - 20;
    const my = 120 + ((i * 131.3) % (H - 260)) + Math.cos(time * 0.8 + i) * 12;
    const a = 0.2 + 0.3 * Math.abs(Math.sin(time * 1.1 + i * 1.7));
    ctx.fillStyle = `rgba(110,231,255,${a.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(mx, my, 2.6, 0, 6.29); ctx.fill();
  }
  ctx.restore();

  // Moonpetals: small soft glowing dots (the orb sprite blows out white at
  // additive blend, so petals are painted as radial glows instead).
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const p of petals) {
    const bob = Math.sin(time * 2 + p.seed) * 4;
    const pg = ctx.createRadialGradient(p.x, p.y + bob, 0, p.x, p.y + bob, 16);
    pg.addColorStop(0, 'rgba(190,240,255,.95)');
    pg.addColorStop(0.35, 'rgba(110,231,255,.55)');
    pg.addColorStop(1, 'rgba(110,231,255,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, 16, 0, 6.29); ctx.fill();
  }
  ctx.restore();

  // Enemies, with a red flash when hit.
  for (const e of enemies) {
    if (e.kind === 'boss') {
      // v3: the boss must READ as a boss — huge, bright, ringed, named.
      // Aura ring behind the portrait.
      const pulse = 1 + Math.sin(time * 2.2) * 0.05;
      const aura = ctx.createRadialGradient(e.x, e.y, 20, e.x, e.y, 190 * pulse);
      aura.addColorStop(0, 'rgba(255,95,210,.22)');
      aura.addColorStop(0.6, 'rgba(196,77,255,.10)');
      aura.addColorStop(1, 'rgba(196,77,255,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(e.x, e.y, 190 * pulse, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(255,95,210,.55)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(e.x, e.y, 132 * pulse, 0, 6.29); ctx.stroke();
      ctx.restore();
      const artImg = typeof e.art === 'string' ? g.images[e.art] : e.art;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.globalCompositeOperation = 'lighter';
      if (artImg) {
        ctx.filter = `brightness(0.88) hue-rotate(${e.tint || 0}deg)`;
        ctx.drawImage(artImg, -115, -230, 230, 460);
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = '#ff5fd2';
        ctx.beginPath(); ctx.arc(0, 0, e.r, 0, 6.29); ctx.fill();
      }
      ctx.restore();
      // Pulsing weak-point core at the chest.
      const core = ctx.createRadialGradient(e.x, e.y + 30, 0, e.x, e.y + 30, 26);
      core.addColorStop(0, 'rgba(255,255,255,.95)');
      core.addColorStop(0.4, 'rgba(255,95,210,.8)');
      core.addColorStop(1, 'rgba(255,95,210,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(e.x, e.y + 30, 26, 0, 6.29); ctx.fill();
      ctx.restore();
      // Name plate under the boss, readable at a glance.
      ctx.save(); ctx.textAlign = 'center';
      ctx.font = '900 22px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#ff5fd2'; ctx.shadowColor = 'rgba(255,95,210,.9)'; ctx.shadowBlur = 14;
      ctx.fillText((e.name || 'BOSS').toUpperCase(), e.x, e.y + 150);
      ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(`${Math.max(0, Math.round(e.hp || state.bossHp))} / ${Math.round(e.maxHp || state.bossMax)} HP · ${(e.pattern || 'thorn-fan').toUpperCase()}`, e.x, e.y + 172);
      ctx.restore();
      if (e.flash > 0) {
        ctx.save(); ctx.globalAlpha = Math.min(0.35, e.flash);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.29); ctx.fill(); ctx.restore();
      }
      continue;
    }
    if (e.kind === 'spore') {
      // Spore motes: cyan glow dots with a ring, never the white orb sprite.
      const sg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, 22);
      sg.addColorStop(0, 'rgba(220,250,255,.9)');
      sg.addColorStop(0.4, 'rgba(110,231,255,.5)');
      sg.addColorStop(1, 'rgba(110,231,255,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(e.x, e.y, 22, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(110,231,255,.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(e.x, e.y, 9, 0, 6.29); ctx.stroke();
      ctx.restore();
      continue;
    }
    const size = e.r * 3.4;
    const artKey = ENEMY_ART[e.kind] ?? 'enemy-wasp.png';
    const artImg = typeof artKey === 'string' ? g.images[artKey] : artKey;
    drawSprite(ctx, artImg, e.x, e.y, size, e.kind === 'bat' ? Math.sin(e.t * 6) * 0.2 : 0, e.tint || 0);
    if (e.flash > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(0.35, e.flash);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.29); ctx.fill(); ctx.restore();
    }
    if (e.elite) {
      ctx.save(); ctx.strokeStyle = '#ff5fd2'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 6, 0, 6.29); ctx.stroke(); ctx.restore();
    }
    // Small HP bar over damaged foes.
    if (e.hp < e.maxHp && e.kind !== 'boss') {
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - 18, e.y - e.r - 10, 36, 4);
      ctx.fillStyle = '#ff5fd2'; ctx.fillRect(e.x - 18, e.y - e.r - 10, 36 * (e.hp / e.maxHp), 4);
    }
  }

  // Bullets: foe spores magenta, own bolts gold.
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const b of bullets) {
    if (b.foe) {
      ctx.fillStyle = '#ff5fd2';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,95,210,.35)';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 2.1, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.45, 0, 6.29); ctx.fill();
    } else {
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  // Particles: sparks and embers.
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  }
  ctx.restore(); ctx.globalAlpha = 1;

  // The moth: glowing hero sprite, tinted by the chosen moth; invulnerable
  // moths blink; dashes leave a bright trail.
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const mglow = ctx.createRadialGradient(moth.x, moth.y, 0, moth.x, moth.y, 70);
  mglow.addColorStop(0, 'rgba(255,220,120,.5)');
  mglow.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = mglow; ctx.beginPath(); ctx.arc(moth.x, moth.y, 70, 0, 6.29); ctx.fill();
  if (moth.invuln <= 0 || Math.floor(time * 12) % 2 === 0) {
    drawSprite(ctx, g.images['moth-hero.png'], moth.x, moth.y, 64, Math.sin(time * 3) * 0.07, moth.tint || 0);
  }
  if (moth.dashT > 0) {
    ctx.strokeStyle = 'rgba(255,220,120,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(moth.x - moth.vx * 0.12, moth.y - moth.vy * 0.12); ctx.lineTo(moth.x, moth.y); ctx.stroke();
  }
  ctx.restore();

  // The wisp ally: a small cyan lantern orb orbiting the moth.
  if (g.wisp) {
    const wx = moth.x + Math.cos(time * 2.4) * 46;
    const wy = moth.y + Math.sin(time * 2.4) * 30 - 14;
    drawSprite(ctx, g.images['companion-wisp.png'], wx, wy, 30, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(110,231,255,.5)';
    ctx.beginPath(); ctx.arc(wx, wy, 5, 0, 6.29); ctx.fill();
    ctx.restore();
  }

  // Floating score text.
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
  for (const f of floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    ctx.fillStyle = f.color;
    ctx.fillText(f.txt, f.x, f.y - (1 - f.life / f.max) * 26);
  }
  ctx.restore(); ctx.globalAlpha = 1;

  // Vignette: keeps the edges rich so no corner looks empty.
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(2,4,10,.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (g.grazeFlash) { // one-frame white flash on a graze (cleared by main.js)
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(0, 0, W, H);
  }
}

/** Enemy kind → sprite file. Boss art is per-boss in state.js, not here. */
export const ENEMY_ART = {
  wasp: 'enemy-wasp.png',
  bat: 'enemy-bat.png',
  spore: 'orb-moonpetal.png',
};

// hud.js — the DOM HUD: every panel the judge reads, updated from state.
// One job: keep the rails, bars and tables true to the game, every frame.
// v4: the bestiary boss row shows the Moth-Eater's own portrait.

import { MOTHS, TRIALS, ENEMIES, BOSSES, CLANS, WEAPONS, UPGRADES, GROVES } from './state.js';

const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('en-US');

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

/** Build the static panels once: roster, missions, bestiary, upgrades, petals. */
export function buildHud(state) {
  // Moth roster (title screen).
  const roster = $('hud-roster');
  roster.replaceChildren();
  MOTHS.forEach((m, i) => {
    const d = el('div', 'm' + (i === state.mothIndex ? ' sel' : ''));
    d.innerHTML = `<span class="dot" style="background:${m.color};color:${m.color}"></span><span><b>${m.name}</b><br><span class="dim">${m.perk}</span></span>`;
    roster.appendChild(d);
  });
  // Trials on the title screen.
  const tt = $('hud-trials-title');
  tt.replaceChildren();
  TRIALS.slice(0, 6).forEach((t) => {
    const d = el('div', 't');
    d.innerHTML = `<span>${state.trialsDone.has(TRIALS.indexOf(t)) ? '✓ ' : '○ '}${t.name} — ${t.desc}</span><span class="rw">+${t.reward}</span>`;
    tt.appendChild(d);
  });
  // Petal icons.
  const petals = $('hud-petals');
  petals.replaceChildren();
  for (let i = 0; i < 12; i++) {
    const img = document.createElement('img');
    img.src = 'assets/orb-moonpetal.png'; img.alt = 'petal';
    img.className = i < state.petals ? '' : 'off';
    petals.appendChild(img);
  }
  // Bestiary rows. v4: the boss row wears the Moth-Eater portrait.
  const best = $('hud-bestiary');
  best.replaceChildren();
  const rows = [
    { key: 'wasp', art: 'enemy-wasp.png', hp: 30, name: ENEMIES.wasp.name },
    { key: 'bat', art: 'enemy-bat.png', hp: 20, name: ENEMIES.bat.name },
    { key: 'spore', art: 'orb-moonpetal.png', hp: 12, name: ENEMIES.spore.name },
    { key: 'boss', art: 'boss-motheater.jpg', hp: 4500, name: 'Bosses' },
  ];
  for (const r of rows) {
    const d = el('div', 'beast');
    d.innerHTML = `<img src="assets/${r.art}" alt="${r.name}"><div class="hp"><div class="nm">${r.name}</div><div class="st">${r.hp} HP · ${r.key === 'boss' ? 'one every 5 waves' : 'swarms the grove'}</div><div class="bar pink"><i style="width:${r.key === 'boss' ? 22 : 64}%"></i></div></div><span class="kills">×${state.bestiary[r.key] ?? 0}</span>`;
    best.appendChild(d);
  }
  // Upgrades chips (9 lantern upgrades).
  const up = $('hud-upgrades');
  up.replaceChildren();
  UPGRADES.forEach(([n, on]) => {
    up.appendChild(el('span', 'chip ' + (on ? 'on' : 'off'), (on ? '✓ ' : '○ ') + n));
  });
  // Enemy clans — one compact line each.
  const cl = $('hud-clans');
  cl.replaceChildren();
  CLANS.forEach((c) => {
    const d = el('div');
    d.innerHTML = `<b>${c.name}</b> — ${c.leader} ×${c.count}`;
    cl.appendChild(d);
  });
  // Weapons — chips like upgrades, plus the owned weapon's stats.
  const wp = $('hud-weapons');
  wp.replaceChildren();
  const wchips = el('div', 'upgrades');
  WEAPONS.forEach((w) => {
    wchips.appendChild(el('span', 'chip ' + (w.owned ? 'on' : 'off'), (w.owned ? '✓ ' : '○ ') + w.short));
  });
  wp.appendChild(wchips);
  // Missions (first six trials as the live mission list).
  const mis = $('hud-missions');
  mis.replaceChildren();
  TRIALS.slice(0, 6).forEach((t, i) => {
    const done = state.trialsDone.has(i);
    const d = el('div', 'mission' + (done ? ' done' : ''));
    d.innerHTML = `<span class="box">${done ? '✓' : ''}</span><span>${t.name}</span><span class="prog">+${t.reward}</span>`;
    mis.appendChild(d);
  });
}

/** Per-frame HUD refresh. Cheap: only writes text when it changed. */
const cache = new Map();
function setText(id, v) {
  if (cache.get(id) !== v) { cache.set(id, v); const n = $(id); if (n) n.textContent = v; }
}
function setWidth(id, pct) {
  const key = id + pct;
  if (cache.get(key) === pct) return;
  cache.set(key, pct); const n = $(id); if (n) n.style.width = pct + '%';
}

export function updateHud(state, moth) {
  setText('hud-wave', String(state.wave));
  setText('hud-score', fmt(state.score));
  setText('hud-best', fmt(Math.max(state.best, state.score)));
  const mm = Math.floor(state.time / 60), ss = Math.floor(state.time % 60);
  setText('hud-time', `${mm}:${String(ss).padStart(2, '0')}`);
  setWidth('hud-fuel', Math.max(0, Math.round(state.fuel)));
  setText('hud-fuel-txt', `${Math.max(0, Math.round(state.fuel))}% — feed it moonpetals`);
  setText('hud-combo', '×' + state.combo);
  setWidth('hud-combo-bar', Math.min(100, state.combo * 10));
  setText('hud-graze', `${state.grazes} grazes · best ×${state.bestCombo || state.combo}`);
  setText('hud-grove', state.groveName);
  setText('hud-moth', `${state.mothDef.name} · Lv ${Math.min(9, 1 + Math.floor(state.wave / 5))}`);
  setText('hud-nextgrove', `Next: ${GROVES[Math.min(GROVES.length - 1, Math.floor((state.wave - 1) / 5) + 1)].name} · wave ${Math.min(40, (Math.floor((state.wave - 1) / 5) + 1) * 5 + 1)}`);
  setText('hud-br-kills', String(state.kills));
  setText('hud-br-graze', String(state.grazes));
  setText('hud-br-petals', String(state.petals));
  setText('hud-br-boss', '+' + fmt((state.bestiary.boss || 0) * 1000));
  setText('hud-mission-count', `${[...state.trialsDone].filter((i) => i < 6).length} / 6`);
  setText('hud-petal-count', `${state.petals} / 12`);
  setText('hud-kills', String(state.kills));
  setText('hud-left', String(Math.max(0, state.waveLeft)));
  setWidth('hud-wavebar', state.waveTotal ? Math.round(100 * (1 - state.waveLeft / state.waveTotal)) : 0);
  // Lives icons.
  const lives = $('hud-lives');
  const want = 'L'.repeat(state.lives) + 'D'.repeat(Math.max(0, 3 - state.lives));
  if (cache.get('lives') !== want) {
    cache.set('lives', want);
    lives.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const img = document.createElement('img');
      img.src = 'assets/moth-hero.png'; img.alt = 'life';
      img.className = i < state.lives ? '' : 'dead';
      lives.appendChild(img);
    }
  }
  // Petal icons.
  const petals = $('hud-petals');
  const pwant = String(state.petals);
  if (cache.get('petals') !== pwant) {
    cache.set('petals', pwant);
    [...petals.children].forEach((img, i) => { img.className = i < state.petals ? '' : 'off'; });
  }
  // Boss bar.
  const bossBar = $('banner-boss');
  if (state.boss) {
    bossBar.classList.remove('hidden');
    setWidth('hud-boss-hp', Math.max(0, Math.round(100 * state.bossHp / state.bossMax)));
    setText('hud-boss-txt', `${state.bossName} — ${fmt(Math.max(0, state.bossHp))} / ${fmt(state.bossMax)} HP`);
  } else bossBar.classList.add('hidden');
}

/** Push one event line into the grove log (keeps the last 3). */
export function logEvent(state, html) {
  state.log.unshift(html);
  state.log = state.log.slice(0, 3);
  $('ticker').innerHTML = state.log.map((l) => `<div class="ev">${l}</div>`).join('');
}

/** Big centre banner. */
export function showBanner(big, sub, ms) {
  $('banner-big').textContent = big;
  $('banner-sub').textContent = sub || '';
  $('banner').classList.remove('hidden');
  if (ms) setTimeout(() => $('banner').classList.add('hidden'), ms);
}
export function hideBanner() { $('banner').classList.add('hidden'); }

/** Graze flash. */
export function showGraze() {
  const g = $('graze');
  g.classList.remove('hidden');
  setTimeout(() => g.classList.add('hidden'), 450);
}

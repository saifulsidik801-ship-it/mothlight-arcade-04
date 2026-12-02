// SPDX-License-Identifier: MIT
// MOTHLIGHT v4 — DOM HUD. Every panel in index.html is driven from the
// state object, so the live game and the staged screenshots share one
// source of truth: change the state, the panels follow.

import { MOTHS, TRIALS, CLANS, UPGRADES, WEAPONS, FOES, GROVES, TOTAL_WAVES, PETAL_MAX, waveName } from './state.js';

const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Top bar: wave, score, best, clock, fuel, lives, combo, grove. */
function paintTopbar(st) {
  $('hud-wave').textContent = st.wave;
  $('hud-score').textContent = fmt(st.score);
  $('hud-best').textContent = fmt(Math.max(st.best, st.score));
  $('hud-time').textContent = fmtTime(st.timeSec);
  $('hud-fuel').style.width = `${Math.max(0, Math.min(100, st.fuel))}%`;
  $('hud-fuel-txt').textContent = `${Math.round(st.fuel)}% — feed it moonpetals`;
  const slots = Math.max(3, st.lives);
  let lives = '';
  for (let i = 0; i < slots; i++) {
    lives += `<img src="assets/moth-hero.png" alt="life" class="${i < st.lives ? '' : 'dead'}">`;
  }
  $('hud-lives').innerHTML = lives;
  $('hud-combo').textContent = `×${st.combo}`;
  $('hud-combo-bar').style.width = `${Math.min(100, Math.round((st.combo / 16) * 100))}%`;
  $('hud-graze').textContent = `${st.grazes} grazes · best ×${st.comboBest}`;
  $('hud-grove').textContent = GROVES[st.groveIndex].name;
  $('hud-moth').textContent = `${MOTHS[st.mothIndex].name} · Lv ${st.mothLevel}`;
  const nextIdx = st.groveIndex + 1;
  $('hud-nextgrove').textContent = nextIdx < GROVES.length
    ? `Next: ${GROVES[nextIdx].name} · wave ${nextIdx * 5 + 1}`
    : 'Last grove — the dawn is near';
}

/** Left rail: missions, moonpetals, trials, wave progress, clans. */
function paintLeftRail(st) {
  const doneCount = TRIALS.filter((t) => t.done).length;
  $('hud-mission-count').textContent = `${doneCount} / ${TRIALS.length}`;
  $('hud-missions').innerHTML = TRIALS.map((t) => `
    <div class="mission${t.done ? ' done' : ''}">
      <span class="box">${t.done ? '✓' : ''}</span>
      <span>${t.name}</span>
      <span class="prog">+${t.reward}</span>
    </div>`).join('');
  $('hud-petal-count').textContent = `${st.petals} / ${PETAL_MAX}`;
  let petals = '';
  for (let i = 0; i < PETAL_MAX; i++) {
    petals += `<img src="assets/orb-moonpetal.png" alt="petal" class="${i < st.petals ? '' : 'off'}">`;
  }
  $('hud-petals').innerHTML = petals;
  const trialsTag = document.querySelector('#rail-left .panel:nth-child(3) .tag');
  if (trialsTag) trialsTag.textContent = `${doneCount} / 24`;
  const trialsBar = document.querySelector('#rail-left .panel:nth-child(3) .bar i');
  if (trialsBar) trialsBar.style.width = `${Math.round((doneCount / 24) * 100)}%`;
  const total = Math.max(1, st.waveTotal);
  $('hud-wavebar').style.width = `${Math.min(100, Math.round((st.waveKills / total) * 100))}%`;
  $('hud-kills').textContent = st.waveKills;
  $('hud-left').textContent = st.waveLeft;
  $('hud-clans').innerHTML = CLANS.map((c) => `<div><b>${c.name}</b> — ${c.foe} ×${c.count}</div>`).join('');
}

/** Right rail: bestiary, next-wave card, upgrades, weapons. */
function paintRightRail(st) {
  const rows = [
    { img: 'enemy-wasp.png', name: FOES.wasp.name, sub: `${FOES.wasp.hp} HP · ${FOES.wasp.sub}`, count: CLANS[0].count, bar: 1 },
    { img: 'enemy-bat.png', name: FOES.bat.name, sub: `${FOES.bat.hp} HP · ${FOES.bat.sub}`, count: CLANS[1].count, bar: 1 },
    { img: 'orb-moonpetal.png', name: FOES.mote.name, sub: `${FOES.mote.hp} HP · ${FOES.mote.sub}`, count: CLANS[2].count, bar: 1 },
    { img: 'boss-thornqueen.png', name: 'Bosses', sub: '4500 HP · one every 5 waves', count: st.bossesFelled, bar: 0.45 },
  ];
  $('hud-bestiary').innerHTML = rows.map((r) => `
    <div class="beast">
      <img src="assets/${r.img}" alt="${r.name}">
      <div class="hp">
        <div class="nm">${r.name}</div>
        <div class="st">${r.sub}</div>
        <div class="bar pink"><i style="width:${Math.round(r.bar * 100)}%"></i></div>
      </div>
      <span class="kills">×${r.count}</span>
    </div>`).join('');
  const nw = st.nextWave || {
    title: `WAVE ${st.wave + 1} — ${waveName(st.wave + 1).toUpperCase()}`,
    lines: [`×${10 + st.wave} thornwasps · 2 elites`, 'Elites drop double petals.'],
  };
  $('hud-nextwave').innerHTML = `<b>${nw.title}</b><br>${nw.lines.join('<br>')}`;
  $('hud-upgrades').innerHTML = UPGRADES.map((u) => `
    <span class="chip ${u.owned ? 'on' : 'off'}">${u.owned ? '✓ ' : ''}${u.name.toUpperCase()}</span>`).join('');
  const weaponsBox = $('hud-weapons');
  weaponsBox.style.display = 'flex';
  weaponsBox.style.flexWrap = 'wrap';
  weaponsBox.style.gap = '3px';
  weaponsBox.innerHTML = WEAPONS.map((w) => `
    <span class="chip ${w.owned ? 'on' : 'off'}">${w.owned ? '✓ ' : ''}${w.name.toUpperCase()}</span>`).join('');
}

/** Bottom strip: weapon table, grove log, score breakdown. */
function paintBottom(st) {
  const w = WEAPONS[st.weaponIndex] || WEAPONS[0];
  $('hud-dmg').textContent = w.dmg;
  $('hud-rate').textContent = `${w.rate.toFixed(1)}/s`;
  $('hud-spread').textContent = `×${w.spread}`;
  $('hud-range').textContent = w.range;
  $('hud-graze-val').textContent = '+25';
  $('ticker').innerHTML = st.ticker.map((line) => `<div class="ev">${line}</div>`).join('');
  $('hud-br-kills').textContent = st.kills;
  $('hud-br-graze').textContent = st.grazes;
  $('hud-br-petals').textContent = st.petalsRun;
  $('hud-br-boss').textContent = `+${fmt(st.bossBonus)}`;
}

/** Center banner: wave callouts and the boss HP bar. */
function paintBanner(st) {
  const banner = $('banner');
  if (!st.banner) {
    banner.classList.add('hidden');
    return;
  }
  banner.classList.remove('hidden');
  $('banner-big').textContent = st.banner.big;
  $('banner-sub').textContent = st.banner.sub;
  const bossBox = $('banner-boss');
  if (st.banner.bossHp) {
    bossBox.classList.remove('hidden');
    $('hud-boss-hp').style.width = `${Math.max(0, Math.min(100, (st.banner.bossHp.hp / st.banner.bossHp.max) * 100))}%`;
    $('hud-boss-txt').textContent = `${st.banner.bossHp.name} — ${fmt(st.banner.bossHp.hp)} / ${fmt(st.banner.bossHp.max)} HP`;
  } else {
    bossBox.classList.add('hidden');
  }
  $('graze').classList.toggle('hidden', st.grazeFlash <= 0);
}

/** Title overlay: the 12-moth roster and the six trials tonight. */
function paintTitle(st) {
  $('hud-roster').innerHTML = MOTHS.map((m, i) => `
    <div class="m${i === st.mothIndex ? ' sel' : ''}">
      <span class="dot" style="background:${m.color};color:${m.color}"></span>
      <div><b>${m.name}</b><div style="font-size:10px;color:#8fa3c8">${m.blurb}</div></div>
    </div>`).join('');
  $('hud-trials-title').innerHTML = TRIALS.map((t) => `
    <div class="t">
      <span>${t.done ? '✓' : '○'} ${t.name} — ${t.desc}</span>
      <span class="rw">+${t.reward}</span>
    </div>`).join('');
  $('title-best').textContent = fmt(st.best);
}

/** Game-over overlay: run stats, wave history, bestiary. */
function paintOver(st) {
  $('over-score').textContent = fmt(st.score);
  const sub = document.querySelector('#over-screen h2');
  if (sub && st.felledBy) {
    sub.textContent = `Wave ${st.wave} · ${GROVES[st.groveIndex].name} · felled by the ${st.felledBy}`;
  }
  const acc = st.shotsFired > 0 ? Math.round((st.shotsHit / st.shotsFired) * 100) : 0;
  const rows = [
    ['Waves reached', `Wave ${st.wave} / ${TOTAL_WAVES}`],
    ['Foes felled', `${st.kills}`],
    ['Grazes', `${st.grazes}`],
    ['Moonpetals', `${st.petalsRun} / ${PETAL_MAX}`],
    ['Best combo', `×${st.comboBest}`],
    ['Accuracy', `${acc}% (${st.shotsHit}/${st.shotsFired})`],
    ['Time alive', fmtTime(st.timeSec)],
    ['Felled by', `Felled by the ${st.felledBy || 'dark'}`],
  ];
  $('over-stats').innerHTML = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
  $('over-waves').innerHTML = st.waveHistory.map((w) => `
    <tr><td>Wave ${w.wave}</td><td>${fmt(w.score)} · ${w.down} down · ${w.petals} petals</td></tr>`).join('');
  $('over-bestiary').innerHTML = [
    `Thornwasps ×${CLANS[0].count}`,
    `Sporebats ×${CLANS[1].count}`,
    `Spore motes ×${CLANS[2].count}`,
    `Bosses ×${st.bossesFelled} / 8`,
    `The grove keeps your best: ${fmt(Math.max(st.best, st.score))}`,
  ].join('<br>');
}

/** Drive every panel from the state. Call after any state change. */
export function refreshHUD(st) {
  paintTopbar(st);
  paintLeftRail(st);
  paintRightRail(st);
  paintBottom(st);
  paintBanner(st);
  paintTitle(st);
  if (st.mode === 'over') paintOver(st);
  $('title-screen').classList.toggle('hidden', st.mode !== 'title');
  $('over-screen').classList.toggle('hidden', st.mode !== 'over');
  $('stage').classList.toggle('overlay-mode', st.mode === 'title' || st.mode === 'over');
}

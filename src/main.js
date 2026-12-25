import './style.css';
import scenario from '../data/battles/shing-mun-redoubt.json';
import { createUnit, issueOrder, tickUnit, fireAtTarget, addSuppression, applyCasualties } from './battle/battle-engine.js';
import { coverAt, hasLineOfSight, nearestCoverPosition } from './battle/tactical-geometry.js';
import { chooseCoverDestination, chooseThreatTarget } from './battle/tactical-ai.js';

const app = document.querySelector('#app');
const state = {
  language: 'en',
  running: false,
  paused: false,
  ended: false,
  elapsed: 0,
  selectedId: 'royal-scots-defence-group',
  moveMode: false,
  eventIndex: 0,
  messages: [],
  shotsFired: 0,
  hits: 0,
  enemiesDefeated: 0,
  randomSeed: scenario.scenario.seed,
  units: [],
  enemies: [],
  speed: 1
};
Object.defineProperty(state, 'unit', {
  get() { return state.units.find(unit => unit.id === state.selectedId) ?? state.units[0] ?? null; },
  set(value) { if (!value) return; const index = state.units.findIndex(unit => unit.id === value.id); if (index >= 0) state.units[index] = value; else state.units.push(value); }
});

const t = {
  en: {
    start: 'ENTER THE DEFENCE', back: 'MAIN MENU', objective: 'MISSION OBJECTIVE',
    objectiveText: 'Maintain cohesion, manage ammunition and preserve the defenders.',
    mapNote: 'GAMEPLAY MAP — NOT TO SCALE / NOT A HISTORICAL TACTICAL PLAN',
    friendly: 'DEFENDING FORCE', selectGroup: 'SELECT GROUP', reserve: 'RESERVE · GAMEPLAY ABSTRACTION', orders: 'COMMANDS', hold: 'HOLD', move: 'MOVE',
    fire: 'FIRE AT WILL', cease: 'CEASE FIRE', reload: 'RELOAD', withdraw: 'WITHDRAW',
    pause: 'PAUSE', resume: 'RESUME', restart: 'RESTART', time: 'ELAPSED', speed: 'SPEED',
    strength: 'STRENGTH', morale: 'COHESION', ammo: 'MAGAZINE', status: 'STATUS',
    ready: 'READY', reloading: 'RELOADING', pinned: 'PINNED', moving: 'MOVING',
    holdStatus: 'HOLDING', fireStatus: 'ENGAGING', withdrawn: 'WITHDRAWN',
    report: 'AFTER-ACTION REPORT', historical: 'HISTORICAL OUTCOME: POSITION LOST',
    reportText: 'The historical position was lost. Your performance is assessed by force preservation, cohesion and ammunition discipline — not by changing the documented outcome.',
    surviving: 'SURVIVING DEFENDERS', shots: 'ROUNDS FIRED', hits: 'CONFIRMED HITS',
    defeated: 'CONTACTS DEFEATED', restartMission: 'PLAY AGAIN', menu: 'RETURN TO TITLE',
    contact: 'Uncertain movement reported beyond the perimeter.',
    pressure: 'Pressure against the position is increasing.',
    warning: 'The position is becoming untenable. Prepare to withdraw.',
    contactName: 'Hostile contact', seekingCover: 'Heavy suppression — seeking nearby cover.', mapHelp: 'Select your unit. Choose an order, then click the map for Move or Withdraw.',
    historicalTag: 'HISTORICAL MODE', titleSub: 'THE DEFENCE OF HONG KONG',
    intro: 'A tactical prototype — Shing Mun Redoubt, night of 9/10 December 1941.',
    paused: 'SIMULATION PAUSED', moveHint: 'Click a destination on the battlefield.',
    noTarget: 'No confirmed target in range.', outOfAmmo: 'Magazine empty — reload.',
    reloadingMsg: 'Reloading. Unit cannot fire.', lost: 'The Redoubt has fallen.'
  },
  'zh-HK': {
    start: '進入戰場', back: '返回主選單', objective: '任務目標',
    objectiveText: '維持部隊組織、管理彈藥，並盡量保存守軍。',
    mapNote: '遊戲抽象地圖——並非按比例繪製，亦非歷史戰術圖',
    friendly: '防守部隊', selectGroup: '選擇部隊', reserve: '預備組 · 遊戲抽象編制', orders: '指揮命令', hold: '固守', move: '移動',
    fire: '自由射擊', cease: '停止射擊', reload: '重新裝填', withdraw: '撤退',
    pause: '暫停', resume: '繼續', restart: '重新開始', time: '已經歷時間', speed: '速度',
    strength: '兵力', morale: '部隊組織', ammo: '彈匣', status: '狀態',
    ready: '就緒', reloading: '裝填中', pinned: '受壓制', moving: '移動中',
    holdStatus: '固守中', fireStatus: '交戰中', withdrawn: '已撤退',
    report: '戰後報告', historical: '歷史結果：據點失守',
    reportText: '歷史上的城門碉堡最終失守。你的表現將按保存兵力、部隊組織及彈藥紀律評估，而非改寫已記錄的歷史結果。',
    surviving: '倖存守軍', shots: '發射子彈', hits: '命中次數',
    defeated: '擊退接敵', restartMission: '再次作戰', menu: '返回主畫面',
    contact: '防線外圍發現不明動靜。',
    pressure: '敵方對防線的壓力正在增加。',
    warning: '陣地逐漸難以維持，準備撤退。',
    contactName: '敵方接敵', seekingCover: '受到猛烈壓制，正嘗試尋找附近掩護。', mapHelp: '選擇部隊，再選擇命令；移動或撤退需要點擊地圖指定位置。',
    historicalTag: '歷史模式', titleSub: '香港保衛戰',
    intro: '戰術原型——城門碉堡，1941年12月9日至10日夜間。',
    paused: '模擬已暫停', moveHint: '請在戰場上點擊目的地。',
    noTarget: '沒有可確認且在射程內的目標。', outOfAmmo: '彈匣已空，請重新裝填。',
    reloadingMsg: '正在裝填，部隊暫時不能射擊。', lost: '城門碉堡失守。'
  }
};

function tr(key) { return t[state.language][key] ?? key; }
function random() {
  state.randomSeed = (state.randomSeed * 1664525 + 1013904223) >>> 0;
  return state.randomSeed / 4294967296;
}
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}
function addMessage(message) {
  state.messages.unshift({ id: crypto.randomUUID(), message });
  state.messages = state.messages.slice(0, 5);
}
function createBattle() {
  const weapon = scenario.weapons[0];
  const config = scenario.forces.defenders[0];
  const start = scenario.map.positions.find(p => p.id === config.positionId);
  const reserveConfig = scenario.forces.defenders[1];
  const reserveStart = scenario.map.positions.find(p => p.id === reserveConfig.positionId);
  state.units = [createUnit(config, weapon, start), createUnit(reserveConfig, weapon, reserveStart)];
  state.units.forEach(unit => { unit.order = 'hold'; });
  state.selectedId = config.id;
  state.enemies = [];
  state.elapsed = 0;
  state.paused = false;
  state.ended = false;
  state.eventIndex = 0;
  state.messages = [];
  state.shotsFired = 0;
  state.hits = 0;
  state.enemiesDefeated = 0;
  state.randomSeed = scenario.scenario.seed;
  state.moveMode = false;
  addMessage(tr('objectiveText'));
  renderBattle();
}
function renderTitle() {
  state.running = false;
  app.innerHTML = `
    <section class="title-screen">
      <div class="topline"><span>HONG KONG · 1941</span><button class="language" id="language">${state.language === 'en' ? '繁體中文' : 'ENGLISH'}</button></div>
      <p class="eyebrow">A HISTORICAL TACTICAL GAME</p>
      <h1>BLACK<br>CHRISTMAS</h1>
      <p class="subtitle">${tr('titleSub')}</p>
      <div class="rule"></div>
      <span class="phase-tag">PHASE 2 · PLAYABLE PROTOTYPE</span>
      <p class="intro">${tr('intro')}</p>
      <button class="primary start" id="start">${tr('start')} <span>→</span></button>
      <p class="small-note">SHING MUN REDOUBT · 09/10 DECEMBER 1941</p>
    </section>`;
  document.querySelector('#language').addEventListener('click', () => {
    state.language = state.language === 'en' ? 'zh-HK' : 'en';
    renderTitle();
  });
  document.querySelector('#start').addEventListener('click', () => {
    state.running = true;
    createBattle();
  });
}
function statusLabel() {
  if (state.unit.status === 'reloading') return tr('reloading');
  if (state.unit.status === 'pinned') return tr('pinned');
  if (state.unit.order === 'move' || state.unit.order === 'withdraw') return tr('moving');
  if (state.unit.order === 'fire') return tr('fireStatus');
  return tr('holdStatus');
}
function renderBattle() {
  app.innerHTML = `
    <div class="game-shell">
      <header class="game-header">
        <div><div class="eyebrow">BLACK CHRISTMAS</div><div class="header-sub">SHING MUN REDOUBT · 1941</div></div>
        <div class="header-actions"><span class="historical-tag">${tr('historicalTag')}</span><button class="language" id="language">${state.language === 'en' ? '繁體中文' : 'ENGLISH'}</button><button class="ghost" id="back">${tr('back')}</button></div>
      </header>
      <div class="battle-layout">
        <section class="battle-main">
          <div class="mission-heading"><div><div class="eyebrow">${tr('objective')}</div><h2>${scenario.title[state.language]}</h2><p>${tr('objectiveText')}</p></div><div class="clock"><span>${tr('time')}</span><strong id="clock">00:00</strong></div></div>
          <div class="canvas-wrap">
            <canvas id="battlefield" width="960" height="640" aria-label="Top-down tactical battlefield"></canvas>
            <div class="map-stamp">${tr('mapNote')}</div>
            <div class="pause-overlay" id="pause-overlay" hidden>${tr('paused')}</div>
            <div class="move-hint" id="move-hint" hidden>${tr('moveHint')}</div>
          </div>
          <div class="map-help">${tr('mapHelp')}</div>
          <div class="bottom-controls">
            <button class="control" id="pause">${tr('pause')}</button>
            <button class="control" id="speed">${tr('speed')}: 1×</button>
            <button class="control" id="restart">${tr('restart')}</button>
          </div>
        </section>
        <aside class="command-panel">
          <div class="panel-section"><div class="eyebrow">${tr('selectGroup')}</div><div class="squad-list" id="squad-list"></div></div>
          <div class="panel-section"><div class="eyebrow">${tr('status')}</div>
            <div class="stat-grid">
              <div class="stat"><span>${tr('strength')}</span><strong id="strength">12 / 12</strong></div>
              <div class="stat"><span>${tr('morale')}</span><strong id="morale">80%</strong></div>
              <div class="stat"><span>${tr('ammo')}</span><strong id="ammo">5 / 5</strong></div>
              <div class="stat"><span>${tr('status')}</span><strong id="unit-status">${tr('ready')}</strong></div>
            </div>
            <div class="meter"><span id="morale-meter" style="width:80%"></span></div>
          </div>
          <div class="panel-section"><div class="eyebrow">${tr('orders')}</div>
            <div class="order-grid">
              <button class="order-btn" data-order="hold"><b>Ⅱ</b>${tr('hold')}</button>
              <button class="order-btn" data-order="move"><b>↗</b>${tr('move')}</button>
              <button class="order-btn" data-order="fire"><b>⌖</b>${tr('fire')}</button>
              <button class="order-btn" data-order="cease_fire"><b>○</b>${tr('cease')}</button>
              <button class="order-btn" data-order="reload"><b>↻</b>${tr('reload')}</button>
              <button class="order-btn danger" data-order="withdraw"><b>⇦</b>${tr('withdraw')}</button>
            </div>
          </div>
          <div class="panel-section log-section"><div class="eyebrow">FIELD REPORTS</div><div class="message-list" id="messages"></div></div>
          <div class="panel-footer">HISTORICAL MODE · PLAYER ACTIONS DO NOT ALTER THE DOCUMENTED OUTCOME</div>
        </aside>
      </div>
    </div>`;
  document.querySelector('#language').addEventListener('click', () => {
    state.language = state.language === 'en' ? 'zh-HK' : 'en';
    renderBattle();
    drawBattlefield();
    updateHud();
  });
  document.querySelector('#back').addEventListener('click', renderTitle);
  document.querySelector('#restart').addEventListener('click', createBattle);
  document.querySelector('#pause').addEventListener('click', togglePause);
  document.querySelector('#speed').addEventListener('click', () => { state.speed = state.speed === 1 ? 2 : 1; document.querySelector('#speed').textContent = tr('speed') + ': ' + state.speed + '×'; });
  document.querySelector('#squad-list').addEventListener('click', event => {
    const card = event.target.closest('[data-unit]');
    if (!card) return;
    state.selectedId = card.dataset.unit;
    state.moveMode = false;
    document.querySelector('#move-hint').hidden = true;
    updateHud(); drawBattlefield();
  });
  document.querySelectorAll('[data-order]').forEach(button => {
    button.addEventListener('click', () => handleOrder(button.dataset.order));
  });
  const canvas = document.querySelector('#battlefield');
  canvas.addEventListener('click', handleMapClick);
  drawBattlefield();
  updateHud();
}
function togglePause() {
  if (state.ended) return;
  state.paused = !state.paused;
  document.querySelector('#pause').textContent = state.paused ? tr('resume') : tr('pause');
  document.querySelector('#pause-overlay').hidden = !state.paused;
}
function handleOrder(order) {
  if (state.ended) return;
  if (order === 'move' || order === 'withdraw') {
    state.moveMode = order;
    document.querySelector('#move-hint').hidden = false;
    return;
  }
  state.moveMode = false;
  document.querySelector('#move-hint').hidden = true;
  state.unit = issueOrder(state.unit, order);
  if (order === 'reload' && state.unit.status === 'reloading') addMessage(tr('reloadingMsg'));
  updateHud();
  drawBattlefield();
}
function handleMapClick(event) {
  if (!state.moveMode || state.ended) return;
  const canvas = event.currentTarget;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * canvas.width;
  const y = (event.clientY - rect.top) / rect.height * canvas.height;
  const order = state.moveMode;
  state.unit = issueOrder(state.unit, order, { x, y });
  state.moveMode = false;
  document.querySelector('#move-hint').hidden = true;
  drawBattlefield();
  updateHud();
}
function updateHud() {
  if (!document.querySelector('#strength')) return;
  document.querySelector('#clock').textContent = formatTime(state.elapsed);
  document.querySelector('#squad-list').innerHTML = state.units.map((unit,index) => {
    const config = scenario.forces.defenders[index];
    const selected = unit.id === state.selectedId;
    const label = config.displayName[state.language];
    const status = unit.strength <= 0 ? (state.language === 'en' ? 'LOST' : '失去戰力') : unit.status === 'reloading' ? tr('reloading') : unit.status === 'pinned' ? tr('pinned') : unit.order === 'fire' ? tr('fireStatus') : unit.order === 'move' || unit.order === 'withdraw' ? tr('moving') : tr('holdStatus');
    return `<button class="unit-card squad-card ${selected ? 'selected' : ''}" data-unit="${escapeHtml(unit.id)}" aria-pressed="${selected}"><span class="unit-symbol">${index===0?'RS':'R'}</span><span class="unit-info"><strong>${escapeHtml(label)}</strong><small>${unit.strength}/${config.strength} · ${status}</small></span><span class="alive-dot ${unit.strength<=0?'dead':''}"></span></button>`;
  }).join('');
  const selectedConfig = scenario.forces.defenders.find(item => item.id === state.unit.id);
  document.querySelector('#strength').textContent = `${state.unit.strength} / ${selectedConfig.strength}`;
  document.querySelector('#morale').textContent = `${Math.round(state.unit.morale * 100)}%`;
  document.querySelector('#ammo').textContent = state.unit.status === 'reloading'
    ? `${state.unit.weapon.rounds} / ${state.unit.weapon.magazineCapacity} · ${state.unit.weapon.reloadRemaining.toFixed(1)}s`
    : `${state.unit.weapon.rounds} / ${state.unit.weapon.magazineCapacity}`;
  document.querySelector('#unit-status').textContent = statusLabel();
  document.querySelector('#morale-meter').style.width = `${state.unit.morale * 100}%`;
  document.querySelector('#messages').innerHTML = state.messages.map(item => `<div class="message">${escapeHtml(item.message)}</div>`).join('');
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function addEnemy(x, y) {
  state.enemies.push({ id: `contact-${state.enemies.length + 1}`, x, y, strength: 4, cover: 0.12, cooldown: 2 + random() * 2 });
}
function distanceTo(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function getCoverPoints() {
  return [
    ...scenario.map.positions.filter(p => p.kind === 'pillbox').map(p => ({ x: p.x, y: p.y, radius: 30, cover: p.cover })),
    ...scenario.map.positions.filter(p => p.kind === 'fallback').map(p => ({ x: p.x, y: p.y, radius: 34, cover: p.cover })),
    { x: 105, y: 310, radius: 58, cover: 0.35 },
    { x: 720, y: 270, radius: 58, cover: 0.35 },
    { x: 730, y: 500, radius: 70, cover: 0.4 }
  ];
}
function updateSimulation(dt) {
  if (state.paused || state.ended) return;
  state.elapsed = Math.min(scenario.scenario.durationSeconds, state.elapsed + dt);
  state.units = state.units.map(unit => tickUnit(unit, dt, 42));
  while (state.eventIndex < scenario.scenario.pressureEvents.length &&
    state.elapsed >= scenario.scenario.pressureEvents[state.eventIndex].atSeconds) {
    const event = scenario.scenario.pressureEvents[state.eventIndex++];
    if (event.type === 'contact_report') {
      addEnemy(820, 190);
      addEnemy(850, 430);
      addMessage(tr('contact'));
    } else if (event.type === 'morale_test') {
      state.units = state.units.map(unit => { const next = addSuppression(unit, 0.12); next.morale = Math.max(0, next.morale - 0.08); return next; });
      addMessage(tr('pressure'));
    } else if (event.type === 'withdrawal_warning') {
      state.units = state.units.map(unit => { const next = addSuppression(unit, 0.2); next.morale = Math.max(0, next.morale - 0.12); return next; });
      addMessage(tr('warning'));
    }
  }
  for (const enemy of state.enemies) {
    if (enemy.strength <= 0) continue;
    const coverPoints = getCoverPoints();
    const living = state.units.filter(unit => unit.strength > 0);
    if (!living.length) break;
    const nearest = living.slice().sort((a,b) => distanceTo(a,enemy)-distanceTo(b,enemy))[0];
    const coverTarget = nearestCoverPosition(enemy, coverPoints);
    const point = coverTarget || nearest;
    const dx = point.x-enemy.x, dy = point.y-enemy.y, distance = Math.hypot(dx,dy)||1;
    enemy.x += dx/distance*13*dt; enemy.y += dy/distance*13*dt;
    enemy.cooldown -= dt;
    const target = state.units.filter(unit=>unit.strength>0).sort((a,b)=>distanceTo(a,enemy)-distanceTo(b,enemy))[0];
    if (target && enemy.cooldown<=0 && distanceTo(enemy,target)<390 && hasLineOfSight(enemy,target)) {
      const cover = coverAt(target,coverPoints);
      let next = addSuppression(target,0.035*(1-cover*0.75));
      if (random()<0.18*(1-cover*0.75)) { next=applyCasualties(next,1); next.morale=Math.max(0,next.morale-0.035); addMessage(state.language==='en'?'A defender has become a casualty.':'一名守軍傷亡。'); }
      state.unit=next; enemy.cooldown=3+random()*2;
    }
  }
  // Severe suppression triggers a basic autonomous move to nearby cover.
  for (const snapshot of [...state.units]) {
    const unit = state.units.find(item => item.id === snapshot.id);
    if (!unit || unit.status !== 'pinned' || unit.order === 'move' || unit.order === 'withdraw') continue;
    const destination = chooseCoverDestination(unit, getCoverPoints());
    if (destination) {
      state.unit = issueOrder(unit, 'move', destination);
      addMessage(`${scenario.forces.defenders.find(item=>item.id===unit.id).displayName[state.language]} · ${tr('seekingCover')}`);
    }
  }
  for (const snapshot of [...state.units]) {
    let unit=state.units.find(item=>item.id===snapshot.id);
    if (!unit || unit.order!=='fire' || unit.status==='reloading' || unit.status==='destroyed') continue;
    if (unit.weapon.rounds===0) { unit=issueOrder(unit,'reload'); state.unit=unit; addMessage(tr('reloadingMsg')); }
    const target=chooseThreatTarget(unit,state.enemies,state.units,(from,to)=>hasLineOfSight(from,to));
    if (target && unit.status!=='reloading') {
      const result=fireAtTarget(unit,target,{random,cover:coverAt(target,getCoverPoints())}); state.unit=result.unit;
      if(result.reason==='hit'){target.strength-=1;state.hits+=1;if(target.strength<=0)state.enemiesDefeated+=1;}
      if(result.reason==='hit'||result.reason==='miss')state.shotsFired+=1;
      if(result.reason==='empty_magazine')addMessage(tr('outOfAmmo'));
    }
  }
  if (state.units.every(unit => unit.strength <= 0) || state.elapsed >= scenario.scenario.durationSeconds) finishBattle();
  updateHud();
}
function finishBattle() {
  state.ended = true;
  state.paused = true;
  const surviving = state.units.reduce((sum,unit)=>sum+unit.strength,0);
  const totalStrength = scenario.forces.defenders.reduce((sum,unit)=>sum+unit.strength,0);
  const morale = Math.round(state.units.reduce((sum,unit)=>sum+unit.morale,0)/state.units.length*100);
  const groupReport = state.units.map(unit=>{const config=scenario.forces.defenders.find(item=>item.id===unit.id);return `<div class="group-report"><span>${escapeHtml(config.displayName[state.language])}</span><strong>${unit.strength} / ${config.strength}</strong></div>`;}).join('');
  const accuracy = state.shotsFired ? Math.round(state.hits / state.shotsFired * 100) : 0;
  app.insertAdjacentHTML('beforeend', `
    <div class="report-backdrop"><section class="report-card">
      <p class="eyebrow">${tr('report')}</p><h2>BLACK CHRISTMAS</h2>
      <div class="report-result">${tr('historical')}</div>
      <p class="report-copy">${tr('reportText')}</p>
      <div class="report-stats">
        <div><span>${tr('surviving')}</span><strong>${surviving} / ${totalStrength}</strong></div>
        <div><span>${tr('morale')}</span><strong>${morale}%</strong></div>
        <div><span>${tr('shots')}</span><strong>${state.shotsFired}</strong></div>
        <div><span>${tr('hits')}</span><strong>${state.hits} · ${accuracy}%</strong></div>
        <div><span>${tr('defeated')}</span><strong>${state.enemiesDefeated}</strong></div>
        ${groupReport}
      </div>
      <div class="report-actions"><button class="primary" id="again">${tr('restartMission')}</button><button class="ghost" id="title">${tr('menu')}</button></div>
    </section></div>`);
  document.querySelector('#again').addEventListener('click', createBattle);
  document.querySelector('#title').addEventListener('click', renderTitle);
}
function drawBattlefield() {
  const canvas = document.querySelector('#battlefield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#303b32'; ctx.fillRect(0,0,w,h);
  // Subtle topographic contour lines: decorative, not surveyed geography.
  for (let i=0;i<12;i++) {
    ctx.beginPath(); ctx.ellipse(480,320,120+i*43,70+i*27,-0.25,0,Math.PI*2);
    ctx.strokeStyle = 'rgba(190,190,145,.10)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = '#253c45'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(960,0); ctx.lineTo(780,110); ctx.lineTo(610,105); ctx.lineTo(470,155); ctx.lineTo(320,125); ctx.lineTo(150,180); ctx.lineTo(0,160); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#354a38';
  drawTreeCluster(ctx, 105, 310, 42); drawTreeCluster(ctx, 720, 270, 38); drawTreeCluster(ctx, 730, 500, 52);
  ctx.fillStyle = 'rgba(150,145,110,.18)';
  ctx.beginPath(); ctx.moveTo(120,210); ctx.lineTo(630,170); ctx.lineTo(760,470); ctx.lineTo(220,560); ctx.closePath(); ctx.fill();
  // Wire obstacles, rendered as a schematic warning line.
  ctx.strokeStyle = '#9a9072'; ctx.setLineDash([7,8]); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(250,180); ctx.lineTo(590,180); ctx.stroke(); ctx.setLineDash([]);
  // Fortified pillboxes.
  const positions = scenario.map.positions.filter(p => p.kind === 'pillbox');
  positions.forEach(p => {
    ctx.fillStyle = '#7d7865'; ctx.fillRect(p.x-23,p.y-17,46,34);
    ctx.strokeStyle = '#d4c9a6'; ctx.lineWidth = 2; ctx.strokeRect(p.x-23,p.y-17,46,34);
    ctx.fillStyle = '#252a27'; ctx.fillRect(p.x-7,p.y-4,14,8);
    ctx.fillStyle = '#e5ddc9'; ctx.font = '12px system-ui'; ctx.fillText(p.label,p.x-18,p.y+31);
  });
  const fallback = scenario.map.positions.find(p => p.id === 'fallback');
  ctx.strokeStyle = '#d1ba82'; ctx.setLineDash([5,5]); ctx.strokeRect(fallback.x-30,fallback.y-22,60,44); ctx.setLineDash([]);
  ctx.fillStyle = '#d1ba82'; ctx.font = '12px system-ui'; ctx.fillText('FALLBACK',fallback.x-29,fallback.y+39);
  // Friendly groups are independent; selection only changes the visual highlight and command target.
  state.units.forEach((unit,index)=>{
    const selected=unit.id===state.selectedId;
    if(unit.targetPosition){ctx.strokeStyle=selected?'#f0d49a':'#b6c4a088';ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(unit.x,unit.y);ctx.lineTo(unit.targetPosition.x,unit.targetPosition.y);ctx.stroke();ctx.setLineDash([]);}
    ctx.beginPath();ctx.arc(unit.x,unit.y,selected?18:15,0,Math.PI*2);ctx.fillStyle=index===0?'#b6c4a0':'#d0ad79';ctx.fill();ctx.strokeStyle=selected?'#f4e4b8':'#17231d';ctx.lineWidth=selected?4:2;ctx.stroke();
    ctx.fillStyle='#17231d';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(index===0?'RS':'R',unit.x,unit.y+4);ctx.textAlign='left';
    ctx.fillStyle='#dce2cf';ctx.font='11px system-ui';ctx.fillText(index===0?'ROYAL SCOTS':'RESERVE GROUP',unit.x+22,unit.y-18);
    ctx.fillStyle='#101713';ctx.fillRect(unit.x-18,unit.y+21,36,4);ctx.fillStyle=index===0?'#9caf7d':'#d0ad79';ctx.fillRect(unit.x-18,unit.y+21,36*(unit.strength/scenario.forces.defenders[index].strength),4);
  });
  // Hostile contacts.
  state.enemies.filter(e=>e.strength>0).forEach(enemy => {
    ctx.beginPath(); ctx.arc(enemy.x,enemy.y,13,0,Math.PI*2); ctx.fillStyle='#b36b55'; ctx.fill(); ctx.strokeStyle='#321e1a'; ctx.lineWidth=3; ctx.stroke();
    ctx.strokeStyle='#f0d4c7'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(enemy.x-5,enemy.y-5); ctx.lineTo(enemy.x+5,enemy.y+5); ctx.moveTo(enemy.x+5,enemy.y-5); ctx.lineTo(enemy.x-5,enemy.y+5); ctx.stroke();
  });
  ctx.fillStyle='rgba(12,16,14,.55)'; ctx.fillRect(18,18,190,42);
  ctx.fillStyle='#d5cfbd'; ctx.font='11px system-ui'; ctx.fillText('SHING MUN · ABSTRACT MAP',30,35);
  ctx.fillStyle='#a9b19b'; ctx.fillText('DEFENSIVE POSITION',30,50);
}
function drawTreeCluster(ctx,x,y,r) {
  for(let i=0;i<12;i++) {
    const angle=i*2.4, radius=(i%4)*r/5;
    ctx.beginPath(); ctx.arc(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius,r*(.28+(i%3)*.04),0,Math.PI*2);
    ctx.fillStyle=i%2?'#243b2c':'#294432'; ctx.fill();
  }
}
let previous = 0;
let accumulator = 0;
function frame(timestamp) {
  if (!previous) previous = timestamp;
  const dt = Math.min((timestamp-previous)/1000,0.05);
  previous = timestamp;
  if (state.running && !state.paused && !state.ended) {
    accumulator += dt * state.speed;
    while (accumulator >= 0.1) {
      updateSimulation(0.1);
      accumulator -= 0.1;
    }
    drawBattlefield();
  }
  requestAnimationFrame(frame);
}
renderTitle();
requestAnimationFrame(frame);

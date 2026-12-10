{
const $ = s => document.querySelector(s);
const pick = a => a[Math.floor(Math.random() * a.length)];
const DAY = 120;
const MENU = [
  { n: 'Teh tarik', p: 2.5, t: 3, d: 1, c: '#B5793F' },
  { n: 'Roti canai', p: 2, t: 4, d: 1, c: '#E9C98E' },
  { n: 'Nasi lemak', p: 6, t: 6, d: 1, c: '#EF4B3A' },
  { n: 'Mee goreng', p: 7, t: 6, d: 3, c: '#E3A84A' },
  { n: 'Maggi goreng', p: 6, t: 5, d: 5, c: '#D99A2B' },
  { n: 'Nasi kandar', p: 12, t: 8, d: 7, c: '#E86A2C' },
  { n: 'Roti tisu', p: 5, t: 5, d: 10, c: '#F2D27A' }
];
/* restaurant layout (world coordinates, per floor) */
const X0 = 330, COLW = 206, ROWY = [50, 214], LANE = 140;
const PT = { door: i => [112, 20 + i * 100], kitchen: [200, 188], stairs: [205, 62], helper: [58, 262] };
const floorCols = f => f === 0 ? (S.store >= 1 ? 5 : 2) : 5;
const worldW = f => floorCols(f) * COLW + 314;
const UPG = {
  walk: { name: 'Kasut laju', desc: 'Walk +15% faster per level', base: 40, step: 30, max: 5 },
  cook: { name: 'Dapur cepat', desc: 'Cook +20% faster per level', base: 50, step: 30, max: 5 },
  calm: { name: 'Kipas & TV bola', desc: 'Customers +12% more patient per level', base: 45, step: 35, max: 3 },
  hand: { name: 'Tangan ketiga', desc: 'Carry 3 plates at once', base: 120, step: 0, max: 1 },
  helper: { name: 'Pekerja baru: Kak Mira', desc: lv => lv ? 'Seats customers for you. Big groups wait calmly for a merged table' : 'Hire a host: she seats customers at a free table for you. Big groups wait calmly for a merged table', base: 150, step: 0, max: 1 },
  deco: { name: 'Meja cantik', desc: lv => ['Kayu tables: customers eat 25% faster', 'Marmar tables: customers eat 50% faster', 'Marmar tables: eat 50% faster'][lv], base: 80, step: 100, max: 2 },
  store: { name: 'Besarkan kedai', desc: lv => ['Ground floor grows to 10 tables (from tomorrow)', 'Open upstairs: +10 tables, 20 total (from tomorrow)', '20 tables on 2 floors'][lv], base: 250, step: 350, max: 2 }
};
const PLATE = '<circle cx="12" cy="13" r="10" fill="#fff" stroke="#E8DCC8" stroke-width="1.2"/>';
const NOODLE = c => `<path d="M6 13q2-3 4 0t4 0t4 0M6 16q2-3 4 0t4 0t4 0M7 10q2-3 4 0t4 0t3 0" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`;
const FOOD = {
  'Teh tarik': '<path d="M7 4h10l-1.5 16h-7z" fill="#C98A4B"/><path d="M7 4h10l-.4 4.5h-9.2z" fill="#F5E6CF"/>',
  'Roti canai': PLATE + '<circle cx="10" cy="12" r="6.5" fill="#E9C27A"/><path d="M6.5 12a3.5 3.5 0 0 1 7 0a2 2 0 0 1-4 0" fill="none" stroke="#C9963F"/><circle cx="18" cy="16.5" r="3.5" fill="#F2B632" stroke="#fff"/>',
  'Nasi lemak': PLATE + '<circle cx="10" cy="11" r="5" fill="#fff" stroke="#E8DCC8"/><path d="M13.5 13.5a3 3 0 0 1 5.5 1.5l-4.5 1z" fill="#E0402F"/><circle cx="15.5" cy="8" r="3" fill="#fff" stroke="#EEE"/><circle cx="15.5" cy="8" r="1.6" fill="#FFB020"/><rect x="5.5" y="16" width="4.5" height="2.2" rx="1.1" fill="#5CB85C"/><circle cx="12" cy="18.5" r="1" fill="#B07A3A"/><circle cx="14.3" cy="19" r="1" fill="#B07A3A"/>',
  'Mee goreng': PLATE + NOODLE('#E8913A') + '<circle cx="16" cy="8.5" r="1.4" fill="#E0402F"/><rect x="7" y="7" width="3" height="2" rx="1" fill="#5CB85C"/>',
  'Maggi goreng': PLATE + NOODLE('#F2B632') + '<circle cx="12" cy="11" r="3.8" fill="#fff" stroke="#EEE"/><circle cx="12" cy="11" r="1.8" fill="#FFB020"/>',
  'Nasi kandar': PLATE + '<circle cx="9" cy="11" r="4.8" fill="#fff" stroke="#E8DCC8"/><path d="M8 14q6-7 11 1q-3 5-9 3z" fill="#B5541F"/><circle cx="16" cy="9" r="2.2" fill="#8A3A10"/><circle cx="13" cy="17" r="1.3" fill="#FFB020"/>',
  'Roti tisu': PLATE + '<path d="M12 2.5l6 15.5h-12z" fill="#F2D27A" stroke="#D9A94A" stroke-width=".8"/><path d="M12 2.5l2 15.5" stroke="#D9A94A" stroke-width=".6"/>'
};
const food = (m, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${FOOD[m.n]}</svg>`;
const handCap = () => 2 + S.hand;
const calmK = () => 1 / (1 + 0.12 * S.calm);
const isRush = () => S.day >= 3 && S.event !== 'puasa' && S.time <= 80 && S.time >= 50;
/* gentle start: customers are more patient in the first days */
const easeK = () => [0.55, 0.75, 0.9][S.day - 1] || 1;
const EVENTS = {
  puasa: { name: 'Buka Puasa', msg: 'Buka Puasa 🌙 Quiet until maghrib, then a huge rush. Prices +30%' },
  bola: { name: 'Malam Bola', msg: 'Malam Bola ⚽ Big groups, long dinners, big tips. GOLLL makes everyone happy' }
};
const tutSeen = () => { try { return localStorage.getItem('mamakTut') === '1'; } catch (e) { return false; } };
const markTut = () => { try { localStorage.setItem('mamakTut', '1'); } catch (e) {} };
const SKIN = ['#F1C9A5', '#E0AC7E', '#D9A066', '#C68B59', '#8D5A3B'];
const SHIRT = ['#3B6EA8', '#EF4B3A', '#22B55F', '#E59BB0', '#F28C38', '#5B4B8A', '#E8E2D4', '#2C8C99'];
const HAIR = ['#2A1F14', '#1A1A1A', '#3A2416', '#9A9A9A'];
const TUD = ['#EF4B3A', '#7A68B0', '#2C8C99', '#E59BB0', '#FFC93C', '#22B55F'];
const CAPS = ['#0B7A4E', '#EF4B3A', '#3B6EA8', '#2A2A2A'];

let S, T, door, kit, hands, queue, W, H, sel, mergeMode, spawnT, V = 0, uid = 0;
const byId = id => T.find(t => t.id === id);
const partner = t => T.find(o => o.f === t.f && o.c === t.c && o.r !== t.r);
const waiterEl = $('#waiter'), helperEl = $('#helper');

/* ---------- people drawing ---------- */
function look() {
  const h = pick(['short', 'short', 'long', 'tudung', 'tudung', 'cap']);
  const hc = h === 'tudung' ? pick(TUD) : h === 'cap' ? pick(CAPS) : pick(HAIR);
  return { h, hc, skin: pick(SKIN), shirt: h === 'tudung' && Math.random() < .5 ? hc : pick(SHIRT) };
}
function person(L, o = {}) {
  const st = o.stand;
  const w = st ? 26 : o.hand ? 44 : 40, ht = st ? 43 : 48;
  const vb = st ? '0 0 40 66' : `0 0 ${o.hand ? 44 : 40} 48`;
  const body = st
    ? `<rect x="13" y="50" width="6" height="15" rx="3" fill="#33334a"/><rect x="21" y="50" width="6" height="15" rx="3" fill="#33334a"/><path d="M8 53v-13a12 11 0 0 1 24 0v13z" fill="${L.shirt}"/>`
    : `<path d="M5 48v-8a15 13 0 0 1 30 0v8z" fill="${L.shirt}"/>`;
  const arm = o.hand ? `<path d="M31 40l5-27" stroke="${L.shirt}" stroke-width="6" stroke-linecap="round"/><circle cx="36" cy="9" r="4" fill="${L.skin}"/>` : '';
  let back = '', front = '';
  if (L.h === 'long') { back = `<path d="M9 19a11 11 0 0 1 22 0v14h-22z" fill="${L.hc}"/>`; front = `<path d="M11 16a9 9 0 0 1 18 0c-4-2-10-2-18 0z" fill="${L.hc}"/>`; }
  if (L.h === 'short') front = `<path d="M10 17a10 10 0 0 1 20 0c-2-5-6-6-10-6s-8 1-10 6z" fill="${L.hc}"/>`;
  if (L.h === 'tudung') back = `<path d="M8 21a12 12 0 0 1 24 0v7q-12 9-24 0z" fill="${L.hc}"/>`;
  if (L.h === 'songkok') front = `<path d="M10.5 14.5v-6q9.5-3.2 19 0v6z" fill="${L.hc}"/><path d="M10.5 13h19" stroke="#9C7410" stroke-width="1.2"/>`;
  if (L.h === 'cap') front = `<path d="M10 16a10 10 0 0 1 20 0z" fill="${L.hc}"/><path d="M10 16h-6v2h6z" fill="${L.hc}"/>`;
  const face = L.h === 'tudung' ? `<ellipse cx="20" cy="20" rx="7.5" ry="8.5" fill="${L.skin}"/>` : `<circle cx="20" cy="18" r="${L.h === 'long' ? 9 : 10}" fill="${L.skin}"/>`;
  const ey = L.h === 'tudung' ? 20 : 19;
  const k = 'fill="none" stroke="#2A1F14" stroke-width="1.3" stroke-linecap="round"';
  const eyes = `<circle cx="16.8" cy="${ey}" r="1.3" fill="#2A1F14"/><circle cx="23.2" cy="${ey}" r="1.3" fill="#2A1F14"/>`;
  const brows = o.mad ? `<path d="M14.5 ${ey - 4}l4 1.6M25.5 ${ey - 4}l-4 1.6" ${k}/>` : '';
  const mouth = o.mad ? `<path d="M17.5 ${ey + 6}q2.5-2 5 0" ${k}/>` : `<path d="M17.5 ${ey + 4}q2.5 2 5 0" ${k}/>`;
  return `<svg width="${w}" height="${ht}" viewBox="${vb}" aria-hidden="true">${arm}${body}${back}${face}${front}${eyes}${brows}${mouth}</svg>`;
}

/* ---------- helpers ---------- */
const speed = () => 170 * (1 + 0.15 * S.walk);
const cookMult = () => 1 + 0.2 * S.cook;
const unlocked = () => MENU.filter(m => m.d <= S.day);
const rm = v => 'RM ' + v.toFixed(2);
const pcol = p => p > 60 ? '#22B55F' : p > 30 ? '#FFB020' : '#EF4B3A';
function summary(order) {
  const c = {}; order.forEach(m => c[m.n] = (c[m.n] || 0) + 1);
  return Object.entries(c).map(([n, q]) => q > 1 ? `${n} x${q}` : n).join(', ');
}
let toastT;
function toast(msg, ms = 1600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function dayToast() { toast(S.event ? `Day ${S.day} · ${EVENTS[S.event].msg}` : `Day ${S.day} · Target ${rm(target(S.day))}`, S.event ? 4000 : 2200); }
let AC, soundOn = true;
try { soundOn = localStorage.getItem('mamakSound') !== 'off'; } catch (e) {}
function ac() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type = 'sine', vol = .07, f2 = 0, delay = 0) {
  if (!soundOn) return;
  try {
    const c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}
function noise(d, vol = .03, freq = 5000) {
  if (!soundOn) return;
  try {
    const c = ac(), b = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const src = c.createBufferSource(), g = c.createGain(), hp = c.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = freq; g.gain.value = vol;
    src.buffer = b; src.connect(hp); hp.connect(g); g.connect(c.destination); src.start();
  } catch (e) {}
}
const beep = (f, d) => tone(f, d);
const SFX = {
  seat: () => tone(523, .08, 'triangle', .07),
  order: () => { tone(660, .08, 'sine', .06); tone(880, .1, 'sine', .05, 0, .08); },
  bell: () => { tone(1760, .4, 'sine', .06); tone(1760, .4, 'sine', .05, 0, .16); },
  cash: () => { tone(1568, .08, 'square', .03); tone(2093, .3, 'square', .03, 0, .08); noise(.07, .05, 3000); },
  angry: () => tone(200, .35, 'sawtooth', .04, 110),
  combo: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .12, 'triangle', .05, 0, i * .07))
};
/* background music: kick, tabla-ish tap, shaker and a pentatonic tune */
const MEL = [0, -1, 2, -1, 3, 2, -1, 1, 0, -1, 4, -1, 3, -1, 2, -1];
const SC = [293.66, 329.63, 369.99, 440, 493.88];
let step = 0;
function musicTick() {
  if (!soundOn || !S || !S.run || S.pause) return;
  const st = step % 16, phrase = Math.floor(step / 16) % 4; step++;
  if (st % 8 === 0 || st === 11) tone(150, .18, 'sine', .13, 45);
  if (st % 4 === 2) tone(330, .09, 'triangle', .05, 170);
  if (st % 2 === 1) noise(.035, .018);
  const m = MEL[st];
  if (m >= 0 && phrase !== 3) tone(SC[m] * (phrase === 2 ? 1.1225 : 1), .2, 'triangle', .028);
}
setInterval(musicTick, 134);
function drawSnd() {
  $('#sndBtn').innerHTML = `<svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" fill="none" stroke="#FFF4DF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6h3l4-3v10l-4-3H2z" fill="#FFF4DF"/>${soundOn ? '<path d="M12 5q2 3 0 6M14.5 3q3.5 5 0 10"/>' : '<path d="M12 5l5 6M17 5l-5 6"/>'}</svg>`;
}
$('#sndBtn').addEventListener('click', () => {
  soundOn = !soundOn; drawSnd();
  try { localStorage.setItem('mamakSound', soundOn ? 'on' : 'off'); } catch (e) {}
});
drawSnd();
const target = d => d === 1 ? 15 : 15 + (d - 1) * 10;
const dayGot = () => S.earn + S.tips + S.bonus;
function saveGame() { try { localStorage.setItem('mamakSave', JSON.stringify({ money: S.money, day: S.day + 1, walk: S.walk, cook: S.cook, calm: S.calm, hand: S.hand, deco: S.deco, store: S.store, helper: S.helper })); } catch (e) {} }
function loadSave() { try { return JSON.parse(localStorage.getItem('mamakSave')); } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem('mamakSave'); } catch (e) {} }
function getBest() { try { return +localStorage.getItem('mamakBest') || 0; } catch (e) { return 0; } }
function setBest(v) { try { if (v > getBest()) localStorage.setItem('mamakBest', v); } catch (e) {} }

/* ---------- setup ---------- */
function reset(full) {
  if (full) S = { money: 0, day: 1, walk: 0, cook: 0, calm: 0, hand: 0, deco: 0, store: 0, helper: 0 };
  Object.assign(S, { rushShown: false, lives: 3, time: DAY, earn: 0, tips: 0, bonus: 0, vips: 0, combo: 0, lastDish: null, served: 0, angry: 0, run: false, pause: false });
  T = [];
  for (let f = 0; f < (S.store >= 2 ? 2 : 1); f++) {
    const cols = floorCols(f);
    for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++)
      T.push({ id: f * 10 + r * cols + c + 1, f, c, r, x: X0 + c * COLW, y: ROWY[r], st: 'empty', merged: false, hidden: false, g: null, t: 0, pat: 100, cash: 0, tip: 0 });
  }
  door = []; kit = []; hands = []; queue = [];
  W = { el: waiterEl, x: X0 + 126, y: LANE, f: 0, busy: false, cur: null, follow: null };
  H = { el: helperEl, x: PT.helper[0], y: PT.helper[1], f: 0, busy: false, follow: null, g: null };
  helperEl.style.transform = ''; placeA(H, 0);
  V = 0; $('#floor').scrollLeft = 0;
  sel = null; mergeMode = false; spawnT = 1;
  S.event = !full && S.day >= 4 && Math.random() < .35 ? pick(['puasa', 'bola']) : null;
  S.goalT = 20 + Math.random() * 10;
  waiterEl.style.transform = '';
  placeWaiter(0);
  render();
}
function placeA(A, dur) {
  A.el.style.transition = `left ${dur}s linear, top ${dur}s linear`;
  A.el.style.left = A.x + 'px'; A.el.style.top = A.y + 'px';
}
const placeWaiter = dur => placeA(W, dur);
function newGroup(maxSize = 4) {
  const r = Math.random();
  let size = S.event === 'bola' ? (r < .2 ? 2 : r < .6 ? 3 : 4) : r < .38 ? 1 : r < .72 ? 2 : r < .88 ? 3 : 4;
  size = Math.min(size, maxSize);
  if (S.day === 1) size = Math.min(size, 2);
  if (S.day === 2 && size > 2 && Math.random() < .5) size = 2;
  const vip = S.day >= 3 && Math.random() < 0.12;
  if (vip) size = Math.random() < .35 ? 2 : 1;
  const people = Array.from({ length: size }, look);
  if (vip) {
    people[0] = { h: 'songkok', hc: '#D4A017', skin: pick(SKIN), shirt: pick(['#0B7A4E', '#6B1F2A', '#24406B']) };
    if (size === 2) people[1] = { h: 'tudung', hc: '#D4A017', skin: pick(SKIN), shirt: '#6B1F2A' };
  }
  const order = people.map(() => pick(unlocked()));
  const total = Math.round(order.reduce((a, m) => a + m.p, 0) * (vip ? 2 : 1) * (S.event === 'puasa' ? 1.3 : 1) * 2) / 2;
  return { uid: ++uid, size, people, order, total, vip, pat: 100, res: 0, born: performance.now() };
}
function clearT(t) { t.st = 'empty'; t.g = null; t.wg = null; t.cash = 0; t.tip = 0; }

/* ---------- game loop (10 times a second) ---------- */
function tick() {
  if (!S.run || S.pause) return;
  const dt = 0.1;
  if (S.tut && S.tutEnd) {
    S.tutEnd -= dt;
    if (S.tutEnd <= 0) { S.tut = false; S.tutEnd = 0; markTut(); toast(`Day 1 starts now · Target ${rm(target(1))}`, 2500); }
  }
  const pk = S.tut ? 0 : calmK() * easeK();
  if (!S.tut) S.time = Math.max(0, S.time - dt);

  if (S.tut) {
    if (!S.tutSpawned) { S.tutSpawned = true; door.push(newGroup(2)); }
  } else if (S.time > 0 && !(S.event === 'puasa' && S.time > 80)) {
    spawnT -= dt;
    const busy = isRush() || S.event === 'puasa';
    if (busy && !S.rushShown) {
      S.rushShown = true; spawnT = 0;
      if (S.event === 'puasa') { toast('Azan maghrib! Jom buka puasa 🌙', 2500); SFX.bell(); }
      else { toast('RUSH HOUR! Lunch crowd datang 🔥'); SFX.order(); }
    }
    if (spawnT <= 0) {
      if (door.length < (busy || T.length >= 10 ? 3 : 2)) {
        const g = newGroup(); door.push(g);
        if (g.size > 2 && !S.mergeTip) { S.mergeTip = true; toast(`${g.size} orang datang! Tap Gabung, then an empty table`, 3500); }
      }
      const k = Math.sqrt(4 / T.length);
      spawnT = (busy ? (S.event === 'puasa' ? 2 : 2.5) + Math.random() * 1.5 : (S.day === 1 ? 11 : S.day === 2 ? 9.5 : Math.max(4, 9 - S.day * 0.4)) + Math.random() * 3) * k;
    }
  }
  if (S.event === 'bola' && !S.tut) {
    S.goalT -= dt;
    if (S.goalT <= 0) {
      S.goalT = 22 + Math.random() * 12;
      toast('GOLLL! ⚽ Semua happy!', 2000); SFX.combo();
      door.forEach(g => g.pat = Math.min(100, g.pat + 35));
      T.forEach(t => { if (t.st === 'order' || t.st === 'cook') t.pat = Math.min(100, t.pat + 35); });
    }
  }
  if (S.helper && !S.tut) helperTick();
  door.forEach(g => g.pat -= dt * 100 / 28 * (g.vip ? 1.6 : 1) * pk * (g.hold ? 0.5 : 1));
  for (let i = door.length - 1; i >= 0; i--) {
    if (door[i].pat <= 0) {
      const g = door.splice(i, 1)[0];
      if (sel === g) sel = null;
      if (g.res) { clearT(byId(g.res)); queue = queue.filter(q => q.g !== g); }
      angry('Customer balik!'); if (!S.run) return;
    }
  }

  for (const t of T) {
    const vf = (t.g && t.g.vip ? 1.6 : 1) * pk;
    if (t.st === 'read') { t.t -= dt; if (t.t <= 0) { t.st = 'order'; t.pat = 100; SFX.order(); } }
    else if (t.st === 'order') t.pat -= dt * 100 / 22 * vf;
    else if (t.st === 'cook') t.pat -= dt * 100 / 40 * vf;
    else if (t.st === 'eat') {
      t.t -= dt;
      if (t.t <= 0) {
        t.st = 'paid';
        t.tip = Math.round(t.g.total * (t.g.vip ? 0.6 : 0.4) * (S.event === 'bola' ? 1.5 : 1) * t.tipPat / 100 * 2) / 2;
        t.cash = t.g.total + t.tip;
        S.served += t.g.size; if (t.g.vip) S.vips++;
      }
    }
    if ((t.st === 'order' || t.st === 'cook') && t.pat <= 0) {
      kit = kit.filter(k => k.tid !== t.id);
      hands = hands.filter(k => k.tid !== t.id);
      clearT(t);
      angry(`Meja ${t.id} marah!`);
      if (!S.run) return;
    }
  }

  kit.forEach(k => { if (!k.done) { k.left -= dt * cookMult(); if (k.left <= 0) { k.done = true; SFX.bell(); } } });

  if (S.time <= 0 && !door.length && !W.follow && !H.busy && T.every(t => t.st === 'empty') && !W.busy && !queue.length) endDay();
  render();
}
function angry(msg) {
  S.lives--; S.angry++; toast(msg + ' 😤'); SFX.angry(); S.combo = 0; S.lastDish = null;
  if (S.lives <= 0) gameOver();
}

/* ---------- player input ---------- */
/* tap vs swipe: only a short, still press counts as a tap */
const fl = $('#floor');
let down = null;
fl.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, el: e.target, sl: fl.scrollLeft, mouse: e.pointerType === 'mouse', moved: false }; });
fl.addEventListener('pointermove', e => {
  if (!down) return;
  const dx = e.clientX - down.x;
  if (Math.abs(dx) > 8 || Math.abs(e.clientY - down.y) > 8) down.moved = true;
  if (down.mouse && e.buttons) fl.scrollLeft = down.sl - dx / gameScale;
});
fl.addEventListener('pointercancel', () => { down = null; });
fl.addEventListener('pointerup', () => { const d = down; down = null; if (d && !d.moved) handleTap(d.el); });
fl.addEventListener('scroll', drawScrollBtns);
function handleTap(el) {
  if (!S.run || S.pause) return;
  const nb = el.closest('.num');
  if (nb) return cancelJob(+nb.dataset.j);
  const k = el.closest('[data-k]');
  if (k && k.dataset.k === 'bell') return pickup();
  if (k && k.dataset.k === 'stairs') return switchView();
  const g = el.closest('[data-g]');
  if (g) {
    const grp = door[+g.dataset.g];
    if (!grp) return;
    if (grp.res) return toast('Dah panggil, tunggu jap');
    sel = sel === grp ? null : grp; mergeMode = false; render(); return;
  }
  const te = el.closest('[data-t]');
  if (te) tapTable(byId(+te.dataset.t));
}
function pickup() {
  if (!S.run || S.pause) return;
  if (!kit.some(k => k.done)) return toast('Belum ada yang siap');
  if (hands.length >= handCap()) return toast('Tangan penuh!');
  enqueue({ a: 'pickup' });
}
function switchView() {
  if (S.store < 2) return;
  V = 1 - V; fl.scrollLeft = 0; render();
  toast(V ? 'Tingkat atas' : 'Tingkat bawah');
}
function tapTable(t) {
  if (mergeMode) return doMerge(t);
  if (sel) {
    const g = sel, cap = t.merged ? 4 : 2;
    if (t.st !== 'empty') return toast('Meja ni ada orang');
    if (g.size > cap) return toast(`${g.size} orang: Gabung meja dulu`);
    sel = null; g.res = t.id; t.st = 'wait'; t.wg = g;
    enqueue({ a: 'fetch', g }); enqueue({ a: 'seat', t, g });
    return render();
  }
  if (t.st === 'order') enqueue({ a: 'take', t });
  else if (t.st === 'cook') {
    if (hands.some(h => h.tid === t.id)) enqueue({ a: 'serve', t });
    else toast(kit.some(k => k.tid === t.id && k.done) ? 'Dah siap! Tap Siap! dulu' : 'Tengah masak…');
  }
  else if (t.st === 'paid') enqueue({ a: 'collect', t });
  else if (t.st === 'empty' && door.length) toast('Tap customer kat pintu dulu');
}
function doMerge(t) {
  const p = t.r === 0 ? t : partner(t), s = partner(p);
  mergeMode = false;
  if (p.st !== 'empty' || s.st !== 'empty') { toast('Dua-dua meja kena kosong'); return render(); }
  if (p.merged) { p.merged = false; s.hidden = false; toast('Meja diasingkan'); }
  else { p.merged = true; s.hidden = true; toast(`Meja ${p.id} + ${s.id} digabung!`); }
  render();
}
$('#bellHud').addEventListener('click', pickup);
$('#floorBtn').addEventListener('click', switchView);
$('#scrL').addEventListener('click', () => fl.scrollBy({ left: -320, behavior: 'smooth' }));
$('#scrR').addEventListener('click', () => fl.scrollBy({ left: 320, behavior: 'smooth' }));
$('#mergeBtn').addEventListener('click', () => {
  if (!S.run || S.pause) return;
  mergeMode = !mergeMode; sel = null;
  if (mergeMode) toast('Tap meja kosong untuk gabung / asingkan');
  render();
});
$('#pauseBtn').addEventListener('click', () => { if (!S.run) return; S.pause = true; $('#ovPause').classList.add('on'); });
$('#resumeBtn').addEventListener('click', () => { S.pause = false; $('#ovPause').classList.remove('on'); });

/* ---------- waiter: walk, then do the job ---------- */
function enqueue(a) {
  if (a.a !== 'fetch' && a.a !== 'seat' && [W.cur, ...queue].some(q => q && q.a === a.a && q.t === a.t)) return toast('Dah ada dalam list');
  queue.push(a); next();
}
function cancelJob(j) {
  if (j === 0 && W.cur) return toast('Tengah buat yang ni');
  const qi = W.cur ? j - 1 : j, a = queue[qi];
  if (!a) return;
  if (a.g) {
    if (W.follow === a.g || (W.cur && W.cur.g === a.g)) return toast('Dah on the way, tak boleh cancel');
    queue = queue.filter(q => q.g !== a.g);
    if (a.g.res) { clearT(byId(a.g.res)); a.g.res = 0; }
  } else queue.splice(qi, 1);
  toast('Job cancelled'); render();
}
function route(ax, bx, by) { return ax === bx ? [[bx, by]] : [[ax, LANE], [bx, LANE], [bx, by]]; }
/* any worker (A = waiter or helper) walks a path of points; {sw: f} = take the stairs to floor f */
function walkA(A, pts, done, spd) {
  if (!pts.length) { A.el.classList.remove('walking'); return setTimeout(done, 120); }
  A.el.classList.add('walking');
  const p = pts.shift();
  if (p.sw !== undefined) { A.f = p.sw; render(); return setTimeout(() => walkA(A, pts, done, spd), 350); }
  const [x, y] = p, dur = Math.hypot(x - A.x, y - A.y) / spd;
  if (x !== A.x) A.el.style.transform = x < A.x ? 'scaleX(-1)' : '';
  A.x = x; A.y = y; placeA(A, dur);
  setTimeout(() => walkA(A, pts, done, spd), dur * 1000);
}
const walk = (pts, done) => walkA(W, pts, done, speed());
function pointFor(a) {
  if (a.a === 'pickup') return [...PT.kitchen, 0];
  if (a.a === 'fetch') { const i = door.indexOf(a.g); return i < 0 ? [W.x, W.y, W.f] : [...PT.door(i), 0]; }
  const t = a.t, h = t.merged ? 132 : 66;
  return [t.x + 126, t.y + h / 2 - 40, t.f];
}
function pathA(A, x, y, f) {
  if (f === A.f) return route(A.x, x, y);
  const [sx, sy] = PT.stairs;
  return [...route(A.x, sx, sy), { sw: f }, ...route(sx, x, y)];
}
const pathTo = (x, y, f) => pathA(W, x, y, f);

/* Kak Mira the host: seats the oldest waiting group at a free table that fits */
function freeTableFor(g) {
  const free = T.filter(t => t.st === 'empty' && !t.hidden);
  if (g.size <= 2) return free.find(t => !t.merged) || free.find(t => t.merged);
  return free.find(t => t.merged);
}
function helperTick() {
  door.forEach(g => g.hold = false);
  if (H.busy) return;
  for (const g of door) {
    if (g.res || g === sel) continue;
    const t = freeTableFor(g);
    if (!t) { if (g.size > 2) g.hold = true; continue; }
    g.res = t.id; g.helper = true; t.st = 'wait'; t.wg = g;
    H.busy = true; H.g = g;
    const spd = speed() * 0.9, i = door.indexOf(g), [dx, dy] = PT.door(i);
    walkA(H, pathA(H, dx, dy, 0), () => {
      if (!door.includes(g)) return helperHome();
      door.splice(door.indexOf(g), 1); H.follow = g; render();
      const h = t.merged ? 132 : 66;
      walkA(H, pathA(H, t.x + 126, t.y + h / 2 - 40, t.f), () => {
        H.follow = null;
        if (t.wg === g) { t.wg = null; t.g = g; t.st = 'read'; t.t = 2.5 + Math.random() * 2; t.pat = 100; SFX.seat(); }
        helperHome();
      }, spd);
    }, spd);
    return;
  }
}
function helperHome() {
  H.g = null; render();
  walkA(H, pathA(H, PT.helper[0], PT.helper[1], 0), () => { H.busy = false; render(); }, speed() * 0.9);
}
function next() {
  if (W.busy || !queue.length) return;
  const a = queue.shift(), [x, y, f] = pointFor(a);
  W.busy = true; W.cur = a; render();
  walk(pathTo(x, y, f), () => { act(a); W.busy = false; W.cur = null; render(); next(); });
}
function act(a) {
  const t = a.t;
  if (a.a === 'fetch') {
    const i = door.indexOf(a.g);
    if (i >= 0) { door.splice(i, 1); W.follow = a.g; }
  }
  if (a.a === 'seat' && W.follow === a.g) {
    W.follow = null; t.wg = null;
    t.g = a.g; t.st = 'read'; t.t = 2.5 + Math.random() * 2; t.pat = 100;
  }
  if (a.a === 'take' && t.st === 'order') {
    t.st = 'cook'; t.pat = 100;
    const tm = Math.max(...t.g.order.map(m => m.t)) + (t.g.size - 1);
    kit.push({ tid: t.id, order: t.g.order, label: summary(t.g.order), left: tm, total: tm, done: false });
  }
  if (a.a === 'pickup') {
    for (const k of kit.filter(k => k.done)) if (hands.length < handCap()) { hands.push(k); kit.splice(kit.indexOf(k), 1); }
  }
  if (a.a === 'serve') {
    const i = hands.findIndex(h => h.tid === t.id);
    if (i >= 0 && t.st === 'cook') {
      hands.splice(i, 1); t.st = 'eat'; t.eatT = (S.event === 'bola' ? 9 : 6) * (1 - 0.25 * S.deco); t.t = t.eatT; t.tipPat = t.pat;
      const dishes = t.g.order.map(m => m.n);
      if (S.lastDish && dishes.includes(S.lastDish)) S.combo++;
      else { S.combo = 1; S.lastDish = dishes[0]; }
      if (S.combo >= 2) {
        const bonus = S.combo - 1;
        S.money += bonus; S.bonus += bonus; SFX.combo();
        toast(`Combo ${S.lastDish} x${S.combo}! +${rm(bonus)}`);
      } else SFX.seat();
    }
  }
  if (a.a === 'collect' && t.st === 'paid') {
    S.money += t.cash; S.earn += t.g.total; S.tips += t.tip;
    if (S.tut && !S.tutEnd) S.tutEnd = 4;
    toast(`+${rm(t.cash)}${t.tip ? ' (tip ' + rm(t.tip) + ')' : ''}`); SFX.cash();
    clearT(t);
  }
}

/* ---------- drawing the screen ---------- */
let JOBS = {}, TUT = '';
function tutStep() {
  if (S.tutEnd) return ['Bagus! 🎉 That is the whole loop. Groups of 3–4 need Gabung meja. Now hit the target!', ''];
  const sat = T.find(t => t.g || t.wg);
  if (hands.length) return ['Food in hand. Tap the table to serve it', 't' + hands[0].tid];
  if (kit.some(k => k.done)) return ['Ding! 🔔 Food siap. Tap the Siap! button to pick it up', 'bell'];
  if (kit.length) return ['The dapur is cooking… wait for the bell', ''];
  if (sat) {
    if (sat.st === 'wait') return ['Walking them to the table… you can tap more jobs, they queue up with numbers', ''];
    if (sat.st === 'read') return ['They are reading the menu. Wait for a hand up', ''];
    if (sat.st === 'order') return ['Hand up! Tap the table to take the order', 't' + sat.id];
    if (sat.st === 'eat') return ['Makan… sedap! Wait until they finish', ''];
    if (sat.st === 'paid') return ['They paid! Tap the table to collect the duit', 't' + sat.id];
  }
  if (sel) return ['Now tap an empty table to walk them there', ''];
  if (door.length) return ['Customer datang! Tap them at the Pintu', 'g' + door[0].uid];
  return ['Get ready…', ''];
}
function numTag(k) { return JOBS[k] ? `<span class="nums">${JOBS[k].map(n => `<b class="num ${n === 1 && W.cur ? 'cur' : ''}" data-j="${n - 1}">${n}</b>`).join('')}</span>` : ''; }
function render() {
  JOBS = {};
  [W.cur, ...queue].filter(Boolean).forEach((a, i) => {
    const k = a.a === 'pickup' ? 'bell' : a.a === 'fetch' ? 'g' + a.g.uid : 't' + a.t.id;
    (JOBS[k] = JOBS[k] || []).push(i + 1);
  });
  $('#money').textContent = rm(S.money);
  let tipTxt = ''; [tipTxt, TUT] = S.tut ? tutStep() : ['', ''];
  $('#tip').classList.toggle('on', !!S.tut); $('#tipTxt').textContent = tipTxt;
  $('#bell').classList.toggle('tut', TUT === 'bell');
  $('#bellHud').classList.toggle('tut', TUT === 'bell');
  const wd = $('#world');
  wd.className = (V ? 'up ' : '') + (S.event ? 'ev-' + S.event : '');
  wd.style.width = worldW(V) + 'px';
  $('#door').style.display = $('#kitchen').style.display = V ? 'none' : '';
  $('#stairs').style.display = S.store >= 2 ? 'flex' : 'none';
  $('#stairsTxt').textContent = V ? 'Turun bawah' : 'Naik atas';
  waiterEl.style.display = W.f === V ? '' : 'none';
  helperEl.style.display = S.helper && H.f === V ? 'block' : 'none';
  $('#hfollow').innerHTML = H.follow ? H.follow.people.map(L => person(L, { stand: true })).join('') : '';
  const fb = $('#floorBtn');
  fb.style.display = S.store >= 2 ? 'block' : 'none';
  $('#floorTxt').textContent = (V ? 'Turun bawah' : 'Naik atas') + (W.f !== V ? ' · kau sana' : '');
  fb.classList.toggle('alert', T.some(t => t.f !== V && (t.st === 'order' || t.st === 'paid')) || (V === 1 && (door.length > 0 || kit.some(k => k.done))));
  drawScrollBtns();
  $('#game').dataset.ev = S.event || '';
  $('#clock').classList.toggle('ev', !!S.event && !isRush());
  const tg = target(S.day), got = dayGot();
  $('#targetTxt').textContent = `Target ${rm(got)} / ${rm(tg)}`;
  $('#targetBar').style.width = Math.min(100, got / tg * 100) + '%';
  $('#target').classList.toggle('ok', got >= tg);
  const cb = $('#combo'), ctxt = S.combo >= 2 ? `Combo ${S.lastDish} x${S.combo}` : '';
  if (cb.textContent !== ctxt) { cb.textContent = ctxt; cb.classList.remove('on'); if (ctxt) { void cb.offsetWidth; cb.classList.add('on'); } }
  const s = Math.ceil(S.time);
  $('#clock').classList.toggle('rush', isRush());
  $('#clock').textContent = `${S.event === 'puasa' && S.time > 80 ? 'Tunggu maghrib' : isRush() ? 'RUSH HOUR' : S.event ? EVENTS[S.event].name : 'Day ' + S.day} · ${S.time > 0 ? String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : 'Last order'}`;
  $('#lives').innerHTML = [0, 1, 2].map(i => `<svg width="20" height="18" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" ${i < S.lives ? 'fill="#FF5A47"' : 'fill="none" stroke="#7FD9AE" stroke-width="2"'}/></svg>`).join('');

  $('#door').innerHTML = '<div class="tag">PINTU</div>' + door.map((g, i) => `
    <div class="grp ${sel === g ? 'on' : ''} ${g.res ? 'res' : ''} ${g.hold ? 'hold' : ''} ${g.vip ? 'vip' : ''} ${performance.now() - g.born < 900 ? 'in' : ''} ${TUT === 'g' + g.uid ? 'tut' : ''}" style="animation-delay:-${(performance.now() - g.born) / 1000}s" data-g="${i}">${numTag('g' + g.uid)}
      <div class="ppl">${g.people.map(L => person(L, { stand: true, mad: g.pat < 30 })).join('')}</div>
      <div class="bar"><i style="width:${g.pat}%;background:${pcol(g.pat)}"></i></div>
      <div class="gl">${g.res ? 'Ke T' + g.res + '…' : g.hold ? 'Tunggu meja gabung' : g.vip ? '★ VIP · 2× duit' : g.size + ' orang'}</div>
    </div>`).join('') +
    `<div id="doorHint">${sel ? 'Now tap an empty table' : door.length ? 'Tap a group to seat them' : S.event === 'puasa' && S.time > 80 ? 'Tunggu azan maghrib…' : S.time > 0 ? 'Tunggu customer…' : 'Kedai nak tutup'}</div>`;

  $('#tables').innerHTML = T.filter(t => t.f === V).map(t => {
    const { x, y } = t;
    if (t.hidden) return `<div class="ghost" style="left:${x}px;top:${y}px">T${t.id} spot<br>(gabung)</div>`;
    const h = t.merged ? 132 : 66;
    const hl = (sel || mergeMode) && t.st === 'empty' ? 'hl' : '';
    const seats = t.merged ? [[-40, 6], [84, 6], [-40, 72], [84, 72]] : [[-40, 4], [84, 4]];
    const ppl = t.g ? t.g.people.map((L, i) => {
      const [sx, sy] = seats[i];
      return `<div class="p" style="left:${sx}px;top:${sy}px">${person(L, { hand: i === 0 && t.st === 'order', mad: (t.st === 'order' || t.st === 'cook') && t.pat < 30 })}</div>`;
    }).join('') : '';
    let mid = '', bub = '', bar = '';
    if (t.st === 'empty') bub = hl ? `<div class="bub y">${t.merged ? '4 seats' : '2 seats'}</div>` : '';
    if (t.st === 'wait') bub = `<div class="bub">Tunggu ${t.wg.size} orang…</div>`;
    if (t.st === 'read') bub = `<div class="bub">Tengok menu…</div>`;
    if (t.st === 'order') bub = `<div class="bub y">${t.g.vip ? '★ ' : ''}Nak order!</div>`;
    if (t.st === 'cook') bub = `<div class="bub">${summary(t.g.order)}</div>`;
    if (t.st === 'eat') { bub = `<div class="bub">Makan… sedap!</div>`; mid = t.g.order.map(m => food(m)).join(''); }
    if (t.st === 'paid') { bub = `<div class="bub g">Ambil duit!</div>`; mid = `<div class="coin"></div><div class="coin"></div><div class="cash">${rm(t.cash)}</div>`; }
    if (t.st === 'order' || t.st === 'cook') bar = `<div class="bar"><i style="width:${Math.max(0, t.pat)}%;background:${pcol(t.pat)}"></i></div>`;
    if (t.st === 'eat') bar = `<div class="bar"><i style="width:${(1 - t.t / t.eatT) * 100}%;background:#0B7A4E"></i></div>`;
    return `<div class="tb d${S.deco} ${hl} ${TUT === 't' + t.id ? 'tut' : ''}" data-t="${t.id}" style="left:${x}px;top:${y}px;height:${h}px">
      ${t.merged ? '<div class="seam"></div>' : ''}<div class="mid">${mid}</div>
      <span class="no">T${t.id}${t.merged ? '+' + partner(t).id : ''}</span>${ppl}${bub}${bar}${t.g && t.g.vip ? '<span class="vipb">VIP</span>' : ''}${numTag('t' + t.id)}</div>`;
  }).join('');

  $('#cooking').innerHTML = kit.slice(0, 3).map(k => `<div class="tk ${k.done ? 'done' : ''}"><span>T${k.tid}</span>${k.done ? 'SIAP' : `<div class="pb"><i style="width:${(1 - k.left / k.total) * 100}%"></i></div>`}</div>`).join('') +
    (kit.length > 3 ? `<div class="tk">+${kit.length - 3} lagi</div>` : '') + (kit.length ? '' : '<div class="tk">Dapur free</div>');
  const ready = kit.filter(k => k.done).length;
  $('#bell').classList.toggle('on', ready > 0);
  $('#bellHud').classList.toggle('on', ready > 0);
  $('#bellTxt').textContent = ready ? `Siap! ${ready}` : 'Siap!';
  $('#bellHudTxt').textContent = ready ? `${ready} order siap` : 'Belum ada';
  $('#hands').innerHTML = Array.from({ length: handCap() }, (_, i) => hands[i] ? `<div class="f" title="${hands[i].label}"><span class="fi">${hands[i].order.slice(0, 3).map(m => food(m, 15)).join('')}</span>T${hands[i].tid}</div>` : '<div>Kosong</div>').join('');
  $('#tray').innerHTML = hands.map(() => '<i></i>').join('');
  $('#follow').innerHTML = W.follow ? W.follow.people.map(L => person(L, { stand: true })).join('') : '';
  for (const id of ['#bell', '#bellHud']) { const bn = $(id + ' .nums'); if (bn) bn.remove(); $(id).insertAdjacentHTML('beforeend', numTag('bell')); }
  $('#mergeBtn').classList.toggle('on', mergeMode);
  $('#mergeTxt').textContent = mergeMode ? 'Pilih meja…' : 'Gabung';
}
function drawScrollBtns() {
  const max = fl.scrollWidth - fl.clientWidth;
  $('#scrL').classList.toggle('on', fl.scrollLeft > 4);
  $('#scrR').classList.toggle('on', fl.scrollLeft < max - 4);
}

/* ---------- end of day, shop, game over ---------- */
function endDay() {
  S.run = false; setBest(S.money);
  if (dayGot() < target(S.day)) return gameOver(`Day ${S.day}: you made ${rm(dayGot())}, but the target was ${rm(target(S.day))}.`);
  saveGame();
  showShop();
  $('#ovDay').classList.add('on');
}
function showShop() {
  const ups = Object.entries(UPG).map(([k, u]) => {
    const lv = S[k], cost = u.base + lv * u.step, max = lv >= u.max;
    return `<div class="up"><div style="flex:1"><div style="font-weight:800;font-size:14px">${u.name}</div>
      <div style="font-size:11px;color:#6B5A45">${typeof u.desc === 'function' ? u.desc(lv) : u.desc}</div>
      <div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'f' : ''}"></i>`).join('')}</div></div>
      <button class="buy" data-up="${k}" ${max || S.money < cost ? 'disabled' : ''}>${max ? 'MAX' : rm(cost).replace('.00', '')}</button></div>`;
  }).join('');
  const menu = MENU.map(m => m.d <= S.day ? `<div><span>${food(m, 16)} ${m.n}</span><span style="color:#22B55F">✓</span></div>`
    : m.d === S.day + 1 ? `<div class="nw"><span>${m.n}</span><span style="font-size:10px;color:#B23A22">ESOK!</span></div>`
    : `<div class="lk"><span>${m.n}</span><span style="font-size:10px">Day ${m.d}</span></div>`).join('');
  $('#ovDay').innerHTML = `
    <div style="width:300px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:center"><h2 class="bal" style="margin:0;font-size:28px;line-height:1;white-space:nowrap">Tutup kedai!</h2>
      <span style="background:#FFC93C;color:#0B7A4E;border-radius:999px;padding:3px 10px;font-weight:800;font-size:12px;white-space:nowrap">Target ✓ ${rm(target(S.day))}</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">
        <div class="stat"><div>Food</div><div>${rm(S.earn)}</div></div><div class="stat"><div>Tips</div><div>${rm(S.tips)}</div></div><div class="stat"><div>Combo</div><div>${rm(S.bonus)}</div></div>
        <div class="stat"><div>VIP</div><div>${S.vips}</div></div>
        <div class="stat"><div>Served</div><div>${S.served}</div></div><div class="stat"><div>Marah</div><div>${S.angry}</div></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #3FB47E;padding-top:8px"><span style="font-size:13px;color:#E3FFF1">Wallet · saved ✓<br><span style="font-size:11px">Day ${S.day + 1} target: ${rm(target(S.day + 1))}</span></span><span class="bal" style="font-size:26px;color:#FFC93C">${rm(S.money)}</span></div>
      <button class="big bal" id="nextDay" style="margin-top:auto">Buka kedai · Day ${S.day + 1}</button>
    </div>
    <div class="card" style="flex:1;display:flex;flex-direction:column;gap:8px;overflow:auto">
      <div class="bal" style="font-size:20px;color:#0B7A4E;line-height:1">Upgrade</div>${ups}
      <div class="bal" style="font-size:20px;color:#0B7A4E;line-height:1;margin-top:4px">Menu</div><div class="menu">${menu}</div>
    </div>`;
  $('#nextDay').onclick = () => { S.day++; reset(false); $('#ovDay').classList.remove('on'); S.run = true; dayToast(); };
  document.querySelectorAll('[data-up]').forEach(b => b.onclick = () => {
    const k = b.dataset.up, cost = UPG[k].base + S[k] * UPG[k].step;
    if (S.money >= cost && S[k] < UPG[k].max) { S.money -= cost; S[k]++; beep(880, .1); saveGame(); showShop(); }
  });
}
function gameOver(why) {
  S.run = false; setBest(S.money); clearSave(); $('#contBtn').style.display = 'none';
  $('#overTxt').textContent = (why || `Too many angry customers on Day ${S.day}.`) + ` Wallet: ${rm(S.money)}.`;
  $('#ovOver').classList.add('on');
}
function start(cont) {
  const sv = cont === true ? loadSave() : null;
  reset(true);
  if (sv) { Object.assign(S, sv); reset(false); } else clearSave();
  S.tut = !sv && !tutSeen(); S.tutSpawned = false; S.tutEnd = 0;
  S.run = true;
  if (S.tut) toast('Tutorial: follow the tips 👇', 2500); else dayToast();
  ['#ovStart', '#ovOver', '#ovDay'].forEach(s => $(s).classList.remove('on'));
  beep(440, .01);
  try { const d = document.documentElement; (d.requestFullscreen ? d.requestFullscreen() : Promise.resolve()).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); } catch (e) {}
}
$('#startBtn').addEventListener('click', () => start(false));
$('#againBtn').addEventListener('click', () => start(false));
$('#skipTut').addEventListener('click', () => { S.tut = false; S.tutEnd = 0; markTut(); render(); dayToast(); });
$('#contBtn').addEventListener('click', () => start(true));
const sv = loadSave();
if (sv) { $('#contBtn').style.display = ''; $('#contBtn').textContent = `Sambung Day ${sv.day}`; $('#startBtn').textContent = 'Main baru'; }

/* ---------- fit the 844x390 stage to any screen ---------- */
let gameScale = 1;
function fit() {
  const sc = gameScale = Math.min(innerWidth / 844, innerHeight / 390);
  $('#game').style.transform = `translate(-50%,-50%) scale(${sc})`;
}
addEventListener('resize', fit); fit();

const best = getBest();
if (best) $('#best').textContent = 'Best: ' + rm(best);
reset(true);
setInterval(tick, 100);

/* PWA: register the service worker so the game can be installed and played offline */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}

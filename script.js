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
/* every 'Meja tambah' level adds one column (2 tables): ground grows 2 → 5 columns, then upstairs 1 → 5 */
const floorCols = f => f === 0 ? Math.min(2 + S.store, 5) : Math.max(0, S.store - 3);
const upstairs = () => S.store >= 4;
const worldW = f => floorCols(f) * COLW + 314;
const UPG = {
  walk: { name: () => tr('uWalk'), desc: () => tr('uWalkD'), base: 40, step: 30, max: 5 },
  cook: { name: () => tr('uCook'), desc: () => tr('uCookD'), base: 50, step: 30, max: 5 },
  calm: { name: () => tr('uCalm'), desc: () => tr('uCalmD'), base: 45, step: 35, max: 3 },
  hand: { name: () => tr('uHand'), desc: lv => tr('uHandD', lv), base: 120, step: 60, max: 4 },
  helper: { name: () => tr('uHelper'), desc: lv => tr('uHelperD', lv), base: 150, step: 0, max: 1 },
  deco: { name: () => tr('uDeco'), desc: lv => tr('uDecoD', lv), base: 80, step: 100, max: 2 },
  store: { name: () => tr('uStore'), desc: lv => tr('uStoreD', lv), base: 60, step: 30, max: 8,
    lock: () => S.store === 3 && !S.floor ? tr('full') : null },
  floor: { name: () => tr('uFloor'), desc: lv => tr('uFloorD', lv, S.store), base: 200, step: 0, max: 1,
    lock: () => S.store < 3 ? tr('locked') : null, onBuy: () => { S.store = Math.max(S.store, 4); } }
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
  puasa: { name: () => tr('evPuasaName'), msg: () => tr('evPuasa') },
  bola: { name: () => tr('evBolaName'), msg: () => tr('evBola') }
};
const tutSeen = () => { try { return localStorage.getItem('mamakTut') === '1'; } catch (e) { return false; } };
const markTut = () => { try { localStorage.setItem('mamakTut', '1'); } catch (e) {} };
const SKIN = ['#FBE0C8', '#F1C9A5', '#E8BE98', '#E0AC7E', '#D9A066', '#C68B59', '#A86E45', '#8D5A3B', '#6B4228'];
const SHIRT = ['#3B6EA8', '#EF4B3A', '#22B55F', '#E59BB0', '#F28C38', '#5B4B8A', '#E8E2D4', '#2C8C99'];
const HAIR = ['#2A1F14', '#1A1A1A', '#3A2416', '#9A9A9A'];
const TUD = ['#EF4B3A', '#7A68B0', '#2C8C99', '#E59BB0', '#FFC93C', '#22B55F'];
const CAPS = ['#0B7A4E', '#EF4B3A', '#3B6EA8', '#2A2A2A'];

let S, T, door, kit, hands, queue, W, H, sel, mergeMode, spawnT, V = 0, uid = 0;
const byId = id => T.find(t => t.id === id);
const partner = t => T.find(o => o.f === t.f && o.c === t.c && o.r !== t.r);
const waiterEl = $('#waiter'), helperEl = $('#helper');

/* ---------- language: English / Bahasa Melayu ---------- */
let LANG = 'en';
try { const l = localStorage.getItem('mamakLang'); LANG = ['en', 'ms', 'mg'].includes(l) ? l : 'en'; } catch (e) {}
const TX = {
  money: ['Money', 'Duit'], kitchen: ['Kitchen', 'Dapur'], ready: ['Ready!', 'Siap!'], yourHands: ['Your hands', 'Tangan kau'],
  skip: ['Skip', 'Skip'], open24: ['Open 24 hours', 'Buka 24 jam'], play: ["Let's play!", 'Jom main!'], howTo: ['How to play', 'Cara main'],
  intro: ['The lunch crowd is here. Seat them, take the order, serve fast and collect the money. Grow your shop to 20 tables!', 'Lunch crowd dah sampai. Bawa ke meja, ambil order, hidang cepat, kutip duit. Besarkan kedai sampai 20 meja!'],
  how1: ['<b style="color:#EF4B3A">1</b> Tap a group at the <b>Door</b>, then an empty table. You walk them over', '<b style="color:#EF4B3A">1</b> Tekan kumpulan kat <b>Pintu</b>, kemudian meja kosong. Kau bawa mereka ke meja'],
  how2: ['<b style="color:#EF4B3A">2</b> Hand up? Tap the table to take the order', '<b style="color:#EF4B3A">2</b> Angkat tangan? Tekan meja untuk ambil order'],
  how3: ['<b style="color:#EF4B3A">3</b> Bell rings? Tap the table: you grab the food and serve it', '<b style="color:#EF4B3A">3</b> Loceng bunyi? Tekan meja: kau ambil makanan dan hidang'],
  how4: ['<b style="color:#EF4B3A">4</b> When they finish, tap the table to collect the money', '<b style="color:#EF4B3A">4</b> Lepas makan, tekan meja untuk kutip duit'],
  how5: ['<b style="color:#EF4B3A">5</b> 3–4 people? Tap <b>Merge</b>, then an empty table', '<b style="color:#EF4B3A">5</b> 3–4 orang? Tekan <b>Gabung</b>, kemudian meja kosong'],
  how6: ['<b style="color:#D4A017">↔</b> Swipe the floor to see more tables. Buy tables and open upstairs in the shop', '<b style="color:#D4A017">↔</b> Leret lantai untuk tengok meja lain. Beli meja dan buka tingkat atas kat kedai upgrade'],
  gameOver: ['Game over!', 'Kedai tutup!'], again: ['Play again', 'Main semula'], paused: ['Paused', 'Rehat jap'], resume: ['Resume', 'Sambung'],
  settings: ['Settings', 'Tetapan'], language: ['Language', 'Bahasa'], sound: ['Sound', 'Bunyi'], on: ['On', 'Buka'], off: ['Off', 'Tutup'], done: ['Done', 'Siap'],
  rotate: ['Turn your phone', 'Pusing phone'], rotate2: ['Mamak Rush is played in landscape', 'Mamak Rush dimain secara landskap'],
  day: [d => `Day ${d}`, d => `Hari ${d}`], targetHud: [(g, t) => `Target ${g} / ${t}`, (g, t) => `Sasaran ${g} / ${t}`],
  dayTarget: [(d, t) => `Day ${d} · Target ${t}`, (d, t) => `Hari ${d} · Sasaran ${t}`],
  tutStart: [t => `Day 1 starts now · Target ${t}`, t => `Hari 1 bermula · Sasaran ${t}`],
  maghrib: ['Maghrib! Time to break the fast 🌙', 'Azan maghrib! Jom buka puasa 🌙'],
  rushToast: ['RUSH HOUR! The lunch crowd is here 🔥', 'WAKTU SIBUK! Orang ramai datang 🔥'],
  bigGroup: [n => `${n} people! Tap Merge, then an empty table`, n => `${n} orang datang! Tekan Gabung, kemudian meja kosong`],
  goal: ['GOAL! ⚽ Everyone is happy!', 'GOLLL! ⚽ Semua happy!'],
  leftDoor: ['A customer walked out!', 'Customer balik!'], angryTable: [id => `Table ${id} is angry!`, id => `Meja ${id} marah!`],
  called: ['Already on the way, wait a moment', 'Dah panggil, tunggu jap'], notReady: ['Nothing is ready yet', 'Belum ada yang siap'],
  handsFull: ['Hands full!', 'Tangan penuh!'], upT: ['Upstairs', 'Tingkat atas'], downT: ['Downstairs', 'Tingkat bawah'],
  taken: ['This table is taken', 'Meja ni ada orang'], needMerge: [n => `${n} people: merge tables first`, n => `${n} orang: Gabung meja dulu`],
  handsFullServe: ['Hands full! Serve first', 'Tangan penuh! Hidang dulu'], cooking: ['Still cooking…', 'Tengah masak…'],
  tapDoor: ['Tap a customer at the door first', 'Tekan customer kat pintu dulu'], bothEmpty: ['Both tables must be empty', 'Dua-dua meja kena kosong'],
  split: ['Tables split', 'Meja diasingkan'], mergedT: [(a, b) => `Tables ${a} + ${b} merged!`, (a, b) => `Meja ${a} + ${b} digabung!`],
  mergeHint: ['Tap an empty table to merge / split', 'Tekan meja kosong untuk gabung / asingkan'],
  inList: ['Already in the list', 'Dah ada dalam list'], doing: ['Doing this one now', 'Tengah buat yang ni'],
  noCancel: ['On the way, can\'t cancel', 'Dah on the way, tak boleh cancel'], cancelled: ['Job cancelled', 'Kerja dibatalkan'],
  cash: [(c, t) => `+${c}${t ? ` (tip ${t})` : ''}`, (c, t) => `+${c}${t ? ` (tip ${t})` : ''}`],
  tut0: ['Nice! 🎉 That is the whole loop. Groups of 3–4 need a merged table. Now hit the target!', 'Bagus! 🎉 Itu je caranya. Kumpulan 3–4 perlukan meja gabung. Sekarang capai sasaran!'],
  tut1: ['Food in hand. Tap the table to serve it', 'Makanan dah di tangan. Tekan meja untuk hidang'],
  tut2: ['Ding! 🔔 Food is ready. Tap the table: you grab it and serve', 'Ding! 🔔 Makanan siap. Tekan meja: kau ambil dan hidang'],
  tut3: ['The kitchen is cooking… wait for the bell', 'Dapur tengah masak… tunggu loceng'],
  tut4: ['Walking them to the table… you can tap more jobs, they queue up with numbers', 'Bawa mereka ke meja… kau boleh tekan kerja lain, nanti dia beratur ikut nombor'],
  tut5: ['They are reading the menu. Wait for a hand up', 'Mereka tengok menu. Tunggu angkat tangan'],
  tut6: ['Hand up! Tap the table to take the order', 'Angkat tangan! Tekan meja untuk ambil order'],
  tut7: ['Eating… sedap! Wait until they finish', 'Makan… sedap! Tunggu sampai habis'],
  tut8: ['They paid! Tap the table to collect the money', 'Dah bayar! Tekan meja untuk kutip duit'],
  tut9: ['Now tap an empty table to walk them there', 'Sekarang tekan meja kosong untuk bawa mereka'],
  tut10: ['A customer is here! Tap them at the Door', 'Customer datang! Tekan mereka kat Pintu'],
  tut11: ['Get ready…', 'Bersedia…'], tutToast: ['Tutorial: follow the tips 👇', 'Tutorial: ikut tip 👇'],
  goUp: ['Go upstairs', 'Naik atas'], goDown: ['Go downstairs', 'Turun bawah'], youThere: [' · you are there', ' · kau sana'],
  waitMaghrib: ['Waiting for maghrib', 'Tunggu maghrib'], rush: ['RUSH HOUR', 'WAKTU SIBUK'], lastOrder: ['Last order', 'Order terakhir'],
  door: ['DOOR', 'PINTU'], toT: [id => `To T${id}…`, id => `Ke T${id}…`], holdLbl: ['Wait for merged table', 'Tunggu meja gabung'],
  vipLbl: ['★ VIP · 2× pay', '★ VIP · 2× duit'], people: [n => n === 1 ? '1 person' : `${n} people`, n => `${n} orang`],
  hintTable: ['Now tap an empty table', 'Sekarang tekan meja kosong'], hintGroup: ['Tap a group to seat them', 'Tekan kumpulan untuk bawa ke meja'],
  hintMaghrib: ['Waiting for maghrib…', 'Tunggu azan maghrib…'], hintWait: ['Waiting for customers…', 'Tunggu customer…'], hintClose: ['Closing soon', 'Kedai nak tutup'],
  ghost: [id => `T${id} spot<br>(merged)`, id => `Tempat T${id}<br>(gabung)`],
  seats: [n => `${n} seats`, n => `${n} tempat`], waitN: [n => `Waiting for ${n}…`, n => `Tunggu ${n} orang…`],
  bRead: ['Reading the menu…', 'Tengok menu…'], bOrder: ['Ready to order!', 'Nak order!'], bEat: ['Eating… sedap!', 'Makan… sedap!'], bPaid: ['Collect the money!', 'Ambil duit!'],
  tkReady: ['READY', 'SIAP'], more: [n => `+${n} more`, n => `+${n} lagi`], kitchenFree: ['Kitchen free', 'Dapur free'],
  readyN: [n => `${n} ready`, n => `${n} order siap`], noneYet: ['None yet', 'Belum ada'], empty: ['Empty', 'Kosong'],
  merge: ['Merge', 'Gabung'], pickTable: ['Pick a table…', 'Pilih meja…'],
  shopTitle: ['Day done!', 'Tutup kedai!'], targetOk: [t => `Target ✓ ${t}`, t => `Sasaran ✓ ${t}`],
  sFood: ['Food', 'Makanan'], sTips: ['Tips', 'Tip'], sCombo: ['Combo', 'Kombo'], sServed: ['Served', 'Dilayan'], sAngry: ['Angry', 'Marah'],
  walletSaved: ['Wallet · saved ✓', 'Dompet · disimpan ✓'], nextTarget: [(d, t) => `Day ${d} target: ${t}`, (d, t) => `Sasaran Hari ${d}: ${t}`],
  openShop: [d => `Open shop · Day ${d}`, d => `Buka kedai · Hari ${d}`], upgrades: ['Upgrades', 'Naik taraf'], menu: ['Menu', 'Menu'],
  tomorrow: ['TOMORROW', 'ESOK!'], max: ['MAX', 'MAKS'], full: ['Full', 'Penuh'], locked: ['Locked', 'Kunci'],
  missTarget: [(d, g, t) => `Day ${d}: you made ${g}, but the target was ${t}.`, (d, g, t) => `Hari ${d}: kau dapat ${g}, tapi sasaran ${t}.`],
  tooAngry: [d => `Too many angry customers on Day ${d}.`, d => `Terlalu ramai customer marah pada Hari ${d}.`],
  walletEnd: [w => ` Wallet: ${w}.`, w => ` Dompet: ${w}.`],
  cont: [d => `Continue Day ${d}`, d => `Sambung Hari ${d}`], newGame: ['New game', 'Main baru'], best: [b => `Best: ${b}`, b => `Terbaik: ${b}`],
  evPuasaName: ['Buka Puasa', 'Buka Puasa'], evBolaName: ['Football Night', 'Malam Bola'],
  evPuasa: ['Buka Puasa 🌙 Quiet until maghrib, then a huge rush. Prices +30%', 'Buka Puasa 🌙 Senyap sampai maghrib, lepas tu ramai gila. Harga +30%'],
  evBola: ['Football Night ⚽ Big groups, long dinners, big tips. A GOAL makes everyone happy', 'Malam Bola ⚽ Kumpulan besar, makan lama, tip besar. GOLLL buat semua happy'],
  uWalk: ['Fast shoes', 'Kasut laju'], uWalkD: ['Walk +15% faster per level', 'Jalan +15% laju setiap level'],
  uCook: ['Fast kitchen', 'Dapur cepat'], uCookD: ['Cook +20% faster per level', 'Masak +20% cepat setiap level'],
  uCalm: ['Fan & football TV', 'Kipas & TV bola'], uCalmD: ['Customers +12% more patient per level', 'Customer +12% lebih sabar setiap level'],
  uHand: ['Extra hands', 'Tangan tambah'], uHandD: [lv => lv < 4 ? `Carry ${3 + lv} plates at once (now ${2 + lv})` : 'Carrying 6 plates at once (max)', lv => lv < 4 ? `Bawa ${3 + lv} pinggan sekali gus (sekarang ${2 + lv})` : 'Bawa 6 pinggan sekali gus (maks)'],
  uHelper: ['New worker: Kak Mira', 'Pekerja baru: Kak Mira'],
  uHelperD: [lv => lv ? 'Seats customers for you. Big groups wait calmly for a merged table' : 'Hire a host: she seats customers at a free table for you. Big groups wait calmly for a merged table',
    lv => lv ? 'Dia bawa customer ke meja. Kumpulan besar tunggu dengan tenang untuk meja gabung' : 'Ambil penyambut: dia bawa customer ke meja kosong. Kumpulan besar tunggu dengan tenang untuk meja gabung'],
  uDeco: ['Nicer tables', 'Meja cantik'],
  uDecoD: [lv => ['Wooden tables: customers eat 25% faster', 'Marble tables: customers eat 50% faster', 'Marble tables: eat 50% faster'][lv], lv => ['Meja kayu: customer makan 25% lebih cepat', 'Meja marmar: customer makan 50% lebih cepat', 'Meja marmar: makan 50% lebih cepat'][lv]],
  uStore: ['More tables', 'Meja tambah'],
  uStoreD: [lv => lv < 3 ? `+2 tables downstairs: ${4 + 2 * lv} → ${6 + 2 * lv} tables (from tomorrow)` : lv === 3 ? 'Ground floor full (10/10)' : lv < 8 ? `+2 tables upstairs: ${4 + 2 * lv} → ${6 + 2 * lv} tables (from tomorrow)` : '20 tables on 2 floors (max)',
    lv => lv < 3 ? `+2 meja tingkat bawah: ${4 + 2 * lv} → ${6 + 2 * lv} meja (mula esok)` : lv === 3 ? 'Tingkat bawah penuh (10/10)' : lv < 8 ? `+2 meja tingkat atas: ${4 + 2 * lv} → ${6 + 2 * lv} meja (mula esok)` : '20 meja di 2 tingkat (maks)'],
  uFloor: ['Open upstairs', 'Buka tingkat atas'],
  uFloorD: [(lv, st) => lv ? 'Upstairs is open' : st < 3 ? `Fill the ground floor first (${4 + 2 * st}/10 tables)` : 'Open the 2nd floor. Comes with 2 tables (from tomorrow)',
    (lv, st) => lv ? 'Tingkat atas dah dibuka' : st < 3 ? `Penuhkan tingkat bawah dulu (${4 + 2 * st}/10 meja)` : 'Buka tingkat 2. Dapat 2 meja sekali (mula esok)']
};
/* Manglish: English + Melayu campur, just for fun lah */
const MG = {
  money: 'Duit', kitchen: 'Dapur', ready: 'Siap!', yourHands: 'Tangan you', skip: 'Skip lah', open24: 'Buka 24 jam one',
  play: 'Jom main!', howTo: 'How to main ah',
  intro: 'Wah, lunch crowd dah sampai already! Bawa them to table, take order, serve cepat-cepat, collect the duit. Make your kedai big-big, 20 meja!',
  how1: '<b style="color:#EF4B3A">1</b> Tap the group at <b>Pintu</b>, then tap empty meja. You walk them there lah',
  how2: '<b style="color:#EF4B3A">2</b> Customer angkat tangan? Tap the meja, take order',
  how3: '<b style="color:#EF4B3A">3</b> Bell ring already? Tap the meja: you go ambil food then serve',
  how4: '<b style="color:#EF4B3A">4</b> Habis makan, tap meja to collect the duit',
  how5: '<b style="color:#EF4B3A">5</b> 3–4 orang? Tap <b>Gabung</b>, then empty meja',
  how6: '<b style="color:#D4A017">↔</b> Swipe the floor to see more meja. Beli meja and buka tingkat atas in the shop',
  gameOver: 'Alamak, kedai tutup!', again: 'Main again', paused: 'Rehat jap, boss', resume: 'Sambung',
  settings: 'Settings', language: 'Bahasa', sound: 'Sound', on: 'On', off: 'Off', done: 'Ok can',
  rotate: 'Pusing your phone lah', rotate2: 'Mamak Rush must play landscape one',
  day: d => `Day ${d}`, targetHud: (g, t) => `Target ${g} / ${t}`, dayTarget: (d, t) => `Day ${d} · Target ${t}, can or not?`,
  tutStart: t => `Day 1 start already · Target ${t}`, maghrib: 'Azan already! Jom buka puasa 🌙', rushToast: 'RUSH HOUR! Ramai gila people coming 🔥',
  bigGroup: n => `${n} orang datang! Tap Gabung first, then empty meja`, goal: 'GOLLL! ⚽ Everybody happy happy!',
  leftDoor: 'Aiyo, customer balik already!', angryTable: id => `Meja ${id} marah already!`,
  called: 'Already panggil lah, tunggu jap', notReady: 'Belum siap lah boss', handsFull: 'Tangan penuh already!',
  upT: 'Tingkat atas', downT: 'Tingkat bawah', taken: 'This meja got people already', needMerge: n => `${n} orang leh, Gabung meja first`,
  handsFullServe: 'Tangan penuh! Serve first lah', cooking: 'Still masak lah, sabar', tapDoor: 'Tap the customer at pintu first lah',
  bothEmpty: 'Both meja must kosong first', split: 'Meja asing already', mergedT: (a, b) => `Meja ${a} + ${b} gabung already!`,
  mergeHint: 'Tap empty meja to gabung / asing', inList: 'Already in the list lah', doing: 'Tengah buat this one lah',
  noCancel: 'Already on the way, cannot cancel lah', cancelled: 'Ok, cancel already', cash: (c, t) => `+${c}${t ? ` (tip ${t}, syok!)` : ''}`,
  tut0: 'Steady lah! 🎉 That one is the whole thing. 3–4 orang need meja gabung. Now go hit the target!',
  tut1: 'Food in tangan already. Tap the meja, serve them', tut2: 'Ding! 🔔 Food siap already. Tap the meja: you ambil and serve',
  tut3: 'Dapur tengah masak… tunggu the bell ah', tut4: 'Walking them to the meja… can tap other job also, nanti they queue with number',
  tut5: 'They tengah tengok menu. Wait for angkat tangan', tut6: 'Angkat tangan already! Tap the meja, take order',
  tut7: 'Makan… sedap gila! Wait until habis', tut8: 'Dah bayar! Tap the meja, collect the duit', tut9: 'Now tap empty meja, bring them there',
  tut10: 'Customer datang! Tap them at the Pintu', tut11: 'Ready ah…', tutToast: 'Tutorial: follow the tips ah 👇',
  goUp: 'Naik atas', goDown: 'Turun bawah', youThere: ' · you there', waitMaghrib: 'Tunggu maghrib', rush: 'RUSH HOUR', lastOrder: 'Last order already',
  door: 'PINTU', toT: id => `Go T${id}…`, holdLbl: 'Tunggu meja gabung', vipLbl: '★ VIP · 2× duit', people: n => `${n} orang`,
  hintTable: 'Now tap empty meja', hintGroup: 'Tap the group to bring them in', hintMaghrib: 'Tunggu azan…', hintWait: 'Tunggu customer…', hintClose: 'Kedai nak tutup already',
  ghost: id => `T${id} spot<br>(gabung)`, seats: n => `${n} seats`, waitN: n => `Tunggu ${n} orang…`,
  bRead: 'Tengok menu…', bOrder: 'Boss, nak order!', bEat: 'Makan… sedap!', bPaid: 'Ambil duit!',
  tkReady: 'SIAP', more: n => `+${n} lagi`, kitchenFree: 'Dapur free', readyN: n => `${n} order siap`, noneYet: 'Belum ada', empty: 'Kosong',
  merge: 'Gabung', pickTable: 'Pilih meja…', shopTitle: 'Tutup kedai!', targetOk: t => `Target ✓ ${t}`,
  sFood: 'Food', sTips: 'Tips', sCombo: 'Combo', sServed: 'Served', sAngry: 'Marah',
  walletSaved: 'Wallet · saved already ✓', nextTarget: (d, t) => `Day ${d} target: ${t}`, openShop: d => `Buka kedai · Day ${d}`,
  upgrades: 'Upgrade', menu: 'Menu', tomorrow: 'ESOK!', max: 'MAX', full: 'Penuh', locked: 'Kunci',
  missTarget: (d, g, t) => `Day ${d}: you dapat ${g} only, but target is ${t} leh.`, tooAngry: d => `Aiyo, too many customer marah on Day ${d}.`,
  walletEnd: w => ` Wallet: ${w}.`, cont: d => `Sambung Day ${d}`, newGame: 'Main baru', best: b => `Best: ${b}`,
  evPuasaName: 'Buka Puasa', evBolaName: 'Malam Bola',
  evPuasa: 'Buka Puasa 🌙 Quiet quiet until maghrib, then ramai gila. Harga +30%',
  evBola: 'Malam Bola ⚽ Big group, makan lama-lama, tip besar. GOLLL make everybody happy',
  uWalk: 'Kasut laju', uWalkD: 'Jalan +15% laju every level', uCook: 'Dapur cepat', uCookD: 'Masak +20% cepat every level',
  uCalm: 'Kipas & TV bola', uCalmD: 'Customer +12% more sabar every level', uHand: 'Tangan sotong 🐙', uHandD: lv => lv < 4 ? `Can carry ${3 + lv} pinggan at once (now ${2 + lv})` : '6 pinggan at once, power lah (max)',
  uHelper: 'Pekerja baru: Kak Mira',
  uHelperD: lv => lv ? 'She bawa customer to meja for you. Big group tunggu nicely for meja gabung' : 'Hire Kak Mira: she bawa customer to empty meja for you. Big group tunggu nicely for meja gabung',
  uDeco: 'Meja cantik', uDecoD: lv => ['Meja kayu: customer makan 25% faster', 'Meja marmar: customer makan 50% faster', 'Meja marmar: makan 50% faster'][lv],
  uStore: 'Meja tambah',
  uStoreD: lv => lv < 3 ? `+2 meja bawah: ${4 + 2 * lv} → ${6 + 2 * lv} meja (start esok)` : lv === 3 ? 'Bawah penuh already (10/10)' : lv < 8 ? `+2 meja atas: ${4 + 2 * lv} → ${6 + 2 * lv} meja (start esok)` : '20 meja, 2 tingkat (max already)',
  uFloor: 'Buka tingkat atas', uFloorD: (lv, st) => lv ? 'Atas buka already' : st < 3 ? `Penuhkan bawah first (${4 + 2 * st}/10 meja)` : 'Buka tingkat 2. Got 2 meja free (start esok)',
  mgNote: 'Manglish is a fun mix of English + Melayu. Just for fun ah, not proper grammar one 😆'
};
for (const k in MG) (TX[k] = TX[k] || [MG[k], MG[k]])[2] = MG[k];
TX.mgNote[0] = 'Manglish is a playful mix of English and Malay. Just for fun, not proper grammar!';
TX.mgNote[1] = 'Manglish ialah campuran English dan Melayu. Untuk suka-suka je, bukan tatabahasa betul!';
TX.forFun = ['just for fun', 'suka-suka', 'for fun only'];
Object.assign(TX, {
  charTitle: ['Create your waiter', 'Cipta waiter kau', 'Create your waiter lah'],
  charMan: ['Man', 'Lelaki', 'Abang'], charWomanT: ['Woman (tudung)', 'Perempuan (tudung)', 'Kakak (tudung)'], charWomanH: ['Woman', 'Perempuan', 'Kakak'],
  charSkin: ['Skin tone', 'Warna kulit', 'Skin colour'], charName: ['Your name', 'Nama kau', 'Your nama'],
  namePh: ['Type your name', 'Taip nama kau', 'Type your nama here'], charStart: ['Start!', 'Mula!', 'Jom start!'],
  you: ['You', 'Kau', 'You'],
  edgeWait: [n => `${n} waiting`, n => `${n} orang tunggu`, n => `${n} orang tunggu lah`],
  edgeTables: [n => n === 1 ? '1 table' : `${n} tables`, n => `${n} meja`, n => `${n} meja`],
  testTitle: ['🧪 Test mode', '🧪 Mod ujian', '🧪 Test mode lah'], testSkip: ['Skip to end of day', 'Langkau hari ni', 'Skip this day'],
  testMoney: ['Test: +RM 100 added', 'Ujian: +RM 100 ditambah', 'Test: +RM 100 masuk already'],
  welcome: [n => `Welcome, ${n}! Your shift starts now`, n => `Selamat datang, ${n}! Syif kau bermula`, n => `Welcome ${n}! Jom kerja, boss waiting`]
});
const tr = (k, ...a) => { const r = TX[k], v = r[{ en: 0, ms: 1, mg: 2 }[LANG]] ?? r[0]; return typeof v === 'function' ? v(...a) : v; };
function applyStatic() {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'ms';
  $('#mgNote').textContent = LANG === 'mg' ? tr('mgNote') : '';
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = tr(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-html]').forEach(el => el.innerHTML = tr(el.dataset.i18nHtml));
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
  document.querySelectorAll('[data-snd]').forEach(b => b.classList.toggle('on', (b.dataset.snd === '1') === soundOn));
}

/* ---------- people drawing ---------- */
/* a mix of Malaysians: many skin tones, and Malay, Chinese, Indian, Sikh, Orang Asal and more styles */
const STYLES = ['short', 'short', 'long', 'tudung', 'tudung', 'cap', 'turban', 'bun', 'bun', 'curly', 'kopiah', 'songkok', 'braid', 'grey'];
const TURB = ['#EF4B3A', '#F28C38', '#3B6EA8', '#FFC93C', '#7A4FB0', '#F4F4F4', '#0B7A4E'];
function look() {
  const h = pick(STYLES);
  const hc = h === 'tudung' ? pick(TUD) : h === 'cap' ? pick(CAPS) : h === 'turban' ? pick(TURB) : h === 'songkok' ? '#1A1A1A' : h === 'grey' ? pick(['#BDBDBD', '#D9D9D9', '#9A9A9A']) : pick(HAIR.slice(0, 3));
  const fem = ['long', 'bun', 'braid'].includes(h);
  return {
    h, hc, skin: pick(SKIN), shirt: h === 'tudung' && Math.random() < .5 ? hc : pick(SHIRT),
    gl: Math.random() < .18,
    bindi: fem && Math.random() < .35,
    beard: h === 'turban' || (['short', 'curly', 'grey'].includes(h) && Math.random() < .25)
  };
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
  const c = L.hc;
  const bangs = `<path d="M11 16a9 9 0 0 1 18 0c-4-2-10-2-18 0z" fill="${c}"/>`;
  const shortHair = `<path d="M10 17a10 10 0 0 1 20 0c-2-5-6-6-10-6s-8 1-10 6z" fill="${c}"/>`;
  if (L.h === 'long') { back = `<path d="M9 19a11 11 0 0 1 22 0v14h-22z" fill="${c}"/>`; front = bangs; }
  if (L.h === 'braid') { back = `<path d="M9 19a11 11 0 0 1 22 0v6h-22z" fill="${c}"/><path d="M29 21q5 9 0 19" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="3 1.5"/>`; front = bangs; }
  if (L.h === 'bun') front = `<circle cx="20" cy="6.5" r="4.6" fill="${c}"/>` + shortHair;
  if (L.h === 'short' || L.h === 'grey') front = shortHair;
  if (L.h === 'curly') front = `<g fill="${c}"><circle cx="12" cy="13" r="4.5"/><circle cx="16" cy="9.5" r="4.8"/><circle cx="24" cy="9.5" r="4.8"/><circle cx="28" cy="13" r="4.5"/><circle cx="20" cy="8.5" r="4.5"/></g>`;
  if (L.h === 'tudung') back = `<path d="M8 21a12 12 0 0 1 24 0v7q-12 9-24 0z" fill="${c}"/>`;
  if (L.h === 'songkok') front = `<path d="M10.5 14.5v-6q9.5-3.2 19 0v6z" fill="${c}"/>` + (c === '#D4A017' ? '<path d="M10.5 13h19" stroke="#9C7410" stroke-width="1.2"/>' : '');
  if (L.h === 'kopiah') front = `<path d="M10.8 14.5a9.2 7.5 0 0 1 18.4 0z" fill="#F7F7F7" stroke="#D9D9D9" stroke-width=".8"/><path d="M13 12.5h14" stroke="#D9D9D9" stroke-width=".7" stroke-dasharray="1 1"/>`;
  if (L.h === 'turban') front = `<path d="M9 16.5q0-11.5 11-11.5t11 11.5q-5-3.5-11-3.5t-11 3.5z" fill="${c}"/><path d="M12 11.5q8-5.5 16 0M11 14.5q9-5 18 0" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="1.2"/>`;
  if (L.h === 'cap') front = `<path d="M10 16a10 10 0 0 1 20 0z" fill="${c}"/><path d="M10 16h-6v2h6z" fill="${c}"/>`;
  const face = L.h === 'tudung' ? `<ellipse cx="20" cy="20" rx="7.5" ry="8.5" fill="${L.skin}"/>` : `<circle cx="20" cy="18" r="${['long', 'braid'].includes(L.h) ? 9 : 10}" fill="${L.skin}"/>`;
  const ey = L.h === 'tudung' ? 20 : 19;
  const k = 'fill="none" stroke="#2A1F14" stroke-width="1.3" stroke-linecap="round"';
  const eyes = `<circle cx="16.8" cy="${ey}" r="1.3" fill="#2A1F14"/><circle cx="23.2" cy="${ey}" r="1.3" fill="#2A1F14"/>`;
  const brows = o.mad ? `<path d="M14.5 ${ey - 4}l4 1.6M25.5 ${ey - 4}l-4 1.6" ${k}/>` : '';
  const mouth = o.mad ? `<path d="M17.5 ${ey + 6}q2.5-2 5 0" ${k}/>` : `<path d="M17.5 ${ey + 4}q2.5 2 5 0" ${k}/>`;
  const beard = L.beard ? `<path d="M11.5 20q0 ${L.h === 'turban' ? 12 : 8} 8.5 ${L.h === 'turban' ? 12 : 8}t8.5-${L.h === 'turban' ? 12 : 8}q-2 3.5-8.5 3.5t-8.5-3.5z" fill="${L.h === 'turban' ? '#2A1F14' : c}"/>` : '';
  const glasses = L.gl ? `<g fill="none" stroke="#2A1F14" stroke-width="1.1"><circle cx="16.8" cy="${ey}" r="2.9"/><circle cx="23.2" cy="${ey}" r="2.9"/><path d="M19.7 ${ey}h.6"/></g>` : '';
  const bindi = L.bindi ? `<circle cx="20" cy="${ey - 4.8}" r="1.1" fill="#D11F3A"/>` : '';
  return `<svg width="${w}" height="${ht}" viewBox="${vb}" aria-hidden="true">${arm}${body}${back}${face}${front}${eyes}${glasses}${bindi}${brows}${beard}${mouth}</svg>`;
}

/* the player's own waiter: man, woman with tudung, or woman with hair; any skin tone */
const WSKIN = ['#FBE0C8', '#F1C9A5', '#E0AC7E', '#C68B59', '#A86E45', '#6B4228'];
let PROFILE = { type: 'm', skin: '#C68B59', name: '' };
try { Object.assign(PROFILE, JSON.parse(localStorage.getItem('mamakProfile')) || {}); } catch (e) {}
function waiterSVG(type, skin, size = 1) {
  const head = type === 'ft'
    ? `<path d="M12 21a12 12 0 0 1 24 0v9q-12 9-24 0z" fill="#FFC93C"/><ellipse cx="24" cy="20" rx="7.5" ry="8.5" fill="${skin}"/>`
    : type === 'fh'
      ? `<path d="M13 19a11 11 0 0 1 22 0v15h-22z" fill="#2A1F14"/><circle cx="24" cy="18" r="9.5" fill="${skin}"/><path d="M15 16a9 9 0 0 1 18 0c-4-2-10-2-18 0z" fill="#2A1F14"/><path d="M15.5 12.5q8.5-6 17 0" fill="none" stroke="#FFC93C" stroke-width="3" stroke-linecap="round"/>`
      : `<circle cx="24" cy="18" r="10" fill="${skin}"/><path d="M14 16a10 10 0 0 1 20 0c-3-4-6-5-10-5s-7 1-10 5z" fill="#2A1F14"/><path d="M14 13h20v-3a10 6 0 0 0-20 0z" fill="#FFC93C"/>`;
  const ey = type === 'ft' ? 20 : 19;
  return `<svg width="${48 * size}" height="${78 * size}" viewBox="0 0 48 78" aria-hidden="true"><rect class="lg1" x="16" y="56" width="7" height="20" rx="3" fill="#2A2A2A"/><rect class="lg2" x="25" y="56" width="7" height="20" rx="3" fill="#2A2A2A"/><path d="M11 58v-18a13 12 0 0 1 26 0v18z" fill="#fff" stroke="#FFD08A" stroke-width="1.5"/><path d="M16 38h16v22h-16z" fill="#0B7A4E"/><path d="M36 42l6-10" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="33" y="27" width="15" height="4" rx="2" fill="#8A8A8A"/><path d="M12 42l-4 10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${head}<circle cx="20.5" cy="${ey}" r="1.3" fill="#2A1F14"/><circle cx="27.5" cy="${ey}" r="1.3" fill="#2A1F14"/><path d="M21 ${ey + 4}q3 2 6 0" fill="none" stroke="#2A1F14" stroke-width="1.3" stroke-linecap="round"/></svg>`;
}
function drawWaiter() {
  $('#wsvg').innerHTML = waiterSVG(PROFILE.type, PROFILE.skin);
  $('#wname').textContent = PROFILE.name || tr('you');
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
function dayToast() { toast(S.event ? `${tr('day', S.day)} · ${EVENTS[S.event].msg()}` : tr('dayTarget', S.day, rm(target(S.day))), S.event ? 4000 : 2200); }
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
function saveGame() { try { localStorage.setItem('mamakSave', JSON.stringify({ money: S.money, day: S.day + 1, walk: S.walk, cook: S.cook, calm: S.calm, debts: S.debts, hand: S.hand, deco: S.deco, store: S.store, floor: S.floor, helper: S.helper, v: 2 })); } catch (e) {} }
function loadSave() { try { return JSON.parse(localStorage.getItem('mamakSave')); } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem('mamakSave'); } catch (e) {} }
function getBest() { try { return +localStorage.getItem('mamakBest') || 0; } catch (e) { return 0; } }
function setBest(v) { try { if (v > getBest()) localStorage.setItem('mamakBest', v); } catch (e) {} }

/* ---------- setup ---------- */
function reset(full) {
  if (full) S = { money: 0, day: 1, walk: 0, cook: 0, calm: 0, hand: 0, deco: 0, store: 0, floor: 0, helper: 0, debts: [] };
  Object.assign(S, { rushShown: false, lives: 3, time: DAY, earn: 0, tips: 0, bonus: 0, vips: 0, combo: 0, lastDish: null, served: 0, angry: 0, run: false, pause: false });
  T = [];
  for (let f = 0; f < (upstairs() ? 2 : 1); f++) {
    const cols = floorCols(f);
    for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++)
      T.push({ id: f * 10 + r * cols + c + 1, f, c, r, x: X0 + c * COLW, y: ROWY[r], st: 'empty', merged: false, hidden: false, g: null, t: 0, pat: 100, cash: 0, tip: 0 });
  }
  door = []; kit = []; hands = []; queue = [];
  W = { el: waiterEl, x: X0 + 126, y: LANE, f: 0, busy: false, cur: null, follow: null };
  H = { el: helperEl, x: PT.helper[0], y: PT.helper[1], f: 0, busy: false, follow: null, g: null };
  helperEl.style.transform = ''; placeA(H, 0);
  V = 0; $('#floor').scrollLeft = 0;
  NOTE = null; $('#note').classList.remove('on'); $('#play').classList.remove('noted');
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
function clearT(t) {
  t.st = 'empty'; t.g = null; t.wg = null; t.cash = 0; t.tip = 0; t.smoke = false; t.chat = null; t.asked = false; t.kidL = null;
  if (NOTE && NOTE.t === t) resolveNote(false);
}

/* ---------- game loop (10 times a second) ---------- */
function tick() {
  if (!S.run || S.pause) return;
  const dt = 0.1;
  if (S.tut && S.tutEnd) {
    S.tutEnd -= dt;
    if (S.tutEnd <= 0) { S.tut = false; S.tutEnd = 0; markTut(); toast(tr('tutStart', rm(target(1))), 2500); }
  }
  const pk = S.tut ? 0 : calmK() * easeK() * (T.some(t => t.smoke) ? 1.4 : 1);
  if (!S.tut) S.time = Math.max(0, S.time - dt);

  if (S.tut) {
    if (!S.tutSpawned) { S.tutSpawned = true; door.push(newGroup(2)); }
  } else if (S.time > 0 && !(S.event === 'puasa' && S.time > 80)) {
    spawnT -= dt;
    const busy = isRush() || S.event === 'puasa';
    if (busy && !S.rushShown) {
      S.rushShown = true; spawnT = 0;
      if (S.event === 'puasa') { toast(tr('maghrib'), 2500); SFX.bell(); }
      else { toast(tr('rushToast')); SFX.order(); }
    }
    if (spawnT <= 0) {
      if (door.length < (busy || T.length >= 10 ? 3 : 2)) {
        const g = newGroup(); door.push(g);
        if (g.size > 2 && !S.mergeTip) { S.mergeTip = true; toast(tr('bigGroup', g.size), 3500); }
      }
      const k = Math.sqrt(4 / T.length);
      spawnT = (busy ? (S.event === 'puasa' ? 2 : 2.5) + Math.random() * 1.5 : (S.day === 1 ? 11 : S.day === 2 ? 9.5 : Math.max(4, 9 - S.day * 0.4)) + Math.random() * 3) * k;
    }
  }
  if (S.event === 'bola' && !S.tut) {
    S.goalT -= dt;
    if (S.goalT <= 0) {
      S.goalT = 22 + Math.random() * 12;
      toast(tr('goal'), 2000); SFX.combo();
      door.forEach(g => g.pat = Math.min(100, g.pat + 35));
      T.forEach(t => { if (t.st === 'order' || t.st === 'cook') t.pat = Math.min(100, t.pat + 35); });
    }
  }
  if (S.helper && !S.tut) helperTick();
  dramaTick(dt); if (!S.run) return;
  door.forEach(g => g.pat -= dt * 100 / 28 * (g.vip ? 1.6 : 1) * pk * (g.hold ? 0.5 : 1));
  for (let i = door.length - 1; i >= 0; i--) {
    if (door[i].pat <= 0) {
      const g = door.splice(i, 1)[0];
      if (sel === g) sel = null;
      if (g.res) { clearT(byId(g.res)); queue = queue.filter(q => q.g !== g); }
      angry(tr('leftDoor')); if (!S.run) return;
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
        onPaid(t);
      }
    }
    if ((t.st === 'order' || t.st === 'cook') && t.pat <= 0) {
      kit = kit.filter(k => k.tid !== t.id);
      hands = hands.filter(k => k.tid !== t.id);
      clearT(t);
      angry(tr('angryTable', t.id));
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
    if (grp.res) return toast(tr('called'));
    sel = sel === grp ? null : grp; mergeMode = false; render(); return;
  }
  const te = el.closest('[data-t]');
  if (te) tapTable(byId(+te.dataset.t));
}
function pickup() {
  if (!S.run || S.pause) return;
  if (!kit.some(k => k.done)) return toast(tr('notReady'));
  if (hands.length >= handCap()) return toast(tr('handsFull'));
  enqueue({ a: 'pickup' });
}
function switchView() {
  if (!upstairs()) return;
  V = 1 - V; fl.scrollLeft = 0; render();
  toast(V ? tr('upT') : tr('downT'));
}
function tapTable(t) {
  if (mergeMode) return doMerge(t);
  if (sel) {
    const g = sel, cap = t.merged ? 4 : 2;
    if (t.st !== 'empty') return toast(tr('taken'));
    if (g.size > cap) return toast(tr('needMerge', g.size));
    sel = null; g.res = t.id; t.st = 'wait'; t.wg = g;
    enqueue({ a: 'fetch', g }); enqueue({ a: 'seat', t, g });
    return render();
  }
  if (t.smoke) return enqueue({ a: 'smoke', t });
  if (t.st === 'kid') return enqueue({ a: 'kid', t });
  if (t.st === 'order') enqueue({ a: 'take', t });
  else if (t.st === 'cook') {
    if (hands.some(h => h.tid === t.id)) enqueue({ a: 'serve', t });
    else if (kit.some(k => k.tid === t.id && k.done)) {
      /* food is ready: one tap = go to the dapur, grab it, then serve this table */
      if (hands.length >= handCap() && !hands.some(h => h.tid === t.id)) return toast(tr('handsFullServe'));
      if (![W.cur, ...queue].some(q => q && q.a === 'pickup')) enqueue({ a: 'pickup', tid: t.id });
      enqueue({ a: 'serve', t });
    }
    else toast(tr('cooking'));
  }
  else if (t.st === 'paid') enqueue({ a: 'collect', t });
  else if (t.st === 'empty' && door.length) toast(tr('tapDoor'));
}
function doMerge(t) {
  const p = t.r === 0 ? t : partner(t), s = partner(p);
  mergeMode = false;
  if (p.st !== 'empty' || s.st !== 'empty') { toast(tr('bothEmpty')); return render(); }
  if (p.merged) { p.merged = false; s.hidden = false; toast(tr('split')); }
  else { p.merged = true; s.hidden = true; toast(tr('mergedT', p.id, s.id)); }
  render();
}
$('#bellHud').addEventListener('click', pickup);
$('#floorBtn').addEventListener('click', switchView);
$('#edgeL').addEventListener('click', () => fl.scrollTo({ left: Math.max(0, EDGE.L), behavior: 'smooth' }));
$('#edgeR').addEventListener('click', () => fl.scrollTo({ left: EDGE.R, behavior: 'smooth' }));
$('#scrL').addEventListener('click', () => fl.scrollBy({ left: -320, behavior: 'smooth' }));
$('#scrR').addEventListener('click', () => fl.scrollBy({ left: 320, behavior: 'smooth' }));
$('#mergeBtn').addEventListener('click', () => {
  if (!S.run || S.pause) return;
  mergeMode = !mergeMode; sel = null;
  if (mergeMode) toast(tr('mergeHint'));
  render();
});
$('#pauseBtn').addEventListener('click', () => { if (!S.run) return; S.pause = true; $('#ovPause').classList.add('on'); });
$('#resumeBtn').addEventListener('click', () => { S.pause = false; $('#ovPause').classList.remove('on'); });

/* ---------- waiter: walk, then do the job ---------- */
function enqueue(a) {
  if (a.a !== 'fetch' && a.a !== 'seat' && [W.cur, ...queue].some(q => q && q.a === a.a && q.t === a.t)) return toast(tr('inList'));
  queue.push(a); next();
}
function cancelJob(j) {
  if (j === 0 && W.cur) return toast(tr('doing'));
  const qi = W.cur ? j - 1 : j, a = queue[qi];
  if (!a) return;
  if (a.g) {
    if (W.follow === a.g || (W.cur && W.cur.g === a.g)) return toast(tr('noCancel'));
    queue = queue.filter(q => q.g !== a.g);
    if (a.g.res) { clearT(byId(a.g.res)); a.g.res = 0; }
  } else queue.splice(qi, 1);
  toast(tr('cancelled')); render();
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
  return tablePoint(W, a.t);
}
/* stand on whichever side of the table (left or right) is closer, and face the table */
function tablePoint(A, t) {
  const h = t.merged ? 132 : 66, y = t.y + h / 2 - 40;
  const left = t.x - 82, right = t.x + 126;
  const from = A.f === t.f ? A.x : PT.stairs[0];
  const useLeft = Math.abs(from - left) < Math.abs(from - right);
  return [useLeft ? left : right, y, t.f, useLeft ? 1 : -1];
}
const face = (A, dir) => { if (dir) A.el.style.transform = dir < 0 ? 'scaleX(-1)' : ''; };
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
      const [tx, ty, tf, dir] = tablePoint(H, t);
      walkA(H, pathA(H, tx, ty, tf), () => {
        face(H, dir); H.follow = null;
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
  const a = queue.shift(), [x, y, f, dir] = pointFor(a);
  W.busy = true; W.cur = a; render();
  walk(pathTo(x, y, f), () => { face(W, dir); act(a); W.busy = false; W.cur = null; render(); next(); });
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
    const ready = kit.filter(k => k.done).sort((p, q) => (q.tid === a.tid) - (p.tid === a.tid));
    for (const k of ready) if (hands.length < handCap()) { hands.push(k); kit.splice(kit.indexOf(k), 1); }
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
  if (a.a === 'smoke' && t.smoke) { t.smoke = false; toast(tr('smokeOut'), 2200); }
  if (a.a === 'kid' && t.st === 'kid') { clearT(t); S.money += 5; S.bonus += 5; toast(tr('kidFound'), 2200); SFX.cash(); }
  if (a.a === 'collect' && t.st === 'paid') {
    if (NOTE && NOTE.t === t) resolveNote(false);
    S.money += t.cash; S.earn += t.cash - t.tip; S.tips += t.tip;
    const leaveKid = !S.tut && S.day >= 2 && t.g.size >= 3 && Math.random() < .15;
    if (S.tut && !S.tutEnd) S.tutEnd = 4;
    toast(tr('cash', rm(t.cash), t.tip ? rm(t.tip) : '')); SFX.cash();
    clearT(t);
    if (leaveKid) { t.st = 'kid'; t.kidT = 35; t.kidL = KID(); setTimeout(() => toast(tr('kidLeft'), 2600), 1700); SFX.angry(); }
  }
}

/* ---------- drawing the screen ---------- */
/* ---------- kedai drama: popups, lost kids, smokers, chit-chat ---------- */
Object.assign(TX, {
  nExtra: [d => `Boss, any more ${d}?`, d => `Bos, ${d} ada lagi kah?`, d => `Bos, ${d} ada lagi ah?`],
  nExtraY: ['Got it!', 'Ada!', 'Ada, boss!'], nExtraN: ['Sold out', 'Dah habis', 'Habis already'],
  nExtraOk: [d => `${d} added to the order`, d => `${d} ditambah`, d => `${d} tambah already`],
  nHutang: [a => `Boss, can I pay ${a} tomorrow? I promise!`, a => `Bos, hutang ${a} dulu boleh? Esok saya bayar, janji!`, a => `Boss, hutang ${a} first can ah? Esok bayar, promise!`],
  nHutangY: ['OK, tomorrow', 'Okay, esok', 'Ok lah, esok'], nHutangN: ['Pay now please', 'Bayar sekarang', 'Bayar now lah'],
  hutangOk: ['Written in the debt book 📒', 'Tulis dalam buku hutang 📒', 'Tulis in buku hutang already 📒'],
  hutangPaid: [a => `Yesterday's debts paid back! +${a}`, a => `Hutang semalam dah bayar! +${a}`, a => `Wah, hutang semalam bayar already! +${a}`],
  hutangLost: [n => `${n} debt(s) never paid back… 😤`, n => `${n} hutang tak berbayar… 😤`, n => `${n} hutang lari already… 😤`],
  nDisc: ['Boss, a small discount? I am a regular!', 'Bos, diskaun sikit boleh? Saya kan pelanggan tetap!', 'Boss, discount sikit can or not? I regular customer leh!'],
  nDiscY: ['20% off', 'Diskaun 20%', '20% off lah'], nDiscN: ['No discount', 'Tak boleh', 'Cannot lah'],
  discOk: ['Happy customer, double tip!', 'Customer happy, tip berganda!', 'Customer happy, tip double!'],
  discNo: ['No tip from them…', 'Takde tip…', 'Kedekut, no tip…'],
  nFree: ['Can I eat for free today? 😅', 'Makan free boleh tak hari ni? 😅', 'Today makan free can or not? 😅'],
  nFreeY: ['Free!', 'Free!', 'Ok free lah'], nFreeN: ['Nope, pay', 'Tak boleh, bayar', 'Bayar lah boss'],
  freeOk: ['Free meal… kind heart ❤️', 'Makan free… baik hati ❤️', 'Free makan… baik hati lah ❤️'],
  freeJoke: [a => `Just kidding! They paid and tipped big: ${a}`, a => `Gurau je! Dia bayar dan bagi tip besar: ${a}`, a => `Gurau je lah! Bayar plus tip besar: ${a}`],
  freeNo: ['Fair enough, they will pay', 'Okay, dia bayar', 'Ok lah, they bayar'],
  nGood: [d => `${d} here is the best in town! ⭐⭐⭐⭐⭐`, d => `${d} kat sini terbaik! ⭐⭐⭐⭐⭐`, d => `Wah, the ${d} here confirm best one! ⭐⭐⭐⭐⭐`],
  nBad: [d => `The ${d} was a bit cold today…`, d => `${d} sejuk sikit hari ni…`, d => `Aiyo, ${d} a bit sejuk today leh…`],
  nThanks: ['Thanks!', 'Terima kasih!', 'Thank you boss!'], nSorry: ['Sorry!', 'Maaf!', 'Sorry ah!'],
  reviewBonus: ['5-star review! +RM 1', 'Review 5 bintang! +RM 1', '5 bintang review! +RM 1'],
  kidLeft: ['A child was left behind at the table!', 'Ada budak tertinggal kat meja!', 'Eh, got budak tertinggal at meja!'],
  kidBub: ['Where are my parents? 😢', 'Mak ayah mana? 😢', 'Mak ayah mana ni? 😢'],
  kidFound: ['Parents found! They tipped +RM 5', 'Mak ayah dah jumpa! Tip +RM 5', 'Jumpa mak ayah already! Tip +RM 5'],
  kidLost: ['The kid cried… the parents are angry!', 'Budak menangis… mak ayah marah!', 'Aiyo budak nangis… parents marah!'],
  smokeBub: ['🚬 Smoking!', '🚬 Merokok!', '🚬 Hisap rokok!'],
  smokeStart: [id => `Someone is smoking at T${id}! Tap the table`, id => `Ada orang merokok kat T${id}! Tekan meja`, id => `Got people smoking at T${id}! Tap the meja`],
  smokeOut: ['"Smoke outside please, boss!" Done ✓', '"Rokok kat luar ye, bos!" Settle ✓', '"Rokok outside ah, boss!" Settle ✓']
});
const CHAT = [
  ['This teh tarik is perfect!', 'So hot today…', 'What is the wifi password?', 'Did you watch the match last night?', 'Sedap gila!', 'Boss, more ice please', 'I come here every day', 'Traffic was terrible today', 'My boss scolded me again…', 'Want to tapau later?'],
  ['Teh tarik ni padu!', 'Panasnya hari ni…', 'Password wifi apa ya?', 'Tengok bola semalam?', 'Sedap gila!', 'Bos, ais lebih sikit', 'Hari-hari saya datang sini', 'Jem teruk tadi', 'Bos saya marah lagi…', 'Nak tapau nanti?'],
  ['Wah, this teh tarik power lah!', 'Aiyo panas gila today…', 'Boss, wifi password what ah?', 'Last night the bola you watch or not?', 'Sedap gila wei!', 'Boss, ais more sikit can?', 'Everyday I come here one', 'Jam teruk gila just now', 'My boss marah me again lah…', 'Later want tapau or not?']
];
const KID = () => ({ h: pick(['short', 'bun', 'curly', 'tudung', 'long']), hc: pick(['#2A1F14', '#3A2416', '#E59BB0', '#FFC93C']), skin: pick(SKIN), shirt: pick(SHIRT) });
let NOTE = null;
const fdish = t => t.g.order[0].n;
function showNote(type, t, extra = {}) {
  if (NOTE || S.tut) return;
  NOTE = { type, t, time: 10, ...extra };
  const g = t.g, d = NOTE.dish ? NOTE.dish.n : fdish(t);
  const txt = { extra: tr('nExtra', d), hutang: tr('nHutang', rm(t.g.total)), disc: tr('nDisc'), free: tr('nFree'), good: tr('nGood', d), bad: tr('nBad', d) }[type];
  const btns = { extra: ['nExtraY', 'nExtraN'], hutang: ['nHutangY', 'nHutangN'], disc: ['nDiscY', 'nDiscN'], free: ['nFreeY', 'nFreeN'], good: ['nThanks'], bad: ['nSorry'] }[type];
  $('#note').innerHTML = `<div class="nav">${person(g.people[0])}</div><div class="ntx"><b>T${t.id}</b> ${txt}<div class="ntime"><i></i></div></div>
    <div class="nbtn">${btns.map((k, i) => `<button data-nb="${i === 0 ? 1 : 0}" class="${i === 0 ? 'y' : 'n'}">${tr(k)}</button>`).join('')}</div>`;
  $('#note').classList.add('on'); $('#play').classList.add('noted'); SFX.order();
}
function resolveNote(yes) {
  const n = NOTE; if (!n) return;
  NOTE = null; $('#note').classList.remove('on'); $('#play').classList.remove('noted');
  const t = n.t;
  if (n.type === 'extra' && t.st === 'eat') {
    if (!yes) return;
    const d = n.dish;
    t.g.order.push(d); t.g.total += d.p * (t.g.vip ? 2 : 1);
    t.st = 'cook'; t.pat = 100;
    kit.push({ tid: t.id, order: [d], label: d.n, left: d.t, total: d.t, done: false });
    toast(tr('nExtraOk', d.n));
  }
  if (t.st !== 'paid') return render();
  if (n.type === 'hutang') {
    if (yes) { S.debts.push(Math.round(t.g.total * 1.1 * 2) / 2); t.cash = 0; t.tip = 0; toast(tr('hutangOk')); }
  }
  if (n.type === 'disc') {
    if (yes) { t.tip *= 2; t.cash = Math.round((t.g.total * 0.8 + t.tip) * 2) / 2; toast(tr('discOk')); }
    else { t.cash -= t.tip; t.tip = 0; toast(tr('discNo')); }
  }
  if (n.type === 'free') {
    if (!yes) toast(tr('freeNo'));
    else if (Math.random() < .3) { t.tip *= 2; t.cash = t.g.total + t.tip; toast(tr('freeJoke', rm(t.cash)), 2500); SFX.combo(); }
    else { t.cash = 0; t.tip = 0; toast(tr('freeOk')); }
  }
  if (n.type === 'good') { S.money += 1; S.bonus += 1; toast(tr('reviewBonus')); SFX.cash(); }
  render();
}
$('#note').addEventListener('click', e => { const b = e.target.closest('[data-nb]'); if (b) resolveNote(b.dataset.nb === '1'); });
function dramaTick(dt) {
  if (S.tut || S.day < 2) return;
  if (NOTE) {
    NOTE.time -= dt;
    const bar = $('#note .ntime i'); if (bar) bar.style.width = NOTE.time * 10 + '%';
    if (NOTE.time <= 0) resolveNote(false);
  }
  const seated = T.filter(t => ['read', 'cook', 'eat'].includes(t.st));
  /* chit-chat bubbles */
  T.forEach(t => { if (t.chat) { t.chat.time -= dt; if (t.chat.time <= 0) t.chat = null; } });
  if (seated.length && Math.random() < dt / 4) { const t = pick(seated); if (!t.chat) t.chat = { txt: pick(CHAT[{ en: 0, ms: 1, mg: 2 }[LANG]]), time: 3 }; }
  /* a smoker lights up */
  if (!T.some(t => t.smoke) && seated.length && Math.random() < dt / 50) {
    const t = pick(seated.filter(t => !t.g.vip));
    if (t) { t.smoke = true; toast(tr('smokeStart', t.id), 2500); }
  }
  /* extra food request while eating */
  for (const t of T) {
    if (t.st === 'eat' && !t.asked && t.t < t.eatT * 0.6) {
      t.asked = true;
      if (!NOTE && Math.random() < .2) showNote('extra', t, { dish: pick(unlocked()) });
    }
    if (t.st === 'kid') { t.kidT -= dt; if (t.kidT <= 0) { clearT(t); angry(tr('kidLost')); if (!S.run) return; } }
  }
}
function onPaid(t) {
  if (S.tut || S.day < 2 || NOTE) return;
  const r = Math.random();
  if (r < .07) showNote('hutang', t);
  else if (r < .14) showNote('disc', t);
  else if (r < .19) showNote('free', t);
  else if (r < .27) showNote('good', t);
  else if (r < .31) showNote('bad', t);
}
function payDebts() {
  if (!S.debts || !S.debts.length) return;
  const paid = S.debts.filter(() => Math.random() < .75), lost = S.debts.length - paid.length;
  const sum = paid.reduce((a, b) => a + b, 0);
  S.debts = [];
  setTimeout(() => {
    if (sum) { S.money += sum; S.bonus += sum; toast(tr('hutangPaid', rm(sum)), 2600); SFX.cash(); }
    if (lost) setTimeout(() => toast(tr('hutangLost', lost), 2600), sum ? 2700 : 0);
  }, 2600);
}

let JOBS = {}, TUT = '';
function tutStep() {
  if (S.tutEnd) return [tr('tut0'), ''];
  const sat = T.find(t => t.g || t.wg);
  if (hands.length) return [tr('tut1'), 't' + hands[0].tid];
  if (kit.some(k => k.done)) { const k = kit.find(k => k.done); return [tr('tut2'), 't' + k.tid]; }
  if (kit.length) return [tr('tut3'), ''];
  if (sat) {
    if (sat.st === 'wait') return [tr('tut4'), ''];
    if (sat.st === 'read') return [tr('tut5'), ''];
    if (sat.st === 'order') return [tr('tut6'), 't' + sat.id];
    if (sat.st === 'eat') return [tr('tut7'), ''];
    if (sat.st === 'paid') return [tr('tut8'), 't' + sat.id];
  }
  if (sel) return [tr('tut9'), ''];
  if (door.length) return [tr('tut10'), 'g' + door[0].uid];
  return [tr('tut11'), ''];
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
  wd.style.width = Math.max(worldW(V), 728) + 'px';
  $('#door').style.display = $('#kitchen').style.display = V ? 'none' : '';
  $('#stairs').style.display = upstairs() ? 'flex' : 'none';
  $('#stairsTxt').textContent = V ? tr('goDown') : tr('goUp');
  waiterEl.style.display = W.f === V ? '' : 'none';
  helperEl.style.display = S.helper && H.f === V ? 'block' : 'none';
  $('#hfollow').innerHTML = H.follow ? H.follow.people.map(L => person(L, { stand: true })).join('') : '';
  const fb = $('#floorBtn');
  fb.style.display = upstairs() ? 'block' : 'none';
  $('#floorTxt').textContent = (V ? tr('goDown') : tr('goUp')) + (W.f !== V ? tr('youThere') : '');
  fb.classList.toggle('alert', T.some(t => t.f !== V && (t.st === 'order' || t.st === 'paid')) || (V === 1 && (door.length > 0 || kit.some(k => k.done))));
  drawScrollBtns();
  $('#game').dataset.ev = S.event || '';
  $('#clock').classList.toggle('ev', !!S.event && !isRush());
  const tg = target(S.day), got = dayGot();
  $('#targetTxt').textContent = tr('targetHud', rm(got), rm(tg));
  $('#targetBar').style.width = Math.min(100, got / tg * 100) + '%';
  $('#target').classList.toggle('ok', got >= tg);
  const cb = $('#combo'), ctxt = S.combo >= 2 ? `Combo ${S.lastDish} x${S.combo}` : '';
  if (cb.textContent !== ctxt) { cb.textContent = ctxt; cb.classList.remove('on'); if (ctxt) { void cb.offsetWidth; cb.classList.add('on'); } }
  const s = Math.ceil(S.time);
  $('#clock').classList.toggle('rush', isRush());
  $('#clock').textContent = `${S.event === 'puasa' && S.time > 80 ? tr('waitMaghrib') : isRush() ? tr('rush') : S.event ? EVENTS[S.event].name() : tr('day', S.day)} · ${S.time > 0 ? String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : 'Last order'}`;
  $('#lives').innerHTML = [0, 1, 2].map(i => `<svg width="20" height="18" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" ${i < S.lives ? 'fill="#FF5A47"' : 'fill="none" stroke="#7FD9AE" stroke-width="2"'}/></svg>`).join('');

  $('#door').innerHTML = `<div class="tag">${tr('door')}</div>` + door.map((g, i) => `
    <div class="grp ${sel === g ? 'on' : ''} ${g.res ? 'res' : ''} ${g.hold ? 'hold' : ''} ${g.vip ? 'vip' : ''} ${performance.now() - g.born < 900 ? 'in' : ''} ${TUT === 'g' + g.uid ? 'tut' : ''}" style="animation-delay:-${(performance.now() - g.born) / 1000}s" data-g="${i}">${numTag('g' + g.uid)}
      <div class="ppl">${g.people.map(L => person(L, { stand: true, mad: g.pat < 30 })).join('')}</div>
      <div class="bar"><i style="width:${g.pat}%;background:${pcol(g.pat)}"></i></div>
      <div class="gl">${g.res ? tr('toT', g.res) : g.hold ? tr('holdLbl') : g.vip ? tr('vipLbl') : tr('people', g.size)}</div>
    </div>`).join('') +
    `<div id="doorHint">${sel ? tr('hintTable') : door.length ? tr('hintGroup') : S.event === 'puasa' && S.time > 80 ? tr('hintMaghrib') : S.time > 0 ? tr('hintWait') : tr('hintClose')}</div>`;

  $('#tables').innerHTML = T.filter(t => t.f === V).map(t => {
    const { x, y } = t;
    if (t.hidden) return `<div class="ghost" style="left:${x}px;top:${y}px">${tr('ghost', t.id)}</div>`;
    const h = t.merged ? 132 : 66;
    const hl = (sel || mergeMode) && t.st === 'empty' ? 'hl' : '';
    const seats = t.merged ? [[-40, 6], [84, 6], [-40, 72], [84, 72]] : [[-40, 4], [84, 4]];
    const ppl = t.g ? t.g.people.map((L, i) => {
      const [sx, sy] = seats[i];
      return `<div class="p" style="left:${sx}px;top:${sy}px">${person(L, { hand: i === 0 && t.st === 'order', mad: (t.st === 'order' || t.st === 'cook') && t.pat < 30 })}</div>`;
    }).join('') : '';
    let mid = '', bub = '', bar = '';
    if (t.st === 'empty') bub = hl ? `<div class="bub y">${tr('seats', t.merged ? 4 : 2)}</div>` : '';
    if (t.st === 'wait') bub = `<div class="bub">${tr('waitN', t.wg.size)}</div>`;
    if (t.st === 'read') bub = `<div class="bub">${tr('bRead')}</div>`;
    if (t.st === 'order') bub = `<div class="bub y">${t.g.vip ? '★ ' : ''}${tr('bOrder')}</div>`;
    if (t.st === 'cook') bub = `<div class="bub">${summary(t.g.order)}</div>`;
    if (t.st === 'eat') { bub = `<div class="bub">${tr('bEat')}</div>`; mid = t.g.order.map(m => food(m)).join(''); }
    if (t.chat && ['read', 'cook', 'eat'].includes(t.st)) bub = `<div class="bub c">${t.chat.txt}</div>`;
    if (t.st === 'kid') { bub = `<div class="bub r">${tr('kidBub')}</div>`; bar = `<div class="bar"><i style="width:${t.kidT / 35 * 100}%;background:#EF4B3A"></i></div>`; }
    if (t.st === 'paid') { bub = `<div class="bub g">${tr('bPaid')}</div>`; mid = `<div class="coin"></div><div class="coin"></div><div class="cash">${rm(t.cash)}</div>`; }
    if (t.st === 'order' || t.st === 'cook') bar = `<div class="bar"><i style="width:${Math.max(0, t.pat)}%;background:${pcol(t.pat)}"></i></div>`;
    if (t.st === 'eat') bar = `<div class="bar"><i style="width:${(1 - t.t / t.eatT) * 100}%;background:#0B7A4E"></i></div>`;
    const kidP = t.st === 'kid' ? `<div class="p kid" style="left:-34px;top:12px">${person(t.kidL)}</div>` : '';
    const smoke = t.smoke ? `<span class="smoke"><i></i><i></i><i></i></span><div class="alertb">${tr('smokeBub')}</div>` : '';
    return `<div class="tb d${S.deco} ${hl} ${TUT === 't' + t.id ? 'tut' : ''} ${t.st === 'kid' ? 'kidT' : ''}" data-t="${t.id}" style="left:${x}px;top:${y}px;height:${h}px">
      ${t.merged ? '<div class="seam"></div>' : ''}<div class="mid">${mid}</div>
      <span class="no">T${t.id}${t.merged ? '+' + partner(t).id : ''}</span>${ppl}${kidP}${smoke}${bub}${bar}${t.g && t.g.vip ? '<span class="vipb">VIP</span>' : ''}${numTag('t' + t.id)}</div>`;
  }).join('');

  $('#cooking').innerHTML = kit.slice(0, 3).map(k => `<div class="tk ${k.done ? 'done' : ''}"><span>T${k.tid}</span>${k.done ? tr('tkReady') : `<div class="pb"><i style="width:${(1 - k.left / k.total) * 100}%"></i></div>`}</div>`).join('') +
    (kit.length > 3 ? `<div class="tk">${tr('more', kit.length - 3)}</div>` : '') + (kit.length ? '' : `<div class="tk">${tr('kitchenFree')}</div>`);
  const ready = kit.filter(k => k.done).length;
  $('#bell').classList.toggle('on', ready > 0);
  $('#bellHud').classList.toggle('on', ready > 0);
  $('#bellTxt').textContent = ready ? `${tr('ready')} ${ready}` : tr('ready');
  $('#bellHudTxt').textContent = ready ? tr('readyN', ready) : tr('noneYet');
  $('#hands').classList.toggle('many', handCap() > 3);
  $('#hands').innerHTML = Array.from({ length: handCap() }, (_, i) => hands[i] ? `<div class="f" title="${hands[i].label}"><span class="fi">${hands[i].order.slice(0, 3).map(m => food(m, 15)).join('')}</span>T${hands[i].tid}</div>` : `<div>${tr('empty')}</div>`).join('');
  $('#tray').innerHTML = hands.map(() => '<i></i>').join('');
  $('#follow').innerHTML = W.follow ? W.follow.people.map(L => person(L, { stand: true })).join('') : '';
  for (const id of ['#bell', '#bellHud']) { const bn = $(id + ' .nums'); if (bn) bn.remove(); $(id).insertAdjacentHTML('beforeend', numTag('bell')); }
  $('#mergeBtn').classList.toggle('on', mergeMode);
  $('#mergeTxt').textContent = mergeMode ? tr('pickTable') : tr('merge');
}
const needsYou = t => t.smoke || ['order', 'paid', 'kid'].includes(t.st) || (t.st === 'cook' && (hands.some(h => h.tid === t.id) || kit.some(k => k.tid === t.id && k.done)));
let EDGE = { L: 0, R: 0 };
function drawScrollBtns() {
  const max = fl.scrollWidth - fl.clientWidth, sl = fl.scrollLeft, vw = fl.clientWidth;
  $('#scrL').classList.toggle('on', sl > 4);
  $('#scrR').classList.toggle('on', sl < max - 4);
  if (!T || !S) return;
  /* off-screen alerts: people waiting at the door, and tables that need you */
  const waiting = V === 0 && sl > 70 ? door.filter(g => !g.res).length : 0;
  const offL = T.filter(t => t.f === V && !t.hidden && needsYou(t) && t.x + 42 < sl + 10);
  const offR = T.filter(t => t.f === V && !t.hidden && needsYou(t) && t.x + 42 > sl + vw - 10);
  const l = [waiting ? tr('edgeWait', waiting) : '', offL.length ? tr('edgeTables', offL.length) : ''].filter(Boolean).join(' · ');
  const r = offR.length ? tr('edgeTables', offR.length) : '';
  $('#edgeL').classList.toggle('on', !!l); $('#edgeL span').textContent = l;
  $('#edgeR').classList.toggle('on', !!r); $('#edgeR span').textContent = r;
  EDGE = { L: waiting ? 0 : offL.length ? Math.max(...offL.map(t => t.x)) - 260 : 0, R: offR.length ? Math.min(...offR.map(t => t.x)) - 260 : 0 };
}

/* ---------- end of day, shop, game over ---------- */
function endDay() {
  S.run = false; setBest(S.money);
  if (dayGot() < target(S.day)) return gameOver(tr('missTarget', S.day, rm(dayGot()), rm(target(S.day))));
  saveGame();
  showShop();
  $('#ovDay').classList.add('on');
}
function showShop() {
  const ups = Object.entries(UPG).map(([k, u]) => {
    const lv = S[k], cost = u.base + lv * u.step, max = lv >= u.max, lk = !max && u.lock && u.lock();
    return `<div class="up"><div style="flex:1"><div style="font-weight:800;font-size:14px">${u.name()}</div>
      <div style="font-size:11px;color:#6B5A45">${typeof u.desc === 'function' ? u.desc(lv) : u.desc}</div>
      <div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'f' : ''}"></i>`).join('')}</div></div>
      <button class="buy" data-up="${k}" ${max || lk || S.money < cost ? 'disabled' : ''}>${max ? tr('max') : lk || rm(cost).replace('.00', '')}</button></div>`;
  }).join('');
  const menu = MENU.map(m => m.d <= S.day ? `<div><span>${food(m, 16)} ${m.n}</span><span style="color:#22B55F">✓</span></div>`
    : m.d === S.day + 1 ? `<div class="nw"><span>${m.n}</span><span style="font-size:10px;color:#B23A22">${tr('tomorrow')}</span></div>`
    : `<div class="lk"><span>${m.n}</span><span style="font-size:10px">${tr('day', m.d)}</span></div>`).join('');
  $('#ovDay').innerHTML = `
    <div style="width:300px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:center"><h2 class="bal" style="margin:0;font-size:28px;line-height:1;white-space:nowrap">${tr('shopTitle')}</h2>
      <span style="background:#FFC93C;color:#0B7A4E;border-radius:999px;padding:3px 10px;font-weight:800;font-size:12px;white-space:nowrap">${tr('targetOk', rm(target(S.day)))}</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">
        <div class="stat"><div>${tr('sFood')}</div><div>${rm(S.earn)}</div></div><div class="stat"><div>${tr('sTips')}</div><div>${rm(S.tips)}</div></div><div class="stat"><div>${tr('sCombo')}</div><div>${rm(S.bonus)}</div></div>
        <div class="stat"><div>VIP</div><div>${S.vips}</div></div>
        <div class="stat"><div>${tr('sServed')}</div><div>${S.served}</div></div><div class="stat"><div>${tr('sAngry')}</div><div>${S.angry}</div></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #3FB47E;padding-top:8px"><span style="font-size:13px;color:#E3FFF1">${tr('walletSaved')}<br><span style="font-size:11px">${tr('nextTarget', S.day + 1, rm(target(S.day + 1)))}</span></span><span class="bal" style="font-size:26px;color:#FFC93C">${rm(S.money)}</span></div>
      <div style="display:flex;gap:8px;margin-top:auto"><button class="big bal" id="nextDay" style="flex:1;padding:0 12px;font-size:19px">${tr('openShop', S.day + 1)}</button><button class="setb" data-set aria-label="${tr('settings')}">${GEAR}</button></div>
    </div>
    <div class="card" style="flex:1;display:flex;flex-direction:column;gap:8px;overflow:auto">
      <div class="bal" style="font-size:20px;color:#0B7A4E;line-height:1">${tr('upgrades')}</div>${ups}
      <div class="bal" style="font-size:20px;color:#0B7A4E;line-height:1;margin-top:4px">Menu</div><div class="menu">${menu}</div>
    </div>`;
  $('#nextDay').onclick = () => { S.day++; reset(false); $('#ovDay').classList.remove('on'); S.run = true; dayToast(); payDebts(); };
  document.querySelectorAll('[data-up]').forEach(b => b.onclick = () => {
    const k = b.dataset.up, cost = UPG[k].base + S[k] * UPG[k].step;
    if (S.money >= cost && S[k] < UPG[k].max && !(UPG[k].lock && UPG[k].lock())) {
      S.money -= cost; S[k]++; if (UPG[k].onBuy) UPG[k].onBuy(); beep(880, .1); saveGame(); showShop();
    }
  });
}
function gameOver(why) {
  S.run = false; setBest(S.money); clearSave(); $('#contBtn').style.display = 'none';
  $('#overTxt').textContent = (why || tr('tooAngry', S.day)) + tr('walletEnd', rm(S.money));
  $('#ovOver').classList.add('on');
}
function start(cont) {
  const sv = cont === true ? loadSave() : null;
  reset(true);
  if (sv && !sv.v && sv.store) sv.store = [0, 3, 8][sv.store]; /* old saves: 10 tables = level 3, 20 tables = level 8 */
  if (sv && sv.store >= 4) sv.floor = 1;
  if (sv) { Object.assign(S, sv); reset(false); } else clearSave();
  S.tut = !sv && !tutSeen(); S.tutSpawned = false; S.tutEnd = 0;
  S.run = true;
  if (S.tut) toast(tr('tutToast'), 2500);
  else if (!sv) { toast(tr('welcome', PROFILE.name || tr('you')), 2200); setTimeout(() => { if (S.run) dayToast(); }, 2300); }
  else dayToast();
  ['#ovStart', '#ovOver', '#ovDay', '#ovChar'].forEach(s => $(s).classList.remove('on'));
  beep(440, .01);
  try { const d = document.documentElement; (d.requestFullscreen ? d.requestFullscreen() : Promise.resolve()).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); } catch (e) {}
}
/* new game: create your waiter first */
function openChar() {
  $('#nameIn').value = PROFILE.name || '';
  drawChar();
  $('#ovChar').classList.add('on');
}
function drawChar() {
  document.querySelectorAll('.chr').forEach(b => {
    b.classList.toggle('on', b.dataset.ct === PROFILE.type);
    b.querySelector('.cpv').innerHTML = waiterSVG(b.dataset.ct, PROFILE.skin, 1.15);
  });
  $('#skins').innerHTML = WSKIN.map(c => `<button data-sk="${c}" class="${c === PROFILE.skin ? 'on' : ''}" style="background:${c}" aria-label="${tr('charSkin')}"></button>`).join('');
  $('#bigpv').innerHTML = waiterSVG(PROFILE.type, PROFILE.skin, 1.7);
}
document.querySelectorAll('.chr').forEach(b => b.addEventListener('click', () => { PROFILE.type = b.dataset.ct; drawChar(); }));
$('#skins').addEventListener('click', e => { const b = e.target.closest('[data-sk]'); if (b) { PROFILE.skin = b.dataset.sk; drawChar(); } });
$('#charGo').addEventListener('click', () => {
  PROFILE.name = $('#nameIn').value.trim().slice(0, 12);
  try { localStorage.setItem('mamakProfile', JSON.stringify(PROFILE)); } catch (e) {}
  drawWaiter(); $('#nameIn').blur();
  start(false);
});
$('#startBtn').addEventListener('click', openChar);
$('#againBtn').addEventListener('click', openChar);
$('#skipTut').addEventListener('click', () => { S.tut = false; S.tutEnd = 0; markTut(); render(); dayToast(); });
$('#contBtn').addEventListener('click', () => start(true));
/* ---------- settings: language + sound ---------- */
const GEAR = $('.setb').innerHTML;
let setFrom = null;
document.addEventListener('click', e => {
  if (!e.target.closest('[data-set]')) return;
  setFrom = $('#ovDay').classList.contains('on') ? 'shop' : $('#ovPause').classList.contains('on') ? 'pause' : 'start';
  applyStatic(); $('#testRow').style.display = TEST_MODE && setFrom !== 'start' ? 'flex' : 'none';
  $('#testSkip').style.display = setFrom === 'shop' ? 'none' : '';
  $('#ovSet').classList.add('on');
});
/* test mode (for testing the game): free money and skipping a day.
   Hidden from players: only shows when the game is opened from a local file, or with ?test in the link */
const TEST_MODE = location.protocol === 'file:' || /[?&#]test\b/.test(location.search + location.hash);
$('#test100').addEventListener('click', () => {
  if (!TEST_MODE) return;
  S.money += 100; toast(tr('testMoney')); SFX.cash(); render();
  if (setFrom === 'shop') showShop();
});
$('#testSkip').addEventListener('click', () => {
  if (!TEST_MODE || setFrom === 'shop') return;
  NOTE = null; $('#note').classList.remove('on'); $('#play').classList.remove('noted');
  S.run = false; S.pause = false; S.tut = false; markTut();
  ['#ovSet', '#ovPause'].forEach(o => $(o).classList.remove('on'));
  setBest(S.money); saveGame(); showShop(); $('#ovDay').classList.add('on');
});
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  LANG = b.dataset.lang;
  try { localStorage.setItem('mamakLang', LANG); } catch (e) {}
  applyStatic(); drawStart(); render();
  if (setFrom === 'shop') showShop();
}));
document.querySelectorAll('[data-snd]').forEach(b => b.addEventListener('click', () => {
  soundOn = b.dataset.snd === '1'; drawSnd(); applyStatic();
  try { localStorage.setItem('mamakSound', soundOn ? 'on' : 'off'); } catch (e) {}
}));
$('#setDone').addEventListener('click', () => $('#ovSet').classList.remove('on'));
function drawStart() {
  applyStatic();
  $('#nameIn').placeholder = tr('namePh');
  drawWaiter();
  const sv = loadSave(), best = getBest();
  $('#contBtn').style.display = sv ? '' : 'none';
  if (sv) { $('#contBtn').textContent = tr('cont', sv.day); $('#startBtn').textContent = tr('newGame'); }
  $('#best').textContent = best ? tr('best', rm(best)) : '';
}
drawStart();

/* ---------- fit the 844x390 stage to any screen ---------- */
let gameScale = 1;
function fit() {
  const sc = gameScale = Math.min(innerWidth / 844, innerHeight / 390);
  $('#game').style.transform = `translate(-50%,-50%) scale(${sc})`;
}
addEventListener('resize', fit); fit();

reset(true);
setInterval(tick, 100);

/* PWA: register the service worker so the game can be installed and played offline */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}

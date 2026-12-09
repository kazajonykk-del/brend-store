/* TREND STORE: qo'shimcha xaridor funksiyalari
   1 ovozli qidiruv, 2 oxirgi qidiruvlar, 3 savatni ulashish, 4 mahsulotni ulashish (havola ochilganda mahsulot ochiladi),
   5 bo'lib to'lash hisobi, 6 o'lcham topish, 7 sevimlilarda narx tushishi, 8 qayta buyurtma, 9 buyurtma kuzatuvi (kuryer bilan),
   10 savat eslatmasi, 11 yetkazish sanasi */
const A7 = {deep: false, drop: null};
const OYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const a7Copy = (url, t) => {
  if (navigator.share) { navigator.share({title: t || 'TREND STORE', url}).catch(() => {}); return; }
  if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Havola nusxalandi'));
  else prompt('Havolani nusxalang:', url);
};
const a7Base = () => location.origin + location.pathname;

/* ---------- 1-2. qidiruv: ovoz va oxirgi so'rovlar ---------- */
const SRCH = 'input[placeholder^="Mahsulot nomini"]';
const a7Hist = () => { try { return JSON.parse(localStorage.a7q || '[]'); } catch (e) { return []; } };
function a7Save(q) {
  q = (q || '').trim();
  if (q.length < 2) return;
  localStorage.a7q = JSON.stringify([q, ...a7Hist().filter(x => x != q)].slice(0, 6));
}
document.addEventListener('change', e => { if (e.target.matches && e.target.matches(SRCH)) { a7Save(e.target.value); a7SearchInject(true); } });
function a7Set(q) {
  const i = $(SRCH);
  if (!i) return;
  i.value = q; S.q = q; grid(); a7Save(q);
}
function a7SearchInject(force) {
  const i = $(SRCH);
  if (!i || S.view != 'shop') return;
  if (force) { const o = $('#a7s'); if (o) o.remove(); }
  if ($('#a7s')) return;
  const h = a7Hist();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const chips = h.map(x => `<button class="chip sm" data-q="${E(x)}" onclick="a7Set(this.dataset.q)">🕘 ${E(x)}</button>`).join('');
  const clr = h.length ? '<button class="chip sm" onclick="localStorage.removeItem(\'a7q\');a7SearchInject(true)">✕ tozalash</button>' : '';
  const mic = SR ? '<button id="a7mic" class="chip sm blue" onclick="a7Voice()">🎤 Ovoz bilan</button>' : '';
  if (!chips && !mic) return;
  i.insertAdjacentHTML('afterend', `<div id="a7s" class="a7s">${mic}${chips}${clr}</div>`);
}
function a7Voice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  const r = new SR(), b = $('#a7mic');
  r.lang = {uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US'}[X.lang] || 'uz-UZ';
  r.interimResults = false;
  b.textContent = '🎤 Tinglayapman…';
  r.onresult = e => a7Set(e.results[0][0].transcript);
  r.onerror = () => toast('Ovozni tushunib bo\'lmadi', 1);
  r.onend = () => { const x = $('#a7mic'); if (x) x.textContent = '🎤 Ovoz bilan'; };
  r.start();
}

/* ---------- 3-4. ulashish ---------- */
function a7ShareCart() {
  if (!S.cart.length) return toast('Savat bo\'sh', 1);
  const q = S.cart.map(c => [c.id, encodeURIComponent(c.size || ''), encodeURIComponent(c.color || ''), c.qty].join('.')).join(',');
  a7Copy(a7Base() + '?cart=' + q, 'Mening savatim');
}
const a7ShareP = id => a7Copy(a7Base() + '?p=' + id, P(id) ? P(id).name : '');
function a7Deep() {
  if (A7.deep || !S.products.length) return;
  A7.deep = true;
  const sp = new URLSearchParams(location.search);
  if (sp.get('cart')) {
    let n = 0;
    sp.get('cart').split(',').forEach(t => {
      const [id, size, color, qty] = t.split('.');
      const p = P(+id);
      if (!p || p.stock < 1) return;
      const sz = decodeURIComponent(size || ''), cl = decodeURIComponent(color || ''), q = Math.max(1, Math.min(p.stock, +qty || 1));
      const c = S.cart.find(x => x.id == p.id && x.size == sz && x.color == cl);
      if (c) c.qty = Math.min(p.stock, c.qty + q); else S.cart.push({id: p.id, size: sz, color: cl, qty: q});
      n++;
    });
    if (n) { save(); bar(); toast('Savat tiklandi: ' + n + ' ta tovar'); setTimeout(cartOpen, 400); }
    history.replaceState(null, '', a7Base());
  } else if (sp.get('p') && P(+sp.get('p'))) {
    setTimeout(() => openP(+sp.get('p')), 300);
    history.replaceState(null, '', a7Base());
  }
}

/* ---------- 5, 6, 11. mahsulot oynasida: yetkazish sanasi, bo'lib to'lash, o'lcham ---------- */
function a7PdInject() {
  const m = $('#md');
  if (!m || m.classList.contains('hide') || typeof D == 'undefined' || !D || !D.p) return;
  const acc = m.querySelector('.pi .acc');
  if (!acc || $('#a7pd')) return;
  const p = D.p, d = new Date();
  d.setDate(d.getDate() + (d.getHours() >= 18 ? 2 : 1));
  const num = p.sizes.length > 1 && p.sizes.every(s => /^\d+$/.test(s));
  const abc = p.sizes.length > 1 && !num;
  const bol = p.price >= 300000 ? `<details class="a7d"><summary>💳 Bo'lib to'lash hisobi</summary><div class="a7r">${[3, 6, 12].map(k => `<span class="chip">${k} oy: <b>${fmt(Math.ceil(p.price / k))}</b> so'm/oy</span>`).join('')}</div><small class="mut">Taxminiy hisob (foizsiz). Haqiqiy shartlarni do'kondan so'rang.</small></details>` : '';
  const olc = (abc || num) ? `<details class="a7d"><summary>📏 O'lchamimni topish</summary><div class="a7r">${num ? '<input id="a7f" type="number" placeholder="Oyoq uzunligi, sm">' : '<input id="a7h" type="number" placeholder="Bo\'y, sm"><input id="a7w" type="number" placeholder="Vazn, kg">'}<button class="chip blue" onclick="a7Size()">Aniqlash</button></div><div id="a7o"></div></details>` : '';
  acc.insertAdjacentHTML('afterend', `<div id="a7pd"><p class="a7e">🚚 Hozir buyurtma bersangiz, <b>${d.getDate()}-${OYLAR[d.getMonth()]}</b> gacha yetkaziladi</p>${bol}${olc}<button class="chip a7sh" onclick="a7ShareP(${p.id})">🔗 Tovarni ulashish</button></div>`);
}
function a7Size() {
  const p = D.p, o = $('#a7o');
  let sz = '';
  if ($('#a7f')) {
    const L = +$('#a7f').value;
    if (L < 15 || L > 35) { o.innerHTML = '<p class="mut">Oyoq uzunligini sm da kiriting (masalan 26).</p>'; return; }
    const want = Math.round((L + 1.5) * 1.5);
    sz = p.sizes.reduce((a, b) => Math.abs(+b - want) < Math.abs(+a - want) ? b : a);
  } else {
    const h = +$('#a7h').value, w = +$('#a7w').value;
    if (h < 120 || h > 220 || w < 30 || w > 200) { o.innerHTML = '<p class="mut">Bo\'y va vaznni to\'g\'ri kiriting.</p>'; return; }
    const ladder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
    let k = w < 50 ? 0 : w < 60 ? 1 : w < 72 ? 2 : w < 84 ? 3 : w < 96 ? 4 : w < 110 ? 5 : 6;
    if (h > 185) k++; else if (h < 160) k--;
    k = Math.max(0, Math.min(ladder.length - 1, k));
    const up = p.sizes.map(s => s.toUpperCase().replace('2XL', 'XXL'));
    let best = -1, dist = 9;
    up.forEach((s, i) => { const j = ladder.indexOf(s); if (j >= 0 && Math.abs(j - k) < dist) { dist = Math.abs(j - k); best = i; } });
    sz = best >= 0 ? p.sizes[best] : '';
  }
  o.innerHTML = sz ? `<p>Sizga taxminan <b>${E(sz)}</b> mos keladi.</p><button class="chip blue" onclick="D.size='${E(sz)}';dm()">${E(sz)} ni tanlash</button><small class="mut"> Hisob taxminiy: erkin kiyim yoqsa kattaroq oling.</small>` : '<p class="mut">Mos o\'lcham topilmadi, o\'lcham jadvaliga qarang.</p>';
}

/* ---------- 7, 10. bosh sahifa: narx tushishi va savat eslatmasi ---------- */
function a7Home() {
  if (S.view != 'shop' || S.q || !$('#stw')) return;
  let wp = {};
  try { wp = JSON.parse(localStorage.a7wp || '{}'); } catch (e) {}
  const drops = [];
  S.wish.forEach(id => {
    const p = P(id);
    if (!p) return;
    if (wp[id] === undefined || p.price > wp[id]) wp[id] = p.price;
    else if (p.price < wp[id]) drops.push({p, was: wp[id]});
  });
  localStorage.a7wp = JSON.stringify(wp);
  let h = '';
  if (drops.length) h += `<div class="a7b"><b>❤ Sevimlilaringiz arzonlashdi</b>${drops.map(x => `<span class="chip" onclick="openP(${x.p.id})">${E(x.p.name)}: <s>${fmt(x.was)}</s> → <b>${fmt(x.p.price)}</b></span>`).join('')}</div>`;
  if (S.cart.length && !sessionStorage.a7n) {
    sessionStorage.a7n = 1;
    h += `<div class="a7b"><b>🛒 Savatingizda ${S.cart.reduce((s, c) => s + c.qty, 0)} ta tovar sizni kutyapti</b><span class="chip blue" onclick="cartOpen()">Savatni ochish</span></div>`;
  }
  const old = $('#a7top');
  if (old) old.remove();
  if (h) $('#stw').insertAdjacentHTML('beforebegin', `<div id="a7top">${h}</div>`);
}

/* ---------- 8, 9. buyurtmalar: kuzatuv va qayta buyurtma ---------- */
function a7Track(o) {
  const reorder = `<div class="a7act"><button class="chip sm blue" onclick="a7Reorder(${o.id})">↻ Qayta buyurtma</button></div>`;
  if (o.status == 'cancel') return '<p class="a7c">Buyurtma bekor qilingan</p>' + reorder;
  const idx = {new: 0, packing: 1, shipping: 2, done: 3}[o.status] || 0;
  const tm = [o.created_at, o.packed_at, o.shipped_at, o.delivered_at].map(v => v ? String(v).slice(11, 16) : '');
  const t = `<div class="a7trk">${['Qabul qilindi', "Yig'ilmoqda", "Yo'lda", 'Yetkazildi'].map((x, i) => `<span class="${i <= idx ? 'on' : ''}"><i></i>${x}${i <= idx && tm[i] ? `<small>${tm[i]}</small>` : ''}</span>`).join('')}</div>`;
  const k = o.status == 'shipping' && o.courier ? `<p class="a7c">🚚 Kuryer: <b>${E(o.courier)}</b>${o.courier_phone ? ` · <a href="tel:+998${E(String(o.courier_phone).replace(/\D/g, '').slice(-9))}">${E(o.courier_phone)}</a>` : ''}</p>` : '';
  return t + k + reorder;
}
function a7Reorder(id) {
  const o = S.orders.find(x => x.id == id);
  if (!o) return;
  let n = 0, miss = [];
  o.items.forEach(i => {
    const p = S.products.find(x => x.name == i.title);
    if (!p || p.stock < 1) { miss.push(i.title); return; }
    const sz = p.sizes.includes(i.size) ? i.size : (p.sizes[0] || ''), cl = p.colors.includes(i.color) ? i.color : (p.colors[0] || '');
    addCart(p, sz, cl, Math.min(i.qty, p.stock));
    n++;
  });
  if (miss.length) toast('Omborda yo\'q: ' + miss.join(', '), 1);
  if (n) setTimeout(cartOpen, 300);
}
(function () {
  const eski = V.orders;
  V.orders = () => {
    const h = eski();
    if (staff()) return h;
    return h.replace(/(<div class="ord"><div class="sp"><b>Buyurtma #(\d+)<\/b><span class="badge[^>]*>[^<]*<\/span><\/div>)/g, (m, a, id) => {
      const o = S.orders.find(x => x.id == id);
      return o ? a + a7Track(o) : m;
    });
  };
})();

/* ---------- savatda: ulashish tugmasi ---------- */
(function () {
  const eski = window.cartOpen;
  window.cartOpen = function () {
    eski.apply(this, arguments);
    const pc = $('#pc');
    if (pc && !$('#a7cs') && S.cart.length) pc.parentNode.insertAdjacentHTML('beforebegin', '<button id="a7cs" class="chip a7sh" onclick="a7ShareCart()">🔗 Savatni ulashish</button>');
  };
})();

(function () {
  const a = window.xAfter;
  window.xAfter = function () {
    a && a.apply(this, arguments);
    try { a7Deep(); a7SearchInject(); a7PdInject(); a7Home(); } catch (e) {}
  };
})();

/* ---------- v22: avtomatik yetkazish: buyurtmalar sahifasi o'zi yangilanadi ---------- */
setInterval(() => {
  try {
    if (typeof S == 'undefined' || !S.user || S.view != 'orders' || document.hidden || (typeof staff == 'function' && staff())) return;
    api('orders').then(o => {
      if (!Array.isArray(o) || !S.orders) return;
      const key = a => a.map(x => x.id + ':' + x.status + ':' + (x.courier || '')).join('|');
      if (key(o) != key(S.orders)) { S.orders = o; render(); }
    }).catch(() => {});
  } catch (e) {}
}, 20000);

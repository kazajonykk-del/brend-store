/* TREND STORE: AI yordamchi tugmasi, AI stilist (obraz tuzish), savat maslahatchisi va bosh sahifadagi AI bloki.
   Server: ai.php?a=stylist va a=cart_ai. AI kaliti bo'lmasa ham stilist oddiy qoida bilan ishlaydi. */
const A6 = {occ: 'Kundalik', max: 0, gender: '', last: []};

// chat oynasining tepasiga "Stilist" tugmasi
(function () {
  const eski = window.aiChatInit;
  window.aiChatInit = function () {
    const bor = !!$('#aicht');
    eski.apply(this, arguments);
    if (!bor && $('#aicht') && !$('#a6top')) {
      $('#aicht .aih').insertAdjacentHTML('beforeend', '<button id="a6top" class="chip sm blue" onclick="aiStylist()">✨ Stilist</button>');
    }
  };
})();
AIQ.push("Obraz tuzib bering", "500 ming so'mga nima olsam bo'ladi?", "Qaysi o'lcham mos keladi?", "Buyurtmam holati qanday?");

/* ---------- AI stilist ---------- */
function aiStylist() {
  const holat = ['Kundalik', 'Ish / ofis', 'Sport', 'Sayohat', "Bayram / to'y", 'Sovuq havo'];
  const pul = [['Cheklanmagan', 0], ['300 ming gacha', 300000], ['700 ming gacha', 700000], ["1,5 mln gacha", 1500000]];
  const kim = ['Erkak', 'Ayol', "Farqi yo'q"];
  const qator = (k, arr) => `<div class="a7r" data-k="${k}">${arr.map((x, i) => {
    const t = Array.isArray(x) ? x[0] : x, v = Array.isArray(x) ? x[1] : x;
    return `<button class="chip${i ? '' : ' blue'}" data-v="${E(String(v))}" onclick="a6Pick(this)">${E(t)}</button>`;
  }).join('')}</div>`;
  A6.occ = holat[0]; A6.max = 0; A6.gender = kim[0];
  modal(`<div class="sp"><h2>✨ AI Stilist</h2><button class="chip" onclick="closeM()">✕</button></div>
  <div class="a7"><p class="mut">Holat va byudjetni tanlang: AI do'kondagi tovarlardan to'liq obraz tuzib beradi.</p>
  <h4>Qayerga kiyiladi?</h4>${qator('occ', holat)}
  <h4>Kim uchun?</h4>${qator('gender', kim)}
  <h4>Byudjet</h4>${qator('max', pul)}
  <input id="a6n" placeholder="Qo'shimcha istak (masalan: qora rang, erkin kesim)">
  <button class="btn" onclick="a6Go()">Obraz tuzish</button><div id="a6o"></div></div>`);
}
function a6Pick(b) {
  const g = b.parentNode;
  g.querySelectorAll('.chip').forEach(x => x.classList.remove('blue'));
  b.classList.add('blue');
  A6[g.dataset.k] = g.dataset.k == 'max' ? +b.dataset.v : b.dataset.v;
}
async function a6Go() {
  const o = $('#a6o');
  o.innerHTML = '<p class="mut">AI obraz tuzmoqda…</p>';
  try {
    const r = await ai('stylist', {occasion: A6.occ, gender: A6.gender, max: A6.max, note: $('#a6n').value, lang: X.lang});
    const it = r.items.filter(x => P(x.id));
    if (!it.length) {
      o.innerHTML = `<p class="mut">${E(r.tip || "Mos obraz topilmadi. Byudjetni oshirib ko'ring.")}</p>`;
      return;
    }
    A6.last = it;
    o.innerHTML = `<h3>${E(r.title || 'Sizga tanlangan obraz')}</h3>` + it.map(x => {
      const p = P(x.id);
      return `<div class="aip" onclick="openP(${p.id})"><i style="background-image:url(img/${p.images[0] || 'none.jpg'})"></i><span><b>${E(p.name)}</b><small>${E(x.role || p.category)} · ${fmt(p.price)} so'm</small></span></div>`;
    }).join('') + `<p><b>Jami: ${fmt(r.total)} so'm</b></p>${r.tip ? `<p class="mut">💡 ${E(r.tip)}</p>` : ''}<button class="btn g" onclick="a6AddAll()">Hammasini savatga</button>`;
  } catch (e) {
    o.innerHTML = `<p class="mut">${E(e.message)}</p>`;
  }
}
function a6AddAll() {
  const kam = [];
  A6.last.forEach(x => {
    const p = P(x.id);
    if (!p) return;
    if (p.sizes.length > 1) kam.push(p.name);
    else addCart(p, p.sizes[0] || '', p.colors[0] || '');
  });
  if (kam.length) toast("O'lcham tanlash kerak: " + kam.join(', '), 1);
}

/* ---------- savatda AI maslahat ---------- */
(function () {
  const eski = window.cartOpen;
  window.cartOpen = function () {
    eski.apply(this, arguments);
    const pc = $('#pc');
    if (pc && !$('#a6c') && S.cart.length) {
      pc.parentNode.insertAdjacentHTML('beforebegin', '<div id="a6c"><button class="btn g a6btn2" onclick="a6Cart()">✨ AI: savatga nima mos keladi?</button></div>');
    }
  };
})();
async function a6Cart() {
  const b = $('#a6c');
  b.innerHTML = '<p class="mut">AI savatni ko\'rib chiqmoqda…</p>';
  try {
    const r = await ai('cart_ai', {cart: S.cart, lang: X.lang});
    const it = r.items.filter(x => P(x.id));
    b.innerHTML = it.length ? `${r.tip ? `<p class="mut">💡 ${E(r.tip)}</p>` : ''}` + it.map(x => {
      const p = P(x.id);
      return `<div class="aip" onclick="openP(${p.id})"><i style="background-image:url(img/${p.images[0] || 'none.jpg'})"></i><span><b>${E(p.name)}</b><small>${fmt(p.price)} so'm</small>${x.reason ? `<em>${E(x.reason)}</em>` : ''}</span></div>`;
    }).join('') : '<p class="mut">Hozircha qo\'shimcha tavsiya yo\'q.</p>';
  } catch (e) {
    b.innerHTML = `<p class="mut">${E(e.message)}</p>`;
  }
}

/* ---------- bosh sahifada AI bloki ---------- */
function a6Chat(t) {
  const c = $('#aicht');
  if (!c) return;
  if (c.classList.contains('hide')) aiChatToggle();
  $('#aiin').value = t;
  aiSend();
}
function a6Inject() {
  if (S.view != 'shop' || S.q || S.cat != 'Barchasi' || $('#a6h') || !A5.st) return;
  const anchor = $('#stw');
  if (!anchor) return;
  anchor.insertAdjacentHTML('beforebegin', `<div id="a6h"><h3 class="t">✨ AI yordamchi</h3><div class="a6g">
    <button class="a6t" onclick="aiStylist()"><b>AI Stilist</b><small>To'liq obraz tuzib beradi</small></button>
    <button class="a6t" onclick="aiChatToggle()"><b>AI konsultant</b><small>Savolingizga javob</small></button>
    <button class="a6t" onclick="a6Chat(&quot;Sovg'a tanlashga yordam bering&quot;)"><b>Sovg'a tanlash</b><small>Kimga va qancha?</small></button>
    <button class="a6t" onclick="var f=document.querySelector('#aisr input');f?f.click():aiChatToggle()"><b>Rasm bilan qidirish</b><small>Suratdan o'xshashini topadi</small></button></div></div>`);
}
(function () {
  const a = window.xAfter;
  window.xAfter = function () {
    a && a.apply(this, arguments);
    try { a6Inject(); } catch (e) {}
  };
})();

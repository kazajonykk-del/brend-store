/* v23: Telegram Mini App. Faqat Telegram ichida ochilganda ishlaydi (oddiy brauzerda hech narsa qilmaydi). */
(function () {
  const tg = window.Telegram && Telegram.WebApp;
  if (!tg || !tg.initData) return;
  document.documentElement.classList.add('in-tg');
  const st = document.createElement('style');
  st.textContent = '.in-tg #bar{display:none!important}.in-tg #xfab{bottom:90px}';
  document.head.appendChild(st);

  try {
    tg.ready(); tg.expand();
    if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
    const m = (getComputedStyle(document.body).backgroundColor || '').match(/\d+/g);
    if (m && m.length >= 3) {
      const hex = '#' + m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('');
      tg.setHeaderColor && tg.setHeaderColor(hex); tg.setBackgroundColor && tg.setBackgroundColor(hex);
    }
  } catch (e) {}

  const hap = (t) => { try { tg.HapticFeedback && tg.HapticFeedback.impactOccurred(t || 'light'); } catch (e) {} };

  /* 1. Telegram orqali avtomatik kirish (server initData imzosini tekshiradi) */
  async function login() {
    await new Promise(r => { const t = setInterval(() => { if (S.products && S.products.length) { clearInterval(t); r(); } }, 150); });
    try {
      const r = await api('tg_login', { initData: tg.initData });
      if (r && r.user) {
        if (/^tg\d+$/.test(r.user.phone || '')) r.user.phone = ''; // telefonni mijoz o'zi kiritadi
        S.user = r.user;
        try { S.orders = await api('orders'); } catch (e) {}
        render();
        const sp = (tg.initDataUnsafe && tg.initDataUnsafe.start_param) || r.start || '';
        const mp = /^p(\d+)$/.exec(sp), v = new URLSearchParams(location.search).get('v');
        if (mp && P(+mp[1])) setTimeout(() => openP(+mp[1]), 300);
        else if (v == 'orders') go('orders');
      }
    } catch (e) {}
  }
  login();

  /* 2. Telegramning pastki asosiy tugmasi = savat / buyurtma berish */
  let mode = 'cart';
  tg.MainButton.onClick(() => { hap('medium'); if (mode == 'order') order(); else cartOpen(); });
  tg.BackButton.onClick(() => { hap(); if (!$('#md').classList.contains('hide')) closeM(); else if (S.view != 'shop') go('shop'); });
  function sync() {
    try {
      const open = !$('#md').classList.contains('hide'), n = cnt();
      (open || S.view != 'shop') ? tg.BackButton.show() : tg.BackButton.hide();
      if (!n || (open && !document.querySelector('#on'))) { tg.MainButton.hide(); return; }
      const sum = fmt(sub() - disc()) + " so'm";
      mode = open ? 'order' : 'cart';
      tg.MainButton.setText(open ? 'Buyurtma berish · ' + sum : '🛒 Savat · ' + n + ' ta · ' + sum);
      tg.MainButton.show();
    } catch (e) {}
  }
  setInterval(sync, 400);

  /* 3. Savatga qo'shilganda tebranish */
  if (typeof addCart == 'function') { const _a = addCart; window.addCart = function () { const r = _a.apply(this, arguments); hap('light'); return r; }; }
})();

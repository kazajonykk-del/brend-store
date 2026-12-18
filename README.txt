TREND STORE: sayt (PHP + MySQL)

1. XAMPP da Apache va MySQL ni yoqing.
2. Bu papkani C:\xampp\htdocs\trendstore ichiga joylang.
3. phpMyAdmin da "brendstore" bazasi bor (bo'sh bo'lsa ham yetadi).
4. Brauzerda oching: http://localhost/trendstore/setup.php
   Jadvallar va 18 ta mahsulot avtomatik yaratiladi (yoki database.sql ni phpMyAdmin > Import orqali yuklang).
5. Sayt: http://localhost/trendstore/index.html
   Admin: telefon 901234567, parol admin123
6. Baza sozlamalari config.php da (standart: root, parolsiz, brendstore).
7. Tayyor bo'lgach setup.php ni o'chiring va admin parolini almashtiring.
Promokodlar: VIP10 (-10%), SALE20000 (-20 000 so'm)

--- v4: yangi imkoniyatlar ---
Yangi fayl: extras.js. Sozlamalar uning boshidagi CFG da: free (bepul yetkazish chegarasi), tg (Telegram admin username), phone (qo'ng'iroq raqami), warrantyDays.
Bazaga "reviews" jadvali qo'shildi (api.php o'zi ham yaratadi, database.sql da ham bor).
Til: index.html?lang=uz|ru|en yoki tepadagi UZ/RU/EN tanlagich.

--- v5 ---
extras2.js boshidagi CF2: brendlar ro'yxati (marquee), video, Click/Payme kalitlari. config.php: TG_TOKEN va TG_CHAT (Telegram xabarnoma).
Video: video/promo.webm va promo.mp4 (o'zingiznikiga almashtiring). Sayt birinchi bosilganda chiqadi (sessiyada bir marta).
PWA: manifest.json, sw.js, icon.svg (http/https da ishlaydi).

--- v7: admin panel ---
admin.html: alohida panel (boshqaruv, buyurtmalar, tovarlar, ombor, hisobotlar, sotuvchilar, mijozlar, bannerlar, promokodlar, sharhlar, sorovlar, sozlamalar).
Sozlamalardagi telefon, Telegram, ish vaqti, bepul yetkazish chegarasi va brendlar saytga avtomatik tasir qiladi.
Yangi jadvallar (promos, settings) api.php tomonidan ozi yaratiladi.

--- v8: yangi imkoniyatlar ---
extras3.js + qrcode.js (sayt), admin.html (grafik):
1. Zakazdan keyin "Kvitansiya va Chekni yuklab olish" oynasi: haqiqiy QR, PDF/Chop etish, PNG yuklash.
2. Admin > Buyurtmalar va Ombor tepasida jonli haftalik tushum va eng ko'p sotilganlar grafigi (4 soniyada yangilanadi).
3. Zakaz berishda ro'yxatdan o'tish sharti + "1 bosishda Demo Mijoz" (tel 909990000, parol demo123).
4. Mahsulot oynasida AI o'lcham maslahatchisi (bo'y va vazn bo'yicha).
5. Buyurtmalarim sahifasida progress-bar va burchakda jonli xarid bildirishnomalari.
6. Tepada o'ngda "Mobile / Web" tugmasi: saytni 390px telefon ramkasida ko'rsatadi.

--- v9 ---
XATO TUZATILDI: "Server javobi xato" (buyurtma berishda). Sabab: api.php 'order' ichida tranzaksiya paytida CREATE TABLE (xt()) chaqirilib, MySQL tranzaksiyani avtomatik yopib yuborgan. Endi xt() tranzaksiyadan OLDIN chaqiriladi, rollBack/commit himoyalangan.
Yangi fayl: extras4.js (index.html ga ulangan, sw.js keshiga qo'shilgan).
1. Mahsulot oynasida "Oldi / Orqasi" rakurs tugmalari (2+ rasmli mahsulotlarda).
2. Savatda o'lcham va rangni o'sha yerning o'zida o'zgartirish (bir xil bo'lsa birlashadi), son +/- avvalgidek.
3. Buyurtmalarim: "Yangi" holatdagi zakazni bekor qilish -> ombor avtomatik qaytadi (api: order_cancel).
4. Ombor (sayt va admin): "Faqat kam qolganlar (≤ 3 dona)" filtri; Ombor CSV va Buyurtmalar CSV (Excelda ochiladi). Admin > Tovarlar da ham filtr bor.
5. Demo tozalash: sayt Ombor sahifasida va Admin > Sozlamalar > "Reset Demo Data" (api: reset_demo): buyurtmalar, sharhlar, so'rovlar, Demo Mijoz o'chadi, ombor qoldig'i boshlang'ich holatga qaytadi.
Qo'shimcha: extras3.js dagi AI o'lcham maslahatchisi ko'rinmayotgan edi (window.D xatosi) - tuzatildi.

--- v10: AI funksiyalar ---
Yangi fayllar: ai.php (server), extras5.js (sayt). O'zgargan: config.php, api.php, admin.html, database.sql, setup.php, style.css, index.html, sw.js.
1. config.php da AI_KEY ni to'ldiring (Gemini: aistudio.google.com/apikey, bepul limit bor; yoki AI_PROVIDER='openai' + AI_MODEL='gpt-4o-mini').
   Virtual try-on uchun FASHN_KEY (fashn.ai). Kalit bo'sh bo'lsa, tegishli tugmalar saytda ko'rinmaydi.
   Agar hosting API ga ulana olmasa, AI_BASE ga proksi manzilini yozing.
2. Baza avtomatik yangilanadi (products: status, seller_id, tags, descr_ru, mod_note; ai_usage jadvali). Eski bazada setup.php ni qayta oching.
3. Sotuvchi: admin.html > "Mening tovarlarim" > nom, narx, rasm. AI tavsif (uz/ru), teg, kategoriya yozadi va rasmni tekshiradi:
   - hammasi yaxshi + avto-tasdiqlash yoqiq  -> status active (darhol saytda)
   - fon toza emas / suv belgisi / AI ishlamadi / qo'lda tasdiqlash yoqiq -> pending (admin: "Moderatsiya")
   - taqiqlangan narsa yoki xira rasm -> rejected (rasm serverda saqlanmaydi)
   Avto-tasdiqlash: admin > Sozlamalar.
4. Admin > Tovarlar > Yangi tovar: "AI yozib bersin" tugmasi.
5. Sayt: AI konsultant (💬, matn va 🎤 ovoz), "Rasm orqali qidirish", "Siz uchun tavsiyalar", mahsulot oynasida "Bu bilan yaxshi mos keladi" va "Virtual kiyib ko'rish" (kurtka, hoodie, shim, futbolka, sport kiyimlari).
6. Xarajat nazorati: ai.php dagi kunlik limitlar config.php > AI_LIMITS.
Eslatma: yetkazib berish narxlari ai.php > storeInfo() ichida extras.js dagi REG bilan bir xil saqlanishi kerak.

--- v11: AI boshqaruvchi, rollar, yangi dizayn ---
Yangi fayllar: agent.php (AI agent), theme.css (yangi ko'rinish). O'zgargan: ai.php, api.php, admin.html, extras5.js, app.js, config.php, index.html.
ROLLAR (admin.html bitta panel, menyu rolga qarab o'zgaradi):
  admin   = texnik: Tizim (tekshiruv, AI ulanishi), Sozlamalar, Bannerlar, Xodimlar. Biznes ishlarini AI va boss qiladi.
  boss    = egasi: AI markaz, boshqaruv paneli, hisobotlar, tovarlar, narx qarorlari, xodimlar (menejer/sotuvchi qo'shadi), AI mustaqillik darajasi.
  manager = operator: AI markaz (narxdan tashqari takliflar), buyurtmalar (holat), moderatsiya, ombor, sharhlar, mijozlar.
  seller  = sotuvchi: faqat o'z tovarlari va o'z tovarlari bor buyurtmalar; tannarxni ko'rmaydi.
  Birinchi kirish: admin (901234567 / admin123, DARHOL almashtiring) > Xodimlar > Boss qo'shing. Boss o'z jamoasini o'zi qo'shadi.
AI BOSHQARUVCHI (agent.php, "AI markaz"):
  O'zi bajaradi (qaytarib bo'ladi): sotuvchi tovarini tekshirib chiqarish/rad etish, spam va haqoratli sharhni yashirish.
  Faqat taklif qiladi (xodim tasdiqlaydi): chegirma (faqat boss), qayta buyurtma, 24 soatdan oshgan buyurtmalar, salbiy sharhga javob.
  Kunlik xulosa (Telegramga ham boradi, TG_TOKEN/TG_CHAT to'ldirilsa), boss uchun "AI bilan suhbat" (biznes savollari).
  Ishga tushishi: panel ochilganda (soatiga bir marta) yoki cron: */30 * * * * curl -s "https://SAYT/ai.php?a=agent_run&token=AGENT_TOKEN"
  Rejim: AI markaz > "AI qanchalik mustaqil ishlasin?" (0 o'chiq, 1 faqat taklif, 2 xavfsiz ishlarni o'zi qiladi).
KARTALARDA AI: sayt kartasida "AI maslahat" (tovar haqida, o'lcham, savol berish tugmalari), admin tovar/buyurtma/sharh kartasida "✦ AI" (tahlil, tayyor xabar, tavsifni qo'llash).
KO'RINISH: theme.css style.css dan keyin ulangan. Eski ko'rinishga qaytish uchun index.html dan theme.css qatorini olib tashlang.
Tizim > "AI ulanishini tekshirish" tugmasi kalit va model nomini sinaydi. Xato bo'lsa config.php > AI_MODEL ni yangilang.
XAVFSIZLIK: kalitlarni faqat config.php da saqlang, api.php yoki JS ichiga yozmang. Ochiq joyga tushgan kalitni darhol almashtiring.

--- v12: liquid glass + sotuvchilar ---
glass.css (index.html va admin.html ga ulangan): kartochkalar, oynalar, AI chat va admin kartalari "suyuq shisha" ko'rinishida (xira orqa fon, yaltiroq chekka, hover da yorug'lik chizig'i, tungi/kunduzgi rejim). Olib tashlash: <link ... glass.css> qatorini o'chiring.
Sotuvchilar: setup.php endi demo boshliq, menejer va 3 sotuvchi yaratadi va tovarlarni kategoriya bo'yicha ularga taqsimlaydi; saytdagi kartada sotuvchi nomi ko'rinadi.
  Boshliq 901111111/boss123, Menejer 902222222/manager123, Sotuvchilar 903333333 (Sardor Kiyim), 904444444 (Dilnoza Style), 905555555 (Aziz Sport) / seller123.
AI: `.env` fayli > AI_KEY to'ldirilgan, model gemini-3.5-flash-lite (eski gemini-2.5-flash yangi foydalanuvchilarga yopilgan). Admin > Tizim > "AI ulanishini tekshirish".

--- v13: iPhone uslubidagi liquid glass ---
glass.css qayta yozildi: butun sayt va admin panel (kartochkalar, nav, pastki menyu, tugma, chip, input, oyna, chat, footer, jadval) shisha ko'rinishida; iOS ko'k rangi, SF shrifti, spring animatsiya, mobil pastki-oyna (bottom sheet), tungi/kunduzgi rejim, AI tugmalarida rangli yorug'lik.

--- v14 ---
Karton/qog'ozga o'xshash ko'rinish olib tashlandi: polaroid ramkali rasmlar, qiyshiq teglar, qattiq soyalar, qora chiziqlar, tekis rangli slaydlar. Slaydlar endi gradient shisha, rasmlar yumaloq va yengil soyali (glass.css oxirida).

--- v15: omborchi va kuryer rollari ---
Rollar: admin (texnik) | boss (egasi) | manager (operator) | seller (o'z tovari) | omborchi (tovar qabul qiluvchi) | kuryer (yetkazuvchi) | customer.
Omborchi: «Tovar qabul qilish» sahifasi: tovarni tanlab nechta kelganini, kimdan kelganini yozadi, ombor avtomatik ko'payadi va kirim jurnalga tushadi (kim, qachon, nechta). Tez tugayotgan tovarlar tepada chiqadi.
Kuryer: «Yetkazish» sahifasi: menejer buyurtmani «Yo'lda» qilgach u yerda chiqadi; kuryer «Olaman» deydi, mijozga qo'ng'iroq qiladi, xaritada manzilni ochadi, «Yetkazildi» bosadi. Bugungi yig'ilgan naqd summa ko'rinadi. Menejer/boss kuryerni o'zi ham tayinlay oladi.
Demo: Omborchi 906666666/ombor123; Kuryerlar 907777777 va 908888888 / kuryer123.
Xodim qo'shish: Xodimlar sahifasi (admin hammasini, boss menejer/sotuvchi/omborchi/kuryerni qo'shadi). Bazani yangilash uchun setup.php ni qayta oching.

--- Kalitlar (.env) ---
Barcha kalitlar (AI_KEY, TG_TOKEN, FASHN_KEY, DB_PASS...) FAQAT .env faylida turadi. .env GitHub ga chiqmaydi (.gitignore), saytdan ochilmaydi (.htaccess).
Yangi kompyuter/hosting: .env.example ni .env nomiga ko'chiring va qiymatlarni yozing. Hostingga .env ni qo'lda (FTP) yuklang.

--- v16: har rol uchun alohida sahifa ---
Hamma bitta admin panelga kirmaydi. Har kim o'z sahifasidan kiradi (noto'g'ri sahifadan kirsa, o'zining sahifasiga o'tkazib yuboriladi):
  admin.html      Admin (faqat sayt): Tizim, Xodimlar, Bannerlar, Sozlamalar
  boss.html       Boss va menejer: AI markaz, buyurtmalar, tovarlar, ombor, hisobotlar, mijozlar, kuryer tayinlash va h.k.
  sotuvchi.html   Sotuvchi: Mening tovarlarim, buyurtmalar, ombor
  omborchi.html   Omborchi (tovar qabul qiluvchi): Tovar qabul qilish, ombor. Vitrinaga havola yo'q
  kuryer.html     Kuryer: faqat yetkazish buyurtmalari (vitrinasiz, yon menyusiz, 30 soniyada o'zi yangilanadi, parolni almashtirish tugmasi bor)
Umumiy kod: panel.js, panel.css, panel2.css. Yangi sahifa qo'shish: kuryer.html ni nusxalab window.PANEL ichidagi roles va pages ni o'zgartiring.
Saytdagi (vitrina) "Panel" tugmasi endi har bir xodimni faqat o'z paneliga olib boradi, admin paneliga emas.

--- v17: kirish ---
Xodimlar setup.php ni ochmaydi. Kirish yo'llari:
  1) kirish.html (do'kon pastidagi "Xodimlar kirishi" havolasi): telefon va parol, keyin o'z sahifasi o'zi ochiladi.
  2) Do'kondagi oddiy "Kirish" oynasidan kirsa ham xodim o'z paneliga o'tadi (xaridor do'konda qoladi).
  3) To'g'ridan-to'g'ri o'z sahifasi (kuryer.html va h.k.): noto'g'ri sahifa bo'lsa ham o'zinikiga o'tkaziladi.
setup.php faqat bazani birinchi marta yaratish uchun. Demo hisoblar localhost da o'zi yaratiladi (config.php); hostingda xodimni admin/boss "Xodimlar" sahifasida qo'shadi. O'chirish: .env da DEMO_STAFF=0.

Kuryer va omborchi do'kon (vitrina) sahifasini umuman ko'rmaydi: login qilishi bilan yoki do'kon sahifasini ochishi bilan o'z sahifasiga o'tkaziladi. Boshqa xodimlar login qilganda o'z paneliga o'tadi.

Hamma xodimlar (admin, boss, menejer, sotuvchi, omborchi, kuryer) uchun vitrina yo'q: login qilishi bilan yoki do'kon sahifasini ochishi bilan o'z sahifasiga o'tkaziladi, panellarda «Saytga qaytish» havolasi ham yo'q. Faqat xaridorlar do'konni ko'radi.

--- v20: AI rivojlantirildi ---
- AI tugmasi (pastki chapda «✨ AI yordamchi») endi har doim ko'rinadi; AI kaliti ulanmagan bo'lsa chat shuni aytadi (.env > AI_KEY).
- AI Stilist: holat (kundalik, ish, sport...), kim uchun va byudjetni tanlaysiz, AI do'kondagi tovarlardan to'liq obraz tuzadi, jami narxni hisoblaydi. Byudjetdan oshmaydi. AI kalitsiz ham oddiy qoida bilan ishlaydi (extras6.js, ai.php?a=stylist).
- Savatda «AI: savatga nima mos keladi?» tugmasi (ai.php?a=cart_ai).
- Bosh sahifada «AI yordamchi» bloki: Stilist, konsultant, sovg'a tanlash, rasm bilan qidirish.
- Chatda tez savollar kengaytirildi (obraz, byudjet, o'lcham, buyurtma holati) va tepada «Stilist» tugmasi bor.

--- v21: yana 15 ta funksiya ---
Xaridor (extras7.js): 1 ovozli qidiruv, 2 oxirgi qidiruvlar, 3 savatni ulashish (havola bilan tiklanadi), 4 mahsulotni ulashish (havola ochilsa mahsulot ochiladi),
 5 bo'lib to'lash hisobi, 6 o'lcham topish (bo'y/vazn yoki oyoq uzunligi), 7 sevimlilarda narx tushganda xabar, 8 qayta buyurtma,
 9 buyurtma kuzatuvi (Qabul qilindi / Yo'lda / Yetkazildi, yo'lda bo'lsa kuryer ismi va telefoni), 10 savat eslatmasi, 11 taxminiy yetkazish sanasi.
Panellar: 12 Kuryer hisoboti (boss/menejer: kuryerlar bo'yicha yetkazish va yig'ilgan naqd), 13 Inventarizatsiya (omborchi: haqiqiy sanoq bilan omborni tenglash, farq jurnalga yoziladi),
 14 Mening savdoim (sotuvchi: tushum va sotilgan soni), 15 Tez tugayotgan tovarlar ro'yxatini chop etish (omborchi).

--- v22: avtomatik yetkazish ---
Yangi fayl: auto.php. Holatlar: Qabul qilindi -> Yig'ilmoqda -> Yo'lda -> Yetkazildi (Uzum Market kabi).
Tizim vaqt bo'yicha o'zi o'tkazadi (cron shart emas: buyurtmalar ochilganda tekshiriladi). Sozlamalar: admin > Sozlamalar > Avtomatik yetkazish
  (yig'ilishgacha 10 daqiqa, yo'lgacha 30 daqiqa, yetkazildi: kuryer bosadi yoki demo uchun daqiqa qo'ying). "Yo'lda" bo'lganda eng kam band kuryerga o'zi tayinlanadi.
Mijoz "Buyurtmalarim" sahifasi har 20 soniyada o'zi yangilanadi, har bosqich vaqti ko'rinadi.
Ixtiyoriy cron: */5 * * * * curl -s "https://SAYT/api.php?a=auto_run&token=AGENT_TOKEN" (sayt ochilmagan paytda ham ishlashi uchun).
Baza o'zi yangilanadi (status ENUM + packed_at, shipped_at). Eski bazada hech narsa qilish shart emas.

--- v23: Telegram Mini App ---
Yangi fayllar: bot.php (webhook), tgbot.php (yordamchilar), tg.js (Mini App ichidagi interfeys).
O'rnatish (faqat https saytda ishlaydi):
 1) BotFather: tokenni oling (agar tokenni birovga ko'rsatgan bo'lsangiz /revoke qiling). Tokenni FAQAT .env ga yozing: TG_TOKEN=...
 2) .env ga yozing: SITE_URL=https://sizning-sayt.uz   va   AGENT_TOKEN=uzun_maxfiy_qator
 3) Brauzerda bir marta oching: https://sizning-sayt.uz/bot.php?setup=1&key=AGENT_TOKEN
    (webhook, "Do'kon" menyu tugmasi va /start /orders /help buyruqlari o'rnatiladi)
 4) Botga /start yozing: "Do'konni ochish" tugmasi chiqadi.
Mini App ichida: Telegram orqali avtomatik kirish (imzo serverda tekshiriladi), pastki "Savat · N ta · summa" tugmasi
 (savatda "Buyurtma berish"), orqaga tugmasi, tebranish, buyurtma holati o'zgarganda mijozga Telegramda xabar.
Tovar havolasi: https://t.me/BOT_USERNAME/APP_NOMI?startapp=p12  (12 = tovar id) tovarni to'g'ridan-to'g'ri ochadi.
Telegram Web (brauzer) ichida kirish ishlamasa: .env ga COOKIE_SAMESITE_NONE=1 (faqat https).

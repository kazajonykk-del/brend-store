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

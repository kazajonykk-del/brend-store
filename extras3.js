/* TREND STORE v8: kvitansiya+QR, auth gate, o'lcham maslahatchisi, buyurtma kuzatuvchisi, jonli bildirishnoma, mobile almashtirgich */
const EMB=window.self!==window.top;
/* ---------- 1. Kvitansiya + QR ---------- */
function qrSvg(t,px){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+4},${r+4}h1v1h-1z`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+8} ${n+8}" width="${px}" height="${px}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
const rcpQR=r=>`TREND STORE|Zakaz #${r.id}|${r.total} so'm|${r.phone||''}|${location.origin}${location.pathname}?order=${r.id}`;
function rcpHtml(r){const sub=r.items.reduce((s,i)=>s+i.price*i.qty,0),dis=Math.max(0,sub-r.total);
return `<div class="rcp" id="rcp"><h2>TREND STORE</h2><p class="c">Kvitansiya / Chek</p><p class="c"><b>Zakaz #${r.id}</b> · ${new Date().toLocaleString('ru-RU')}</p><hr>
<p><b>Mijoz:</b> ${E(r.name||(S.user&&S.user.name)||'')}<br><b>Tel:</b> ${E(r.phone||'')}<br><b>Manzil:</b> ${E(r.addr||'')}</p><hr>
<table>${r.items.map(i=>`<tr><td>${E(i.title)}<br><small>${E(i.size||'')} ${E(i.color||'')} × ${i.qty}</small></td><td class="r">${fmt(i.price*i.qty)}</td></tr>`).join('')}</table><hr>
<table><tr><td>Oraliq jami</td><td class="r">${fmt(sub)}</td></tr><tr><td>Chegirma</td><td class="r">−${fmt(dis)}</td></tr><tr><td><b>JAMI</b></td><td class="r"><b>${fmt(r.total)} so'm</b></td></tr></table><hr>
<div class="c qrw">${qrSvg(rcpQR(r),150)}</div><p class="c"><small>QR-kodni skanerlang · Xaridingiz uchun rahmat!</small></p></div>`}
function xReceipt(){const r=X.rcp;if(!r)return;
modal(`<div class="sp"><h2>Kvitansiya va Chekni yuklab olish</h2><button class="chip" onclick="closeM()">✕</button></div><div class="rcpw">${rcpHtml(r)}</div><div class="opts" style="justify-content:center;margin-top:12px"><button class="btn" style="width:auto" onclick="rcpPrint()">PDF / Chop etish</button><button class="btn" style="width:auto;background:var(--gr);color:#052e1b" onclick="rcpPng()">Rasm (PNG) sifatida yuklash</button></div>`)}
function rcpPrint(){const r=X.rcp,w=open('','_blank');if(!w)return toast("Oynaga ruxsat bering",1);
w.document.write(`<!doctype html><meta charset="utf-8"><title>Chek #${r.id}</title><style>body{font:14px Arial;max-width:380px;margin:20px auto;color:#000}h2{margin:0;text-align:center}td{padding:4px 0}.r{text-align:right}.c{text-align:center}hr{border:0;border-top:1px dashed #999}table{width:100%}</style>${rcpHtml(r)}<script>onload=()=>setTimeout(print,300)<\/script>`);w.document.close()}
function rcpPng(){const r=X.rcp,W=420,pad=24,rows=r.items.length,H=330+rows*46+190,cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const g=cv.getContext('2d');g.scale(2,2);
g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#000';g.textAlign='center';g.font='bold 24px Arial';g.fillText('TREND STORE',W/2,40);g.font='14px Arial';g.fillText('Kvitansiya / Chek',W/2,62);g.font='bold 15px Arial';g.fillText('Zakaz #'+r.id+' · '+new Date().toLocaleString('ru-RU'),W/2,84);
let y=106;const line=()=>{g.strokeStyle='#999';g.setLineDash([4,3]);g.beginPath();g.moveTo(pad,y);g.lineTo(W-pad,y);g.stroke();y+=20};line();
g.textAlign='left';g.font='14px Arial';[['Mijoz: '+(r.name||(S.user&&S.user.name)||'')],['Tel: '+(r.phone||'')],['Manzil: '+(r.addr||'')]].forEach(a=>{g.fillText(a[0].slice(0,48),pad,y);y+=20});line();
r.items.forEach(i=>{g.textAlign='left';g.font='14px Arial';g.fillText(String(i.title).slice(0,32),pad,y);g.font='12px Arial';g.fillStyle='#555';g.fillText(`${i.size||''} ${i.color||''} × ${i.qty}`,pad,y+16);g.fillStyle='#000';g.font='14px Arial';g.textAlign='right';g.fillText(fmt(i.price*i.qty),W-pad,y);y+=42});line();
const sub=r.items.reduce((s,i)=>s+i.price*i.qty,0);const kv=(a,b,bo)=>{g.font=(bo?'bold ':'')+'15px Arial';g.textAlign='left';g.fillText(a,pad,y);g.textAlign='right';g.fillText(b,W-pad,y);y+=22};
kv('Oraliq jami',fmt(sub));kv('Chegirma','−'+fmt(Math.max(0,sub-r.total)));kv('JAMI',fmt(r.total)+" so'm",1);y+=4;line();
const img=new Image();img.onload=()=>{g.drawImage(img,W/2-80,y,160,160);g.textAlign='center';g.font='12px Arial';g.fillStyle='#000';g.fillText("Xaridingiz uchun rahmat!",W/2,y+182);
const a=document.createElement('a');a.download='chek-'+r.id+'.png';a.href=cv.toDataURL('image/png');a.click();toast('PNG yuklandi')};
img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(qrSvg(rcpQR(r),320))}
/* zakaz tasdiqlangach kvitansiya oynasi darhol ochiladi */
(function(){const o=window.xAfterOrder;window.xAfterOrder=function(r){o(r);setTimeout(xReceipt,0)}})();
/* ---------- 3. Auth gate + demo mijoz ---------- */
(function(){const ao=window.authOpen;window.authOpen=function(m){ao(m);const f=document.querySelector('.af');if(f&&!$('#demoBtn'))f.insertAdjacentHTML('beforeend',`<button type="button" id="demoBtn" class="chip blue" style="width:100%;margin-top:10px" onclick="demoLogin()">⚡ 1 bosishda Demo Mijoz</button>`)};
const ol=window.load;window.load=async function(){await ol();if(X.pend&&S.user&&S.cart.length){X.pend=0;setTimeout(cartOpen,200)}}})();
const demoLogin=()=>run(async()=>{const d={phone:'998909990000',pass:'demo123',name:'Demo Mijoz',address:'Toshkent, Chilonzor'};
try{S.user=(await api('login',d)).user}catch(e){S.user=(await api('register',d)).user}
closeM();toast('Xush kelibsiz, Demo Mijoz');await load();render()});
/* ---------- 4. AI o'lcham maslahatchisi ---------- */
function sgRec(h,w,sizes){if(!h||!w)return null;const bmi=w/((h/100)**2);let i=w<58?0:w<70?1:w<82?2:3;if(h>=186)i++;else if(h<165)i--;if(bmi>=28)i++;else if(bmi<18.5)i--;i=Math.max(0,Math.min(3,i));
const L=['S','M','L','XL'];const have=L.filter(x=>sizes.includes(x));if(!have.length)return null;if(sizes.includes(L[i]))return L[i];return have.reduce((b,x)=>Math.abs(L.indexOf(x)-i)<Math.abs(L.indexOf(b)-i)?x:b)}
function sgCalc(){const h=+$('#sgh').value,w=+$('#sgw').value,r=sgRec(h,w,D.p.sizes);X.sg={h:$('#sgh').value,w:$('#sgw').value};const b=$('#sgr');
if(!r){b.innerHTML='<small class="mut">Bo\'y (sm) va vaznni (kg) kiriting</small>';return}
const k=D.p.sizes.indexOf(r);b.innerHTML=`<span class="tg c">AI tavsiyasi</span> Sizga <b style="font-size:20px;color:var(--cy)">${r}</b> o'lcham mos keladi <button class="chip sm blue" onclick="xSize(${k})">Tanlash</button>`}
function sgInject(){if(typeof D=='undefined'||!D||!D.p||$('#sg')||!['S','M','L','XL'].some(x=>D.p.sizes.includes(x)))return;const g=document.querySelector('.szg');if(!g)return;const s=X.sg||{h:'',w:''};
g.parentElement.insertAdjacentHTML('beforeend',`<div id="sg" class="sg"><b>🤖 AI o'lcham maslahatchisi</b><div class="sgi"><input id="sgh" type="number" placeholder="Bo'y, sm" value="${E(s.h)}" oninput="sgCalc()"><input id="sgw" type="number" placeholder="Vazn, kg" value="${E(s.w)}" oninput="sgCalc()"></div><div id="sgr"></div></div>`);if(s.h&&s.w)sgCalc()}
/* ---------- 5. Buyurtma kuzatuvchisi + jonli bildirishnoma ---------- */
const TRK=[['new','Qabul qilindi'],['packing',"Yig'ilmoqda"],['shipping',"Yo'lda"],['done','Yetkazildi']];
function trackHtml(st){if(st=='cancel')return '<div class="trk"><small style="color:var(--ro)">Buyurtma bekor qilingan</small></div>';const k=Math.max(0,TRK.findIndex(x=>x[0]==st));return `<div class="trk"><div class="tl"><i style="width:${k/(TRK.length-1)*100}%"></i></div><div class="ts">${TRK.map((x,j)=>`<span class="${j<=k?'on':''}"><b>${j<k?'✓':j+1}</b>${x[1]}</span>`).join('')}</div></div>`}
function trkInject(){if(S.view!='orders')return;document.querySelectorAll('.ord').forEach(e=>{if(e.querySelector('.trk'))return;const id=+(e.textContent.match(/#(\d+)/)||[])[1],o=S.orders.find(x=>x.id==id);if(o)e.querySelector('.sp').insertAdjacentHTML('afterend',trackHtml(o.status))})}
const NM=['Aziz','Dilnoza','Jasur','Madina','Sardor','Nilufar','Bobur','Zarina','Otabek','Malika'],CT2=['Toshkent','Samarqand','Buxoro','Andijon','Namangan','Farg\'ona','Qarshi'];
function spShow(){if(EMB&&0)return;const p=S.products[Math.floor(Math.random()*S.products.length)];if(!p||S.view=='stock')return;let n=$('#spn');if(!n){n=document.createElement('div');n.id='spn';document.body.appendChild(n)}
n.innerHTML=`<i style="background-image:url(img/${p.images[0]||'none.jpg'})"></i><div><b>${NM[Math.floor(Math.random()*NM.length)]}</b> (${CT2[Math.floor(Math.random()*CT2.length)]})<br><small>${E(p.name)} sotib oldi · ${1+Math.floor(Math.random()*9)} daqiqa oldin</small></div>`;n.className='on';setTimeout(()=>n.className='',5000)}
setInterval(spShow,11000);setTimeout(spShow,5000);
/* ---------- 6. Web / Mobile almashtirgich ---------- */
function mobTog(){let o=$('#mobv');if(o){o.remove();document.body.style.overflow='';return}o=document.createElement('div');o.id='mobv';o.innerHTML=`<div class="ph"><i class="nt"></i><iframe src="${location.pathname}?m=1"></iframe></div>`;o.onclick=e=>{if(e.target==o)mobTog()};document.body.appendChild(o);document.body.style.overflow='hidden';document.querySelector('#mtg').textContent='🖥 Web'}
if(!EMB){const b=document.createElement('button');b.id='mtg';b.textContent='Telefon ko‘rinishi';b.onclick=()=>{if($('#mobv')){mobTog();b.textContent='Telefon ko‘rinishi'}else mobTog()};document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(b))}
/* ---------- ilovaga ulash ---------- */
(function(){const a=window.xAfter;window.xAfter=function(){a&&a.apply(this,arguments);try{sgInject();trkInject()}catch(e){}}})();

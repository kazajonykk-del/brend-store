/* TREND STORE v9: Oldi/Orqasi rakurs, savatda o'lcham/rang o'zgartirish, buyurtmani bekor qilish, kam qolganlar filtri, CSV, demo reset */
const LOW=3;
const csvDl=(name,rows)=>{const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download=name;a.click()};

/* ---------- 1. Oldi / Orqasi rakurs ---------- */
function rkInject(){if(typeof D=='undefined'||!D||!D.p||D.p.images.length<2||$('#rk'))return;const th=document.querySelector('.pd .th');if(!th)return;
const names=['Oldi','Orqasi'];const extra=D.p.images.length>2?D.p.images.slice(2).map((_,k)=>k+3+'-rasm'):[];
th.insertAdjacentHTML('beforebegin',`<div id="rk" class="rk">${[...names,...extra].map((n,k)=>`<button type="button" class="chip sm ${D.i==k?'blue':''}" onclick="D.i=${k};dm()">${n}</button>`).join('')}</div>`)}

/* ---------- 2. Savatda o'lcham / rang / son o'zgartirish ---------- */
function cartChange(i,key,val){const c=S.cart[i],p=P(c.id);if(!c||!p)return;const old=c[key];c[key]=val;
const j=S.cart.findIndex((x,k)=>k!=i&&x.id==c.id&&x.size==c.size&&x.color==c.color);
if(j>-1){S.cart[j].qty=Math.min(p.stock,S.cart[j].qty+c.qty);S.cart.splice(i,1);toast("Bir xil mahsulotlar birlashtirildi")}
else toast("O'zgartirildi");
save();bar();cartOpen()}
function cartEditInject(){const m=$('#md');if(!m||m.classList.contains('hide'))return;const rows=[...m.querySelectorAll('.row')];if(!rows.length||!rows[0].querySelector('.ph')||rows[0].querySelector('.cedit'))return;
const idx=S.cart.map((c,i)=>P(c.id)?i:-1).filter(i=>i>-1);
rows.forEach((r,n)=>{const i=idx[n],c=S.cart[i],p=c&&P(c.id);if(!p||!r.querySelector('small.mut'))return;
const sz=p.sizes.length>1?`<select class="cedit" onchange="cartChange(${i},'size',this.value)">${p.sizes.map(s=>`<option ${s==c.size?'selected':''}>${E(s)}</option>`).join('')}</select>`:'';
const cl=p.colors.length>1?`<select class="cedit" onchange="cartChange(${i},'color',this.value)">${p.colors.map(s=>`<option ${s==c.color?'selected':''}>${E(s)}</option>`).join('')}</select>`:'';
r.querySelector('small.mut').insertAdjacentHTML('afterend',`<div class="ced">${sz}${cl}</div>`)})}
(function(){const co=window.cartOpen;window.cartOpen=function(){const v=['#on','#op','#oa'].map(s=>($(s)||{}).value);co.apply(this,arguments);['#on','#op','#oa'].forEach((s,k)=>{if(v[k]!=null&&$(s)&&v[k]!=='')$(s).value=v[k]})}})();

/* ---------- 3. Buyurtmani bekor qilish (mijoz, faqat «Yangi») ---------- */
function cnlInject(){if(S.view!='orders'||staff())return;document.querySelectorAll('.ord').forEach(e=>{if(e.querySelector('.cnl'))return;const id=+(e.textContent.match(/#(\d+)/)||[])[1],o=S.orders.find(x=>x.id==id);
if(o&&o.status=='new')e.insertAdjacentHTML('beforeend',`<div class="opts cnl"><button class="chip sm" style="border-color:var(--ro);color:var(--ro)" onclick="cnlAsk(${o.id})">✕ Buyurtmani bekor qilish</button></div>`)})}
const cnlAsk=id=>modal(`<h2>Buyurtma #${id} ni bekor qilasizmi?</h2><p class="mut">Mahsulotlar omborga avtomatik qaytariladi.</p><div class="opts"><button class="chip" onclick="closeM()">Yo'q</button><button class="chip blue" onclick="cnlOk(${id})">Ha, bekor qilish</button></div>`);
const cnlOk=id=>run(async()=>{await api('order_cancel',{id});closeM();toast('Buyurtma bekor qilindi, tovarlar omborga qaytdi');S.orders=await api('orders');await load();render()});

/* ---------- 4. Ombor: kam qolganlar + CSV + demo reset (sayt Ombor sahifasi) ---------- */
X.low=false;
function stockInject(){if(S.view!='stock'||!staff())return;const box=document.querySelector('.sp .opts');if(box&&!$('#lowb')){
box.insertAdjacentHTML('afterbegin',`<button id="lowb" class="chip ${X.low?'blue':''}" onclick="lowTog()">Faqat kam qolganlar (≤ ${LOW} dona)</button><button class="chip" onclick="stockCsv()">Ombor CSV</button><button class="chip" onclick="ordersCsv()">Buyurtmalar CSV</button>${admin()?'<button class="chip" style="border-color:var(--ro);color:var(--ro)" onclick="resetAsk()">Demo tozalash</button>':''}`)}
const rows=document.querySelectorAll('.list .row');rows.forEach((r,i)=>{const p=S.products[i];r.style.display=(X.low&&p&&p.stock>LOW)?'none':''});
const t=document.querySelector('h3.t');if(t&&X.low){const n=S.products.filter(p=>p.stock<=LOW).length;if(!$('#lown'))t.insertAdjacentHTML('afterend',`<small id="lown" class="mut"> · ${n} ta</small>`)}}
const lowTog=()=>{X.low=!X.low;const l=$('#lown');if(l)l.remove();const b=$('#lowb');if(b)b.remove();stockInject()};
const stockCsv=()=>csvDl('ombor_qoldigi.csv',[['ID','Nomi','Kategoriya','Narx','Qoldiq','Holat'],...S.products.filter(p=>!X.low||p.stock<=LOW).map(p=>[p.id,p.name,p.category,p.price,p.stock,p.stock<1?'Tugagan':p.stock<=LOW?'Kam qolgan':'Yetarli'])]);
const ordersCsv=()=>csvDl('buyurtmalar.csv',[['ID','Sana','Mijoz','Telefon','Manzil','Tovarlar','Chegirma','Jami','Holat'],...S.orders.map(o=>[o.id,o.created_at,o.name,o.phone,o.address,o.items.map(i=>`${i.title} ${i.size} ${i.color} x${i.qty}`).join('; '),o.discount,o.total,ST[o.status]])]);
const resetAsk=()=>modal(`<h2>Demo ma'lumotlarni tozalaysizmi?</h2><p class="mut">Barcha buyurtmalar, sharhlar, so'rovlar va Demo Mijoz o'chadi, ombor qoldig'i boshlang'ich holatga qaytadi. Bu amalni qaytarib bo'lmaydi.</p><div class="opts"><button class="chip" onclick="closeM()">Bekor</button><button class="chip blue" onclick="resetOk()">Ha, tozalash</button></div>`);
const resetOk=()=>run(async()=>{await api('reset_demo');S.cart=[];S.promo=null;save();closeM();toast('Sayt toza holatga qaytdi');S.orders=await api('orders');await load();render()});

/* ---------- ulash ---------- */
(function(){const a=window.xAfter;window.xAfter=function(){a&&a.apply(this,arguments);try{rkInject();cartEditInject();cnlInject();stockInject()}catch(e){}}})();
(function(){const st=document.createElement('style');st.textContent=`.rk{display:flex;gap:8px;margin:10px 0 4px;flex-wrap:wrap}.ced{display:flex;gap:6px;margin-top:4px;flex-wrap:wrap}.ced select{width:auto;padding:4px 8px;font-size:13px;border-radius:10px}.cnl{margin-top:10px}`;document.head.appendChild(st)})();

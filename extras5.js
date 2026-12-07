/* TREND STORE v10: AI imkoniyatlari (sayt)
   1) 24/7 AI konsultant (matn + ovozli xabar)   2) Rasm orqali qidirish
   3) Shaxsiy tavsiyalar (bosh sahifa va mahsulot oynasi)   4) Virtual kiyib ko'rish
   Server tomoni: ai.php. Kalitlar config.php da; sozlanmagan bo'lsa tegishli tugmalar ko'rinmaydi. */
const A5={hist:[],busy:false,rec:{},home:null,homeKey:'',st:undefined,mr:null};

async function ai(a,d,f){
  const r=await fetch('ai.php?a='+a,{method:'POST',credentials:'same-origin',headers:f?{}:{'Content-Type':'application/json'},body:f||JSON.stringify(d||{})});
  const j=await r.json().catch(()=>({error:'Server javobi xato'}));
  if(j.error)throw new Error(j.error);return j}

/* telefon rasmlari katta bo'ladi: yuborishdan oldin kichraytiramiz */
async function aiShrink(file,max){
  try{const bm=await createImageBitmap(file),r=Math.min(1,max/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
    c.width=Math.round(bm.width*r);c.height=Math.round(bm.height*r);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
    return await new Promise(ok=>c.toBlob(b=>ok(b||file),'image/jpeg',.88))}catch(e){return file}}

/* ---------- ruscha tavsif (til RU bo'lsa) ---------- */
function aiDesc(p){if(p._d===undefined)p._d=p.descr;p.descr=(X.lang=='ru'&&p.descr_ru)?p.descr_ru:p._d}
(function(){const o=window.openP;window.openP=function(id){const p=P(id);if(p)aiDesc(p);return o.apply(this,arguments)}})();

/* ================= 1. AI konsultant ================= */
const AIQ=["Yetkazib berish qancha bo'ladi?","Eng issiq kurtka qaysi?","Qaytarish mumkinmi?","Arzon sovg'a tavsiya qiling"];
function aiChatInit(){
  if($('#aibtn')||!A5.st)return;
  document.body.insertAdjacentHTML('beforeend',`<button id="aibtn" title="AI konsultant" onclick="aiChatToggle()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>AI yordamchi</span></button>
  <div id="aicht" class="hide"><div class="aih"><div><b>AI konsultant</b><small>24/7 · do'kon ma'lumotlari asosida</small></div><button class="chip sm" onclick="aiChatToggle()">✕</button></div>
  <div id="aimsg"></div><div class="aiq" id="aiq">${AIQ.map(q=>`<button class="chip sm" onclick="aiSend(this.textContent)">${E(q)}</button>`).join('')}</div>
  <div class="aif"><button id="aimic" class="chip" title="Ovozli xabar" onclick="aiMic()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M19 11a7 7 0 0 1-14 0M12 18v3"/></svg></button><input id="aiin" placeholder="Savolingizni yozing..." maxlength="500" onkeydown="if(event.key=='Enter')aiSend()"><button class="chip blue" onclick="aiSend()">➤</button></div></div>`);
  aiAdd('a',A5.st.ai?"Assalomu alaykum! Men TREND STORE konsultantiman. Tovar, o'lcham, yetkazib berish haqida so'rang yoki ovozli xabar yuboring.":"AI hozircha ulanmagan: .env faylida AI_KEY ni to'ldiring. AI Stilist esa kalitsiz ham ishlaydi.")}
function aiChatToggle(){const c=$('#aicht');c.classList.toggle('hide');if(!c.classList.contains('hide'))setTimeout(()=>$('#aiin').focus(),50)}
function aiAdd(role,text,ids){
  const m=$('#aimsg'),d=document.createElement('div');d.className='aim '+role;m.appendChild(d);aiSet(d,text,ids);return d}
function aiSet(d,text,ids){
  d.innerHTML=`<p>${E(text).replace(/\n/g,'<br>')}</p>`+(ids||[]).map(id=>{const p=P(id);return p?`<div class="aip" onclick="aiPick(${p.id})"><i style="background-image:url(img/${p.images[0]||'none.jpg'})"></i><span><b>${E(p.name)}</b><small>${fmt(p.price)} so'm${p.stock<1?' · tugagan':''}</small></span></div>`:''}).join('');
  const m=$('#aimsg');m.scrollTop=m.scrollHeight}
function aiPick(id){if(innerWidth<700)aiChatToggle();openP(id)}
async function aiSend(t){
  const i=$('#aiin'),m=String(t||i.value||'').trim();if(!m||A5.busy)return;i.value='';$('#aiq').classList.add('hide');
  aiAdd('u',m);const th=aiAdd('a','…');A5.busy=true;
  try{const r=await ai('chat',{message:m,history:A5.hist.slice(-8),lang:X.lang});aiSet(th,r.reply,r.products);A5.hist.push({r:'u',t:m},{r:'a',t:r.reply})}
  catch(e){aiSet(th,e.message)}finally{A5.busy=false}}

/* ovozli xabar: brauzerda yozib, serverga WAV (16 kHz, mono) sifatida yuboramiz */
async function aiToWav(blob){
  const buf=await blob.arrayBuffer(),AC=window.AudioContext||window.webkitAudioContext,ctx=new AC(),au=await new Promise((ok,no)=>ctx.decodeAudioData(buf,ok,no));ctx.close&&ctx.close();
  const sr=16000,OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext,off=new OAC(1,Math.max(1,Math.ceil(au.duration*sr)),sr),src=off.createBufferSource();
  src.buffer=au;src.connect(off.destination);src.start();const d=(await off.startRendering()).getChannelData(0),o=new DataView(new ArrayBuffer(44+d.length*2)),w=(p,s)=>[...s].forEach((c,i)=>o.setUint8(p+i,c.charCodeAt(0)));
  w(0,'RIFF');o.setUint32(4,36+d.length*2,true);w(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,1,true);o.setUint32(24,sr,true);o.setUint32(28,sr*2,true);o.setUint16(32,2,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,d.length*2,true);
  for(let i=0;i<d.length;i++){const s=Math.max(-1,Math.min(1,d[i]));o.setInt16(44+i*2,s<0?s*0x8000:s*0x7fff,true)}
  return new Blob([o],{type:'audio/wav'})}
async function aiMic(){
  const b=$('#aimic');if(A5.mr){A5.mr.stop();return}
  if(!navigator.mediaDevices||!window.MediaRecorder)return toast("Brauzer ovoz yozishni qo'llamaydi",1);
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return toast("Mikrofonga ruxsat berilmadi",1)}
  const mr=new MediaRecorder(st),ch=[];A5.mr=mr;b.classList.add('on');b.dataset.h=b.innerHTML;b.textContent='To\'xtatish';
  mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
  mr.onstop=async()=>{clearTimeout(A5.tm);st.getTracks().forEach(t=>t.stop());A5.mr=null;b.classList.remove('on');b.innerHTML=b.dataset.h;
    if(!ch.length)return;$('#aiq').classList.add('hide');const u=aiAdd('u','(ovozli xabar) …'),th=aiAdd('a','…');A5.busy=true;
    try{const wav=await aiToWav(new Blob(ch,{type:mr.mimeType})),fd=new FormData();fd.append('audio',wav,'v.wav');fd.append('lang',X.lang);fd.append('history',JSON.stringify(A5.hist.slice(-8)));
      const r=await ai('voice',0,fd);aiSet(u,r.text);aiSet(th,r.reply,r.products);A5.hist.push({r:'u',t:r.text},{r:'a',t:r.reply})}
    catch(e){aiSet(u,'(ovoz aniqlanmadi)');aiSet(th,e.message)}finally{A5.busy=false}};
  mr.start();A5.tm=setTimeout(()=>mr.state=='recording'&&mr.stop(),30000)}

/* ================= 2. Rasm orqali qidirish ================= */
function aiSearchInject(){
  if(S.view!='shop'||$('#aisr')||!A5.st||!A5.st.ai)return;const c=document.querySelector('.chips');if(!c)return;
  c.insertAdjacentHTML('beforebegin',`<div id="aisr" class="aisr"><label class="chip blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg> Rasm bilan qidirish<input type="file" accept="image/*" hidden onchange="aiImgSearch(this)"></label><small class="mut">Yoqqan kiyim yoki buyum rasmini yuklang, o'xshashini topamiz</small></div>`)}
async function aiImgSearch(inp){
  const f=inp.files[0];inp.value='';if(!f)return;const url=URL.createObjectURL(f);
  modal(`<div class="sp"><h2>Rasm bo'yicha qidiruv</h2><button class="chip" onclick="closeM()">✕</button></div><div class="aiprev"><i style="background-image:url(${url})"></i><p class="mut" id="aid">AI rasmni tahlil qilmoqda…</p></div><div id="aires"></div>`,1);
  try{const fd=new FormData();fd.append('image',await aiShrink(f,1024),'q.jpg');const r=await ai('image_search',0,fd),m=r.matches.filter(x=>P(x.id));
    if(!$('#aid'))return;$('#aid').textContent=r.described||'';
    $('#aires').innerHTML=m.length?`<h3 class="t">Topilgan tovarlar</h3><div class="g">${m.map((x,i)=>`<div class="aires">${card(P(x.id),i)}<small class="air">${E(x.reason)}</small></div>`).join('')}</div>`:`<p class="mut">Afsuski, bu rasmga mos tovar topilmadi. Nomi bo'yicha qidirib ko'ring.</p>`;xAfter()}
  catch(e){if($('#aid'))$('#aid').textContent=e.message}}

/* ================= 3. Shaxsiy tavsiyalar ================= */
function aiHomeInject(){
  if(S.view!='shop'||S.q||S.cat!='Barchasi'||S.f!='all')return;const anchor=$('#stw');if(!anchor)return;
  const key=(S.user?S.user.id:0)+':'+X.rv.slice(0,10).join(',')+':'+X.lang;
  if(!$('#airh'))anchor.insertAdjacentHTML('beforebegin','<div id="airh" class="hide"><h3 class="t" id="airt"></h3><div class="hs" id="airhs"></div></div>');
  const paint=()=>{const b=$('#airh');if(!b||!A5.home)return;const it=A5.home.items.filter(x=>P(x.id));
    if(!it.length){b.classList.add('hide');return}
    $('#airt').textContent=A5.home.kind=='popular'?"Ko'p sotilganlar":'Siz uchun tavsiyalar';
    $('#airhs').innerHTML=it.map((x,i)=>card(P(x.id),i,'mini')).join('');b.classList.remove('hide')};
  if(A5.homeKey==key){paint();return}
  A5.homeKey=key;ai('recommend',{viewed:X.rv.slice(0,10),lang:X.lang}).then(r=>{A5.home=r;paint()}).catch(()=>{})}

function aiPdInject(){
  const m=$('#md');if(!m||m.classList.contains('hide')||typeof D=='undefined'||!D||!D.p)return;
  const acc=m.querySelector('.pi .acc');if(!acc||$('#aipd'))return;const p=D.p;
  const tr=A5.st&&A5.st.tryon&&A5.st.tryon_cats.includes(p.category);
  acc.insertAdjacentHTML('afterend',`<div id="aipd" data-p="${p.id}">${tr?`<button class="btn aitry" onclick="aiTryOpen(${p.id})">Virtual kiyib ko'rish</button>`:''}${A5.st&&A5.st.ai?`<button class="btn aiask" onclick="aiHelp(${p.id})">AI maslahat</button>`:''}<div id="airc"></div></div>`);
  if(A5.rec[p.id]===undefined){A5.rec[p.id]=null;ai('recommend',{id:p.id,viewed:X.rv.slice(0,10),lang:X.lang}).then(r=>{A5.rec[p.id]=r.items;aiRecPaint(p.id)}).catch(()=>{A5.rec[p.id]=[]})}
  else aiRecPaint(p.id)}
function aiRecPaint(id){
  const b=$('#airc'),w=$('#aipd');if(!b||!w||w.dataset.p!=id)return;const r=(A5.rec[id]||[]).filter(x=>P(x.id));
  b.innerHTML=r.length?`<h4>Bu bilan yaxshi mos keladi</h4>`+r.map(x=>{const q=P(x.id);return `<div class="aip" onclick="openP(${q.id})"><i style="background-image:url(img/${q.images[0]||'none.jpg'})"></i><span><b>${E(q.name)}</b><small>${fmt(q.price)} so'm</small>${x.reason?`<em>${E(x.reason)}</em>`:''}</span></div>`}).join(''):''}

/* ================= 4. Virtual kiyib ko'rish ================= */
function aiTryOpen(id){
  if(!S.user){toast('Avval tizimga kiring',1);return authOpen('login')}
  const p=P(id),idx=(D&&D.p&&D.p.id==id)?D.i:0;A5.try={id,idx};
  modal(`<div class="sp"><h2>Virtual kiyib ko'rish</h2><button class="chip" onclick="openP(${id})">←</button></div><p><b>${E(p.name)}</b></p>
  <p class="mut">O'zingizning rasmingizni yuklang: butun bo'y yoki beldan yuqori, yaxshi yorug'likda, oldidan tushgan bo'lsin. Rasm AI xizmatiga (FASHN) yuboriladi, bizning serverda saqlanmaydi. Natija taxminiy.</p>
  <label class="chip blue" style="align-self:flex-start"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg> Rasm tanlash<input type="file" accept="image/*" hidden onchange="aiTryGo(this)"></label><div id="aitres"></div>`,1)}
async function aiTryGo(inp){
  const f=inp.files[0];inp.value='';if(!f)return;const o=$('#aitres'),sl=ms=>new Promise(r=>setTimeout(r,ms));
  o.innerHTML='<p class="mut">Yuborilmoqda…</p>';
  try{const fd=new FormData();fd.append('id',A5.try.id);fd.append('idx',A5.try.idx);fd.append('photo',await aiShrink(f,1280),'me.jpg');
    const {id}=await ai('tryon_start',0,fd);
    for(let i=0;i<40;i++){if(!$('#aitres'))return;$('#aitres').innerHTML=`<p class="mut">AI kiyimni kiydiryapti… ${i*3} soniya</p>`;await sl(3000);
      const r=await ai('tryon_status',{id});
      if(r.status=='completed'){$('#aitres').innerHTML=`<img class="aiout" src="${E(r.url)}" alt="Natija"><small class="mut">Natija taxminiy: haqiqiy kiyimning o'lchami va rangi biroz farq qilishi mumkin.</small>`;return}
      if(r.status=='failed')throw new Error(r.error)}
    throw new Error("Vaqt tugadi, qayta urinib ko'ring")}
  catch(e){if($('#aitres'))$('#aitres').innerHTML=`<p class="err">${E(e.message)}</p>`}}

/* ================= 5. Kartadagi "AI maslahat" ================= */
const AIC_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>';
function aiCardLink(p){return A5.st&&A5.st.ai&&p.stock>0?`<button class="ailn" onclick="event.stopPropagation();aiHelp(${p.id})">${AIC_ICON}AI maslahat</button>`:''}
async function aiHelp(id){
  const p=P(id);if(!p)return;
  modal(`<div class="sp"><h2>AI maslahat</h2><button class="chip" onclick="closeM()">Yopish</button></div><p class="mut">${E(p.name)}: AI tovarni ko'rib chiqmoqda…</p>`,0);
  try{const r=await ai('card_public',{id,lang:X.lang});
    modal(`<div class="sp"><h2>AI maslahat</h2><button class="chip" onclick="closeM()">Yopish</button></div><div class="aihelp"><b>${E(p.name)}</b><p class="lead">${E(r.pitch)}</p><dl>${r.who_for?`<dt>Kimga</dt><dd>${E(r.who_for)}</dd>`:''}<dt>Tanlash</dt><dd>${E(r.fit_tip)}</dd></dl>
    <div class="qs">${(r.questions||[]).map(q=>`<button class="chip sm" onclick="aiAskAbout(${id},this.textContent)">${E(q)}</button>`).join('')}</div>
    <div class="sp"><button class="chip blue" onclick="openP(${id})">Tovarni ochish</button><button class="chip" onclick="aiAskAbout(${id},'')">Konsultantga yozish</button></div></div>`,0)}
  catch(e){modal(`<div class="sp"><h2>AI maslahat</h2><button class="chip" onclick="closeM()">Yopish</button></div><p>${E(e.message)}</p>`,0)}}
function aiAskAbout(id,q){const p=P(id);closeM();const c=$('#aicht');if(c&&c.classList.contains('hide'))aiChatToggle();
  $('#aiin').value=q?(p.name+': '+q):'';if(q)aiSend();else $('#aiin').focus()}

/* ================= ulash ================= */
function aiInject(){
  if(!A5.st){if(A5.st===undefined){A5.st=null;ai('ai_status').then(r=>{A5.st=r;if(S.view=='shop'&&$('#grid'))grid();aiInject()}).catch(()=>{A5.st={ai:false,tryon:false,tryon_cats:[]};aiInject()})}return}
  aiChatInit();aiSearchInject();aiHomeInject();aiPdInject()}
(function(){const a=window.xAfter;window.xAfter=function(){a&&a.apply(this,arguments);try{aiInject()}catch(e){}}})();

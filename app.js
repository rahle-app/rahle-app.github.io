import {SOUNDS,playTap,ac} from './ses.js';
import {SAY,drawSay,ZRESET} from './gorsel.js';
import {YOL2,drawYol2} from './tasarim2.js';
import {openKuran,setKuranCtx,hatimSheet,openAyah,kurTam} from './kuran.js';
import {openIbadet,ibTam} from './ibadet.js';
import {namazFig,abdestFig} from './figures.js';
// Rahle (eski adı Zikirmatik) — uygulama kodu
const D=window.ZK_DATA,READS=window.ZK_READS,L=window.ZK_LEARN,QZ=window.ZK_QUIZ;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const besVar=l=>l.replace(/[^\u0621-\u064A]/g,'').startsWith('\u0628\u0633\u0645');
/* Surenin başındaki Besmele 1. ayete bitişmesin: ayrı satırda, küçük ve altın renkte */
const besm=s=>{s=String(s??'');const i=s.indexOf('\n');return i>0&&besVar(s.slice(0,i))?`<span class="bsm">${esc(s.slice(0,i))}</span> ${esc(s.slice(i+1))}`:esc(s)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('tr-TR');
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ================= DURUM ================= */
const KEY='zikir-yolculugu-v1';
const defaults=()=>({profile:{name:'',goal:300},
 set:{vib:true,sk:'damla',vol:.8,wcyc:0,yolv:1,tes:'kehribar',say:'halka',world:'gece',wake:true,mode:'sayac',fs:30,yol:'hat'},
 custom:[],cur:{id:'istigfar',target:100,count:0,free:false,lap:0},st:{total:0,per:{},days:{},done:0,doneper:{}},
 xp:0,quiz:{best:{},played:0,correct:0},qd:{day:'',done:0,quizOk:0,reads:0,claimed:{}},elif:{best:0},cat:'Tümü',dcat:'Namaz Sureleri'});
let S,SON=null;try{SON=localStorage.getItem(KEY);S=JSON.parse(SON)}catch(e){}
const BOOT_T=(S&&S.cur&&S._t)||0;let BAS=BOOT_T; /* açılıştaki gerçek kayıt zamanı; açılışta yapılan otomatik kayıtlar karşılaştırmayı bozmasın */
function norm(S){if(!S||!S.cur)return defaults();{const d=defaults();for(const k in d){if(S[k]==null)S[k]=d[k];else if(typeof d[k]==='object'&&!Array.isArray(d[k]))S[k]=Object.assign({},d[k],S[k])}
 if(S.set.world==='ates')S.set.world='gece';if(typeof S.set.sound==='boolean'){if(!S.set.sound)S.set.snd='off';delete S.set.sound}
 if(S.set.simple){S.set.mode='sayac';delete S.set.simple}
 if(S.set.bead){if(!S.set.tes||S.set.tes==='kehribar')S.set.tes=S.set.bead;delete S.set.bead}
 if(S.set.snd){if(S.set.snd==='off')S.set.sk='off';delete S.set.snd;delete S.set.lang;delete S.set.rate}
 if(S.set.mode==='tesbih')S.set.mode='sayac';if(S.set.yolv!==1){S.set.wcyc=0;S.set.yolv=1}if(!YOL2[S.set.yol])S.set.yol='hat';if(!SAY[S.set.say])S.set.say='halka';if(S.set.sk!=='off'&&!SOUNDS[S.set.sk])S.set.sk='damla';if(S.set.wcyc==null)S.set.wcyc=33}return S}
S=norm(S);
/* ---- v8.8: aynı cihazda iki pencere. SON: kayıtta en son görülen metin; TABAN: o kaydın içeriği. Kaydı başka pencere değiştirmişse
   yalnızca bu pencerenin TABAN'dan sonraki değişikliği eklenir: sayaçlar toplanır, listeler birleşir, öbür alanlarda bu penceredeki yeni değer geçerlidir. ---- */
let TABAN=JSON.stringify(S),kurP=null; /* kurP: [bu pencerede açık sayfa, kayıttaki sayfa]; Kur'an okurken sayfa öbür pencereye göre değişmez */
const TOPLA=/^(st|log|xp|cur\.count|qd\.(done|quizOk|reads)|quiz\.(played|correct)|ib\.(tb|kaza|orucKaza|orucKazaTut)|kur\.hatim\.log)(\.|$)/,ENCOK=/^(quiz|elif)\.best(\.|$)/;
const jz=x=>JSON.stringify(x===undefined?null:x),nesne=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function ucYol(b,t,m,y){if(TOPLA.test(y)&&[b,t,m].every(x=>x==null||typeof x==='number')){const v=Math.max(0,(t||0)+(m||0)-(b||0));return v||m!=null?v:undefined}
 if(t==null&&nesne(b)&&nesne(m)&&TOPLA.test(y))t=/^log\.[^.]+$/.test(y)?{z:{},r:{},m:{},l:{},q:[0,0],e:[0,0]}:{};
 const jb=jz(b),jt=jz(t),jm=jz(m);if(jm===jb)return t;if(jt===jb)return m;
 if(Array.isArray(t)&&Array.isArray(m)){b=Array.isArray(b)?b:[];if(TOPLA.test(y))return m.map((x,i)=>ucYol(b[i],t[i],x,y));
  const a=x=>x&&x.id!=null?'#'+x.id:jz(x),B=new Map(b.map(x=>[a(x),jz(x)])),M=new Map(m.map(x=>[a(x),x])),T=new Set(t.map(a));
  return [...m.filter(x=>!T.has(a(x))&&B.get(a(x))!==jz(x)),...t.filter(x=>M.has(a(x))||!B.has(a(x))).map(x=>{const n=M.get(a(x));return n&&jz(n)!==B.get(a(x))?n:x})]}
 if(nesne(t)&&nesne(m)){b=nesne(b)?b:{};if(y==='cur'){if(t.id!==m.id)return m;if(b.id!==m.id)b={}}
  if(y==='qd'){if(t.day!==m.day)return t.day>m.day?t:m;if(b.day!==m.day)b={}}
  const r={};for(const k of new Set([...Object.keys(t),...Object.keys(m)])){const v=ucYol(b[k],t[k],m[k],y?y+'.'+k:k);if(v!==undefined)r[k]=v}return r}
 if(ENCOK.test(y)&&typeof t==='number'&&typeof m==='number')return Math.max(t,m);return m}
function yerine(d,s){for(const k of Object.keys(d))if(!(k in s))delete d[k];for(const k of Object.keys(s)){if(nesne(d[k])&&nesne(s[k]))yerine(d[k],s[k]);else if(Array.isArray(d[k])&&Array.isArray(s[k]))d[k].splice(0,d[k].length,...s[k]);else d[k]=s[k]}} /* açık pencereler aynı nesneleri tuttuğu için yerinde değiştirilir */
function metin(){if(kurP&&S.kur&&S.kur.p===kurP[0]){S.kur.p=kurP[1];const j=JSON.stringify(S);S.kur.p=kurP[0];return j}kurP=null;return JSON.stringify(S)}
/* Kayıttaki _y: pencerelerin yazma sırası; _s: silme ya da geri yüklemeyle başlayan dönem. İki pencere aynı anda yazarsa sonra yazan önce yazanı görmez;
   gelen kayıtta bu pencerenin son yazdıkları yoksa GEC'teki değişiklikler yeniden eklenir. */
const BEN=Math.random().toString(36).slice(2,8);let yz=0,GEC=[],yazildi=true;
function birlestir(bekleyen,yazarken){let js,t;try{js=localStorage.getItem(KEY);if(!js||js===SON)return false;t=JSON.parse(js)}catch(e){return false}if(!t||!t.cur||!t.st)return false;
 if(!t._v&&S._v){SON=js;if(!yazarken)save();return false} /* güncellemeden önce açılmış eski sürüm sekmesi: bütün kaydı eski hâliyle yazar, alınmaz */
 t=norm(t);BAS=Math.max(BAS,t._t||0);const y=Array.isArray(t._y)?t._y:[],s=t._s,bu=y.find(x=>x[0]===BEN),gorulen=bu?bu[1]:y.length<12?0:yz;
 const kat=(bj,mj)=>{const b=JSON.parse(bj),m=JSON.parse(mj);for(const [k,f] of [['kur',kurTam],['ib',ibTam]])if(b[k]||t[k]||m[k])[b,t,m].forEach(f);return ucYol(b,t,m,'')};
 let eksik=false;if((s||'')===(S._s||'')){for(const g of GEC)if(g.n>gorulen){t=kat(g.b,g.w);eksik=true}}else GEC=[];
 const taban=TABAN,once=metin();SON=js;for(const [k,f] of [['kur',kurTam],['ib',ibTam]])if(S[k]||t[k])f(t);TABAN=JSON.stringify(t);
 const v=bekleyen?kat(taban,once):JSON.parse(TABAN);v._t=Math.max(S._t||0,t._t||0);v._y=y;if(s)v._s=s;else delete v._s;
 const p=S.kur&&S.kur.p;yerine(S,v);if(curView==='vKuran'&&p&&S.kur&&p!==S.kur.p){kurP=[p,S.kur.p];S.kur.p=p}else kurP=null;
 if(bekleyen||eksik){const I=info();if(!I.free&&S.cur.count>I.target)S.cur.count=I.target;S.cur.lap=Math.min(S.cur.lap||0,Math.floor(S.cur.count/100))}
 if(eksik&&!yazarken&&!saveT)save();return true}
function yaz(zorla){if(zorla){try{SON=localStorage.getItem(KEY)}catch(e){}GEC=[];S._s=BEN+Date.now().toString(36);S._y=[]}else if(birlestir(true,true))tazele();
 S._v=88;S._t=Math.max(Date.now(),(S._t||0)+1);S._y=[[BEN,++yz],...(Array.isArray(S._y)?S._y:[]).filter(x=>x[0]!==BEN)].slice(0,12);const js=metin();
 try{localStorage.setItem(KEY,js);GEC=[...GEC,{n:yz,b:TABAN,w:js}].slice(-6);SON=TABAN=js;yazildi=true}catch(e){yazildi=false}idbPut(js)}
function tazele(){try{applyTheme();if(curView==='vZikir'){modArayuz(S.set.mode);yolLast=null;yolSync(false);return}
  if($('#sheet').classList.contains('open')||$('#ov').classList.contains('show')||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))return;
  if(curView==='vProfil')renderProfil();else if(curView==='vIbadet')openIbadet(ICTX())}catch(e){}}
const digerPencere=()=>{if(birlestir(!!saveT||!yazildi))tazele()};
addEventListener('storage',e=>{if(e.key===KEY)digerPencere()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)digerPencere()});addEventListener('focus',digerPencere);addEventListener('pageshow',digerPencere);
/* ---- Kalıcı kayıt: localStorage + IndexedDB yedeği + (oturum açık sahipte) Claude hesabına eşitleme ---- */
const IDB={p:null,open(){if(this.p)return this.p;this.p=new Promise(r=>{try{const q=indexedDB.open('rahle',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);q.onblocked=()=>r(null)}catch(e){r(null)}});return this.p}};
function idbPut(js){IDB.open().then(d=>{if(!d)return;try{d.transaction('kv','readwrite').objectStore('kv').put(js,'state')}catch(e){}})}
function idbGet(){return IDB.open().then(d=>new Promise(r=>{if(!d)return r(null);try{const q=d.transaction('kv').objectStore('kv').get('state');q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)}catch(e){r(null)}}))}
const CL={doc:null,ready:false,busy:false,again:false,t:null,last:0};
function cloudQ(now){if(!CL.ready||!CL.doc||!S._t)return;clearTimeout(CL.t);const w=()=>{if(CL.busy){CL.again=true;return}if(CL.last===S._t)return;CL.busy=true;const t=S._t;CL.doc.set({t,s:JSON.stringify(S)}).then(()=>{CL.last=t}).catch(()=>{}).finally(()=>{CL.busy=false;if(CL.again){CL.again=false;w()}})};now?w():CL.t=setTimeout(w,4000)}
let saveT;const save=(now,zorla)=>{clearTimeout(saveT);const f=()=>{saveT=null;yaz(zorla);cloudQ(now)};now?f():saveT=setTimeout(f,250)};
const flush=()=>{if(saveT){clearTimeout(saveT);saveT=null;yaz()}cloudQ(true)};
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
addEventListener('pointerdown',function pp(){removeEventListener('pointerdown',pp);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}});
function adopt(o){o=norm(o);o._v=88;o._s=BEN+Date.now().toString(36);let ok=false;try{const js=JSON.stringify(o);localStorage.setItem(KEY,js);ok=localStorage.getItem(KEY)===js;idbPut(js)}catch(e){}
 if(ok&&sessionStorage.getItem('rh_ad')!==String(o._t)){try{sessionStorage.setItem('rh_ad',String(o._t))}catch(e){}clearTimeout(saveT);saveT=null;CL.ready=false;location.reload();return}
 for(const k of Object.keys(S))delete S[k];Object.assign(S,o);try{applyTheme()}catch(e){}try{showView(curView)}catch(e){}}
async function syncStart(){
 try{const ij=await idbGet();if(ij){const o=JSON.parse(ij);digerPencere();if(o&&o.cur&&(o._t||0)>BAS&&(o._v||!S._v)){adopt(o);return}}}catch(e){}
 try{if(!(window.claude&&typeof claude.use==='function'))return;const db=await claude.use('db');if(!db)return;const us=await claude.use('user');const id=us&&await us.id();if(!id)return;
  const doc=db.doc('data/users/'+id+'/rahle');const sn=await doc.get();CL.doc=doc;
  if(sn.exists){const d=sn.data()||{};CL.last=d.t||0;if(d.s&&(d.t||0)>BOOT_T){const o=JSON.parse(d.s);if(o&&o.cur){CL.ready=true;adopt(o);return}}CL.ready=true}
  else if(!(sn.metadata&&sn.metadata.fromCache))CL.ready=true;
  if(CL.ready){cloudQ(true);if(curView==='vProfil')renderProfil()}}catch(e){}}

/* Secde kelimesinin üst çizgisi (U+06E4) bu yazı tiplerinde uzatma işareti gibi çıkıyor: çizilmez (Alak 19) */
READS.forEach(r=>{r.ar=r.ar.replace(/\u06e4/g,'')});
const READZ=READS.map(r=>({id:'r_'+r.id,cat:'Okumalar',name:r.title,ar:r.ar,mean:rSrc(r),def:r.rep||1,read:r}));
const allZ=()=>[...D.zikirs,...S.custom,...READZ];
const getZ=id=>allZ().find(z=>z.id===id)||D.seqs.find(z=>z.id===id);
/* Diyanet kaynaklarında bulunamadığı için v9.1'de çıkarılanlar: yalnız eski kayıtlarda adları görünsün */
const CIKAN={azimbihamdihi:"Sübhânallâhi'l-azîmi ve bihamdihî",yemekonce2:'Yemekten Önce (Bereket Duası)',misafir:'Misafirin Ev Sahibine Duası'};
const esAd=id=>getZ(id)?.name||CIKAN[String(id).replace(/^r_/,'')]||'Silinmiş zikir';
const zName=z=>z.label&&z.label!==z.name?`${z.name}`:z.name;

/* ================= YARDIMCILAR ================= */
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),2300)}
const sheet=$('#sheet');let sheetStack=[];
function openSheet(html,full=false,onBind){const ob=$('#sheetBody'),nb=ob.cloneNode(false);ob.replaceWith(nb);nb.innerHTML=html;{const pn=sheet.querySelector('.pn');pn.classList.remove('drag');pn.style.transform=''}sheet.classList.toggle('full',full);sheet.classList.add('open');sheet.querySelector('.pn').scrollTop=0;onBind&&onBind($('#sheetBody'))}
function closeSheet(){const ae=document.activeElement;if(ae&&sheet.contains(ae)&&ae.blur)ae.blur();sheet.classList.remove('open');sheetStack=[];stopAudio()}
sheet.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeSheet()});
/* v8.7: pencereyi aşağı kaydırarak kapatma (tutamaktan/başlıktan ya da içerik en üstteyken) */
(()=>{const pn=sheet.querySelector('.pn');let y0=null,x0=0,dy=0,on=false,hd=false,t0=0;
 const ok=t=>{if(t.closest('input,textarea,select,[contenteditable],.tbtap'))return false;if(t.closest('.grab,.shead'))return true;const ae=document.activeElement;if(ae&&pn.contains(ae)&&ae.matches('input,textarea,select,[contenteditable]'))return false;if(pn.scrollTop>0)return false;for(let e=t;e&&e!==pn;e=e.parentElement){if(e.scrollTop>0)return false}return true};
 const birak=()=>{y0=null;on=false;pn.classList.remove('drag');pn.style.transform=''};
 pn.addEventListener('touchstart',e=>{if(e.touches.length!==1||!sheet.classList.contains('open')||!ok(e.target)){birak();return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=0;on=false;hd=!!e.target.closest('.grab,.shead');t0=Date.now()},{passive:true});
 pn.addEventListener('touchmove',e=>{if(y0===null)return;if(hd&&e.cancelable)e.preventDefault();const t=e.touches[0],d=t.clientY-y0,dx=t.clientX-x0;
  if(!on){if(d>10&&d>Math.abs(dx)*1.5&&(pn.scrollTop<=0||hd)){on=true;pn.classList.add('drag')}else{if(Math.abs(dx)>10||d<-10)y0=null;return}}
  dy=Math.max(0,d);pn.style.transform=`translateY(${dy}px)`;if(e.cancelable)e.preventDefault()},{passive:false});
 const end=()=>{if(y0===null)return;y0=null;if(!on)return;on=false;pn.classList.remove('drag');pn.style.transform='';if(dy>Math.min(140,pn.offsetHeight*.25)||(dy>60&&dy/Math.max(1,Date.now()-t0)>.5))closeSheet()};
 pn.addEventListener('touchend',end);pn.addEventListener('touchcancel',()=>{dy=0;end()})})();
const head=(t,back)=>`<div class="shead">${back?'<button class="bk" data-back aria-label="Geri">‹</button>':''}<h2>${t}</h2><button class="x" data-close aria-label="Kapat">✕</button></div>`;
let ovT=0,ovD=0,pdT=0,ovKT=0;const ovKilit=(d=1000)=>{ovT=performance.now();ovD=d;const o=$('#ov');o.classList.add('ovk');clearTimeout(ovKT);ovKT=setTimeout(()=>o.classList.remove('ovk'),d)};
function ov(html){$('#ovBox').innerHTML=html;$('#ov').classList.add('show');const n=performance.now();if(n-ovT<ovD)ovKilit(ovD);else if(n-pdT<1000)ovKilit(1000)}
$('#ov').addEventListener('pointerdown',()=>{if(performance.now()-ovT<ovD)ovKilit(ovD)},true);
$('#ov').addEventListener('click',e=>{if(performance.now()-ovT<ovD){e.stopImmediatePropagation();e.preventDefault()}},true);
function ovClose(){$('#ov').classList.remove('show')}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov'||e.target.closest('[data-ovclose]'))ovClose()});
function ask(txt,yes){ov(`<p style="font-size:16px">${esc(txt)}</p><button class="btn r" id="askY">Evet</button><button class="btn g" data-ovclose style="margin-top:8px">Vazgeç</button>`);$('#askY').onclick=()=>{ovClose();yes()}}

// konfeti
const cf=$('#confetti'),cg=cf.getContext('2d');let cfP=[],cfOn=false;
function confetti(n=90){cf.width=innerWidth;cf.height=(window.VH?VH():innerHeight);for(let i=0;i<n;i++)cfP.push({x:innerWidth/2+(Math.random()-.5)*120,y:(window.VH?VH():innerHeight)*.45,vx:(Math.random()-.5)*9,vy:-Math.random()*11-4,r:Math.random()*6+3,a:Math.random()*6,c:['#e7c27a','#f7e2ad','#5fd3b0','#ffffff','#d9a441'][i%5],l:1});if(!cfOn){cfOn=true;requestAnimationFrame(cfLoop)}}
function cfLoop(){cg.clearRect(0,0,cf.width,cf.height);cfP=cfP.filter(p=>p.l>0);for(const p of cfP){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.a+=.15;p.l-=.012;cg.globalAlpha=Math.max(0,p.l);cg.fillStyle=p.c;cg.save();cg.translate(p.x,p.y);cg.rotate(p.a);cg.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);cg.restore()}
 if(cfP.length)requestAnimationFrame(cfLoop);else{cfOn=false;cg.clearRect(0,0,cf.width,cf.height)}}

/* ================= SES ================= */
function stopAudio(){if(recAudio){recAudio.pause()}}
let recAudio=null;
function tapSound(z,big){if(S.set.sk==='off')return;playTap(S.set.sk,S.set.vol,big,S.cur.count)}
const hL=$('#haptL');
function buzz(p){if(!S.set.vib)return;if(navigator.vibrate){if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;try{navigator.vibrate(p)}catch(e){}}else{try{hL.click()}catch(e){}}}
let wake=null;async function keepAwake(){if(!S.set.wake){if(wake){try{wake.release()}catch(e){}wake=null}return}if(wake||!('wakeLock' in navigator))return;try{wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&curView==='vZikir')keepAwake()});

/* ================= SEVİYE / GÖREV ================= */
const LV=['Mübtedî','Tâlib','Sâlik','Zâkir','Şâkir','Sâbir','Âbid','Mütefekkir','Ârif','Muhlis'];
const lvlOf=xp=>{let l=1;while(xp>=50*l*(l+1))l++;return l};
const lvlName=l=>LV[Math.min(l-1,LV.length-1)];
function addXP(n){S.xp=Math.max(0,S.xp+n)}
function lvlChip(){}
function qdToday(){const k=dayKey();if(S.qd.day!==k)S.qd={day:k,done:0,quizOk:0,reads:0,claimed:{}};return S.qd}
function quests(){const q=qdToday(),today=S.st.days[dayKey()]||0,g=S.profile.goal||100,alt=new Date().getDate()%2;
 return [{id:'goal',t:`Bugün ${fmt(g)} zikir çek`,p:Math.min(today,g),n:g},
  {id:'done',t:'Bir zikir hedefini tamamla',p:Math.min(q.done,1),n:1},
  alt?{id:'quiz',t:'Yarışmada bir oyunda 7 doğru yap',p:Math.min(q.quizOk,7),n:7}:{id:'reads',t:'3 dua veya sure oku',p:Math.min(q.reads,3),n:3}]}
function checkQuests(){save()}

/* ================= ZİKİR MOTORU ================= */
function info(){
 let z=getZ(S.cur.id);if(!z){S.cur={id:'istigfar',target:100,count:0,free:false,lap:0};z=getZ('istigfar')}
 if(z.seq){const target=z.steps.reduce((a,s)=>a+s[1],0);const c=Math.min(S.cur.count,target-1);let acc=0,si=0;
  for(;si<z.steps.length;si++){if(c<acc+z.steps[si][1])break;acc+=z.steps[si][1]}
  const st=z.steps[si],sz=getZ(st[0]);
  return {z,seq:true,target,show:sz,statId:sz.id,stepIdx:si,stepCount:S.cur.count-acc,stepTarget:st[1],free:false}}
 return {z,seq:false,target:S.cur.free?Infinity:S.cur.target,show:z,statId:z.id,free:S.cur.free}}
const tek1=I=>!!(I.seq&&I.z.steps.every(s=>s[1]===1));
function journey(){const I=info();if(I.free)return{N:100,idx:S.cur.count-S.cur.lap*100};return{N:I.target,idx:S.cur.count}}
function lg(){const k=dayKey();S.log=S.log||{};const L=S.log[k]||(S.log[k]={z:{},r:{},m:{},l:{},q:[0,0],e:[0,0]});return L}
function record(d,id){const st=S.st,k=dayKey();const L=lg();L.z[id]=Math.max(0,(L.z[id]||0)+d);if(!L.z[id])delete L.z[id];st.total=Math.max(0,st.total+d);st.per[id]=Math.max(0,(st.per[id]||0)+d);st.days[k]=Math.max(0,(st.days[k]||0)+d)}
let combo=0,lastTap=0,lapPending=false;
function step(){
 ac();keepAwake();$('#hint').style.display='none';
 const I=info();
 if(!I.free&&S.cur.count>=I.target){showDone();return}
 const todayBefore=S.st.days[dayKey()]||0;
 S.cur.count++;record(1,I.statId);addXP(1);
 const c=S.cur.count,now=performance.now();combo=now-lastTap<1600?combo+1:1;lastTap=now;
 let big=false;
 if(I.seq){const n=info();if(n.stepCount===0&&c<I.target&&!tek1(I)){big=true;toast(`${I.show.name} tamam · sıradaki: ${n.show.name}`)}}
 else if(c%33===0)big=true;
 tapSound(I.show,big);buzz(big?[20,60,30]:12);
 vis.onStep(big);if(S.set.mode==='yol')yolSync(true);
 const today=S.st.days[dayKey()];
 if(!I.free&&c>=I.target){S.st.done++;S.st.doneper[I.z.id]=(S.st.doneper[I.z.id]||0)+1;qdToday().done++;addXP(20);
  setTimeout(()=>{if(S.cur.id!==I.z.id||S.cur.count<I.target||curView!=='vZikir')return;buzz([30,80,30,80,60]);if(S.set.sk!=='off')playTap(S.set.sk,S.set.vol,true,0);confetti();showDone()},900)}
 if(I.free&&!lapPending&&journey().idx>=100){lapPending=true;setTimeout(()=>{toast(`${fmt(c)} oldu, yolculuk yeniden başlıyor`);fadeSnap(()=>{if(journey().idx>=100)S.cur.lap++;lapPending=false;save()})},900)}
 hud(true);checkQuests();save()}
function undo(){const I0=info();if(S.cur.count<=0){toast('Sayaç zaten sıfırda');return}if(lapPending)return;
 if(I0.free&&journey().idx<=0&&S.cur.lap>0){S.cur.lap--}
 if(!I0.free&&S.cur.count===I0.target){S.st.done=Math.max(0,S.st.done-1);S.st.doneper[I0.z.id]=Math.max(0,(S.st.doneper[I0.z.id]||0)-1);const q=qdToday();q.done=Math.max(0,q.done-1);S.xp=Math.max(0,S.xp-20)}
 S.cur.count--;const I=info();record(-1,I.statId);S.xp=Math.max(0,S.xp-1);buzz(8);vis.snapBack();hud();save()}
function resetCount(){S.cur.count=0;S.cur.lap=0;combo=0;fadeSnap(()=>{});vis.reset();hud();save()}
function fadeSnap(mid){const f=$('#fade');f.classList.add('on');setTimeout(()=>{mid&&mid();yolSync(false);hud();f.classList.remove('on')},380)}
function showDone(){const I=info();
 ov(`<div style="font-family:Amiri,serif;font-size:30px;color:var(--gold2);direction:rtl">تَقَبَّلَ اللّٰهُ</div><h2>Allah kabul etsin</h2>
 <p>${I.seq?esc(I.z.name)+' tamamlandı.':fmt(I.target)+' '+esc(I.z.name)+' tamamlandı.'}</p>
 <p class="mut sm">Bugün ${fmt(S.st.days[dayKey()]||0)} zikir · Toplam ${fmt(S.st.total)}</p>
 <button class="btn" id="dAgain">Yeniden başla</button><button class="btn g" id="dOther" style="margin-top:8px">Başka zikir seç</button><button class="btn g" data-ovclose style="margin-top:8px">Kapat</button>`);
 ovKilit(1500);$('#dAgain').onclick=()=>{ovClose();resetCount()};$('#dOther').onclick=()=>{ovClose();pickerSheet()}}

function hud(pop){
 const I=info(),z=I.show,ar=$('#zAr');
 const okn=z.read?z.read.ok:(z.label&&z.ar?z.name:''),arT=z.ar||'',mean=z.read?z.read.mean:(z.mean||'');
 const has={ar:!!arT,tr:!!okn,mn:!!mean};let tx=S.set.txt||'ar';if(!has[tx])tx=has.ar?'ar':has.tr?'tr':'mn';
 const text=tx==='ar'?arT:tx==='tr'?okn:mean;
 ar.className=tx==='ar'?(z.read&&z.read.quran?'arq':'ar'):'tr';if(tx==='ar'&&z.read)ar.innerHTML=besm(text);else ar.textContent=text||z.name;
 $$('#txSeg button').forEach(b=>{b.classList.toggle('on',b.dataset.tx===tx);b.style.display=has[b.dataset.tx]?'':'none'});$('#txSeg').style.display=(has.ar+has.tr+has.mn)>1?'':'none';
 $('#zNm').textContent=!text?'':(z.no?z.no+'. ':'')+(z.read?z.read.title:(tx==='ar'?z.name+(z.label&&z.label!==z.name?` · ${z.label}`:''):(z.label||z.name)));
 $('#zMn').textContent=(!z.read&&tx==='ar'&&mean.length<90)?mean:'';
 let cnt,frac;
 if(I.seq){$('#zStep').textContent=`${I.z.name} · ${I.stepIdx+1}/${I.z.steps.length} · toplam ${S.cur.count}/${I.target}`;
  const tk=tek1(I),sc=tk?S.cur.count:S.cur.count>=I.target?I.stepTarget:I.stepCount;cnt=`${sc}<small>/ ${tk?I.target:I.stepTarget}</small>`;frac=S.cur.count/I.target}
 else if(I.free){$('#zStep').textContent='Serbest mod';cnt=fmt(S.cur.count);frac=journey().idx/100}
 else{$('#zStep').textContent='';cnt=`${fmt(S.cur.count)}<small>/ ${fmt(I.target)}</small>`;frac=S.cur.count/I.target}
 const ce=$('#zCount');ce.innerHTML=cnt;if(pop){ce.classList.remove('pop');void ce.offsetWidth;ce.classList.add('pop');setTimeout(()=>ce.classList.remove('pop'),120)}
 $('#zBar i').style.width=Math.min(100,frac*100)+'%';vis.frac=frac;$('#vZikir').classList.toggle('own',S.set.mode==='sayac'&&!!SAY[S.set.say].own);
 $('#tgtLbl').textContent=I.seq?I.target:I.free?'∞':fmt(I.target);
 $('#hint').style.display=S.cur.count===0&&S.set.mode==='yol'?'block':'none';
 fitText()}

/* uzun metni kaydırmaya gerek kalmadan sığdır; dokunma alanına yer bırak */
let fitKey='';
function fitText(force){const el=$('#zAr');if(!el)return;if(!el.offsetParent){fitKey='';return}const key=el.textContent+'|'+el.className+'|'+innerWidth+'|'+(window.VH?VH():innerHeight);if(!force&&key===fitKey)return;fitKey=key;delete el.dataset.dar;
 const land=document.body.classList.contains('land');el.style.setProperty('font-size','14px','important');el.style.maxHeight='none';el.style.paddingBottom='';
 const er=el.getBoundingClientRect(),cr=$('#zCard').getBoundingClientRect(),zb=$('#zBottom').getBoundingClientRect(),chrome=Math.max(0,cr.bottom-er.bottom);
 const minStage=land?10:Math.max(170,(window.VH?VH():innerHeight)*.27),avail=zb.top-er.top-chrome-minStage;
 const maxH=Math.round(Math.max(56,Math.min(avail,(window.VH?VH():innerHeight)*(land?.6:.36))));
 const isAr=!el.classList.contains('tr'),n=el.textContent.length;
 let fs=isAr?(n<20?40:n<45?32:28):(n<30?24:20);const min=11;el.style.overflowY='hidden';el.style.maxHeight='none';
 const setF=()=>{el.style.setProperty('font-size',fs+'px','important');el.style.lineHeight=isAr?(fs<16?'1.75':'1.55'):'1.45'};setF();
 const f0=fs,kucult=()=>{while(el.scrollHeight>maxH&&fs>min){fs-=fs>18?2:1;setF()}};kucult();
 /* Besmele ayrı satırdayken sure sığmıyorsa (küçük ekran) aynı satıra alınır; altın rengi kalır */
 if(el.scrollHeight>maxH&&el.querySelector('.bsm')){el.dataset.dar=1;fs=f0;setF();kucult()}
 if(el.scrollHeight>maxH){el.style.maxHeight=maxH+'px';el.style.overflowY='auto'}else{const ex=el.scrollHeight-el.clientHeight;if(ex>0){el.style.paddingBottom=ex+'px';el.style.overflowY='visible'}}}
/* ================= SAYAÇ / YOLCULUK ÇİZİMİ ================= */
const vis=(()=>{
 const cT=$('#cTes'),gT=cT.getContext('2d'),cS=$('#cSay'),gS=cS.getContext('2d');let W=0,H=0,dpr=1,t=0,press=0,anim=0,top=0,bot=0,x0=0,RW=0,glow=0;
 function size(){dpr=Math.min(devicePixelRatio||1,2);const st=$('#stage').getBoundingClientRect();W=st.width;H=st.height;
  for(const c of [cT,cS]){c.width=Math.max(1,W*dpr);c.height=Math.max(1,H*dpr)}
  const land=innerWidth>(window.VH?VH():innerHeight)&&(window.VH?VH():innerHeight)<520;document.body.classList.toggle('land',land);
  if(land){x0=0;RW=W*.5;top=$('.topbar').getBoundingClientRect().bottom-st.top+8;bot=H-8;return}
  x0=0;RW=W;const card=$('#zTop').getBoundingClientRect(),bb=$('#zBottom').getBoundingClientRect();top=card.bottom-st.top+10;bot=bb.top-st.top-6;
  if(bot-top<120){top=Math.max(40,H*.3);bot=Math.max(top+120,H-150)}}
 function loop(){requestAnimationFrame(loop);if(curView!=='vZikir'||document.hidden)return;const m=S.set.mode;
  t+=1/60;press*=.8;glow*=.9;anim+=(S.cur.count-anim)*.18;if(Math.abs(S.cur.count-anim)<.002)anim=S.cur.count;
  if(m==='yol'){const Yp=yolState();gT.setTransform(dpr,0,0,dpr,0,0);gT.clearRect(0,0,W,H);const pad=14,ph=Math.max(80,bot-top),pw=RW-pad*2;
   gT.save();gT.translate(x0+pad,top);gT.beginPath();gT.roundRect?gT.roundRect(0,0,pw,ph,20):gT.rect(0,0,pw,ph);gT.clip();
   try{drawYol2(gT,pw,ph,Yp.key,Yp.f,Yp.n,t)}catch(e){}
   if(glow>.02){gT.fillStyle=`rgba(255,230,160,${.12*glow})`;gT.fillRect(0,0,pw,ph)}
   gT.restore();gT.strokeStyle='rgba(231,194,122,.35)';gT.lineWidth=1.5;gT.beginPath();gT.roundRect?gT.roundRect(x0+pad,top,pw,ph,20):gT.rect(x0+pad,top,pw,ph);gT.stroke();return}
  else{gS.setTransform(dpr,0,0,dpr,0,0);gS.clearRect(0,0,W,H);gS.translate(x0,0);const I=info();drawSay(gS,RW,H,top,bot,S.set.say,{count:I.seq&&!tek1(I)?(S.cur.count>=I.target?I.stepTarget:I.stepCount):S.cur.count,target:I.seq&&!tek1(I)?I.stepTarget:I.target,frac:api.frac||0,t,press,anim:I.seq&&!tek1(I)?(S.cur.count>=I.target?I.stepTarget:I.stepCount):anim})}}
 const api={frac:0,start(){size();anim=S.cur.count;loop()},onStep(){press=1;glow=1},snapBack(){},reset(){anim=0},restyle(){},resize:size};
 addEventListener('resize',()=>{size();layoutCheck();fitText(true);size()});try{const ro=new ResizeObserver(()=>{size();layoutCheck()});ro.observe($('#stage'));ro.observe($('#zTop'));ro.observe($('#zBottom'))}catch(e){}
 return api})();
// ilk açılışta pencere boyu oturana kadar açılış ekranı
let splashDone=false;
function layoutCheck(){const h=(window.VH?VH():innerHeight);const c=document.body.classList,o=c.contains('compact')+2*c.contains('tiny');c.toggle('compact',h<640);c.toggle('tiny',h<500);if(o!==c.contains('compact')+2*c.contains('tiny'))fitText(true);
 if(!splashDone&&(h>=420||innerWidth>h&&h>=260))hideSplash()}
function hideSplash(){if(splashDone)return;splashDone=true;vis.resize();const sp=$('#splash');sp.classList.add('out');setTimeout(()=>sp.remove(),500)}
setTimeout(hideSplash,2600);

/* ================= MOD / YOLCULUK ================= */
let Y=null;
const YKEYS=['hat','hatm','bahce','kervan','cami','cini','ay','sadirvan','yildiz'];
let yolLast=null;
function yolState(){const c=S.set.wcyc||0,st=Math.max(0,YKEYS.indexOf(S.set.yol)),J=journey(),idx=Math.max(0,J.idx);
 if(!c)return{key:YKEYS[st],f:J.N?idx/J.N:0,n:idx};
 const seg=idx>0?Math.floor((idx-1)/c):0,f=(idx-seg*c)/c;return{key:YKEYS[(st+seg)%YKEYS.length],f,n:idx-seg*c}}
function yolSync(announce){if(S.set.mode!=='yol'){yolLast=null;return}const k=yolState().key;if(announce&&yolLast&&k!==yolLast)toast(YOL2[k].n);yolLast=k}
function modArayuz(m){$('#vZikir').dataset.mode=m;$$('#modeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));vis.resize();hud()}
async function setMode(m){if(m!=='yol'&&m!=='sayac')m='sayac';S.set.mode=m;save();modArayuz(m);yolLast=null;yolSync(false)}
$('#modeSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)});

// dokunma: her dokunuş yalnızca 1 sayar; sayaçtaki SIFIR düğmesi sıfırlar
let lastStep=0;const tap=$('#tap');
tap.addEventListener('pointerdown',e=>{e.preventDefault();if(e.isPrimary===false)return;pdT=performance.now();
 if(S.set.mode==='sayac'&&ZRESET.on){const r=tap.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,hit=Math.max(26,ZRESET.r*2.6);
  if(Math.hypot(x-ZRESET.x,y-(ZRESET.y+8))<hit){buzz(10);ask('Sayaç sıfırlansın mı? Çektiklerin istatistiklerde kalır.',resetCount);return}}
 const now=performance.now();if(now-lastStep<60)return;lastStep=now;step()});
let tabla=false;addEventListener('keydown',e=>{if(e.key==='Tab')tabla=true},true);addEventListener('pointerdown',()=>{tabla=false},true); /* düğme Tab ile mi seçildi (fareyle tıklanan düğmeden sonra boşluk yine sayar) */
document.addEventListener('keydown',e=>{if(curView!=='vZikir'||sheet.classList.contains('open')||$('#ov').classList.contains('show'))return;
 const ae=document.activeElement;if((e.code==='Space'||e.code==='Enter')&&tabla&&ae&&ae.matches('button,a,[role=button]')&&!ae.matches('#tabs [data-v=vZikir]'))return; /* klavyeyle seçilmiş düğme: basmak düğmeyi çalıştırır */
 if(e.code==='Space'||e.code==='Enter'){e.preventDefault();step()}else if(e.code==='Backspace'){e.preventDefault();undo()}});
$('#bUndo').onclick=undo;
$('#bReset').onclick=()=>{ask('Sayaç sıfırlansın mı? Çektiklerin istatistiklerde kalır.',resetCount);ovKilit()};
$('#bTarget').onclick=targetSheet;$('#bSound').onclick=()=>designSheet('ses');$('#bDesign').onclick=()=>designSheet(S.set.mode==='yol'?'yol':'sayac');
$('#zPick').onclick=pickerSheet;
$('#txSeg').addEventListener('click',e=>{const b=e.target.closest('[data-tx]');if(b){S.set.txt=b.dataset.tx;save();hud();requestAnimationFrame(()=>vis.resize())}});

/* ================= ZİKİR SEÇİCİ ================= */
const fold=s=>String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s'’‘`\-.,·:;()]/g,'');
const ZCATS=['Tümü','İstiğfar','Salavat','Tesbih','Tevhid','Dua','Esmâ','Okumalar','Benim'];
function pickerSheet(){
 let q='';
 const render=()=>{const cat=S.cat||'Tümü';
  let items=[...D.seqs,...D.zikirs,...S.custom.map(z=>({...z,cat:'Benim',mine:true})),...READZ];
  if(cat==='Benim')items=[...S.custom.map(z=>({...z,mine:true})),...(S.fav||[]).map(getZ).filter(Boolean)];else if(cat!=='Tümü')items=items.filter(z=>z.cat===cat);else items=items.filter(z=>z.cat!=='Okumalar');
  if(q){const n=fold(q);items=[...D.seqs,...D.zikirs,...S.custom,...READZ].filter(z=>fold(z.name+' '+(z.label||'')+' '+(z.mean||'')+' '+(z.cat||'')).includes(n))}
  const card=z=>{const tot=z.seq?z.steps.reduce((a,s)=>a+(S.st.per[s[0]]||0),0):(S.st.per[z.id]||0);
   const long=(z.ar||'').length>110;
   return `<div class="zk ${S.cur.id===z.id?'on':''}" data-pick="${esc(z.id)}" role="button" tabindex="0">
    ${z.mine?`<button class="del" data-del="${esc(z.id)}" aria-label="Sil">✕</button>`:z.no?`<span class="no">${z.no}</span>`:''}
    ${z.ar&&!long?`<div class="a">${esc(z.ar)}</div>`:''}<div class="n">${esc(z.label&&z.label!==z.name?z.label+' · '+z.name:z.name)}</div>
    ${z.mean?`<div class="m">${esc(z.mean)}</div>`:''}
    <div class="meta">${z.seq?z.steps.length+' adım':(z.cat==='Esmâ'&&z.no?'Ebced adedi ':'Adet ')+fmt(z.def)} · Toplam ${fmt(tot)}${z.not?' · '+esc(z.not):''}</div></div>`};
  $('#pkList').innerHTML=items.length?items.slice(0,160).map(card).join(''):cat==='Benim'&&!q?'<p class="mut">Henüz kendi zikrin yok. Aşağıdaki “Kendi zikrini ekle” bölümünden ekleyebilir ya da Dualar\'da bir okumayı “Zikir listeme ekle” ile buraya alabilirsin.</p>':'<p class="mut">Sonuç yok.</p>';
  $('#pkCats').innerHTML=ZCATS.map(c=>`<button class="chip ${c===cat&&!q?'on':''}" data-cat="${c}">${c}</button>`).join('');{const pc=$('#pkCats'),on=pc.querySelector('.chip.on');if(on){const r=on.getBoundingClientRect(),k=pc.getBoundingClientRect();if(r.right>k.right)pc.scrollLeft+=r.right-k.right+8;else if(r.left<k.left)pc.scrollLeft-=k.left-r.left+8}}
  $('#pkNote').style.display=cat==='Esmâ'&&!q?'block':'none'};
 openSheet(`${head('Zikir seç')}<input type="search" id="pkQ" placeholder="Ara: salavat, Yâ Latîf, Fettâh…">
  <div class="chips" id="pkCats" style="margin-top:10px"></div>
  <p class="mut sm" id="pkNote" style="display:none">Esmâ adetleri, ismin ebced değerine dayanan geleneksel sayılardır; bağlayıcı değildir.</p>
  <div id="pkList" style="display:flex;flex-direction:column;gap:10px;margin-top:8px"></div>
  <details class="acc" style="margin-top:14px"><summary>Kendi zikrini ekle</summary><div class="bd2">
   <input type="text" id="fN" placeholder="Okunuşu (zorunlu)" style="margin-top:4px"><input type="text" id="fA" dir="rtl" placeholder="Arapçası (isteğe bağlı)" style="margin-top:8px">
   <input type="text" id="fM" placeholder="Anlamı (isteğe bağlı)" style="margin-top:8px"><label class="mut sm" for="fD" style="display:block;margin-top:8px">Hedef adet</label><input type="number" id="fD" value="100" min="1" max="5000" inputmode="numeric" aria-label="Hedef adet" style="margin-top:4px">
   <button class="btn" id="fAdd" style="margin-top:10px">Ekle ve başla</button></div></details>`,true,b=>{
  render();
  $('#pkQ').addEventListener('input',e=>{q=e.target.value.trim();render()});
  b.addEventListener('click',e=>{
   const c=e.target.closest('[data-cat]');if(c){S.cat=c.dataset.cat;q='';$('#pkQ').value='';save();render();return}
   const d=e.target.closest('[data-del]');if(d){e.stopPropagation();const id=d.dataset.del;ask('Bu zikir listenden silinsin mi? İstatistikler kalır.',()=>{S.custom=S.custom.filter(x=>x.id!==id);if(S.cur.id===id)S.cur={id:'istigfar',target:100,count:0,free:false,lap:0};save();hud();render()});return}
   const p=e.target.closest('[data-pick]');if(p){pick(p.dataset.pick);return}
   if(e.target.id==='fAdd'){const name=$('#fN').value.trim();if(!name){toast('Önce okunuşunu yaz');return}
    const z={id:'c'+Date.now().toString(36),name,ar:$('#fA').value.trim(),mean:$('#fM').value.trim(),def:(n=>Math.max(1,Math.min(5000,isNaN(n)?100:n)))(parseInt($('#fD').value)),cat:'Benim'};
    S.custom.push(z);save();pick(z.id)}})})}
function pick(id,target){closeSheet();const z=getZ(id);if(!z)return;
 if(S.cur.id===id&&!target){showView('vZikir');return}
 S.cur={id,target:target||(z.seq?z.steps.reduce((a,s)=>a+s[1],0):z.def),count:0,free:false,lap:0};combo=0;save();
 showView('vZikir');fadeSnap(()=>{});vis.reset();hud();toast(`${z.name} · ${fmt(S.cur.target)}`)}
function targetSheet(){const I=info();
 if(I.seq){openSheet(`${head('Hedef')}<div class="card"><p style="margin:0">${esc(I.z.name)} sırayla toplam ${I.target} adettir; hedefi değiştirilemez. Şu an ${S.cur.count}/${I.target}.</p></div>`);return}
 const opts=[...new Set([33,99,100,I.z.def,300,500,1000])].sort((a,b)=>a-b);
 openSheet(`${head('Hedef')}<p class="mut" style="margin-top:-6px">${esc(I.z.name)} için kaç adet?</p>
  <div class="chips" style="flex-wrap:wrap">${opts.map(n=>`<button class="chip ${!S.cur.free&&S.cur.target===n?'on':''}" data-n="${n}">${fmt(n)}${n===I.z.def?' · varsayılan':''}</button>`).join('')}<button class="chip ${S.cur.free?'on':''}" data-n="free">∞ Serbest</button></div>
  <div class="row" style="margin-top:12px"><input type="number" id="tC" min="1" max="10000" inputmode="numeric" placeholder="Özel adet"><button class="btn" id="tOk" style="flex:0 0 110px">Uygula</button></div>
  <p class="mut sm">Serbest modda sayaç durmaz; yolculuk her 100'de baştan başlar.</p>`,false,b=>{
  b.addEventListener('click',e=>{const c=e.target.closest('[data-n]');let n=null;
   if(c){if(c.dataset.n==='free'){S.cur.free=true;S.cur.lap=Math.floor(S.cur.count/100)}else n=+c.dataset.n}
   if(e.target.id==='tOk'){n=parseInt($('#tC').value);if(!(n>=1&&n<=10000)){toast('1 ile 10.000 arasında bir sayı gir');return}}
   if(n){S.cur.free=false;S.cur.lap=0;S.cur.target=n;if(S.cur.count>=n){toast(S.cur.count>n?'Sayaç yeni hedefi geçtiği için sıfırlandı':'Sayaç yeni hedefe ulaştığı için sıfırlandı');S.cur.count=0}}
   if(c||e.target.id==='tOk'){save();closeSheet();fadeSnap(()=>{});vis.snapBack();hud()}})})}
const THUMBS={};let thumbCv=null;
function thumb(k0){const key=k0+(document.body.classList.contains('light')?'|L':'');if(THUMBS[key])return THUMBS[key];const [kind,k]=k0.split(':'),w=170,h=170,d=2;if(!thumbCv)thumbCv=document.createElement('canvas');const c=thumbCv;c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
if(kind==='y'){drawYol2(g,w,h,k,.62,20,1.3)}else drawSay(g,w,h,8,h-8,k,{count:23,target:33,frac:23/33,t:1,press:0,anim:23});
 try{THUMBS[key]=c.toDataURL('image/png')}catch(e){THUMBS[key]=''}return THUMBS[key]}
async function designSheet(tab,back){
 const z=info().show;
 const tabs=`<div class="seg" style="display:inline-flex;margin-bottom:12px;max-width:100%;overflow-x:auto">${[['sayac','Sayaç'],['yol','Yolculuk'],['ses','Ses']].map(([k,t])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${t}</button>`).join('')}</div>`;
 let body='';
 if(tab==='tesbih')tab='sayac';
 if(tab==='sayac')body=`<p class="mut sm" style="margin-top:0">Sayaç modunun görünümü.</p><div class="dgrid">${Object.entries(SAY).map(([k,v])=>`<button class="dcard ${S.set.say===k?'on':''}" data-say="${k}"><img alt="" data-pv="s:${k}"><b>${v.n}</b><small>${v.d}</small></button>`).join('')}</div>`;
 else if(tab==='ses')body=`<p class="mut sm" style="margin-top:0">Her çekişte çıkan hafif ses. Dokununca dinlersin ve seçilir.</p>
  <div class="slist">${Object.entries(SOUNDS).map(([k,v])=>`<button class="zk ${S.set.sk===k?'on':''}" data-sk="${k}"><div class="n">${v.n}</div><div class="m">${v.d}</div></button>`).join('')}<button class="zk ${S.set.sk==='off'?'on':''}" data-sk="off"><div class="n">Sessiz</div><div class="m">Yalnızca titreşim</div></button></div>
  <div class="card" style="margin-top:12px"><div class="tog"><div>Ses seviyesi</div><input type="range" id="vol" min="0.1" max="1" step="0.05" value="${S.set.vol??.8}" style="width:150px"></div>
   <div class="tog"><div>Titreşim${'vibrate' in navigator||'switch' in HTMLInputElement.prototype?'':'<small>Bu cihaz titreşimi desteklemiyor</small>'}</div><button class="sw ${S.set.vib?'on':''}" data-sw="vib"></button></div></div>
`;
 else body=`<p class="mut sm" style="margin-top:0">Bir yolculuk seç. İstersen yolculuk ilerledikçe sıradaki tasarıma geçilir.</p>
  <div class="chips" style="flex-wrap:wrap;margin-bottom:10px">${[[0,'Hep aynı kalsın'],[11,'Her 11 adımda'],[33,'Her 33 adımda'],[100,'Her 100 adımda']].map(([n,tx])=>`<button class="chip ${(S.set.wcyc||0)===n?'on':''}" data-wc="${n}">${tx}</button>`).join('')}</div><div class="dgrid">${YKEYS.map(k=>`<button class="dcard ${S.set.yol===k?'on':''}" data-yol="${k}"><img alt="" data-pv="y:${k}"><b>${YOL2[k].n}</b><small>${YOL2[k].d}</small></button>`).join('')}</div>`;
 openSheet(`${head('Tasarım ve Ses',!!back)}${tabs}${body}`,true,b=>{
  b.querySelectorAll('img[data-pv]').forEach(im=>{im.src=thumb(im.dataset.pv)});
  b.addEventListener('click',e=>{const t=e.target;
   const tb=t.closest('[data-tab]');if(tb){designSheet(tb.dataset.tab,back);return}if(back&&t.closest('[data-back]')){back();return}
   const sy=t.closest('[data-say]');if(sy){buzz(8);S.set.say=sy.dataset.say;save();if(S.set.mode!=='sayac')setMode('sayac');hud();b.querySelectorAll('[data-say]').forEach(x=>x.classList.toggle('on',x===sy));return}
   const sk=t.closest('[data-sk]');if(sk){S.set.sk=sk.dataset.sk;save();ac();if(S.set.sk!=='off')playTap(S.set.sk,S.set.vol,false,Math.floor(Math.random()*5));b.querySelectorAll('[data-sk]').forEach(x=>x.classList.toggle('on',x===sk));return}
   const w=t.closest('[data-yol]');if(w){buzz(8);S.set.yol=w.dataset.yol;save();if(S.set.mode!=='yol')setMode('yol');yolLast=null;yolSync(false);b.querySelectorAll('[data-yol]').forEach(x=>x.classList.toggle('on',x===w));return}
   const wc=t.closest('[data-wc]');if(wc){S.set.wcyc=+wc.dataset.wc;save();if(S.set.mode!=='yol')setMode('yol');yolLast=null;yolSync(false);b.querySelectorAll('[data-wc]').forEach(x=>x.classList.toggle('on',x===wc));return}
   const s2=t.closest('[data-sw]');if(s2){S.set[s2.dataset.sw]=!S.set[s2.dataset.sw];save();s2.classList.toggle('on',S.set[s2.dataset.sw]);return}
   });
  const v=b.querySelector('#vol');if(v)v.addEventListener('change',()=>{S.set.vol=+v.value;save();ac();if(S.set.sk!=='off')playTap(S.set.sk,S.set.vol,false,2)})})}

/* ================= DUALAR ================= */
const DCATS=['Namaz Sureleri','Namaz Duaları','Günlük Dualar',"Kur'an Duaları",'İman'];
function dfold(s){return String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s'’‘`´ʼ\-.,·:;()]/g,'')}
function rSrc(r){const m=/· (\d+\. sure)$/.exec(r.src||'');return m&&/^[A-Za-z]/.test(r.src)?r.title.replace(/ Suresi$/,'')+' · '+m[1]:r.src}
function renderDua(){const q=dfold($('#duaQ').value.trim());
 $('#duaCats').innerHTML=DCATS.map(c=>`<button class="chip ${S.dcat===c&&!q?'on':''}" data-dc="${c}">${c}</button>`).join('');
 let it=q?READS.filter(r=>dfold(r.title+' '+r.ok+' '+r.mean+' '+r.src).includes(q)):READS.filter(r=>r.cat===S.dcat||(r.also||[]).includes(S.dcat));if(S.dcat==="Kur'an Duaları")it=it.slice().sort((a,b)=>(a.kord??0)-(b.kord??0));
 $('#duaList').innerHTML=(!q&&S.dcat==="Kur'an Duaları"?`<p class="mut sm" style="margin:0 0 4px">Kur'an-ı Kerîm'de peygamberlerin, meleklerin ve müminlerin dilinden aktarılan ya da Peygamberimize öğretilen dualar. Arapça metin Mushaf'tan ayet ayet alınmıştır.</p>`:'')+it.map(r=>`<div class="zk" data-rd="${r.id}" role="button" tabindex="0"><div class="n">${esc(r.title)}</div>
  <div class="${r.quran?'a arq':'a'}" style="font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.ar.split('\n').pop().replace(/\s*﴿[^﴾]*﴾/g,'')).replace(/^([\s\S]{0,60})\s[\s\S]*$/,(m,a)=>m.length>60?a+' …':m)}</div>
  <div class="m">${esc(rSrc(r))}${r.rep>1?' · '+r.rep+' kez':''}</div></div>`).join('')||'<p class="mut">Sonuç bulunamadı. Başka bir kelime dene.</p>'}
$('#duaQ').addEventListener('input',renderDua);
$('#vDua').addEventListener('click',e=>{const c=e.target.closest('[data-dc]');if(c){S.dcat=c.dataset.dc;$('#duaQ').value='';save();renderDua();return}
 const r=e.target.closest('[data-rd]');if(r)readerSheet(r.dataset.rd)});
function dKeep(){const p=sheet.querySelector('.pn'),st=p.scrollTop,op=[...p.querySelectorAll('details')].map(d=>d.open);const f=()=>{const p2=sheet.querySelector('.pn');p2.querySelectorAll('details').forEach((d,i)=>{if(op[i])d.open=true});p2.scrollTop=st};return ()=>{f();setTimeout(f,80)}}
function dBack(fn){const k=dKeep();return ()=>{fn();k()}}
function readerSheet(id,back,mode){const r=READS.find(x=>x.id===id);if(!r)return;if(!mode){const LL=lg();LL.r[id]=(LL.r[id]||0)+1;save()}mode=mode||'oku';
 if(mode==='ezber'){const LL=lg();LL.m[id]=(LL.m[id]||0)+1;save()}
 S.fav=S.fav||[];const fav=S.fav.includes('r_'+r.id);
 let wi=0,vi=0;const satir=r.ar.split('\n'),bs=satir.length>1&&besVar(satir[0]);const words=satir.map(l=>l.split(' ').map(w=>{if(/﴿/.test(w)){vi++;return `<span class="mut" style="font-size:.7em">${w}</span>`}const ix=wi++;return `<span class="word" data-w="${ix}" data-v="${r.quran?vi:Math.floor(ix/5)}">${w}</span>`}).join(' ')).map((l,i)=>i===0&&bs?`<span class="bsm">${l}</span>`:l+(i<satir.length-1?'<br>':'')).join('');
 openSheet(`${head(esc(r.title),!!back)}<div class="reader">
  <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px">
   <div class="seg" style="flex:0 0 auto;background:var(--card)"><button data-md="oku" class="${mode==='oku'?'on':''}">Oku</button><button data-md="ezber" class="${mode==='ezber'?'on':''}">Ezberle</button></div>
   <div class="seg" style="flex:0 0 auto;background:var(--card)"><button data-fs="-" aria-label="Yazıyı küçült">A−</button><button data-fs="+" aria-label="Yazıyı büyüt">A+</button></div></div>
  <p class="mut sm" style="margin:0 0 8px">${esc(rSrc(r))}${r.rep>1?' · '+r.rep+' kez okunması önerilir':''}</p>
  ${mode==='oku'?`<div class="card"><div class="arb ${r.quran?'arq':'ar'}" style="font-size:${S.set.fs}px">${besm(r.ar)}</div></div>`
   :`<div class="card"><div class="arb ${r.quran?'arq':'ar'}" style="font-size:${S.set.fs}px;line-height:2.2;direction:rtl">${words}</div></div>
     <p class="mut sm">Kelimelere dokunarak gizle ya da aç. Önce “Gizle”ye bas, sonra hatırladıkça “Sonraki kelime” ile kontrol et.</p>
     <div class="row"><button class="btn g" id="ezH">Gizle</button><button class="btn g" id="ezA">Hepsini aç</button></div>
     <div class="row" style="margin-top:8px"><button class="btn" id="ezN">Sonraki kelime</button><button class="btn" id="ezV">${r.quran?'Sonraki ayet':'Sonraki 5 kelime'}</button></div>`}
  ${r.note?`<p class="sm" style="color:var(--gold2)">${esc(r.note)}</p>`:''}
  <div class="sec">Okunuşu</div><div class="ok">${esc(r.ok)}</div>
  <div class="sec">Anlamı</div><div class="mn">${esc(r.mean)}</div>
  ${r.nuzul?`<div class="sec">Ne zaman ve hangi olay üzerine indi?</div><div class="mn">${esc(r.nuzul)}</div>`:''}
  <div class="sec">Zikir olarak çek</div>
  <div class="chips" style="flex-wrap:wrap">${[...new Set([1,3,7,11,33,r.rep||1])].sort((a,b)=>a-b).map(n=>`<button class="chip" data-zk="${n}">${n} kez</button>`).join('')}</div>
  <button class="btn g" id="favB" style="margin-top:10px">${fav?'Zikir listemden çıkar':'Zikir listeme ekle'}</button></div>`,true,b=>{
  const ws=()=>[...b.querySelectorAll('.word')];
  b.addEventListener('click',e=>{const t=e.target;
   if(t.closest('[data-back]')){back();return}
   const md=t.closest('[data-md]');if(md){readerSheet(id,back,md.dataset.md);return}
   const f=t.closest('[data-fs]');if(f){S.set.fs=Math.max(20,Math.min(48,S.set.fs+(f.dataset.fs==='+'?4:-4)));save();b.querySelector('.arb').style.fontSize=S.set.fs+'px';return}
   const w=t.closest('.word');if(w){w.classList.toggle('h');return}
   if(t.id==='ezH')ws().forEach(x=>x.classList.add('h'));
   if(t.id==='ezA')ws().forEach(x=>x.classList.remove('h'));
   if(t.id==='ezN'){const n=ws().find(x=>x.classList.contains('h'));if(n)n.classList.remove('h');else toast('Hepsi açık; önce “Gizle”ye bas')}
   if(t.id==='ezV'){const all=ws(),i0=all.findIndex(x=>x.classList.contains('h'));if(i0<0){toast('Hepsi açık; önce “Gizle”ye bas');return}const v=all[i0].dataset.v;all.filter(x=>x.dataset.v===v).forEach(x=>x.classList.remove('h'))}
   if(t.id==='favB'){const k='r_'+r.id;S.fav=S.fav||[];if(S.fav.includes(k)){S.fav=S.fav.filter(x=>x!==k);toast('Zikir listenden çıkarıldı')}else{S.fav.push(k);toast('Zikir listene eklendi (Zikir seç › Benim)')}save();t.textContent=S.fav.includes(k)?'Zikir listemden çıkar':'Zikir listeme ekle';return}
   const z=t.closest('[data-zk]');if(z)pick('r_'+r.id,+z.dataset.zk)})})}

/* ================= ÖĞREN ================= */
const TILES=[['quiz','Bilgi Yarışması','1.000+ soru, açıklamalı','؟'],['cocuk','Çocuklar İçin','Elif-Ba, kısa dualar, oyun','ب'],['vakit','Vakit Namazları','Hangi namazda ne okunur','و'],['namazE','Namaz Kılınışı','Erkekler için','ص'],['namazK','Namaz Kılınışı','Kadınlar için','ص'],['abdest','Abdest','Adım adım','و'],['elif','Elif-Ba','Harfler, harekeler, test','ا'],
 ['ezber','Kur\'an Ezber','Kısa sureleri ezberle','ق'],['peyg','Peygamberler','Kur\'an\'da adı geçen 25 peygamber','ن'],['esler','Peygamberlerin Eşleri','Peygamberlere göre, hayatlarıyla','م'],['sahabe','Sahabeler','62 sahabinin hayatı','ص'],
 ['hadis','Hadisler','1.956 hadis, aranabilir','ح'],['bilgi','Dinî Bilgiler','Şartlar, farzlar, kitaplar','ع'],['kandil','Mübarek Gün ve Geceler','Yaklaşan kandil ve bayramlar','ل']];
function renderOgren(){const nk=kandiller()[0];
 const kt=nk?`<button class="tile" data-tl="kandil"><span class="gl" style="font-family:var(--ui);font-weight:600;font-size:36px">${nk.days===0?'Bugün':nk.days}</span><span><b>${esc(nk.n)}</b><small>${nk.days===0?(nk.night?'Bu akşam':nk.date.toLocaleDateString('tr-TR',{day:'numeric',month:'long'})):nk.days+' gün sonra · '+nk.date.toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+(nk.night?' akşamı':'')}</small></span></button>`:'';
 $('#tiles').innerHTML=kt+TILES.map(([k,t,s,g])=>`<button class="tile ${k==='kandil'?'wide':''}" data-tl="${k}"><span class="gl">${g}</span><span><b>${t}</b><small>${s}</small></span></button>`).join('');
 try{$('#hijriLine').textContent=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})+' · '+new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date()).replace(/(^|\s)0(\d)/,'$1$2')}catch(e){}
$('#nextKandil').innerHTML='';}
$('#vOgren').addEventListener('click',e=>{const t=e.target.closest('[data-tl]');if(t)openLearn(t.dataset.tl)});
function hij(d){try{const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(d);const g=t=>+(p.find(x=>x.type===t)?.value||'').replace(/\D/g,'');return{d:g('day'),m:g('month')}}catch(e){return null}}
const RESMI=[['Regaib Kandili','2026-12-10',1],['Miraç Kandili','2027-01-04',1],['Berat Kandili','2027-01-22',1],['Ramazan’ın ilk günü','2027-02-08',0],['Kadir Gecesi','2027-03-05',1],
 ['Kurban Bayramı','2027-05-16',0],['Mevlid Kandili','2027-08-13',1],['Regaib Kandili','2027-12-02',1],['Miraç Kandili','2027-12-24',1]];
function kandiller(){const out=[],base=new Date();base.setHours(12,0,0,0);const dd=d=>Math.round((d-base)/864e5);
 for(const [n,ds,night] of RESMI){const d=new Date(ds+'T12:00:00');if(dd(d)>=0&&!out.some(x=>x.n===n))out.push({n,date:d,days:dd(d),night:!!night,ok:1})}
 const ev=[['Ramazan Bayramı',h=>h.m===10&&h.d===1,0],['Kurban Bayramı Arefesi',h=>h.m===12&&h.d===9,0],['Hicri Yılbaşı',h=>h.m===1&&h.d===1,0],['Aşure Günü',h=>h.m===1&&h.d===10,0]];
 const seen={};for(let i=0;i<400;i++){const d=new Date(base.getTime()+i*864e5),h=hij(d);if(!h)break;for(const [n,f,night] of ev){if(!seen[n]&&f(h,d)){seen[n]=1;out.push({n,date:d,days:i,night:!!night,ok:0})}}}
 return out.sort((a,b)=>a.days-b.days)}
function eslerSheet(pi,wi,ob){const PE=L.peygamberEsleri;const life=n=>(L.peygamberler.find(x=>x[0]===n)||['',''])[1];
 if(pi==null){openSheet(`${head('Peygamberlerin Eşleri')}<p class="mut sm" style="margin-top:0">Bir peygambere dokun: hayatını ve eşlerini gör. Kur'an'da ve sahih kaynaklarda eşleri hakkında bilgi bulunan peygamberler listelenmiştir; adı geçmeyen eşler ayetteki ifadeyle anılmıştır. Hz. Yahyâ ile Hz. Îsâ'nın evlenmediği bilinir; diğer peygamberlerin eşleri hakkında güvenilir bilgi bulunmamaktadır.</p><div style="display:flex;flex-direction:column;gap:10px">${PE.map(([n,w],i)=>`<div class="zk" data-pi="${i}"><div class="n">${esc(n)}</div><div class="m">${w?esc(w.map(x=>x[0]).join(', ')):'12 eş · Ümmühât-ı Mü’minîn (müminlerin anneleri)'}</div></div>`).join('')}</div>`,true,b=>b.addEventListener('click',e=>{const x=e.target.closest('[data-pi]');if(x)eslerSheet(+x.dataset.pi)}));return}
 const [pn,ws0]=PE[pi],ws=ws0||L.esler;
 if(wi==null){openSheet(`${head(esc(pn),true)}<div class="card"><div class="mn" style="line-height:1.65">${esc(life(pn))}</div></div><div class="sec">Eşi / Eşleri</div><div style="display:flex;flex-direction:column;gap:10px">${ws.map(([n],i)=>`<div class="zk" data-wi="${i}"><div class="n">${esc(n)}</div></div>`).join('')}</div>`,true,b=>b.addEventListener('click',e=>{if(e.target.closest('[data-back]')){eslerSheet();return}const x=e.target.closest('[data-wi]');if(x)eslerSheet(pi,+x.dataset.wi)}));return}
 const [wn,wt]=ws[wi];openSheet(`${head(esc(wn),true)}<p class="mut sm" style="margin-top:0">${esc(pn)}</p><div class="card"><div class="mn" style="line-height:1.65">${esc(wt)}</div></div>`,true,b=>b.addEventListener('click',e=>{if(e.target.closest('[data-back]'))(ob||(()=>eslerSheet(pi)))()}))}
/* Dinî Bilgiler ile Mübarek Gün ve Geceler listelerinde ada dokununca açılan açıklamalar: metinler data/aciklama.js içinde, halifelerin hayatı hayat.js'ten */
const acAd=i=>i.split(/ — | \(/)[0];
function acMetin(ad){const A=L.aciklama||{};if(Object.prototype.hasOwnProperty.call(A,ad))return A[ad];if(ad.startsWith('Hz. ')){const s=(L.sahabe||[]).find(x=>x[0]===ad);if(s)return[s[1],'','Öğren › Sahabeler bölümünden']}return null}
const acGovde=a=>`<div class="ac2b"><p>${esc(a[0])}</p>${a[1]?`<p class="mut sm">Kaynak: ${esc(a[1])}</p>`:a[2]?`<p class="mut sm">${esc(a[2])}</p>`:''}</div>`;
const acSatir=(ad,ic,a)=>`<details class="ac2" data-ad="${esc(ad)}"><summary>${ic}</summary>${acGovde(a)}</details>`;
function acListe(arr){return arr.some(i=>acMetin(acAd(i)))?`<div>${arr.map(i=>{const a=acMetin(acAd(i));return a?acSatir(acAd(i),`<span>${esc(i)}</span>`,a):`<div class="tog"><span>${esc(i)}</span></div>`}).join('')}</div>`:`<ul>${arr.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`}
function accList(arr){return arr.map(([t,b])=>`<details class="acc"><summary>${esc(t)}</summary><div class="bd2">${esc(b)}</div></details>`).join('')}
function openLearn(k,back,focus){if(k==='quiz'){showView('vQuiz');return}if(k==='cocuk'){kidHome();return}
const LL=lg();LL.l[k]=(LL.l[k]||0)+1;save();
 const fb=b=>{if(back)b.addEventListener('click',e=>{if(e.target.closest('[data-back]'))back()});if(focus){const d=[...b.querySelectorAll('details')].find(x=>focus.startsWith('ad:')?x.dataset.ad===focus.slice(3):!x.dataset.ad&&x.querySelector('summary').textContent===focus);if(d){d.open=true;const u=d.parentElement.closest('details');if(u)u.open=true;const p=sheet.querySelector('.pn');setTimeout(()=>{p.scrollTop=Math.max(0,d.offsetTop-80)},30)}}};
 if(k==='namazE'||k==='namazK'){const N=L.namaz;let g=k==='namazE'?'erkek':'kadin';
  const r=()=>openSheet(`${head('Namaz Kılınışı')}<div class="seg" style="margin-bottom:12px;display:inline-flex"><button data-g="erkek" class="${g==='erkek'?'on':''}">Erkek</button><button data-g="kadin" class="${g==='kadin'?'on':''}">Kadın</button></div>
   <p class="mut sm" style="margin-top:0">${esc(N.not)}</p>
   <div class="steps">${N[g].map(([t,d],i)=>`<div class="step"><div class="fig">${namazFig(i,g==='kadin'?'k':'e')}</div><div><b>${esc(t)}</b>${esc(d)}</div></div>`).join('')}</div>
   <div class="sec">Okunan dualar</div><div class="chips" style="flex-wrap:wrap">${['subhaneke','fatiha','ruku','secde','ettehiyyatu','allahummesalli','allahummebarik','rabbenaatina','rabbenagfirli','kunut1','kunut2'].map(id=>{const x=READS.find(r=>r.id===id);return `<button class="chip" data-open="${id}">${esc(x.title)}</button>`}).join('')}</div>
   <div class="sec">Erkek ve kadın arasındaki farklar</div><div class="card"><ul style="margin:0;padding-left:18px">${N.farklar.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
   <div class="sec">Vakitlere göre rekâtlar</div><div class="card">${N.rekat.map(([v,x])=>`<div class="tog"><b>${v}</b><span class="mut" style="text-align:right">${x}</span></div>`).join('')}</div>
   <div class="sec">Bilmekte fayda var</div><div class="card"><ul style="margin:0;padding-left:18px">${N.ipuclari.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`,true,b=>{
   b.addEventListener('click',e=>{const s=e.target.closest('[data-g]');if(s){g=s.dataset.g;r()}const o=e.target.closest('[data-open]');if(o)readerSheet(o.dataset.open,dBack(r))})});
  r();return}
 if(k==='abdest'){const r=()=>openSheet(`${head('Abdest')}<div class="steps">${L.abdest.map(([t,d],i)=>`<div class="step"><div class="fig">${abdestFig(i)}</div><div><b>${esc(t)}</b>${esc(d)}</div></div>`).join('')}</div>
  <button class="btn g" style="margin-top:14px" data-open="abdestsonra">Abdest duasını aç</button>`,true,b=>b.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o)readerSheet(o.dataset.open,dBack(r))}));r();return}
 if(k==='peyg'){openSheet(`${head('Peygamberler',!!back)}<p class="mut sm" style="margin-top:0">Kur'an'da adı geçen 25 peygamber, gönderiliş sırasına göre.</p>${accList(L.peygamberler)}`,true,fb);return}
 if(k==='esler'){if(focus){const pi=L.peygamberEsleri.findIndex(x=>!x[1]),wi=L.esler.findIndex(x=>x[0]===focus);if(pi>=0&&wi>=0)return eslerSheet(pi,wi,back)}return eslerSheet()}
 if(k==='sahabe'){openSheet(`${head('Sahabeler',!!back)}<p class="mut sm" style="margin-top:0">İlk on, cennetle müjdelenen aşere-i mübeşşeredir.</p>${accList(L.sahabe)}`,true,fb);return}
 if(k==='bilgi'){openSheet(`${head('Dinî Bilgiler',!!back)}${L.bilgiler.map(x=>`<details class="acc"><summary>${esc(x.t)}</summary><div class="bd2">${x.d?`<p style="margin-top:0;line-height:1.65">${esc(x.d)}</p><div class="sec" style="margin-top:6px">${x.i.some(i=>acMetin(acAd(i)))?'Dokun, açıklaması açılsın':'Özet'}</div>`:''}${acListe(x.i)}</div></details>`).join('')}<p class="mut sm" style="margin-top:14px">Fıkhî bilgiler Hanefi mezhebine göredir.</p>`,true,fb);return}
 if(k==='kandil'){const ks=kandiller();openSheet(`${head('Mübarek Gün ve Geceler',!!back)}<p class="mut sm" style="margin-top:0">Bir güne dokun: açıklaması açılsın.</p><div class="tog" style="border-bottom:1px solid var(--line)"><b class="mut sm">Gün / gece</b><b class="mut sm">Kalan gün</b></div>${ks.map(x=>{const ic=`<div><b>${esc(x.n)}</b><small>${x.date.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})}${x.night?' akşamı':''}${x.ok?'':' · hesaplanan tarih'}</small></div><span class="big" style="font-size:22px">${x.days===0?'Bugün':x.days}</span>`,a=acMetin(x.n);return a?acSatir(x.n,ic,a):`<div class="tog">${ic}</div>`}).join('')||'<p class="mut">Tarih bulunamadı.</p>'}${/* yalnız bu sayfada bulunan ve tarihi listede olmayan açıklamalar: tarihsiz satır (aramadan açılabilsin) */Object.keys(L.aciklama||{}).filter(ad=>!ks.some(x=>x.n===ad)&&!(L.bilgiler||[]).some(x=>x.i.some(i=>acAd(i)===ad))).map(ad=>acSatir(ad,`<b>${esc(ad)}</b>`,acMetin(ad))).join('')}
  <p class="mut sm" style="margin-top:14px">Tarihler Diyanet İşleri Başkanlığı dinî günler takviminden alınmıştır. “Hesaplanan tarih” yazanlar Ümmü’l-Kurâ takvimine göre hesaplanır; Diyanet takviminden bir gün farklı olabilir. Kandil geceleri, yazılı tarihin akşamı güneş batınca başlar.</p>`,true,fb);return}
 if(k==='elif')return elifSheet('harf');
 if(k==='vakit')return vakitSheet(0);
 if(k==='hadis')return hadisSheet();
 if(k==='ezber')return ezberSheet()}

function letterForms(ch){const nb=L.elifba.bitismeyen.includes(ch),Z='ـ'; /* bağlantı çizgisi (kaşîde): iPhone görünmez bağlama işaretini harf sonunda uygulamıyor */return [['Tek',ch],['Başta',nb?ch:ch+Z],['Ortada',nb?Z+ch:Z+ch+Z],['Sonda',Z+ch]]}
function elifSheet(tab,li){
 const E=L.elifba;
 const tabs=`<div class="seg" style="display:inline-flex;margin-bottom:12px">${[['harf','Harfler'],['ders','Dersler'],['test','Test']].map(([k,t])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${t}</button>`).join('')}</div>`;
 let body='';
 if(tab==='harf'&&li==null)body=`<p class="mut sm" style="margin-top:0">Harfe dokun: dört yazılışını ve nasıl okunduğunu gör.</p><div class="lgrid">${E.harfler.map((h,i)=>`<button data-li="${i}"><span class="lt">${h[0]}</span><small>${h[1]}</small></button>`).join('')}</div>`;
 else if(tab==='harf'){const h=E.harfler[li];body=`<div class="card" style="text-align:center"><div class="harf" style="font-size:96px">${h[0]}</div><h2>${h[1]}</h2><p class="mut" style="margin:4px 0">Ses: ${esc(h[2])}${E.kalin.includes(h[0])?' · kalın harf':''}</p><p style="margin:6px 0 0">${esc(h[3])}</p></div>
  <div class="sec">Yazılışları</div><div class="forms">${letterForms(h[0]).map(([t,f])=>`<div><span class="ar">${f}</span><small>${t}</small></div>`).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn g" data-li="${(li-1+E.harfler.length)%E.harfler.length}">‹ Önceki</button><button class="btn g" data-li="${(li+1)%E.harfler.length}">Sonraki ›</button></div>
  <button class="btn g" data-tab="harf" style="margin-top:8px">Tüm harfler</button>`}
 else if(tab==='ders')body=E.dersler.map(d=>`<details class="acc"><summary>${esc(d.t)}</summary><div class="bd2"><p style="margin-top:0">${esc(d.d)}</p><div class="ex">${d.ornek.map(([a,o])=>`<div class="exi"><span class="ar">${a}</span><small>${esc(o)}</small></div>`).join('')}</div></div></details>`).join('');
 else body=`<div id="elT"></div>`;
 openSheet(`${head('Elif-Ba')}${tabs}${body}`,true,b=>{
  b.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){elifSheet(t.dataset.tab);return}
   const l=e.target.closest('[data-li]');if(l){elifSheet('harf',+l.dataset.li);return}
   });
  if(tab==='test')elifTest()})}
function elifTest(){const H=L.elifba.harfler;let n=0,ok=0;const box=$('#elT');
 const q=()=>{if(n>=10){const xp=ok*3;addXP(xp);if(ok>(S.elif.best||0))S.elif.best=ok;const LL=lg();LL.e[0]++;LL.e[1]+=ok;save();if(ok>=8)confetti();
   box.innerHTML=`<div class="card" style="text-align:center"><div class="big">${ok}/10</div><p>${ok>=8?'Maşallah, harfleri çok iyi tanıyorsun.':ok>=5?'Güzel gidiyor, biraz daha tekrar.':'Harfler sekmesinden tekrar edip yeniden dene.'}</p><p class="mut sm">En iyi: ${S.elif.best}/10</p><button class="btn" id="elAg">Yeniden dene</button></div>`;$('#elAg').onclick=elifTest;return}
  const a=H[Math.floor(Math.random()*H.length)],rev=Math.random()<.5,opts=shuffle([a,...shuffle(H.filter(x=>x!==a)).slice(0,3)]);
  box.innerHTML=`<div class="qhead"><span>Soru ${n+1}/10</span><span>${ok} doğru</span></div>
   <div class="card" style="text-align:center">${rev?`<p class="mut" style="margin:0">Hangi harf?</p><h2 style="font-size:34px;margin:6px 0">${a[1]}</h2>`:`<p class="mut" style="margin:0">Bu harfin adı ne?</p><div class="harf" style="font-size:80px">${a[0]}</div>`}</div>
   <div class="${rev?'grid2':''}">${opts.map((o,i)=>`<button class="qopt" data-i="${i}" style="${rev?'text-align:center;font-family:Amiri,serif;font-size:34px;line-height:1.75;padding:0 16px 6px':''}">${rev?o[0]:o[1]}</button>`).join('')}</div>`;
  box.querySelectorAll('.qopt').forEach(btn=>btn.onclick=()=>{const c=opts[+btn.dataset.i]===a;if(c)ok++;btn.classList.add(c?'ok':'bad');
   if(!c)box.querySelectorAll('.qopt')[opts.indexOf(a)].classList.add('ok');buzz(c?10:[20,40,20]);box.querySelectorAll('.qopt').forEach(x=>x.style.pointerEvents='none');n++;box.insertAdjacentHTML('beforeend',`<button class="btn" id="elN" style="margin-top:12px">${n>=10?'Sonucu gör':'Sonraki soru'}</button>`);const nb=box.querySelector('#elN');nb.onclick=q;nb.scrollIntoView({block:'nearest'})})};
 q()}
function ezberSheet(){const list=READS.filter(r=>r.quran&&r.cat==='Namaz Sureleri');
 openSheet(`${head('Kur\'an Ezber')}<p class="mut sm" style="margin-top:0">Bir sure seç. “Ezberle” modunda kelimeleri gizleyip tek tek açarak ezberini kontrol et.</p><div style="display:flex;flex-direction:column;gap:10px">${list.map(r=>`<div class="zk" data-ez="${r.id}"><div class="n">${esc(r.title)}</div><div class="m">${esc(rSrc(r))}</div></div>`).join('')}</div>`,true,b=>b.addEventListener('click',e=>{const z=e.target.closest('[data-ez]');if(z)readerSheet(z.dataset.ez,dBack(ezberSheet),'ezber')}))}


/* ---- Hadisler: HadeethEnc.com Türkçe sürümü uygulamanın içinde; metinler kaynaktaki gibi, değiştirilmeden gösterilir ---- */
let HDp=null;const hYukle=(src,ad)=>new Promise((res,rej)=>{if(window[ad])return res();const sc=document.createElement('script');sc.src=src;sc.onload=()=>window[ad]?res():rej();sc.onerror=rej;document.head.appendChild(sc)});
function loadHadis(){return HDp||(HDp=Promise.all([hYukle('data/hadis.js','ZK_HADIS'),hYukle('data/hadis_not.js','ZK_HNOT')]).then(()=>window.ZK_HADIS,e=>{HDp=null;throw e}))}
const hNorm=s=>String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’'`´-]/g,'');
let HIDX=null;const HSRC='HadeethEnc.com — Tercüme Edilmiş Nebevî Hadisler Ansiklopedisi';
/* Konular tek düğmede: ekranda açılıp kapanan ikinci sıra yok. 69: kaynakta adı İngilizce, veri değiştirilmeden yalnız Türkçe gösterilir */
const hKonuAd=c=>c[0]===69?"Ehl-i Sünnet ve'l-Cemaat":c[1];
let hKT=-1e9;const hHizli=()=>performance.now()-hKT<320; /* çift dokunmada ikinci dokunuş yeni açılan ekrana geçmesin */
function hadisKonu(cat,sec,geri){hKT=performance.now();const HD=window.ZK_HADIS,n={};HD.h.forEach(h=>h[8].forEach(k=>n[k]=(n[k]||0)+1));
 const sat=(id,ad,s)=>`<button class="hkr${cat===id?' on':''}" data-hk="${id}"${cat===id?' aria-current="true"':''}><span>${esc(ad)}</span><small>${fmt(s)}</small></button>`;
 openSheet(`${head('Konu seç',true)}<div class="hkl">${sat(0,'Bütün hadisler',HD.h.length)}</div>${HD.cats.filter(c=>!c[2]).map(t=>{const a=HD.cats.filter(c=>c[2]===t[0]);return`<div class="sec">${esc(hKonuAd(t))}</div><div class="hkl">${a.length>1?sat(t[0],'Hepsi',n[t[0]]):''}${a.map(c=>sat(c[0],hKonuAd(c),n[c[0]])).join('')}</div>`}).join('')}`,true,b=>{
  if(cat)b.querySelector('.hkr.on')?.scrollIntoView({block:'center'});
  b.addEventListener('click',e=>{if(hHizli())return;if(e.target.closest('[data-back]')){geri();return}const r=e.target.closest('[data-hk]');if(r){hKT=performance.now();sec(+r.dataset.hk)}})})}
async function hadisSheet(q='',cat=0,lim=30,only){
 if(!window.ZK_HADIS||!window.ZK_HNOT){openSheet(`${head('Hadisler')}<p class="mut">Hadisler yükleniyor…</p>`,true);try{await loadHadis()}catch(e){openSheet(`${head('Hadisler')}<p class="mut">Hadisler yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.</p><button class="btn" id="hRetry">Tekrar dene</button>`,true,b=>b.querySelector('#hRetry').onclick=()=>hadisSheet(q,cat));return}}
 const HD=window.ZK_HADIS;if(!HIDX)HIDX=HD.h.map(h=>hNorm(h[1]+' '+h[3]+' '+h[7]));
 const ct=HD.cats.find(c=>c[0]===cat);
 const words=hNorm(q).split(/\s+/).filter(Boolean);
 let res=[];HD.h.forEach((h,ix)=>{if(cat&&!h[8].includes(cat))return;if(words.length&&!words.every(w=>HIDX[ix].includes(w)))return;res.push(ix)});
 (only?(h=>{const t=document.createElement('div');t.innerHTML=h;const r=$('#hRes');if(r)r.innerHTML=t.querySelector('#hRes').innerHTML}):openSheet)(`${head('Hadisler')}<input type="search" id="hQ" value="${esc(q)}" placeholder="Ara: sabır, komşu, namaz, anne…" autocomplete="off">
  <div class="hkb"><button class="btn g" id="hKonu" aria-haspopup="dialog"><span>Konu: <b>${ct?esc(hKonuAd(ct)):'Bütün hadisler'}</b></span><i>▾</i></button>${ct?'<button class="btn g" id="hKonuX" aria-label="Konuyu kaldır, bütün hadisleri göster">✕</button>':''}</div>
  <div id="hRes"><p class="mut sm" style="margin:6px 0 10px">${fmt(res.length)} hadis · Kaynak: ${HSRC}, Türkçe sürüm ${HD.version}</p>
  <div style="display:flex;flex-direction:column;gap:10px">${res.slice(0,lim).map(ix=>{const h=HD.h[ix];return`<div class="zk" data-h="${ix}"><div class="n" style="white-space:normal;line-height:1.45">${esc(h[1])}</div><div class="m">${esc(h[6])} · ${esc(h[7])}${(window.ZK_HNOT||{})[h[0]]?' · <b style="color:var(--gold2)">Rahle’nin notu var</b>':''}</div></div>`}).join('')||`<p class="mut">${ct?'Bu konuda sonuç yok. Başka bir kelimeyle dene ya da konuyu kaldır.':'Sonuç yok. Başka bir kelimeyle dene.'}</p>`}</div>
  ${res.length>lim?`<button class="btn g" id="hMore" style="margin-top:12px">Daha fazla göster (${fmt(res.length-lim)} kaldı)</button>`:''}</div>
  <p class="mut sm" style="margin-top:16px">HadeethEnc.com'un 2.150 hadisinden, Diyanet'in kitaplarında karşılığı bulunan 1.956 hadis yer alır; ötekiler çıkarılmıştır. Hadislerin metinleri, açıklamaları ve faydaları Türkçe tercümeden değiştirilmeden alınmıştır. Metin, Arapçasından ya da Diyanet kitaplarındaki anlatımdan (Hanefî mezhebi) ayrılıyorsa ya da açıklamadaki bir sözün Diyanet kaynaklarında karşılığı bulunamadıysa altında “Rahle’nin notu” vardır. Tercümeyle ilgili görüşünü kaynağa iletebilirsin: hadeethenc.com</p>`,true,b=>{
  const inp=b.querySelector('#hQ');let tm;inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>hadisSheet(inp.value,cat,lim,1),400)});
  b.addEventListener('click',e=>{if(hHizli())return;if(e.target.closest('.hkb'))clearTimeout(tm);if(e.target.closest('#hKonu')){hadisKonu(cat,k=>hadisSheet(inp.value,k),dBack(()=>hadisSheet(inp.value,cat,lim)));return}if(e.target.closest('#hKonuX')){hKT=performance.now();hadisSheet(inp.value);return}
   if(e.target.id==='hMore'){const k=dKeep();hadisSheet(inp.value,cat,lim+30);k();return}
   const r=e.target.closest('[data-h]');if(!r)return;hadisDetail(+r.dataset.h,dBack(()=>hadisSheet(inp.value,cat,lim)))})})}
/* Hadis notları (data/hadis_not.js): tercüme ya da açıklama, Arapça metinden veya Diyanet'in anlatımından ayrılıyorsa. Kaynak metne dokunulmaz (HadeethEnc şartı) */
const hNot=h=>{if(!window.ZK_HNOT)return'<p class="mut sm" style="margin:10px 0 0">Rahle’nin bu hadisle ilgili notu olabilir ama yüklenemedi. İnternet bağlantını kontrol edip yeniden aç.</p>';const n=window.ZK_HNOT[h[0]];if(!n)return'';const l=n.length>1?`<ul style="margin:4px 0 0;padding-left:18px">${n.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:' '+esc(n[0]);return`<div class="sm" data-hnot style="margin:10px 0 0;padding:8px 12px;border:1px solid var(--line);border-radius:12px;line-height:1.55"><b>Rahle’nin notu:</b>${l}</div>`};
function hadisDetail(ix,onBack){const HD=window.ZK_HADIS,h=HD.h[ix];const ben=h[5]?h[5].split('\n').filter(Boolean):[];
 openSheet(`${head('Hadis',!!onBack)}<div class="card arb ar" style="font-size:24px;line-height:1.9;text-align:right;direction:rtl">${esc(h[2])}</div>
    <div class="sec">Türkçe</div><div class="mn" style="line-height:1.65">${esc(h[3])}</div>
    ${hNot(h)}
    <p class="sm" style="color:var(--gold2);margin:10px 0 0">${esc(h[6])} · ${esc(h[7])}</p>
    ${h[4]?`<div class="sec">Açıklama</div><div class="mn" style="line-height:1.65">${esc(h[4])}</div>`:''}
    ${ben.length?`<div class="sec">Hadisten faydalar</div><ul style="padding-left:18px;line-height:1.6">${ben.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
    <p class="mut sm" style="margin-top:14px">Kaynak: ${HSRC} · hadeethenc.com/tr/browse/hadith/${h[0]} · Türkçe sürüm ${HD.version} (${HD.updated}). Metin kaynaktaki gibidir.</p>`,true,b2=>b2.addEventListener('click',ev=>{if(ev.target.closest('[data-back]')&&onBack)onBack()}))}

/* ---- Vakit namazları (Hanefi) ---- */
const VAKIT=[['Sabah',[['Sünnet',2,'S2'],['Farz',2,'F2']]],['Öğle',[['İlk sünnet',4,'SM'],['Farz',4,'F4'],['Son sünnet',2,'S2']]],
 ['İkindi',[['Sünnet',4,'SG'],['Farz',4,'F4']]],['Akşam',[['Farz',3,'F3'],['Sünnet',2,'S2']]],
 ['Yatsı',[['İlk sünnet',4,'SG'],['Farz',4,'F4'],['Son sünnet',2,'S2'],['Vitir (vacip)',3,'V3']]],['Cuma',[['İlk sünnet',4,'SM'],['Farz',2,'CF'],['Son sünnet',4,'SM']]]];
const ZAMM=['fil','kureys','maun','kevser','kafirun','nasr','tebbet','ihlas','felak','nas','asr'];
let vMode='tek',vRole='cemaat';
function rakatlar(v,part,n,tp,mode,role){
 const ACC={'Sünnet':'sünnetini','Farz':'farzını','İlk sünnet':'ilk sünnetini','Son sünnet':'son sünnetini'};
 const farz=tp[0]==='F'||tp==='CF',cem=mode==='cem'&&(farz||tp==='V3'),imam=cem&&role==='imam',uy=cem&&role==='cemaat';
 const cehri=(v==='Sabah'||v==='Akşam'||v==='Yatsı'||v==='Cuma'||tp==='V3');
 const niyet=tp==='V3'?'vitir namazını':`bugünkü ${v.toLocaleLowerCase('tr')} namazının ${ACC[part]}`;
 const R=(id,t,x)=>['r',id,t,x],T=t=>['t',t],Z=x=>['z',x];
 const out=[];
 for(let k=1;k<=n;k++){const it=[];const ses=cehri&&(k<=2||tp==='V3'),sesli=imam&&ses;
  if(k===1){it.push(T(`Niyet: “Niyet ettim Allah rızası için ${niyet} kılmaya${uy?', uydum hazır olan imama':''}.”`));
   if(imam)it.push(T('İmamet için ayrıca niyet şart değildir; arkasında kadınlar da namaz kılacaksa imamlığa da niyet edilir.'));
   it.push(T(imam?'İftitah tekbirini sesli alır: “Allâhu Ekber”.':uy?'İmam iftitah tekbirini aldıktan sonra sen de tekbir al.':'İftitah tekbiri: “Allâhu Ekber”.'));
   it.push(R('subhaneke',null,imam?'gizli':uy?'okursun, sonra susarsın':''));
   if(!uy)it.push(R('euzu','Eûzü-Besmele',imam?'gizli':''))}
  else if(k===3&&tp==='SG')it.push(T('Tekbirle ayağa kalk.'),R('subhaneke'),R('euzu','Eûzü-Besmele'));
  else it.push(T(uy?'İmamla birlikte tekbirle ayağa kalk.':imam?'Tekbiri sesli alarak ayağa kalk, gizlice Besmele çek.':'Tekbirle ayağa kalk, Besmele çek.'));
  const farzSon=(tp==='F4'||tp==='F3')&&k>=3;
  if(uy){it.push(T(ses?'İmam Fâtiha ve zamm-ı sureyi sesli okur; sen okumadan dinlersin.':'İmam kıraati gizli okur; sen okumadan sessizce beklersin.'));if(ses)it.push(T('İmam Fâtiha’yı bitirince içinden “Âmin” de.'))}
  else{it.push(R('fatiha',null,imam?(sesli?'sesli':'gizli'):''));if(imam)it.push(T('Fâtiha’dan sonra “Âmin”i gizlice söyler.'));
   if(!farzSon)it.push(Z(imam?(sesli?'sesli':'gizli'):''));else it.push(T('Farzın bu rekâtında Fâtiha’dan sonra sure okunmaz.'))}
  if(tp==='V3'&&k===3)it.push(T(uy?'İmam tekbir alıp ellerini kaldırınca sen de kaldır, sonra bağla ve Kunut dualarını gizlice oku.':'Sureden sonra ellerini kulak hizasına (kadınlar omuz hizasına) kaldırıp tekbir al, tekrar bağla.'),R('kunut1'),R('kunut2'));
  it.push(R('ruku','Rükû tesbihi',imam||uy?'3 kez, gizli':'3 kez'));
  it.push(imam?T('Rükûdan kalkarken sesli olarak “Semi‘allâhü li-men hamideh” der.'):uy?T('İmam “Semi‘allâhü li-men hamideh” deyince sen “Rabbenâ leke’l-hamd” dersin.'):R('kavme','Rükûdan doğrulurken'));
  it.push(R('secde','İki secde · her birinde 3 kez',imam?'tekbirler sesli':''));
  if(k===2&&n>2){if(tp==='SG')it.push(T('İlk oturuş:'),R('ettehiyyatu'),R('allahummesalli'),R('allahummebarik'));else it.push(T('İlk oturuş: yalnız Ettehiyyâtü okunur, sonra kalkılır.'),R('ettehiyyatu'))}
  if(k===n)it.push(T('Son oturuş:'),R('ettehiyyatu'),R('allahummesalli'),R('allahummebarik'),R('rabbenaatina'),R('rabbenagfirli'),T(imam?'Selamı sesli verir: önce sağa, sonra sola.':uy?'İmamla birlikte önce sağa, sonra sola selam ver.':'Önce sağa, sonra sola selam ver.'));
  out.push({h:`${k}. rekât`,i:it})}
 return out}
function vakitSheet(vi){vi=vi||0;const [v,parts]=VAKIT[vi],tot=parts.reduce((a,p)=>a+p[1],0);
 const chip=(id,t,x)=>{const r=READS.find(q=>q.id===id);return `<button class="vstep r" data-open="${id}"><span>${esc(t||r.title)}</span>${x?`<small>${esc(x)}</small>`:''}<em>›</em></button>`};
 const zam=x=>`<div class="vstep z"><span>Zamm-ı sure${x?` <small>(${esc(x)})</small>`:''}</span><small>Fâtiha’dan sonra kısa bir sure ya da en az üç kısa ayet okunur. Birini seç:</small><div class="chips" style="flex-wrap:wrap;margin-top:6px">${ZAMM.map(id=>`<button class="chip" data-open="${id}">${esc(READS.find(r=>r.id===id).title.replace(' Suresi',''))}</button>`).join('')}</div></div>`;
 const html=`${head('Vakit Namazları')}<div class="chips" style="margin-bottom:10px">${VAKIT.map(([n],i)=>`<button class="chip ${i===vi?'on':''}" data-vi="${i}">${n}</button>`).join('')}</div>
  <div class="card"><b>${v} namazı · ${tot} rekât</b><div class="mut sm" style="margin-top:4px">${parts.map(p=>`${p[0]} ${p[1]}`).join(' · ')}</div>
  ${v==='Cuma'?'<p class="sm mut" style="margin:6px 0 0">Cuma namazının farzı cemaatle kılınır. Türkiye’de ayrıca 4 rekât zuhr-i âhir ve 2 rekât vaktin sünneti kılınması yaygındır; Din İşleri Yüksek Kurulu’na göre cuma kılanın ayrıca zuhr-i âhir kılması gerekmez.</p>':''}</div>
  <div class="sec">Nasıl kılıyorsun?</div>
  <div class="seg" style="display:inline-flex;background:var(--card)">${v==='Cuma'?'':`<button data-vm="tek" class="${vMode==='tek'?'on':''}">Tek başına</button>`}<button data-vm="cem" class="${vMode==='cem'||v==='Cuma'?'on':''}">Cemaatle</button></div>
  ${vMode==='cem'||v==='Cuma'?`<div class="seg" style="display:inline-flex;background:var(--card);margin-left:6px"><button data-vr="cemaat" class="${vRole==='cemaat'?'on':''}">Cemaatteyim</button><button data-vr="imam" class="${vRole==='imam'?'on':''}">İmamım</button></div>
   <p class="mut sm">Hanefi mezhebine göre: Cemaat, Sübhâneke’den sonra kıraat yapmaz; imamı dinler. Sabah, akşam ve yatsı farzlarının ilk iki rekâtında, cuma ve Ramazan’da cemaatle kılınan vitirde imam sesli, öğle ve ikindide gizli okur. Vakit namazlarının sünnetleri cemaatle kılınmaz; onlar tek başına kılınış şeklinde gösterilir. Teravih ise cemaatle kılınabilir.</p>`:''}
  ${parts.map(([pn,n,tp])=>{const m=v==='Cuma'&&tp==='CF'?'cem':vMode,isS=!(tp[0]==='F'||tp==='CF'||tp==='V3');
   return `<details class="acc" ${parts.length===1?'open':''}><summary>${esc(pn)} · ${n} rekât${m==='cem'&&!isS?' · cemaatle'+(tp==='V3'?' (Ramazan’da)':''):''}</summary><div class="bd2">${m==='cem'&&isS?'<p class="mut sm" style="margin-top:0">Sünnetler cemaatle kılınmaz; tek başına kılınır.</p>':''}${rakatlar(v,pn,n,tp,isS?'tek':m,vRole).map(b=>`<div class="vrek"><b>${b.h}</b><div class="vlist">${b.i.map(x=>x[0]==='t'?`<div class="vstep t">${esc(x[1])}</div>`:x[0]==='z'?zam(x[1]):chip(x[1],x[2],x[3])).join('')}</div></div>`).join('')}</div></details>`}).join('')}
  <p class="mut sm" style="margin-top:14px">Hanefi mezhebine göre anlatılmıştır. Erkek ve kadın arasındaki duruş farkları için “Namaz Kılınışı” bölümüne bak.</p>`;
 openSheet(html,true,b=>b.addEventListener('click',e=>{const c=e.target.closest('[data-vi]');if(c){vakitSheet(+c.dataset.vi);return}
  const m=e.target.closest('[data-vm]');if(m){vMode=m.dataset.vm;vakitSheet(vi);return}const rl=e.target.closest('[data-vr]');if(rl){vRole=rl.dataset.vr;vakitSheet(vi);return}
  const o=e.target.closest('[data-open]');if(o)readerSheet(o.dataset.open,dBack(()=>vakitSheet(vi)))}))}

/* ================= YARIŞMA ================= */
const QC=['Karışık',...new Set(QZ.map(q=>q[0]))];let qcat='Karışık',QS=null,qTimer=null;
function quizHome(){clearInterval(qTimer);const b=S.quiz.best;
 $('#quizBox').innerHTML=`<div class="ttl"><div><h1>Bilgi Yarışması</h1><p>${fmt(QZ.length)} soru · her turda 10 soru, önce yeni sorular · soru başına 20 saniye</p></div><button class="chip" data-v="vOgren" style="flex:0 0 auto">‹ Öğren</button></div>
  <div class="card" style="display:flex;gap:16px;align-items:center"><div class="stat" style="flex:1"><b>${fmt(b[qcat]||0)}</b><span>${esc(qcat)} rekoru</span></div><div class="stat" style="flex:1"><b>${fmt(S.quiz.played)}</b><span>oyun</span></div><div class="stat" style="flex:1"><b>%${S.quiz.played?Math.round(S.quiz.correct/(S.quiz.played*10)*100):0}</b><span>isabet</span></div></div>
  <div class="sec">Kategori</div><div class="chips" style="flex-wrap:wrap">${QC.map(c=>`<button class="chip ${c===qcat?'on':''}" data-qc="${c}">${c}</button>`).join('')}</div>
  <div class="sec">Jokerler</div><div class="card sm mut" style="line-height:1.6">Her turda bir kez <b style="color:var(--ink)">Yarı yarıya</b> (iki yanlışı siler) ve bir kez <b style="color:var(--ink)">+10 saniye</b> kullanabilirsin. Hızlı cevap ve art arda doğrular ekstra puan getirir.</div>
  <button class="btn" id="qStart" style="margin-top:18px;min-height:54px;font-size:17px">Başla</button>`}
$('#quizBox').addEventListener('click',e=>{const c=e.target.closest('[data-qc]');if(c){qcat=c.dataset.qc;quizHome();return}
 if(e.target.closest('[data-v="vOgren"]')){showView('vOgren');return}if(e.target.id==='qStart'||e.target.id==='qAgain')quizStart();if(e.target.id==='qHome')quizHome()});
function quizStart(){ac();const idx=QZ.map((q,i)=>i).filter(i=>qcat==='Karışık'||QZ[i][0]===qcat);
 const seen=new Set(S.quiz.seen||[]);let fresh=shuffle(idx.filter(i=>!seen.has(i)));
 if(fresh.length<10){S.quiz.seen=(S.quiz.seen||[]).filter(i=>!idx.includes(i));fresh=[...fresh,...shuffle(idx.filter(i=>!fresh.includes(i)))]}
 const pick=fresh.slice(0,10);S.quiz.seen=[...(S.quiz.seen||[]),...pick];save();
 QS={qs:pick.map(i=>QZ[i]),i:0,score:0,ok:0,streak:0,j50:true,jT:true};quizQ()}
function quizQ(){$('#vQuiz .scrollv').scrollTop=0;const G=QS,q=G.qs[G.i];if(!q)return quizEnd();
 const opts=shuffle(q.slice(2,6)),cor=q[2];let left=20,done=false;
 $('#quizBox').innerHTML=`<div class="qhead"><span>${esc(q[0])} · Soru ${G.i+1}/${G.qs.length}</span><span style="color:var(--gold2);font-weight:600">${fmt(G.score)} puan</span></div>
  <div class="qtime"><i id="qT" style="width:100%"></i></div>
  <h2 style="font-size:22px;line-height:1.35;margin:18px 0 6px">${esc(q[1])}</h2>${q[7]?`<div class="card arq" style="font-size:${q[7].length<6?64:30}px;line-height:1.8;text-align:center;margin:8px 0">${esc(q[7])}</div>`:''}
  <div id="qO">${opts.map((o,i)=>`<button class="qopt" data-o="${i}" ${/^[\u0600-\u06FF\s]+$/.test(o)?'style="font-family:\'Amiri Quran\',Amiri,serif;font-size:30px;line-height:1.6;padding:2px 16px 12px;text-align:center"':''}>${esc(o)}</button>`).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn g" id="j50" ${G.j50?'':'disabled style="opacity:.35"'}>Yarı yarıya</button><button class="btn g" id="jT" ${G.jT?'':'disabled style="opacity:.35"'}>+10 saniye</button></div>
  <div id="qX"></div>`;
 const finish=(i)=>{if(done)return;done=true;clearInterval(qTimer);const bs=$$('#qO .qopt'),ci=opts.indexOf(cor),right=i===ci;
  bs.forEach(b=>b.style.pointerEvents='none');if(i>=0)bs[i].classList.add(right?'ok':'bad');bs[ci].classList.add('ok');
  if(right){G.ok++;G.streak++;const pts=100+left*5+(G.streak>=3?50:0);G.score+=pts;buzz(12);playTap(S.set.sk,S.set.vol,false,G.ok)}else{G.streak=0;buzz([30,50,30])}
  $('#qX').innerHTML=`<div class="card" style="margin-top:14px;border-color:${right?'var(--ok)':'var(--bad)'}"><b style="color:${right?'var(--ok)':'var(--bad)'}">${i<0?'Süre doldu':right?'Doğru!':'Yanlış'}</b>${right?'':`<p style="margin:6px 0 0">Doğru cevap: <b style="color:var(--ok)">${esc(cor)}</b></p>`}${q[6]?`<p style="margin:6px 0 0;line-height:1.55">${esc(q[6])}</p>`:''}</div>
   <button class="btn" id="qNext" style="margin-top:12px">${G.i+1<G.qs.length?'Sonraki soru':'Sonucu gör'}</button>`;
  $('#qNext').onclick=()=>{G.i++;quizQ()};$('#j50').parentNode.style.display='none';requestAnimationFrame(()=>$('#qNext').scrollIntoView({block:'nearest',behavior:'smooth'}))};
 $$('#qO .qopt').forEach(b=>b.onclick=()=>finish(+b.dataset.o));
 $('#j50').onclick=()=>{if(!G.j50||done)return;G.j50=false;$('#j50').disabled=true;$('#j50').style.opacity=.35;shuffle(opts.map((o,i)=>i).filter(i=>opts[i]!==cor)).slice(0,2).forEach(i=>$$('#qO .qopt')[i].classList.add('gone'))};
 $('#jT').onclick=()=>{if(!G.jT||done)return;G.jT=false;$('#jT').disabled=true;$('#jT').style.opacity=.35;left+=10};
 qTimer=setInterval(()=>{left-=.2;const el=$('#qT');if(el)el.style.width=Math.max(0,left/20*100)+'%';if(left<=0)finish(-1)},200)}
function quizEnd(){const G=QS;S.quiz.played++;S.quiz.correct+=G.ok;{const LL=lg();LL.q[0]++;LL.q[1]+=G.ok}const best=S.quiz.best[qcat]||0,rec=G.score>best;if(G.ok===G.qs.length&&G.qs.length>=10)S.quiz.perfect=1;if(rec)S.quiz.best[qcat]=G.score;
 const q=qdToday();q.quizOk=Math.max(q.quizOk,G.ok);addXP(G.ok*5);checkQuests();save();if(G.ok>=7||rec)confetti();
 $('#quizBox').innerHTML=`<div class="card" style="text-align:center;margin-top:20px;padding:24px 16px"><p class="mut" style="margin:0">${esc(qcat)}</p><div class="big" style="font-size:56px;margin:8px 0">${fmt(G.score)}</div>
  <p style="margin:0">${G.ok}/${G.qs.length} doğru${rec?' · <b style="color:var(--gold2)">Yeni rekor!</b>':''}</p><p class="mut sm">Rekor: ${fmt(Math.max(best,G.score))}</p>
  <p>${G.ok>=9?'Maşallah, harika!':G.ok>=7?'Çok güzel!':G.ok>=4?'İyi gidiyor; Öğren bölümüne göz atabilirsin.':'Öğren bölümünü okuyup tekrar dene.'}</p></div>
  <button class="btn" id="qAgain" style="margin-top:14px">Yeniden oyna</button><button class="btn g" id="qHome" style="margin-top:8px">Kategori değiştir</button>`}

/* ================= PROFİL ================= */
const BI=(c)=>`<svg viewBox="0 0 24 24"><path fill="${c}" d="M12 1l2.6 5.4 5.4-1.6-1.6 5.4L24 12l-5.6 2.6 1.6 5.4-5.4-1.6L12 24l-2.6-5.6-5.4 1.6 1.6-5.4L0 12l5.6-1.8L4 4.8l5.4 1.6z"/></svg>`;
function calcStreak(){const d=new Date();let n=0;if(!(S.st.days[dayKey(d)]>0))d.setDate(d.getDate()-1);while(S.st.days[dayKey(d)]>0){n++;d.setDate(d.getDate()-1)}return n}
function badges(){const st=S.st,sum=ids=>ids.reduce((a,i)=>a+(st.per[i]||0),0);let best=0;{const ks=Object.keys(st.days).filter(k=>st.days[k]>0).sort();let run=0,prev=null;for(const k of ks){const d=new Date(k+'T12:00:00');if(prev&&Math.round((d-prev)/864e5)===1)run++;else run=1;best=Math.max(best,run);prev=d}}
 const esmaDone=D.zikirs.filter(z=>z.cat==='Esmâ'&&z.no).filter(z=>(st.per[z.id]||0)>0).length;
 return [['İlk Adım','İlk zikir',st.total>=1],['İlk Hedef','Bir hedefi bitir',st.done>=1],['Tesbihat','Namaz tesbihatı',(st.doneper.tesbihat||0)>=1],['Bin Nur','1.000 zikir',st.total>=1000],['On Bin','10.000 zikir',st.total>=1e4],['Yüz Bin','100.000 zikir',st.total>=1e5],
  ['3 Gün','3 gün üst üste',best>=3],['7 Gün','7 gün üst üste',best>=7],['30 Gün','30 gün üst üste',best>=30],['Salavat','1.000 salavat',sum(['salavat','salavat2','salavat3','salavat4'])>=1000],['Tövbe','1.000 istiğfar',sum(['istigfar','istigfar2','yunus'])>=1000],
  ['Esmâ','99 ismin hepsi',esmaDone>=99],['Bilge','Yarışmada 10/10',!!S.quiz.perfect],['Elif-Ba','Harf testinde 10/10',(S.elif.best||0)>=10]]}
const LNAME={namazE:'Namaz kılınışı (erkek)',namazK:'Namaz kılınışı (kadın)',abdest:'Abdest',elif:'Elif-Ba',ezber:'Kur\'an ezber',peyg:'Peygamberler',esler:'Peygamberlerin eşleri',sahabe:'Sahabeler',bilgi:'Dinî bilgiler',kandil:'Mübarek gün ve geceler',vakit:'Vakit namazları',hadis:'Hadisler'};
let repDay=null;
function dayReport(k){const L=(S.log||{})[k],tot=S.st.days[k]||0,hp=(((S.kur||{}).hatim||{}).log||{})[k]||0,tb=((S.ib||{}).tb||{})[k]||0,d=new Date(k+'T12:00:00');
 const title=d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
 if(!L&&!tot&&!hp&&!tb)return `<div class="card"><b>${title}</b><p class="mut" style="margin:6px 0 0">${k===dayKey()?'Bugün':'O gün'} için kayıt yok.</p></div>`;
 const rows=(obj,nm,unit)=>Object.entries(obj||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).map(([id,n])=>`<div class="tog" style="padding:8px 0"><span>${esc(nm(id))}</span><b style="color:var(--gold2)">${fmt(n)} ${unit}</b></div>`).join('');
 const zn=esAd,rn=id=>READS.find(r=>r.id===id)?.title||CIKAN[id]||id;
 let h=`<div class="card"><div class="tog" style="padding-top:0"><b>${title}</b>${tot?`<span class="big" style="font-size:24px" title="zikir">${fmt(tot)}</span>`:''}</div>${tot?`<p class="mut sm" style="margin:4px 0 6px">${k===dayKey()?'Bugün':'O gün'} toplam ${fmt(tot)} zikir çektin.</p>`:''}`;
 const z=rows(L&&L.z,zn,'kez');if(z)h+=`<div class="sec" style="margin-top:8px">Zikirler</div>${z}`;
 const r=rows(L&&L.r,rn,'kez okundu');if(r)h+=`<div class="sec">Okunan sure ve dualar</div>${r}`;
 const m=rows(L&&L.m,rn,'kez ezber çalışıldı');if(m)h+=`<div class="sec">Ezber çalışması</div>${m}`;
 const l=rows(L&&L.l,id=>LNAME[id]||id,'kez');if(l)h+=`<div class="sec">Öğren bölümü</div>${l}`;
 if(L&&L.q[0])h+=`<div class="sec">Bilgi yarışması</div><div class="tog" style="padding:8px 0"><span>${L.q[0]} oyun</span><b style="color:var(--gold2)">${L.q[1]} doğru</b></div>`;
 if(L&&L.e[0])h+=`<div class="sec">Elif-Ba testi</div><div class="tog" style="padding:8px 0"><span>${L.e[0]} test</span><b style="color:var(--gold2)">${L.e[1]} doğru</b></div>`;
 if(tb||hp)h+=`<div class="sec">İbadet</div>${tb?`<div class="tog" style="padding:8px 0"><span>Namaz sonrası tesbihat</span><b style="color:var(--gold2)">${fmt(tb)} kez</b></div>`:''}${hp?`<div class="tog" style="padding:8px 0"><span>Kur'an (hatim planı)</span><b style="color:var(--gold2)">${fmt(hp)} sayfa</b></div>`:''}`;
 return h+'</div>'}
function renderProfil(){const p=S.profile,st=S.st,today=st.days[dayKey()]||0;
 const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dayKey(d);days.push({k,l:d.toLocaleDateString('tr-TR',{weekday:'short'}),n:st.days[k]||0})}
 if(!repDay||!days.some(d=>d.k===repDay))repDay=dayKey();
 const mx=Math.max(1,...days.map(d=>d.n));
 const wk={};for(const d of days){const L=(S.log||{})[d.k];if(L)for(const [id,n] of Object.entries(L.z))wk[id]=(wk[id]||0)+n}
 const wkt=days.reduce((a,d)=>a+d.n,0),top=Object.entries(wk).sort((a,b)=>b[1]-a[1]).slice(0,6),pm=top[0]?.[1]||1;const bd=badges();
 $('#profBox').innerHTML=`<div class="ttl"><h1>Profil</h1><button class="chip" id="pSet">Ayarlar</button></div>
  <div class="sec" style="margin-top:4px">Zikir</div><div class="card"><p style="margin:0 0 8px">Bugün <b style="color:var(--gold2)">${fmt(today)}</b> · son 7 günde <b style="color:var(--gold2)">${fmt(wkt)}</b> zikir çektin.</p>${top.length?top.map(([id,n])=>`<div class="dist"><span class="l">${esc(esAd(id))}</span><span class="t"><i style="width:${n/pm*100}%"></i></span><span class="n">${fmt(n)}</span></div>`).join(''):'<p class="mut" style="margin:0">Son 7 günde zikir kaydı yok. Zikir sekmesinde çektiklerin burada görünür.</p>'}<p class="mut sm" style="margin-bottom:0">Tamamlanan hedef (tüm zamanlar): ${fmt(st.done)}</p></div>
  ${ibadetSummary(days)}
  <div class="sec">Son 7 gün <span class="mut" style="font-weight:400">· bir güne dokun, ayrıntısı aşağıda</span></div>
  <div class="card"><div class="bars">${days.map(d=>`<div data-day="${d.k}" style="cursor:pointer;${d.k===repDay?'color:var(--gold2)':''}"><em>${d.n?fmt(d.n):''}</em><i style="height:${Math.max(3,d.n/mx*86)}px;${d.k===repDay?'box-shadow:0 0 0 2px var(--gold2)':''}"></i>${esc(d.l)}</div>`).join('')}</div></div>
  <div style="margin-top:10px">${dayReport(repDay)}</div>
  <p class="mut sm" style="margin:12px 2px 0">${CL.ready?'✓ Kayıtların Claude hesabına da kaydediliyor; başka cihazda oturum açınca da gelir.':'Kayıtların bu cihazda, bu tarayıcıda tutulur. Ayarlar › Yedekleme ile ara ara yedek al.'}</p>`}
function ibadetSummary(days){const ib=S.ib,h=S.kur&&S.kur.hatim;const rows=[];
 if(ib){const tb=ib.tb||{},tt=tb[dayKey()]||0,tw=days.reduce((a,d)=>a+(tb[d.k]||0),0);if(tw||Object.keys(tb).length)rows.push(['Namaz sonrası tesbihat',`Bugün ${fmt(tt)} · son 7 günde ${fmt(tw)} kez`]);
  const o=ib.oruc||{},tut=Object.values(o).filter(v=>v===1).length,kr=Object.values(o).filter(v=>v===2).length+(ib.orucKaza||0)-(ib.orucKazaTut||0);
  if(tut||kr||ib.orucKazaTut)rows.push(['Oruç',[tut?`Ramazan'da tutulan ${fmt(tut)} gün`:'',kr>0?'kalan kaza orucu '+fmt(kr):'',ib.orucKazaTut?'tutulan kaza orucu '+fmt(ib.orucKazaTut):''].filter(Boolean).join(' · ').replace(/^./,c=>c.toLocaleUpperCase('tr'))]);
  const kz=ib.kaza||{},kt=Object.values(kz).reduce((a,v)=>a+(+v||0),0);if(kt)rows.push(['Kaza namazı',`Kalan ${fmt(kt)} vakit`]);else if(ib.kzV)rows.push(['Kaza namazı','Kalan kaza namazı yok'])}
 if(h){const rd=Object.keys(h.read||{}).length,td=(h.log||{})[dayKey()]||0,wk=days.reduce((a,d)=>a+((h.log||{})[d.k]||0),0);rows.push(['Hatim',`%${Math.floor(rd/604*100)} · ${fmt(rd)}/604 sayfa · bugün ${fmt(td)}, son 7 günde ${fmt(wk)} sayfa`])}
 return `<div class="sec">İbadet</div><div class="card">${rows.length?rows.map(([a,b])=>`<div class="ibr"><b>${esc(a)}</b><span class="mut sm">${esc(b)}</span></div>`).join(''):'<p class="mut" style="margin:0">Henüz ibadet kaydı yok. İbadet sekmesindeki tesbihat, oruç, kaza ve hatim kayıtların burada görünür.</p>'}</div>`}
$('#vProfil').addEventListener('click',e=>{if(e.target.id==='pSet')settingsSheet();const d=e.target.closest('[data-day]');if(d){repDay=d.dataset.day;renderProfil()}});
$('#vProfil').addEventListener('change',e=>{if(e.target.id==='pName'){S.profile.name=e.target.value.trim().slice(0,40);save();renderProfil()}});
const SURUM='v9.3';
function ekranBilgi(){try{const g=getComputedStyle(document.documentElement).getPropertyValue('--rhgap').trim()||'0px';return ` · ekran ${screen.width}×${screen.height} · pencere ${innerWidth}×${innerHeight} · alt telafi ${g}${document.body.classList.contains('rh-sa')?' · ana\u00a0ekran':''}`}catch(e){return ''}}
function settingsSheet(){
 const r=()=>openSheet(`${head('Ayarlar')}
  <button class="btn" id="sDes" style="margin-bottom:6px">Tasarım ve ses seç</button>
  <div class="sec">Genel</div><div class="card" style="padding:2px 14px">
   <div class="tog"><div>Ses<small>10 sakin ses ve ses seviyesi</small></div><button class="chip" id="sSnd">Seç</button></div>
   <div class="tog"><div>Titreşim${'vibrate' in navigator||'switch' in HTMLInputElement.prototype?'':'<small>Bu cihaz titreşimi desteklemiyor</small>'}</div><button class="sw ${S.set.vib?'on':''}" data-sw="vib"></button></div>
   <div class="tog"><div>Ekran açık kalsın<small>Zikir çekerken</small></div><button class="sw ${S.set.wake?'on':''}" data-sw="wake"></button></div></div>
  <div class="sec">Görünüm</div><div class="card"><div class="tog" style="border:0;padding:0"><div>Tema<small>Tüm uygulamanın renkleri</small></div><div class="chips" style="padding:0"><button class="chip ${S.set.theme!=='gunduz'?'on':''}" data-th="koyu">Koyu</button><button class="chip ${S.set.theme==='gunduz'?'on':''}" data-th="gunduz">Gündüz</button></div></div></div>
  <div class="sec">Yedekleme</div><div class="card"><p class="mut sm" style="margin-top:0">Zikir sayıların, Kur'an'da kaldığın yer, notların, hatim planın, oruç ve kaza kayıtların bu cihazda saklanır${CL.ready?'; ayrıca Claude hesabına da kaydediliyor':''}. Telefon değiştirmeden ya da tarayıcı verilerini silmeden önce yedek al.</p>
   <button class="btn" id="bkFile">Yedek dosyasını indir</button><button class="btn g" id="sExp" style="margin-top:8px">Yedek kodunu kopyala</button>
   <div class="sec" style="margin-top:14px">Geri yükle</div><label class="btn g" style="cursor:pointer">Yedek dosyası seç<input type="file" id="bkIn" accept=".json,application/json,text/plain" hidden></label>
   <textarea id="sImp" placeholder="ya da yedek kodunu buraya yapıştır" style="margin-top:8px;min-height:70px"></textarea><button class="btn g" id="sImpB" style="margin-top:8px">Koddan geri yükle</button></div>
  <button class="btn r" id="sWipe" style="margin-top:16px">Tüm verileri sil</button>
  <p class="mut" style="text-align:center;font-size:11.5px;margin:18px 0 0;opacity:.8">Rahle ${SURUM}${ekranBilgi()}</p>`,true,b=>{
  const fi=b.querySelector('#bkIn');if(fi)fi.addEventListener('change',()=>{const f=fi.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{let o=JSON.parse(rd.result);if(o&&o.data)o=o.data;if(!o.st||!o.cur)throw 0;ask('Mevcut veriler bu yedekle değiştirilsin mi?',()=>{S=Object.assign(defaults(),o);save(true,true);location.reload()})}catch(err){toast('Yedek dosyası okunamadı')}};rd.readAsText(f)});
  b.addEventListener('click',e=>{const t=e.target;
   if(t.id==='sDes'){designSheet('sayac',settingsSheet);return}
   const s=t.closest('[data-sw]');if(s){S.set[s.dataset.sw]=!S.set[s.dataset.sw];save();s.classList.toggle('on',!!S.set[s.dataset.sw]);return}
   if(t.id==='sSnd'){designSheet('ses',settingsSheet);return}
   const th=t.closest('[data-th]');if(th){S.set.theme=th.dataset.th;save();applyTheme();b.querySelectorAll('[data-th]').forEach(x=>x.classList.toggle('on',x===th));return}
   if(t.id==='bkFile'){const bl=new Blob([JSON.stringify({app:'Rahle',v:1,date:new Date().toISOString(),data:S})],{type:'application/json'}),u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=`Rahle_yedek_${dayKey()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Yedek dosyası indiriliyor');return}
   if(t.id==='sExp'){const j=JSON.stringify(S);(navigator.clipboard?.writeText(j)||Promise.reject()).then(()=>toast('Yedek panoya kopyalandı')).catch(()=>{$('#sImp').value=j;$('#sImp').select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(ok){$('#sImp').value='';toast('Yedek panoya kopyalandı')}else toast('Kopyalanamadı. Kod aşağıdaki kutuda; seçip kopyala')})}
   if(t.id==='sImpB'){if(!$('#sImp').value.trim()){toast('Önce yedek kodunu kutuya yapıştır');return}try{let o=JSON.parse($('#sImp').value);if(o&&o.data)o=o.data;if(!o.st||!o.cur)throw 0;ask('Mevcut veriler bu yedekle değiştirilsin mi?',()=>{S=Object.assign(defaults(),o);save(true,true);location.reload()})}catch(err){toast('Yedek okunamadı')}}
   if(t.id==='sWipe')ask("Zikir sayıların, Kur'an'da kaldığın yer, notların, hatim planın, oruç ve kaza kayıtların, kendi zikirlerin ve ayarların silinsin mi? Geri alınamaz.",()=>{S=defaults();save(true,true);location.reload()})})});
 r()}

/* ================= SEKMELER ================= */
let curView='vZikir';
function showView(v){if(kurP&&v!==curView){if(S.kur&&S.kur.p===kurP[0])S.kur.p=kurP[1];kurP=null}curView=v;$$('.view').forEach(x=>x.classList.toggle('on',x.id===v));$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===v||(v==='vQuiz'&&b.dataset.v==='vOgren')));
 if(v!=='vQuiz')clearInterval(qTimer);
 if(v==='vKuran')openKuran(KCTX());if(v==='vIbadet')openIbadet(ICTX());if(v==='vZikir'){vis.resize();hud()}if(v==='vDua')renderDua();if(v==='vOgren')renderOgren();if(v==='vProfil')renderProfil();if(v==='vQuiz')quizHome()}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){closeSheet();showView(b.dataset.v)}});

const KCTX=()=>({S,save,openSheet,closeSheet,head,esc,toast,ask,show:()=>showView('vKuran')});
const ICTX=()=>({S,save,openSheet,closeSheet,head,esc,toast,ask,fmt,READS,buzz,tap:()=>{if(S.set.sk!=='off')playTap(S.set.sk,S.set.vol,false,0);buzz(8)},hatim:()=>{setKuranCtx(KCTX());hatimSheet()},vakit:()=>vakitSheet()});
/* ================= TEMA ================= */
function applyTheme(){document.body.classList.toggle('light',S.set.theme==='gunduz');const m=document.querySelector('meta[name=theme-color]');if(m)m.content=S.set.theme==='gunduz'?'#f4efe3':'#0b1d1a'}
applyTheme();
/* ================= GENEL ARAMA ================= */
document.addEventListener('click',e=>{if(e.target.closest('[data-gsearch]'))searchSheet('')});
const nrm=s=>String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’'`´ʼ-]/g,'');
function hlt(t,w,max=150){t=String(t||'');let n='';const yer=[];for(let k=0;k<t.length;k++){const c=nrm(t[k]);for(let j=0;j<c.length;j++)yer.push(k);n+=c} /* yer: sadeleşmiş harfin asıl metindeki yeri */
 const i=w?n.indexOf(w):-1;if(i<0)return esc(t.slice(0,max))+(t.length>max?'…':'');
 const a=yer[i],b=yer[i+w.length-1]+1,st=Math.max(0,a-50),en=Math.min(t.length,Math.max(st+max,b));
 return (st>0?'…':'')+esc(t.slice(st,a))+'<mark>'+esc(t.slice(a,b))+'</mark>'+esc(t.slice(b,en))+(en<t.length?'…':'')}
async function searchSheet(q){openSheet(`${head('Her yerde ara')}<input type="search" id="gsQ" value="${esc(q)}" placeholder="Ara: sabır, rahmet, anne, Yâsîn…" autocomplete="off"><div id="gsR"><p class="mut sm">Kur'an meali, hadisler, dualar ve sureler, zikirler ve Esmâü'l-Hüsnâ, dinî bilgiler, peygamberler ve sahabeler içinde arar.</p></div>`,true,b=>{
  const inp=b.querySelector('#gsQ'),R=b.querySelector('#gsR');let tm;if(!q)inp.focus();
  const run=async()=>{const w=nrm(inp.value.trim());if(w.length<2){R.innerHTML='<p class="mut sm">En az 2 harf yaz.</p>';return}R.innerHTML='<p class="mut">Aranıyor…</p>';
   const ld=(src,k)=>window[k]?Promise.resolve():new Promise(r=>{const sc=document.createElement('script');sc.src=src;sc.onload=r;sc.onerror=r;document.head.appendChild(sc)});
   await Promise.all([ld('data/kuran_meta.js','ZK_KMETA'),ld('data/kuran_meal.js','ZK_KMEAL'),ld('data/hadis.js','ZK_HADIS'),ld('data/hadis_not.js','ZK_HNOT')]);if(nrm(inp.value.trim())!==w)return;
   const G=[];const lim=12;
   {const KS=window.ZK_KMETA;if(KS){const r=KS.s.filter(s=>nrm(s[1]).includes(w)).slice(0,lim+1).map(s=>`<div class="zk" data-gq="${s[0]}:1"><div class="n">${esc(s[1])} Suresi</div><div class="m">${s[0]}. sure · ${s[3]} ayet</div></div>`);if(r.length)G.push(['Sureler',r])}}
   const ME=window.ZK_KMEAL,KM=window.ZK_KMETA;if(ME){const r=[];ME.forEach((sr,si)=>sr.forEach((t,ai)=>{if(r.length<=lim&&nrm(t).includes(w))r.push(`<div class="zk" data-gq="${si+1}:${ai+1}"><div class="n">${esc(KM.s[si][1])} ${si+1}:${ai+1}</div><div class="m" style="white-space:normal">${hlt(t,w)}</div></div>`)}));if(r.length)G.push(['Kur\'an (meal)',r])}
   const HD=window.ZK_HADIS;if(HD){const r=[];HD.h.forEach((h,ix)=>{if(r.length<=lim&&nrm(h[1]+' '+h[3]).includes(w))r.push(`<div class="zk" data-gh="${ix}"><div class="n" style="white-space:normal">${hlt(h[1],w,90)}</div><div class="m" style="white-space:normal">${hlt(h[3],w)}</div></div>`)});if(r.length)G.push(['Hadisler',r])}
   const rd=READS.filter(r=>nrm(r.title+' '+r.ok+' '+r.mean+' '+(r.note||'')).includes(w)).slice(0,lim+1).map(r=>`<div class="zk" data-gr="${r.id}"><div class="n">${esc(r.title)}</div><div class="m" style="white-space:normal">${hlt(nrm(r.title).includes(w)?r.mean:(nrm(r.mean).includes(w)?r.mean:r.ok),w)}</div></div>`);if(rd.length)G.push(['Dualar ve sureler',rd]);
   const zk=D.zikirs.filter(z=>nrm(z.name+' '+(z.label||'')+' '+(z.mean||'')).includes(w)).slice(0,lim+1).map(z=>`<div class="zk" data-gz="${z.id}"><div class="n">${esc(z.label||z.name)}</div><div class="m" style="white-space:normal">${hlt(z.mean||'',w)}</div></div>`);if(zk.length)G.push(['Zikirler ve Esmâ',zk]);
   const lr=[];(L.bilgiler||[]).forEach(x=>{if(nrm(x.t+' '+(x.d||'')+' '+x.i.join(' ')).includes(w))lr.push(`<div class="zk" data-gl="bilgi" data-gf="${esc(x.t)}"><div class="n">${esc(x.t)}</div><div class="m" style="white-space:normal">${hlt(x.d||x.i.join(' '),w)}</div></div>`)});
   [['peyg',L.peygamberler,'Peygamberler'],['sahabe',L.sahabe,'Sahabeler'],['esler',L.esler,'Peygamberimizin eşleri']].forEach(([k,arr,lab])=>(arr||[]).forEach(x=>{if(nrm(x[0]+' '+x[1]).includes(w))lr.push(`<div class="zk" data-gl="${k}" data-gf="${esc(x[0])}"><div class="n">${esc(x[0])} <span class="mut" style="font-weight:400">· ${lab}</span></div><div class="m" style="white-space:normal">${hlt(x[1],w)}</div></div>`)}));
   if(lr.length)G.push(['Öğren',lr.slice(0,lim+1)]);
   /* açıklamalar ayrı başlıkta: Öğren sonuçlarının sınırını (lim) doldurmasın; adında geçenler önce */
   const ac=[];Object.entries(L.aciklama||{}).forEach(([ad,a])=>{const x=(L.bilgiler||[]).find(x=>x.i.some(i=>acAd(i)===ad)),i=x?x.i.find(i=>acAd(i)===ad):ad;if(nrm(i+' '+a[0]).includes(w))ac.push([nrm(i).includes(w)?0:1,`<div class="zk" data-gl="${x?'bilgi':'kandil'}" data-gf="ad:${esc(ad)}"><div class="n">${esc(i)} <span class="mut" style="font-weight:400">· ${esc(x?x.t.replace(/ \(\d+\)$/,''):'Mübarek Gün ve Geceler')}</span></div><div class="m" style="white-space:normal">${hlt(a[0],w)}</div></div>`])});
   if(ac.length)G.push(['Açıklamalar',ac.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,lim+1)]);
   R.innerHTML=G.length?G.map(([t,r])=>`<div class="gsg"><h3>${t}${r.length>lim?' · ilk '+lim:''}</h3><div style="display:flex;flex-direction:column;gap:8px">${r.slice(0,lim).join('')}</div></div>`).join(''):'<p class="mut">Sonuç bulunamadı. Başka bir kelime dene.</p>'};
  inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(run,350)});if(q)run();
  b.addEventListener('click',async e=>{const t=e.target;let x;
   if(x=t.closest('[data-gq]')){const [s,a]=x.dataset.gq.split(':').map(Number);closeSheet();showView('vKuran');setTimeout(()=>openAyah(s,a),400);return}
   if(x=t.closest('[data-gh]')){hadisDetail(+x.dataset.gh,dBack(()=>searchSheet(inp.value)));return}
   if(x=t.closest('[data-gr]')){readerSheet(x.dataset.gr,dBack(()=>searchSheet(inp.value)));return}
   if(x=t.closest('[data-gz]')){zikirInfo(x.dataset.gz,dBack(()=>searchSheet(inp.value)));return}
   if(x=t.closest('[data-gl]')){openLearn(x.dataset.gl,dBack(()=>searchSheet(inp.value)),x.dataset.gf)}})})}
function zikirInfo(id,onBack){const z=getZ(id);if(!z)return;openSheet(`${head(esc(z.label||z.name),!!onBack)}<div class="card" dir="rtl" style="font-family:'Amiri Quran Y',Amiri,serif;font-size:34px;text-align:center;line-height:1.8">${esc(z.ar||'')}</div>
  <p style="font-style:italic;color:var(--gold2);margin:12px 0 4px">${esc(z.name)}</p><p class="mn" style="margin:0;line-height:1.6">${esc(z.mean||'')}</p>${z.src?`<p class="mut sm">${esc(z.src)}</p>`:''}
  <button class="btn" id="ziPick" style="margin-top:14px">Zikir olarak seç</button>`,false,b=>b.addEventListener('click',e=>{if(e.target.closest('[data-back]')&&onBack){onBack();return}if(e.target.id==='ziPick'){pick(id);showView('vZikir')}}))}
/* ================= ÇOCUK MODU ================= */
const KC=['#ff8a5b','#5bc0ff','#7be08a','#ffd35b','#c79bff','#ff9fc4'];
const KDUA=[['Besmele','بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ','Bismillâhirrahmânirrahîm','Rahmân ve Rahîm olan Allah’ın adıyla başlarım.','Her işe başlarken söyleriz.'],
 ['Sübhânallâh','سُبْحَانَ اللّٰهِ','Sübhânallâh','Allah’ın hiçbir eksiği yoktur.','Güzel bir şey görünce söyleriz.'],
 ['Elhamdülillâh','اَلْحَمْدُ لِلّٰهِ','Elhamdülillâh','Bütün övgüler ve teşekkürler Allah’a.','Yemekten sonra, hapşırınca söyleriz.'],
 ['Allâhu ekber','اَللّٰهُ أَكْبَرُ','Allâhu ekber','Allah en büyüktür.','Namaza başlarken söyleriz.'],
 ['Lâ ilâhe illallâh','لَا إِلٰهَ إِلَّا اللّٰهُ','Lâ ilâhe illallâh','Allah’tan başka ilah yoktur.','En güzel zikirdir.'],
 ['Yemek duası','اَلْحَمْدُ لِلّٰهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',"Elhamdülillâhi'llezî et'amenâ ve sekânâ ve cealenâ müslimîn.",'Bizi yediren, içiren ve Müslüman yapan Allah’a hamdolsun.','Yemekten sonra okunur.'],
 ['Uyku duası','بِاسْمِكَ اللّٰهُمَّ أَمُوتُ وَأَحْيَا','Bismikellâhümme emûtü ve ahyâ','Allah’ım! Senin adınla uyur, Senin adınla uyanırım.','Yatarken okunur.'],
 ['Selam','اَلسَّلَامُ عَلَيْكُمْ','Esselâmü aleyküm','Allah’ın selamı üzerinize olsun.','Karşılaşınca söyleriz. Cevabı: Ve aleyküm selâm.']];
const KQ=[['Peygamberimizin adı nedir?','Hz. Muhammed',['Hz. Mûsâ','Hz. Îsâ']],['Kutsal kitabımızın adı nedir?','Kur’an-ı Kerîm',['Tevrat','İncil']],['Günde kaç vakit namaz kılarız?','5',['3','7']],
 ['Peygamberimiz hangi şehirde doğdu?','Mekke',['Medine','Kudüs']],['Kur’an’ın ilk suresi hangisidir?','Fâtiha',['İhlâs','Nâs']],['Hangi ayda oruç tutarız?','Ramazan',['Şaban','Recep']],
 ['Yemeğe başlarken ne deriz?','Bismillâh',['Elhamdülillâh','Allâhu ekber']],['Yemek bitince ne deriz?','Elhamdülillâh',['Bismillâh','Sübhânallâh']],['Namazdan önce ne alırız?','Abdest',['Oruç','Zekât']],
 ['Namaz kılarken hangi yöne döneriz?','Kâbe’ye (kıbleye)',['Güneşe','Denize']],['Peygamberimizin annesinin adı nedir?','Âmine',['Hatice','Fâtıma']],['Gemiyi yapan peygamber kimdir?','Hz. Nûh',['Hz. Yûnus','Hz. Âdem']],
 ['Balığın karnında kalan peygamber kimdir?','Hz. Yûnus',['Hz. Nûh','Hz. Mûsâ']],['İlk insan ve ilk peygamber kimdir?','Hz. Âdem',['Hz. İbrâhim','Hz. Nûh']],['Allah kaçtır?','Birdir',['İkidir','Üçtür']],
 ['Birini görünce nasıl selam veririz?','Esselâmü aleyküm',['Elhamdülillâh','İnşallah']],['Selam verene ne deriz?','Ve aleyküm selâm',['Bismillâh','Maşallah']],['Kur’an’da kaç sure vardır?','114',['30','99']],
 ['Bayramlarımız hangileridir?','Ramazan ve Kurban Bayramı',['Sadece Ramazan Bayramı','Yılbaşı']],['Hapşıran kişiye ne deriz?','Yerhamükallah',['Afiyet olsun','Hoş geldin']]];
function kidOpen(html,bind,back){openSheet(`<div class="kid">${head('Çocuklar İçin',true)}${html}</div>`,true,b=>{b.addEventListener('click',e=>{if(e.target.closest('[data-back]'))(back||kidHome)()});bind&&bind(b)})}
function kidHome(){openSheet(`<div class="kid">${head('Çocuklar İçin')}<p class="mut" style="margin-top:0">Büyük harfler, renkli kartlar. Bir yetişkinle birlikte keşfet!</p>
 <div class="kidh"><button class="kidb" data-kh="elif" style="background:${KC[0]}"><span>ا ب</span>Elif-Ba</button><button class="kidb" data-kh="dua" style="background:${KC[1]}"><span>🤲</span>Kısa dualar</button>
 <button class="kidb" data-kh="soru" style="background:${KC[2]}"><span>⭐</span>Sorular</button><button class="kidb" data-kh="say" style="background:${KC[3]}"><span>📿</span>Zikir say</button></div></div>`,true,b=>b.addEventListener('click',e=>{const k=e.target.closest('[data-kh]');if(!k)return;
  ({elif:kidElif,dua:()=>kidDua(0),soru:()=>kidQuiz(0,0,shuffle(KQ).slice(0,10)),say:()=>kidCount(0)})[k.dataset.kh]()}))}
function kidElif(){const H=L.elifba&&L.elifba.harfler||[];kidOpen(`<p class="mut" style="margin-top:0">Bir harfe dokun.</p><div class="kgl">${H.map((h,i)=>`<button data-kl="${i}" style="background:${KC[i%KC.length]}">${h[0]}</button>`).join('')}</div>`,b=>b.addEventListener('click',e=>{const x=e.target.closest('[data-kl]');if(x)kidElifCard(+x.dataset.kl,H)}))}
function kidElifCard(i,H){const h=H[i];kidOpen(`<div class="kcard" style="background:${KC[i%KC.length]}"><div class="big2">${h[0]}</div><div style="font-size:34px;font-weight:800">${esc(h[1])}</div><div style="font-size:18px;margin-top:6px">Sesi: ${esc(h[2])}</div></div>
   <div class="row" style="gap:8px;margin-top:14px"><button class="btn g" id="kp">‹ Önceki</button><button class="btn" id="kn">Sonraki ›</button></div><button class="btn g" id="kall" style="margin-top:8px">Tüm harfler</button>`,b=>b.addEventListener('click',e=>{const id=e.target.id;if(id==='kall')kidElif();if(id==='kn'||id==='kp')kidElifCard((i+(id==='kn'?1:-1)+H.length)%H.length,H)}),kidElif)}
function kidDua(i){const d=KDUA[i];kidOpen(`<div class="kcard" style="background:${KC[i%KC.length]}"><div style="font-size:24px;font-weight:800">${esc(d[0])}</div><div dir="rtl" style="font-family:'Amiri Quran Y',Amiri,serif;font-size:${d[1].length>40?30:44}px;line-height:2;margin:4px 0 20px">${d[1]}</div>
  <div style="font-size:20px;font-weight:700">${esc(d[2])}</div><div style="font-size:17px;margin-top:8px">${esc(d[3])}</div><div style="font-size:15px;margin-top:8px;opacity:.8">${esc(d[4])}</div></div>
  <p class="kstar">${KDUA.map((_,j)=>j===i?'●':'○').join(' ')}</p><div class="row" style="gap:8px"><button class="btn g" id="kp">‹ Önceki</button><button class="btn" id="kn">Sonraki ›</button></div>`,b=>b.addEventListener('click',e=>{const id=e.target.id;if(id==='kn'||id==='kp')kidDua((i+(id==='kn'?1:-1)+KDUA.length)%KDUA.length)}))}
function kidQuiz(i,score,set){if(i>=set.length){kidOpen(`<div class="kcard" style="background:${KC[3]}"><div style="font-size:60px">🌟</div><div style="font-size:30px;font-weight:800">Aferin!</div><div style="font-size:22px;margin-top:6px">${set.length} sorudan ${score} doğru</div><div class="kstar" style="margin-top:8px">${'⭐'.repeat(Math.max(1,Math.round(score/set.length*5)))}</div></div><button class="btn" id="kag" style="margin-top:14px">Yeniden oyna</button>`,b=>b.addEventListener('click',e=>{if(e.target.id==='kag')kidQuiz(0,0,shuffle(KQ).slice(0,10))}));return}
 const q=set[i],opts=shuffle([q[1],...q[2]]);kidOpen(`<p class="mut" style="margin-top:0">Soru ${i+1} / ${set.length} · ⭐ ${score}</p><div class="kcard" style="background:${KC[i%KC.length]};font-size:24px;font-weight:800">${esc(q[0])}</div>${opts.map((o,j)=>`<button class="kq" data-ka="${esc(o)}" style="background:${KC[(i+j+1)%KC.length]}">${esc(o)}</button>`).join('')}`,b=>b.addEventListener('click',e=>{const x=e.target.closest('[data-ka]');if(!x||b._kdone)return;b._kdone=1;const ok=x.dataset.ka===q[1];
  b.querySelectorAll('[data-ka]').forEach(y=>{if(y.dataset.ka===q[1])y.classList.add('ok');else if(y===x)y.classList.add('bad')});buzz(ok?[20]:[60]);if(ok)confetti(30);b.querySelector('.kid').insertAdjacentHTML('beforeend',`<button class="btn" id="kNx" style="margin-top:14px">${i+1<set.length?'Sonraki soru ›':'Sonucu gör'}</button>`);const nb=b.querySelector('#kNx');nb.onclick=()=>kidQuiz(i+1,score+(ok?1:0),set);nb.scrollIntoView({block:'nearest'})}))}
function kidCount(n){kidOpen(`<p class="mut" style="margin-top:0">Her dokunuşta bir kez “Sübhânallâh” de. 33’e ulaşınca yıldız kazanırsın!</p><button class="tbtap" id="kcT" style="height:260px;background:${KC[n>=33?2:1]};border:0"><b id="kcN" style="color:#1b1b1b;font-size:80px">${n}</b><small style="color:#1b1b1b;font-size:18px">/ 33 · Sübhânallâh</small></button>`,b=>{let c=n;const t=b.querySelector('#kcT');t.addEventListener('pointerdown',e=>{e.preventDefault();if(c>=33)return;c++;b.querySelector('#kcN').textContent=c;if(S.set.sk!=='off')playTap(S.set.sk,S.set.vol,false,c);buzz(8);if(c===33){t.style.background=KC[2];confetti(60);toast('Maşallah! 33 tamam ⭐');t.insertAdjacentHTML('afterend','<button class="btn" id="kcR" style="margin-top:12px">Baştan başla</button>');b.querySelector('#kcR').onclick=()=>kidCount(0)}})})}
/* ================= BAŞLAT ================= */
lvlChip();hud();vis.start();setMode(S.set.mode||'sayac');quizHome();layoutCheck();
/* Kur'an yazı tipi sonradan yüklenince metin yeniden ölçülür (son satırın esreleri kesiliyordu) */
try{document.fonts.addEventListener('loadingdone',()=>fitText(true))}catch(e){}
window.__zk={S,step,undo,info,journey,showView,openLearn,readerSheet,pickerSheet,pick,ZRESET};
setTimeout(syncStart,0);

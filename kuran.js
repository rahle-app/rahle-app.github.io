// Rahle — Kur'an-ı Kerîm okuyucu (Medine Mushafı sayfa düzeni, 604 sayfa)
// Veriler gerektiğinde yüklenir: data/kuran_meta.js, kuran_ar.js (+ kuran_meal.js, kuran_ok.js)
const FONTS={
 kfgqpc:{n:'Medine Mushafı',d:'Kral Fahd Kur\'an Matbaası hattı (KFGQPC)',f:"'KFGQPC Hafs','Amiri Quran Y',serif",adj:1},
 amiri:{n:'Klasik Nesih',d:'Amiri Quran; Türkiye baskılarına yakın',f:"'Amiri Quran Y','Amiri Quran',serif",adj:.92},
 scheh:{n:'Geniş Nesih',d:'Scheherazade; iri ve açık harekeler',f:"'Scheherazade Y',serif",adj:1.05},
 noto:{n:'Sade Nesih',d:'Noto Naskh; ekran için sade',f:"'Noto Naskh Y',serif",adj:.88}};
const AD='٠١٢٣٤٥٦٧٨٩',arN=n=>String(n).replace(/\d/g,d=>AD[d]);
let K=null,ctx=null,busy=false;
const loaded={};
function load(src,key){if(window[key])return Promise.resolve();if(loaded[src])return loaded[src];
 return loaded[src]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>window[key]?res():rej();s.onerror=()=>{delete loaded[src];rej()};document.head.appendChild(s)})}
const st=()=>ctx.S.kur;
/* Yazı tipine göre işaret kodu (metin değişmez, yalnız çizim). Medine hattı küçük alt mimi U+06E2 ile çizer, U+06ED'yi yuvarlak işaret olarak gösterir (99 yer).
   Öbür hatlarda secde kelimesinin üst çizgisi (U+06E4) uzatma işareti gibi çıkar; secde işareti zaten ayet sonunda (26 yer). */
const hat=t=>st().font==='kfgqpc'?t.replace(/\u06ed/g,'\u06e2'):t.replace(/\u06e4/g,'');
export function kurTam(S){S.kur=Object.assign({p:1,font:'kfgqpc',fs:30,lh:2.1,ok:false,mn:false,tfs:16,theme:'kagit',bm:[],mk:{},hatim:null,ortak:null},S.kur||{});if(!FONTS[S.kur.font])S.kur.font='kfgqpc'}
function ensureState(){kurTam(ctx.S)}
// sayfa ve cüz hesapları
const M=()=>window.ZK_KMETA;
function pageOf(s,a){const pg=M().pg;let lo=0,hi=pg.length-1;while(lo<hi){const mid=(lo+hi+1)>>1;const [ps,pa]=pg[mid];if(ps<s||(ps===s&&pa<=a))lo=mid;else hi=mid-1}return lo+1}
function juzOf(s,a){const jz=M().jz;let j=1;for(let i=0;i<jz.length;i++){const [js,ja]=jz[i];if(js<s||(js===s&&ja<=a))j=i+1}return j}
function pageAyahs(p){const pg=M().pg,AR=window.ZK_KAR;const [s0,a0]=pg[p-1],end=p<604?pg[p]:[115,1];const out=[];let s=s0,a=a0;
 while(s<end[0]||(s===end[0]&&a<end[1])){out.push([s,a]);a++;if(a>AR[s-1].length){s++;a=1;if(s>114)break}}return out}
const sName=s=>M().s[s-1][1];
const nrmK=x=>String(x||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'`´ʼ-]/g,'');let MN=null;

export async function openKuran(c){ctx=c;ensureState();const box=document.getElementById('kBody');
 if(!window.ZK_KMETA||!window.ZK_KAR){box.innerHTML='<div class="kload">Kur\'an-ı Kerîm yükleniyor…</div>';
  try{await load('data/kuran_meta.js','ZK_KMETA');await load('data/kuran_ar.js','ZK_KAR')}catch(e){box.innerHTML='<div class="kload">Yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.<br><br><button class="btn" id="kRetry" style="max-width:220px">Tekrar dene</button></div>';document.getElementById('kRetry').onclick=()=>openKuran(c);return}}
 if(!K)bind();render()}
async function needTexts(){const k=st(),jobs=[];if(k.mn)jobs.push(load('data/kuran_meal.js','ZK_KMEAL'));if(k.ok)jobs.push(load('data/kuran_ok.js','ZK_KOK'));
 if(jobs.length){try{await Promise.all(jobs)}catch(e){ctx.toast('Meal/okunuş yüklenemedi');}}}
let hl=null;
function pageHTML(p){const k=st(),list=pageAyahs(p),F=FONTS[k.font],AR=window.ZK_KAR,ME=window.ZK_KMEAL,OK=window.ZK_KOK,showM=k.mn&&ME,showO=k.ok&&OK,detail=showM||showO;
 const arStyle=`font-family:${F.f};font-size:${Math.round(k.fs*F.adj)}px;line-height:${k.lh}`;
 let h='',run='';
 const flush=()=>{if(run){h+=`<div class="kmus" dir="rtl" style="${arStyle}">${run}</div>`;run=''}};
 for(const [s,a] of list){
  if(a===1){flush();const m=M().s[s-1];
   h+=`<div class="ksh" data-si="${s}"><div class="ksh-ar" style="font-family:${F.f}">سُورَةُ ${m[2]}</div><div class="ksh-tr">${s}. ${ctx.esc(m[1])} Suresi · ${m[4]?'Mekkî':'Medenî'} · ${m[3]} ayet<span class="ksh-i">Sure bilgisi ›</span></div></div>`;
   if(s!==1&&s!==9)h+=`<div class="kbes" dir="rtl" style="${arStyle}">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>`}
  const key=s+':'+a,mk=k.mk[key]||{},t=hat(AR[s-1][a-1]),no=`<span class="kno">${arN(a)}</span>${mk.n?'<span class="knote">✎</span>':''}`,on=(hl===key?' hl':'')+(mk.c?' kc-'+mk.c:'');
  if(!detail){run+=`<span class="kay${on}" data-k="${key}">${t}</span> ${no} `}
  else{h+=`<div class="kblk${on}" data-k="${key}"><div class="kref">${ctx.esc(sName(s))} ${s}:${a}</div><div class="kar" dir="rtl" style="${arStyle}">${t} ${no}</div>${showO?`<div class="kok" style="font-size:${k.tfs}px">${ctx.esc(OK[s-1][a-1])}</div>`:''}${showM?`<div class="kmn" style="font-size:${k.tfs}px"><b>${a}.</b> ${ctx.esc(ME[s-1][a-1])}</div>`:''}${mk.n?`<div class="knt">✎ ${ctx.esc(mk.n)}</div>`:''}</div>`}}
 flush();return h+`<div class="kfoot">Sayfa ${p} · ${ctx.esc(M().src.pg)}</div>`}
function heads(p){const list=pageAyahs(p),fs=list[0][0],ls=list[list.length-1][0];
 document.getElementById('kTitle').textContent=sName(fs)+(ls!==fs?' – '+sName(ls):'');
 document.getElementById('kSub').textContent=`${juzOf(list[0][0],list[0][1])}. cüz · Sayfa ${p} / 604`;
 document.getElementById('kPg').textContent=`${p} / 604`}
let rseq=0;
async function render(scrollTo){const k=st(),v=document.getElementById('vKuran'),box=document.getElementById('kBody'),my=++rseq;
 v.dataset.theme=k.theme;await needTexts();if(my!==rseq)return;
 const p=Math.max(1,Math.min(604,k.p|0));heads(p);hbar();box.innerHTML=pageHTML(p);const sc=document.getElementById('kScroll');
 if(scrollTo){const el=box.querySelector(`[data-k="${scrollTo}"]`)||box.querySelector(`[data-si="${scrollTo.split(':')[0]}"]`);if(el){requestAnimationFrame(()=>{el.scrollIntoView({block:'center'})});return}}
 sc.scrollTop=0}
let hlT=0;
export function goTo(s,a,mark){clearTimeout(hlT);const k=st();k.p=pageOf(s,a||1);hl=mark?s+':'+(a||1):null;ctx.save();render(mark?s+':'+(a||1):(a&&a>1?s+':'+a:s+':0'));if(hl)hlT=setTimeout(()=>{hl=null;document.querySelectorAll('#kBody .hl').forEach(x=>x.classList.remove('hl'))},2600)}
function bind(){K=true;const v=document.getElementById('vKuran');document.getElementById('kHat').onclick=()=>hatimSheet();
 document.getElementById('kNext').onclick=()=>flip(1);document.getElementById('kPrev').onclick=()=>flip(-1);
 document.getElementById('kGo').onclick=()=>goSheet('sure');document.getElementById('kPg').onclick=()=>goSheet('sayfa');document.getElementById('kSet').onclick=setSheet;
 document.getElementById('kBody').addEventListener('click',e=>{const si=e.target.closest('[data-si]');if(si){infoSheet(+si.dataset.si);return}
  const a=e.target.closest('[data-k]');if(a){const [s,n]=a.dataset.k.split(':').map(Number);ayahSheet(s,n)}});
 // sayfa çevirme: 3B sayfa çevirme. Sayfa sağ kenarından (cilt tarafı) menteşeli gibi döner.
 // Parmağı sağa çekmek sonraki sayfa (basılı Mushaf gibi), sola çekmek önceki sayfa.
 const sc=document.getElementById('kScroll');let d=null;
 sc.addEventListener('click',e=>{if(lastDrag&&Date.now()-lastDrag<400){e.stopPropagation();e.preventDefault()}},true);
 sc.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(FL)return;d={x:e.clientX,y:e.clientY,t:Date.now(),lock:null,id:e.pointerId,dx:0}});
 sc.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.lock){if(Math.abs(dx)<12&&Math.abs(dy)<12)return;d.lock=Math.abs(dx)>Math.abs(dy)*1.2?'h':'v';
   if(d.lock==='h'){const dir=dx>0?1:-1,np=st().p+dir;if(np<1||np>604){d.lock='edge'}else{try{sc.setPointerCapture(e.pointerId)}catch(_){}flipStart(dir)}}}
  if(d.lock==='edge'){return}
  if(d.lock!=='h'||!FL)return;e.preventDefault();d.dx=dx;const W=FL.W;let pr=Math.max(0,Math.min(1,(FL.dir>0?dx:-dx)/W));flipSet(pr,false)});
 const end=e=>{if(!d||e.pointerId!==d.id)return;const g=d;d=null;if(g.lock==='edge'){if(st().p>=604&&lastPage())return;ctx.toast(st().p>=604?'Son sayfa':'İlk sayfa');return}if(g.lock!=='h'||!FL)return;lastDrag=Date.now();
  const W=FL.W,pr=Math.max(0,(FL.dir>0?g.dx:-g.dx)/W),v=pr*W/Math.max(1,Date.now()-g.t);flipEnd(pr>.33||(v>.45&&pr>.08))};
 sc.addEventListener('pointerup',end);sc.addEventListener('pointercancel',end)}
let lastDrag=0,FL=null;
// Çevirme katmanı: alttaki sayfa + üstte dönen sayfa. Yalnızca transform ve opacity değişir (akıcı).
function flipStart(dir){const k=st(),v=document.getElementById('vKuran'),sc=document.getElementById('kScroll'),W=sc.clientWidth,H=sc.clientHeight,top=sc.offsetTop,cur=k.p,nxt=cur+dir,y=sc.scrollTop;
 const ov=document.createElement('div');ov.className='kflip';ov.style.cssText=`top:${top}px;height:${H}px`;
 const mk=(p,off,cls)=>`<div class="kfp ${cls}"><div class="kfc" style="transform:translateY(${-off}px)"><div class="kfin">${pageHTML(p)}</div></div><div class="kfs"></div></div>`;
 // sonraki: üstte mevcut sayfa döner, altta sonraki sayfa; önceki: üstte önceki sayfa geri gelir, altta mevcut sayfa
 ov.innerHTML=dir>0?mk(nxt,0,'under')+mk(cur,y,'top'):mk(cur,y,'under')+mk(nxt,0,'top');
 v.appendChild(ov);FL={ov,dir,W,np:nxt,top:ov.querySelector('.top'),under:ov.querySelector('.under'),pr:0};flipSet(0,false)}
function flipSet(pr,anim){if(!FL)return;FL.pr=pr;const ang=FL.dir>0?pr*180:180-pr*180,T=FL.top,U=FL.under,ms=anim?320:0;
 const ease=`${ms}ms cubic-bezier(.25,.8,.25,1)`;
 T.style.transition=anim?`transform ${ease}`:'none';T.style.transform=`rotateY(${ang.toFixed(2)}deg)`;
 const a=ang/180,ts=T.querySelector('.kfs'),us=U.querySelector('.kfs');
 ts.style.transition=anim?`opacity ${ease}`:'none';ts.style.opacity=(Math.sin(a*Math.PI)*.55).toFixed(3);
 us.style.transition=anim?`opacity ${ease}`:'none';us.style.opacity=((1-Math.abs(a-.5)*2)*.45).toFixed(3)}
function flipEnd(done){if(!FL)return;const f=FL;const pr=done?1:0;flipSet(pr,true);let fin=false;
 const finish=async()=>{if(fin)return;fin=true;if(done){const k=st();if(f.dir>0)markRead(k.p);k.p=f.np;ctx.save();await render()}f.ov.remove();if(FL===f)FL=null};
 f.top.addEventListener('transitionend',finish,{once:true});setTimeout(finish,420)}
function lastPage(){const k=st(),h=k.hatim;if(!h||k.p!==604||(h.read&&h.read[604]))return false;markRead(604);ctx.save();return !!h.done}
function flip(dir){if(FL)return;const np=st().p+dir;if(np<1||np>604){if(dir>0&&lastPage())return;ctx.toast(dir>0?'Son sayfa':'İlk sayfa');return}
 flipStart(dir);requestAnimationFrame(()=>requestAnimationFrame(()=>flipEnd(true)))}
const COLS=[['','Yok'],['y','Sarı'],['g','Yeşil'],['b','Mavi'],['p','Pembe']];
async function ayahSheet(s,a){try{await Promise.all([load('data/kuran_meal.js','ZK_KMEAL'),load('data/kuran_ok.js','ZK_KOK')])}catch(e){}
 const k=st(),F=FONTS[k.font],ME=window.ZK_KMEAL,OK=window.ZK_KOK,key=s+':'+a,bm=k.bm.includes(key),mk=k.mk[key]||{};
 ctx.openSheet(`${ctx.head(ctx.esc(sName(s))+' Suresi · '+a+'. ayet')}
  <p class="mut sm" style="margin-top:0">${s}. sure · ${a}. ayet · Sayfa ${pageOf(s,a)} · ${juzOf(s,a)}. cüz</p>
  <div class="card" dir="rtl" style="font-family:${F.f};font-size:${Math.round(30*F.adj)}px;line-height:2;text-align:right">${hat(window.ZK_KAR[s-1][a-1])}</div>
  ${OK?`<div class="sec">Okunuşu</div><div class="mn" style="font-style:italic;color:var(--gold2);line-height:1.6">${ctx.esc(OK[s-1][a-1])}</div>`:''}
  ${ME?`<div class="sec">Meali</div><div class="mn" style="line-height:1.65">${ctx.esc(ME[s-1][a-1])}</div>`:''}
  <div class="sec">Renkle işaretle</div><div class="chips" style="flex-wrap:wrap">${COLS.map(([c,n])=>`<button class="chip kcc ${(mk.c||'')===c?'on':''}" data-kc="${c}"><i class="kdot kc-${c||'x'}"></i>${n}</button>`).join('')}</div>
  <div class="sec">Notum</div><textarea id="kaN" placeholder="Bu ayetle ilgili notunu yaz…" style="min-height:70px">${ctx.esc(mk.n||'')}</textarea><button class="btn g" id="kaNs" style="margin-top:8px">Notu kaydet</button>
  <div class="row" style="margin-top:12px;gap:8px"><button class="btn g" id="kaBm">${bm?'Yer iminden çıkar':'Yer imi ekle'}</button><button class="btn g" id="kaInfo">Sure bilgisi</button></div>
  <button class="btn" id="kaSh" style="margin-top:8px">Görsel olarak paylaş</button>
  <p class="mut sm" style="margin-top:12px">${ctx.esc(M().src.meal)}. ${ctx.esc(M().src.ok)}</p>`,true,b=>{
  const setMk=(o)=>{const m=Object.assign({},k.mk[key]||{},o);if(!m.c)delete m.c;if(!m.n)delete m.n;if(m.c||m.n)k.mk[key]=m;else delete k.mk[key];ctx.save();const sc=document.getElementById('kScroll'),y=sc.scrollTop;render().then(()=>{sc.scrollTop=y})};
  b.addEventListener('click',e=>{const c=e.target.closest('[data-kc]');if(c){setMk({c:c.dataset.kc});b.querySelectorAll('[data-kc]').forEach(x=>x.classList.toggle('on',x===c));return}
   const id=e.target.id;
   if(id==='kaNs'){const n=b.querySelector('#kaN').value.trim(),had=!!(k.mk[key]&&k.mk[key].n);setMk({n});ctx.toast(n?'Not kaydedildi':had?'Not silindi':'Önce notunu yaz');return}
   if(id==='kaBm'){const on=k.bm.includes(key);if(on)k.bm=k.bm.filter(x=>x!==key);else k.bm.unshift(key);ctx.save();ctx.toast(on?'Yer imi kaldırıldı':'Yer imi eklendi');e.target.textContent=on?'Yer imi ekle':'Yer iminden çıkar';return}
   if(id==='kaInfo'){infoSheet(s,()=>ayahSheet(s,a));return}
   if(id==='kaSh')shareAyah(s,a)})})}
// Ayet paylaşım görseli (1080×1350)
async function shareAyah(s,a){const k=st(),F=FONTS[k.font],ME=window.ZK_KMEAL,ar=hat(window.ZK_KAR[s-1][a-1]),mn=ME?ME[s-1][a-1]:'',ref=`${sName(s)} Suresi, ${a}. ayet`;
 const fam=F.f.split(',')[0].replace(/'/g,'');try{await document.fonts.load(`60px '${fam}'`,ar);await document.fonts.load(`40px Outfit`)}catch(e){}
 const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#123a33');bg.addColorStop(1,'#08201b');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(231,194,122,.55)';g.lineWidth=3;g.strokeRect(46,46,W-92,H-92);g.strokeStyle='rgba(231,194,122,.25)';g.lineWidth=1.5;g.strokeRect(62,62,W-124,H-124);
 const wrap=(txt,font,maxW,rtl)=>{g.font=font;g.direction=rtl?'rtl':'ltr';const w=txt.split(/\s+/),L=[];let line='';for(const x of w){const t=line?line+' '+x:x;if(g.measureText(t).width>maxW&&line){L.push(line);line=x}else line=t}if(line)L.push(line);return L};
 let as=120,AL,ms=50,ML,tot;const TOP=120,BOT=H-215,AV=BOT-TOP;
 for(;;){AL=wrap(ar,`${as}px ${F.f}`,W-200,true);ML=mn?wrap(mn,`${ms}px Outfit,sans-serif`,W-220,false):[];tot=AL.length*as*1.75+(mn?36+ML.length*ms*1.4:0);if(tot<=AV||(as<=26&&ms<=20))break;if(AL.length*as*1.75>AV*.6&&as>26)as-=4;else if(ms>20)ms-=2;else as-=4}
 while(tot>AV&&ML.length>1){ML.pop();ML[ML.length-1]+=' …';tot=AL.length*as*1.75+36+ML.length*ms*1.4}
 let y=TOP+(AV-tot)/2;
 g.textAlign='center';g.fillStyle='#f7e2ad';g.direction='rtl';g.font=`${as}px ${F.f}`;for(const l of AL){y+=as*1.75;g.fillText(l,W/2,y-as*.4)}
 if(mn){y+=36;g.direction='ltr';g.fillStyle='#f3efe6';g.font=`${ms}px Outfit,sans-serif`;for(const l of ML){y+=ms*1.4;g.fillText(l,W/2,y)}}
 g.fillStyle='#e7c27a';g.font='600 40px Outfit,sans-serif';g.fillText(ref,W/2,H-150);g.fillStyle='rgba(243,239,230,.55)';g.font='28px Outfit,sans-serif';g.fillText('Rahle · Meal: Diyanet İşleri Başkanlığı, Rahle’nin düzeltmeleriyle',W/2,H-104);
 const url=cv.toDataURL('image/png');
 cv.toBlob(async bl=>{const file=bl?new File([bl],`Rahle_${s}_${a}.png`,{type:'image/png'}):null;
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:ref});return}catch(e){if(e&&e.name==='AbortError')return}}
  ctx.openSheet(`${ctx.head('Ayet görseli',true)}<img src="${url}" alt="${ctx.esc(ref)}" style="width:100%;border-radius:14px;display:block"><p class="mut sm">Paylaşmak ya da kaydetmek için görsele uzun bas. Bilgisayarda aşağıdaki düğmeyle indirebilirsin.</p><a class="btn g" href="${url}" download="Rahle_${s}_${a}.png" style="text-decoration:none">Görseli indir</a>`,true,b=>b.addEventListener('click',e=>{if(e.target.closest('[data-back]'))ayahSheet(s,a)}))},'image/png')}
function infoSheet(s,back){const m=M().s[s-1];
 ctx.openSheet(`${ctx.head(ctx.esc(m[1])+' Suresi',!!back)}
  <div class="card" style="text-align:center"><div style="font-family:${FONTS[st().font].f};font-size:34px;direction:rtl;color:var(--gold2)">سُورَةُ ${m[2]}</div></div>
  <div class="kinfo"><div><b>${s}</b><span>Mushaf sırası</span></div><div><b>${m[5]}</b><span>İniş sırası</span></div><div><b>${m[3]}</b><span>Ayet</span></div><div><b>${m[4]?'Mekke':'Medine'}</b><span>İndiği dönem</span></div><div><b>${m[6]}${m[7]!==m[6]?'–'+m[7]:''}</b><span>Sayfa</span></div><div><b>${m[8]}</b><span>Cüz</span></div></div>
  <div class="sec">Ne zaman, nerede, niçin indi?</div><div class="mn" style="line-height:1.7">${ctx.esc(M().nz[s]||'')}</div>
  <button class="btn" id="kiGo" style="margin-top:14px">Sureyi aç</button>
  <p class="mut sm" style="margin-top:12px">İniş sırası, Mushaf'ın Ezher tertibine göre yaygın kabul gören sıralamadır.</p>`,true,b=>{b.querySelector('#kiGo').onclick=()=>{ctx.closeSheet();goTo(s,1)};if(back)b.addEventListener('click',e=>{if(e.target.closest('[data-back]'))back()})})}
function goSheet(tab){const k=st(),S=M().s;
 const tabs=[['sure','Sure'],['cuz','Cüz'],['sayfa','Sayfa'],['ayet','Ayet'],['bm','İşaretlerim'],['ara','Ara']];
 let body='';
 if(tab==='sure')body=`<input type="search" id="kgQ" placeholder="Sure ara: Yâsîn, Mülk, 36…" autocomplete="off"><div id="kgL" style="display:flex;flex-direction:column;gap:8px;margin-top:10px"></div>`;
 else if(tab==='cuz')body=`<div class="kgrid">${M().jz.map(([s,a],i)=>`<button class="dcard" data-js="${s}:${a}"><b>${i+1}. cüz</b><small>${ctx.esc(sName(s))} ${s}:${a} · s.&nbsp;${pageOf(s,a)}</small></button>`).join('')}</div>`;
 else if(tab==='sayfa')body=`<p class="mut sm" style="margin-top:0">Medine Mushafı düzeni: 604 sayfa.</p><div class="row" style="gap:8px"><input type="number" id="kgP" min="1" max="604" inputmode="numeric" value="${k.p}"><button class="btn" id="kgPo" style="flex:0 0 110px">Git</button></div><input type="range" id="kgPr" min="1" max="604" value="${k.p}" style="width:100%;margin-top:14px">`;
 else if(tab==='ayet')body=`<div class="row" style="gap:8px"><select id="kgS" style="flex:2">${S.map(m=>`<option value="${m[0]}" ${m[0]===pageAyahsFirst()?'selected':''}>${m[0]}. ${ctx.esc(m[1])} (${m[3]})</option>`).join('')}</select><input type="number" id="kgA" min="1" value="1" inputmode="numeric" style="flex:1" placeholder="Ayet"></div><button class="btn" id="kgAo" style="margin-top:10px">Ayete git</button>`;
 else if(tab==='bm'){const MK=Object.entries(k.mk||{}),ent=[...new Set([...k.bm,...MK.map(x=>x[0])])];const pos=x=>{const [s,a]=x.split(':').map(Number);return s*1000+a};ent.sort((x,y)=>pos(x)-pos(y));
  body=ent.length?`<div style="display:flex;flex-direction:column;gap:8px">${ent.map(x=>{const [s,a]=x.split(':').map(Number),m=k.mk[x]||{};return`<div class="zk" data-ga="${x}"><div class="n">${m.c?`<i class="kdot kc-${m.c}"></i> `:''}${ctx.esc(sName(s))} ${s}:${a}${k.bm.includes(x)?' · <span style="color:var(--gold)">yer imi</span>':''}</div><div class="m" style="white-space:normal">${m.n?'✎ '+ctx.esc(m.n):`Sayfa ${pageOf(s,a)} · ${juzOf(s,a)}. cüz`}</div></div>`}).join('')}</div>`:'<p class="mut">Henüz işaret yok. Bir ayete dokunup yer imi, renk ya da not ekleyebilirsin.</p>'}
 else body=`<input type="search" id="kgW" placeholder="Mealde ara: sabır, rahmet, anne…" autocomplete="off"><div id="kgR" style="display:flex;flex-direction:column;gap:8px;margin-top:10px"></div>`;
 ctx.openSheet(`${ctx.head('Sure / sayfa bul')}<div class="chips" style="margin-bottom:10px;flex-wrap:wrap">${tabs.map(([t,n])=>`<button class="chip ${t===tab?'on':''}" data-gt="${t}">${n}</button>`).join('')}</div>${body}`,true,b=>{
  b.addEventListener('click',e=>{const t=e.target;const gt=t.closest('[data-gt]');if(gt){goSheet(gt.dataset.gt);return}
   const js=t.closest('[data-js]');if(js){const [s,a]=js.dataset.js.split(':').map(Number);ctx.closeSheet();goTo(s,a);return}
   const gs=t.closest('[data-gs]');if(gs){ctx.closeSheet();goTo(+gs.dataset.gs,1);return}
   const ga=t.closest('[data-ga]');if(ga){const [s,a]=ga.dataset.ga.split(':').map(Number);ctx.closeSheet();goTo(s,a,true);return}
   if(t.id==='kgPo'){const p=parseInt(b.querySelector('#kgP').value);if(!(p>=1&&p<=604)){ctx.toast('1 ile 604 arasında bir sayfa gir');return}k.p=p;ctx.save();ctx.closeSheet();render();return}
   if(t.id==='kgAo'){const s=+b.querySelector('#kgS').value,a=parseInt(b.querySelector('#kgA').value),n=S[s-1][3];if(!(a>=1&&a<=n)){ctx.toast(`1 ile ${n} arasında bir ayet gir (${S[s-1][1]} Suresi ${n} ayettir)`);return}ctx.closeSheet();goTo(s,a,true)}});
  if(tab==='sure'){const q=b.querySelector('#kgQ'),L=b.querySelector('#kgL'),nm=x=>x.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[̀-ͯ'’]/g,'');
   const draw=()=>{const v=nm(q.value.trim());L.innerHTML=S.filter(m=>!v||nm(m[1]).includes(v)||String(m[0])===v).map(m=>`<div class="zk" data-gs="${m[0]}"><div class="n">${m[0]}. ${ctx.esc(m[1])}<span style="float:right;font-family:'Amiri Quran Y',serif;font-size:20px;color:var(--gold2)">${m[2]}</span></div><div class="m">${m[4]?'Mekkî':'Medenî'} · ${m[3]} ayet · sayfa ${m[6]} · ${m[8]}. cüz</div></div>`).join('')||'<p class="mut">Sonuç yok.</p>'};draw();q.addEventListener('input',draw)}
  b.addEventListener('keydown',e=>{const m={kgP:'#kgPo',kgA:'#kgAo'}[e.target.id];if(e.key==='Enter'&&m){e.preventDefault();b.querySelector(m).click()}});
  if(tab==='sayfa'){const r=b.querySelector('#kgPr'),n=b.querySelector('#kgP');r.addEventListener('input',()=>n.value=r.value);n.addEventListener('input',()=>r.value=n.value)}
  if(tab==='ara'){const q=b.querySelector('#kgW'),R=b.querySelector('#kgR');let tm;
   q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(async()=>{const v=nrmK(q.value.trim());if(v.length<2){R.innerHTML='';return}
    R.innerHTML='<p class="mut">Aranıyor…</p>';try{await load('data/kuran_meal.js','ZK_KMEAL')}catch(e){R.innerHTML='<p class="mut">Meal yüklenemedi.</p>';return}
    const out=[];const ME=window.ZK_KMEAL;(MN||(MN=ME.map(sr=>sr.map(nrmK)))).forEach((sr,si)=>sr.forEach((t,ai)=>{if(out.length<80&&t.includes(v))out.push([si+1,ai+1,ME[si][ai]])}));
    R.innerHTML=`<p class="mut sm" style="margin:0">${out.length>=80?'İlk 80 sonuç':out.length?out.length+' sonuç':'Sonuç yok.'}</p>`+out.map(([s,a,t])=>`<div class="zk" data-ga="${s}:${a}"><div class="n">${ctx.esc(sName(s))} ${s}:${a}</div><div class="m" style="white-space:normal">${ctx.esc(t.length>160?t.slice(0,160)+'…':t)}</div></div>`).join('')},350)})}})}
function pageAyahsFirst(){return pageAyahs(st().p)[0][0]}
function setSheet(){const k=st(),smp='بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
 ctx.openSheet(`${ctx.head('Yazı ayarları')}<p class="mut sm" style="margin-top:0">Yazı tipini, yazı boyutunu, satır aralığını, okunuş ve meali, sayfa rengini buradan ayarlayabilirsin.</p>
  <div class="sec" style="margin-top:0">Yazı tipi</div>
  <div style="display:flex;flex-direction:column;gap:8px">${Object.entries(FONTS).map(([key,f])=>`<button class="zk ${k.font===key?'on':''}" data-kf="${key}" style="text-align:right"><div dir="rtl" style="font-family:${f.f};font-size:${Math.round(28*f.adj)}px;line-height:1.9;padding-bottom:.3em">${smp}</div><div class="m" style="text-align:left"><b style="color:var(--ink)">${f.n}</b> · ${f.d}</div></button>`).join('')}</div>
  <div class="sec">Arapça yazı boyutu <span class="mut" id="kvFs">${k.fs}</span></div><input type="range" id="kFs" min="18" max="60" step="1" value="${k.fs}" style="width:100%">
  <div class="sec">Satır aralığı <span class="mut" id="kvLh">${k.lh}</span></div><input type="range" id="kLh" min="1.5" max="2.8" step="0.1" value="${k.lh}" style="width:100%">
  <div class="sec">Gösterilecekler</div>
  <div class="card"><div class="tog"><div>Okunuş (Latin harfleriyle)</div><button class="sw ${k.ok?'on':''}" data-kt="ok"></button></div><div class="tog"><div>Meal (Türkçe anlam)</div><button class="sw ${k.mn?'on':''}" data-kt="mn"></button></div>
   <p class="mut sm" style="margin:8px 0 0">İkisi de kapalıyken sayfa, basılı Mushaf gibi kesintisiz Arapça görünür.</p></div>
  <div class="sec">Okunuş ve meal yazı boyutu <span class="mut" id="kvTf">${k.tfs}</span></div><input type="range" id="kTf" min="12" max="26" step="1" value="${k.tfs}" style="width:100%">
  <div class="sec">Sayfa görünümü</div><div class="chips"><button class="chip ${k.theme==='kagit'?'on':''}" data-kth="kagit">Kâğıt</button><button class="chip ${k.theme==='gece'?'on':''}" data-kth="gece">Gece</button></div>
  <p class="mut sm" style="margin-top:12px">Sayfa çevirmek için alttaki düğmeleri kullanabilir ya da sayfayı parmağınla tutup yana çekebilirsin: sağa çekmek sonraki sayfayı, sola çekmek önceki sayfayı açar (basılı Mushaf'taki gibi).</p>
  <p class="mut sm">${ctx.esc(M().src.ar)}. ${ctx.esc(M().src.meal)}. ${ctx.esc(M().src.pg)} Medine Mushafı yazı tipi: King Fahd Glorious Qur'an Printing Complex.</p>`,true,b=>{
  const rr=(id,key,lab,num)=>{const r=b.querySelector(id);r.addEventListener('input',()=>{k[key]=num(r.value);b.querySelector(lab).textContent=k[key];ctx.save();render()})};
  rr('#kFs','fs','#kvFs',v=>parseInt(v));rr('#kLh','lh','#kvLh',v=>Math.round(parseFloat(v)*10)/10);rr('#kTf','tfs','#kvTf',v=>parseInt(v));
  b.addEventListener('click',e=>{const f=e.target.closest('[data-kf]');if(f){k.font=f.dataset.kf;ctx.save();b.querySelectorAll('[data-kf]').forEach(x=>x.classList.toggle('on',x===f));render();return}
   const tg=e.target.closest('[data-kt]');if(tg){k[tg.dataset.kt]=!k[tg.dataset.kt];tg.classList.toggle('on',k[tg.dataset.kt]);ctx.save();render();return}
   const th=e.target.closest('[data-kth]');if(th){k.theme=th.dataset.kth;b.querySelectorAll('[data-kth]').forEach(x=>x.classList.toggle('on',x===th));ctx.save();render()}})})}

/* ---------- Hatim planı ---------- */
const TODAY=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function hInfo(){const h=st().hatim;if(!h)return null;const read=Object.keys(h.read||{}).length,left=604-read,day=Math.floor((new Date(TODAY()+'T12:00')-new Date(h.start+'T12:00'))/864e5),remD=Math.max(1,h.days-day),today=(h.log||{})[TODAY()]||0,target=Math.max(0,Math.ceil((left+today)/remD));return{h,read,left,day,remD,today,target,pct:Math.floor(read/604*100)}}
function markRead(p){const h=st().hatim;if(!h)return;h.read=h.read||{};if(!h.read[p]){h.read[p]=1;h.log=h.log||{};h.log[TODAY()]=(h.log[TODAY()]||0)+1;if(Object.keys(h.read).length>=604&&!h.done){h.done=TODAY();ctx.toast('Hatim tamamlandı. Allah kabul etsin')}}hbar()}
function hbar(){const el=document.getElementById('kHat');if(!el)return;const I=hInfo();if(!I){el.innerHTML='';el.style.display='none';return}el.style.display='';
 el.innerHTML=`<div class="khb"><i style="width:${I.pct}%"></i></div><span>${I.h.done?'Hatim tamamlandı · <b>%100</b>':`Hatim %${I.pct} · Bugün <b>${I.today}/${I.target}</b> sayfa`}</span>`}
const keepY=f=>{const pn=document.querySelector('#sheet .pn'),y=pn?pn.scrollTop:0;f();if(pn)pn.scrollTop=y};
export function setKuranCtx(c){ctx=c;ensureState()}
export function hatimSheet(){if(!ctx)return;const I=hInfo(),k=st();
 const plans=[[7,'7 gün'],[15,'15 gün'],[30,'30 gün'],[40,'40 gün'],[60,'60 gün'],[90,'90 gün']];
 const body=I?`<div class="card" style="text-align:center"><div class="hring" style="--p:${I.pct}"><b>%${I.pct}</b><small>${I.read}/604 sayfa</small></div>
   <p style="margin:10px 0 0">${I.h.done?'<b style="color:var(--gold2)">Hatim tamamlandı.</b> Allah kabul etsin.':`Bugünkü hedef: <b style="color:var(--gold2)">${I.target} sayfa</b> · okunan: <b>${I.today}</b>`}</p>
   <p class="mut sm" style="margin:4px 0 0">${I.h.days} günlük plan · ${Math.min(I.day+1,I.h.days)}. gün · ${I.left} sayfa kaldı</p></div>
   ${I.h.done?'':`<p class="mut sm">Bir sayfayı okuyup sonraki sayfaya geçtiğinde o sayfa okundu sayılır; son sayfa için de Sonraki düğmesine basman yeterli. Hedef, kalan sayfalar kalan günlere bölünerek her gün yeniden hesaplanır.</p>`}
   <div class="row" style="gap:8px${I.h.done?';margin-top:12px':''}">${I.h.done?'<button class="btn" id="hGo">Yeni hatim başlat</button>':'<button class="btn" id="hGo">Kaldığım yerden oku</button><button class="btn r" id="hDel" style="flex:0 0 120px">Planı sil</button>'}</div>`
  :`<p class="mut" style="margin-top:0">Kaç günde hatim yapmak istersin? Kur'an'da sayfa çevirdikçe okuduğun sayfalar sayılır, günlük hedefin otomatik hesaplanır.</p>
   <div class="kgrid">${plans.map(([d,n])=>`<button class="dcard" data-hd="${d}"><b>${n}</b><small>günde ~${Math.ceil(604/d)} sayfa</small></button>`).join('')}</div>
   <div class="row" style="gap:8px;margin-top:10px"><input type="number" id="hDays" min="1" max="730" inputmode="numeric" placeholder="Başka: gün sayısı"><button class="btn g" id="hCus" style="flex:0 0 100px">Başlat</button></div>`;
 const O=k.ortak;
 const ortak=O?`<div class="card"><b>${ctx.esc(O.t)}</b><p class="mut sm" style="margin:2px 0 8px">${O.done.length}/30 cüz okundu</p>${O.p.map((x,i)=>`<div class="tog" style="flex-direction:column;align-items:stretch;gap:8px"><div>${ctx.esc(x.n)}</div><div class="chips" style="padding:0;flex-wrap:wrap">${x.c.map(c=>`<button class="chip ${O.done.includes(c)?'on':''}" data-oc="${c}">${c}</button>`).join('')}</div></div>`).join('')}
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="oSh">Listeyi paylaş</button><button class="btn r" id="oDel" style="flex:0 0 110px">Sil</button></div></div>`
  :`<div class="card"><p class="mut sm" style="margin-top:0">Ailen ya da arkadaşlarınla 30 cüzü paylaşarak birlikte hatim yapabilirsin. İsimleri her satıra bir kişi gelecek şekilde yaz; cüzler sırayla dağıtılır. Listeyi paylaşabilir, okunan cüzleri işaretleyebilirsin.</p>
   <input type="text" id="oT" placeholder="Hatim adı (ör. Aile hatmi)" value="Ortak hatim"><textarea id="oN" placeholder="Ahmet&#10;Ayşe&#10;Mehmet" style="min-height:90px;margin-top:8px"></textarea><button class="btn g" id="oMk" style="margin-top:8px">Cüzleri dağıt</button></div>`;
 ctx.openSheet(`${ctx.head('Hatim Planı')}${body}<div class="sec">Ortak hatim (cüz paylaşımı)</div>${ortak}`,true,b=>{
  b.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='hDays'){e.preventDefault();b.querySelector('#hCus').click()}});
  b.addEventListener('click',e=>{const t=e.target,d=t.closest('[data-hd]');
   const start=n=>{k.hatim={start:TODAY(),days:n,read:{},log:{}};ctx.save();hbar();hatimSheet()};
   if(d){start(+d.dataset.hd);return}
   if(t.id==='hCus'){const n=parseInt(b.querySelector('#hDays').value);if(!(n>0&&n<=730)){ctx.toast('1 ile 730 arasında bir gün sayısı gir');return}start(n);return}
   if(t.id==='hDel'){ctx.ask('Hatim planı silinsin mi?',()=>{k.hatim=null;ctx.save();hbar();hatimSheet()});return}
   if(t.id==='hGo'){if(k.hatim.done){ctx.ask('Tamamlanan hatim kaydı silinip yeni plan kurulsun mu?',()=>{k.hatim=null;ctx.save();hbar();hatimSheet()});return}const r=k.hatim.read;let p=1;while(p<=604&&r[p])p++;k.p=Math.min(604,p);ctx.save();ctx.closeSheet();ctx.show();return}
   if(t.id==='oMk'){const ns=b.querySelector('#oN').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!ns.length){ctx.toast('En az bir isim yaz');return}
    const per=Math.floor(30/ns.length),ext=30%ns.length;let c=1;const p=ns.map((n,i)=>{const m=per+(i<ext?1:0),arr=[];for(let j=0;j<m;j++)arr.push(c++);return{n,c:arr}}).filter(x=>x.c.length);
    if(ns.length>30)ctx.toast('30\'dan fazla isim yazdın; ilk 30 kişiye birer cüz verildi');
    k.ortak={t:b.querySelector('#oT').value.trim()||'Ortak hatim',p,done:[]};ctx.save();keepY(hatimSheet);return}
   const oc=t.closest('[data-oc]');if(oc){const c=+oc.dataset.oc,D=k.ortak.done;const i=D.indexOf(c);if(i<0)D.push(c);else D.splice(i,1);ctx.save();keepY(hatimSheet);return}
   if(t.id==='oDel'){ctx.ask('Ortak hatim listesi silinsin mi?',()=>{k.ortak=null;ctx.save();hatimSheet()});return}
   if(t.id==='oSh'){const O=k.ortak,txt=`${O.t}\n\n`+O.p.map(x=>`${x.n}: ${x.c.join(', ')}. cüz${x.c.every(c=>O.done.includes(c))?' ✓':''}`).join('\n')+`\n\nOkunan: ${O.done.length}/30 cüz`;
    (async()=>{try{if(navigator.share){await navigator.share({title:O.t,text:txt});return}}catch(e){if(e&&e.name==='AbortError')return}
     try{await navigator.clipboard.writeText(txt);ctx.toast('Liste panoya kopyalandı')}catch(e){ctx.openSheet(`${ctx.head('Listeyi kopyala')}<textarea style="min-height:220px">${ctx.esc(txt)}</textarea><p class="mut sm">Metni seçip kopyalayabilirsin.</p>`,true)}})()}})})}
export async function openAyah(s,a){try{await load('data/kuran_meta.js','ZK_KMETA');await load('data/kuran_ar.js','ZK_KAR')}catch(e){return}goTo(s,a,true)}

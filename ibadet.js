// Rahle — İbadet: namaz vakitleri, kıble, Ramazan imsakiyesi ve oruç takibi, kaza namazı, namaz sonrası tesbihat
// Kıble hesabı: adhan kütüphanesi (MIT). Namaz vakitleri: aşağıdaki vakitDk.
import * as A from './lib/adhan.js';
let C=null;const TZ='Europe/Istanbul';
const VN=[['imsak','İmsak'],['gunes','Güneş'],['ogle','Öğle'],['ikindi','İkindi'],['aksam','Akşam'],['yatsi','Yatsı']];
const RAMAZAN={y:1448,start:'2027-02-08',days:29,bayram:'2027-03-09',kadir:'2027-03-05'}; // Diyanet 2027 dinî günler takvimi
const st=()=>C.S.ib;
export function ibTam(S){S.ib=Object.assign({city:null,oruc:{},orucKaza:0,orucKazaTut:0,kaza:{sabah:0,ogle:0,ikindi:0,aksam:0,yatsi:0,vitir:0},tb:{}},S.ib||{});
 if(!S.ib.kaza)S.ib.kaza={sabah:0,ogle:0,ikindi:0,aksam:0,yatsi:0,vitir:0}}
function ensure(){ibTam(C.S)}
function load(src,key){if(window[key])return Promise.resolve();return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>res();s.onerror=rej;document.head.appendChild(s)})}
const pad=n=>String(n).padStart(2,'0');
const keep=f=>{const p=document.querySelector('#sheet .pn'),y=p?p.scrollTop:0;f();if(p)p.scrollTop=y};
const hm=d=>{if(!d)return'--:--';const f=new Intl.DateTimeFormat('tr-TR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:C.S.ib.city&&C.S.ib.city.gps?undefined:TZ});return f.format(d)};
// Vakit hesabı: Diyanet'in yayımladığı tablolarla karşılaştırılarak kuruldu. İmsak -18°, yatsı -17°; temkin: güneş -7, öğle +5, ikindi +4 (asr-ı evvel), akşam +7 dk.
// Güneşin konumu o günün 0:00 (UT) değeriyle alınır (Meeus). İl merkezlerinde Diyanet'in tablosuna uyan hesap noktası kullanılır.
const IL_NOKTA={"Adana":[36.986,35.32],"Adıyaman":[37.754,38.267],"Afyonkarahisar":[38.751,30.533],"Ağrı":[39.716,43.035],"Aksaray":[38.366,34.024],"Amasya":[40.652,35.822],"Ankara":[39.937,32.843],"Antalya":[36.878,30.672],"Ardahan":[41.114,42.696],"Artvin":[41.173,41.808],"Aydın":[37.854,27.836],"Balıkesir":[39.638,27.869],"Bartın":[41.63,32.324],"Batman":[37.874,41.097],"Bayburt":[40.256,40.218],"Bilecik":[40.143,29.977],"Bingöl":[38.883,40.481],"Bitlis":[38.399,42.098],"Bolu":[40.732,31.586],"Burdur":[37.717,30.272],"Bursa":[40.181,29.05],"Çanakkale":[40.144,26.396],"Çankırı":[40.594,33.61],"Çorum":[40.553,34.944],"Denizli":[37.774,29.073],"Diyarbakır":[37.914,40.212],"Düzce":[40.834,31.156],"Edirne":[41.676,26.537],"Elazığ":[38.667,39.202],"Erzincan":[39.739,39.485],"Erzurum":[39.899,41.263],"Eskişehir":[39.768,30.508],"Gaziantep":[37.062,37.364],"Giresun":[40.918,38.376],"Gümüşhane":[40.46,39.467],"Hakkari":[37.571,43.727],"Hatay":[36.2,36.148],"Iğdır":[39.916,44.036],"Isparta":[37.758,30.542],"İstanbul":[41.011,28.968],"İzmir":[38.425,27.132],"Kahramanmaraş":[37.576,36.923],"Karabük":[41.19,32.602],"Karaman":[37.181,33.209],"Kars":[40.598,43.081],"Kastamonu":[41.378,33.772],"Kayseri":[38.722,35.48],"Kırıkkale":[39.838,33.498],"Kırklareli":[41.731,27.212],"Kırşehir":[39.141,34.151],"Kilis":[36.715,37.102],"Kocaeli":[40.758,29.921],"Konya":[37.865,32.482],"Kütahya":[39.414,29.968],"Malatya":[38.342,38.308],"Manisa":[38.613,27.42],"Mardin":[37.312,40.732],"Mersin":[36.791,34.62],"Muğla":[37.209,28.346],"Muş":[38.732,41.48],"Nevşehir":[38.619,34.706],"Niğde":[37.962,34.668],"Ordu":[40.978,37.865],"Osmaniye":[37.068,36.239],"Rize":[41.02,40.506],"Sakarya":[40.774,30.412],"Samsun":[41.286,36.32],"Siirt":[37.928,41.93],"Sinop":[42.026,35.145],"Sivas":[39.749,37.011],"Şanlıurfa":[37.155,38.781],"Şırnak":[37.514,42.449],"Tekirdağ":[40.973,27.506],"Tokat":[40.309,36.547],"Trabzon":[40.999,39.686],"Tunceli":[39.098,39.538],"Uşak":[38.67,29.397],"Van":[38.495,43.378],"Yalova":[40.655,29.253],"Yozgat":[39.815,34.794],"Zonguldak":[41.454,31.774]};
// 45. enlemin ötesi: Din İşleri Yüksek Kurulu 10.06.2009/61. Kışın yatsı -16°; yazın akşam-yatsı arası gecenin altıda biri, imsak bundan 10 dk uzun; geçiş güneşin en derin noktasına göre yumuşatılır.
const YW=[[17,0],[18,.02],[19,.04],[20,.08],[21,.14],[22,.22],[23,.33],[24,.48],[25,.68],[26,.92],[26.6,1]],IW=[[17,0],[18,.02],[19,.04],[20,.07],[21,.11],[22,.18],[23,.26],[24,.36],[25,.5],[26,.69],[27,.87],[28,1]];
const araDeg=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const [a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(x-a)/(c-a)}return 1};
export function vakitDk(iso,lat,lon){const r=Math.PI/180,j=Date.parse(iso+'T00:00:00Z')/864e5+2440587.5,T=(j-2451545)/36525;
 const L=280.46646+36000.76983*T+.0003032*T*T,M=(357.52911+35999.05029*T-.0001537*T*T)*r,Cc=(1.914602-.004817*T)*Math.sin(M)+(.019993-.000101*T)*Math.sin(2*M)+.000289*Math.sin(3*M);
 const om=(125.04-1934.136*T)*r,la=(L+Cc-.00569-.00478*Math.sin(om))*r,e=(23.4392911-.0130042*T+.00256*Math.cos(om))*r;
 const ra=Math.atan2(Math.cos(e)*Math.sin(la),Math.cos(la))/r,de=Math.asin(Math.sin(e)*Math.sin(la)),g=280.46061837+360.98564736629*(j-2451545)+.000387933*T*T-.00478*Math.sin(om)*Math.cos(e);
 const eot=((((g-180-ra+180)%360)+360)%360-180)*4,ogle=720-4*lon-eot;
 const el=Math.max(-62,Math.min(62,lat)),p=el*r,H=a=>{const c=(Math.sin(a*r)-Math.sin(p)*Math.sin(de))/(Math.cos(p)*Math.cos(de));return Math.abs(c)>1?null:Math.acos(c)/r*4};
 const h0=H(-.8333),gunes=ogle-h0-7,aksam=ogle+h0+7,h18=H(-18),kuzey=Math.abs(el)>44,bati=lat>=43.25&&lon>-12&&lon<23||lat>37.5&&lat<43.25&&lon>6.5&&lon<19;
 let imsak=h18===null?null:ogle-h18,h=H(kuzey||bati?-16:-17),yatsi=h===null?null:ogle+h;
 if(kuzey){const gece=1440-2*h0,dip=90-Math.abs(el)-(el>0?1:-1)*de/r,gun=Math.max(0,Math.min(1,1-(Math.abs(el)-45)/3.2))*.75;
  const kar=(W,t,yaz)=>{if(t===null)return yaz;let w=araDeg(W,dip);w+=(1-w)*gun;return yaz+(t-h0-7-yaz)*w};
  yatsi=aksam+kar(YW,h,gece/6);imsak=gunes-kar(IW,h18,gece/6+(Math.abs(el)<58?10:8))}
 return{imsak,gunes,ogle:ogle+5,ikindi:ogle+H(Math.atan(1/(1+Math.tan(Math.abs(p-de))))/r)+4,aksam,yatsi}}
function times(date){const c=st().city;if(!c)return null;const k=!c.gps&&IL_NOKTA[c.n]||[c.lat,c.lon];
 const iso=c.gps?`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`:new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
 const T=vakitDk(iso,k[0],k[1]),b=Date.parse(iso+'T00:00:00Z'),o={};for(const a in T)o[a]=new Date(b+Math.round(T[a])*6e4);return o}
// Yurt dışında tablonun Diyanet takviminden ayrılabileceği yerler için uyarı
const uzak=c=>!c||!c.gps||Math.abs(c.lat)<=44?'':Math.abs(c.lat)>62?'Bu kadar kuzeyde (ya da güneyde) hesaplanan vakitler güvenilir değildir; Diyanet’in bulunduğun şehir için yayımladığı takvime bak.':'Bulunduğun enlemde ilkbahar ve yazın imsak ve yatsı, Diyanet’in takviminden 15 dakikaya kadar farklı olabilir. Oruçta Diyanet’in bulunduğun şehir için yayımladığı imsakiyeye bak.';
function dayAt(iso){return new Date(iso+'T12:00:00+03:00')}
function todayISO(){const p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());return p}
function addDays(iso,n){const d=dayAt(iso);d.setUTCDate(d.getUTCDate()+n);return new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
const trDate=(iso,o)=>dayAt(iso).toLocaleDateString('tr-TR',Object.assign({day:'numeric',month:'long',timeZone:TZ},o||{}));
function next(){const now=new Date(),T=times(now);if(!T)return null;
 for(const [k,n] of VN){if(T[k]>now)return{k,n,t:T[k],T}}
 const T2=times(new Date(now.getTime()+864e5));return{k:'imsak',n:'İmsak',t:T2.imsak,T,tomorrow:true}}
function cur(T){const now=new Date();let c=null;for(const [k] of VN){if(T[k]<=now)c=k}return c||'yatsi'}
const dur=ms=>{const m=Math.max(0,Math.round(ms/6e4)),h=Math.floor(m/60);return h?`${h} sa ${m%60} dk`:`${m} dk`};
const dur2=ms=>{const s=Math.max(0,Math.floor(ms/1e3)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return`${pad(h)}:${pad(m)}:${pad(s%60)}`};
const DAT={'imsak':'İmsaka','gunes':'Güneşin doğmasına','ogle':'Öğleye','ikindi':'İkindiye','aksam':'Akşama','yatsi':'Yatsıya'};

let tick=null,rDay=null;
export async function openIbadet(ctx){C=ctx;ensure();const box=document.getElementById('ibBox');
 render();clearInterval(tick);tick=setInterval(()=>{if(document.getElementById('vIbadet').classList.contains('on'))upd();else clearInterval(tick)},1000)}
function render(){rDay=todayISO();const box=document.getElementById('ibBox'),c=st().city,esc=C.esc;
 const tiles=[['kible','Kıble Pusulası','Kâbe yönünü bul','ق'],['imsakiye','Ramazan ve Oruç','İmsakiye, oruç takibi','ر'],['kaza','Kaza Namazlarım','Kalan kaza sayıları','ك'],['tesbihat','Namaz Sonrası Tesbihat','Adım adım, sayaçlı','س'],['hatim','Hatim Planı','Günlük sayfa hedefi','خ'],['vakit','Vakit Namazları','Hangi namazda ne okunur','و'],['aylik','Aylık Vakitler','30 günlük tablo','ت']];
 box.innerHTML=`<div class="ttl"><div><h1>İbadet</h1><p>${new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long',timeZone:TZ})}</p></div><button class="chip" id="ibCity">${c?esc(c.n):'Şehir seç'} ▾</button></div>
  ${c?`<div class="card ibnow"><div class="ibn-l"><small id="ibNx"></small><b id="ibCd"></b></div><div class="ibgrid" id="ibGrid"></div><p class="mut sm" style="margin:8px 0 0">Vakitler Diyanet'in hesaplama yöntemiyle cihazda hesaplanır; ${c.gps?'bulunduğun ilçenin Diyanet takviminden birkaç dakika farklı olabilir. Saatler cihazının saat dilimine göredir.':'il merkezinin Diyanet takviminden en çok 1 dakika farklı olabilir. İlçelerin vakti birkaç dakika farklıdır; ilçedeysen şehir listesinden konumunu kullanmayı seç.'} ${uzak(c)}</p></div>`
  :`<div class="card" style="text-align:center"><p style="margin-top:0">Namaz vakitlerini görmek için şehrini seç.</p><button class="btn" id="ibCity2">Şehir seç</button></div>`}
  <div class="tiles" style="margin-top:14px">${tiles.map(([k,t,s,g])=>`<button class="tile" data-ib="${k}"><span class="gl">${g}</span><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>`;
 box.onclick=e=>{const t=e.target;if(t.closest('#ibCity')||t.closest('#ibCity2')){citySheet();return}const b=t.closest('[data-ib]');if(!b)return;const k=b.dataset.ib;
  if(k==='kible')kibleSheet();else if(k==='imsakiye')imsakiyeSheet();else if(k==='kaza')kazaSheet();else if(k==='tesbihat')tesbihatSheet(0);else if(k==='hatim')C.hatim();else if(k==='vakit')C.vakit();else if(k==='aylik')aylikSheet()};
 upd()}
function upd(){if(rDay!==todayISO()){render();return}const nx=next();if(!nx)return;const g=document.getElementById('ibGrid');if(!g)return;const c=cur(nx.T);
 document.getElementById('ibNx').textContent=`${DAT[nx.k]} kalan`;document.getElementById('ibCd').textContent=dur2(nx.t-new Date());
 const html=VN.map(([k,n])=>`<div class="${k===c?'on':''}"><span>${n}</span><b>${hm(nx.T[k])}</b></div>`).join('');if(g.innerHTML!==html)g.innerHTML=html}
export function nextInfo(){if(!C||!st().city)return null;const n=next();return n?{label:`${DAT[n.k]} ${dur(n.t-new Date())}`,city:st().city.n}:null}

async function citySheet(after){await load('data/sehirler.js','ZK_SEHIR');const L=window.ZK_SEHIR,esc=C.esc,nm=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[̀-ͯ]/g,'');
 C.openSheet(`${C.head('Şehir seç')}<button class="btn g" id="ciGps">Konumumu kullan</button><input type="search" id="ciQ" placeholder="Ara: İstanbul, Konya…" autocomplete="off" style="margin-top:10px"><div id="ciL" style="display:flex;flex-direction:column;gap:8px;margin-top:10px"></div><p class="mut sm" style="margin-top:12px">Vakitler il merkezine göre hesaplanır (koordinatlar: GeoNames). Bulunduğun yere göre hesaplamak için “Konumumu kullan”a dokun.</p>`,true,b=>{
  const q=b.querySelector('#ciQ'),Ld=b.querySelector('#ciL');
  const draw=()=>{const v=nm(q.value.trim());const r=(v?L.filter(x=>nm(x[0]).includes(v)||nm(x[1]).includes(v)):L.filter(x=>!x[1])).slice(0,100);
   Ld.innerHTML=r.map((x,i)=>`<div class="zk" data-ci="${L.indexOf(x)}"><div class="n">${esc(x[0])}${x[1]?` <span class="mut" style="font-weight:400">· ${esc(x[1])}</span>`:''}</div></div>`).join('')||'<p class="mut">Sonuç yok.</p>'};
  draw();q.addEventListener('input',draw);
  b.addEventListener('click',e=>{const c=e.target.closest('[data-ci]');if(c){const x=L[+c.dataset.ci];st().city={n:x[1]?`${x[0]}, ${x[1]}`:x[0],lat:x[2],lon:x[3]};C.save();C.closeSheet();render();if(after)after();return}
   if(e.target.id==='ciGps'){if(!navigator.geolocation){C.toast('Bu cihazda konum kullanılamıyor');return}e.target.textContent='Konum alınıyor…';
    navigator.geolocation.getCurrentPosition(p=>{st().city={n:'Konumum',lat:Math.round(p.coords.latitude*1e4)/1e4,lon:Math.round(p.coords.longitude*1e4)/1e4,gps:1};C.save();C.closeSheet();render();if(after)after()},
     er=>{e.target.textContent='Konumumu kullan';C.toast(er&&er.code===1?'Konum izni alınamadı; listeden şehir seçebilirsin':'Konum bulunamadı; listeden şehir seçebilirsin')},{timeout:12000,maximumAge:6e5})}})})}

// Manyetik sapma (derece; doğu +): Dünya Manyetik Modeli WMM2025 (NOAA/BGS, kamu malı; 2025-2030). Telefon pusulası manyetik kuzeyi verir, kıble açısı gerçek kuzeye göredir.
const WMM=[-29351.8,0,12,0,-1410.8,4545.4,9.7,-21.5,-2556.6,0,-11.6,0,2951.1,-3133.6,-5.2,-27.7,1649.3,-815.1,-8,-12.1,1361,0,-1.3,0,-2404.1,-56.6,-4.2,4,1243.8,237.5,0.4,-0.3,453.6,-549.5,-15.6,-4.1,895,0,-1.6,0,799.5,278.6,-2.4,-1.1,55.7,-133.9,-6,4.1,-281.1,212,5.6,1.6,12.1,-375.6,-7,-4.4,-233.2,0,0.6,0,368.9,45.4,1.4,-0.5,187.2,220.2,0,2.2,-138.7,-122.9,0.6,0.4,-142,43,2.2,1.7,20.9,106.1,0.9,1.9,64.4,0,-0.2,0,63.8,-18.4,-0.4,0.3,76.9,16.8,0.9,-1.6,-115.7,48.8,1.2,-0.4,-40.9,-59.8,-0.9,0.9,14.9,10.9,0.3,0.7,-60.7,72.7,0.9,0.9,79.5,0,-0,0,-77,-48.9,-0.1,0.6,-8.8,-14.4,-0.1,0.5,59.3,-1,0.5,-0.8,15.8,23.4,-0.1,0,2.5,-7.4,-0.8,-1,-11.1,-25.1,-0.8,0.6,14.2,-2.3,0.8,-0.2,23.2,0,-0.1,0,10.8,7.1,0.2,-0.2,-17.5,-12.6,0,0.5,2,11.4,0.5,-0.4,-21.7,-9.7,-0.1,0.4,16.9,12.7,0.3,-0.5,15,0.7,0.2,-0.6,-16.8,-5.2,-0,0.3,0.9,3.9,0.2,0.2,4.6,0,-0,0,7.8,-24.8,-0.1,-0.3,3,12.2,0.1,0.3,-0.2,8.3,0.3,-0.3,-2.5,-3.3,-0.3,0.3,-13.1,-5.2,0,0.2,2.4,7.2,0.3,-0.1,8.6,-0.6,-0.1,-0.2,-8.7,0.8,0.1,0.4,-12.9,10,-0.1,0.1,-1.3,0,0.1,0,-6.4,3.3,0,0,0.2,0,0.1,-0,2,2.4,0.1,-0.2,-1,5.3,-0,0.1,-0.6,-9.1,-0.3,-0.1,-0.9,0.4,0,0.1,1.5,-4.2,-0.1,0,0.9,-3.8,-0.1,-0.1,-2.7,0.9,-0,0.2,-3.9,-9.1,-0,-0,2.9,0,0,0,-1.5,0,-0,-0,-2.5,2.9,0,0.1,2.4,-0.6,0,-0,-0.6,0.2,0,0.1,-0.1,0.5,-0.1,-0,-0.6,-0.3,0,-0,-0.1,-1.2,-0,0.1,1.1,-1.7,-0.1,-0,-1,-2.9,-0.1,0,-0.2,-1.8,-0.1,0,2.6,-2.3,-0.1,0,-2,0,0,0,-0.2,-1.3,0,-0,0.3,0.7,-0,0,1.2,1,-0,-0.1,-1.3,-1.4,-0,0.1,0.6,-0,-0,-0,0.6,0.6,0.1,-0,0.5,-0.1,-0,-0,-0.1,0.8,0,0,-0.4,0.1,0,-0,-0.2,-1,-0.1,-0,-1.3,0.1,-0,0,-0.7,0.2,-0.1,-0.1];
export function sapma(lat,lon,tarih=new Date()){const R=Math.PI/180,a=6378.137,b=6356.7523142,e2=1-b*b/a/a,ph=Math.max(-89.9,Math.min(89.9,lat))*R,la=lon*R,dt=Math.max(0,Math.min(7,(tarih-Date.UTC(2025,0,1))/31557600000));
 const N=a/Math.sqrt(1-e2*Math.sin(ph)**2),x=N*Math.cos(ph),z=N*(1-e2)*Math.sin(ph),r=Math.hypot(x,z),pc=Math.asin(z/r),ct=Math.sin(pc),s=Math.cos(pc),P=[[1]],D=[[0]];let X=0,Y=0,Z=0,i=0;
 for(let n=1;n<=12;n++){P[n]=[];D[n]=[];const f=(6371.2/r)**(n+2);for(let m=0;m<=n;m++){
   if(m===n){const k=n===1?1:Math.sqrt((2*n-1)/(2*n));P[n][m]=k*s*P[n-1][m-1];D[n][m]=k*(s*D[n-1][m-1]+ct*P[n-1][m-1])}
   else{const d=Math.sqrt(n*n-m*m),k=Math.sqrt((n-1)**2-m*m),p2=m<=n-2?P[n-2][m]:0,d2=m<=n-2?D[n-2][m]:0;P[n][m]=((2*n-1)*ct*P[n-1][m]-k*p2)/d;D[n][m]=((2*n-1)*(ct*D[n-1][m]-s*P[n-1][m])-k*d2)/d}
   const g=WMM[i]+WMM[i+2]*dt,h=WMM[i+1]+WMM[i+3]*dt,c=Math.cos(m*la),q=Math.sin(m*la);i+=4;X+=f*(g*c+h*q)*D[n][m];Y+=f*m*(g*q-h*c)*P[n][m]/s;Z-=f*(n+1)*(g*c+h*q)*P[n][m]}}
 return Math.atan2(Y,X*Math.cos(pc-ph)-Z*Math.sin(pc-ph))/R}
function kibleSheet(){const c=st().city;if(!c){citySheet(kibleSheet);return}const q=A.Qibla(new A.Coordinates(c.lat,c.lon)),qd=Math.round(q),sp=sapma(c.lat,c.lon),qm=Math.round((q-sp+360)%360);
 const yon=d=>['kuzey','kuzeydoğu','doğu','güneydoğu','güney','güneybatı','batı','kuzeybatı'][Math.round(d/45)%8];
 C.openSheet(`${C.head('Kıble Pusulası')}<p class="mut sm" style="margin-top:0">${C.esc(c.n)} için Kâbe yönü: kuzeyden saat yönünde <b style="color:var(--gold2)">${qd}°</b> (${yon(q)}).</p>
  <div class="qibla"><div class="kib-dial" id="kbDial"><span class="kn">K</span><span class="ke">D</span><span class="ks">G</span><span class="kw">B</span><div class="kib-q" style="transform:rotate(${q}deg)"><i></i><b>🕋</b></div></div><div class="kib-me"></div></div>
  <p id="kbMsg" class="sm" style="text-align:center;margin:10px 0">Pusulayı başlatmak için düğmeye dokun.</p>
  <button class="btn" id="kbStart">Pusulayı başlat</button>
  <div class="card" style="margin-top:12px"><b>Pusula çalışmazsa</b><p class="mut sm" style="margin:6px 0 0">Telefonu yere paralel tut. Kuzeyi güneşin konumuyla bulduysan oradan saat yönünde ${qd}°, ibreli bir pusulayla bulduysan ${qm}° dön: kıble o yöndedir. Kıble, Türkiye'nin batısından güneydoğuya, ortasından ve doğusundan güneye yakındır. Metal eşyalar ve mıknatıslar pusulayı şaşırtabilir.</p></div>`,true,b=>{
  const dial=b.querySelector('#kbDial'),msg=b.querySelector('#kbMsg');let got=false;
  const on=e=>{let h=null;if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;else if(e.absolute&&e.alpha!=null)h=360-e.alpha;if(h==null)return;got=true;h=(h+sp+360)%360;
   dial.style.transform=`rotate(${-h}deg)`;const diff=((q-h+540)%360)-180;msg.innerHTML=Math.abs(diff)<5?'<b style="color:var(--ok)">Kıbleye dönüksün</b>':`Kıble ${Math.abs(Math.round(diff))}° ${diff>0?'sağında':'solunda'}`};
  b.querySelector('#kbStart').onclick=async()=>{try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted'){msg.textContent='Yön izni verilmedi. Aşağıdaki yöntemi kullanabilirsin.';return}}}catch(err){msg.textContent='Bu ekranda pusula izni istenemiyor. Aşağıdaki yöntemi kullanabilirsin.';return}
   window.addEventListener('deviceorientationabsolute',on);window.addEventListener('deviceorientation',on);msg.textContent='Telefonu yere paralel tut…';
   setTimeout(()=>{if(!got)msg.textContent='Pusula verisi alınamadı. Bu cihazda yön sensörü olmayabilir ya da tarayıcı izin vermiyor olabilir; aşağıdaki yöntemi kullan.'},3500)};
  const stop=()=>{window.removeEventListener('deviceorientationabsolute',on);window.removeEventListener('deviceorientation',on)};
  document.getElementById('sheet').addEventListener('transitionend',function f(){if(!document.getElementById('sheet').classList.contains('open')){stop();this.removeEventListener('transitionend',f)}})})}

function aylikSheet(){const c=st().city;if(!c){citySheet(aylikSheet);return}const t0=todayISO();let rows='';
 for(let i=0;i<30;i++){const iso=addDays(t0,i),T=times(dayAt(iso));rows+=`<tr class="${i===0?'on':''}"><td>${trDate(iso,{weekday:'short'})}</td>${VN.map(([k])=>`<td>${hm(T[k])}</td>`).join('')}</tr>`}
 C.openSheet(`${C.head('Aylık Vakitler')}<p class="mut sm" style="margin-top:0">${C.esc(c.n)}${uzak(c)?'. '+uzak(c):''}</p><div class="tblw"><table class="vt"><tr><th>Tarih</th>${VN.map(([,n])=>`<th>${n}</th>`).join('')}</tr>${rows}</table></div>`,true)}

function imsakiyeSheet(){const c=st().city,o=st().oruc,t0=todayISO();let rows='';const R=RAMAZAN;
 const kzO=()=>Object.values(o).filter(v=>v===2).length+(st().orucKaza||0)-(st().orucKazaTut||0),kaza=kzO();
 const dLeft=Math.round((dayAt(R.start)-dayAt(t0))/864e5);
 for(let i=0;i<R.days;i++){const iso=addDays(R.start,i),T=c?times(dayAt(iso)):null,s=o[iso]||0;
  rows+=`<tr class="${iso===t0?'on':''}${iso===R.kadir?' kd':''}"><td><b>${i+1}.</b> ${trDate(iso,{weekday:'short'})}${iso===R.kadir?'<br><small>Kadir Gecesi akşamı</small>':''}</td><td>${T?hm(T.imsak):'—'}</td><td>${T?hm(T.aksam):'—'}</td><td><button class="ost s${s}" data-od="${iso}"${iso>t0?' disabled':''}>${['Seç','Tuttum','Tutamadım'][s]}</button></td></tr>`}
 C.openSheet(`${C.head('Ramazan ve Oruç')}
  <div class="card" style="text-align:center">${dLeft>0?`<b style="font-size:26px;color:var(--gold2)">${dLeft} gün</b><p class="mut sm" style="margin:2px 0 0">Ramazan'a kaldı · İlk oruç ${trDate(R.start,{weekday:'long',year:'numeric'})}</p>`:dLeft>-R.days?`<b style="font-size:20px;color:var(--gold2)">Ramazan'ın ${1-dLeft}. günü</b>`:`<b>Ramazan ${R.y} tamamlandı</b>`}</div>
  ${c?'':'<p class="mut">İmsak ve iftar saatleri için önce İbadet ekranından şehrini seç.</p>'}
  ${dLeft>0?'<p class="mut sm" style="margin-bottom:0">Her günün orucunu o gün gelince işaretleyebilirsin.</p>':''}<div class="sec">İmsakiye ${c?'· '+C.esc(c.n):''}</div>
  <div class="tblw"><table class="vt im"><tr><th>Gün</th><th>İmsak (sahur sonu)</th><th>İftar</th><th>Oruç</th></tr>${rows}</table></div>
  ${uzak(c)?`<p class="sm" style="color:var(--gold2)">${uzak(c)}</p>`:''}
  <p class="mut sm">Tarihler Diyanet İşleri Başkanlığı 2027 dinî günler takvimine göredir: Ramazan ${trDate(R.start)}–${trDate(addDays(R.start,R.days-1))}, Kadir Gecesi ${trDate(R.kadir)} akşamı, Ramazan Bayramı ${trDate(R.bayram)}.</p>
  <div class="sec">Kaza orucu</div><div class="card"><div class="tog"><div>Kalan kaza orucu<small>“Tutamadım” işaretlenen günler + eklediklerin</small></div><b id="okK" style="font-size:22px;color:var(--gold2)">${Math.max(0,kaza)}</b></div>
   <div class="row" style="gap:8px;margin-top:10px"><input type="number" id="okN" min="1" inputmode="numeric" placeholder="Geçmişten kaç gün?"><button class="btn g" id="okE" style="flex:0 0 90px">Ekle</button></div><button class="btn" id="okT" style="margin-top:8px">1 kaza orucu tuttum</button></div>
  <p class="mut sm">Hasta, yolcu, hamile ve emziren kişiler oruç tutmayabilir; tutamadıkları günleri sonra kaza ederler. Kadınlar âdet ve lohusalık günlerinde oruç tutmaz, bu günleri sonra kaza eder. Çok yaşlı ya da iyileşme umudu olmayan hasta olduğu için oruç tutamayan ve kaza da edemeyecek olan kişi her gün için fidye verir. Ramazan orucunu meşru bir mazeret olmadan bilerek bozmak, kazayla birlikte kefareti de gerektirir.</p>`,true,b=>{
  b.addEventListener('click',e=>{const d=e.target.closest('[data-od]');if(d){if(d.disabled)return;const k=d.dataset.od;o[k]=((o[k]||0)+1)%3;if(!o[k])delete o[k];C.save();d.className='ost s'+(o[k]||0);d.textContent=['Seç','Tuttum','Tutamadım'][o[k]||0];b.querySelector('#okK').textContent=Math.max(0,kzO());return}
   if(e.target.id==='okE'){const n=parseInt(b.querySelector('#okN').value||'0');if(!(n>0)){C.toast('Bir sayı gir');return}if(n>0){st().orucKaza=(st().orucKaza||0)+n;C.save();keep(imsakiyeSheet)}return}
   if(e.target.id==='okT'){if(kzO()<=0){C.toast('Kaza orucun görünmüyor');return}st().orucKazaTut=(st().orucKazaTut||0)+1;C.save();C.toast('Allah kabul etsin');keep(imsakiyeSheet)}})})}

const KZ=[['sabah','Sabah'],['ogle','Öğle'],['ikindi','İkindi'],['aksam','Akşam'],['yatsi','Yatsı'],['vitir','Vitir']];
function kazaSheet(){const K=st().kaza,tot=KZ.reduce((a,[k])=>a+(K[k]||0),0);
 C.openSheet(`${C.head('Kaza Namazlarım')}
  <div class="card" style="text-align:center"><b style="font-size:30px;color:var(--gold2)">${C.fmt(tot)}</b><p class="mut sm" style="margin:2px 0 0">toplam kaza namazı</p></div>
  <div class="card" style="margin-top:12px;padding:4px 14px">${KZ.map(([k,n])=>`<div class="tog"><div>${n}${k==='vitir'?'<small>Vacip (Hanefi)</small>':'<small>Farzı</small>'}</div><div class="row" style="gap:8px;align-items:center"><button class="kzb" data-kz="${k}" data-d="1">＋</button><b style="min-width:44px;text-align:center;font-size:18px">${C.fmt(K[k]||0)}</b><button class="kzb on" data-kz="${k}" data-d="-1">Kıldım</button></div></div>`).join('')}</div>
  <div class="sec">Hesapla</div><div class="card"><p class="mut sm" style="margin-top:0">Kılınmamış namaz süresini yaklaşık olarak gir; her vakte (vitir dahil) eklenir. Kadınlar âdet ve lohusalık günlerini bu süreden düşer; o günlerin namazı kaza edilmez.</p>
   <div class="row" style="gap:8px"><input type="number" id="kzN" min="1" inputmode="numeric" placeholder="Sayı"><select id="kzU" style="flex:0 0 110px"><option value="1">gün</option><option value="30">ay</option><option value="354">yıl</option></select><button class="btn" id="kzAdd" style="flex:0 0 90px">Ekle</button></div></div>
  <div class="sec">Bilgi</div><div class="card mn" style="line-height:1.65">Hanefi mezhebine göre vaktinde kılınamayan farz namazlar ve vitir kaza edilir; sünnetler kaza edilmez (sabah namazının sünneti, farzıyla birlikte aynı gün öğleden önce kılınabilir). Kaza namazı üç vakitte kılınmaz (kerahat vakitleri): güneş doğduktan sonraki 40-50 dakika, öğle vaktinden önceki yaklaşık 10 dakika ve güneş batmadan önceki 40-50 dakika. Çok sayıda kaza namazı olan kişi, “Kazaya kalan ilk sabah namazının farzını kılmaya” gibi niyet eder.</div>`,true,b=>{
  b.addEventListener('click',e=>{const t=e.target,z=t.closest('[data-kz]');if(z){const k=z.dataset.kz,d=+z.dataset.d;if(d<0&&!(K[k]>0)){C.toast(`${KZ.find(x=>x[0]===k)[1]} için kaza namazın görünmüyor`);return}st().kzV=1;K[k]=Math.max(0,(K[k]||0)+d);if(d<0)C.toast('Allah kabul etsin');C.save();keep(kazaSheet);return}
   if(t.id==='kzAdd'){const n=parseInt(b.querySelector('#kzN').value),u=+b.querySelector('#kzU').value;if(!(n>0)){C.toast('Bir sayı gir');return}const add=n*u;C.ask(`Her vakte ${C.fmt(add)} kaza eklensin mi?`,()=>{st().kzV=1;KZ.forEach(([k])=>K[k]=(K[k]||0)+add);C.save();kazaSheet()})}})})}

// Namaz sonrası tesbihat (Türkiye'de yaygın düzen; dayanakları belirtilmiştir)
function TB(){const ak=(C.READS.find(r=>r.id==='ayetelkursi')||{});return[
 {n:'İstiğfar',ar:'أَسْتَغْفِرُ اللّٰهَ',ok:'Estağfirullâh',mn:'Allah’tan bağışlanma dilerim.',c:3,src:'Peygamberimiz namazı bitirince üç kez istiğfar ederdi (Müslim).'},
 {n:'Selam duası',ar:'اَللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',ok:"Allâhümme ente's-selâmü ve minke's-selâm, tebârakte yâ ze'l-celâli ve'l-ikrâm.",mn:'Allah’ım! Sen selamsın, selamet sendendir. Ey celal ve ikram sahibi! Sen ne yücesin.',c:1,src:'Müslim'},
 {n:'Âyete’l-Kürsî',ar:ak.ar||'',ok:ak.ok||'',mn:ak.mean||'',c:1,src:'Bakara 255. Her farz namazdan sonra okunmasının fazileti bildirilmiştir (Nesâî, es-Sünenü’l-kübrâ).',q:1},
 {n:'Sübhânallâh',ar:'سُبْحَانَ اللّٰهِ',ok:'Sübhânallâh',mn:'Allah’ı her türlü eksiklikten tenzih ederim.',c:33,src:'Müslim'},
 {n:'Elhamdülillâh',ar:'اَلْحَمْدُ لِلّٰهِ',ok:'Elhamdülillâh',mn:'Hamd Allah’a mahsustur.',c:33,src:'Müslim'},
 {n:'Allâhu ekber',ar:'اَللّٰهُ أَكْبَرُ',ok:'Allâhu ekber',mn:'Allah en büyüktür.',c:33,src:'Müslim'},
 {n:'Tevhid',ar:'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيرٌ',ok:"Lâ ilâhe illallâhu vahdehû lâ şerîke leh, lehü'l-mülkü ve lehü'l-hamdü ve hüve alâ külli şey'in kadîr.",mn:'Allah’tan başka ilah yoktur; O tektir, ortağı yoktur. Mülk O’nundur, hamd O’na mahsustur. O her şeye kadirdir.',c:1,src:'33’er tesbihten sonra bununla yüze tamamlayanın günahlarının, deniz köpüğü kadar olsa bile bağışlanacağı bildirilmiştir (Müslim).'},
 {n:'Dua',ar:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',ok:"Rabbenâ âtinâ fi'd-dünyâ haseneten ve fi'l-âhireti haseneten ve kınâ azâbe'n-nâr.",mn:'Rabbimiz! Bize dünyada da iyilik ver, âhirette de iyilik ver ve bizi ateş azabından koru. (Bakara 201)',c:1,src:'Eller kaldırılarak dilediğin dua yapılır; bu dua Kur’an’dan bir örnektir.'}]}
let tbC=0;
function tesbihatSheet(i){const T=TB(),s=T[i],last=i===T.length-1;if(i===0)tbC=0;
 C.openSheet(`${C.head('Namaz Sonrası Tesbihat')}
  <div class="tbsteps">${T.map((x,j)=>`<i class="${j<i?'d':j===i?'on':''}"></i>`).join('')}</div>
  <p class="mut sm" style="margin:6px 0 0">Adım ${i+1} / ${T.length} · ${C.esc(s.n)}</p>
  <div class="card" dir="rtl" style="font-family:'Amiri Quran Y','Amiri Quran',serif;font-size:${s.ar.length>120?22:30}px;line-height:1.9;text-align:center;margin-top:8px">${s.ar}</div>
  <p style="font-style:italic;color:var(--gold2);margin:10px 0 4px;line-height:1.55">${C.esc(s.ok)}</p><p class="mn" style="margin:0;line-height:1.6">${C.esc(s.mn)}</p>
  ${s.c>1?`<button class="tbtap" id="tbTap"><b id="tbN">0</b><small>/ ${s.c} · dokun</small></button>`:`<button class="btn" id="tbNext" style="margin-top:14px">${last?'Tamamla':'Okudum, sonraki'}</button>`}
  <p class="mut sm" style="margin-top:10px">${C.esc(s.src)}</p>
  <div class="row" style="gap:8px;margin-top:6px">${i>0?'<button class="btn g" id="tbPrev">‹ Önceki adım</button>':''}${s.c>1?'<button class="btn g" id="tbSkip">Sonraki adım ›</button>':''}</div>
  <p class="mut sm">Camide müezzinin okuduğu geçiş cümleleri (ör. “Sübhâne rabbiye’l-aliyyi’l-a’le’l-vehhâb”) ülkemizdeki geleneksel uygulamadır.</p>`,true,b=>{
  let n=0;const go=j=>{if(j>=T.length){const t=new Date(),d=`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`;st().tb[d]=(st().tb[d]||0)+1;C.save();C.closeSheet();C.toast('Tesbihat tamamlandı. Allah kabul etsin');return}tesbihatSheet(j)};
  const tap=b.querySelector('#tbTap');if(tap)tap.addEventListener('pointerdown',e=>{e.preventDefault();if(n>=s.c)return;n++;b.querySelector('#tbN').textContent=n;C.tap&&C.tap();tap.classList.remove('pop');void tap.offsetWidth;tap.classList.add('pop');if(n>=s.c){C.buzz&&C.buzz([20,40,20]);tap.classList.add('ok');tap.querySelector('small').textContent=`/ ${s.c} · tamamlandı`;const sk=b.querySelector('#tbSkip');if(sk)sk.classList.remove('g')}});
  b.addEventListener('click',e=>{const id=e.target.id;if(id==='tbNext'||id==='tbSkip')go(i+1);if(id==='tbPrev')tesbihatSheet(i-1)})})}
export {citySheet};

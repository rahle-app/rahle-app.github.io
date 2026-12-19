import {ZM,drawZM,ZRESET} from './tasarim2.js';
export {ZRESET};
// Tesbih (10) ve sayaç (10) tasarımlarının çizimi — Canvas 2D
export const TES={
 kehribar:{n:'Kehribar',d:'Bal rengi, sıcak ışıltı',lay:'ellipse',b:'#e39a35',l:'#ffe6a6',d2:'#7a3d08',th:'#c9a24a',ac:'#d9b45c',ps:'#d9b45c'},
 oltu:{n:'Oltu',d:'Siyah taş, gümüş imame',lay:'ellipse',b:'#26262a',l:'#9a9aa3',d2:'#020203',th:'#9aa0a8',ac:'#d5d9de',ps:'#cfd3d8'},
 sedef:{n:'Sedef',d:'İnci parıltılı, yumuşak',lay:'ellipse',b:'#ece5da',l:'#ffffff',d2:'#a99f92',th:'#d7c08a',ac:'#e8d9b0',ps:'#f3eadb',fx:'pearl'},
 kuka:{n:'Kuka',d:'Ahşap damarlı, doğal',lay:'ellipse',b:'#7a4628',l:'#c48c5c',d2:'#341808',th:'#8a6a3a',ac:'#b07a3a',ps:'#6b3e1e',fx:'grain'},
 firuze:{n:'Firuze',d:'Altın ara halkalı',lay:'circle',b:'#38b2a4',l:'#c6f5ee',d2:'#0b5a51',th:'#d2b061',ac:'#e7c27a',ps:'#e7c27a',fx:'spacer'},
 akik:{n:'Akik',d:'Koyu kırmızı, içi ışıklı',lay:'ellipse',b:'#b8321f',l:'#ffb39a',d2:'#4a0a04',th:'#c9a24a',ac:'#e7c27a',ps:'#a81e14',fx:'glass'},
 kristal:{n:'Kristal',d:'Şeffaf cam taneler',lay:'ellipse',b:'rgba(190,225,255,.22)',l:'#ffffff',d2:'rgba(110,150,200,.35)',th:'#cfd8e0',ac:'#e6eef5',ps:'#eef3f8',fx:'crystal'},
 gumus:{n:'Gümüş',d:'Parlak, soğuk ışıltı',lay:'hang',b:'#9aa0a8',l:'#f4f6f8',d2:'#3d4248',th:'#b9bec5',ac:'#e6e9ec',ps:'#c9ced4'},
 zeytin:{n:'Zeytin 99’luk',d:'99 tane, küçük taneler',lay:'loop99',b:'#a8944e',l:'#f0e3b0',d2:'#4a3c16',th:'#a08a50',ac:'#c9a24a',ps:'#8a7a3a',fx:'grain'},
 nur:{n:'Nur',d:'Işıktan taneler',lay:'ellipse',b:'#ffd77a',l:'#fffbe8',d2:'#b8801c',th:'#ffe7a8',ac:'#fff1c4',ps:'#ffe08a',fx:'glow'},
};
const cache={};
function itemsFor(n){if(cache[n])return cache[n];const it=[{k:'im',u:2.6}];const st=n===99?33:11;
 for(let i=0;i<n;i++){it.push({k:'b',u:1,b:i});if((i+1)%st===0&&i<n-1)it.push({k:'d',u:.55})}
 let a=0;for(const x of it){x.s=a+x.u/2;a+=x.u}return cache[n]={it,U:a,st}}
export function tesBeads(style){return (TES[style]||TES.kehribar).lay==='loop99'?99:33}
export function tesOff(style,c){const n=tesBeads(style),{it,U}=itemsFor(n),lap=Math.floor(c/n),r=c%n,b=it.find(x=>x.k==='b'&&x.b===r);return lap*U+(b.s-it[0].s)}
function bead(g,x,y,r,m,hi){
 if(m.fx==='glow'){g.save();g.shadowColor='rgba(255,215,120,.9)';g.shadowBlur=r*1.6}
 const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,m.l);gr.addColorStop(.45,m.b);gr.addColorStop(1,m.d2);
 g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=gr;g.fill();if(m.fx==='glow')g.restore();
 if(m.fx==='pearl'){const p=g.createLinearGradient(x-r,y-r,x+r,y+r);p.addColorStop(0,'rgba(255,190,220,.28)');p.addColorStop(.5,'rgba(190,230,255,.22)');p.addColorStop(1,'rgba(255,240,200,.2)');g.fillStyle=p;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 if(m.fx==='grain'){g.strokeStyle='rgba(30,12,2,.35)';g.lineWidth=Math.max(.6,r*.08);for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(x,y+i*r*.32,r*.92,r*.18,0,0,Math.PI);g.stroke()}}
 if(m.fx==='glass'){const q=g.createRadialGradient(x+r*.2,y+r*.35,0,x+r*.2,y+r*.35,r*.7);q.addColorStop(0,'rgba(255,170,120,.55)');q.addColorStop(1,'rgba(255,170,120,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 if(m.fx==='crystal'){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.beginPath();g.arc(x,y,r*.96,0,7);g.stroke();g.fillStyle='rgba(255,200,240,.5)';g.beginPath();g.arc(x+r*.35,y+r*.3,r*.12,0,7);g.fill()}
 g.beginPath();g.ellipse(x-r*.32,y-r*.38,r*.28,r*.16,-.6,0,7);g.fillStyle='rgba(255,255,255,.55)';g.fill()}
// Elde tutulan tesbih: kullanıcının bakış açısından, baş parmakla tane çekme görünümü
function bez(p0,p1,p2,p3,t){const u=1-t;return[u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]}
function arcTable(P,n=120){const pts=[],L=[0];for(let i=0;i<=n;i++)pts.push(bez(P[0],P[1],P[2],P[3],i/n));for(let i=1;i<=n;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,L,len:L[n]}}
function atLen(tb,l){const L=tb.L,n=L.length-1;if(l<=0)return{p:tb.pts[0],a:Math.atan2(tb.pts[1][1]-tb.pts[0][1],tb.pts[1][0]-tb.pts[0][0])};
 let i=1;while(i<n&&L[i]<l)i++;const f=(l-L[i-1])/Math.max(1e-6,L[i]-L[i-1]),a=tb.pts[i-1],b=tb.pts[i];return{p:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],a:Math.atan2(b[1]-a[1],b[0]-a[0]),out:l>tb.len}}
function skin(g,x1,y1,x2,y2,w,c1,c2){const a=Math.atan2(y2-y1,x2-x1),l=Math.hypot(x2-x1,y2-y1);g.save();g.translate(x1,y1);g.rotate(a);
 const gr=g.createLinearGradient(0,-w/2,0,w/2);gr.addColorStop(0,c1);gr.addColorStop(.55,c2);gr.addColorStop(1,'#8a5a3c');g.fillStyle=gr;
 g.beginPath();g.moveTo(0,-w/2);g.lineTo(l-w/2,-w/2);g.arc(l-w/2,0,w/2,-Math.PI/2,Math.PI/2);g.lineTo(0,w/2);g.closePath();g.fill();g.restore()}
export function drawTes(g,W,H,top,bot,style,off,count,t,spark){
 const m=TES[style]||TES.kehribar,n=tesBeads(style),{it,U}=itemsFor(n);g.clearRect(0,0,W,H);
 const h=bot-top;if(h<80)return;g.save();g.beginPath();g.rect(0,top-4,W,h+8);g.clip();
 const sc=Math.min(W/390,h/430),r0=(n===99?13:19)*Math.max(.62,sc)*(1+.0);
 const T=[W*.54,top+h*.62];
 // gelen (çekilmemiş) kol: yukarıdan, uzaktan gelir; giden (çekilmiş) kol: başparmaktan aşağı sarkar
 const inP=[T,[T[0]-W*.02,T[1]-h*.28],[W*.30,top+h*.22],[W*.42,top+h*.0]];
 const outP=[T,[T[0]-W*.10,T[1]+h*.10],[W*.20,bot-h*.02],[W*.14,bot+h*.25]];
 const tin=arcTable(inP),tout=arcTable(outP);
 const rIn=l=>r0*(1-.42*Math.min(1,l/tin.len)),rOut=l=>r0*(1+.12*Math.min(1,l/tout.len));
 // birim -> uzunluk tabloları (perspektif aralıklı)
 const mk=(tb,rf,max)=>{const a=[0];let l=0;for(let k=1;k<=max*20;k++){l+=2*rf(l)*.96/20;a.push(l)}return a};
 const Uin=mk(tin,rIn,40),Uout=mk(tout,rOut,14);
 const uLen=(arr,u)=>{const k=u*20,i=Math.floor(k),f=k-i;if(i>=arr.length-1)return arr[arr.length-1]+(k-arr.length+1)*(arr[arr.length-1]-arr[arr.length-2]);return arr[i]+(arr[i+1]-arr[i])*f};
 // ip
 g.lineWidth=Math.max(1,r0*.08);g.strokeStyle=m.th;g.globalAlpha=.7;for(const tb of [tin,tout]){g.beginPath();tb.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}g.globalAlpha=1;
 // işaret parmağı (tanelerin altında)
 const S1='#e9c29c',S2='#d19c72';g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=10;skin(g,W*1.08,T[1]+r0*1.9,T[0]-r0*.9,T[1]+r0*1.05,r0*2.5,S1,S2);g.restore();
 // tanelerin konumu: u=0 başparmakta; u>0 gelen, u<0 giden
 const base=it[0].s,list=[];const cyc=Math.floor(off/U);
 for(let c=cyc-1;c<=cyc+2;c++)for(const x of it){const u=(c*U+x.s-base)-off-.0;if(u<-12||u>38)continue;
  const inS=u>=0,l=inS?uLen(Uin,u):uLen(Uout,-u),pt=inS?atLen(tin,l):atLen(tout,l);if(pt.out&&!inS&&l>tout.len+r0*2)continue;
  const r=inS?rIn(l):rOut(l);list.push({x,u,p:pt.p,a:pt.a,r,inS})}
 // uzaktan yakına çiz: önce gelen kolun uzağı, sonra giden kol, en son başparmaktaki
 list.sort((a,b)=>(b.inS-a.inS)*0||b.u-a.u);
 const far=list.filter(q=>q.u>0.5).sort((a,b)=>b.u-a.u),near=list.filter(q=>q.u<=0.5).sort((a,b)=>a.u-b.u);
 const rr=count%n;let tassel=null;
 const drawItem=q=>{const x=q.x,[px,py]=q.p,r=q.r;
  if(x.k==='b'){const counted=q.u<0||(x.b<rr&&count>0&&q.u<=0.5);bead(g,px,py,r,m,false);if(m.fx==='spacer'&&q.u>-11&&q.u<37){g.fillStyle=m.ac;g.beginPath();g.arc(px+Math.cos(q.a)*r*1.02,py+Math.sin(q.a)*r*1.02,r*.22,0,7);g.fill()}}
  else if(x.k==='d'){g.save();g.translate(px,py);g.rotate(q.a);const gr=g.createLinearGradient(0,-r*.5,0,r*.5);gr.addColorStop(0,m.d2);gr.addColorStop(.5,m.ac);gr.addColorStop(1,m.d2);g.fillStyle=gr;g.beginPath();g.ellipse(0,0,r*.34,r*.72,0,0,7);g.fill();g.restore()}
  else{const L2=r*2.3,R2=r*.8;g.save();g.translate(px,py);g.rotate(q.a);const gr=g.createLinearGradient(0,-R2,0,R2);gr.addColorStop(0,m.d2);gr.addColorStop(.45,m.l);gr.addColorStop(1,m.d2);
   g.fillStyle=gr;g.beginPath();g.ellipse(0,0,L2,R2,0,0,7);g.fill();g.fillStyle=m.ac;g.fillRect(-L2-2,-R2*.9,4,R2*1.8);g.fillRect(L2-2,-R2*.9,4,R2*1.8);g.restore();tassel={x:px,y:py,r}}};
 far.forEach(drawItem);near.forEach(drawItem);
 if(tassel){const {x:ex,y:ey,r}=tassel,L=r*4.2;g.strokeStyle=m.ps;g.lineWidth=Math.max(1,r*.07);
  for(let i=0;i<16;i++){const a=(i-8)*.05+Math.sin(t*1.3)*.04,len=L*(.82+(i%3)*.09);g.beginPath();g.moveTo(ex,ey+r*.6);g.quadraticCurveTo(ex+Math.sin(a)*len*.5,ey+r*.6+len*.5,ex+Math.sin(a)*len,ey+r*.6+len);g.stroke()}
  g.fillStyle=m.ac;g.beginPath();g.arc(ex,ey+r*.6,r*.42,0,7);g.fill()}
 // başparmak: taneyi kendine doğru çeker
 const pull=Math.min(1,spark),tx=T[0]+r0*.55-pull*r0*.35,ty=T[1]-r0*.35+pull*r0*.55;
 g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=12;skin(g,W*1.05,bot+r0*1.2,tx,ty,r0*2.05,S1,S2);g.restore();
 g.save();const na=Math.atan2(ty-(bot+r0*1.2),tx-W*1.05);g.translate(tx-Math.cos(na)*r0*.55,ty-Math.sin(na)*r0*.55);g.rotate(na);
 const ng=g.createLinearGradient(-r0*.5,-r0*.5,r0*.5,r0*.5);ng.addColorStop(0,'#f8e2d2');ng.addColorStop(1,'#e4b9a0');g.fillStyle=ng;g.beginPath();g.ellipse(0,-r0*.18,r0*.62,r0*.48,0,0,7);g.fill();
 g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-r0*.12,-r0*.3,r0*.28,r0*.12,0,0,7);g.fill();g.restore();
 // başparmak altındaki parıltı
 if(spark>.05){const pg=g.createRadialGradient(T[0],T[1],0,T[0],T[1],r0*3);pg.addColorStop(0,`rgba(247,226,173,${spark*.35})`);pg.addColorStop(1,'rgba(247,226,173,0)');g.fillStyle=pg;g.fillRect(T[0]-r0*3,T[1]-r0*3,r0*6,r0*6)}
 g.restore()}

export const SAY={
 halka:{n:'Altın Halka',d:'İnce halka ve dolan ışık'},
 zikirmatik:{n:'Klasik Zikirmatik',d:'LCD ekranlı el sayacı',own:1},
 zm_klasik:{n:'Yeşil Zikirmatik',d:'Yuvarlak gövde, yeşil ekran',own:1,zm:'klasik'},
 zm_krom:{n:'Krom Zikirmatik',d:'Parlak metal gövde',own:1,zm:'krom'},
 zm_ahsap:{n:'Ahşap Zikirmatik',d:'Ceviz kaplama, pirinç düğme',own:1,zm:'ahsap'},
 zm_gece:{n:'Gece LED',d:'Mat siyah, kırmızı rakamlar',own:1,zm:'gece'},
 zm_pastel:{n:'Pastel Mini',d:'Küçük oval, yumuşak renk',own:1,zm:'pastel'},
 mekanik:{n:'Mekanik Sayaç',d:'Dönen pirinç rakamlar',own:1},
 minimal:{n:'Sade Rakam',d:'Büyük, ince rakamlar',own:1},
 kandil:{n:'Kandil',d:'Her zikirde parlayan kandil'},
 su:{n:'Su Kabı',d:'Zikirle dolan su'},
 
 nokta:{n:'Nokta Dizisi',d:'Her zikir bir nokta yakar'},
 gul:{n:'Gül',d:'Her zikirde açan bir yaprak'},
 
};
const GOLD='#e7c27a',GOLD2='#f7e2ad';
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
function seg7(g,x,y,w,h,d,on,off){const t=w*.16;const S={a:[x+t,y,w-2*t,t],b:[x+w-t,y+t,t,h/2-1.5*t],c:[x+w-t,y+h/2+t*.5,t,h/2-1.5*t],d:[x+t,y+h-t,w-2*t,t],e:[x,y+h/2+t*.5,t,h/2-1.5*t],f:[x,y+t,t,h/2-1.5*t],g:[x+t,y+h/2-t/2,w-2*t,t]};
 for(const k in S){g.fillStyle=d!=null&&SEG[d].includes(k)?on:off;const s=S[k];rr(g,s[0],s[1],s[2],s[3],t*.4);g.fill()}}
export function drawSay(g,W,H,top,bot,style,st){
 const {count,target,frac,t,press,anim}=st;const LT=typeof document!=='undefined'&&document.body.classList.contains('light');g.clearRect(0,0,W,H);ZRESET.on=false;const h=bot-top;if(h<60)return;
 if(SAY[style]&&SAY[style].zm){g.save();g.translate(0,top);drawZM(g,W,h,SAY[style].zm,count,press,t);g.restore();ZRESET.y+=top;return}
 const cx=W/2,cy=(top+bot)/2,R=Math.min(W*.4,h*.46);const f=Math.min(1,frac);
 if(style==='halka'){const s=1-press*.04;g.lineWidth=R*.06;g.strokeStyle=LT?'rgba(31,42,36,.12)':'rgba(255,255,255,.12)';g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();
  g.strokeStyle=GOLD;g.lineCap='round';g.shadowColor='rgba(231,194,122,.6)';g.shadowBlur=10;g.beginPath();g.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+f*Math.PI*2+.0001);g.stroke();g.shadowBlur=0;
  const gr=g.createRadialGradient(cx,cy-R*.3,0,cx,cy,R*.8*s);gr.addColorStop(0,'rgba(231,194,122,.25)');gr.addColorStop(1,'rgba(255,255,255,.03)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R*.78*s,0,7);g.fill();g.strokeStyle='rgba(231,194,122,.25)';g.lineWidth=1;g.stroke();return}
 if(style==='zikirmatik'){const w=Math.min(R*1.5,W*.7),hh=Math.min(h*.96,w*1.35),x=cx-w/2,y=cy-hh/2;
  const body=g.createLinearGradient(x,y,x+w,y+hh);body.addColorStop(0,'#2f5f57');body.addColorStop(1,'#16332e');g.fillStyle=body;rr(g,x,y,w,hh,w*.38);g.fill();g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=2;g.stroke();
  const lx=x+w*.14,ly=y+hh*.14,lw=w*.72,lh=hh*.24;g.fillStyle='#1a1f17';rr(g,lx-4,ly-4,lw+8,lh+8,8);g.fill();g.fillStyle='#a9b98f';rr(g,lx,ly,lw,lh,5);g.fill();
  const s=String(count%100000).padStart(5,' '),dw=lw/5*.7,gap=lw/5*.3;for(let i=0;i<5;i++){const ch=s[i];seg7(g,lx+gap/2+i*(dw+gap),ly+lh*.15,dw,lh*.7,ch===' '?null:+ch,'#1e2618','rgba(30,38,24,.03)')}
  const br=w*.27*(1-Math.min(1,press)*.05),bx=cx,by=y+hh*.66+press*5;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(bx,by+5,br,0,7);g.fill();
  const bg=g.createRadialGradient(bx-br*.3,by-br*.4,br*.1,bx,by,br);bg.addColorStop(0,'#f5f5f2');bg.addColorStop(1,'#9fa3a0');g.fillStyle=bg;g.beginPath();g.arc(bx,by,br,0,7);g.fill();
  const rx=x+w*.8,ry=y+hh*.47,rr0=w*.055;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(rx,ry+2,rr0,0,7);g.fill();g.fillStyle='#c9cdc9';g.beginPath();g.arc(rx,ry,rr0,0,7);g.fill();ZRESET.x=rx;ZRESET.y=ry;ZRESET.r=rr0;ZRESET.on=true;g.fillStyle='rgba(255,255,255,.5)';g.font=`${Math.max(9,w*.045)}px Outfit,sans-serif`;g.textAlign='center';g.fillText('SIFIR',x+w*.8,y+hh*.47+w*.1);return}
 if(style==='mekanik'){const n=5,ww=Math.min(W*.8,h*1.3),dw=ww/n,dh=dw*1.5,x=cx-ww/2,y=cy-dh/2;
  g.fillStyle='#2a2217';rr(g,x-14,y-14,ww+28,dh+28,14);g.fill();const fr=g.createLinearGradient(x,y-14,x,y+dh+14);fr.addColorStop(0,'#e9c98a');fr.addColorStop(.5,'#a8742a');fr.addColorStop(1,'#e2bd78');g.strokeStyle=fr;g.lineWidth=5;rr(g,x-14,y-14,ww+28,dh+28,14);g.stroke();
  for(let i=0;i<n;i++){const p=Math.pow(10,n-1-i),v=anim/p,dig=Math.floor(v)%10,lower=anim%p,roll=(i===n-1)?anim-Math.floor(anim):(p-lower<1?1-(p-lower):0);
   const X=x+i*dw+3,cw=dw-6;const wg=g.createLinearGradient(0,y,0,y+dh);wg.addColorStop(0,'#111');wg.addColorStop(.5,'#2b2b2b');wg.addColorStop(1,'#111');g.fillStyle=wg;g.fillRect(X,y,cw,dh);
   g.save();g.beginPath();g.rect(X,y,cw,dh);g.clip();g.fillStyle='#f1e6cc';g.font=`600 ${dh*.62}px Outfit,sans-serif`;g.textAlign='center';g.textBaseline='middle';
   g.fillText(String(dig),X+cw/2,y+dh/2-roll*dh);g.fillText(String((dig+1)%10),X+cw/2,y+dh/2+dh-roll*dh);g.restore();
   const sh=g.createLinearGradient(0,y,0,y+dh);sh.addColorStop(0,'rgba(0,0,0,.7)');sh.addColorStop(.25,'rgba(0,0,0,0)');sh.addColorStop(.75,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=sh;g.fillRect(X,y,cw,dh)}
  g.fillStyle='rgba(231,194,122,.8)';g.fillRect(x,y+dh+22,ww*f,3);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+ww*f,y+dh+22,ww*(1-f),3);return}
 if(style==='minimal'){const fs=Math.min(h*.5,W*.38);g.fillStyle=LT?'#7a5510':GOLD2;g.font=`300 ${fs*(1-press*.03)}px Outfit,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(count),cx,cy-fs*.08);
  g.fillStyle=LT?'rgba(31,42,36,.6)':'rgba(243,239,230,.55)';g.font=`400 ${fs*.16}px Outfit,sans-serif`;g.fillText(isFinite(target)?'/ '+target:'serbest',cx,cy+fs*.5);
  const lw=Math.min(W*.6,320);g.fillStyle=LT?'rgba(31,42,36,.15)':'rgba(255,255,255,.12)';g.fillRect(cx-lw/2,cy+fs*.68,lw,2);g.fillStyle=GOLD;g.fillRect(cx-lw/2,cy+fs*.68,lw*f,2);return}
 if(style==='kandil'){const s=R*.9,y0=cy-s*.15;g.strokeStyle='rgba(231,194,122,.6)';g.lineWidth=1.5;g.beginPath();g.moveTo(cx,top);g.lineTo(cx,y0-s*.75);g.moveTo(cx-s*.5,y0-s*.35);g.lineTo(cx,y0-s*.75);g.lineTo(cx+s*.5,y0-s*.35);g.stroke();
  const lit=.25+.75*f+press*.15,fl=1+Math.sin(t*9)*.04+Math.sin(t*13)*.03;const glow=g.createRadialGradient(cx,y0+s*.1,0,cx,y0+s*.1,s*1.6*lit);glow.addColorStop(0,`rgba(255,200,110,${.5*lit})`);glow.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=glow;g.fillRect(cx-s*2,y0-s*1.6,s*4,s*3.4);
  g.beginPath();g.moveTo(cx-s*.5,y0-s*.35);g.bezierCurveTo(cx-s*.75,y0+s*.2,cx-s*.45,y0+s*.65,cx,y0+s*.72);g.bezierCurveTo(cx+s*.45,y0+s*.65,cx+s*.75,y0+s*.2,cx+s*.5,y0-s*.35);g.closePath();
  const gl=g.createLinearGradient(0,y0-s*.4,0,y0+s*.7);gl.addColorStop(0,`rgba(255,226,160,${.12+.3*lit})`);gl.addColorStop(1,`rgba(214,120,40,${.2+.45*lit})`);g.fillStyle=gl;g.fill();g.strokeStyle=GOLD;g.lineWidth=2;g.stroke();
  g.fillStyle='#c9a24a';g.fillRect(cx-s*.55,y0-s*.42,s*1.1,s*.09);g.beginPath();g.arc(cx,y0+s*.78,s*.1,0,7);g.fill();
  const fh=s*(.18+.32*lit)*fl;const fg=g.createRadialGradient(cx,y0+s*.25-fh*.3,0,cx,y0+s*.25-fh*.3,fh);fg.addColorStop(0,'#fffbe6');fg.addColorStop(.4,'#ffd36b');fg.addColorStop(1,'rgba(255,140,40,0)');
  g.fillStyle=fg;g.beginPath();g.ellipse(cx,y0+s*.25-fh*.3,fh*.38,fh,0,0,7);g.fill();return}
 if(style==='su'){g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();g.fillStyle='rgba(255,255,255,.04)';g.fillRect(cx-R,cy-R,R*2,R*2);
  const lv=cy+R-2*R*f;g.beginPath();g.moveTo(cx-R,cy+R);for(let x=-R;x<=R;x+=4){g.lineTo(cx+x,lv+Math.sin(x*.04+t*2.2)*R*.04+Math.sin(x*.09-t*3)*R*.015*(1+press*3))}g.lineTo(cx+R,cy+R);g.closePath();
  const wg=g.createLinearGradient(0,lv,0,cy+R);wg.addColorStop(0,'rgba(120,210,220,.85)');wg.addColorStop(1,'rgba(20,90,120,.95)');g.fillStyle=wg;g.fill();
  for(let i=0;i<6;i++){const bx=cx+Math.sin(i*2.3)*R*.6,by=cy+R-((t*30+i*40)%(Math.max(10,cy+R-lv)));if(by>lv+4){g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(bx,by,2+i%3,0,7);g.fill()}}
  g.restore();g.strokeStyle='rgba(231,194,122,.55)';g.lineWidth=2.5;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=R*.05;g.beginPath();g.arc(cx,cy,R*.88,Math.PI*1.1,Math.PI*1.35);g.stroke();return}
 if(style==='hilal'){for(let i=0;i<22;i++){const a=i*2.4,d=R*(1.05+(i%5)*.12),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.8;const on=i/22<f;g.fillStyle=on?`rgba(255,236,180,${.6+.4*Math.sin(t*2+i)})`:'rgba(255,255,255,.15)';g.beginPath();g.arc(x,y,on?2.2:1.4,0,7);g.fill()}
  g.save();g.beginPath();g.arc(cx,cy,R*.8,0,7);g.arc(cx+R*.34,cy-R*.12,R*.66,0,7,true);g.clip('evenodd');
  g.fillStyle='rgba(255,255,255,.07)';g.fillRect(cx-R,cy-R,2*R,2*R);const ly=cy+R*.8-1.6*R*f;const mg=g.createLinearGradient(0,ly,0,cy+R*.8);mg.addColorStop(0,'#fff3c8');mg.addColorStop(1,'#d9a441');g.fillStyle=mg;g.fillRect(cx-R,ly,2*R,2*R);g.restore();
  g.save();g.shadowColor='rgba(247,226,173,.6)';g.shadowBlur=14*f+4*press;g.strokeStyle=GOLD;g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,R*.8,0,7);g.stroke();g.restore();return}
 if(style==='nokta'){const n=isFinite(target)&&target<=99?target:33,on=count>=target&&isFinite(target)?n:(count>0&&count%n===0?n:count%n),cols=Math.min(n,Math.ceil(Math.sqrt(n*1.1))),rows=Math.ceil(n/cols),cell=Math.min(W*.82/cols,h*.9/rows),r=cell*.3,x0=cx-cols*cell/2+cell/2,y0=cy-rows*cell/2+cell/2;
  for(let i=0;i<n;i++){const x=x0+(i%cols)*cell,y=y0+Math.floor(i/cols)*cell,lit=i<on,last=i===on-1;
   if(lit){g.save();g.shadowColor='rgba(247,226,173,.8)';g.shadowBlur=last?16:6;g.fillStyle=last?'#fff3c8':GOLD;g.beginPath();g.arc(x,y,r*(last?1+press*.25:1),0,7);g.fill();g.restore()}
   else{g.strokeStyle='rgba(231,194,122,.3)';g.lineWidth=1;g.beginPath();g.arc(x,y,r*.75,0,7);g.stroke()}}return}
 if(style==='gul'){const n=33,on=isFinite(target)&&count>=target?n:(count>0&&count%n===0?n:count%n);g.save();g.translate(cx,cy);
  const ord=[...Array(n).keys()].sort((a,b)=>(b%3)-(a%3));for(const i of ord){const ring=2-i%3,k=Math.floor(i/3),ang=((k*4)%11)/11*Math.PI*2+ring*.29+t*.02,len=R*(.95-ring*.26),wd=R*(.32-ring*.06),lit=i<on;
   g.save();g.rotate(ang);g.beginPath();g.ellipse(0,-len*.55,wd,len*.5,0,0,7);
   if(lit){const pg=g.createLinearGradient(0,-len,0,0);pg.addColorStop(0,ring===0?'#ff9fb0':ring===1?'#f36f8c':'#d94a6e');pg.addColorStop(1,'#7a1d3a');g.fillStyle=pg;g.fill();g.strokeStyle='rgba(255,220,230,.35)';g.lineWidth=1;g.stroke()}
   else{g.strokeStyle='rgba(255,180,200,.16)';g.lineWidth=1;g.stroke()}g.restore()}
  const cg=g.createRadialGradient(0,0,0,0,0,R*.16);cg.addColorStop(0,'#fff3c8');cg.addColorStop(1,'#c9962e');g.fillStyle=cg;g.beginPath();g.arc(0,0,R*.14*(1+press*.15),0,7);g.fill();g.restore();return}
 if(style==='mihrap'){const w=Math.min(R*1.35,W*.6),hh=Math.min(h*.94,w*1.6),x=cx-w/2,yb=cy+hh/2,yt=cy-hh/2,sp=yt+hh*.42;
  const path=()=>{g.beginPath();g.moveTo(x,yb);g.lineTo(x,sp);g.quadraticCurveTo(x,yt+hh*.08,cx,yt);g.quadraticCurveTo(x+w,yt+hh*.08,x+w,sp);g.lineTo(x+w,yb);g.closePath()};
  path();g.fillStyle='rgba(255,255,255,.04)';g.fill();g.save();path();g.clip();const ly=yb-hh*f;const lg=g.createLinearGradient(0,ly,0,yb);lg.addColorStop(0,'rgba(255,236,180,.9)');lg.addColorStop(1,'rgba(201,150,46,.55)');g.fillStyle=lg;g.fillRect(x,ly,w,hh);
  g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;for(let i=1;i<5;i++){g.beginPath();g.moveTo(x+w*i/5,yt);g.lineTo(x+w*i/5,yb);g.stroke()}g.restore();
  path();g.strokeStyle=GOLD;g.lineWidth=3;g.stroke();g.lineWidth=1;g.strokeStyle='rgba(231,194,122,.45)';g.save();g.translate(cx,cy);g.scale(.84,.9);g.translate(-cx,-cy);path();g.stroke();g.restore();
  const lx=cx,lyy=yt+hh*.3;g.strokeStyle='rgba(231,194,122,.6)';g.beginPath();g.moveTo(lx,yt+hh*.05);g.lineTo(lx,lyy-8);g.stroke();const lgw=g.createRadialGradient(lx,lyy,0,lx,lyy,w*.35);lgw.addColorStop(0,`rgba(255,220,140,${.35+.4*f+press*.2})`);lgw.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=lgw;g.fillRect(lx-w*.4,lyy-w*.4,w*.8,w*.8);
  g.fillStyle='#ffd36b';g.beginPath();g.ellipse(lx,lyy,6,9,0,0,7);g.fill();return}
}

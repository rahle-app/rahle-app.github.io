// v5 tasarım adayları: (1) elde asılı tesbih, (2) yeni yolculuklar, (3) zikirmatik cihazları
const TAU=Math.PI*2;
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function lin(g,x1,y1,x2,y2,stops){const l=g.createLinearGradient(x1,y1,x2,y2);stops.forEach(([o,c])=>l.addColorStop(o,c));return l}
function rad(g,x,y,r0,r1,stops,x2,y2){const l=g.createRadialGradient(x,y,r0,x2??x,y2??y,r1);stops.forEach(([o,c])=>l.addColorStop(o,c));return l}

/* ============ 1) ELDE ASILI TESBİH ============ */
export const TESH={
 akik:{n:'Kırmızı Akik',d:'Fotoğraftaki gibi: koyu kırmızı, sağ el',b:'#9e3b22',l:'#e9a184',d2:'#3d0f06',th:'#7a2a18',ps:['#b8323a','#e0b25a'],r:1,tilt:-.06,w:.22,len:.72,hand:'R',im:'#8a2e1c'},
 kehribar:{n:'Kehribar Yakın Plan',d:'İri bal rengi taneler',b:'#e09a32',l:'#ffe2a0',d2:'#7a3d08',th:'#a06a20',ps:['#c99a3a','#f2d27a'],r:1.35,tilt:.04,w:.26,len:.62,hand:'R',im:'#b87420'},
 oltu:{n:'Oltu',d:'Siyah, uzun ve ince dizim',b:'#232326',l:'#8d8d96',d2:'#020203',th:'#555',ps:['#222','#c9a24a'],r:.85,tilt:-.02,w:.16,len:.8,hand:'R',im:'#2a2a2e',silver:1},
 sedef:{n:'Sedef',d:'İnci gibi, sol elde',b:'#ece5da',l:'#ffffff',d2:'#a99f92',th:'#c9b991',ps:['#f1e6d0','#d9c08a'],r:.8,tilt:.08,w:.2,len:.7,hand:'L',im:'#e8dccb',fx:'pearl'},
 kuka:{n:'Kuka',d:'Ahşap, geniş ve eğik',b:'#7a4628',l:'#c48c5c',d2:'#341808',th:'#5a3a1a',ps:['#6b3e1e','#a8742a'],r:1.05,tilt:.14,w:.3,len:.66,hand:'R',im:'#6a3a1c',fx:'grain'},
 firuze:{n:'Firuze',d:'Gümüş ara halkalı',b:'#38b2a4',l:'#c6f5ee',d2:'#0b5a51',th:'#9aa',ps:['#2a9a8e','#d2d8dc'],r:.95,tilt:-.1,w:.22,len:.7,hand:'R',im:'#cfd6da',spacer:'#d9dee2'},
 kristal:{n:'Kristal',d:'Şeffaf, ışık kıran taneler',b:'rgba(190,225,255,.25)',l:'#ffffff',d2:'rgba(110,150,200,.4)',th:'#cfd8e0',ps:['#eef3f8','#b9c6d4'],r:1,tilt:.02,w:.22,len:.7,hand:'R',im:'rgba(220,235,250,.7)',fx:'crystal'},
 gumus:{n:'Gümüş',d:'Hematit gümüşü, ince taneler',b:'#8e949c',l:'#f4f6f8',d2:'#2f343a',th:'#777',ps:['#9aa0a8','#e6e9ec'],r:.9,tilt:.05,w:.2,len:.74,hand:'R',im:'#c9ced4'},
 nur:{n:'Nur',d:'Işıktan taneler',b:'#ffd77a',l:'#fffbe8',d2:'#b8801c',th:'#ffe7a8',ps:['#ffe08a','#fff6d6'],r:1,tilt:0,w:.22,len:.7,hand:'R',im:'#ffe7a0',fx:'glow'},
 yesim:{n:'Yeşim',d:'Yeşil taş, yandan bakış',b:'#4f8a5c',l:'#bfe8c4',d2:'#163a20',th:'#3a5a3a',ps:['#2f6a3e','#d9c07a'],r:1.1,tilt:-.2,w:.24,len:.66,hand:'R',im:'#3a7048'},
};
function bead(g,x,y,r,m){
 if(m.fx==='glow'){g.save();g.shadowColor='rgba(255,215,120,.9)';g.shadowBlur=r*1.6}
 g.fillStyle=rad(g,x-r*.35,y-r*.4,r*.1,r,[[0,m.l],[.45,m.b],[1,m.d2]],x,y);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();if(m.fx==='glow')g.restore();
 if(m.fx==='pearl'){g.fillStyle=lin(g,x-r,y-r,x+r,y+r,[[0,'rgba(255,190,220,.28)'],[.5,'rgba(190,230,255,.22)'],[1,'rgba(255,240,200,.2)']]);g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 if(m.fx==='grain'){g.strokeStyle='rgba(30,12,2,.3)';g.lineWidth=Math.max(.6,r*.08);for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(x,y+i*r*.32,r*.92,r*.18,0,0,Math.PI);g.stroke()}}
 if(m.fx==='crystal'){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;g.beginPath();g.arc(x,y,r*.96,0,TAU);g.stroke()}
 g.beginPath();g.ellipse(x-r*.3,y-r*.36,r*.26,r*.15,-.6,0,TAU);g.fillStyle='rgba(255,255,255,.5)';g.fill()}
// el: tesbih işaret parmağının üstünden sarkar, baş parmak taneyi tutar (yan görünüm)
function finger(g,pts,w){g.lineCap='round';g.lineJoin='round';const path=()=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1])};
 path();g.strokeStyle='#8a5536';g.lineWidth=w+3;g.stroke();path();g.strokeStyle='#d6a078';g.lineWidth=w;g.stroke();
 g.beginPath();g.moveTo(pts[0][0],pts[0][1]-w*.28);for(let i=1;i<pts.length-1;i++)g.lineTo(pts[i][0],pts[i][1]-w*.28);g.strokeStyle='rgba(255,226,196,.55)';g.lineWidth=w*.22;g.stroke()}
function hand(g,x,y,s,side){g.save();g.translate(x,y);if(side==='L')g.scale(-1,1);g.scale(s,s);
 g.fillStyle='#1b1c20';g.beginPath();g.moveTo(58,-118);g.lineTo(190,-175);g.lineTo(220,-70);g.lineTo(84,-30);g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.06)';g.beginPath();g.moveTo(62,-112);g.lineTo(186,-166);g.lineTo(190,-150);g.lineTo(70,-100);g.closePath();g.fill();
 g.fillStyle=lin(g,0,-90,90,0,[[0,'#e3b28a'],[1,'#b97c56']]);g.strokeStyle='#8a5536';g.lineWidth=2;g.beginPath();g.ellipse(48,-52,50,36,-.55,0,TAU);g.fill();g.stroke();
 finger(g,[[54,8],[36,22],[30,36],[42,40]],12);
 finger(g,[[46,-2],[22,14],[13,31],[26,37]],14);
 finger(g,[[36,-12],[8,4],[-3,23],[11,31]],15);
 finger(g,[[26,-26],[-6,-6],[-20,13],[-8,26]],15);
 finger(g,[[34,-52],[6,-36],[-10,-20]],17);
 g.save();g.translate(-10,-20);g.rotate(-2.4);g.fillStyle='#f2d6c4';g.strokeStyle='#b58466';g.lineWidth=1;g.beginPath();g.ellipse(-3,-3,6,4.5,0,0,TAU);g.fill();g.stroke();g.restore();
 g.restore()}
export function tesHPath(m,W,H){const n=m.cnt||33,sc=Math.min(W/360,H/620),hx=W*(m.hand==='L'?.38:.62),hy=H*.15,top=[W*.5,hy+30*sc],L=H*m.len,w=W*m.w;
 const ang=m.tilt,cs=Math.cos(ang),sn=Math.sin(ang),P=(x,y)=>[top[0]+x*cs-y*sn,top[1]+x*sn+y*cs];
 // kapalı yol: sol kol aşağı, alt kıvrım, sağ kol yukarı
 const pts=[];const N=220;for(let i=0;i<=N;i++){const u=i/N;let x,y;
  if(u<.42){const v=u/.42;x=-w*.15-w*.35*Math.sin(v*Math.PI/2);y=L*.86*v}
  else if(u<.58){const v=(u-.42)/.16,a=Math.PI*(1-v);x=w*.5*Math.cos(a)*.98;y=L*.86+w*.42*Math.sin(a)}
  else{const v=(u-.58)/.42;x=w*.15+w*.35*Math.sin((1-v)*Math.PI/2);y=L*.86*(1-v)}
  pts.push(P(x,y))}
 const tb=[0];for(let i=1;i<pts.length;i++)tb.push(tb[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 return{pts,tb,len:tb[tb.length-1],hx,hy,sc,n,P,L,w}}
function at(p,l){const t=p.tb;l=((l%p.len)+p.len)%p.len;let i=1;while(i<t.length-1&&t[i]<l)i++;const f=(l-t[i-1])/Math.max(1e-6,t[i]-t[i-1]),a=p.pts[i-1],b=p.pts[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]}
export function drawTesH(g,W,H,key,off,count,t,spark){const m=TESH[key]||TESH.akik,p=tesHPath(m,W,H),n=p.n;g.clearRect(0,0,W,H);
 const U=n+3.2,unit=p.len/U,r=unit*.5*Math.min(1.25,m.r/1.0);
 g.lineWidth=Math.max(1,r*.12);g.strokeStyle=m.th;g.beginPath();p.pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();
 // imame ve püskül alt kıvrımda sabit; taneler yolda kayar
 const imL=p.len*.5,items=[];for(let k=0;k<n;k++){let s=(k+1.6+off)*unit;s=((s-imL+p.len)%p.len);if(s<unit*1.6||s>p.len-unit*1.6)continue;items.push(at(p,imL+s))}
 const im=at(p,imL);
 items.sort((a,b)=>a[1]-b[1]).forEach(q=>{bead(g,q[0],q[1],r,m);if(m.spacer){g.fillStyle=m.spacer;g.beginPath();g.ellipse(q[0]+Math.cos(q[2])*r*1.05,q[1]+Math.sin(q[2])*r*1.05,r*.22,r*.5,q[2],0,TAU);g.fill()}});
 // püskül
 const tl=H*.2*Math.min(1,p.sc*1.2);g.save();g.translate(im[0],im[1]+r*1.6);const sw=Math.sin(t*1.2)*.04;g.rotate(sw);
 for(let i=0;i<40;i++){const a=(i-20)/20,c=i%3===0?m.ps[1]:m.ps[0];g.strokeStyle=c;g.lineWidth=1.3;g.beginPath();g.moveTo(a*r*.6,0);g.quadraticCurveTo(a*r*1.2,tl*.5,a*r*2.4+Math.sin(t*1.4+i)*1.5,tl);g.stroke()}
 g.fillStyle=m.ps[1];rr(g,-r*.75,-r*.2,r*1.5,r*.9,r*.3);g.fill();g.restore();
 g.save();g.translate(im[0],im[1]);g.fillStyle=lin(g,-r,0,r,0,[[0,m.d2],[.45,m.im],[1,m.d2]]);g.beginPath();g.ellipse(0,0,r*.75,r*1.7,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-r*.25,-r*.6,r*.18,r*.6,0,0,TAU);g.fill();g.restore();
 {const tp=p.P(0,0);hand(g,tp[0]+(m.hand==='L'?-1:1)*6*p.sc,tp[1]+2*p.sc,1.15*p.sc,m.hand)}
 if(spark>.05){g.fillStyle=rad(g,W/2,p.hy+30*p.sc,0,r*4,[[0,`rgba(247,226,173,${spark*.4})`],[1,'rgba(247,226,173,0)']]);g.fillRect(0,0,W,H)}}

/* ============ 2) YENİ YOLCULUKLAR (2B sahneler) ============ */
export const YOL2={
 kandil:{n:'Kandil Avlusu',d:'Her zikirde caminin avlusunda bir kandil yanar'},
 bahce:{n:'Gül Bahçesi',d:'Her zikirde bir gül açar, bahçe dolar'},
 tuba:{n:'Tûbâ Ağacı',d:'Fidan büyür; yaprak ve meyveler çoğalır'},
 kervan:{n:'Kervan Yolu',d:'Kervan çölden Kâbe’ye doğru ilerler'},
 cami:{n:'Cami İnşası',d:'Taş taş yükselen cami; kubbe ve minareler'},
 cini:{n:'Çini Mozaik',d:'İznik çinisi parça parça tamamlanır'},
 hat:{n:'Hat Levhası · Allah',d:'Lafza-i Celâl nur ile yazılır'},
 hatm:{n:'Hat Levhası · Muhammed',d:'“Muhammed” yazısı nur ile yazılır'},
 ay:{n:'Hilalden Dolunaya',d:'Ay her zikirle büyür, gökyüzü yıldızlanır'},
 sadirvan:{n:'Şadırvan',d:'Havuz su ile dolar, fıskiyeler açılır'},
 yildiz:{n:'Yıldız Haritası',d:'Yıldızlar birleşip sekiz köşeli yıldız olur'},
};
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function sky(g,W,H,c1,c2){g.fillStyle=lin(g,0,0,0,H,[[0,c1],[1,c2]]);g.fillRect(0,0,W,H)}
function stars(g,W,H,n,a,t){for(let i=0;i<n;i++){const x=hash(i)*W,y=hash(i+99)*H*.6,s=hash(i+7)*1.6+.4;g.fillStyle=`rgba(255,250,230,${a*(.4+.6*Math.abs(Math.sin(t*.8+i)))})`;g.fillRect(x,y,s,s)}}
function mosque(g,cx,base,s,col,minarets=2){g.fillStyle=col;g.beginPath();g.rect(cx-s*1.1,base-s*.55,s*2.2,s*.55);g.fill();g.beginPath();g.arc(cx,base-s*.55,s*.62,Math.PI,0);g.fill();g.fillRect(cx-1.5,base-s*1.3,3,s*.18);
 for(const sx of [-1,1]){g.beginPath();g.arc(cx+sx*s*.75,base-s*.55,s*.28,Math.PI,0);g.fill()}
 if(minarets){for(const sx of minarets===2?[-1,1]:[1]){const mx=cx+sx*s*1.45;g.fillRect(mx-s*.07,base-s*1.55,s*.14,s*1.55);g.beginPath();g.moveTo(mx-s*.1,base-s*1.55);g.lineTo(mx,base-s*1.9);g.lineTo(mx+s*.1,base-s*1.55);g.fill();g.fillRect(mx-s*.12,base-s*1.15,s*.24,s*.05)}}}
export function drawYol2(g,W,H,key,f,count,t){f=Math.max(0,Math.min(1,f));g.clearRect(0,0,W,H);const cx=W/2;
 if(key==='kandil'){sky(g,W,H,'#070a1c','#1c2148');stars(g,W,H,70,.8,t);mosque(g,cx,H*.5,Math.min(W*.2,90),'#0b0e22');
  const rows=3,cols=8,n=rows*cols,on=Math.round(f*n);g.fillStyle='#14182c';g.fillRect(0,H*.5,W,H*.5);
  for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols,y=H*.58+r*H*.13,x=W*(.08+c*.12)+(r%2)*W*.03,sz=10+r*4,lit=i<on;
   g.strokeStyle='rgba(231,194,122,.5)';g.beginPath();g.moveTo(x,y-sz*2.2);g.lineTo(x,y-sz);g.stroke();
   if(lit){g.fillStyle=rad(g,x,y,0,sz*3,[[0,'rgba(255,210,120,.55)'],[1,'rgba(255,210,120,0)']]);g.fillRect(x-sz*3,y-sz*3,sz*6,sz*6)}
   g.fillStyle=lit?'#ffd27a':'rgba(255,255,255,.12)';g.beginPath();g.moveTo(x-sz*.6,y-sz);g.quadraticCurveTo(x-sz*.9,y+sz*.5,x,y+sz*.8);g.quadraticCurveTo(x+sz*.9,y+sz*.5,x+sz*.6,y-sz);g.closePath();g.fill()}return}
 if(key==='bahce'){sky(g,W,H,'#9cc8e8','#e8f2d8');g.fillStyle='#5a9a3a';g.fillRect(0,H*.42,W,H*.58);
  g.fillStyle='#c8a874';g.beginPath();g.moveTo(cx-20,H);g.lineTo(cx-6,H*.42);g.lineTo(cx+6,H*.42);g.lineTo(cx+20,H);g.fill();
  const n=40,on=Math.round(f*n);for(let i=0;i<n;i++){const side=i%2?1:-1,k=Math.floor(i/2),y=H*.46+k*H*.027,sc=.4+k*.05,x=cx+side*(30+hash(i)*W*.38)*(.4+k*.04);
   g.strokeStyle='#2f6a22';g.lineWidth=2*sc;g.beginPath();g.moveTo(x,y+14*sc);g.lineTo(x,y);g.stroke();
   if(i<on){const col=['#e8305a','#ff7a9a','#ffffff','#c81e46','#ffb000'][i%5];for(let p=0;p<5;p++){g.fillStyle=col;g.beginPath();g.ellipse(x+Math.cos(p*1.26)*4*sc,y+Math.sin(p*1.26)*4*sc,5*sc,3.5*sc,p*1.26,0,TAU);g.fill()}g.fillStyle='#ffd34a';g.beginPath();g.arc(x,y,2.5*sc,0,TAU);g.fill()}
   else{g.fillStyle='#3f8a2e';g.beginPath();g.ellipse(x,y,3*sc,5*sc,0,0,TAU);g.fill()}}return}
 if(key==='tuba'){sky(g,W,H,'#f4d9a8','#a8d0e0');g.fillStyle='#6a8a3a';g.beginPath();g.ellipse(cx,H*.92,W*.6,H*.1,0,0,TAU);g.fill();
  const h=H*(.15+.4*Math.min(1,f*1.4)),tw=6+f*16;g.fillStyle='#6a4524';g.beginPath();g.moveTo(cx-tw,H*.9);g.quadraticCurveTo(cx-tw*.4,H*.9-h*.6,cx-3,H*.9-h);g.lineTo(cx+3,H*.9-h);g.quadraticCurveTo(cx+tw*.4,H*.9-h*.6,cx+tw,H*.9);g.fill();
  const br=6;g.strokeStyle='#6a4524';for(let b=0;b<br;b++){const by=H*.9-h*(.45+b*.09),dir=b%2?1:-1,bl=W*.12*Math.min(1,f*2);g.lineWidth=4-b*.4;g.beginPath();g.moveTo(cx,by);g.quadraticCurveTo(cx+dir*bl*.5,by-10,cx+dir*bl,by-22);g.stroke()}
  const n=60,on=Math.round(f*n);for(let i=0;i<on;i++){const a=hash(i)*TAU,rr2=Math.sqrt(hash(i+3))*W*.26,x=cx+Math.cos(a)*rr2,y=H*.9-h-10+Math.sin(a)*rr2*.6;g.fillStyle=i%7===0?'#e8a020':['#3f8a32','#5aa040','#7ab84a'][i%3];g.beginPath();g.ellipse(x,y,i%7===0?5:8,i%7===0?5:5,a,0,TAU);g.fill()}return}
 if(key==='kervan'){sky(g,W,H,'#f6c27a','#fde6c0');g.fillStyle='rgba(255,240,200,.8)';g.beginPath();g.arc(W*.8,H*.2,26,0,TAU);g.fill();
  for(let l=0;l<3;l++){g.fillStyle=['#e0a860','#d39248','#c27e38'][l];g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,H*(.55+l*.12)+Math.sin(x*.012+l*2)*16);g.lineTo(W,H);g.fill()}
  const kx=W*.86,ky=H*.6;g.fillStyle='#1a1a1a';g.fillRect(kx-18,ky-30,36,30);g.fillStyle='#d9b45c';g.fillRect(kx-18,ky-22,36,4);
  const px=W*.08+f*(W*.68),py=H*.72+Math.sin(px*.012+2)*16;g.strokeStyle='rgba(120,70,20,.5)';g.setLineDash([4,6]);g.beginPath();g.moveTo(W*.04,H*.74);g.quadraticCurveTo(W*.5,H*.66,kx-20,ky);g.stroke();g.setLineDash([]);
  for(let c=0;c<3;c++){const x=px-c*26,y=py+Math.sin(t*4+c)*1.5;g.fillStyle='#6a4524';g.beginPath();g.ellipse(x,y-12,11,6,0,0,TAU);g.fill();g.beginPath();g.ellipse(x-2,y-18,5,4,0,0,TAU);g.fill();g.fillRect(x+7,y-24,3,12);g.beginPath();g.ellipse(x+11,y-25,4,3,0,0,TAU);g.fill();for(const lx of [-7,-2,4,8])g.fillRect(x+lx,y-8,2,9)}return}
 if(key==='cami'){sky(g,W,H,'#bfe0f2','#fff6e0');g.fillStyle='#d8c8a8';g.fillRect(0,H*.82,W,H*.18);const s=Math.min(W*.24,120),base=H*.82;
  g.save();g.beginPath();g.rect(0,base-(s*2.1)*f,W,H);g.clip();mosque(g,cx,base,s,'#c9b48a',2);g.strokeStyle='rgba(120,100,70,.35)';g.lineWidth=1;for(let y=base;y>base-s*2;y-=8){g.beginPath();g.moveTo(cx-s*1.1,y);g.lineTo(cx+s*1.1,y);g.stroke()}g.restore();
  g.strokeStyle='rgba(120,100,70,.4)';g.setLineDash([3,4]);g.save();g.globalAlpha=.4;mosque(g,cx,base,s,'rgba(0,0,0,0)',2);g.restore();g.setLineDash([]);
  g.fillStyle='#8a6a40';g.fillRect(cx-s*1.3,base-(s*2.1)*f-2,s*2.6,3);return}
 if(key==='cini'){g.fillStyle='#f4efe4';g.fillRect(0,0,W,H);const n=7,cell=Math.min(W,H)*.85/n,x0=cx-n*cell/2,y0=H/2-n*cell/2,on=Math.round(f*n*n);
  const ord=[...Array(n*n).keys()].sort((a,b)=>{const d=i=>Math.hypot(i%n-3,Math.floor(i/n)-3);return d(a)-d(b)});
  ord.forEach((i,k)=>{const x=x0+(i%n)*cell,y=y0+Math.floor(i/n)*cell;g.strokeStyle='rgba(30,60,110,.2)';g.strokeRect(x,y,cell,cell);if(k>=on)return;
   g.fillStyle='#fbf8f1';g.fillRect(x+1,y+1,cell-2,cell-2);g.save();g.translate(x+cell/2,y+cell/2);g.fillStyle='#1e4f9c';for(let p=0;p<8;p++){g.rotate(TAU/8);g.beginPath();g.ellipse(0,-cell*.25,cell*.07,cell*.2,0,0,TAU);g.fill()}
   g.fillStyle='#c8302a';g.beginPath();g.arc(0,0,cell*.12,0,TAU);g.fill();g.fillStyle='#2a9a8a';for(let p=0;p<4;p++){g.rotate(TAU/4);g.beginPath();g.arc(cell*.36,cell*.36,cell*.07,0,TAU);g.fill()}g.restore()});return}
 if(key==='hat'||key==='hatm'){const TX=key==='hat'?'الله':'مُحَمَّد';g.fillStyle=lin(g,0,0,0,H,[[0,'#0f2a25'],[1,'#071612']]);g.fillRect(0,0,W,H);const fw=Math.min(W*.8,H*.7);g.strokeStyle='#c9a24a';g.lineWidth=3;rr(g,cx-fw/2,H/2-fw/2,fw,fw,14);g.stroke();
  g.font=`${key==='hat'?fw*.6:fw*.42}px Amiri, "Amiri Quran", serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.07)';g.fillText(TX,cx,H/2);
  g.save();g.beginPath();g.rect(cx+fw/2-fw*f,0,fw*f,H);g.clip();g.fillStyle=lin(g,0,H/2-fw*.3,0,H/2+fw*.3,[[0,'#fff3c8'],[1,'#d9a441']]);g.shadowColor='rgba(255,215,120,.7)';g.shadowBlur=18;g.fillText(TX,cx,H/2);g.restore();return}
 if(key==='ay'){sky(g,W,H,'#020512','#141a3c');stars(g,W,H,Math.round(30+f*120),.9,t);const R=Math.min(W,H)*.2,mx=cx,my=H*.4;
  g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.arc(mx,my,R,0,TAU);g.fill();g.save();g.beginPath();g.arc(mx,my,R,0,TAU);g.clip();g.fillStyle='#fff2c4';g.beginPath();g.arc(mx,my,R,0,TAU);g.fill();
  g.fillStyle='#0a0f28';g.beginPath();g.arc(mx+R*2*f,my,R*1.02,0,TAU);g.fill();g.restore();g.fillStyle=rad(g,mx,my,R*.9,R*2,[[0,`rgba(255,240,190,${.25*f})`],[1,'rgba(255,240,190,0)']]);g.fillRect(0,0,W,H);
  g.fillStyle='#0b0e22';g.fillRect(0,H*.82,W,H*.18);mosque(g,cx,H*.84,Math.min(W*.16,70),'#0b0e22');return}
 if(key==='sadirvan'){g.fillStyle='#e9e1d2';g.fillRect(0,0,W,H);g.fillStyle='#cdbf9f';g.fillRect(0,H*.7,W,H*.3);const bw=W*.7,bx=cx-bw/2,by=H*.62,bh=H*.16;
  g.fillStyle='#bfb090';g.beginPath();g.ellipse(cx,by+bh,bw/2,bh*.45,0,0,TAU);g.fill();g.save();g.beginPath();g.ellipse(cx,by+bh,bw/2*.94,bh*.4,0,0,TAU);g.clip();g.fillStyle='#3a8aa8';g.fillRect(bx,by+bh-bh*.8*f+bh*.4,bw,bh);g.restore();
  g.fillStyle='#d8ccae';g.fillRect(bx,by,bw,bh*.9);g.fillStyle='#a8987a';for(let i=0;i<8;i++){g.fillRect(bx+8+i*(bw-16)/7-3,by+bh*.2,6,bh*.5)}
  g.fillStyle='#c9b890';g.fillRect(cx-8,by-H*.18,16,H*.18);g.beginPath();g.arc(cx,by-H*.18,22,Math.PI,0);g.fill();
  const jets=Math.round(f*8);for(let j=0;j<jets;j++){const a=-Math.PI/2+(j-3.5)*.22;g.strokeStyle='rgba(120,200,230,.8)';g.lineWidth=2;g.beginPath();g.moveTo(cx,by-H*.18);g.quadraticCurveTo(cx+Math.cos(a)*60,by-H*.18-50,cx+Math.cos(a)*120,by+4);g.stroke()}return}
 if(key==='yildiz'){sky(g,W,H,'#030616','#0e1838');stars(g,W,H,60,.6,t);const R=Math.min(W,H)*.32,pts=[];for(let i=0;i<16;i++){const a=i/16*TAU-Math.PI/2,rr3=i%2?R*.62:R;pts.push([cx+Math.cos(a)*rr3,H*.45+Math.sin(a)*rr3])}
  const on=Math.round(f*16);g.strokeStyle='rgba(231,194,122,.85)';g.lineWidth=1.5;g.beginPath();for(let i=0;i<on;i++){const a=pts[i],b=pts[(i+1)%16];g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
  pts.forEach((p,i)=>{const lit=i<=on;g.fillStyle=lit?'#fff3c8':'rgba(255,255,255,.25)';g.beginPath();g.arc(p[0],p[1],lit?3.5:2,0,TAU);g.fill();if(lit){g.fillStyle=rad(g,p[0],p[1],0,12,[[0,'rgba(255,230,160,.5)'],[1,'rgba(255,230,160,0)']]);g.fillRect(p[0]-12,p[1]-12,24,24)}});
  if(f>=1){g.fillStyle=rad(g,cx,H*.45,0,R,[[0,'rgba(255,230,160,.25)'],[1,'rgba(255,230,160,0)']]);g.fillRect(0,0,W,H)}return}
}

/* ============ 3) ZİKİRMATİK CİHAZLARI ============ */
export const ZM={
 klasik:{n:'Klasik Yeşil',d:'Yuvarlak gövde, yeşil LCD',body:['#2f5f57','#16332e'],lcd:'#a9b98f',dig:'#1e2618',btn:['#f5f5f2','#9fa3a0'],shape:'egg'},
 yuzuk:{n:'Yüzük Sayaç',d:'Parmağa takılan halka tipi',body:['#3a3a40','#141416'],lcd:'#b8c8a8',dig:'#1a2014',btn:['#e8e8e8','#8a8a8a'],shape:'ring'},
 krom:{n:'Krom',d:'Parlak metal gövde',body:['#e6e9ec','#7a8088'],lcd:'#c8d4c0',dig:'#1a2418',btn:['#ffffff','#a8adb3'],shape:'egg'},
 ahsap:{n:'Ahşap',d:'Ceviz kaplama, pirinç düğme',body:['#8a5a34','#4a2a14'],lcd:'#d8d0a8',dig:'#2a2010',btn:['#f0d08a','#a8742a'],shape:'egg',grain:1},
 gece:{n:'Gece LED',d:'Mat siyah, kırmızı rakamlar',body:['#26262a','#0a0a0c'],lcd:'#140404',dig:'#ff3b30',btn:['#4a4a50','#1a1a1e'],shape:'egg',led:1},
 fildisi:{n:'Fildişi ve Altın',d:'Krem gövde, altın çerçeve',body:['#f5ecd8','#c9b48a'],lcd:'#e8dcb8',dig:'#3a2a10',btn:['#ffe7a8','#c9962e'],shape:'egg',gold:1},
 pastel:{n:'Pastel Mini',d:'Küçük oval, yumuşak renk',body:['#f4c6d0','#d98ea0'],lcd:'#f6eef0',dig:'#5a2a38',btn:['#ffffff','#e8c0c8'],shape:'oval'},
 mekanik:{n:'Mekanik Tıklama',d:'Kollu, dönen rakamlı metal sayaç',body:['#d9dde0','#6a7078'],lcd:'#111',dig:'#f1e6cc',btn:['#e0e3e6','#7a8088'],shape:'tally'},
 saat:{n:'Akıllı Saat',d:'Yuvarlak saat ekranı',body:['#1a1a1e','#000'],lcd:'#0b1d1a',dig:'#f7e2ad',btn:['#2a2a2e','#111'],shape:'watch'},
 tesbihli:{n:'Sayaçlı Tesbih',d:'Tesbih tanelerine bağlı dijital ünite',body:['#2a3a4a','#101820'],lcd:'#a9c4c8',dig:'#10202a',btn:['#e8e8e8','#9aa'],shape:'beads'},
};
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
function seg7(g,x,y,w,h,d,on,off){const t=w*.16,S={a:[x+t,y,w-2*t,t],b:[x+w-t,y+t,t,h/2-1.5*t],c:[x+w-t,y+h/2+t*.5,t,h/2-1.5*t],d:[x+t,y+h-t,w-2*t,t],e:[x,y+h/2+t*.5,t,h/2-1.5*t],f:[x,y+t,t,h/2-1.5*t],g:[x+t,y+h/2-t/2,w-2*t,t]};
 for(const k in S){const on2=d!=null&&SEG[d].includes(k);g.fillStyle=on2?on:off;const s=S[k];rr(g,s[0],s[1],s[2],s[3],t*.4);g.fill()}}
function lcd(g,x,y,w,h,m,count,digits=5){g.fillStyle='rgba(0,0,0,.5)';rr(g,x-4,y-4,w+8,h+8,7);g.fill();g.fillStyle=m.lcd;rr(g,x,y,w,h,5);g.fill();
 if(m.led){g.save();g.shadowColor=m.dig;g.shadowBlur=8}const s=String(count%Math.pow(10,digits)).padStart(digits,' '),dw=w/digits*.7,gap=w/digits*.3;
 for(let i=0;i<digits;i++){const ch=s[i];seg7(g,x+gap/2+i*(dw+gap),y+h*.15,dw,h*.7,ch===' '?null:+ch,m.dig,m.led?'rgba(255,59,48,.06)':'rgba(0,0,0,.04)')}if(m.led)g.restore()}
function btn(g,x,y,r,m,press){const p=Math.max(0,Math.min(1,press)),dy=p*5,rs=r*(1-p*.05);
 g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(x,y+6,r*1.02,0,TAU);g.fill();
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(x,y+2,r*1.08,0,TAU);g.fill();
 g.fillStyle=rad(g,x-rs*.3,y-rs*.4+dy,rs*.1,rs,[[0,m.btn[0]],[1,m.btn[1]]],x,y+dy);g.beginPath();g.arc(x,y+dy,rs,0,TAU);g.fill();
 if(p>.05){g.fillStyle=`rgba(0,0,0,${.22*p})`;g.beginPath();g.arc(x,y+dy,rs,0,TAU);g.fill();g.strokeStyle=`rgba(255,230,160,${.55*p})`;g.lineWidth=3;g.beginPath();g.arc(x,y+dy,rs+6+(1-p)*14,0,TAU);g.stroke()}
 g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(x-rs*.25,y-rs*.45+dy,rs*.35,rs*.15,-.4,0,TAU);g.fill()}
export const ZRESET={x:0,y:0,r:0,on:false};
function resetBtn(g,x,y,r,m){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x,y+2,r,0,TAU);g.fill();g.fillStyle=rad(g,x-r*.3,y-r*.3,r*.1,r,[[0,m.btn[0]],[1,m.btn[1]]]);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
 g.fillStyle=m.led?'rgba(255,255,255,.55)':'rgba(0,0,0,.5)';g.font=`600 ${Math.max(8,r*.9)}px Outfit,sans-serif`;g.textAlign='center';g.textBaseline='top';g.fillText('SIFIR',x,y+r+3);ZRESET.x=x;ZRESET.y=y;ZRESET.r=r;ZRESET.on=true}
export function drawZM(g,W,H,key,count,press,t){const m=ZM[key]||ZM.klasik;ZRESET.on=false;g.clearRect(0,0,W,H);const cx=W/2,cy=H/2,s=Math.min(W,H);
 if(m.shape==='egg'||m.shape==='oval'){const w=s*(m.shape==='oval'?.5:.56),h=w*(m.shape==='oval'?1.25:1.35),x=cx-w/2,y=cy-h/2;
  g.fillStyle=lin(g,x,y,x+w,y+h,[[0,m.body[0]],[1,m.body[1]]]);rr(g,x,y,w,h,w*.4);g.fill();if(m.gold){g.strokeStyle='#d9a441';g.lineWidth=4;g.stroke()}
  if(m.grain){g.strokeStyle='rgba(40,20,5,.25)';g.lineWidth=1;for(let i=0;i<14;i++){g.beginPath();g.moveTo(x+6,y+12+i*h/14);g.bezierCurveTo(x+w*.3,y+i*h/14,x+w*.7,y+24+i*h/14,x+w-6,y+10+i*h/14);g.stroke()}}
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(x+w*.3,y+h*.12,w*.2,h*.05,-.3,0,TAU);g.fill();
  lcd(g,x+w*.14,y+h*.15,w*.72,h*.22,m,count);btn(g,cx,y+h*.66,w*.25,m,press);resetBtn(g,x+w*.8,y+h*.44,w*.055,m);return}
 if(m.shape==='ring'){const R=s*.3;g.strokeStyle=lin(g,cx-R,0,cx+R,0,[[0,'#555'],[.5,'#9a9aa3'],[1,'#444']]);g.lineWidth=R*.28;g.beginPath();g.arc(cx,cy+R*.55,R*.8,0,TAU);g.stroke();
  const w=R*1.6,h=R*1.1;g.fillStyle=lin(g,0,cy-h,0,cy,[[0,m.body[0]],[1,m.body[1]]]);rr(g,cx-w/2,cy-h*1.1,w,h,h*.35);g.fill();lcd(g,cx-w*.38,cy-h*.95,w*.56,h*.42,m,count,4);btn(g,cx+w*.3,cy-h*.72,h*.2,m,press);return}
 if(m.shape==='tally'){const w=s*.6,h=w*.62,x=cx-w/2,y=cy-h/2+20;g.fillStyle=lin(g,x,y,x,y+h,[[0,m.body[0]],[.5,'#f4f6f8'],[1,m.body[1]]]);rr(g,x,y,w,h,h*.45);g.fill();
  g.fillStyle='#2a2a2e';g.fillRect(cx+w*.25,y-h*.55,w*.1,h*.6);g.fillStyle=lin(g,0,y-h*.7,0,y-h*.5,[[0,'#eee'],[1,'#888']]);rr(g,cx+w*.16,y-h*.72+press*6,w*.28,h*.18,6);g.fill();
  const n=4,dw=w*.14,x0=cx-dw*n/2;for(let i=0;i<n;i++){const d=Math.floor(count/Math.pow(10,n-1-i))%10;g.fillStyle='#111';g.fillRect(x0+i*dw+2,y+h*.3,dw-4,h*.4);g.fillStyle=m.dig;g.font=`600 ${h*.3}px Outfit,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(d,x0+i*dw+dw/2,y+h*.5)}
  g.strokeStyle='#888';g.lineWidth=4;g.beginPath();g.arc(cx-w*.42,y+h*.5,h*.22,0,TAU);g.stroke();return}
 if(m.shape==='watch'){const R=s*.3;g.fillStyle='#2a2a2e';g.fillRect(cx-R*.55,cy-R*1.7,R*1.1,R*3.4);g.fillStyle=lin(g,cx-R,cy-R,cx+R,cy+R,[[0,'#3a3a40'],[1,'#0a0a0c']]);g.beginPath();g.arc(cx,cy,R*1.08,0,TAU);g.fill();
  g.fillStyle=m.lcd;g.beginPath();g.arc(cx,cy,R*.95,0,TAU);g.fill();const fr=(count%33)/33;g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=R*.06;g.beginPath();g.arc(cx,cy,R*.82,0,TAU);g.stroke();
  g.strokeStyle='#e7c27a';g.lineCap='round';g.beginPath();g.arc(cx,cy,R*.82,-Math.PI/2,-Math.PI/2+fr*TAU+.001);g.stroke();g.lineCap='butt';
  g.fillStyle=m.dig;g.font=`300 ${R*.62}px Outfit,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(count,cx,cy);g.font=`${R*.13}px Outfit,sans-serif`;g.fillStyle='rgba(247,226,173,.6)';g.fillText('zikir',cx,cy+R*.45);
  g.fillStyle='#555';g.fillRect(cx+R*1.05,cy-R*.15,R*.12,R*.3);return}
 if(m.shape==='beads'){const R=s*.32;for(let i=0;i<22;i++){const a=-Math.PI*.15+i/21*Math.PI*1.3,x=cx+Math.cos(a)*R,y=cy+R*.2+Math.sin(a)*R*.9;g.fillStyle=rad(g,x-3,y-3,1,8,[[0,'#f0c090'],[1,'#7a3d10']]);g.beginPath();g.arc(x,y,7,0,TAU);g.fill()}
  const w=R*1.2,h=R*.75;g.fillStyle=lin(g,0,cy-R,0,cy-R+h,[[0,m.body[0]],[1,m.body[1]]]);rr(g,cx-w/2,cy-R-h*.2,w,h,h*.3);g.fill();lcd(g,cx-w*.4,cy-R-h*.05,w*.8,h*.38,m,count,4);btn(g,cx,cy-R+h*.48,h*.13,m,press);return}
}

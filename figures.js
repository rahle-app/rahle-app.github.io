// Namaz ve abdest adımları için sade çizimler (SVG). Yan görünüm, yüz kıbleye (sağa) dönük.
const INK='#f3efe6',GOLD='#e7c27a',WATER='#7fd3e6';
const L=(a,b,w=7)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
const PL=(pts,w=7)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Yeni çizimler: dolgun gövde, uzak kol/bacak daha koyu, seccade ve kıble yönü. Tekbir, kıyam ve selam önden; rükû, secde ve oturuş yandan.
const FAR='#a99f8c',SKIN='#f3efe6',CL='#e7c27a',BG='rgba(231,194,122,.16)';
const st=(pts,c,w)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg0=(lbl)=>`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lbl}">`;
const mat=`<rect x="8" y="106" width="104" height="7" rx="3" fill="${CL}" opacity=".45"/><rect x="12" y="108" width="96" height="3" rx="1.5" fill="none" stroke="${CL}" stroke-width=".8" opacity=".8"/>`;
const kible=`<g opacity=".9"><path d="M92,10 h16 m-5,-4 l5,4 l-5,4" stroke="${CL}" stroke-width="2.2" fill="none" stroke-linecap="round"/><text x="90" y="22" font-size="8.5" fill="${CL}" font-family="sans-serif">Kıble</text></g>`;
// yan görünüm baş: yüz sağa
function headS(c,fem,tilt=0){const [x,y]=c;let s='';
 if(fem)s+=`<g transform="rotate(${tilt} ${x} ${y})"><path d="M${x-11},${y+2} C${x-12},${y-13} ${x+10},${y-15} ${x+10},${y-3} L${x+6},${y+12} L${x-9},${y+12} Z" fill="${CL}"/></g>`;
 s+=`<circle cx="${x}" cy="${y}" r="${fem?7.2:8.5}" fill="${SKIN}"/>`;
 const r=fem?7.2:8.5,a=tilt*Math.PI/180,nx=x+Math.cos(a)*r,ny=y+Math.sin(a)*r;
 s+=`<circle cx="${(nx+1.5*Math.cos(a)).toFixed(1)}" cy="${(ny+1.5*Math.sin(a)).toFixed(1)}" r="2" fill="${SKIN}"/>`;
 if(!fem)s+=`<path d="M${x-8},${y-2} A8.6,8.6 0 0 1 ${x+5},${y-7}" stroke="#6b5a3e" stroke-width="3" fill="none" transform="rotate(${tilt} ${x} ${y})"/>`;
 return s}
// yan duruşlar: s omuz, hp kalça, k diz, a bilek, t ayak ucu; el kolu: e dirsek, h el; uzak kol/bacak: e2,h2,k2,a2,t2
const SP={
 ruku:{e:{hd:[98,60],tl:10,s:[84,63],hp:[50,64],k:[52,86],a:[52,104],t:[63,106],e1:[69,73],h1:[55,84],k2:[55,86],a2:[55,104],t2:[66,106]},
       k:{hd:[92,49],tl:22,s:[80,56],hp:[50,64],e1:[67,68],h1:[56,82]}},
 secde:{e:{hd:[88,99],tl:70,s:[74,90],hp:[40,78],k:[50,104],a:[25,104],t:[20,96],e1:[70,99],h1:[82,105],k2:[52,104],a2:[27,104],t2:[22,96]},
       k:{hd:[86,100],tl:75,s:[70,95],hp:[40,90],k:[52,104],a:[26,105],t:[18,104],e1:[64,104],h1:[78,105],k2:[54,104],a2:[28,105],t2:[20,104]}},
 kade:{e:{hd:[52,47],tl:0,s:[51,62],hp:[46,96],k:[80,104],a:[40,103],t:[30,96],e1:[60,82],h1:[78,96],k2:[82,104],a2:[44,104],t2:[34,104]},
       k:{hd:[52,52],tl:0,s:[51,66],hp:[46,100],k:[80,104],a:[30,105],t:[20,105],e1:[60,85],h1:[78,98],k2:[82,104],a2:[32,103],t2:[22,103]}},
};
function side(pose,g){const fem=g==='k',J=Object.assign({},SP[pose].e,fem&&SP[pose].k?SP[pose].k:{});
 let s=svg0('Namaz duruşu: '+pose)+`<rect width="120" height="120" rx="14" fill="${BG}"/>`+mat+kible;
 s+=st([J.hp,J.k2,J.a2,J.t2],FAR,9);                       // uzak bacak
 s+=st([J.s,J.e1,J.h1].map((p,i)=>i?[p[0]-3,p[1]+1]:p),FAR,7); // uzak kol
 if(fem)s+=`<path d="M${J.s[0]-6},${J.s[1]-2} L${J.hp[0]-8},${J.hp[1]} L${J.k[0]},${J.k[1]+2} L${J.k[0]+2},${J.k[1]-6} L${J.hp[0]+6},${J.hp[1]-6} L${J.s[0]+6},${J.s[1]+3} Z" fill="${CL}" opacity=".55"/>`;
 s+=st([J.s,J.hp],SKIN,15);                                // gövde
 s+=st([J.hp,J.k,J.a,J.t],SKIN,10);                        // yakın bacak
 s+=st([J.s,J.e1,J.h1],SKIN,8);                            // yakın kol
 s+=headS(J.hd,fem,J.tl);
 return s+'</svg>'}
// önden görünüm
function front(pose,g){const fem=g==='k';let s=svg0('Namaz duruşu: '+pose)+`<rect width="120" height="120" rx="14" fill="${BG}"/>`+mat;
 const A={
  dur:  {e:[[44,58],[44,74]],k:[[44,58],[44,74]]},
  tekbir:{e:[[34,50],[47,25]],k:[[35,54],[44,40]]},
  kiyam:{e:[[38,60],[57,68]],k:[[38,54],[56,50]]},
 }[pose]||{e:[[44,58],[44,74]],k:[[44,58],[44,74]]};
 const [el,hd]=fem?A.k:A.e,mir=p=>[120-p[0],p[1]];
 // bacaklar ve gövde
 if(fem)s+=`<path d="M46,40 L74,40 L82,106 L38,106 Z" fill="${CL}" opacity=".55"/>`;
 else s+=st([[54,74],[52,105]],SKIN,10)+st([[66,74],[68,105]],SKIN,10)+`<path d="M49,104 h-7 M71,104 h7" stroke="${SKIN}" stroke-width="6" stroke-linecap="round"/>`;
 s+=`<path d="M46,40 Q60,36 74,40 L71,76 L49,76 Z" fill="${SKIN}"/>`;
 if(fem)s+=`<path d="M46,40 Q60,36 74,40 L71,76 L49,76 Z" fill="${CL}" opacity=".45"/>`;
 // kollar (kıyamda sağ el üstte)
 const L1=st([[47,42],el,hd],SKIN,8),R1=st([mir([47,42]),mir(el),mir(hd)],SKIN,8);
 const palm=(p,o)=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${pose==='tekbir'?4.2:4.6}" ry="${pose==='tekbir'?6:3.6}" fill="${SKIN}" stroke="#2b2a26" stroke-width=".8" ${o||''}/>`;
 if(pose==='kiyam'){s+=L1+palm(hd)+R1+palm(mir(hd))}else{s+=L1+R1+palm(hd)+palm(mir(hd))}
 if(pose==='kiyam'&&!fem)s+=`<path d="M57,70 h6" stroke="#2b2a26" stroke-width="1" opacity=".6"/>`;
 // baş
 if(fem)s+=`<path d="M46,34 C44,8 76,8 74,34 L70,42 L50,42 Z" fill="${CL}"/>`;
 s+=`<circle cx="60" cy="24" r="${fem?8:10}" fill="${SKIN}"/>`;
 if(!fem)s+=`<path d="M50,21 A10,10 0 0 1 70,21" stroke="#6b5a3e" stroke-width="4" fill="none"/>`;
 s+=`<circle cx="56.5" cy="25" r="1.2" fill="#2b2a26"/><circle cx="63.5" cy="25" r="1.2" fill="#2b2a26"/>`;
 if(pose==='tekbir'){const y=fem?40:24;s+=`<path d="M22,${y} h8 M90,${y} h8" stroke="${CL}" stroke-width="1.6" stroke-dasharray="2 2"/><text x="60" y="117" text-anchor="middle" font-size="${fem?8:6.8}" fill="${CL}" font-family="sans-serif">${fem?'eller omuz hizasında':'başparmaklar kulak yumuşağında'}</text>`}
 if(pose==='kiyam')s+=`<text x="60" y="117" text-anchor="middle" font-size="8" fill="${CL}" font-family="sans-serif">${fem?'eller göğüs üzerinde':'eller göbek altında'}</text>`;
 return s+'</svg>'}
function selam(g){const fem=g==='k';let s=svg0('Selam')+`<rect width="120" height="120" rx="14" fill="${BG}"/>`;
 s+=`<path d="M38,110 Q60,92 82,110 Z" fill="${fem?CL:SKIN}" opacity="${fem?.55:1}"/><path d="M42,62 Q60,56 78,62 L82,108 L38,108 Z" fill="${SKIN}"/>`;
 if(fem)s+=`<path d="M42,62 Q60,56 78,62 L82,108 L38,108 Z" fill="${CL}" opacity=".45"/><path d="M48,56 C46,24 78,24 76,56 L72,64 L52,64 Z" fill="${CL}"/>`;
 s+=`<circle cx="63" cy="42" r="${fem?9:11}" fill="${SKIN}"/><circle cx="73" cy="43" r="2.4" fill="${SKIN}"/>`;
 if(!fem)s+=`<path d="M52,39 A11,11 0 0 1 72,35" stroke="#6b5a3e" stroke-width="4" fill="none"/>`;
 s+=`<circle cx="67.5" cy="41" r="1.3" fill="#2b2a26"/>`;
 s+=`<path d="M84,30 q12,6 14,18 m-5,-3 l5,3 l2,-6" stroke="${CL}" stroke-width="2.4" fill="none" stroke-linecap="round"/><text x="88" y="20" font-size="9" fill="${CL}" font-family="sans-serif">1. sağ</text>`;
 s+=`<path d="M36,30 q-12,6 -14,18 m5,-3 l-5,3 l-2,-6" stroke="${CL}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/><text x="6" y="20" font-size="9" fill="${CL}" font-family="sans-serif" opacity=".8">2. sol</text>`;
 return s+'</svg>'}
// celse: secdeden doğrulmuş oturuş (kade ile aynı duruş)
const NAMAZ_POSES=['dur','tekbir','kiyam','ruku','kavme','secde','kade','kiyam','kade','selam'];
export function namazFig(i,g){const p=NAMAZ_POSES[i]||'dur';
 if(p==='selam')return selam(g);
 if(p==='ruku'||p==='secde'||p==='kade')return side(p,g);
 if(p==='kavme')return front('dur',g);
 return front(p,g)}

// Abdest: önden görünüm, ilgili bölge altın ışıkla ve su damlalarıyla vurgulanır
const drop=(x,y,s=1)=>`<path d="M${x},${y-5*s} C${x+3.5*s},${y-0.5*s} ${x+3.5*s},${y+3*s} ${x},${y+3.5*s} C${x-3.5*s},${y+3*s} ${x-3.5*s},${y-0.5*s} ${x},${y-5*s} Z" fill="${WATER}"/>`;
const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" opacity=".55" stroke="#c9932f" stroke-width="2"/>`;
export function abdestFig(i){
 const H=`<circle cx="60" cy="22" r="11" fill="${SKIN}"/><path d="M49,19 A11,11 0 0 1 71,19" stroke="#6b5a3e" stroke-width="4" fill="none"/><circle cx="56" cy="23" r="1.2" fill="#2b2a26"/><circle cx="64" cy="23" r="1.2" fill="#2b2a26"/>`;
 const torso=`<path d="M46,37 Q60,33 74,37 L71,74 L49,74 Z" fill="${SKIN}"/>`;
 const legs=st([[54,72],[52,105]],SKIN,10)+st([[66,72],[68,105]],SKIN,10)+`<path d="M49,105 h-7 M71,105 h7" stroke="${SKIN}" stroke-width="6" stroke-linecap="round"/>`;
 const A=(a,b)=>st(a,SKIN,8)+st(b,SKIN,8);
 const armsDown=A([[47,40],[42,57],[42,74]],[[73,40],[78,57],[78,74]]);
 const armsFront=A([[47,40],[40,56],[54,62]],[[73,40],[80,56],[66,62]]);
 const armsDua=A([[47,40],[38,56],[44,44]],[[73,40],[82,56],[76,44]]);
 const armHead=A([[47,40],[38,24],[52,9]],[[73,40],[82,24],[68,9]]);
 const start='<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Abdest çizimi">';
 const parts=[
  [armsDua,glow(60,50,9)],                                            // niyet
  [armsFront,glow(60,66,12)+drop(50,58)+drop(70,58)+drop(60,54)],      // eller
  [armsFront,glow(60,27,6)+drop(52,30,.8)+drop(68,30,.8)],             // ağız
  [armsFront,glow(60,22,5)+drop(53,20,.7)+drop(67,20,.7)],             // burun
  [armsFront,`<ellipse cx="60" cy="22" rx="15" ry="16" fill="none" stroke="${GOLD}" stroke-width="2.5" opacity=".9"/>`+drop(42,16)+drop(78,16)], // yüz
  [armsFront,glow(42,56,7)+glow(78,56,7)+drop(34,50)+drop(86,50)],      // kollar
  [armHead,glow(60,12,8)],                                             // baş
  [armsFront,glow(49,22,4.5)+glow(71,22,4.5)+glow(60,34,4.5)],          // kulak ve boyun
  [armsDown,glow(47,106,7)+glow(73,106,7)+drop(40,96)+drop(80,96)],     // ayaklar
  [armsDua,glow(60,46,12)],                                            // dua
 ];
 const [arms,hl]=parts[i]||parts[0];
 return start+`<rect width="120" height="120" rx="14" fill="${BG}"/><rect x="8" y="108" width="104" height="5" rx="2" fill="${GOLD}" opacity=".35"/>`+legs+torso+arms+H+hl+'</svg>'}

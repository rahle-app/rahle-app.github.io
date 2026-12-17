// Dokunuş sesleri: 10 sakin ses teması (Web Audio ile üretilir, dosya gerekmez)
let AC=null,noiseBuf=null;
export function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
const PENTA=[0,2,4,7,9,12,14];
const nf=(base,i)=>base*Math.pow(2,PENTA[((i%PENTA.length)+PENTA.length)%PENTA.length]/12);
function noise(a){if(!noiseBuf){noiseBuf=a.createBuffer(1,a.sampleRate*1.2,a.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return noiseBuf}
function tone(a,out,f,t0,dur,vol,type='sine',att=.005){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+att);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(out);o.start(t0);o.stop(t0+dur+.05);return o}
function nz(a,out,t0,dur,vol,ftype,f,Q=1,att=.002){const s=a.createBufferSource();s.buffer=noise(a);const fl=a.createBiquadFilter();fl.type=ftype;fl.frequency.value=f;fl.Q.value=Q;
 const g=a.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+att);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 s.connect(fl).connect(g).connect(out);s.start(t0,Math.random()*.5);s.stop(t0+dur+.05)}

function drop(a,o,t,f,vol,dec){const os=a.createOscillator(),g=a.createGain();os.type='sine';os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f*.42,t+dec*.55);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dec);os.connect(g).connect(o);os.start(t);os.stop(t+dec+.05)}
function glass(a,o,t,f,vol,dec){tone(a,o,f,t,dec,vol);tone(a,o,f*1.5,t,dec*.7,vol*.45);tone(a,o,f*2.01,t,dec*.45,vol*.28)}
function wood(a,o,t,f,vol,dec){tone(a,o,f,t,dec,vol,'sine',.001);nz(a,o,t,dec*.45,vol*.7,'bandpass',f*1.6,6)}
export const SOUNDS={
 damla:{n:'Su damlası',d:'Durgun suya düşen damla',p(a,o,t,big,c){const f=900+(c%5)*40;drop(a,o,t,f,.35,.22);if(big)tone(a,o,f*.6,t+.15,.5,.12)}},
 kristal:{n:'Kristal',d:'Cam kâsede ince bir tın',p(a,o,t,big,c){const f=nf(1568,c%4);glass(a,o,t,f,.09,1.1);if(big)tone(a,o,f*.75,t+.1,1.4,.08)}},
 ahsap:{n:'Ahşap blok',d:'Kısa, yumuşak tok ses',p(a,o,t,big){wood(a,o,t,big?620:780,.35,.07);if(big)wood(a,o,t+.12,520,.3,.08)}},
 ciftdamla:{n:'Çift damla',d:'Art arda iki küçük damla',p(a,o,t,big,c){const f=1050+(c%3)*60;drop(a,o,t,f,.28,.16);drop(a,o,t+.09,f*.8,.2,.16);if(big)drop(a,o,t+.2,f*.66,.2,.25)}},
 derin:{n:'Derin damla',d:'Mağarada yankılanan damla',p(a,o,t,big,c){const f=620+(c%4)*30;drop(a,o,t,f,.34,.3);drop(a,o,t+.18,f,.1,.3);drop(a,o,t+.36,f,.04,.3);if(big)drop(a,o,t+.1,f*.75,.2,.4)}},
 camcan:{n:'Cam çan',d:'Kısa ve berrak bir çınlama',p(a,o,t,big,c){const f=nf(2093,c%5);glass(a,o,t,f,.07,.6);if(big)glass(a,o,t+.12,f*.75,.06,.9)}},
 kase:{n:'Kristal kâse',d:'Daha derin ve uzun cam tınısı',p(a,o,t,big,c){const f=nf(784,c%3);glass(a,o,t,f,.1,1.8);if(big)glass(a,o,t+.15,f*1.5,.06,1.8)}},
 bambu:{n:'Bambu',d:'İçi boş bambunun tok sesi',p(a,o,t,big){tone(a,o,520,t,.12,.3,'sine',.001);tone(a,o,1040,t,.05,.08,'sine',.001);nz(a,o,t,.03,.18,'bandpass',900,5);if(big){tone(a,o,440,t+.14,.14,.28,'sine',.001)}}},
 ceviz:{n:'Ceviz kabuğu',d:'İnce ve hafif bir tık',p(a,o,t,big){wood(a,o,t,1250,.22,.045);if(big)wood(a,o,t+.1,1050,.22,.05)}},
 sudamla:{n:'Su yüzeyi',d:'Suya değen parmak ucu',p(a,o,t,big,c){const os=a.createOscillator(),g=a.createGain(),f=520+(c%5)*35;os.type='sine';os.frequency.setValueAtTime(f*.7,t);os.frequency.exponentialRampToValueAtTime(f*1.6,t+.05);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.12);os.connect(g).connect(o);os.start(t);os.stop(t+.2);nz(a,o,t,.06,.05,'highpass',3000,1);if(big)drop(a,o,t+.12,f*1.4,.15,.2)}},
};
export function playTap(key,vol,big,count){if(!key||key==='off'||!SOUNDS[key])return;const a=ac();if(!a)return;
 const out=a.createGain();out.gain.value=vol==null?.8:vol;out.connect(a.destination);try{SOUNDS[key].p(a,out,a.currentTime+.005,big,count||0)}catch(e){}}

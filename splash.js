/* 물풍선 대작전: 각자 폰으로 최대 6명. 방 정보는 서버에 잠깐만 있고 나가면 지워져요 */
(function(){
const C=SplashCore,$=i=>document.getElementById(i),cv=$('board'),W=800,H=1120,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let x=cv.getContext('2d');
const JUA='Jua,"Noto Sans KR",sans-serif',MAX=6,TC=['#3d8bff','#ff5468','#ffb21e','#2fbf71','#a05cff','#ff7ac0'],MAPN=['🏖️ 바닷가','⛄ 눈 나라','🍭 과자 나라'],ITN=['물줄기 +1','풍선 +1','신발 +1','발차기!','바늘!'],ITI=['💧','🎈','👟','🦶','📌'];
const EMO={go:'같이 가자! 🎈',help:'구해 줘! 🫧',care:'조심해! 💦',gg:'잘했어! 👍',ty:'고마워! 🙏',lol:'아이쿠! 😆'};
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem('splash-'+k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('splash-'+k,JSON.stringify(v))}catch(e){}}};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bk=v=>{v=cl(v);const s=1.7;return 1+(s+1)*Math.pow(v-1,3)+s*Math.pow(v-1,2)};
/* ---------- 소리 ---------- */
let AC=null,mute=store.get('mute',false),bgT=0,bgN=0;
function au(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume()}
function beep(f,d=.12,v=.1,type='triangle',w=0,to){if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
let NB=null;function hiss(d,v,f,w=0){if(!AC||mute)return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=AC.currentTime+w,s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;q.type='bandpass';q.Q.value=.8;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f*.35,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(g);g.connect(AC.destination);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const S={tap:()=>beep(620+Math.random()*80,.05,.07),cnt:()=>beep(660,.12,.1),go:()=>{beep(784,.12,.12);beep(1175,.3,.12,'triangle',.1)},no:()=>beep(200,.1,.06,'square'),put:v=>{beep(300,.12,.13*v,'sine',0,620);beep(820,.06,.05*v,'sine',.07)},pop:v=>{const q=performance.now();if(q-(S.lp||0)<45)return;S.lp=q;hiss(.42,.3*v,2600);beep(420,.16,.13*v,'sine',0,90);beep(1400+Math.random()*500,.07,.05*v,'sine',.05,700)},item:()=>[880,1175,1568].forEach((f,i)=>beep(f,.09,.08,'triangle',i*.05)),trap:()=>{beep(260,.4,.14,'sine',0,900);beep(1200,.2,.05,'sine',.2,1700)},free:()=>[784,1047,1319].forEach((f,i)=>beep(f,.13,.1,'triangle',i*.07)),out:()=>[523,440,349,262].forEach((f,i)=>beep(f,.2,.12,'triangle',i*.12)),ko:()=>{hiss(.2,.2,3200);[784,1047,1319].forEach((f,i)=>beep(f,.16,.12,'triangle',.05+i*.07))},ko2:()=>beep(420,.15,.07,'triangle',0,240),rock:v=>{beep(120,.18,.14*v,'square',0,45)},kick:()=>beep(240,.14,.12,'triangle',0,700),warn:()=>[880,698,880,698].forEach((f,i)=>beep(f,.13,.1,'square',i*.16)),win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>beep(f,.26,.13,'triangle',i*.13)),lose:()=>[440,392,349,330].forEach((f,i)=>beep(f,.32,.1,'triangle',i*.2))};
const MEL=[72,0,76,79,0,76,72,0,74,0,77,81,0,77,74,0,76,0,79,84,0,79,76,0,77,76,74,71,67,0,67,0],BAS=[48,55,52,55,50,57,53,57,52,59,55,59,53,50,55,43],hz=n=>440*2**((n-69)/12);
setInterval(()=>{if(!AC||mute||document.hidden||!M||!G||G.over||V!=='play')return;if(AC.currentTime<bgT-.1)return;if(bgT<AC.currentTime-.3)bgT=AC.currentTime+.05;const n=bgN++,w=bgT-AC.currentTime,f=G.t>C.RISE-8;if(MEL[n%32])beep(hz(MEL[n%32]),.12,.022,'triangle',w);if(n%2===0)beep(hz(BAS[(n>>1)%16]-(0)),.14,.042,'sine',w);if(n%4===0)beep(120,.08,.06,'sine',w,45);if(n%4===2)beep(3400,.03,.011,'square',w);bgT+=f?.115:.145},60);
/* ---------- 접속 ---------- */
let be=null,room=null,pub=false,all={},my=null,M=null,solo=false,busy=false;
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20);
const uid=()=>be?be.uid:'me',now=()=>be&&!solo?be.now():Date.now(),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const mine=c=>D.ref(db,'hockey/sp'+c+'/p/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,'hockey/sp'+c+'/p'))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const o=get();if(o)D.set(mine(c),o).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,'hockey/sp'+c+'/p'),s=>cb(s.val()||{}))},
  update:(c,o)=>D.update(mine(c),o).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:o=>{if(o.wty)D.onDisconnect(D.ref(db,'hockey/lobby/p/'+u+'/wty')).remove();return D.update(lob,{n:nick(),...o}).catch(()=>{})}}}
const fresh=v=>v&&now()-(v.ts||0)<14000;
/* 방에 있는 사람: 들어온 차례대로. 맨 앞사람이 방장 */
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
const playing=()=>!!M&&!ended;
async function enter(code,isPub){solo=false;pub=!!isPub;const old=await be.read(code);const f=Object.values(old).filter(v=>now()-(v.ts||0)<14000);if(f.length>=MAX)throw'full';
 room=code;all={};my={n:nick(),ts:now(),j:now(),pub:pub?1:0,hr:myH,tm:-1,md,mp};if(f.some(v=>v.pub))pub=true;await be.join(code,()=>my,recv);
 try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function leave(){if(room&&be){be.leave(room);be.lob({wty:null,winv:null})}room=null;all={};M=null;G=null;ended=false;setBusy(false);try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
const isBot=u=>/^bot[0-9]$/.test(u);
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){leave();note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(m&&okM(m)&&(!M||m.at>M.at)&&now()<m.at+8000)begin({...m,p:m.p.map((q,i)=>({u:q.u,h:q.h,t:q.t,b:isBot(q.u)?1:0,n:isBot(q.u)?BOTN[i%BOTN.length]:nm0(q.n)}))});if(M&&p.u===uid()&&my&&my.id!==M.id&&me()>=0){my.id=M.id;be.update(room,{id:M.id})}}
 news(f);
 for(const p of f){const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u))){if(!bub[p.u]||bub[p.u].t!==q.t){bub[p.u]={k:q.k,t:q.t,l:performance.now()}}}}
 if(V==='room')drawRoom()}
function okM(m){return typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&Array.isArray(m.p)&&m.p.length===MAX&&m.p.every(p=>p&&typeof p.u==='string'&&[0,1,2,3].includes(p.h)&&(p.t===0||p.t===1))&&(m.md===1||m.p.filter(p=>p.t===0).length===3)&&[0,1,2].includes(m.lv)&&[0,1].includes(m.md)&&[0,1,2].includes(m.mp)}
const bub={};
setInterval(()=>{if(!room||!be||!my)return;my.ts=now();my.n=nick();if(M&&!ended&&me()>=0)my.pe=now()+20000;be.update(room,{ts:my.ts,n:my.n,pe:my.pe||0});if(pub&&isHost()&&!playing())be.lob({wty:{code:room,ts:my.ts,n:folks().length}});else if(pub&&my.ad){be.lob({wty:null})}my.ad=pub&&isHost()&&!playing();if(V==='room')drawRoom()},4000);
/* ---------- 시작 ---------- */
const BOTN=['로봇 깡통','로봇 나사','로봇 삐빅','로봇 태엽','로봇 볼트'];
let myH=store.get('hero',0),lv=store.get('lv',0),md=store.get('md',0),mp=store.get('mp',-1);if(![0,1,2,3].includes(myH))myH=0;if(![0,1,2].includes(lv))lv=0;if(![0,1].includes(md))md=0;if(![-1,0,1,2].includes(mp))mp=-1;
const hrOf=v=>[0,1,2,3].includes(v&&v.hr)?v.hr:0;
/* 편 나누기: 고른 편을 먼저 채우고, 안 고른 사람은 적은 쪽으로 */
function teams(f){const n=[0,0],o=f.map(p=>{const t=p.v&&p.v.tm;if((t===0||t===1)&&n[t]<3){n[t]++;return t}return -1});return o.map(t=>{if(t>=0)return t;const k=n[0]<=n[1]&&n[0]<3?0:1;n[k]++;return k})}
function start(){const f=solo?[{u:'me',n:nick(),v:{hr:myH,tm:0}}]:folks().slice(0,MAX),t=teams(f),p=f.map((q,i)=>({u:q.u,n:q.n,h:hrOf(q.v),t:t[i]}));const seed=Math.floor(Math.random()*4294967295),r=C.rng(seed);
 for(const T of[0,1]){while(p.filter(q=>q.t===T).length<3){const us=p.filter(q=>q.t===T).map(q=>q.h),c=[0,1,2,3].filter(h=>!us.includes(h)),h=c[Math.floor(r()*c.length)];p.push({u:'bot'+p.length,n:BOTN[p.length%BOTN.length],b:1,h,t:T})}}
 const m={id:seed.toString(36)+'w',seed,p,md,mp:mp<0?Math.floor(r()*3):mp,lv:solo?lv:1,at:now()+(solo?900:1700)};my=my||{};
 if(solo)begin(m);else{my.m=m;my.id=m.id;for(const k of['st','in','aw'])my[k]=null;my.pe=now()+60000;be.update(room,{m,id:m.id,st:null,in:null,aw:null,pe:my.pe});be.lob({wty:null});begin(m)}}
function setBusy(b){if(window.TTK)TTK.busy=b}
/* ---------- 한 판의 상태: 방장이 계산해서 보내고, 다른 사람은 받아서 그려요 ---------- */
let G=null,mi=-1,evN=0,view3=null,wasHost=false,lastSt=0,lastEn=0,lastIn=0,lastInS='',acc=0,sq=0,seenQ={},inp={x:0,z:0},px=0,pz=0,pax=0,joy=null,keys={},fxs=[],ghost=[],popT='',popS='',popA=0,ended=false,endT=0,prev='',jig=0,lastC=-1,warned=false;
const me=()=>M?M.p.findIndex(p=>p.u===uid()):-1,ME=()=>G&&mi>=0?G.h[mi]:null;
const away=u=>{const v=all[u];return u!==uid()&&(!fresh(v)||v.aw===1)};
/* 계산하는 사람: 방에 있고 화면을 켜 둔 사람 중 맨 앞 */
const simHost=()=>{if(solo)return true;if(document.hidden)return false;const f=folks().filter(p=>M.p.some(q=>q.u===p.u)&&!(p.u!==uid()&&p.v.aw===1));return!!f.length&&f[0].u===uid()};
function begin(m){if(M&&M.id===m.id)return;M=m;mi=me();G=C.make(m.p.map(p=>({h:p.h,t:p.t,b:p.b})),m.seed,m.lv,m.md,m.mp);G.hum=solo?0:-1;ended=false;endT=0;evN=0;wasHost=false;acc=0;sq=0;seenQ={};fxs=[];ghost=[];popA=0;inp={x:0,z:0};joy=null;prev='';lastC=-1;warned=false;lastRaw='';lastT=0;lastFrom='';if(mi>=0){px=G.h[mi].x;pz=G.h[mi].z}
 setBusy(mi>=0);if(!solo&&mi>=0&&my&&room){my.pe=now()+60000;be.update(room,{pe:my.pe})}view('play');view3.reset();view3.look(5,6,1,true)}
/* 다른 사람 소식 */
function news(f){if(!M||!G||solo)return;for(const p of f){const v=p.v;if(v.id!==M.id||p.u===uid())continue;const k=M.p.findIndex(q=>q.u===p.u);if(k<0)continue;
  if(typeof v.st==='string'&&v.st.length<6000&&(!simHost()||!wasHost)&&v.st!==lastRaw){const t=+v.st.slice(1,v.st.indexOf(','));if((t>=lastT||p.u!==lastFrom&&t>G.t-1.5)){if(C.unpack(G,v.st)){lastRaw=v.st;lastT=t;lastFrom=p.u}}}
  if(typeof v.in==='string'){const a=v.in.split(',').map(Number);if(a.length===5&&a.every(isFinite)){const h=G.h[k];h.nx=C.cl(a[0],-1,1);h.nz=C.cl(a[1],-1,1);h.rp=[C.cl(a[3],0,C.X-1),C.cl(a[4],0,C.Z-1)];if(seenQ[k]==null)seenQ[k]=a[2]>0&&G.t<4?0:a[2];if(a[2]>seenQ[k]){seenQ[k]=a[2];h.wq=.4}}}}}
let lastRaw='',lastT=0,lastFrom='';
function put(o){if(!solo&&room)be.update(room,o)}
function sendIn(f){if(solo||mi<0||!room)return;const q=performance.now(),s=[inp.x.toFixed(1),inp.z.toFixed(1),sq,px.toFixed(2),pz.toFixed(2)].join();if(s===lastInS||!f&&q-lastIn<90)return;lastIn=q;lastInS=s;put({in:s})}
/* ---------- 버튼 하나: 물풍선, 바늘, 구름 물방울 ---------- */
const meAt=h=>({...h,x:px,z:pz,i:h.i});
function press(){const h=ME();if(!h||G.over||now()<M.at)return;if(simHost()){if(!C.press(G,h)){jig=.3;S.no()}else buzz(15);return}
 const c=meAt(h);if(h.tr>0&&!h.out?!h.pin:!C.canDrop(G,c)||ghost.some(g=>g.x===Math.round(px)&&g.z===Math.round(pz))||!h.out&&C.mine(G,h)+ghost.length>=h.bal){jig=.3;S.no();return}
 sq++;buzz(15);if(!(h.tr>0)){ghost.push({i:'g'+sq,x:Math.round(px),z:Math.round(pz),o:mi,t:C.FUSE,r:h.out?1:h.len,vx:0,vz:0,g:0});S.put(1);if(h.out)h.cd=8}sendIn(true)}
function run(dt){const H0=simHost();wasHost=H0&&wasHost;if(H0&&!wasHost){wasHost=true;lastSt=0;for(const h of G.h){h.rp=null}}
 if(!H0){/* 받은 소식 사이를 부드럽게 이어요 */G.t+=dt;for(const b of G.bl){b.t-=dt;if(b.vx||b.vz){const a=Math.round(b.x+Math.sign(b.vx)*.5),c=Math.round(b.z+Math.sign(b.vz)*.5);if(!C.wall(G,a,c)){b.x+=b.vx*dt;b.z+=b.vz*dt}}}G.bl=G.bl.filter(b=>b.t>-.5);for(const w of G.w)w.t-=dt;G.w=G.w.filter(w=>w.t>0);for(const h of G.h){if(h.tr>0)h.tr=Math.max(.05,h.tr-dt);if(h.inv>0)h.inv=Math.max(0,h.inv-dt);if(h.cd>0)h.cd=Math.max(0,h.cd-dt)}return}
 for(let k=0;k<M.p.length;k++){const p=M.p[k],h=G.h[k];if(p.b)continue;const a=!solo&&k!==mi&&away(p.u);if(a!==!!h.b){h.b=a?1:0;h.mx=h.mz=0}if(k===mi){h.b=0;h.mx=inp.x;h.mz=inp.z}else if(!a){h.mx=h.nx||0;h.mz=h.nz||0;if(h.rp){const[X,Z]=h.rp,d=Math.hypot(X-h.x,Z-h.z);if(d<(h.tr>0?.4:1.8)&&(h.out||!C.wall(G,Math.round(X),Math.round(Z)))){h.x=X;h.z=Z}h.rp=null}if(h.wq>0){h.wq-=dt;if(C.press(G,h))h.wq=0}}}
 acc+=dt;let n=0;while(acc>=C.DT&&n<40){C.step(G,C.DT);acc-=C.DT;n++}if(n>=40)acc=0;
 const q=performance.now();if(!solo&&!G.sent&&(q-lastSt>160||G.en!==lastEn&&q-lastSt>70)){lastSt=q;lastEn=G.en;if(G.over)G.sent=1;put({st:C.pack(G)})}}
/* ---------- 일어난 일: 소리, 글자 ---------- */
const nm=s=>s.length>9?s.slice(0,8)+'…':s,hn=i=>i>=0&&M.p[i]?nm(M.p[i].n):'';
function say(a,b,c){popT=a;popS=b||'';popC=c||'#fff';popA=1.9}let popC='#fff';
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const near=(X,Z)=>{const h=ME();return h?Math.max(.25,1-Math.hypot(h.x-X,h.z-Z)/11):.5};
function happen(e){const k=e[1],h=ME(),mt=h?h.t:-1;view3.fx(e,G);
 if(k==='x'){S.pop(near(e[2],e[3]));if(h&&Math.hypot(h.x-e[2],h.z-e[3])<3)view3.shake(.32)}
 else if(k==='b'){if(e[4]!==mi)S.put(.35);else if(simHost())S.put(1)}
 else if(k==='k'){S.kick()}
 else if(k==='i'){const o=G.h[e[2]];if(e[2]===mi){S.item();fxs.push({x:o.x,z:o.z,s:ITI[e[3]]+' '+ITN[e[3]],t:0,c:'#ffe14d',z0:34})}}
 else if(k==='t'){const o=G.h[e[2]];if(e[2]===mi){S.trap();buzz([60,40,60]);view3.shake(.5);say('물방울에 갇혔어요!',h.pin>0?'📌 버튼을 누르면 바늘로 나와요':M.md?'누가 톡 치기 전에… 두근두근':'같은 편이 톡 치면 살아나요','#8fe6ff')}else{S.put(.6);if(o.t===mt)say(hn(e[2])+' 갇혔어요!','가서 톡 건드려 구해 줘요','#ffe14d');else if(e[3]===mi){S.ko();say('가뒀다!','다가가서 톡 터뜨려요','#7dffab')}}}
 else if(k==='f'){if(e[2]===mi||e[3]===mi){S.free();say(e[2]===e[3]?'바늘로 톡! 나왔어요':e[2]===mi?hn(e[3])+' 덕분에 살았다!':hn(e[2])+' 구했다!','','#7dffab')}else S.free()}
 else if(k==='o'){if(e[2]===mi){S.out();buzz(180);view3.shake(1);say('앗, 퐁!','이제 구름이 됐어요. 물방울을 떨어뜨려요','#ff9aa5')}else if(e[3]===mi){S.ko();buzz(50);say('퐁! 잡았다',hn(e[2]),'#ffe14d')}else S.ko2()}
 else if(k==='r')S.rock(.4)}
/* ---------- 글자와 버튼 ---------- */
function rr(X,Y,w,h,r,c){x.fillStyle=c;x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();x.fill()}
function txt(s,X,Y,z,c='#fff',o=0,al='center',oc='#1c2450'){x.font=`400 ${z}px ${JUA}`;x.textAlign=al;x.textBaseline='middle';if(o){x.lineWidth=o;x.strokeStyle=oc;x.lineJoin='round';x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y)}
function fit(s,X,Y,z,w,c,o,al,oc){x.font=`400 ${z}px ${JUA}`;const m=x.measureText(s).width;if(m>w)z*=w/m;txt(s,X,Y,z,c,o,al,oc)}
const BT={x:664,y:972,r:98},IMG={};
function btn(h,dt){jig=Math.max(0,jig-dt);const o=!!h.out,tr=!o&&h.tr>0,left=o?(h.cd<=0?1:0):tr?h.pin:Math.max(0,h.bal-C.mine(G,h)-ghost.length),ok=left>0,j=jig>0?Math.sin(jig*70)*6:0;x.save();x.translate(BT.x+j,BT.y);const z=ok&&tr?1+Math.sin(performance.now()/90)*.07:1;x.scale(z,z);x.fillStyle='#0004';x.beginPath();x.arc(0,9,BT.r+6,0,7);x.fill();x.fillStyle=ok?'#fff':'#dfe3f0';x.beginPath();x.arc(0,0,BT.r+7,0,7);x.fill();
 const g=x.createRadialGradient(-28,-34,8,0,0,BT.r);const c=!ok?['#a9b2cc','#7b84a4']:tr?['#ffe98a','#f0a020']:o?['#ffffff','#9fc6ee']:['#8fe6ff','#1e8fe8'];g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.beginPath();x.arc(0,0,BT.r,0,7);x.fill();
 if(!tr&&!o){x.fillStyle=ok?'#1673c8':'#69718e';x.beginPath();x.moveTo(0,-BT.r+2);x.lineTo(-15,-BT.r-20);x.lineTo(15,-BT.r-20);x.fill();x.fillStyle='#ffffffcc';x.beginPath();x.ellipse(-36,-44,19,11,-.7,0,7);x.fill()}
 txt(tr?'📌':o?'💧':'💦',0,-10,74);txt(o?(h.cd>0?Math.ceil(h.cd)+'초':'떨어뜨리기'):tr?(h.pin?'바늘!':'기다려요'):'놓기',0,54,o?28:36,'#fff',8);
 if(!o&&!tr){x.fillStyle='#fff';x.beginPath();x.arc(74,-74,30,0,7);x.fill();txt(left,74,-72,40,ok?'#1673c8':'#8a90a8')}x.restore()}
function face(o,X,Y,r,mt){const im=IMG[o.h+'_'+o.t],I=o.i===mi;x.fillStyle=I?'#ffe14d':'#fff';x.beginPath();x.arc(X,Y,r+6,0,7);x.fill();x.save();x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle=TC[o.t];x.fill();x.clip();x.globalAlpha=o.out?.35:1;if(im&&im.complete&&im.width)x.drawImage(im,im.width*.08,0,im.width*.84,im.width*.84,X-r*1.1,Y-r*1.05,r*2.2,r*2.2);x.restore();x.globalAlpha=1;if(o.out)txt('☁️',X,Y+2,r*1.25);else if(o.tr>0){x.fillStyle='rgba(90,215,255,.55)';x.beginPath();x.arc(X,Y,r,0,7);x.fill();txt(Math.ceil(o.tr),X,Y+2,r*1.2,'#fff',8)}}
function hud(dt){const h=ME(),mt=h?h.t:0;x.clearRect(0,0,W,H);const P=(X,y,Z)=>{const p=view3.proj(X,y,Z);return{x:p.x*W,y:p.y*H}};
 for(const o of G.h){const g=view3.at(o.i);if(!g)continue;const I=o.i===mi,p=P(g.x,o.out?2.75:1.75,g.z);if(o.out){if(I)txt('나',p.x,p.y,24,'#fff',6);continue}
  if(I){const b=Math.sin(performance.now()/170)*4;x.fillStyle='#fff';x.strokeStyle='#1c2450';x.lineWidth=6;x.lineJoin='round';x.beginPath();x.moveTo(p.x-13,p.y-14+b);x.lineTo(p.x+13,p.y-14+b);x.lineTo(p.x,p.y+3+b);x.closePath();x.stroke();x.fill()}else fit(hn(o.i),p.x,p.y-6,19,96,M.md?'#fff':o.t===mt?'#cfe6ff':'#ffd3d9',5,'center',M.md||o.t===mt?'#1c2450':'#6a1428');
  if(o.tr>0){const q=P(g.x,.9,g.z);x.strokeStyle='#ffffffcc';x.lineWidth=7;x.beginPath();x.arc(q.x,q.y,41,-1.57,-1.57+6.283*cl(o.tr/C.TRAP));x.stroke();if(!I){const b=1+Math.sin(performance.now()/120)*.08;txt(!M.md&&o.t===mt?'구해 줘!':'톡!',q.x,q.y-66,30*b,!M.md&&o.t===mt?'#ffe14d':'#7dffab',8)}}
  const e=bub[M.p[o.i].u];if(e&&performance.now()-(e.l||0)<2600){x.font=`400 25px ${JUA}`;const w=x.measureText(EMO[e.k]).width+26,X=cl(p.x,w/2+6,W-w/2-6);rr(X-w/2,p.y-66,w,42,18,'#fff');txt(EMO[e.k],X,p.y-44,25,'#23306b')}}
 for(const f of fxs){f.t+=dt;const p=P(f.x,1.9+f.t*1.2,f.z);x.globalAlpha=cl((1.1-f.t)*3);txt(f.s,cl(p.x,100,700),p.y,f.z0*(f.t<.12?.7+f.t*4:1.12),f.c,8);x.globalAlpha=1}fxs=fxs.filter(f=>f.t<1.1);
 /* 위쪽 띠 */rr(8,8,784,86,30,'#17306acc');const L=Math.max(0,Math.ceil(C.RISE-G.t)),A=M.md?G.h.slice(0,3):G.h.filter(o=>o.t===mt),B=M.md?G.h.slice(3):G.h.filter(o=>o.t!==mt);A.forEach((o,k)=>face(o,52+k*82,51,31,mt));B.forEach((o,k)=>face(o,748-k*82,51,31,mt));
 rr(296,16,208,70,24,L>0?'#0c1c48':'#c2304a');if(L>0){txt(`${L/60|0}:${String(L%60).padStart(2,'0')}`,400,54,48,L<=10?'#ff9aa5':'#fff')}else txt('🐚 쿵쿵!',400,53,38);
 if(L<=5&&L>0&&L!==lastC&&!G.over){lastC=L;S.cnt()}if(L<=0&&!warned&&!G.over){warned=true;S.warn();say('조개 바위가 떨어져요!','가운데로 피해요','#ffb0ff')}
 if(h){/* 내 힘 */const K=[h.len,h.bal,h.spd,h.kick,h.pin].map((n,i)=>[i,n]).filter(a=>a[0]<3||a[1]>0);let X=20;for(const[i,n]of K){const w=i===3?58:92;rr(X,1058,w,48,20,'#17306acc');txt(ITI[i],X+28,1083,30);if(i!==3)txt(n>=C.MX[C.IT[i]]&&i<3?'끝':n,X+66,1084,n>=C.MX[C.IT[i]]&&i<3?25:32,'#fff');X+=w+7}
  btn(h,dt);if(joy){x.globalAlpha=.35;x.fillStyle='#fff';x.beginPath();x.arc(joy.x,joy.y,88,0,7);x.fill();x.globalAlpha=.95;x.beginPath();x.arc(joy.x+joy.dx*58,joy.y+joy.dy*58,42,0,7);x.fill();x.globalAlpha=1}else if(G.t<8&&!h.out){x.globalAlpha=.85;txt('👆 끌어서 걷기',210,985,36,'#fff',9);x.globalAlpha=1}}
 const wait=(M.at-now())/1000;if(wait>0&&!G.over){x.fillStyle='rgba(15,30,80,.28)';x.fillRect(0,0,W,H);const e=bk((1.7-wait)/.35);x.save();x.translate(400,470);x.scale(e,e);txt('준비!',0,0,120,'#fff',22);x.restore();txt(MAPN[M.mp]+' · '+(M.md?'각자 대결':'3대3 편 대결'),400,580,40,'#ffe14d',10)}
 else if(G.t<1.3){const e=bk(G.t/.25);x.globalAlpha=cl((1.3-G.t)*3);x.save();x.translate(400,470);x.scale(e,e);txt('시작!',0,0,140,'#ffe14d',24);x.restore();x.globalAlpha=1}
 if(popA>0&&!G.over){popA-=dt;x.globalAlpha=cl(popA*2.5);const e=.7+.3*bk((1.9-popA)/.25);fit(popT,400,866,52*e,470,popC,12);if(popS)fit(popS,400,912,28,440,'#fff',8);x.globalAlpha=1}
 if(G.over){const w=G.win===mt&&h,t=endT;x.fillStyle=`rgba(15,30,80,${Math.min(.45,t*.6)})`;x.fillRect(0,0,W,H);const e=bk(t/.5);x.save();x.translate(400,480);x.scale(e,e);txt(G.win===-2?'비겼어요!':w?'이겼다!':'아깝다!',0,0,140,w?'#ffe14d':'#cfe2ff',26);x.restore();if(t>.6&&G.win>=0)txt(M.md?hn(G.win)+' 1등!':(w?'우리 편':'상대 편')+'이 끝까지 남았어요',400,590,40,'#fff',9)}}
/* ---------- 매 순간 ---------- */
let lt=performance.now();
function frame(q){requestAnimationFrame(frame);const dt=Math.min(1,(q-lt)/1000);lt=q;if(V!=='play'||!M||!G||!view3||document.hidden)return;tick(dt,q);view3.draw();hud(Math.min(dt,.1))}
function tick(dt,q){const h=ME(),d=Math.min(dt,.1),on=now()>=M.at;
 let dx=0,dz=0;if(joy){dx=joy.dx;dz=joy.dy}const kx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),kz=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(kx||kz){dx=kx;dz=kz}inp.x=dx;inp.z=dz;
 /* 내 친구는 기다리지 않고 바로 움직여요 */const mineSim=simHost();if(h&&on&&!mineSim&&!G.over){const st=(h.out?2:h.tr>0?1:0)+'';if(st!==prev){prev=st;if(st!=='0'&&Math.hypot(h.x-px,h.z-pz)>.9){px=h.x;pz=h.z}}const c={...h,x:px,z:pz,ax:pax};let r=d;while(r>0){const s=Math.min(r,C.DT);C.walk(G,c,dx,dz,s);r-=s}px=c.x;pz=c.z;pax=c.ax;h.a=c.a;const e=Math.hypot(h.x-px,h.z-pz);if(e>2.6){px=h.x;pz=h.z}else if(!dx&&!dz&&e>.45){px+=(h.x-px)*Math.min(1,d*3);pz+=(h.z-pz)*Math.min(1,d*3)}}
 if(on){run(dt);if(!solo&&!mineSim)sendIn();else if(!solo&&mi>=0&&h){px=h.x;pz=h.z}}
 if(h&&simHost()){px=h.x;pz=h.z}
 for(const e of G.ev)if(e[0]>evN){evN=e[0];happen(e)}
 for(const g of ghost)g.g+=dt;ghost=ghost.filter(g=>g.g<.9&&!C.balAt(G,g.x,g.z));
 const sx=h?h.x:0,sz=h?h.z:0;if(h&&!simHost()){h.x=px;h.z=pz}view3.sync(G,d,q/1000,mi,ghost);view3.look(h?h.x:5,h?h.z:6,d,false,G.over?.94:1);if(h&&!simHost()){h.x=sx;h.z=sz}
 if(G.over){if(!endT)S[h&&G.win===h.t?'win':'lose']();endT+=dt;if(endT>2.8&&!ended){ended=true;setBusy(false);finish()}}}
/* 화면을 끄면 다른 친구가 이어서 계산해요 */
document.addEventListener('visibilitychange',()=>{keys={};joy=null;if(!room||!be||!my)return;if(document.hidden){if(M&&G&&!ended&&wasHost)put({st:C.pack(G),aw:1});else put({aw:1});wasHost=false}else{my.ts=now();wasHost=false;let b=null,bt=G?G.t:0;for(const p of folks())if(p.u!==uid()&&M&&p.v.id===M.id&&typeof p.v.st==='string'){const t=+p.v.st.slice(1,p.v.st.indexOf(','));if(t>bt){bt=t;b=p.v.st}}if(b&&G)C.unpack(G,b);lt=performance.now();setTimeout(()=>put({aw:null,ts:now()}),b?400:0)}});
/* ---------- 누르기 ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};let pid=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();if(V!=='play'||!M)return;const p=pos(e);if(Math.hypot(p.x-BT.x,p.y-BT.y)<BT.r+22){press();return}if(pid!=null)return;pid=e.pointerId;joy={x:p.x,y:p.y,dx:0,dy:0};try{cv.setPointerCapture(pid)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!joy)return;const p=pos(e),dx=p.x-joy.x,dy=p.y-joy.y,l=Math.hypot(dx,dy);if(l<14){joy.dx=joy.dy=0;return}const m=Math.min(1,l/70);joy.dx=dx/l*m;joy.dy=dy/l*m;if(l>130){joy.x=p.x-dx/l*130;joy.y=p.y-dy/l*130}});
const upp=e=>{if(e.pointerId!==pid)return;pid=null;joy=null};cv.addEventListener('pointerup',upp);cv.addEventListener('pointercancel',upp);cv.addEventListener('contextmenu',e=>e.preventDefault());
const KM={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d'};
addEventListener('keydown',e=>{if(V!=='play'||document.getElementById('ttkInv')||document.getElementById('ttkNk'))return;const k=KM[e.code]||e.key;if(/^Arrow|^[wasd]$/.test(k)){e.preventDefault();keys[k]=1}else if(k===' '||k==='Enter'){e.preventDefault();if(!e.repeat){au();press()}}});
addEventListener('keyup',e=>{const k=KM[e.code]||e.key;delete keys[k]});addEventListener('blur',()=>{keys={}});
/* ---------- 화면 (첫 화면 · 방 · 결과) ---------- */
let V='menu';const ov=$('ov');
function view(v){V=v;ov.classList.toggle('on',v!=='play');document.body.classList.toggle('ptPlay',v==='play');$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function note(s){const e=$('nst');if(e)e.textContent=s||''}
const PH=[];
function photos(){if(PH.length)return;for(let i=0;i<4;i++)PH.push(view3.photo(i,0));for(let i=0;i<4;i++)for(let t=0;t<6;t++){const im=new Image();im.src=t?view3.photo(i,t,120,136):PH[i];IMG[i+'_'+t]=im}}
const heroes=()=>`<div class="hs">${C.H.map((h,i)=>`<button type="button" data-h="${i}" class="${i===myH?'on':''}"><img src="${PH[i]}" alt=""><b>${h.n}</b><i>${h.r}</i></button>`).join('')}</div><p class="hd">${C.H[myH].d}</p>`;
function bindH(re){ov.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{au();S.tap();myH=+b.dataset.h;store.set('hero',myH);if(room&&my){my.hr=myH;be.update(room,{hr:myH})}re()})}
const opts=()=>`<div class="lv">${['👫 3대3 편 대결','⚡ 각자 대결'].map((t,i)=>`<button type="button" data-md="${i}" class="${i===md?'on':''}">${t}</button>`).join('')}</div><div class="lv mp">${['🎲 아무 데나',...MAPN].map((t,i)=>`<button type="button" data-mp="${i-1}" class="${i-1===mp?'on':''}">${t}</button>`).join('')}</div>`;
function bindO(re){ov.querySelectorAll('[data-md],[data-mp]').forEach(b=>b.onclick=()=>{au();S.tap();if(b.dataset.md!=null){md=+b.dataset.md;store.set('md',md)}else{mp=+b.dataset.mp;store.set('mp',mp)}if(room&&my){my.md=md;my.mp=mp;be.update(room,{md,mp});all={...all,[uid()]:{...(all[uid()]||{}),...my}}}re()})}
const keep=f=>()=>{const t=ov.querySelector('.card').scrollTop;f();ov.querySelector('.card').scrollTop=t};
function drawMenu(){photos();ov.innerHTML=`<div class="card"><h2>🎈 물풍선 대작전</h2><p>물풍선을 놓고 얼른 피해요!<br>물줄기로 상대를 가두고 톡 터뜨려요.</p>
<h3>내 친구 고르기</h3>${heroes()}
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b" id="mQuick" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">⚡ 아무나 바로 하기</button><button class="b gray" id="mSolo" type="button">🤖 로봇이랑 하기</button><div class="lv">${['쉬움','보통','어려움'].map((t,i)=>`<button type="button" data-lv="${i}" class="${i===lv?'on':''}">${t}</button>`).join('')}</div>${opts()}<p class="st" id="nst"></p>
<p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<div class="tipbox">👆 <b>끌면</b> 걷고, 💦 버튼으로 물풍선을 놓아요.<br>📦 상자를 부수면 힘이 나와요.<br>🫧 갇힌 우리 편은 <b>톡</b> 건드려 구해 줘요.</div></div>`;
 bindH(keep(drawMenu));bindO(keep(drawMenu));ov.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{lv=+b.dataset.lv;store.set('lv',lv);ov.querySelectorAll('[data-lv]').forEach(q=>q.classList.toggle('on',q===b))});
 $('mFriend').onclick=()=>make(false);$('mQuick').onclick=quick;$('mSolo').onclick=()=>{au();solo=true;room=null;start()};bindNick()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room&&my){my.n=n;be.update(room,{n})}}):note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();note('연결하는 중…');try{await net();await f()}catch(e){room=null;note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑 연습은 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(isPub){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),o=await be.read(c);if(!Object.values(o).some(fresh)){await enter(c,isPub);return}}throw 0})}
function quick(){return guard(async()=>{const L=await be.lobby(),a=[];for(const u in L){const v=L[u],q=v&&v.wty;if(u!==uid()&&q&&now()-q.ts<13000&&q.n<MAX&&!(TTK.isBlocked&&TTK.isBlocked(u)))a.push(q)}a.sort((p,q)=>q.n-p.n);for(const q of a){try{await enter(String(q.code),true);return}catch(e){}}const c=code5();await enter(c,true)})}
let sig='';
function drawRoom(force){photos();const f=folks(),host=isHost(),n=f.length,others=f.filter(p=>p.u!==uid()),hv=f[0]&&f[0].v||{},Md=host?md:hv.md===1?1:0,Mp=host?mp:[0,1,2].includes(hv.mp)?hv.mp:-1,tm=teams(f);let m2=null;for(const p of f)if(p.v.m&&okM(p.v.m)&&typeof p.v.pe==='number'&&p.v.pe>now())m2=p.v.m;
 const wait=m2?!m2.p.some(p=>p.u===uid()):others.some(p=>typeof p.v.pe==='number'&&p.v.pe>now()+500);const people=(window.TTK&&TTK.people?TTK.people():[]).filter(p=>!f.some(q=>q.u===p.u)),fr=(window.TTK&&TTK.friends?TTK.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map((p,i)=>[p.u,p.n,hrOf(p.v),tm[i]]),myH,host,wait,Md,Mp,people.map(p=>p.u+p.n),fr,pub,Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const top=ov.querySelector('.card')?ov.querySelector('.card').scrollTop:0;
 const li=p=>{if(!p)return'<li class="em"><span>🤖 로봇</span></li>';const nf=p.u!==uid()&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li><img src="${PH[hrOf(p.v)]}" alt=""><span>${f[0]===p?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐'}</button>`:''}</li>`};
 const slot=T=>{const g=f.map((p,i)=>[p,tm[i]]).filter(a=>a[1]===T).map(a=>a[0]);return`<div class="tm t${T}"><h4>${T?'🔴 빨강 편':'🔵 파랑 편'}</h4><ul class="slots">${[0,1,2].map(k=>li(g[k])).join('')}</ul>${tm[f.findIndex(p=>p.u===uid())]===T?'':`<button type="button" class="mv" data-tm="${T}" ${g.length>2?'disabled':''}>이쪽으로 가기</button>`}</div>`};
 const each=`<div class="tm t0"><h4>⚡ 각자 대결</h4><ul class="slots">${[0,1,2].map(k=>li(f[k])).join('')}</ul></div><div class="tm t0"><h4>&nbsp;</h4><ul class="slots">${[3,4,5].map(k=>li(f[k])).join('')}</ul></div>`;
 const on=new Set(people.map(p=>p.u)),row=(p,isF)=>`<li><span>${on.has(p.u)?'🟢':'⚪'} ${isF?'⭐ ':''}${esc(p.n)}</span>${on.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 const inv=fr.sort((a,b)=>on.has(b.u)-on.has(a.u)).map(p=>row(p,1)).concat(people.filter(p=>!fr.some(q=>q.u===p.u)).slice(0,12).map(p=>row(p,0))).join('');
 ov.innerHTML=`<div class="card room"><h2>${pub?'⚡ 바로 하기 방':'👫 친구 방'} <small>${n}/${MAX}명</small></h2><div class="tms">${Md?each:slot(0)+slot(1)}</div>
 ${host?opts():`<p class="mini">${Md?'⚡ 각자 대결':'👫 3대3 편 대결'} · ${Mp<0?'🎲 아무 데나':MAPN[Mp]}</p>`}
 ${wait?'<p class="st">지금 한 판 하는 중이에요. 끝나면 같이 시작해요!</p>':host?`<button class="b" id="go" type="button">▶ 시작!</button><p class="mini">빈자리는 로봇이 채워 줘요</p>`:`<p class="st">👑 ${esc(f[0]?f[0].n:'')}님이 시작하면 바로 해요</p>`}
 <button class="b kk" id="kk" type="button">💬 카톡으로 친구 부르기</button><p class="st" id="nst"></p>
 <h3>내 친구</h3>${heroes()}<h3>⭐ 친구와 지금 접속한 사람</h3><ul class="inv">${inv||'<li class="none">아직 없어요. 카톡으로 불러 보세요. 같이 한 사람에게 친구 신청을 하면 여기에 남아요.</li>'}</ul>
 <p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p><button class="b gray" id="out" type="button">나가기</button></div>`;ov.querySelector('.card').scrollTop=top;
 if($('go'))$('go').onclick=()=>{au();start()};bindH(()=>drawRoom(true));bindO(()=>drawRoom(true));ov.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{my.tm=+b.dataset.tm;be.update(room,{tm:my.tm});all={...all,[uid()]:{...(all[uid()]||{}),...my}};drawRoom(true)});$('out').onclick=leave;$('kk').onclick=kakao;bindNick();bindF(ov)}
const asked={};
function ask1(k,ms){asked[k]=1;setTimeout(()=>{delete asked[k];if(V==='room')drawRoom()},ms)}
function bindF(r){r.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.fr,'req',b.dataset.n);b.disabled=true;b.textContent='신청함';ask1('f'+b.dataset.fr,60000)});
 r.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ask1('i'+b.dataset.iv,15000);b.disabled=true;b.textContent='부르는 중…';invite(b.dataset.iv)});
 r.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.cm,'come',b.dataset.n);ask1('c'+b.dataset.cm,60000);b.disabled=true;b.textContent='보냈어요'})}
const invite=u=>be.lob({winv:{to:u,code:room,ts:now()}});
async function kakao(){const url='https://ttokttokgame.com/splash.html?room='+room,t='물풍선 대작전 하자! 🎈 누르면 바로 내 방으로 들어와요';try{if(navigator.share){await navigator.share({title:'물풍선 대작전',text:t,url});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+url);note('주소를 복사했어요. 카톡에 붙여넣어 보내 주세요.')}catch(e){note('주소창의 주소를 복사해서 보내 주세요.')}}
let wins=store.get('wins',0);
const FACT=['물방울이 동그란 까닭은 물 알갱이끼리 서로 잡아당기는 힘(표면장력) 때문이에요.','물풍선을 바늘로 톡 터뜨리면 고무는 아주 빨리 벗겨지고, 물은 잠깐 풍선 모양 그대로 남아요.','오리는 꼬리 쪽에서 나오는 기름을 깃털에 발라서 물에 젖지 않아요.','펭귄은 날지 못하지만 물속에서는 날개로 헤엄쳐 아주 빠르게 움직여요.','하마는 물을 좋아하지만 헤엄보다는 물 바닥을 걷거나 뛰어다녀요.','문어는 심장이 세 개이고 피가 파란색이에요.','조개껍데기는 조개가 바닷물 속 칼슘으로 스스로 만든 집이에요.','물이 얼면 부피가 커져요. 그래서 꽉 찬 물병을 얼리면 부풀어요.'];
function finish(){const h=ME(),mt=h?h.t:-1,w=G.win===mt,al=o=>o.out?o.out:9999,sc=o=>o.k*3+o.sv*2+o.bx*.15,od=G.h.slice().sort((a,b)=>M.md?(b.t===G.win)-(a.t===G.win)||al(b)-al(a)||sc(b)-sc(a):sc(b)-sc(a));if(w&&h){wins++;store.set('wins',wins)}const id=M.id;setTimeout(()=>{if(!M||M.id!==id)return;V='end';document.body.classList.remove('ptPlay');$('emoBar').hidden=solo;ov.classList.add('on');
 const best=M.md?null:od.filter(o=>o.t===G.win)[0],row=(o,k)=>{const p=M.p[o.i],nf=!p.b&&o.i!==mi&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li class="${o.i===mi?'me':''}">${M.md?`<b>${k+1}</b>`:''}<img src="${IMG[o.h+'_'+o.t].src}" alt=""><span>${o===best?'👑 ':''}${esc(p.n)}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}">⭐</button>`:''}<i>${o.k} · ${M.md?'':o.sv+' · '}${o.bx}</i></li>`},side=T=>`<div class="tm t${T}"><h4>${T===mt?'우리 편':mt<0?(T?'빨강 편':'파랑 편'):'상대 편'}</h4><ul class="fin">${od.filter(o=>o.t===T).map(row).join('')}</ul></div>`,a=mt<0?0:mt,r=od.findIndex(o=>o.i===mi)+1;
 ov.innerHTML=`<div class="card"><h2>${G.win===-2?'🤝 비겼어요!':w?'🏆 이겼다!':M.md&&r?r+'등! 다시 해 봐요':'아깝다! 다시 해 봐요'}</h2><p class="mini">${M.md?'잡기 · 부순 상자':'잡기 · 구하기 · 부순 상자'}</p><div class="one">${M.md?`<div class="tm t0"><ul class="fin">${od.map(row).join('')}</ul></div>`:side(a)+side(1-a)}</div>
 ${solo?`<button class="b" id="again" type="button">↻ 한 판 더</button><button class="b" id="toF" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">👫 친구랑 하기</button><button class="b gray" id="out" type="button">친구 · 놀이터 바꾸기</button>`:'<button class="b" id="again" type="button">🎮 한 판 더 (방으로)</button><button class="b kk" id="kk" type="button">💬 친구 더 부르기</button><button class="b gray" id="out" type="button">나가기</button>'}<p class="st" id="nst"></p>
 ${solo&&w&&lv<2?`<p class="mini">이제 <b>${['보통','어려움'][lv]}</b>에 도전해 볼까요?</p>`:''}<div class="tipbox">🏆 지금까지 승리 ${wins}번<br>💡 ${FACT[Math.floor(Math.random()*FACT.length)]}</div><div class="endad"><p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="endAd"></div></div></div>`;
 bindF(ov);$('again').onclick=()=>{au();if(solo){M=null;start()}else{M=null;G=null;ended=false;if(my)my.pe=0;be.update(room,{pe:0,st:null,in:null});view('room')}};if($('toF'))$('toF').onclick=()=>{solo=false;M=null;G=null;view('menu');make(false)};if($('kk'))$('kk').onclick=kakao;$('out').onclick=()=>{if(solo){solo=false;M=null;G=null;view('menu')}else leave()};
 const q=$('endAd');if(q)q.innerHTML='<iframe title="쿠팡 추천 상품" src="cp-banner.html?w=300&h=150" width="300" height="150" frameborder="0" scrolling="no" style="border:0;max-width:100%"></iframe>'},300)}
/* ---------- 정해진 말 ---------- */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');
$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]={...q,l:performance.now()};be.update(room,{q});S.tap()};
/* ---------- 나머지 ---------- */
$('snd').onclick=()=>{au();mute=!mute;store.set('mute',mute);$('snd').textContent=mute?'🔇':'🔊'};$('snd').textContent=mute?'🔇':'🔊';
$('fsBtn').onclick=()=>{const b=$('boardBox'),on=!b.classList.contains('fs');b.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';try{on?b.requestFullscreen&&b.requestFullscreen().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.__sp={C,get M(){return M},get G(){return G},get V(){return V},get mi(){return mi},get room(){return room},folks,simHost,tick,hud,press,setKeys(k){keys=k},get view3(){return view3},start,finish,pxz:()=>[px,pz],get ghost(){return ghost},setM(a,b,c){md=a;mp=b;if(c!=null)lv=c}};
view3=Splash3D($('gl'));if(!view3){ov.innerHTML='<div class="card"><h2>화면을 그릴 수 없어요</h2><p>이 기기나 인터넷 앱이 입체 화면을 지원하지 않아요. 다른 브라우저로 열어 주세요.</p></div>';return}
view('menu');requestAnimationFrame(frame);
window.__splashInvite=(u,n)=>{if(!room||V!=='room')return false;invite(u);ask1('i'+u,15000);note((n||'친구')+'님을 불렀어요.');return true};
const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');
if(rq.length===5)guard(()=>enter(rq,false));else if(iu)make(false).then(()=>{if(room){invite(iu);ask1('i'+iu,20000);note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}});
})();

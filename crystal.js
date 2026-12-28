/* 수정탑 대작전 3대3: 각자 폰으로 최대 6명. 방 정보는 서버에 잠깐만 있고 나가면 지워져요 */
(function(){
const C=CrystalCore,$=i=>document.getElementById(i),cv=$('board'),W=800,H=1120,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let x=cv.getContext('2d');
const COL=['#ff5d6c','#3d8bff','#ffb21e','#2fbf71','#a05cff','#ff7ac0'],JUA='Jua,"Noto Sans KR",sans-serif',MAX=6;
const EMO={go:'같이 가자! ⚔️',help:'도와줘! 🆘',back:'물러나! 🏃',tur:'거북 잡자! 🐢',gg:'잘했어! 👍',ty:'고마워! 🙏'};
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem('crystal-'+k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('crystal-'+k,JSON.stringify(v))}catch(e){}}};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bk=v=>{v=cl(v);const s=1.7;return 1+(s+1)*Math.pow(v-1,3)+s*Math.pow(v-1,2)};
/* ---------- 소리 ---------- */
let AC=null,mute=store.get('mute',false),bgT=0,bgN=0;
function au(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume()}
function beep(f,d=.12,v=.1,type='triangle',w=0,to){if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const S={tap:()=>beep(620+Math.random()*80,.05,.07),good:()=>{beep(880,.09,.1);beep(1320,.12,.08,'triangle',.06)},bad:()=>{beep(170,.2,.14,'square',0,90);beep(1500,.09,.05,'sine')},cnt:()=>beep(660,.12,.1),go:()=>{beep(784,.12,.12);beep(1175,.3,.12,'triangle',.1)},win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.22,.11,'triangle',i*.1)),bonk:()=>{beep(900,.16,.16,'square',0,220);beep(2100,.1,.07,'sine',.03,1300)},skill:(h,u,v)=>{if(h===0){beep(u?90:140,.4,.2*v,'square',0,40);if(u)beep(60,.5,.22*v,'sine',.05,34)}else if(h===1){if(u)for(let i=0;i<4;i++)beep(1400-i*90,.22,.08*v,'triangle',i*.14,260);else beep(500,.22,.14*v,'sawtooth',0,1900)}else if(h===2){beep(900,.12,.12*v,'triangle',0,2300);if(u)for(let i=0;i<6;i++)beep(1500+i*120,.06,.1*v,'square',i*.16)}else{for(let i=0;i<(u?6:3);i++)beep([880,1175,1320,1568,1760,2093][i],.24,.09*v,'sine',i*.07)}},hit:(h,v)=>{const q=performance.now();if(q-(S.lh||0)<55)return;S.lh=q;h===1?beep(760,.07,.06*v,'triangle',0,320):h===3?beep(1250,.09,.05*v,'sine',0,700):beep(h?420:230,.07,.09*v,'square',0,110)},no:()=>beep(200,.1,.06,'square'),heal:()=>{beep(988,.14,.06,'sine');beep(1319,.18,.06,'sine',.09)},tower:()=>{beep(110,.25,.2,'square',0,45);beep(1700,.12,.06,'sine',0,300)},down:()=>[523,440,349,262].forEach((f,i)=>beep(f,.2,.12,'triangle',i*.12)),ko:()=>{beep(180,.16,.16,'square',0,80);[784,1047,1319].forEach((f,i)=>beep(f,.16,.12,'triangle',.06+i*.07))},ko2:g=>beep(g?880:330,.16,.07,'triangle'),boom:()=>{beep(80,.7,.28,'square',0,28);beep(300,.4,.12,'sawtooth',.03,60)},lvl:()=>[659,880,1175].forEach((f,i)=>beep(f,.14,.09,'triangle',i*.06)),win2:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>beep(f,.26,.13,'triangle',i*.13)),lose:()=>[440,392,349,330].forEach((f,i)=>beep(f,.32,.1,'triangle',i*.2)),morph:()=>{beep(320,.22,.12,'sine',0,1100);beep(1500,.12,.06,'triangle',.16)},hint:()=>{beep(1250,.16,.08,'sine',0,1750);beep(1750,.2,.07,'sine',.18,1250)},beat:v=>{beep(72,.13,.12+.2*v,'sine',0,48);beep(66,.13,.09+.15*v,'sine',.17,44)},wh:(v,d)=>{beep(1500,.2,.13*v,'sine',0,2300);beep(2300,.3,.13*v,'sine',.22,1400)}};
const MEL=[69,72,76,72,69,76,74,72,67,71,74,71,67,74,72,71,65,69,72,69,65,72,71,69,67,71,74,79,77,74,71,67],hz=n=>440*2**((n-69)/12);
setInterval(()=>{if(!AC||mute||document.hidden||!M||!G||G.over||V!=='play')return;if(AC.currentTime<bgT-.1)return;if(bgT<AC.currentTime-.3)bgT=AC.currentTime+.05;const n=bgN++;const w=bgT-AC.currentTime,f=G.t>C.RUSH;if(n%2===0||f)beep(hz(MEL[n%32]),.13,.02,'triangle',w);beep(hz([45,43,41,43][(n>>3)%4]+(n%4===2?12:0)),.13,.04,'sine',w);if(n%4===0)beep(120,.09,.07,'sine',w,45);if(n%4===2)beep(3200,.03,.012,'square',w);bgT+=f?.135:.16},60);
/* ---------- 접속 ---------- */
let be=null,room=null,pub=false,all={},my=null,M=null,solo=false,busy=false;
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20);
const uid=()=>be?be.uid:'me',now=()=>be&&!solo?be.now():Date.now(),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const mine=c=>D.ref(db,'hockey/cr'+c+'/p/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,'hockey/cr'+c+'/p'))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const o=get();if(o)D.set(mine(c),o).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,'hockey/cr'+c+'/p'),s=>cb(s.val()||{}))},
  update:(c,o)=>D.update(mine(c),o).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:o=>{if(o.cty)D.onDisconnect(D.ref(db,'hockey/lobby/p/'+u+'/cty')).remove();return D.update(lob,{n:nick(),...o}).catch(()=>{})}}}
const fresh=v=>v&&now()-(v.ts||0)<14000;
/* 방에 있는 사람: 들어온 차례대로. 맨 앞사람이 방장 */
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
const playing=()=>!!M&&!ended;
async function enter(code,isPub){solo=false;pub=!!isPub;const old=await be.read(code);const f=Object.values(old).filter(v=>now()-(v.ts||0)<14000);if(f.length>=MAX)throw'full';
 room=code;all={};my={n:nick(),ts:now(),j:now(),pub:pub?1:0,hr:myH,tm:-1};if(f.some(v=>v.pub))pub=true;await be.join(code,()=>my,recv);
 try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function leave(){if(room&&be){be.leave(room);be.lob({cty:null,kinv:null})}room=null;all={};M=null;G=null;ended=false;setBusy(false);try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){leave();note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(m&&okM(m)&&(!M||m.at>M.at)&&now()<m.at+8000)begin({...m,p:m.p.map((q,i)=>({u:q.u,h:q.h,t:q.t,b:/^bot[0-9]$/.test(q.u)?1:0,n:/^bot[0-9]$/.test(q.u)?BOTN[i%BOTN.length]:nm0(q.n)}))});if(M&&p.u===uid()&&my&&my.id!==M.id&&me()>=0){my.id=M.id;be.update(room,{id:M.id})}}
 news(f);
 for(const p of f){const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u))){if(!bub[p.u]||bub[p.u].t!==q.t){bub[p.u]={k:q.k,t:q.t};if(V==='play'&&p.u!==uid()&&M){const k=M.p.findIndex(o=>o.u===p.u);if(k>=0)say(EMO[q.k],nm(M.p[k].n))}}}}
 if(V==='room')drawRoom()}
function okM(m){return typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&Array.isArray(m.p)&&m.p.length>1&&m.p.length===MAX&&m.p.every(p=>p&&typeof p.u==='string'&&[0,1,2,3].includes(p.h)&&(p.t===0||p.t===1))&&m.p.filter(p=>p.t===0).length===3&&[0,1,2].includes(m.lv)}
const bub={};
setInterval(()=>{if(!room||!be||!my)return;my.ts=now();my.n=nick();if(M&&!ended&&me()>=0)my.pe=now()+20000;be.update(room,{ts:my.ts,n:my.n,pe:my.pe||0});if(pub&&isHost()&&!playing())be.lob({cty:{code:room,ts:my.ts,n:folks().length}});else if(pub&&my.ad){be.lob({cty:null})}my.ad=pub&&isHost()&&!playing();if(V==='room')drawRoom()},4000);
/* ---------- 시작 ---------- */
let auto=0;
const BOTN=['로봇 깡통','로봇 나사','로봇 삐빅','로봇 태엽','로봇 볼트'];
let myH=store.get('hero',1),lv=store.get('lv',0),myT=0;if(![0,1,2,3].includes(myH))myH=1;
const hrOf=v=>[0,1,2,3].includes(v&&v.hr)?v.hr:1;
/* 편 나누기: 고른 편을 먼저 채우고, 안 고른 사람은 적은 쪽으로 */
function teams(f){const n=[0,0],o=f.map(p=>{const t=p.v&&p.v.tm;if((t===0||t===1)&&n[t]<3){n[t]++;return t}return -1});return o.map(t=>{if(t>=0)return t;const k=n[0]<=n[1]&&n[0]<3?0:1;n[k]++;return k})}
function start(){const f=solo?[{u:'me',n:nick(),v:{hr:myH,tm:0}}]:folks().slice(0,MAX),t=teams(f),p=f.map((q,i)=>({u:q.u,n:q.n,h:hrOf(q.v),t:t[i]}));const seed=Math.floor(Math.random()*4294967295),r=C.rng(seed);
 for(const T of[0,1]){const want=[0,3,1,2];while(p.filter(q=>q.t===T).length<3){const us=p.filter(q=>q.t===T).map(q=>q.h),c=want.filter(h=>!us.includes(h)),h=c[T?Math.floor(r()*c.length):0];p.push({u:'bot'+p.length,n:BOTN[p.length%BOTN.length],b:1,h,t:T})}}
 const m={id:seed.toString(36)+'c',seed,p,lv:solo?lv:1,at:now()+(solo?300:1300)};my=my||{};
 if(solo)begin(m);else{my.m=m;my.id=m.id;for(const k of['st','in','aw'])my[k]=null;my.pe=now()+60000;be.update(room,{m,id:m.id,st:null,in:null,aw:null,pe:my.pe});be.lob({cty:null});begin(m)}}
function setBusy(b){if(window.TTK)TTK.busy=b}
/* ---------- 한 판의 상태: 방장이 계산해서 보내고, 다른 사람은 받아서 그려요 ---------- */
let G=null,mi=-1,evN=0,view3=null,wasHost=false,lastSt=0,lastIn=0,lastInS='',acc=0,sq=0,uq=0,seenQ={},inp={x:0,z:0},px=0,pz=0,joy=null,keys={},fxs=[],feed=[],popT='',popS='',popA=0,shake=0,lastB={},ended=false,endT=0,prevDead=false,cdF=[0,0],lastC=-1,paused=false,lowA=0;
const me=()=>M?M.p.findIndex(p=>p.u===uid()):-1,ME=()=>G&&mi>=0?G.h[mi]:null;
const away=u=>{const v=all[u];return u!==uid()&&(!fresh(v)||v.aw===1)};
/* 계산하는 사람: 방에 있고 화면을 켜 둔 사람 중 맨 앞 */
const simHost=()=>{if(solo)return true;if(document.hidden)return false;const f=folks().filter(p=>M.p.some(q=>q.u===p.u)&&!(p.u!==uid()&&p.v.aw===1));return!!f.length&&f[0].u===uid()};
function begin(m){if(M&&M.id===m.id)return;M=m;mi=me();G=C.make(m.p.map(p=>({h:p.h,t:p.t,b:p.b})),m.seed,m.lv);G.hum=solo?0:-1;ended=false;endT=0;evN=0;wasHost=false;acc=0;sq=uq=0;seenQ={};fxs=[];feed=[];popA=0;lastB={};inp={x:0,z:0};joy=null;prevDead=false;lastC=-1;paused=false;if(mi>=0){px=G.h[mi].x;pz=G.h[mi].z}
 setBusy(mi>=0);if(!solo&&mi>=0&&my&&room){my.pe=now()+60000;be.update(room,{pe:my.pe})}view('play');view3.reset();const t=mi>=0?G.h[mi].t:0;view3.look(0,t?-18:18,t?-1:1,1,1,true)}
/* 다른 사람 소식 */
function news(f){if(!M||!G||solo)return;for(const p of f){const v=p.v;if(v.id!==M.id||p.u===uid())continue;const k=M.p.findIndex(q=>q.u===p.u);if(k<0)continue;
  if(typeof v.st==='string'&&v.st.length<9000&&(!simHost()||!wasHost)){const t=+v.st.slice(1,v.st.indexOf(','));if(t>G.t-.01||v.st!==lastRaw&&t>G.t-1.5&&!wasHost){if(t>=(lastT||0)||p.u!==lastFrom){lastRaw=v.st;lastT=t;lastFrom=p.u;C.unpack(G,v.st)}}}
  if(typeof v.in==='string'){const a=v.in.split(',').map(Number);if(a.length===4&&a.every(isFinite)){const h=G.h[k];h.nx=C.cl(a[0],-1,1);h.nz=C.cl(a[1],-1,1);const q=seenQ[k]||(seenQ[k]=[a[2],a[3]]);if(a[2]>q[0]){q[0]=a[2];h.wq=.5}if(a[3]>q[1]){q[1]=a[3];h.wu2=.5}}}}}
let lastRaw='',lastT=0,lastFrom='';
function put(o){if(!solo&&room)be.update(room,o)}
function sendIn(f){if(solo||mi<0||!room)return;const q=performance.now(),s=[inp.x.toFixed(2),inp.z.toFixed(2),sq,uq].join();if(s===lastInS||!f&&q-lastIn<95)return;lastIn=q;lastInS=s;put({in:s})}
/* ---------- 기술 누르기 ---------- */
function press(u){const h=ME();if(!h||h.dead||G.over||G.t<.1)return;if(u?h.uc>0:h.cd>0){cdF[u]=.3;S.no();return}if(u)uq++;else sq++;if(simHost()){if(u?C.ult(G,h):C.skill(G,h)){px=h.x;pz=h.z}else if(u){say('가까이 가서 써요','');return}}else sendIn(true);buzz(20)}
function run(dt){/* 방장이 계산해요 */const H0=simHost();if(H0&&!wasHost&&!solo){lastSt=0}wasHost=H0;if(!H0){/* 부드럽게 이어 그리기 */G.t+=dt;for(const h of G.h){for(const k of['cd','uc','dead'])if(h[k]>0)h[k]=Math.max(k==='dead'?.05:0,h[k]-dt)}for(const m of G.m){}return}
 for(let k=0;k<M.p.length;k++){const p=M.p[k],h=G.h[k];if(p.b)continue;const a=!solo&&k!==mi&&away(p.u);if(a!==!!h.b){h.b=a?1:0;h.mx=h.mz=0}if(k===mi){h.b=0;h.mx=inp.x;h.mz=inp.z}else if(!a){h.mx=h.nx||0;h.mz=h.nz||0;if(h.wq>0){h.wq-=dt;if(C.skill(G,h))h.wq=0}if(h.wu2>0){h.wu2-=dt;if(C.ult(G,h))h.wu2=0}}}
 acc+=dt;let n=0;while(acc>=C.DT&&n<40){C.step(G,C.DT);acc-=C.DT;n++}if(n>=40)acc=0;
 const q=performance.now();if(!solo&&(q-lastSt>165||G.over&&q-lastSt>60&&!G.sent)){lastSt=q;if(G.over)G.sent=1;put({st:C.pack(G)})}}
/* ---------- 일어난 일: 소리, 글자 ---------- */
const nm=s=>s.length>9?s.slice(0,8)+'…':s,hn=i=>i>=0?nm(M.p[i].n):'탑';
function say(a,b,c){popT=a;popS=b||'';popC=c||'#fff';popA=2.3}let popC='#fff';
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const dist=(x,z)=>{const h=ME();return h?Math.hypot(h.x-x,h.z-z):Math.hypot(x,z-(0))};
function happen(e){const k=e[1],h=ME(),mt=h?h.t:0;view3.fx(e,G);
 if(k==='h'){const a=G.h[e[2]];if(!a)return;const d=dist(a.x,a.z);if(d<11)S.hit(a.h,e[2]===mi?1:.35)}
 else if(k==='n'){if(e[5]===mi||dist(e[2],e[3])<9)fxs.push({x:e[2]+(Math.random()-.5)*.7,z:e[3],s:e[4],t:0,c:e[5]===mi?'#ff5468':'#ffe14d',z0:e[4]>110?46:36})}
 else if(k==='+'){const a=G.h[e[2]];if(a)fxs.push({x:a.x,z:a.z,s:'+'+e[3],t:0,c:'#7dffab',z0:38});S.heal()}
 else if(k==='s'){const a=G.h[e[2]];if(a&&dist(a.x,a.z)<11){S.skill(a.h,e[3],e[2]===mi?1:.5);if(e[3]&&a.h===0&&dist(a.x,a.z)<6)view3.shake(.8)}if(e[2]===mi)fxs.push({x:h.x,z:h.z,s:C.H[h.h][e[3]?'u':'s']+'!',t:0,c:e[3]?'#ffb21e':'#fff',z0:e[3]?50:38})}
 else if(k==='w'){if(e[3]===mi){S.tower();view3.shake(.45);buzz(40)}}
 else if(k==='k'){const a=e[2],b=e[3];feed.unshift({a,b,t:0});if(feed.length>3)feed.pop();if(b===mi){S.down();view3.shake(1);buzz(150);say('앗, 쓰러졌어요','집에서 다시 나와요','#ff9aa5')}else if(a===mi){S.ko();buzz(60);const c=++st.str;say(c>=5?'아무도 못 말려!':c===4?'네 명 연속!':c===3?'세 명 연속!':c===2?'두 명 연속!':'쓰러뜨렸다!',hn(b),'#ffe14d')}else S.ko2(a>=0&&G.h[a].t===mt)}
 else if(k==='t'){const mine=C.TOW[e[2]].t===mt;S.boom();view3.shake(1);if(e[2]<2)say(mine?'우리 탑이 무너졌어요!':'상대 탑을 무너뜨렸다!',mine?'수정을 지켜요':'이제 수정을 부술 수 있어요',mine?'#ff9aa5':'#7dffab')}
 else if(k==='l'){if(e[2]===mi){S.lvl();fxs.push({x:h.x,z:h.z,s:e[3]+'단계!',t:0,c:'#ffe14d',z0:46})}}
 else if(k==='G'){say('황금 거북이 나왔어요!','다리 위에서 잡으면 힘이 세져요','#ffe14d');S.go()}
 else if(k==='g'){const mine=e[2]===mt;say(mine?'황금 거북을 잡았다!':'상대가 거북을 잡았어요',mine?'35초 동안 더 세게, 다음엔 대포 수레까지':'잠깐 피해 있어요',mine?'#ffe14d':'#ff9aa5');S.win()}
 else if(k==='j'||k==='i'||k==='a'){}
}
const st={str:0};
/* ---------- 글자와 버튼 ---------- */
function rr(X,Y,w,h,r,c){x.fillStyle=c;x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();x.fill()}
function txt(s,X,Y,z,c='#fff',o=0,al='center',oc='#1c2450'){x.font=`400 ${z}px ${JUA}`;x.textAlign=al;x.textBaseline='middle';if(o){x.lineWidth=o;x.strokeStyle=oc;x.lineJoin='round';x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y)}
function fit(s,X,Y,z,w,c,o,al,oc){x.font=`400 ${z}px ${JUA}`;const m=x.measureText(s).width;if(m>w)z*=w/m;txt(s,X,Y,z,c,o,al,oc)}
const TC=['#3d8bff','#ff5468'],BT=[{x:676,y:958,r:92,u:0},{x:500,y:1022,r:74,u:1}],IMG={};
function icon(h,u,X,Y,r){/* 기술 그림 */x.save();x.translate(X,Y);x.scale(r/50,r/50);x.lineCap=x.lineJoin='round';const p=(d,c,w)=>{const q=new Path2D(d);if(w){x.strokeStyle=c;x.lineWidth=w;x.stroke(q)}else{x.fillStyle=c;x.fill(q)}};
 if(h===0&&!u){p('M-26 -18 L4 -22 L4 -34 L34 -2 L4 30 L4 18 L-26 14 Z','#ffe14d');p('M-38 -10 H-32 M-42 0 H-32 M-38 10 H-32','#fff',5)}
 else if(h===0){p('M0 -34 L14 -8 L4 -8 L4 10 L-4 10 L-4 -8 L-14 -8 Z','#ffe14d');p('M-34 24 Q0 6 34 24 M-24 34 Q0 22 24 34','#fff',6)}
 else if(h===1&&!u){p('M-30 30 L22 -22','#fff',7);p('M34 -34 L8 -28 L28 -8 Z','#ffe14d');p('M-30 30 L-32 14 M-30 30 L-14 32','#ff9a5c',7)}
 else if(h===1){for(const a of[[-16,-6,1],[14,-14,.8],[6,20,1.1]]){x.save();x.translate(a[0],a[1]);x.scale(a[2],a[2]);p('M0 0 L18 -26','#ffb21e',9);p('M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3 Z','#fff');x.restore()}}
 else if(h===2&&!u){p('M-34 22 Q-10 -40 26 0','#cfe6ff',7);p('M36 14 L12 8 L32 -12 Z','#fff');p('M-20 34 L10 20','#ffe14d',6)}
 else if(h===2){p('M8 -38 L-20 6 L-2 6 L-10 38 L22 -10 L4 -10 Z','#ffe14d')}
 else if(h===3&&!u){for(let i=0;i<3;i++){x.rotate(Math.PI/3);p('M0 -32 V32 M0 -20 L-9 -29 M0 -20 L9 -29 M0 20 L-9 29 M0 20 L9 29','#e6fbff',6)}}
 else{p('M0 30 C-46 0 -30 -34 0 -12 C30 -34 46 0 0 30 Z','#8ff0a8');p('M0 -4 V16 M-10 6 H10','#fff',7)}x.restore()}
function btn(b,h,dt){const cd=b.u?h.uc:h.cd,mx=C.H[h.h][b.u?'uc':'cd'],ok=cd<=0&&!h.dead;cdF[b.u]=Math.max(0,cdF[b.u]-dt);const j=cdF[b.u]>0?Math.sin(cdF[b.u]*70)*5:0;x.save();x.translate(b.x+j,b.y);const z=ok&&b.u?1+Math.sin(performance.now()/150)*.045:1;x.scale(z,z);if(ok&&b.u){x.fillStyle='#ffe14d55';x.beginPath();x.arc(0,0,b.r+16,0,7);x.fill()}
 x.fillStyle='#0005';x.beginPath();x.arc(0,8,b.r+5,0,7);x.fill();x.fillStyle=ok?'#fff':'#c9cbe0';x.beginPath();x.arc(0,0,b.r+6,0,7);x.fill();const g=x.createLinearGradient(0,-b.r,0,b.r);if(ok){g.addColorStop(0,b.u?'#ffb84a':'#6f86ff');g.addColorStop(1,b.u?'#f0592e':'#4338c8')}else{g.addColorStop(0,'#6c7096');g.addColorStop(1,'#4a4e74')}x.fillStyle=g;x.beginPath();x.arc(0,0,b.r,0,7);x.fill();x.globalAlpha=ok?1:.45;icon(h.h,b.u,0,-b.r*.12,b.r*.82);x.globalAlpha=1;
 if(cd>0){x.fillStyle='#141a3caa';x.beginPath();x.moveTo(0,0);x.arc(0,0,b.r,-1.5708,-1.5708+6.2832*C.cl(cd/mx,0,1));x.fill();txt(Math.ceil(cd),0,0,b.r*.8,'#fff',8)}fit(C.H[h.h][b.u?'u':'s'],0,b.r*.74,b.r*.3,b.r*1.7,'#fff',7);x.restore()}
function bar(X,Y,w,h,v,c,s){rr(X-w/2-3,Y-3,w+6,h+6,5,'#141a3cd8');if(v>0){x.fillStyle=c;x.fillRect(X-w/2,Y,w*C.cl(v,0,1),h);x.fillStyle='#ffffff44';x.fillRect(X-w/2,Y,w*C.cl(v,0,1),h*.4)}if(s>0){x.fillStyle='#fff';x.fillRect(X-w/2,Y-1,w*Math.min(1,s),h*.35)}}
function hud(dt){const h=ME(),mt=h?h.t:0;x.clearRect(0,0,W,H);const P=(X,y,Z)=>{const p=view3.proj(X,y,Z);return p.in&&p.x>-.15&&p.x<1.15&&p.y>-.1&&p.y<1.1?{x:p.x*W,y:p.y*H}:null};
 for(const m of G.m){if(m.hp>=m.mh-1)continue;const o=P(m.x,m.c?1.9:1.35,m.z);if(o)bar(o.x,o.y,m.c?64:42,7,m.hp/m.mh,m.t===mt?'#5fc8ff':'#ff7a88')}
 for(let i=0;i<4;i++){if(G.w[i].hp<=0)continue;const T=C.TOW[i],o=P(T.x,i>1?4.3:4.2,T.z);if(o){bar(o.x,o.y,i>1?150:118,14,G.w[i].hp/C.THP[i],T.t===mt?'#4fb2ff':'#ff5468');if(!C.open(G,i))txt('🔒',o.x,o.y-24,28)}}
 if(G.b.on){const o=P(G.b.x,2.4,G.b.z);if(o){bar(o.x,o.y,130,13,G.b.hp/G.b.mh,'#ffc52e');txt('황금 거북',o.x,o.y-20,24,'#ffe98a',6)}}
 for(const o of G.h){if(o.dead||!(o.t===mt||C.seen(G,o,mt)))continue;const g=view3.at(o.i);if(!g)continue;const p=P(g.x,2.75,g.z);if(!p)continue;const I=o.i===mi;bar(p.x+14,p.y,I?104:88,I?14:12,o.hp/C.maxHp(o),I?'#5fe07a':o.t===mt?'#4fb2ff':'#ff5468',o.sh/C.maxHp(o));x.fillStyle='#141a3c';x.beginPath();x.arc(p.x-(I?46:38),p.y+6,17,0,7);x.fill();txt(o.l,p.x-(I?46:38),p.y+7,23,'#ffe14d');if(!I)fit(nm(M.p[o.i].n),p.x+6,p.y-17,21,130,'#fff',5);if(o.st>0)txt('멈칫!',p.x,p.y-(I?22:42),25,'#ffe14d',6)}
 for(const f of fxs){f.t+=dt;const p=P(f.x,1.9+f.t*1.5,f.z);if(!p)continue;x.globalAlpha=C.cl((.95-f.t)*3,0,1);txt(f.s,p.x,p.y,f.z0*(f.t<.12?.7+f.t*4:1.15-Math.min(.15,(f.t-.12)*.8)),f.c,8);x.globalAlpha=1}fxs=fxs.filter(f=>f.t<.95);
 /* 아파요 */if(h&&!h.dead){const r=h.hp/C.maxHp(h);lowA+=((r<.3?1:0)-lowA)*Math.min(1,dt*5);if(lowA>.03){const g=x.createRadialGradient(400,560,360,400,560,790);g.addColorStop(0,'rgba(255,40,70,0)');g.addColorStop(1,`rgba(255,40,70,${lowA*(.38+.16*Math.sin(performance.now()/170))})`);x.fillStyle=g;x.fillRect(0,0,W,H)}}
 /* 위쪽 띠: 점수와 시간 */const K=[0,1].map(t=>G.h.reduce((a,o)=>a+(o.t===t?o.k:0),0)),ot=1-mt;rr(196,12,408,78,26,'#141a3cd0');rr(204,20,118,62,20,TC[mt]);rr(478,20,118,62,20,TC[ot]);txt(K[mt],263,53,48);txt(K[ot],537,53,48);const L=Math.max(0,Math.ceil(C.TIME-G.t)),rush=G.t>C.RUSH;txt(`${L/60|0}:${String(L%60).padStart(2,'0')}`,400,53,42,rush?'#ff8a96':'#fff');
 if(L<=10&&L>0&&L!==lastC&&!G.over){lastC=L;S.cnt()}
 /* 편 얼굴 */const pic=(o,X)=>{const im=IMG[o.h+'_'+o.t];x.globalAlpha=o.dead?.5:1;x.fillStyle='#141a3cd0';x.beginPath();x.arc(X,50,33,0,7);x.fill();x.save();x.beginPath();x.arc(X,50,28,0,7);x.fillStyle=o.t===mt?'#9cc6ff':'#ffb4bd';x.fill();x.clip();if(im&&im.complete&&im.width)x.drawImage(im,im.width*.1,0,im.width*.8,im.width*.8,X-30,20,60,60);x.restore();x.globalAlpha=1;if(o.dead)txt(Math.ceil(o.dead),X,52,38,'#fff',8);else{x.strokeStyle='#141a3c';x.lineWidth=7;x.beginPath();x.arc(X,50,31,0,7);x.stroke();x.strokeStyle=o.i===mi?'#5fe07a':TC[o.t];x.lineWidth=5;x.beginPath();x.arc(X,50,31,-1.57,-1.57+6.283*C.cl(o.hp/C.maxHp(o),0,1));x.stroke()}if(o.t===mt&&o.uc<=0&&!o.dead){x.fillStyle='#ffb21e';x.beginPath();x.arc(X+23,27,9,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=3;x.stroke()}};
 const A=G.h.filter(o=>o.t===mt),B=G.h.filter(o=>o.t!==mt);A.forEach((o,k)=>pic(o,38+k*62));B.forEach((o,k)=>pic(o,762-k*62));
 /* 작은 지도 */const mx=v=>52+(mt?-v:v)*3.6,mz=v=>262+(mt?-v:v)*6.3;rr(14,128,76,268,18,'#141a3cb0');x.fillStyle='#f1dcab55';x.fillRect(43,146,18,232);x.fillStyle='#66cdf2aa';x.fillRect(20,254,64,14);for(let i=0;i<4;i++){const T=C.TOW[i],q=G.w[i].hp>0;x.fillStyle=q?TC[T.t]:'#777b98';const X=mx(T.x),Y=mz(T.z),s=i>1?11:8;x.beginPath();x.moveTo(X,Y-s*1.3);x.lineTo(X+s,Y);x.lineTo(X,Y+s*1.3);x.lineTo(X-s,Y);x.fill()}for(const m of G.m){x.fillStyle=TC[m.t]+'bb';x.fillRect(mx(m.x)-2.5,mz(m.z)-2.5,5,5)}if(G.b.on)txt('🐢',mx(0),mz(0),26);for(const o of G.h){if(o.dead||!(o.t===mt||C.seen(G,o,mt)))continue;x.fillStyle='#fff';x.beginPath();x.arc(mx(o.x),mz(o.z),8,0,7);x.fill();x.fillStyle=o.i===mi?'#ffd000':TC[o.t];x.beginPath();x.arc(mx(o.x),mz(o.z),5.8,0,7);x.fill()}
 /* 소식 */feed.forEach((f,k)=>{f.t+=dt;x.globalAlpha=C.cl((4-f.t)*2,0,1);const Y=126+k*46,tA=f.a>=0?G.h[f.a].t:1-G.h[f.b].t;rr(480,Y-19,308,40,20,'#141a3cc0');fit(hn(f.a),620,Y+1,23,130,tA===mt?'#9cc6ff':'#ffb4bd',0,'right');txt('💥',645,Y,24);fit(nm(M.p[f.b].n),668,Y+1,23,112,G.h[f.b].t===mt?'#9cc6ff':'#ffb4bd',0,'left');x.globalAlpha=1});feed=feed.filter(f=>f.t<4);
 if(h){/* 경험치 */rr(230,1086,340,22,11,'#141a3cd0');if(h.l<10&&h.xp>5)rr(234,1090,Math.max(14,332*C.cl(h.xp/C.xpOf(h.l),0,1)),14,7,'#8f7bff');txt(h.l<10?h.l+'단계':'10단계 끝!',400,1097,19,'#fff',5);if(h.buf>0)txt('✨ 거북 힘',400,1066,28,'#ffe14d',7);
  btn(BT[0],h,dt);btn(BT[1],h,dt);
  if(h.dead&&!G.over){x.fillStyle='rgba(20,26,60,.5)';x.fillRect(0,440,W,190);txt('다시 나가기까지',400,488,38,'#cfd8ff');txt(Math.ceil(h.dead),400,566,104,'#fff',14)}
  if(joy){x.globalAlpha=.4;x.fillStyle='#fff';x.beginPath();x.arc(joy.x,joy.y,92,0,7);x.fill();x.globalAlpha=.95;x.beginPath();x.arc(joy.x+joy.dx*64,joy.y+joy.dy*64,44,0,7);x.fill();x.globalAlpha=1}else if(G.t<7&&!h.dead){x.globalAlpha=.75;txt('👆 끌어서 달리기',220,986,34,'#fff',9);x.globalAlpha=1}}
 if(G.t<3.4&&G.t>=0){const t=G.t;x.globalAlpha=C.cl((3.4-t)*2,0,1);const e=bk(t/.4);x.save();x.translate(400,330);x.scale(e,e);txt('수정탑을 부숴라!',0,0,82,'#fff',18);x.restore();txt(h?C.H[h.h].n+' · '+C.H[h.h].r:'구경하는 중',400,410,42,'#ffe14d',10);x.globalAlpha=1}
 else if(G.t>=C.RUSH&&G.t<C.RUSH+3)txt('마지막 1분! 탑이 더 잘 부서져요',400,306,44,'#ffe14d',11);
 if(popA>0&&!G.over){popA-=dt;x.globalAlpha=C.cl(popA*2.5,0,1);const e=.7+.3*bk((2.3-popA)/.3);fit(popT,400,306,58*e,760,popC,13);if(popS)fit(popS,400,356,30,600,'#fff',8);x.globalAlpha=1}
 if(G.over){const w=G.win===mt,t=endT;x.fillStyle=`rgba(20,26,60,${Math.min(.45,t*.6)})`;x.fillRect(0,0,W,H);const e=bk(t/.5);x.save();x.translate(400,500);x.scale(e,e);txt(w?'승리!':'아깝다!',0,0,150,w?'#ffe14d':'#bcd0ff',26);x.restore();if(t>.6)txt(G.w[2].hp<=0||G.w[3].hp<=0?(w?'상대 수정을 부쉈어요':'우리 수정이 부서졌어요'):'시간 끝! 탑이 더 많이 남은 편이 이겨요',400,612,36,'#fff',9)}}
/* ---------- 매 순간 ---------- */
let lt=performance.now();
function frame(q){requestAnimationFrame(frame);const dt=Math.min(1,(q-lt)/1000);lt=q;if(V!=='play'||!M||!G||!view3||document.hidden)return;tick(dt,q);view3.draw();hud(Math.min(dt,.1))}
function tick(dt,q){const h=ME(),d=Math.min(dt,.1);
 /* 조작 */let dx=0,dz=0;if(joy){dx=joy.dx;dz=joy.dy}const kx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),kz=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(kx||kz){const l=Math.hypot(kx,kz);dx=kx/l;dz=kz/l}if(h&&h.t){dx=-dx;dz=-dz}inp.x=dx;inp.z=dz;
 if(now()>=M.at){run(dt);if(!solo)sendIn()}
 /* 내 영웅은 기다리지 않고 바로 움직여 보여요 */let hx=0,hz=0;if(h){if(simHost()||h.dead||h.dsh||h.st>0){px=h.x;pz=h.z}else{hx=h.x;hz=h.z;const c={h:h.h,sl:h.sl,at:0,x:px,z:pz,a:h.a};if(!G.over)C.walk(G,c,inp.x,inp.z,d);px=c.x;pz=c.z;const e=Math.hypot(hx-px,hz-pz),k=e>3.2?1:Math.min(1,d*(inp.x||inp.z?2.2:7));px+=(hx-px)*k;pz+=(hz-pz)*k;if(inp.x||inp.z)h.a=c.a}}
 for(const e of G.ev)if(e[0]>evN){evN=e[0];happen(e)}
 if(h){if(prevDead!==!!h.dead){if(h.dead)st.str=0;prevDead=!!h.dead}}
 const sx=h?h.x:0,sz=h?h.z:0;if(h&&!simHost()&&!h.dead){h.x=px;h.z=pz}view3.sync(G,d,q/1000,mi,h);const f=h&&h.t?-1:1;let cx=h?h.x:0,cz=h?h.z-2.1*f:0,z=1;if(G.over){const w=G.w[2].hp<=0?2:G.w[3].hp<=0?3:-1;if(w>0){cx=0;cz=C.TOW[w].z}z=1.05}view3.look(cx,cz,f,z,d);if(h&&!simHost()&&!h.dead){h.x=sx;h.z=sz}
 if(G.over){if(!endT){S[G.win===(h?h.t:0)?'win2':'lose']()}endT+=dt;if(endT>3.6&&!ended){ended=true;setBusy(false);finish()}}}
/* 화면을 끄면 다른 친구가 이어서 계산해요 */
document.addEventListener('visibilitychange',()=>{keys={};joy=null;if(!room||!be||!my)return;if(document.hidden){if(M&&G&&!ended&&wasHost)put({st:C.pack(G),aw:1});else put({aw:1});wasHost=false}else{my.ts=now();wasHost=false;let b=null,bt=G?G.t:0;for(const p of folks())if(p.u!==uid()&&M&&p.v.id===M.id&&typeof p.v.st==='string'){const t=+p.v.st.slice(1,p.v.st.indexOf(','));if(t>bt){bt=t;b=p.v.st}}if(b&&G)C.unpack(G,b);lt=performance.now();setTimeout(()=>put({aw:null,ts:now()}),b?400:0)}});
/* ---------- 누르기 ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};let pid=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();if(V!=='play'||!M)return;const p=pos(e);for(const b of BT)if(Math.hypot(p.x-b.x,p.y-b.y)<b.r+14){press(b.u);return}if(pid!=null)return;pid=e.pointerId;joy={x:p.x,y:p.y,dx:0,dy:0};try{cv.setPointerCapture(pid)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!joy)return;const p=pos(e),dx=p.x-joy.x,dy=p.y-joy.y,l=Math.hypot(dx,dy);if(l<14){joy.dx=joy.dy=0;return}const m=Math.min(1,l/70);joy.dx=dx/l*m;joy.dy=dy/l*m;if(l>130){joy.x=p.x-dx/l*130;joy.y=p.y-dy/l*130}});
const upp=e=>{if(e.pointerId!==pid)return;pid=null;joy=null};cv.addEventListener('pointerup',upp);cv.addEventListener('pointercancel',upp);cv.addEventListener('contextmenu',e=>e.preventDefault());
const KM={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d'};
addEventListener('keydown',e=>{if(V!=='play'||document.getElementById('ttkInv')||document.getElementById('ttkNk'))return;const k=KM[e.code]||e.key;if(/^Arrow|^[wasd]$/.test(k)){e.preventDefault();keys[k]=1}else if(k===' '||e.code==='KeyJ'){e.preventDefault();if(!e.repeat){au();press(0)}}else if(e.code==='KeyE'||e.code==='KeyK'||k==='Shift'){e.preventDefault();if(!e.repeat){au();press(1)}}});
addEventListener('keyup',e=>{const k=KM[e.code]||e.key;delete keys[k]});addEventListener('blur',()=>{keys={}});
/* ---------- 화면 (첫 화면 · 방 · 결과) ---------- */
let V='menu';const ov=$('ov');
function view(v){V=v;ov.classList.toggle('on',v!=='play');document.body.classList.toggle('ptPlay',v==='play');$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function note(s){const e=$('nst');if(e)e.textContent=s||''}
const PH=[];
function photos(){if(PH.length)return;for(let i=0;i<4;i++){PH.push(view3.photo(i,0));for(const t of[0,1]){const im=new Image();im.src=t?view3.photo(i,1):PH[i];IMG[i+'_'+t]=im}}}
const heroes=()=>`<div class="hs">${C.H.map((h,i)=>`<button type="button" data-h="${i}" class="${i===myH?'on':''}"><img src="${PH[i]}" alt=""><b>${h.n}</b><i>${h.r}</i></button>`).join('')}</div><p class="hd">${(h=>`<b>${h.s}</b> ${h.sd}<br><b>${h.u}</b> ${h.ud}`)(C.H[myH])}</p>`;
function bindH(re){ov.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{au();S.tap();myH=+b.dataset.h;store.set('hero',myH);if(room&&my){my.hr=myH;be.update(room,{hr:myH})}re()})}
function drawMenu(){photos();ov.innerHTML=`<div class="card"><h2>💎 수정탑 대작전</h2><p>세 명이 한편! 상대 탑을 부수고<br>커다란 수정을 먼저 깨면 이겨요.</p>
<h3>내 영웅 고르기</h3>${heroes()}
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b" id="mQuick" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">⚡ 아무나 바로 하기</button><button class="b gray" id="mSolo" type="button">🤖 로봇이랑 연습</button><div class="lv">${['쉬움','보통','어려움'].map((t,i)=>`<button type="button" data-lv="${i}" class="${i===lv?'on':''}">${t}</button>`).join('')}</div><p class="st" id="nst"></p>
<p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<div class="tipbox">👆 <b>끌면</b> 달리고, 가까운 상대는 <b>알아서</b> 때려요.<br>🔵 버튼 두 개로 기술과 필살기!<br>🏃 아프면 우리 집으로. 금방 나아요.</div></div>`;
 bindH(()=>{const t=ov.querySelector('.card').scrollTop;drawMenu();ov.querySelector('.card').scrollTop=t});ov.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{lv=+b.dataset.lv;store.set('lv',lv);ov.querySelectorAll('[data-lv]').forEach(q=>q.classList.toggle('on',q===b))});
 $('mFriend').onclick=()=>make(false);$('mQuick').onclick=quick;$('mSolo').onclick=()=>{au();solo=true;room=null;start()};bindNick()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room&&my){my.n=n;be.update(room,{n})}}):note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();note('연결하는 중…');try{await net();await f()}catch(e){room=null;note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑 연습은 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(isPub){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),o=await be.read(c);if(!Object.values(o).some(fresh)){await enter(c,isPub);return}}throw 0})}
function quick(){return guard(async()=>{const L=await be.lobby(),a=[];for(const u in L){const v=L[u],q=v&&v.cty;if(u!==uid()&&q&&now()-q.ts<13000&&q.n<MAX&&!(TTK.isBlocked&&TTK.isBlocked(u)))a.push(q)}a.sort((p,q)=>q.n-p.n);for(const q of a){try{await enter(String(q.code),true);return}catch(e){}}const c=code5();await enter(c,true)})}
let sig='';
function drawRoom(force){photos();const f=folks(),tm=teams(f),host=isHost(),n=f.length,others=f.filter(p=>p.u!==uid());let m2=null;for(const p of f)if(p.v.m&&okM(p.v.m)&&typeof p.v.pe==='number'&&p.v.pe>now())m2=p.v.m;
 const wait=m2?!m2.p.some(p=>p.u===uid()):others.some(p=>typeof p.v.pe==='number'&&p.v.pe>now()+500);const people=(window.TTK&&TTK.people?TTK.people():[]).filter(p=>!f.some(q=>q.u===p.u)),fr=(window.TTK&&TTK.friends?TTK.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map((p,i)=>[p.u,p.n,hrOf(p.v),tm[i]]),myH,host,wait,people.map(p=>p.u+p.n),fr,pub,Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const top=ov.querySelector('.card')?ov.querySelector('.card').scrollTop:0;
 const slot=T=>{const g=f.map((p,i)=>[p,tm[i]]).filter(a=>a[1]===T).map(a=>a[0]);return`<div class="tm t${T}"><h4>${T?'🔴 빨강 편':'🔵 파랑 편'}</h4><ul class="slots">${[0,1,2].map(k=>{const p=g[k];if(!p)return'<li class="em"><span>🤖 로봇</span></li>';const nf=p.u!==uid()&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li><img src="${PH[hrOf(p.v)]}" alt=""><span>${f[0]===p?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐'}</button>`:''}</li>`}).join('')}</ul>${tm[f.findIndex(p=>p.u===uid())]===T?'':`<button type="button" class="mv" data-tm="${T}" ${g.length>2?'disabled':''}>이쪽으로 가기</button>`}</div>`};
 const on=new Set(people.map(p=>p.u)),row=(p,isF)=>`<li><span>${on.has(p.u)?'🟢':'⚪'} ${isF?'⭐ ':''}${esc(p.n)}</span>${on.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 const inv=fr.sort((a,b)=>on.has(b.u)-on.has(a.u)).map(p=>row(p,1)).concat(people.filter(p=>!fr.some(q=>q.u===p.u)).slice(0,12).map(p=>row(p,0))).join('');
 ov.innerHTML=`<div class="card room"><h2>${pub?'⚡ 바로 하기 방':'👫 친구 방'} <small>${n}/${MAX}명</small></h2><div class="tms">${slot(0)}${slot(1)}</div>
 ${wait?'<p class="st">지금 한 판 하는 중이에요. 끝나면 같이 시작해요!</p>':host?`<button class="b" id="go" type="button">▶ 시작!</button><p class="mini">빈자리는 로봇이 채워 줘요</p>`:`<p class="st">👑 ${esc(f[0]?f[0].n:'')}님이 시작하면 바로 해요</p>`}
 <button class="b kk" id="kk" type="button">💬 카톡으로 친구 부르기</button><p class="st" id="nst"></p>
 <h3>내 영웅</h3>${heroes()}<h3>⭐ 친구와 지금 접속한 사람</h3><ul class="inv">${inv||'<li class="none">아직 없어요. 카톡으로 불러 보세요. 같이 한 사람에게 친구 신청을 하면 여기에 남아요.</li>'}</ul>
 <p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p><button class="b gray" id="out" type="button">나가기</button></div>`;ov.querySelector('.card').scrollTop=top;
 if($('go'))$('go').onclick=()=>{au();start()};bindH(()=>drawRoom(true));ov.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{my.tm=+b.dataset.tm;be.update(room,{tm:my.tm});all={...all,[uid()]:{...(all[uid()]||{}),...my}};drawRoom(true)});$('out').onclick=leave;$('kk').onclick=kakao;bindNick();bindF(ov)}
const asked={};
function ask1(k,ms){asked[k]=1;setTimeout(()=>{delete asked[k];if(V==='room')drawRoom()},ms)}
function bindF(r){r.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.fr,'req',b.dataset.n);b.disabled=true;b.textContent='신청함';ask1('f'+b.dataset.fr,60000)});
 r.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ask1('i'+b.dataset.iv,15000);b.disabled=true;b.textContent='부르는 중…';invite(b.dataset.iv)});
 r.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.cm,'come',b.dataset.n);ask1('c'+b.dataset.cm,60000);b.disabled=true;b.textContent='보냈어요'})}
const invite=u=>be.lob({kinv:{to:u,code:room,ts:now()}});
async function kakao(){const url='https://ttokttokgame.com/crystal.html?room='+room,t='수정탑 대작전 3대3 하자! 💎 누르면 바로 내 방으로 들어와요';try{if(navigator.share){await navigator.share({title:'수정탑 대작전',text:t,url});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+url);note('주소를 복사했어요. 카톡에 붙여넣어 보내 주세요.')}catch(e){note('주소창의 주소를 복사해서 보내 주세요.')}}

let wins=store.get('wins',0);
const FACT=['수정은 원자가 가지런히 줄지어 자란 결정이에요. 그래서 끝이 뾰족하고 면이 반듯해요.','토끼는 뒷다리가 아주 길어서 한 번에 2미터 넘게 뛸 수 있어요.','부엉이는 깃털 끝이 보드라워서 소리 없이 날 수 있어요.','거북 등딱지는 등뼈와 갈비뼈가 붙어서 만들어진 거예요. 그래서 벗을 수 없어요.','여우는 눈 속에서 움직이는 쥐 소리도 들을 만큼 귀가 밝아요.','곰은 느릿해 보여도 짧은 거리는 사람보다 훨씬 빨리 달려요.','별똥별은 별이 아니라 우주 먼지가 공기와 부딪쳐 빛나는 거예요.'];
function finish(){const h=ME(),mt=h?h.t:0,w=G.win===mt,sc=o=>o.k*3+o.as*1.5-o.d*1.2+o.dmg/450+o.heal/400,od=G.h.slice().sort((a,b)=>sc(b)-sc(a)),best=od.filter(o=>o.t===G.win)[0];if(w&&h){wins++;store.set('wins',wins);if(solo){const q='w'+lv;store.set(q,store.get(q,0)+1)}}const id=M.id;setTimeout(()=>{if(!M||M.id!==id)return;V='end';document.body.classList.remove('ptPlay');$('emoBar').hidden=solo;ov.classList.add('on');
 const row=o=>{const p=M.p[o.i],nf=!p.b&&o.i!==mi&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li class="${o.i===mi?'me':''}"><img src="${IMG[o.h+'_'+o.t].src}" alt=""><span>${o===best?'👑 ':''}${esc(p.n)}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}">⭐</button>`:''}<i>${o.k} · ${o.d} · ${o.as}</i></li>`},side=T=>`<div class="tm t${T}"><h4>${T===mt?'우리 편':'상대 편'} ${G.h.reduce((a,o)=>a+(o.t===T?o.k:0),0)}</h4><ul class="fin">${od.filter(o=>o.t===T).map(row).join('')}</ul></div>`;
 ov.innerHTML=`<div class="card"><h2>${w?'🏆 승리!':'아깝다! 다시 해 봐요'}</h2><p class="mini">쓰러뜨림 · 쓰러짐 · 도움${best?`<br>👑 으뜸 영웅 <b>${esc(M.p[best.i].n)}</b> (${C.H[best.h].n})`:''}</p><div class="one">${side(mt)}${side(1-mt)}</div>
 ${solo?`<button class="b" id="again" type="button">↻ 한 판 더</button><button class="b" id="toF" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">👫 친구랑 하기</button><button class="b gray" id="out" type="button">영웅 · 난이도 바꾸기</button>`:'<button class="b" id="again" type="button">🎮 한 판 더 (방으로)</button><button class="b kk" id="kk" type="button">💬 친구 더 부르기</button><button class="b gray" id="out" type="button">나가기</button>'}<p class="st" id="nst"></p>
 ${solo&&w&&lv<2?`<p class="mini">이제 <b>${['보통','어려움'][lv]}</b>에 도전해 볼까요?</p>`:''}<div class="tipbox">🏆 지금까지 승리 ${wins}번<br>💡 ${FACT[Math.floor(Math.random()*FACT.length)]}</div><div class="endad"><p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="endAd"></div></div></div>`;
 bindF(ov);$('again').onclick=()=>{au();if(solo){M=null;start()}else{M=null;G=null;ended=false;if(my)my.pe=0;be.update(room,{pe:0,st:null,in:null});view('room')}};if($('toF'))$('toF').onclick=()=>{solo=false;M=null;G=null;view('menu');make(false)};if($('kk'))$('kk').onclick=kakao;$('out').onclick=()=>{if(solo){solo=false;M=null;G=null;view('menu')}else leave()};
 const a=$('endAd');if(a)a.innerHTML='<iframe title="쿠팡 추천 상품" src="cp-banner.html?w=300&h=150" width="300" height="150" frameborder="0" scrolling="no" style="border:0;max-width:100%"></iframe>'},300)}
/* ---------- 정해진 말 ---------- */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');
$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]=q;be.update(room,{q});S.tap()};
/* ---------- 나머지 ---------- */
$('snd').onclick=()=>{au();mute=!mute;store.set('mute',mute);$('snd').textContent=mute?'🔇':'🔊'};$('snd').textContent=mute?'🔇':'🔊';
$('fsBtn').onclick=()=>{const b=$('boardBox'),on=!b.classList.contains('fs');b.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';try{on?b.requestFullscreen&&b.requestFullscreen().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.__cr={C,get M(){return M},get G(){return G},get V(){return V},get mi(){return mi},get room(){return room},folks,simHost,tick,hud,press,inp:()=>inp,setKeys(k){keys=k},get view3(){return view3},start,finish,pxz:()=>[px,pz]};
view3=Crystal3D($('gl'));if(!view3){ov.innerHTML='<div class="card"><h2>화면을 그릴 수 없어요</h2><p>이 기기나 인터넷 앱이 입체 화면을 지원하지 않아요. 다른 브라우저로 열어 주세요.</p></div>';return}
view('menu');requestAnimationFrame(frame);
window.__crystalInvite=(u,n)=>{if(!room||V!=='room')return false;invite(u);ask1('i'+u,15000);note((n||'친구')+'님을 불렀어요.');return true};
const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');
if(rq.length===5)guard(()=>enter(rq,false));else if(iu)make(false).then(()=>{if(room){invite(iu);ask1('i'+iu,20000);note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}});
})();

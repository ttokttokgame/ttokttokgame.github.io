/* 변신 숨바꼭질 3D: 각자 폰으로 최대 6명. 방 정보는 서버에 잠깐만 있고 나가면 지워져요 */
(function(){
const C=HideCore,$=i=>document.getElementById(i),cv=$('board'),W=800,H=1120,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let x=cv.getContext('2d');
const COL=['#ff5d6c','#3d8bff','#ffb21e','#2fbf71','#a05cff','#ff7ac0'],JUA='Jua,"Noto Sans KR",sans-serif',MAX=6;
const EMO={hi:'안녕! 👋',more:'한판 더! 🎮',gg:'잘했어! 👍',wow:'와! 😮',ha:'으하하! 😆',ty:'고마워! 🙏'};
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem('hide-'+k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('hide-'+k,JSON.stringify(v))}catch(e){}}};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bk=v=>{v=cl(v);const s=1.7;return 1+(s+1)*Math.pow(v-1,3)+s*Math.pow(v-1,2)};
/* ---------- 소리 ---------- */
let AC=null,mute=store.get('mute',false),bgT=0,bgN=0;
function au(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume()}
function beep(f,d=.12,v=.1,type='triangle',w=0,to){if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const S={tap:()=>beep(620+Math.random()*80,.05,.07),good:()=>{beep(880,.09,.1);beep(1320,.12,.08,'triangle',.06)},bad:()=>{beep(170,.2,.14,'square',0,90);beep(1500,.09,.05,'sine')},cnt:()=>beep(660,.12,.1),go:()=>{beep(784,.12,.12);beep(1175,.3,.12,'triangle',.1)},win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.22,.11,'triangle',i*.1)),bonk:()=>{beep(900,.16,.16,'square',0,220);beep(2100,.1,.07,'sine',.03,1300)},morph:()=>{beep(320,.22,.12,'sine',0,1100);beep(1500,.12,.06,'triangle',.16)},hint:()=>{beep(1250,.16,.08,'sine',0,1750);beep(1750,.2,.07,'sine',.18,1250)},beat:v=>{beep(72,.13,.12+.2*v,'sine',0,48);beep(66,.13,.09+.15*v,'sine',.17,44)},wh:(v,d)=>{beep(1500,.2,.13*v,'sine',0,2300);beep(2300,.3,.13*v,'sine',.22,1400)}};
const MEL=[72,76,79,76,74,77,81,77,76,79,84,79,77,74,71,74],hz=n=>440*2**((n-69)/12);
setInterval(()=>{if(!AC||mute||document.hidden||!M||P.ph==='wait')return;if(AC.currentTime<bgT-.1)return;if(bgT<AC.currentTime-.3)bgT=AC.currentTime+.05;const n=bgN++;beep(hz(MEL[n%16]-12),.16,.022,'triangle',bgT-AC.currentTime);if(n%2===0)beep(hz([48,50,52,43][n/4%4|0]),.2,.035,'sine',bgT-AC.currentTime);bgT+=.19},60);
/* ---------- 접속 ---------- */
let be=null,room=null,pub=false,all={},my=null,M=null,P={ph:'none',t:0,left:0},solo=false,ended=false,busy=false;
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20);
const uid=()=>be?be.uid:'me',now=()=>be&&!solo?be.now():Date.now(),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const mine=c=>D.ref(db,'hockey/hs'+c+'/p/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,'hockey/hs'+c+'/p'))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const o=get();if(o)D.set(mine(c),o).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,'hockey/hs'+c+'/p'),s=>cb(s.val()||{}))},
  update:(c,o)=>D.update(mine(c),o).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:o=>{if(o.hty)D.onDisconnect(D.ref(db,'hockey/lobby/p/'+u+'/hty')).remove();return D.update(lob,{n:nick(),...o}).catch(()=>{})}}}
const fresh=v=>v&&now()-(v.ts||0)<14000;
/* 방에 있는 사람: 들어온 차례대로. 맨 앞사람이 방장 */
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
const playing=()=>!!M&&!ended;
async function enter(code,isPub){solo=false;pub=!!isPub;const old=await be.read(code);const f=Object.values(old).filter(v=>now()-(v.ts||0)<14000);if(f.length>=MAX)throw'full';
 room=code;all={};my={n:nick(),ts:now(),j:now(),pub:pub?1:0};if(f.some(v=>v.pub))pub=true;await be.join(code,()=>my,recv);
 try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function leave(){if(room&&be){be.leave(room);be.lob({hty:null,hinv:null})}room=null;all={};M=null;ended=false;P={ph:'none',t:0,left:0};setBusy(false);try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){leave();note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(m&&okM(m)&&(!M||m.at>M.at)&&now()<m.at+8000)begin({...m,p:m.p.map((q,i)=>({u:q.u,b:/^bot[0-9]$/.test(q.u)?1:0,n:/^bot[0-9]$/.test(q.u)?BOTN[i%BOTN.length]:nm0(q.n)}))});if(M&&p.u===uid()&&my&&my.id!==M.id&&me()>=0){my.id=M.id;be.update(room,{id:M.id})}}
 news(f);
 for(const p of f){const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u))){if(!bub[p.u]||bub[p.u].t!==q.t){bub[p.u]={k:q.k,t:q.t};if(V==='play'&&p.u!==uid()&&M){const k=M.p.findIndex(o=>o.u===p.u);if(k>=0)say(nm(M.p[k].n)+': '+EMO[q.k])}}}}
 if(V==='room')drawRoom()}
function okM(m){return typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&Array.isArray(m.p)&&m.p.length>1&&m.p.length<=MAX&&m.p.every(p=>p&&typeof p.u==='string')}
const bub={};
setInterval(()=>{if(!room||!be||!my)return;my.ts=now();my.n=nick();if(M&&!ended&&me()>=0)my.pe=now()+20000;be.update(room,{ts:my.ts,n:my.n,pe:my.pe||0});if(pub&&isHost()&&!playing())be.lob({hty:{code:room,ts:my.ts,n:folks().length}});else if(pub&&my.ad){be.lob({hty:null})}my.ad=pub&&isHost()&&!playing();if(V==='room')drawRoom()},4000);
/* ---------- 시작 ---------- */
let fill=store.get('fill',true),auto=0;
const BOTN=['로봇 깡통','로봇 나사','로봇 삐빅','로봇 태엽','로봇 볼트'];
function start(){const f=solo?[{u:'me',n:nick()}]:folks().slice(0,MAX);const p=f.map(q=>({u:q.u,n:q.n}));const want=solo||fill?5:3;while(p.length<want)p.push({u:'bot'+p.length,n:BOTN[p.length%BOTN.length],b:1});
 const seed=Math.floor(Math.random()*4294967295),m={id:seed.toString(36)+p.length,seed,p,at:now()+1500};my=my||{};
 if(solo)begin(m);else{my.m=m;my.id=m.id;for(const k of['h','x','w','b','s','rd'])my[k]=null;my.pe=now()+60000;be.update(room,{m,id:m.id,h:null,x:null,w:null,b:null,s:null,rd:null,pe:my.pe});be.lob({hty:null});begin(m)}}
function setBusy(b){if(window.TTK)TTK.busy=b}
/* ---------- 한 판의 시계: 방장이 다음 판을 알리면 모두 따라가요 ---------- */
let W0=null,wi=-1,ME=null,E=[],hits={},miss={},ta={},rd=null,view3=null,fxs=[],popT='',popA=0,shake=0,nearH=0,lastBeat=0,order=[],bsim={},goalP=null,tgt=null,stun=0,cdT=0,cdW=0,lastC=-1,late=false;
const key=(i,k)=>i+'_'+k,sk=()=>order[rd?rd.i:0],me=()=>M?M.p.findIndex(p=>p.u===uid()):-1;
const gone=k=>{const p=M.p[k];return!p.b&&!solo&&k!==me()&&!fresh(all[p.u])};
const isBot=k=>M.p[k].b||gone(k),sim=()=>solo||isHost();
function begin(m){if(M&&M.id===m.id)return;M=m;order=C.order(m);hits={};miss={};ta={};ended=false;fxs=[];wi=-1;bsim={};const inM=me()>=0;setBusy(inM);if(!solo&&inM&&my&&room){my.pe=now()+60000;be.update(room,{pe:my.pe})}rd={i:0,at:m.at};view('play')}
const HT=i=>hits[i]||(hits[i]={});
function endAt(){const t0=rd.at+C.INTRO+C.HIDE,h=HT(rd.i),n=M.p.length,ms=Math.min(20,miss[key(rd.i,sk())]||0);let e=t0+C.SEEK-ms*C.PEN;const ts=Object.values(h).map(q=>q.t);if(ts.length>=n-1)e=Math.min(e,Math.max(...ts)+900);return Math.max(e,t0+500)}
function phase(){const t=now()-rd.at,s0=C.INTRO,s1=s0+C.HIDE,e=endAt()-rd.at;if(t<0)return{ph:'wait',t,left:-t};if(t<s0)return{ph:'intro',t,left:s0-t};if(t<s1)return{ph:'hide',t:t-s0,left:s1-t};if(t<e)return{ph:'seek',t:t-s1,left:e-t};return{ph:'res',t:t-e,left:e+C.RES-t}}
function enterRound(){const i=rd.i;wi=i;W0=C.gen(M.seed,i);view3.world(W0);tgt=goalP=null;stun=0;late=false;fxs=[];cdT=cdW=0;lastC=-1;bsim={};E=M.p.map((p,k)=>{const s=C.spawn(k,M.p.length);return{id:'p'+k,u:p.u,n:p.n,col:k,k:'',hunt:k===sk(),x:s.x,z:s.z,a:s.a,vis:true,dizzy:0,wob:0,sw:0,seenMv:0,lx:s.x,lz:s.z}});ME=me()>=0?E[me()]:null;if(ME)ME.me=true;view3.look(0,3,1,0,true);sendPos(true)}
const alive=k=>k!==sk()&&!HT(rd.i)[k],hunter=k=>k===sk()||!!HT(rd.i)[k];
/* ---------- 내 자리 보내기 · 받기 ---------- */
let lastS=0,lastSV='';
const enc=(e,i)=>[i,e.x.toFixed(2),e.z.toFixed(2),(((e.a%6.2832)+6.2832)%6.2832).toFixed(2),e.k?C.KL.indexOf(e.k):-1].join(',');
function dec(s){if(typeof s!=='string'||s.length>40)return null;const v=s.split(',').map(Number);if(v.length!==5||v.some(q=>!isFinite(q)))return null;return{i:v[0],x:cl(v[1],-C.HX,C.HX),z:cl(v[2],-C.HZ,C.HZ),a:v[3],k:C.KL[v[4]]||''}}
function sendPos(f){if(solo||!room||!ME)return;const q=performance.now();if(!f&&q-lastS<150)return;const o={};const s=enc(ME,rd.i);if(s!==lastSV||f){o.s=s;lastSV=s}if(sim())E.forEach((e,k)=>{if(k!==me()&&isBot(k)){const b=enc(e,rd.i);if(e.sv!==b||f){o['b/'+k]=b;e.sv=b}}});if(Object.keys(o).length){lastS=q;be.update(room,o)}}
function put(o){if(solo)return;be.update(room,o)}
/* 사람들이 보낸 소식 모으기 */
function news(f){if(!M)return;for(const p of f){const v=p.v;if(v.id!==M.id)continue;const k=M.p.findIndex(q=>q.u===p.u);if(k<0)continue;const mine=p.u===uid();
  if(v.rd&&typeof v.rd.i==='number'&&typeof v.rd.at==='number'&&v.rd.i<C.ROUNDS&&(v.rd.i>rd.i))rd={i:v.rd.i,at:v.rd.at};
  if(mine)continue;
  const s=dec(v.s);if(s&&s.i===wi&&E[k]){const e=E[k];e.x=s.x;e.z=s.z;e.a=s.a;e.k=s.k}
  if(v.b&&folks()[0]&&folks()[0].u===p.u)for(const j in v.b){const q=dec(v.b[j]);if(q&&q.i===wi&&E[j]&&+j!==me()&&isBot(+j)){const e=E[j];e.x=q.x;e.z=q.z;e.a=q.a;e.k=q.k}}
  if(v.h)for(const a in v.h){const m=/^(\d)_(\d)$/.exec(a),q=v.h[a];if(m&&q&&typeof q.t==='number'&&M.p[m[2]]&&M.p[q.by]&&(q.by===k||isBot(q.by)))caught(+m[1],+m[2],q.by,q.t)}
  if(v.x)for(const a in v.x)if(/^\d_\d$/.test(a)&&v.x[a]>(miss[a]||0)){miss[a]=+v.x[a]||0}
  if(v.w)for(const a in v.w)if(/^\d_\d$/.test(a)&&v.w[a]>(ta[a]||0)){ta[a]=+v.w[a]||0;const m=a.split('_');if(+m[0]===wi&&P.ph==='seek')whistle(+m[1])}}}
function caught(i,k,by,t){const h=HT(i);if(h[k])return;h[k]={t,by};if(i!==wi||!E[k])return;const e=E[k];e.k='';e.hunt=true;e.dizzy=1.4;e.pop=1;const a=E[by];if(a)a.sw=1;fx('star',e.x,1,e.z);fx('txt',e.x,1.9,e.z,'잡았다!','#ff3b4e');S.bonk();const m=me();if(k===m){shake=1;say('들켰다! 이제 술래를 도와요');tgt=goalP=null;stun=1.4;buzz(180)}else if(by===m){say(nm(M.p[k].n)+' 잡았다!');S.win();buzz(60)}else say(nm(M.p[k].n)+' 들켰다!')}
const nm=s=>s.length>11?s.slice(0,10)+'…':s;
function say(s){popT=s;popA=2.2}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
function fx(k,x,y,z,s,c){fxs.push({k,x,y,z,s,c,t:0,r:Math.random()*6})}
function whistle(k){const e=E[k];if(!e||!alive(k))return;fx('note',e.x,1.6,e.z);if(ME){const d=Math.hypot(ME.x-e.x,ME.z-e.z);S.wh(cl(1-d/22,.12,1),e.x-ME.x)}}
/* ---------- 때리기 ---------- */
function hit(by,t){/* t: {e:번호} 또는 {p:물건 번호} */const a=E[by];a.sw=1;const own=by===me()||(sim()&&isBot(by));if(!own)return;if(t.e!=null){if(!alive(t.e))return;const o=E[t.e],when=now();caught(rd.i,t.e,by,when);put({['h/'+key(rd.i,t.e)]:{t:when,by}});return}
 view3.hitProp(t.p);const q=W0.props[t.p];fx('txt',q.x,1.9,q.z,'그냥 '+C.K[q.k].n+'!','#5a6690');S.bad();const kk=key(rd.i,by);miss[kk]=(miss[kk]||0)+1;put({['x/'+kk]:miss[kk]});if(by===me()){stun=1.1;shake=.6;if(by===sk()){fx('txt',q.x,2.7,q.z,'-3초','#ff3b4e')}buzz(80)}else a.dizzy=1}
/* ---------- 로봇 ---------- */
function bots(dt,t){for(let k=0;k<E.length;k++){if(!isBot(k))continue;const e=E[k],b=bsim[k]||(bsim[k]={g:null,st:0,wt:Math.random()*2,th:0,sus:null,nx:0});b.th-=dt;b.wt-=dt;e.dizzy=Math.max(0,e.dizzy);if(e.dizzy>0)continue;
  if(hunter(k)){if(P.ph!=='seek')continue;/* 술래 로봇: 가까이서 움직인 것, 휘파람 분 곳을 의심해요 */
   if(b.th<=0){b.th=.35;let best=null,bs=0;E.forEach((o,j)=>{if(!alive(j))return;const d=Math.hypot(o.x-e.x,o.z-e.z);let s=0;if(!o.k)s=d<11?9:0;else if(o.seenMv>0&&d<8.5)s=3.2*o.seenMv*(1-d/11);else if(d<3)s=Math.random()<.035?2:0;if(b.hear===j&&Math.random()<.5)s+=1.6;if(s>bs){bs=s;best=j}});if(best!=null&&Math.random()<(E[best].k?.42:.95)){b.sus={e:best};b.g=null}
    if(!b.sus&&Math.random()<.035){let c=null,cd=5;W0.props.forEach((p,j)=>{const d=Math.hypot(p.x-e.x,p.z-e.z);if(d<cd&&Math.random()<.3){cd=d;c=j}});if(c!=null)b.sus={p:c}}}
   if(b.sus){const o=b.sus.e!=null?E[b.sus.e]:W0.props[b.sus.p];if(b.sus.e!=null&&!alive(b.sus.e)){b.sus=null;continue}const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<(b.sus.e!=null?C.rad(o):o.r)+1.05){b.nx-=dt;if(b.nx<=0){hit(k,b.sus);b.nx=.5;b.sus=null;b.st=0}continue}b.to={x:o.x,z:o.z};go(e,b,dt,.9);continue}
   if(!b.g||Math.hypot(b.g.x-e.x,b.g.z-e.z)<1||b.wt<=0){b.g=spot();b.wt=5}b.to=b.g;go(e,b,dt,.72)}
  else{/* 숨는 로봇 */if(P.ph==='hide'){if(!b.g){b.g=spot();b.wt=4+Math.random()*4}if(!e.k){b.to=b.g;go(e,b,dt,.95);const p=C.nearProp(e,W0);if(p&&(!b.g||b.wt<2.5||Math.hypot(b.g.x-e.x,b.g.z-e.z)<1.5)){e.k=p.k;b.g=hop(e);b.wt=2+Math.random()*2}}else if(E.some((o,j)=>j<k&&o.k&&Math.hypot(o.x-e.x,o.z-e.z)<1.3)){b.g=hop(e);b.to=b.g;b.wt=1.2;go(e,b,dt,1)}else if(b.wt>0&&b.g){b.to=b.g;if(Math.hypot(b.g.x-e.x,b.g.z-e.z)>.6)go(e,b,dt,1)}}
   else if(P.ph==='seek'){if(!e.k){const p=C.nearProp(e,W0);if(p)e.k=p.k;else{if(!b.g)b.g=spot();b.to=b.g;go(e,b,dt,1)}continue}let d=99,h=null;E.forEach((o,j)=>{if(hunter(j)){const q=Math.hypot(o.x-e.x,o.z-e.z);if(q<d){d=q;h=o}}});if(d<2.4&&b.th<=0){b.th=1.2;if(Math.random()<.28){const a=Math.atan2(e.x-h.x,e.z-h.z)+(Math.random()-.5);b.run={x:cl(e.x+Math.sin(a)*6,-14,14),z:cl(e.z+Math.cos(a)*6,-10,10)};b.rt=1.6}}if(b.run){b.rt-=dt;b.to=b.run;go(e,b,dt,1);if(b.rt<0)b.run=null}else if(d>8&&b.th<=0){b.th=3;if(Math.random()<.22){b.run=hop(e);b.rt=1.3}else if(Math.random()<.2){const kk=key(rd.i,k);if((ta[kk]||0)<5){ta[kk]=(ta[kk]||0)+1;put({['w/'+kk]:ta[kk]});whistle(k);for(const j in bsim)if(hunter(+j)&&Math.hypot(E[j].x-e.x,E[j].z-e.z)<13){bsim[j].hear=k;bsim[j].g={x:cl(e.x+(Math.random()-.5)*5,-14,14),z:cl(e.z+(Math.random()-.5)*5,-10,10)};bsim[j].wt=5}}}}}}}}
const spot=()=>{const p=W0.props[Math.floor(Math.random()*W0.props.length)];return{x:p.x+(Math.random()-.5)*2.6,z:p.z+(Math.random()-.5)*2.6}},hop=e=>({x:cl(e.x+(Math.random()-.5)*5,-14,14),z:cl(e.z+(Math.random()-.5)*5,-10,10)});
function go(e,b,dt,s){let dx=b.to.x-e.x,dz=b.to.z-e.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(b.det>0){b.det-=dt;const c=Math.cos(b.da),q=Math.sin(b.da),x=dx*c-dz*q;dz=dx*q+dz*c;dx=x}const ox=e.x,oz=e.z;C.step(e,dx*s,dz*s,dt,W0,late);if(Math.hypot(e.x-ox,e.z-oz)<.45*3*dt){b.st+=dt;if(b.st>.35){b.st=0;b.det=.8;b.da=(Math.random()<.5?-1:1)*(1.1+Math.random()*.7);b.fail=(b.fail||0)+1;if(b.fail>5){b.fail=0;b.g=null;b.sus=null;b.run=null}}}else b.st=0}
/* ---------- 조작: 끌면 달리고, 톡 누르면 그리로 가요 ---------- */
let joy=null,keys={};const canMove=()=>ME&&stun<=0&&(P.ph==='seek'||P.ph==='hide'&&!ME.hunt);
function pick(p){/* 술래가 톡 누른 것 찾기 */let b=null,bd=.085;const te=(x,z,h,o)=>{const q=view3.proj(x,h,z),d=Math.hypot((q.x-p.x/W),(q.y-p.y/H)*1.4);if(q.in&&d<bd){bd=d;b=o}};E.forEach((e,k)=>{if(alive(k)){const o=view3.at(e.id);te(o?o.g.position.x:e.x,o?o.g.position.z:e.z,.55,{e:k})}});W0.props.forEach((q,i)=>te(q.x,q.z,.55,{p:i}));return b}
function tap(p){if(!ME||!(P.ph==='seek'||P.ph==='hide'))return;for(const b of BT)if(b.on&&Math.hypot(p.x-b.x,p.y-b.y)<b.r+14){b.f();return}if(!canMove())return;if(ME.hunt){const t=pick(p);if(t){tgt=t;tgt.to=5;goalP=null;S.tap();return}}const g=view3.ground(p.x/W,p.y/H);if(g){goalP={x:cl(g.x,-C.HX+.5,C.HX-.5),z:cl(g.z,-C.HZ+.5,C.HZ-.5),st:0};tgt=null}}
function morph(){if(!ME||ME.hunt||cdT>0||!(P.ph==='seek'||P.ph==='hide'))return;const p=C.nearProp(ME,W0);if(p&&p.k!==ME.k){ME.k=p.k;C.push(ME,W0,C.rad(ME));cdT=1.2;S.morph();fx('puff',ME.x,.7,ME.z);say(C.K[p.k].n+(jong(C.K[p.k].n)?'으로':'로')+' 변신!');myK[ME.k]=1}else if(ME.k){ME.k='';cdT=.6;S.morph();fx('puff',ME.x,.7,ME.z)}else say('물건 옆에서 눌러요');sendPos(true)}
const jong=s=>{const c=(s.charCodeAt(s.length-1)-44032)%28;return c>0&&c!==8};let myK={};
function taunt(){if(!ME||ME.hunt||P.ph!=='seek'||cdW>0)return;const kk=key(rd.i,me());if((ta[kk]||0)>=5){say('휘파람은 한 판에 다섯 번까지');return}cdW=6;ta[kk]=(ta[kk]||0)+1;whistle(me());put({['w/'+kk]:ta[kk]});say('휘익~ 약 올리기 +1점');if(sim())for(const j in bsim)if(hunter(+j)){bsim[j].hear=me();bsim[j].g={x:cl(ME.x+(Math.random()-.5)*6,-14,14),z:cl(ME.z+(Math.random()-.5)*6,-10,10)};bsim[j].wt=5}}
const BT=[{x:668,y:985,r:92,on:false,f:morph,k:'m'},{x:478,y:1035,r:62,on:false,f:taunt,k:'w'}];
function mine(dt){if(!ME)return;stun=Math.max(0,stun-dt);cdT=Math.max(0,cdT-dt);cdW=Math.max(0,cdW-dt);if(!canMove()){goalP=null;return}let dx=0,dz=0;if(joy&&joy.on){dx=joy.dx;dz=joy.dy;goalP=tgt=null}const kx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),kz=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(kx||kz){dx=kx;dz=kz;goalP=tgt=null}
 if(tgt){const o=tgt.e!=null?E[tgt.e]:W0.props[tgt.p],r=tgt.e!=null?C.rad(o):o.r;if(tgt.e!=null&&!alive(tgt.e)){tgt=null;return}const d=Math.hypot(o.x-ME.x,o.z-ME.z);tgt.to-=dt;if(d<r+1.1){ME.a=Math.atan2(o.x-ME.x,o.z-ME.z);const t=tgt;tgt=null;hit(me(),t);sendPos(true);return}if(tgt.to<0)tgt=null;else{dx=(o.x-ME.x)/d;dz=(o.z-ME.z)/d;avoid()}}
 else if(goalP){const d=Math.hypot(goalP.x-ME.x,goalP.z-ME.z);if(d<.18)goalP=null;else{const q=Math.min(1,d*2.2);dx=(goalP.x-ME.x)/d*q;dz=(goalP.z-ME.z)/d*q;avoid()}}
 const ox=ME.x,oz=ME.z;if(dx||dz){C.step(ME,dx,dz,dt,W0,late);if((tgt||goalP)&&Math.hypot(ME.x-ox,ME.z-oz)<dt*1.2){ME.stk=(ME.stk||0)+dt;if(ME.stk>.12&&!(ME.det>0)){ME.det=.55;ME.da=(ME.side=-(ME.side||1))*1.3;ME.nd=(ME.nd||0)+1;if(ME.nd>6){tgt=goalP=null;ME.nd=0}}}else ME.stk=0}
 function avoid(){if(ME.det>0){ME.det-=dt;const c=Math.cos(ME.da),s=Math.sin(ME.da),x=dx*c-dz*s;dz=dx*s+dz*c;dx=x}}}
/* ---------- 그리기 ---------- */
function txt(s,X,Y,z,c='#222',st=0,al='center',sc='#2b2350'){x.font=`400 ${z}px ${JUA}`;x.textAlign=al;x.textBaseline='middle';if(st){x.lineWidth=st;x.lineJoin='round';x.strokeStyle=sc;x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y)}
function fit(s,X,Y,z,w,c,st,al,sc){x.font=`400 ${z}px ${JUA}`;const q=x.measureText(s).width;txt(s,X,Y,q>w?Math.floor(z*w/q):z,c,st,al,sc)}
function rr(a,b,w,h,r,f){x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=f;x.fill()}
function blob(X,Y,r,k,o={}){const c=COL[k%6];x.save();x.translate(X,Y);x.fillStyle=c;const e=k%6;if(e===0||e===4){x.beginPath();x.moveTo(-r*.75,-r*1.4);x.lineTo(-r*.55,-r*2.2);x.lineTo(-r*.1,-r*1.75);x.moveTo(r*.75,-r*1.4);x.lineTo(r*.55,-r*2.2);x.lineTo(r*.1,-r*1.75);x.fill()}else if(e===1||e===5){for(const s of[-1,1]){x.beginPath();x.ellipse(s*r*.35,-r*2.1,r*.2,r*.5,s*.15,0,7);x.fill()}}else for(const s of[-1,1]){x.beginPath();x.arc(s*r*.62,-r*1.67,r*.32,0,7);x.fill()}
 x.beginPath();x.ellipse(0,-r*.95,r*.95,r,0,0,7);x.fill();x.fillStyle='#ffffff55';x.beginPath();x.ellipse(0,-r*.63,r*.55,r*.48,0,0,7);x.fill();x.fillStyle='#2b2350';for(const s of[-1,1]){x.beginPath();x.arc(s*r*.34,-r*1.09,r*.13,0,7);x.fill()}x.strokeStyle='#2b2350';x.lineWidth=r*.07;x.lineCap='round';x.beginPath();x.arc(0,-r*.89,r*.2,.3,Math.PI-.3);x.stroke();x.restore()}
function hammer(X,Y,s){x.save();x.translate(X,Y);x.rotate(.5);x.scale(s,s);rr(-4,-4,8,34,4,'#ffe08a');rr(-20,-20,40,22,8,'#ff3b4e');x.fillStyle='#fff';x.fillRect(-13,-20,5,22);x.fillRect(8,-20,5,22);x.restore()}
const sum=n=>{const s=M.p.map(()=>0);for(let i=0;i<n;i++)pts(i).forEach((v,k)=>s[k]+=v);return s};
function pts(i){const t=M.p.map((_,k)=>ta[key(i,k)]||0);return C.points(M,order[i],HT(i),t,rd0(i),0)}
const RA={};function rd0(i){if(i===rd.i)RA[M.id+i]=rd.at+C.INTRO+C.HIDE;return RA[M.id+i]||0}
function hud(dt){const H2=H,t=P.t/1000,m=me(),hs=HT(rd.i),amH=ME&&ME.hunt;x.clearRect(0,0,W,H2);
 if(P.ph==='hide'&&ME&&ME.hunt&&sk()===m){/* 술래는 눈을 감고 기다려요 */x.fillStyle='#231a4d';x.fillRect(0,0,W,H2);for(let i=0;i<40;i++){x.fillStyle='#ffffff'+['22','44','66'][i%3];x.beginPath();x.arc((i*197)%W,(i*331)%H2,2+i%3,0,7);x.fill()}const c=Math.ceil(P.left/1000);blob(400,640,120,m);x.fillStyle=COL[m%6];for(const s of[-1,1]){x.beginPath();x.ellipse(400+s*42,512,34,26,s*.3,0,7);x.fill();x.strokeStyle='#2b2350';x.lineWidth=5;x.stroke()}txt('눈 감고 세는 중',400,250,64,'#fff',12);txt(c,400,800,190*(1+.2*((P.left%1000)/1000)),'#ffe14d',24);fit('친구들이 물건으로 변신하고 있어요',400,960,40,700,'#cfc6ff');if(c!==lastC&&c<=10){lastC=c;S.cnt()}return}
 /* 이름표와 효과 */
 if(P.ph!=='res'||t>1.1)E.forEach((e,k)=>{const o=view3.at(e.id);if(!o)return;const show=k!==m&&(P.ph==='res'||hunter(k)||!amH&&m>=0||m<0);if(k===m&&P.ph!=='intro'&&P.ph!=='res'&&!(e.k))return;if(!show&&k!==m)return;const p=view3.proj(o.g.position.x,e.k?1.9:2.05,o.g.position.z);if(!p.in||p.x<-.1||p.x>1.1)return;const X=p.x*W,Y=p.y*H2;if(k===m){txt('나',X,Y,34,'#ffe14d',9);return}fit(nm(e.n),X,Y,25,170,'#fff',7,'center',hunter(k)?'#c22b3a':'#2b2350');if(hunter(k))hammer(X,Y-36,1)});
 for(const f of fxs){f.t+=dt;const p=view3.proj(f.x,f.y+(f.k==='txt'?f.t*1.1:0),f.z);if(!p.in)continue;const X=p.x*W,Y=p.y*H2;if(f.k==='txt'){x.globalAlpha=cl((1.5-f.t)*2);const z=52*bk(f.t*5);txt(f.s,X,Y,Math.max(1,z),'#fff',12,'center',f.c);x.globalAlpha=1}else if(f.k==='star'||f.k==='puff'){const n=f.k==='star'?9:8;for(let i=0;i<n;i++){const a=i/n*6.283+f.r,d=20+f.t*(f.k==='star'?190:120);x.globalAlpha=cl(1-f.t*1.6);x.fillStyle=f.k==='star'?['#ffe14d','#ff7ac0','#fff'][i%3]:'#ffffff';x.beginPath();x.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d*.8,f.k==='star'?11:20*cl(1-f.t),0,7);x.fill()}x.globalAlpha=1}else if(f.k==='note'){for(let i=0;i<3;i++){const q=f.t*1.1-i*.22;if(q<0||q>1)continue;x.globalAlpha=1-q;x.strokeStyle='#ffe14d';x.lineWidth=9;x.beginPath();x.ellipse(X,Y+40,q*190,q*105,0,0,7);x.stroke()}x.globalAlpha=cl(2-f.t*1.3);txt('♪',X+Math.sin(f.t*8)*12,Y-f.t*50,64,'#ffe14d',12);x.globalAlpha=1}else if(f.k==='hint'){x.globalAlpha=cl(f.t*3)*cl((3-f.t)*1.4)*.9;x.strokeStyle='#ff7ac0';x.setLineDash([18,14]);x.lineDashOffset=-f.t*50;x.lineWidth=8;x.beginPath();x.ellipse(X,Y,150,92,0,0,7);x.stroke();x.setLineDash([]);txt('?',X,Y,80,'#ff7ac0',14,'center','#fff');x.globalAlpha=1}}
 fxs=fxs.filter(f=>f.t<(f.k==='hint'?3:1.5));
 /* 화면 밖 휘파람 방향 */
 if(nearH>0&&!amH&&P.ph==='seek'){const g=x.createRadialGradient(400,560,330,400,560,760),a=nearH*(.55+.45*Math.sin(performance.now()/130));g.addColorStop(0,'rgba(255,40,70,0)');g.addColorStop(1,`rgba(255,40,70,${.75*a})`);x.fillStyle=g;x.fillRect(0,0,W,H2)}
 /* 위쪽 띠 */
 const n=M.p.length,w=Math.min(118,(W-190)/n);rr(10,10,W-20,112,28,'#2b2350d9');const pt=sum(rd.i);M.p.forEach((p,k)=>{const X=24+w*(k+.5),h=hunter(k)&&P.ph!=='intro';if(k===m)rr(X-w/2+3,16,w-6,100,20,'#ffffff2b');x.globalAlpha=gone(k)?.35:1;blob(X,74,24,k);if(k===sk())hammer(X+26,40,.95);else if(hs[k])txt('✕',X+22,42,36,'#ff7d8a',7);x.globalAlpha=1;txt(pt[k]+'점',X,98,24,'#ffd24a')});
 if(P.ph==='seek'||P.ph==='hide'){const c=Math.ceil(P.left/1000),r=P.ph==='seek'&&c<=10;rr(W-152,22,128,88,24,r?'#ff3b4e':P.ph==='hide'?'#2f9a5a':'#7a3ff0');txt(P.ph==='hide'?'숨기':'찾기',W-88,42,24,'#fff');txt(c,W-88,80,56*(r?1+.12*Math.sin(performance.now()/90):1),'#fff');if(c!==lastC){lastC=c;if(r||P.ph==='hide'&&c<=5)S.cnt()}const l=M.p.filter((_,k)=>alive(k)).length;rr(W-190,130,176,46,23,'#2b2350c8');txt('숨은 친구 '+l,W-102,154,27,'#fff')}
 if(P.ph==='intro'||P.ph==='wait'){x.fillStyle='rgba(35,26,77,.62)';x.fillRect(0,130,W,H2);const e=bk(t/.4);txt((rd.i+1)+' / '+C.ROUNDS+' 판',400,250,46,'#ffe14d',10);x.save();x.translate(400,340);x.scale(e,e);txt(W0?W0.m.n:'준비!',0,0,104,'#fff',22);x.restore();if(m>=0){rr(60,440,680,330,36,ME&&ME.hunt?'#ff5d6c':'#3d8bff');blob(170,690,74,m);if(ME&&ME.hunt)hammer(262,560,2.4);txt(ME&&ME.hunt?'나는 술래!':'나는 숨는 친구!',470,520,60,'#fff',10);wrap(ME&&ME.hunt?'수상한 물건을 톡 누르면 달려가서 뿅! 아무거나 때리면 3초씩 깎여요':'물건 옆에서 변신! 똑같은 물건인 척 가만히 있어요',480,635,36,430,'#fff')}else fit('술래는 '+nm(M.p[sk()].n),400,540,56,700,'#fff',10);const c=Math.ceil(P.left/1000);if(c<=3){txt(c,400,930,190,'#fff',26);if(c!==lastC){lastC=c;S.cnt()}}return}
 BT[0].on=BT[1].on=false;
 if(ME&&!amH&&(P.ph==='seek'||P.ph==='hide')){const p=C.nearProp(ME,W0),can=p&&p.k!==ME.k;BT[0].on=true;btn(BT[0],can?'#7a3ff0':ME.k?'#8f8aa8':'#a9a3c4',can?'변신':ME.k?'풀기':'변신',can?C.K[p.k].n:ME.k?C.K[ME.k].n:'물건 옆에서',cdT/1.2,can);if(P.ph==='seek'){BT[1].on=true;btn(BT[1],'#ffb21e','휘파람',(5-(ta[key(rd.i,m)]||0))+'번',cdW/6)}}
 if(P.ph==='hide'&&ME&&!amH){ban(ME.k?'좋아요! 자리 잡고 가만히':'물건 옆에서 변신을 눌러요',ME.k?'#2f9a5a':'#7a3ff0')}else if(P.ph==='seek'&&t<2.6)ban(amH?'수상한 물건을 찾아 톡!':'술래가 나왔다! 가만히 있어요','#ff3b4e');else if(late&&t%1000<1e9&&P.left>7600&&P.left<10000)ban('10초 남았어요! 술래가 빨라져요','#ff3b4e');
 if(stun>0&&ME)txt('어질어질~',400,520,58,'#fff',12);
 if(popA>0){popA-=dt;x.globalAlpha=cl(popA*2);fit(popT,400,306,54,740,'#fff',13);x.globalAlpha=1}
 if(m<0)txt('구경하는 중',400,H2-40,36,'#fff',9);
 if(joy&&joy.on){x.globalAlpha=.42;x.fillStyle='#fff';x.beginPath();x.arc(joy.x,joy.y,88,0,7);x.fill();x.globalAlpha=.9;x.beginPath();x.arc(joy.x+joy.dx*62,joy.y+joy.dy*62,40,0,7);x.fill();x.globalAlpha=1}
 if(P.ph==='res')resHud(t,dt)}
function btn(b,c,s,s2,cd,glow){const z=glow?1+Math.sin(performance.now()/140)*.05:1;x.save();x.translate(b.x,b.y);x.scale(z,z);x.fillStyle='#0004';x.beginPath();x.arc(0,10,b.r,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(0,0,b.r+6,0,7);x.fill();x.fillStyle=c;x.beginPath();x.arc(0,0,b.r,0,7);x.fill();if(cd>0){x.fillStyle='#0006';x.beginPath();x.moveTo(0,0);x.arc(0,0,b.r,-1.5708,-1.5708+6.2832*cl(cd));x.fill()}txt(s,0,-b.r*.1,b.r*.52,'#fff');fit(s2,0,b.r*.45,b.r*.27,b.r*1.6,'#fff');x.restore()}
function ban(s,c){x.font=`400 38px ${JUA}`;const w=Math.min(720,x.measureText(s).width+56);rr(400-w/2,188,w,62,31,c);fit(s,400,220,38,w-40,'#fff')}
function resHud(t,dt){const h=HT(rd.i),n=M.p.length,all=Object.keys(h).length>=n-1;txt(all?'모두 찾았다!':'숨기 성공!',400,205,92*bk(t/.4)+1,all?'#ffe14d':'#7dffab',20);if(t<1.6)return;const q=pts(rd.i),s=sum(rd.i+1),od=M.p.map((_,k)=>k).sort((a,b)=>s[b]-s[a]),hh=Math.min(78,470/n),y0=H-hh*n-46;rr(36,y0-60,728,hh*n+90,32,'#2b2350e8');txt('이번 판 점수',230,y0-26,32,'#cfc6ff');txt('합계',660,y0-26,32,'#cfc6ff');od.forEach((k,r)=>{const e=cl((t-1.7-r*.1)/.25),Y=y0+r*hh;if(!e)return;x.globalAlpha=e;rr(50,Y,700,hh-8,20,k===me()?'#ffe9a8':'#fff');blob(94,Y+hh-15,Math.min(24,hh*.33),k);fit(nm(M.p[k].n),134,Y+hh*.45,29,235,'#2b2350',0,'left');fit(k===sk()?'술래 · '+Object.values(h).filter(v=>v.by===k).length+'명 찾음':h[k]?Math.max(0,Math.round((h[k].t-rd0(rd.i))/1000))+'초 버팀':'끝까지 숨음!',382,Y+hh*.45,24,170,'#6b5fa8',0,'left');txt('+'+q[k],600,Y+hh*.45,38,'#1f9a56');txt(s[k],700,Y+hh*.45,40,'#2b2350');x.globalAlpha=1})}
function wrap(s,X,Y,z,w,c){x.font=`400 ${z}px ${JUA}`;const L=[''];s.split(' ').forEach(q=>{const n=L[L.length-1]+(L[L.length-1]?' ':'')+q;if(x.measureText(n).width>w)L.push(q);else L[L.length-1]=n});L.forEach((l,i)=>txt(l,X,Y+(i-(L.length-1)/2)*z*1.25,z,c||'#2b2350'))}
/* ---------- 매 순간 ---------- */
let lt=performance.now(),hintN=0;
function frame(q){requestAnimationFrame(frame);const dt=Math.min(.1,(q-lt)/1000);lt=q;if(V!=='play'||!M||!view3||document.hidden)return;tickAll(dt,q);view3.draw();hud(dt)}
function tickAll(dt,q){if(wi!==rd.i)enterRound();const o=P.ph;P=phase();if(P.ph!==o){lastC=-1;if(P.ph==='hide')S.go();if(P.ph==='seek'){S.go();hintN=0;if(ME&&ME.hunt)say('')}if(P.ph==='res'){joy=null;popA=0;fxs=[];tgt=goalP=null;S.win()}}
 if(P.ph==='res'&&P.t>=C.RES){if(rd.i+1<C.ROUNDS){if(sim()){rd={i:rd.i+1,at:now()+300};if(!solo){my.rd=rd;put({rd})}}else if(P.t>C.RES+6000)rd={i:rd.i+1,at:now()+300};return}if(!ended){ended=true;setBusy(false);finish();return}}
 late=P.ph==='seek'&&P.left<10000;
 if(P.ph==='seek'||P.ph==='hide'){mine(dt);if(sim())bots(dt,P.t/1000)}
 if(P.ph==='seek')while(hintN<C.WH.length&&P.t/1000>C.WH[hintN]){const r=C.rng(M.seed+hintN*31+rd.i*7);E.forEach((e,k)=>{const a=r()*6.283,d=r()*2.4;if(alive(k)){fx('hint',e.x+Math.cos(a)*d,.3,e.z+Math.sin(a)*d);if(sim())for(const j in bsim)if(hunter(+j)&&Math.random()<.45){bsim[j].g={x:cl(e.x+(Math.random()-.5)*4,-14,14),z:cl(e.z+(Math.random()-.5)*4,-10,10)};bsim[j].wt=5}}});S.hint();hintN++;say('어? 저 근처에서 소리가!')}
 nearH=0;for(let k=0;k<E.length;k++){const e=E[k];e.hunt=hunter(k);if(e.hunt)e.k='';e.dizzy=Math.max(0,e.dizzy-dt);e.sw=Math.max(0,e.sw-dt*3.2);const mv=Math.hypot(e.x-e.lx,e.z-e.lz);e.lx=e.x;e.lz=e.z;e.seenMv=mv>.004?1:Math.max(0,e.seenMv-dt*.9);if(ME&&!ME.hunt&&e.hunt&&P.ph==='seek'){const d=Math.hypot(e.x-ME.x,e.z-ME.z);nearH=Math.max(nearH,cl(1-(d-1.5)/5))}
  e.hop=P.ph==='res'&&alive(k)&&P.t>900||P.ph==='res'&&k===sk()&&Object.keys(HT(rd.i)).length>=E.length-1}
 if(nearH>0&&q-lastBeat>900-nearH*560){lastBeat=q;S.beat(nearH)}
 const L=P.ph==='res'?E.map((e,k)=>alive(k)?{...e,k:P.t>900?'':e.k}:e):E;view3.sync(L,dt,q/1000);
 const f=ME||E[sk()],fo=view3.at(f.id),X=fo?fo.g.position.x:f.x,Z=fo?fo.g.position.z:f.z,sx=shake>0?(Math.random()-.5)*shake*.5:0;shake=Math.max(0,shake-dt*2.4);
 if(P.ph==='res')view3.look(0,0,1.86,dt);else view3.look(X+sx,Z+sx,1,dt);
 if(P.ph==='seek'||P.ph==='hide'){const p=ME&&!ME.hunt&&C.nearProp(ME,W0);if(p&&p.k!==ME.k)view3.ring(p.x,p.z,p.r+.25,'#b388ff');else if(ME&&ME.hunt&&tgt){const o=tgt.e!=null?E[tgt.e]:W0.props[tgt.p];view3.ring(o.x,o.z,(o.r||C.rad(o))+.25,'#ff3b4e')}else if(ME)view3.ring(X,Z,.72,'#ffe14d');else view3.ring(null)}else view3.ring(null);
 if(goalP)view3.goal(goalP.x,goalP.z,q/1000);else view3.goal(null);
 if(P.ph!=='res')sendPos()}
/* ---------- 누르기 ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};let pid=null,p0=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();if(V!=='play'||!M)return;const p=pos(e);for(const b of BT)if(b.on&&Math.hypot(p.x-b.x,p.y-b.y)<b.r+12){b.f();return}if(pid!=null)return;pid=e.pointerId;p0=p;joy={x:p.x,y:p.y,dx:0,dy:0,on:false};try{cv.setPointerCapture(pid)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!joy)return;const p=pos(e),dx=p.x-joy.x,dy=p.y-joy.y,l=Math.hypot(dx,dy);if(!joy.on&&l>26)joy.on=true;if(joy.on){const m=Math.min(1,l/88);joy.dx=dx/(l||1)*m;joy.dy=dy/(l||1)*m;if(l>150){joy.x=p.x-dx/l*150;joy.y=p.y-dy/l*150}}});
const up=e=>{if(e.pointerId!==pid)return;const t=joy&&!joy.on&&e.type==='pointerup',p=pos(e);pid=null;joy=null;if(t&&V==='play'&&M)tap(p)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
const KM={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d'};
addEventListener('keydown',e=>{if(V!=='play'||document.getElementById('ttkInv')||document.getElementById('ttkNk'))return;const k=KM[e.code]||e.key;if(/^Arrow|^[wasd]$/.test(k)){e.preventDefault();keys[k]=1}else if(k===' '||k==='Enter'){e.preventDefault();if(e.repeat)return;au();if(ME&&ME.hunt&&P.ph==='seek'&&canMove()){let b=null,bd=2.6;const te=(o,r,t)=>{const dx=o.x-ME.x,dz=o.z-ME.z,d=Math.hypot(dx,dz)-r,f=(dx*Math.sin(ME.a)+dz*Math.cos(ME.a))/(Math.hypot(dx,dz)||1),s=d+(1-f)*1.1;if(d<1.9&&s<bd){bd=s;b=t}};E.forEach((o,j)=>alive(j)&&te(o,C.rad(o),{e:j}));W0.props.forEach((o,j)=>te(o,o.r,{p:j}));if(b){tgt=b;tgt.to=2}}else morph()}else if(e.code==='KeyQ'||k==='Shift'){e.preventDefault();taunt()}});
addEventListener('keyup',e=>{const k=KM[e.code]||e.key;delete keys[k]});addEventListener('blur',()=>{keys={}});
/* ---------- 화면 (첫 화면 · 방 · 결과) ---------- */
let V='menu';const ov=$('ov');
function view(v){V=v;ov.classList.toggle('on',v!=='play');document.body.classList.toggle('ptPlay',v==='play');$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function note(s){const e=$('nst');if(e)e.textContent=s||''}
function av(k,z=44){const c=document.createElement('canvas');c.width=c.height=z*2;const o=x;try{x=c.getContext('2d');x.scale(z*2/100,z*2/100);blob(50,92,34,k)}finally{x=o}return c.toDataURL()}
const AV=[];
function drawMenu(){ov.innerHTML=`<div class="card"><h2>🫥 변신 숨바꼭질</h2><p>물건으로 변신해서 꼭꼭 숨어요!<br>술래는 수상한 물건을 찾아 뿅망치로 콩!</p>
<p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b" id="mQuick" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">⚡ 아무나 바로 하기</button><button class="b gray" id="mSolo" type="button">🤖 로봇이랑 연습</button><p class="st" id="nst"></p>
<div class="tipbox">👇 <b>끌면</b> 달리고, <b>톡 누르면</b> 그 자리로 가요.<br>🎭 숨는 친구: 물건 옆에서 <b>변신</b>, 그다음엔 가만히!<br>🔨 술래: 수상한 물건을 <b>톡</b>. 틀리면 3초가 깎여요.</div></div>`;
 $('mFriend').onclick=()=>make(false);$('mQuick').onclick=quick;$('mSolo').onclick=()=>{au();solo=true;room=null;start()};bindNick()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room&&my){my.n=n;be.update(room,{n})}}):note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();note('연결하는 중…');try{await net();await f()}catch(e){room=null;note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑 연습은 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(isPub){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),o=await be.read(c);if(!Object.values(o).some(fresh)){await enter(c,isPub);return}}throw 0})}
function quick(){return guard(async()=>{const L=await be.lobby(),a=[];for(const u in L){const v=L[u],q=v&&v.hty;if(u!==uid()&&q&&now()-q.ts<13000&&q.n<MAX&&!(TTK.isBlocked&&TTK.isBlocked(u)))a.push(q)}a.sort((p,q)=>q.n-p.n);for(const q of a){try{await enter(String(q.code),true);return}catch(e){}}const c=code5();await enter(c,true)})}
let sig='';
function drawRoom(force){if(!AV.length)for(let i=0;i<6;i++)AV.push(av(i));const f=folks(),host=isHost(),n=f.length,others=f.filter(p=>p.u!==uid());let m2=null;for(const p of f)if(p.v.m&&okM(p.v.m)&&typeof p.v.pe==='number'&&p.v.pe>now())m2=p.v.m;
 const wait=m2?!m2.p.some(p=>p.u===uid()):others.some(p=>typeof p.v.pe==='number'&&p.v.pe>now()+500);const people=(window.TTK&&TTK.people?TTK.people():[]).filter(p=>!f.some(q=>q.u===p.u)),fr=(window.TTK&&TTK.friends?TTK.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map(p=>[p.u,p.n]),host,wait,people.map(p=>p.u+p.n),fr,fill,pub,Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const top=ov.querySelector('.card')?ov.querySelector('.card').scrollTop:0;
 const slot=k=>{const p=f[k];if(!p)return`<li class="em"><i>+</i><span>${k<5&&fill?'🤖 로봇':'빈자리'}</span></li>`;const nf=p.u!==uid()&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li><img src="${AV[k]}" alt=""><span>${k===0?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐ 친구 신청'}</button>`:p.u!==uid()?'<em>⭐ 친구</em>':''}</li>`};
 const on=new Set(people.map(p=>p.u)),row=(p,isF)=>`<li><span>${on.has(p.u)?'🟢':'⚪'} ${isF?'⭐ ':''}${esc(p.n)}</span>${on.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 const inv=fr.sort((a,b)=>on.has(b.u)-on.has(a.u)).map(p=>row(p,1)).concat(people.filter(p=>!fr.some(q=>q.u===p.u)).slice(0,12).map(p=>row(p,0))).join('');
 ov.innerHTML=`<div class="card room"><h2>${pub?'⚡ 바로 하기 방':'👫 친구 방'} <small>${n}/${MAX}명</small></h2><ul class="slots">${[0,1,2,3,4,5].map(slot).join('')}</ul>
 ${wait?'<p class="st">지금 한 판 하는 중이에요. 끝나면 같이 시작해요!</p>':host?`<button class="b" id="go" type="button">▶ 시작!${n<2?' (로봇이랑)':''}</button><label class="ck"><input type="checkbox" id="fill" ${fill?'checked':''}> 5명이 안 되면 로봇 채우기</label>`:`<p class="st">👑 ${esc(f[0]?f[0].n:'')}님이 시작하면 바로 해요</p>`}
 <button class="b kk" id="kk" type="button">💬 카톡으로 친구 부르기</button><p class="st" id="nst"></p>
 <h3>⭐ 친구와 지금 접속한 사람</h3><ul class="inv">${inv||'<li class="none">아직 없어요. 카톡으로 불러 보세요. 같이 한 사람에게 친구 신청을 하면 여기에 남아요.</li>'}</ul>
 <p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p><button class="b gray" id="out" type="button">나가기</button></div>`;ov.querySelector('.card').scrollTop=top;
 if($('go'))$('go').onclick=()=>{au();start()};if($('fill'))$('fill').onchange=e=>{fill=e.target.checked;store.set('fill',fill);drawRoom()};$('out').onclick=leave;$('kk').onclick=kakao;bindNick();bindF(ov)}
const asked={};
function ask1(k,ms){asked[k]=1;setTimeout(()=>{delete asked[k];if(V==='room')drawRoom()},ms)}
function bindF(r){r.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.fr,'req',b.dataset.n);b.disabled=true;b.textContent='신청함';ask1('f'+b.dataset.fr,60000)});
 r.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ask1('i'+b.dataset.iv,15000);b.disabled=true;b.textContent='부르는 중…';invite(b.dataset.iv)});
 r.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.cm,'come',b.dataset.n);ask1('c'+b.dataset.cm,60000);b.disabled=true;b.textContent='보냈어요'})}
const invite=u=>be.lob({hinv:{to:u,code:room,ts:now()}});
async function kakao(){const url='https://ttokttokgame.com/hide.html?room='+room,t='변신 숨바꼭질 하자! 🫥 누르면 바로 내 방으로 들어와요';try{if(navigator.share){await navigator.share({title:'변신 숨바꼭질',text:t,url});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+url);note('주소를 복사했어요. 카톡에 붙여넣어 보내 주세요.')}catch(e){note('주소창의 주소를 복사해서 보내 주세요.')}}

let wins=store.get('wins',0);
function finish(){const s=sum(C.ROUNDS),pl=C.places(s),od=M.p.map((_,k)=>k).sort((a,b)=>s[b]-s[a]),k=me(),r=k<0?0:pl[k];if(r===1){wins++;store.set('wins',wins)}const ks=Object.keys(myK),fk=ks.length?ks[Math.floor(Math.random()*ks.length)]:C.KL[wins%C.KL.length];const FT='<b>'+C.K[fk].n+'</b> '+C.K[fk].f;myK={};const id=M.id;setTimeout(()=>{if(!M||M.id!==id)return;V='end';document.body.classList.remove('ptPlay');$('emoBar').hidden=solo;ov.classList.add('on');if(!AV.length)for(let i=0;i<6;i++)AV.push(av(i));
 ov.innerHTML=`<div class="card"><h2>${k<0?'한 판 끝!':r===1?'🏆 우승!':r+'등!'}</h2><ul class="fin">${od.map(q=>{const p=M.p[q],nf=!p.b&&q!==k&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li class="${q===k?'me':''}"><b>${['🥇','🥈','🥉'][pl[q]-1]||pl[q]}</b><img src="${AV[q]}" alt=""><span>${esc(p.n)}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}">⭐ 친구</button>`:''}<i>${s[q]}점</i></li>`}).join('')}</ul>
 ${solo?'<button class="b" id="again" type="button">↻ 한 판 더</button><button class="b" id="toF" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">👫 친구랑 하기</button>':'<button class="b" id="again" type="button">🎮 한 판 더 (방으로)</button><button class="b kk" id="kk" type="button">💬 친구 더 부르기</button>'}<button class="b gray" id="out" type="button">나가기</button><p class="st" id="nst"></p>
 <div class="tipbox">🏆 지금까지 우승 ${wins}번<br>💡 ${FT}</div><div class="endad"><p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="endAd"></div></div></div>`;
 bindF(ov);$('again').onclick=()=>{au();if(solo)start();else{M=null;ended=false;P={ph:'none',t:0,left:0};if(my)my.pe=0;be.update(room,{pe:0});view('room')}};if($('toF'))$('toF').onclick=()=>{solo=false;M=null;view('menu');make(false)};if($('kk'))$('kk').onclick=kakao;$('out').onclick=()=>{if(solo){solo=false;M=null;view('menu')}else leave()};
 const a=$('endAd');if(a)a.innerHTML='<iframe title="쿠팡 추천 상품" src="cp-banner.html?w=300&h=150" width="300" height="150" frameborder="0" scrolling="no" style="border:0;max-width:100%"></iframe>'},300)}
/* ---------- 정해진 말 ---------- */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');
$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]=q;be.update(room,{q});S.tap()};
/* ---------- 나머지 ---------- */
$('snd').onclick=()=>{au();mute=!mute;store.set('mute',mute);$('snd').textContent=mute?'🔇':'🔊'};$('snd').textContent=mute?'🔇':'🔊';
$('fsBtn').onclick=()=>{const b=$('boardBox'),on=!b.classList.contains('fs');b.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';try{on?b.requestFullscreen&&b.requestFullscreen().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room&&be&&my){my.ts=now();be.update(room,{ts:my.ts})}else{keys={};joy=null;pid=null}});
window.__hide={C,get M(){return M},get P(){return P},get V(){return V},get E(){return E},get ME(){return ME},get rd(){return rd},get W0(){return W0},hits:()=>hits,ta:()=>ta,miss:()=>miss,sum:()=>sum(C.ROUNDS),order:()=>order,start,tap,morph,taunt,hit,tickAll,hud,phase,get view3(){return view3},get room(){return room},folks,set nowOff(v){},sk};
view3=Hide3D($('gl'));if(!view3){ov.innerHTML='<div class="card"><h2>화면을 그릴 수 없어요</h2><p>이 기기나 인터넷 앱이 입체 화면을 지원하지 않아요. 다른 브라우저로 열어 주세요.</p></div>';return}
view('menu');requestAnimationFrame(frame);
window.__hideInvite=(u,n)=>{if(!room||V!=='room')return false;invite(u);ask1('i'+u,15000);note((n||'친구')+'님을 불렀어요.');return true};
const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');
if(rq.length===5)guard(()=>enter(rq,false));else if(iu)make(false).then(()=>{if(room){invite(iu);ask1('i'+iu,20000);note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}});
})();

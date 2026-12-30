/* 뒤뚱뒤뚱 장애물 달리기: 각자 폰으로 최대 6명. 방 정보는 서버에 잠깐만 있고 나가면 지워져요 */
(function(){
const C=WobbleCore,$=i=>document.getElementById(i),cv=$('board'),W=800,H=1120,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let x=cv.getContext('2d');
const COL=['#ff5d6c','#3d8bff','#ffb21e','#2fbf71','#a05cff','#ff7ac0'],JUA='Jua,"Noto Sans KR",sans-serif',MAX=C.MAX,W0={ph:'none',r:0,t:0,left:0};
const EMO={hi:'안녕! 👋',more:'한판 더! 🎮',gg:'잘했어! 👍',wow:'와! 😮',ha:'으하하! 😆',ty:'고마워! 🙏'};
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem('wobble-'+k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('wobble-'+k,JSON.stringify(v))}catch(e){}}};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bk=v=>{v=cl(v);const s=1.7;return 1+(s+1)*Math.pow(v-1,3)+s*Math.pow(v-1,2)},buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* ---------- 소리 ---------- */
let AC=null,mute=store.get('mute',false),bgT=0,bgN=0;
function au(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume()}
function beep(f,d=.12,v=.1,type='triangle',w=0,to){if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const S={tap:()=>beep(640,.05,.07),jump:()=>beep(420,.16,.09,'sine',0,860),land:()=>beep(170,.08,.09,'sine',0,90),hit:()=>{beep(240,.2,.16,'square',0,70);beep(900,.25,.07,'sine',.03,300)},fall:()=>beep(880,.6,.1,'sine',0,120),door:()=>{beep(300,.12,.12,'square',0,120);beep(760,.12,.07,'triangle',.05)},wall:()=>beep(130,.16,.16,'square',0,80),fin:()=>[659,784,988,1319].forEach((f,i)=>beep(f,.2,.11,'triangle',i*.08)),good:()=>{beep(880,.09,.1);beep(1320,.12,.08,'triangle',.06)},cnt:()=>beep(660,.14,.12),go:()=>{beep(990,.4,.14);beep(1320,.4,.08,'triangle',.02)},win:()=>[523,659,784,1047,1319].forEach((f,i)=>beep(f,.25,.12,'triangle',i*.1)),lose:()=>[440,392,330,262].forEach((f,i)=>beep(f,.24,.09,'triangle',i*.14))};
const MEL=[72,0,76,79,81,79,76,0,74,0,77,81,79,77,74,71],MF=[69,72,76,72,81,76,72,69,68,71,76,71,80,76,71,68],BS=[48,53,50,55],hz=n=>440*2**((n-69)/12);
setInterval(()=>{if(!AC||mute||document.hidden||V!=='play'||!M)return;if(AC.currentTime<bgT-.12)return;if(bgT<AC.currentTime-.3)bgT=AC.currentTime+.05;const n=bgN++,f=P.r===2,w=bgT-AC.currentTime,q=(f?MF:MEL)[n%16];if(q)beep(hz(q),.13,.024,'triangle',w);if(n%4===0)beep(hz(f?[45,45,44,44][(n>>2)%4]:BS[(n>>2)%4]),.22,.045,'sine',w);if(n%4===2)beep(2200,.03,.012,'square',w,1200);bgT+=f?.15:.165},60);
/* ---------- 접속 ---------- */
let be=null,room=null,pub=false,all={},my=null,M=null,P=W0,solo=false,busy=false,ended=false;const fin={},bub={};
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20);
const uid=()=>be?be.uid:'me',now=()=>be&&!solo?be.now():Date.now(),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const mine=c=>D.ref(db,'hockey/wb'+c+'/p/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,'hockey/wb'+c+'/p'))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const o=get();if(o)D.set(mine(c),o).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,'hockey/wb'+c+'/p'),s=>cb(s.val()||{}))},
  update:(c,o)=>D.update(mine(c),o).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:o=>{if(o.wby)D.onDisconnect(D.ref(db,'hockey/lobby/p/'+u+'/wby')).remove();return D.update(lob,{n:nick(),...o}).catch(()=>{})}}}
const fresh=v=>v&&now()-(v.ts||0)<14000;
/* 방에 있는 사람: 들어온 차례대로. 맨 앞사람이 방장 */
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
const playing=()=>!!M&&!ended;
async function enter(code,isPub){solo=false;pub=!!isPub;const old=await be.read(code);const f=Object.values(old).filter(v=>now()-(v.ts||0)<14000);if(f.length>=MAX)throw'full';
 room=code;all={};my={n:nick(),ts:now(),j:now(),pub:pub?1:0};if(f.some(v=>v.pub))pub=true;await be.join(code,()=>my,recv);
 try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function leave(){if(room&&be){be.leave(room);be.lob({wby:null,wbinv:null})}room=null;all={};M=null;P=W0;setBusy(false);try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){leave();note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(m&&okM(m)&&!fin[m.id]&&(!M||m.at>M.at)&&now()<m.at+20000&&m.p.some(q=>q.u===uid()))begin({id:m.id,seed:m.seed,at:m.at,p:m.p.map((q,i)=>{const b=/^bot[0-9]$/.test(q.u);return{u:q.u,b:b?1:0,n:b?BOTN[i%BOTN.length]:nm0(q.n)}})})}
 if(M)for(const p of f){const k=M.p.findIndex(q=>q.u===p.u);if(k<0||p.u===uid())continue;for(let r=0;r<3;r++){const e=p.v.e&&p.v.e[M.id+'_'+r];if(okE(e,r))take(r,e);const t=p.v.f&&p.v.f[M.id+'_'+r];if(typeof t==='number'&&isFinite(t)&&t>0)FT[r+'_'+k]=t}
  dec(k,p.v.s);if(p.v.b&&!sim())for(const j in p.v.b)if(M.p[j]&&M.p[j].b)dec(+j,p.v.b[j])}
 for(const p of f){const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u)))bub[p.u]={k:q.k,t:q.t}}
 if(V==='room')drawRoom()}
function okM(m){return typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&/^[a-z0-9]{3,16}$/.test(m.id)&&Array.isArray(m.p)&&m.p.length>1&&m.p.length<=MAX&&m.p.every(p=>p&&typeof p.u==='string')}
const okL=a=>Array.isArray(a)&&a.length>0&&a.length<=MAX&&a.every(k=>Number.isInteger(k)&&M.p[k]);
const okE=(e,r)=>e&&typeof e.at==='number'&&okL(e.q)&&okL(e.o);
setInterval(()=>{if(!room||!be||!my)return;my.ts=now();my.n=nick();be.update(room,{ts:my.ts,n:my.n});if(pub&&isHost()&&!playing())be.lob({wby:{code:room,ts:my.ts,n:folks().length}});else if(pub&&my.ad)be.lob({wby:null});my.ad=pub&&isHost()&&!playing();if(V==='room')drawRoom()},4000);
/* ---------- 한 판 ---------- */
let fill=store.get('fill',true),v3=null,WL=null,wr=-1,E={},BR={},ST=[],ER=[],FT={},Q=[],keys={},joy=null,pid=null,jq=0,fxs=[],conf=[],shake=0,lastC=-1,lastPh='',popT='',popA=0,seg='',segA=0,spec=0;
const BOTN=['로봇 깡통','로봇 나사','로봇 삐빅','로봇 뚝딱','로봇 콩콩','로봇 덜컹'];
function start(){const f=solo?[{u:'me',n:nick()}]:folks().slice(0,MAX),p=f.map(q=>({u:q.u,n:q.n}));if(fill||solo||p.length<2)while(p.length<MAX)p.push({u:'bot'+p.length,n:BOTN[p.length%6],b:1});
 const seed=Math.floor(Math.random()*4294967295),m={id:'w'+seed.toString(36)+p.length,seed,p,at:now()+1200};
 if(solo)begin(m);else{my.m=m;for(const k of['e','f','s','b'])my[k]=null;my.pe=now()+280000;be.update(room,{m,e:null,f:null,s:null,b:null,pe:my.pe});be.lob({wby:null});begin(m)}}
function begin(m){if(M&&M.id===m.id)return;M=m;ST=[m.at];ER=[];FT={};Q=[m.p.map((_,k)=>k)];wr=-1;E={};ended=false;conf=[];fxs=[];P=W0;lastPh='';setBusy(true);if(!solo&&my&&room&&!(my.m&&my.m.id===m.id)){for(const k of['m','e','f','s','b'])my[k]=null;my.pe=now()+280000;be.update(room,{pe:my.pe,m:null,e:null,f:null,s:null,b:null})}view('play');if(!v3){v3=window.Wobble3D($('gl'));if(!v3){view('menu');M=null;note('이 기기에서는 3D 화면을 열 수 없어요. 다른 브라우저로 해 보세요.')}}}
function setBusy(b){if(window.TTK)TTK.busy=b}
const me=()=>M?M.p.findIndex(p=>p.u===uid()):-1,here=k=>M.p[k].b||solo||M.p[k].u===uid()||fresh(all[M.p[k].u]);
const sim=()=>{if(solo)return true;for(const p of M.p)if(!p.b&&(p.u===uid()||fresh(all[p.u])))return p.u===uid();return false};
/* 시간표: 판마다 방장이 끝난 때를 알려 줘요 */
function phase(){const n=now();for(let r=0;r<3;r++){const s=ST[r];if(s==null)break;if(n<s)return r?{ph:'res',r:r-1,t:(n-ER[r-1].at)/1000,left:s-n}:{ph:'wait',r:0,t:0,left:s-n};const e=ER[r];if(e&&n>=e.at){if(n<e.at+C.RES)return{ph:'res',r,t:(n-e.at)/1000,rt:(n-s-C.INTRO)/1000};if(r===2||e.q.length<2||solo&&!e.q.includes(me()))return{ph:'end',r,t:0};continue}const t=n-s;return t<C.INTRO?{ph:'intro',r,t:t/1000,left:C.INTRO-t,rt:(t-C.INTRO)/1000}:{ph:'run',r,t:(t-C.INTRO)/1000,rt:(t-C.INTRO)/1000}}return{ph:'end',r:2,t:0}}
function take(r,e){if(ER[r]||!Q[r])return;const q=e.q.filter(k=>Q[r].includes(k)),o=e.o.filter(k=>Q[r].includes(k));if(!q.length)return;ER[r]={at:e.at,q,o};if(r<2){Q[r+1]=q;ST[r+1]=e.at+C.RES}}
function enter1(r){wr=r;WL=C.gen(M.seed,r);v3.world(WL);E={};BR={};seg='';spec=0;const L=Q[r];L.forEach((k,i)=>{const e=C.make(WL,i,L.length);e.id='p'+k;e.k=k;e.b=M.p[k].b?C.brain(M.seed,k,r,solo?Math.min(2,wins):1):null;e.br=BR;E[k]=e});const c=focus();if(c)v3.look(c.x,c.y,c.z,1,{snap:1})}
const enc=e=>[wr,e.x.toFixed(2),e.z.toFixed(2),e.y.toFixed(2),e.a.toFixed(1),(e.g?1:0)+(e.stun>0?2:0)+(e.out>0?4:0)+(e.inv>0&&!e.stun?8:0)+(e.fin||e.dead?16:0)].join(',');
function dec(k,s){if(typeof s!=='string'||s.length>60)return;const a=s.split(',').map(Number),e=E[k];if(!e||a.length!==6||a.some(v=>!isFinite(v))||a[0]!==wr)return;const n=performance.now();if(e.sv!==s){const d=Math.max(.05,Math.min(.5,(n-(e.st||n-160))/1000));e.nvx=cl((a[1]-(e.tx==null?a[1]:e.tx))/d,-9,9);e.nvz=cl((a[2]-(e.tz==null?a[2]:e.tz))/d,-9,9);e.st=n;e.sv=s}e.tx=a[1];e.tz=a[2];e.ty=a[3];e.a=a[4];const f=a[5];e.g=f&1;e.stun=f&2?.3:0;e.out=f&4?.3:0;e.inv=f&8?.2:0;if(f&16&&!e.fin&&!e.dead){if(WL.final)e.dead=FT[wr+'_'+k]||P.t||1;else e.fin=FT[wr+'_'+k]||P.t||1}}
let lastS=0,lastSV='';
function send(f){if(solo||!room||!be)return;const n=performance.now();if(!f&&n-lastS<150)return;const o={},m=E[me()];if(m){const s=enc(m);if(s!==lastSV){o.s=s;lastSV=s}}if(sim())for(const k in E)if(E[k].b){const s=enc(E[k]);if(E[k].sent!==s){o['b/'+k]=s;E[k].sent=s}}if(Object.keys(o).length){lastS=n;be.update(room,o)}}
/* 방장이 판의 끝을 정해요 */
function judge(){const r=wr;if(ER[r]||P.ph!=='run'||P.r!==r)return;const t=P.t,L=Q[r],host=sim();if(!host&&t<C.CAP[r]+5)return;const val=k=>{const e=E[k];return e.k===me()||e.b?(WL.final?e.dead:e.fin):FT[r+'_'+k]||0};
 if(WL.final){const al=L.filter(k=>!val(k)&&here(k));if(al.length>1&&t<C.CAP[2])return;const o=L.slice().sort((a,b)=>((al.includes(b)?999:val(b))-(al.includes(a)?999:val(a)))||a-b);done(r,{at:Math.round(now()+900),q:[o[0]],o});return}
 const pr=L.filter(here),need=Math.min(C.pass(L.length,r),Math.max(1,pr.length)),F=L.filter(k=>val(k)).sort((a,b)=>val(a)-val(b));if(F.length<need&&t<C.CAP[r])return;const rest=L.filter(k=>!F.includes(k)).sort((a,b)=>here(b)-here(a)||(E[b].tz==null?E[b].best:E[b].tz)-(E[a].tz==null?E[a].best:E[a].tz)),o=F.concat(rest);done(r,{at:Math.round(now()+700),q:o.slice(0,Math.max(2,Math.min(C.pass(L.length,r),L.length))),o})}
function done(r,e){take(r,e);if(!solo&&room&&my){my.e=my.e||{};my.e[M.id+'_'+r]=e;be.update(room,{['e/'+M.id+'_'+r]:e})}}
function focus(){const m=E[me()];if(m&&!m.dead&&!(m.fin&&P.ph==='run'&&P.t>m.fin+1.6))return m;let b=null;for(const k in E){const e=E[k];if(e.dead||e.fin||!here(k))continue;if(!b||(WL.final?0:(e.z>b.z+(spec===+b.k?2:0))))b=e}if(b)spec=b.k;return b||m||Object.values(E)[0]}
/* ---------- 움직이기 ---------- */
function input(){let dx=0,dz=0;if(joy&&joy.on){dx=joy.dx;dz=-joy.dy}const kx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),kz=(keys.ArrowUp||keys.w?1:0)-(keys.ArrowDown||keys.s?1:0);if(kx||kz){dx=kx;dz=kz}const j=jq;jq=0;return{x:dx,z:dz,j}}
function pop(s){popT=s;popA=1.5}
function sfx(e,v){const mine=e.k===me();const dist=E[me()]?Math.hypot(e.x-E[me()].x,e.z-E[me()].z):9;for(;e.ei<e.ev.length;e.ei++){const q=e.ev[e.ei];if(q==='land')e.ld=1;if(!mine&&dist>9&&q!=='door')continue;if(/bar|ham|ball|push/.test(q)){fxs.push({x:e.x,y:e.y+.8,z:e.z,t:0,s:['쿵!','퍽!','콰당!','으악!'][Math.floor(Math.random()*4)],c:'#ff4b5c'});if(mine){S.hit();shake=.7;buzz(70)}}else if(mine){if(q==='jump')S.jump();else if(q==='land')S.land();else if(q==='fall'){S.fall();pop('풍덩!')}else if(q==='door')S.door();else if(q==='wall'){S.wall();fxs.push({x:e.x,y:e.y+1.4,z:e.z,t:0,s:'가짜 문!',c:'#7a5ad0'})}else if(q==='fin'){S.fin();buzz(50)}else if(q==='out'){S.fall();buzz(150)}else if(q==='back')S.good()}}}
function play(dt){const m=me(),run=P.ph==='run'||P.ph==='res'&&P.r===wr,host=sim(),n=Math.max(1,Math.ceil(dt*32)),h=dt/n,q=input();
 if(run)for(let i=0;i<n;i++){const t=P.rt-dt+h*(i+1);for(const k in E){const e=E[k],own=+k===m,bot=e.b&&host;if(!own&&!bot)continue;if(P.ph==='res'&&(e.fin||e.dead||WL.final))continue;C.step(e,own?(P.ph==='run'?{...q,j:i?0:q.j}:{x:0,z:0}):C.ai(e,e.b,WL,t),WL,t,h);for(const j in E)if(j!==k)C.bump(e,E[j]);if((e.fin||e.dead)&&!e.told){e.told=1;if(own&&!solo&&my){my.f=my.f||{};const v=+(e.fin||e.dead).toFixed(3);my.f[M.id+'_'+wr]=v;be.update(room,{['f/'+M.id+'_'+wr]:v});send(true)}}}}
 for(const k in E){const e=E[k];e.ei=e.ei||0;if(+k!==m&&!(e.b&&host)&&e.tx!=null){const a=Math.min(.22,(performance.now()-e.st)/1000);const X=e.tx+(e.nvx||0)*a,Z=e.tz+(e.nvz||0)*a,s=Math.hypot(X-e.x,Z-e.z)>5?1:Math.min(1,dt*13);e.x+=(X-e.x)*s;e.z+=(Z-e.z)*s;e.y+=(e.ty-e.y)*Math.min(1,dt*15);e.vx=e.nvx||0;e.vz=e.nvz||0;if(!WL.final)for(const o of WL.O)if(o.k==='door'&&Math.abs(e.z-o.z)<.6)for(let i=0;i<4;i++)if(o.real[i]&&Math.abs(e.x-C.DX[i])<1)BR[o.z+'_'+i]=1}
  sfx(e)}}
/* ---------- 그리기 ---------- */
function txt(s,X,Y,z,c='#222',st=0,al='center',sc='#2b2350',w){x.font=`400 ${z}px ${JUA}`;if(w)while(x.measureText(s).width>w&&z>12)x.font=`400 ${--z}px ${JUA}`;x.textAlign=al;x.textBaseline='middle';if(st){x.lineWidth=st;x.lineJoin='round';x.strokeStyle=sc;x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y)}
function rr(a,b,w,h,r,f){x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=f;x.fill()}
function blob(X,Y,r,k,o={}){const c=COL[k%6];x.save();x.translate(X,Y);x.fillStyle='#0002';x.beginPath();x.ellipse(0,3,r*.8,r*.2,0,0,7);x.fill();x.rotate(o.lean||0);const b=o.run!=null?Math.abs(Math.sin(o.run))*r*.16:0;x.translate(0,-r*.95-b);x.fillStyle=c;const e=k%6;if(e===0||e===4){x.beginPath();x.moveTo(-r*.75,-r*.4);x.lineTo(-r*.55,-r*1.25);x.lineTo(-r*.1,-r*.8);x.moveTo(r*.75,-r*.4);x.lineTo(r*.55,-r*1.25);x.lineTo(r*.1,-r*.8);x.fill()}else if(e===1||e===5){for(const s of[-1,1]){x.beginPath();x.ellipse(s*r*.35,-r*1.15,r*.2,r*.5,s*.15,0,7);x.fill()}}else for(const s of[-1,1]){x.beginPath();x.arc(s*r*.62,-r*.72,r*.32,0,7);x.fill()}
 x.beginPath();x.ellipse(0,0,r*(o.puff?1.05:.95),r,0,0,7);x.fill();x.fillStyle='#ffffff55';x.beginPath();x.ellipse(0,r*.32,r*.55,r*.48,0,0,7);x.fill();x.fillStyle='#2b2350';if(o.hurt){x.lineWidth=r*.1;x.strokeStyle='#2b2350';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.36-r*.13,-r*.28);x.lineTo(s*r*.36+r*.13,-r*.02);x.moveTo(s*r*.36+r*.13,-r*.28);x.lineTo(s*r*.36-r*.13,-r*.02);x.stroke()}}else for(const s of[-1,1]){x.beginPath();x.arc(s*r*.34,-r*.14,r*.13,0,7);x.fill()}
 x.fillStyle='#ff9bb0';for(const s of[-1,1]){x.beginPath();x.ellipse(s*r*.62,r*.12,r*.15,r*.1,0,0,7);x.fill()}x.strokeStyle='#2b2350';x.lineWidth=r*.07;x.lineCap='round';x.beginPath();if(o.puff){x.arc(0,r*.2,r*.1,0,7)}else if(o.hurt)x.arc(0,r*.38,r*.18,Math.PI*1.15,Math.PI*1.85);else x.arc(0,r*.06,r*.2,.3,Math.PI-.3);x.stroke();x.restore();if(o.tag)txt('나',X,Y+r*.5,r*.62,'#fff',9)}
const JB={x:668,y:962,r:88};
const TT=['첫 번째 판','두 번째 판','마지막 판'];
function hud(dt){x.clearRect(0,0,W,H);const r=wr,L=Q[r]||[],m=me(),ph=P.ph;if(!WL)return;
 for(const k in E){const e=E[k];if(e.out>0||e.dead||!here(k))continue;const p=v3.proj(e.x+(e.ox||0),e.y+(M.p[k].b?1.75:1.85),e.z);if(!p.in||p.x<-.1||p.x>1.1||p.y<0||p.y>1)continue;const X=p.x*W,Y=p.y*H;if(+k===m){x.fillStyle='#ffe14d';x.strokeStyle='#2b2350';x.lineWidth=5;x.beginPath();const b=Math.sin(performance.now()/170)*5;x.moveTo(X-16,Y-26+b);x.lineTo(X+16,Y-26+b);x.lineTo(X,Y-4+b);x.closePath();x.stroke();x.fill()}else txt(M.p[k].b?M.p[k].n.slice(3):M.p[k].n,X,Y-8,22,'#fff',6);const q=bub[M.p[k].u];if(q&&now()-q.t<3000){x.font=`400 28px ${JUA}`;const w=x.measureText(EMO[q.k]).width+26;rr(cl(X-w/2,4,W-w-4),Y-78,w,48,18,'#fff');txt(EMO[q.k],cl(X-w/2,4,W-w-4)+w/2,Y-53,28,'#2b2350')}}
 fxs=fxs.filter(f=>(f.t+=dt)<.9);for(const f of fxs){const p=v3.proj(f.x,f.y+f.t*1.4,f.z);if(p.in){x.globalAlpha=cl((.9-f.t)*3);txt(f.s,p.x*W,p.y*H,Math.max(1,58*bk(f.t*6)),'#fff',13,'center',f.c);x.globalAlpha=1}}
 rr(16,14,768,86,26,'#2b2350d9');txt(TT[r],116,40,27,'#ffe14d');
 if(WL.final){const al=L.filter(k=>!E[k].dead&&here(+k)).length;txt('끝까지 버티기!',116,74,24,'#fff');txt('남은 사람 '+al+'명',420,58,44,'#fff');txt(Math.max(0,P.ph==='run'?P.t:ER[r]?(ER[r].at-ST[r]-C.INTRO)/1000:0).toFixed(1)+'초',690,58,42,'#ffe14d')}
 else{const need=C.pass(L.length,r),F=L.filter(k=>E[k].fin||FT[r+'_'+k]).length;txt('통과 '+Math.min(F,need)+' / '+need,116,74,27,'#fff');const X0=240,X1=745;rr(X0,56,X1-X0,14,7,'#ffffff40');for(const s of WL.S)if(s.k==='rest'){x.fillStyle='#ffffff66';x.fillRect(X0+(X1-X0)*s.z/WL.len-1,50,3,26)}txt('🏁',X1+14,58,30);for(const k of L.slice().sort((a,b)=>(a===m)-(b===m))){const e=E[k],q=e.fin?1:cl(e.z/WL.len),X=X0+(X1-X0)*q;x.fillStyle='#fff';x.beginPath();x.arc(X,63,k===m?19:14,0,7);x.fill();x.fillStyle=COL[k%6];x.beginPath();x.arc(X,63,k===m?15:11,0,7);x.fill();if(k===m)txt('나',X,64,20,'#fff')}}
 const f=E[m];
 if(ph==='run'&&f&&!f.fin&&!f.dead){if(!WL.final){let s='';for(const q of WL.S)if(q.z<=f.z+4)s=q.k;if(C.NAME[s]&&seg!==s){seg=s;segA=2.2}}segA-=dt;if(segA>0&&C.NAME[seg]){x.globalAlpha=cl(segA*2);rr(230,116,340,54,27,'#ffffffe6');txt(C.NAME[seg],400,144,32,'#5a35c8');x.globalAlpha=1}
  if(WL.final&&P.t<3)txt('막대가 오면 뛰어요!',400,190,44,'#fff',10);if(WL.final)for(const g of WL.rings){const q=g.t-P.t;if(q>0&&q<3)txt('가장자리가 무너져요!',400,190,48,'#ffe14d',12)}
  x.globalAlpha=.92;x.fillStyle='#0003';x.beginPath();x.arc(JB.x,JB.y+9,JB.r,0,7);x.fill();x.fillStyle=f.g?'#ff5d6c':'#c9707d';x.beginPath();x.arc(JB.x,JB.y,JB.r,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=7;x.stroke();txt('점프',JB.x,JB.y+2,54,'#fff');x.globalAlpha=1;
  if(joy&&joy.on){x.globalAlpha=.42;x.fillStyle='#fff';x.beginPath();x.arc(joy.x,joy.y,88,0,7);x.fill();x.globalAlpha=.9;x.beginPath();x.arc(joy.x+joy.dx*62,joy.y+joy.dy*62,40,0,7);x.fill();x.globalAlpha=1}else if(r===0&&P.t<5&&f.z<2){x.globalAlpha=.75;x.strokeStyle='#fff';x.lineWidth=8;x.beginPath();x.arc(190,930,80,0,7);x.stroke();const b=Math.sin(performance.now()/260)*26;x.fillStyle='#fff';x.beginPath();x.arc(190,912+b*.6,34,0,7);x.fill();txt('끌어서 달리기',190,1048,32,'#fff',8);x.globalAlpha=1}
  if(!WL.final&&P.t>C.CAP[r]-10)txt(Math.ceil(C.CAP[r]-P.t),400,230,96,'#ff4b5c',16,'center','#fff')}
 else if(ph==='run'){const fo=focus();if(f&&f.fin){const v=k=>E[k].fin||FT[r+'_'+k]||0,late=L.filter(k=>+k!==m&&v(k)&&v(k)<f.fin).length>=C.pass(L.length,r);txt(late?'조금 늦었어요!':'통과! 🎉',400,300,late?84:104,'#fff',20,'center',late?'#5a35c8':'#2f9e60')}else{rr(170,1010,460,60,30,'#2b2350cc');txt((f?'떨어졌어요 · ':'')+(fo&&fo!==f?M.p[fo.k].n+' 구경 중':'구경하는 중'),400,1041,30,'#fff',0,'center','',430)}}
 popA-=dt;if(popA>0){x.globalAlpha=cl(popA*2);txt(popT,400,420,96,'#fff',18,'center','#3d8bff');x.globalAlpha=1}
 if(ph==='intro'){const c=Math.ceil(P.left/1000);if(P.t<2.1){const e=bk(P.t/.35);x.save();x.translate(400,330);x.scale(e,e);txt(TT[r],0,-60,64,'#fff',14);txt(WL.final?'끝까지 버텨라!':C.pass(L.length,r)<L.length?L.length+'명 중 '+C.pass(L.length,r)+'명 통과!':'끝까지 달려요!',0,40,86,'#ffe14d',18,'center','#2b2350',740);x.restore()}else if(c<=3){if(c!==lastC){lastC=c;S.cnt()}txt(c,400,430,260*(1+.3*((P.left%1000)/1000)),'#fff',34,'center','#ff5d6c')}}
 if(ph==='run'&&P.t<.9){x.globalAlpha=cl((.9-P.t)*3);txt('출발!',400,430,200*bk(P.t*5),'#ffe14d',30,'center','#ff5d6c');x.globalAlpha=1}
 if(ph==='res'&&ER[r]){const e=ER[r],ok=e.q.includes(m),a=bk(P.t/.4);x.save();x.translate(400,250);x.scale(a,a);txt(WL.final?(m===e.q[0]?'🏆 우승!':M.p[e.q[0]].n+' 우승!'):m<0||!L.includes(m)?'판 끝!':ok?'통과! 🎉':'아깝다, 탈락!',0,0,108,WL.final||ok?'#ffe14d':'#fff',22,'center',ok?'#2f9e60':'#5a35c8',760);x.restore();
  if(!WL.final){const n=e.o.length,hh=74;e.o.forEach((k,i)=>{const q=cl((P.t-.4-i*.1)/.2);if(!q)return;const g=e.q.includes(k),Y=360+i*hh;x.globalAlpha=q;rr(170+(1-q)*200,Y,460,hh-10,22,k===m?'#ffe9a8':g?'#ffffffee':'#d5d3e0dd');blob(222+(1-q)*200,Y+58,23,k);txt(M.p[k].n,262+(1-q)*200,Y+33,29,'#2b2350',0,'left','',250);txt(g?'통과':'탈락',582+(1-q)*200,Y+33,27,g?'#1f9a56':'#c93747');x.globalAlpha=1})}}
 confetti(dt)}
function confetti(dt){conf=conf.filter(c=>c.y<H+30);for(const c of conf){c.y+=c.v*dt;c.a+=dt*5;x.save();x.translate(c.x+Math.sin(c.a)*20,c.y);x.rotate(c.a);x.fillStyle=c.c;x.fillRect(-9,-5,18,10);x.restore()}}
function party(n=80){for(let i=0;i<n;i++)conf.push({x:Math.random()*W,y:-Math.random()*500,v:220+Math.random()*280,c:COL[i%6],a:Math.random()*6})}
/* ---------- 매 순간 ---------- */
let lt=performance.now();
function frame(q){requestAnimationFrame(frame);const dt=Math.min(.1,(q-lt)/1000);lt=q;if(V!=='play'||!M||!v3)return;tick(dt,q)}
function tick(dt,q){P=phase();if(P.ph==='end'){if(!ended){ended=true;finish()}x.clearRect(0,0,W,H);v3.draw();confetti(dt);return}
 if(P.r!==wr||wr<0)enter1(P.r);const key=P.ph+P.r;if(key!==lastPh){lastPh=key;lastC=-1;jq=0;if(P.ph==='run')S.go();if(P.ph==='intro')S.good();if(P.ph==='res'){const ok=ER[P.r].q.includes(me());if(ok){S.win();party()}else if(Q[P.r].includes(me()))S.lose();joy=null}}
 if(P.rt==null)P.rt=-C.INTRO/1000;play(dt);judge();send();v3.move(P.rt);v3.setDoors(BR);
 if(!WL.final)Q[wr].forEach((k,i)=>{const e=E[k];if(e.fin)e.ox=(e.ox||0)+(((i+.5)/Q[wr].length*7.4-3.7)-e.x-(e.ox||0))*Math.min(1,dt*4)});
 const m=me(),win=P.ph==='res'&&ER[P.r]?ER[P.r].q:[];v3.sync(Object.values(E).filter(e=>here(e.k)).map(e=>{const own=e.k===m||e.b&&sim(),G=own&&!e.g?C.ground(WL,e.x,e.z,e.y,P.rt):null,o={id:e.id,x:e.x+(e.ox||0),y:e.y,z:e.z,a:P.ph==='res'&&win.includes(e.k)?Math.PI:e.a,col:e.k,g:e.g||e.fin,sp:e.fin?0:Math.hypot(e.vx,e.vz),stun:e.stun>0,out:e.out>0,inv:e.inv>.05&&P.ph==='run'&&P.t>1.2&&!e.stun,me:e.k===m,exact:own,vis:!(e.out>0||e.dead),land:e.ld,gy:G?G.y:e.g?e.y:null,hop:P.ph==='res'&&win.includes(e.k)||e.fin};e.ld=0;return o}),dt,q/1000);
 shake=Math.max(0,shake-dt*2.6);const c=focus();if(P.ph==='intro'&&P.t<2.2&&!WL.final){const u=1-Math.min(1,P.t/2),z=WL.len*u*u*(3-2*u);v3.look(0,C.ylow(WL,z),z,dt,{sp:9,h:9,d:10})}else if(WL.final)v3.look(c?c.x*.25:0,0,c?c.z*.25:0,dt,{h:13.4,d:13.6,f:1,up:0,k:1,sp:4,sh:shake*.3});else if(c)v3.look(c.x+(c.ox||0),Math.max(c.y,C.ylow(WL,c.z)-1),c.z,dt,{sp:7,sh:shake*.3,h:P.ph==='res'?3.6:5.4,d:P.ph==='res'?6.4:7.8});
 v3.draw();hud(dt)}
/* ---------- 누르기 ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();if(V!=='play'||!M)return;const p=pos(e);if(Math.hypot(p.x-JB.x,p.y-JB.y)<JB.r+34||pid!=null){jq=1;return}pid=e.pointerId;joy={x:p.x,y:p.y,dx:0,dy:0,on:false};try{cv.setPointerCapture(pid)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!joy)return;const p=pos(e),dx=p.x-joy.x,dy=p.y-joy.y,l=Math.hypot(dx,dy);if(!joy.on&&l>16)joy.on=true;if(joy.on){const m=Math.min(1,l/70);joy.dx=dx/(l||1)*m;joy.dy=dy/(l||1)*m;if(l>120){joy.x=p.x-dx/l*120;joy.y=p.y-dy/l*120}}});
const up=e=>{if(e.pointerId!==pid)return;if(joy&&!joy.on&&e.type==='pointerup'&&joy.x>400)jq=1;pid=null;joy=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
const KN={ㅈ:'w',ㅁ:'a',ㄴ:'s',ㅇ:'d'};
addEventListener('keydown',e=>{if(V!=='play'||$('ttkInv')||e.ctrlKey||e.metaKey)return;const k=KN[e.key]||(e.key.length===1?e.key.toLowerCase():e.key);if(/^(Arrow|[wasd]$| $)/.test(k)){e.preventDefault();au();if(k===' '){if(!e.repeat)jq=1}else keys[k]=1}});
addEventListener('keyup',e=>{delete keys[KN[e.key]||(e.key.length===1?e.key.toLowerCase():e.key)]});
/* ---------- 화면 (첫 화면 · 방 · 결과) ---------- */
let V='menu';const ov=$('ov');
function view(v){V=v;ov.classList.toggle('on',v!=='play');document.body.classList.toggle('ptPlay',v==='play');$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function note(s){const e=$('nst');if(e)e.textContent=s||''}
function av(k,z=44){const c=document.createElement('canvas');c.width=c.height=z*2;const o=x;try{x=c.getContext('2d');x.scale(z*2/100,z*2/100);blob(50,92,34,k)}finally{x=o}return c.toDataURL()}
const AV=[];
function drawMenu(){ov.innerHTML=`<div class="card"><img class="hero" src="thumbs/wobble.webp" alt="뒤뚱거리며 달리는 동물 친구들"><p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b" id="mQuick" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">🏃 아무나 바로 달리기</button><button class="b" id="mSolo" type="button" style="background:#2f9e60;box-shadow:0 5px 0 #1c6b3f">🤖 로봇이랑 하기</button><p class="st" id="nst"></p>
<div class="tipbox">🏆 여섯이 출발해 세 판! 마지막까지 남으면 우승이에요.<br>👈 왼쪽을 끌면 달리고, 👉 점프 단추로 뛰어요.<br>떨어져도 괜찮아요. 가까운 깃발에서 다시 달려요.</div></div>`;
 $('mFriend').onclick=()=>make(false);$('mQuick').onclick=quick;$('mSolo').onclick=()=>{au();solo=true;room=null;M=null;start()};bindNick()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room&&my){my.n=n;be.update(room,{n})}}):note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();note('연결하는 중…');try{await net();await f()}catch(e){room=null;note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑 연습은 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(isPub){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),o=await be.read(c);if(!Object.values(o).some(fresh)){await enter(c,isPub);return}}throw 0})}
function quick(){return guard(async()=>{const L=await be.lobby(),a=[];for(const u in L){const v=L[u],q=v&&v.wby;if(u!==uid()&&q&&now()-q.ts<13000&&q.n<MAX&&!(TTK.isBlocked&&TTK.isBlocked(u)))a.push(q)}a.sort((p,q)=>q.n-p.n);for(const q of a){try{await enter(String(q.code),true);return}catch(e){}}const c=code5();await enter(c,true)})}
let sig='';
function drawRoom(force){if(!AV.length)for(let i=0;i<6;i++)AV.push(av(i));const f=folks(),host=isHost(),n=f.length,others=f.filter(p=>p.u!==uid());let m2=null;for(const p of f)if(p.v.m&&okM(p.v.m)&&!fin[p.v.m.id]&&now()<p.v.m.at+300000)m2=p.v.m;
 const wait=m2?!m2.p.some(p=>p.u===uid()):others.some(p=>typeof p.v.pe==='number'&&p.v.pe>now()+500);const people=(window.TTK&&TTK.people?TTK.people():[]).filter(p=>!f.some(q=>q.u===p.u)),fr=(window.TTK&&TTK.friends?TTK.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map(p=>[p.u,p.n]),host,wait,people.map(p=>p.u+p.n),fr,fill,pub,Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const top=ov.querySelector('.card')?ov.querySelector('.card').scrollTop:0;
 const slot=k=>{const p=f[k];if(!p)return`<li class="em"><span>${fill?'🤖 로봇':'빈자리'}</span></li>`;const nf=p.u!==uid()&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li><img src="${AV[k]}" alt=""><span>${k===0?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐ 친구 신청'}</button>`:p.u!==uid()?'<em>⭐ 친구</em>':''}</li>`};
 const on=new Set(people.map(p=>p.u)),row=(p,isF)=>`<li><span>${on.has(p.u)?'🟢':'⚪'} ${isF?'⭐ ':''}${esc(p.n)}</span>${on.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 const inv=fr.sort((a,b)=>on.has(b.u)-on.has(a.u)).map(p=>row(p,1)).concat(people.filter(p=>!fr.some(q=>q.u===p.u)).slice(0,12).map(p=>row(p,0))).join('');
 ov.innerHTML=`<div class="card room"><h2>${pub?'🏃 바로 달리기 방':'👫 친구 방'} <small>${n}/${MAX}명</small></h2><ul class="slots">${[0,1,2,3,4,5].map(slot).join('')}</ul>
 ${wait?'<p class="st">지금 한 판 하는 중이에요. 끝나면 같이 시작해요!</p>':host?`<button class="b" id="go" type="button">▶ 시작!${n<2?' (로봇이랑)':''}</button><label class="ck"><input type="checkbox" id="fill" ${fill?'checked':''}> 빈자리는 로봇이 채우기</label>`:`<p class="st">👑 ${esc(f[0]?f[0].n:'')}님이 시작하면 바로 해요</p>`}
 <button class="b kk" id="kk" type="button">💬 카톡으로 친구 부르기</button><p class="st" id="nst"></p>
 <h3>⭐ 친구와 지금 접속한 사람</h3><ul class="inv">${inv||'<li class="none">아직 없어요. 카톡으로 불러 보세요. 같이 한 사람에게 친구 신청을 하면 여기에 남아요.</li>'}</ul>
 <p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p><button class="b gray" id="out" type="button">나가기</button></div>`;ov.querySelector('.card').scrollTop=top;
 if($('go'))$('go').onclick=()=>{au();start()};if($('fill'))$('fill').onchange=e=>{fill=e.target.checked;store.set('fill',fill);drawRoom()};$('out').onclick=leave;$('kk').onclick=kakao;bindNick();bindF(ov)}
const asked={};
function ask1(k,ms){asked[k]=1;setTimeout(()=>{delete asked[k];if(V==='room')drawRoom()},ms)}
function bindF(r){r.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.fr,'req',b.dataset.n);b.disabled=true;b.textContent='신청함';ask1('f'+b.dataset.fr,60000)});
 r.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ask1('i'+b.dataset.iv,15000);b.disabled=true;b.textContent='부르는 중…';invite(b.dataset.iv)});
 r.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.cm,'come',b.dataset.n);ask1('c'+b.dataset.cm,60000);b.disabled=true;b.textContent='보냈어요'})}
const invite=u=>be.lob({wbinv:{to:u,code:room,ts:now()}});
async function kakao(){const url='https://ttokttokgame.com/wobble.html?room='+room,t='뒤뚱뒤뚱 장애물 달리기 한판! 🏃 누르면 바로 내 방으로 들어와요';try{if(navigator.share){await navigator.share({title:'뒤뚱뒤뚱 장애물 달리기',text:t,url});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+url);note('주소를 복사했어요. 카톡에 붙여넣어 보내 주세요.')}catch(e){note('주소창의 주소를 복사해서 보내 주세요.')}}
const TP=['빙글빙글 도는 막대는 바깥쪽일수록 빨리 움직여요. 가운데 가까이에 서면 피하기 쉬워요.','흔들리는 망치는 맨 아래를 지날 때 가장 빠르고, 양 끝에서 잠깐 멈춰요. 끝에 갔을 때 지나가세요.','움직이는 발판에 서 있으면 나도 발판과 같은 빠르기로 움직여요. 이걸 관성이라고 해요.','굴러오는 공은 비탈이 길수록 점점 빨라져요. 높은 곳의 힘이 빠르기로 바뀌기 때문이에요.','뛰어오르면 땅을 차는 힘을 못 써서 방향을 바꾸기 어려워요. 뛰기 전에 방향을 먼저 잡으세요.'];
let wins=store.get('wins',0),games=store.get('games',0);
function finish(){const id=M.id,m=me(),R=[];for(let r=2;r>=0;r--)if(ER[r])ER[r].o.forEach(k=>{if(!R.includes(k)&&(r===2||!ER[r].q.includes(k)||!ER[r+1]))R.push(k)});M.p.forEach((_,k)=>{if(!R.includes(k))R.push(k)});const pl=R.indexOf(m)+1;fin[id]=1;setBusy(false);games++;store.set('games',games);if(pl===1){wins++;store.set('wins',wins);party(120);S.win()}else S.good();
 if(!solo&&room&&my){my.m=null;my.pe=0;be.update(room,{m:null,pe:0})}const cut=solo&&!ER[2];setTimeout(()=>{if(!M||M.id!==id)return;V='end';document.body.classList.remove('ptPlay');$('emoBar').hidden=solo;ov.classList.add('on');if(!AV.length)for(let i=0;i<6;i++)AV.push(av(i));
 ov.innerHTML=`<div class="card"><h2>${m<0?'한 판 끝!':pl===1?'🏆 우승!':cut?(ER.length>1?'두 번째 판':'첫 번째 판')+'까지 갔어요!':pl+'등!'}</h2><ul class="fin">${R.map((q,i)=>{const p=M.p[q],nf=!p.b&&q!==m&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li class="${q===m?'me':''}"><b>${cut&&ER[ER.length-1].q.includes(q)?'✔':['🥇','🥈','🥉'][i]||i+1}</b><img src="${AV[q%6]}" alt=""><span>${esc(p.n)}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}">⭐ 친구</button>`:''}<i>${ER[2]&&ER[2].o.includes(q)?'결승':ER[1]&&ER[1].o.includes(q)?'2판':'1판'}</i></li>`}).join('')}</ul>
 ${solo?'<button class="b" id="again" type="button">↻ 한 판 더</button><button class="b" id="toF" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">👫 친구랑 하기</button>':'<button class="b" id="again" type="button">🎮 한 판 더 (방으로)</button><button class="b kk" id="kk" type="button">💬 친구 더 부르기</button>'}<button class="b gray" id="out" type="button">나가기</button><p class="st" id="nst"></p>
 <div class="tipbox">🏆 지금까지 우승 ${wins}번<br>💡 ${TP[games%TP.length]}</div><div class="endad"><p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="endAd"></div></div></div>`;
 bindF(ov);$('again').onclick=()=>{au();M=null;P=W0;if(solo)start();else view('room')};if($('toF'))$('toF').onclick=()=>{solo=false;M=null;view('menu');make(false)};if($('kk'))$('kk').onclick=kakao;$('out').onclick=()=>{if(solo){solo=false;M=null;view('menu')}else leave()};
 const a=$('endAd');if(a)a.innerHTML='<iframe title="쿠팡 추천 상품" src="cp-banner.html?w=300&h=150" width="300" height="150" frameborder="0" scrolling="no" style="border:0;max-width:100%"></iframe>'},1100)}
/* ---------- 정해진 말 ---------- */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');
$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]=q;be.update(room,{q});S.tap()};
$('snd').onclick=()=>{au();mute=!mute;store.set('mute',mute);$('snd').textContent=mute?'🔇':'🔊'};$('snd').textContent=mute?'🔇':'🔊';
$('fsBtn').onclick=()=>{const b=$('boardBox'),on=!b.classList.contains('fs');b.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';try{on?b.requestFullscreen&&b.requestFullscreen().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room&&be&&my){my.ts=now();be.update(room,{ts:my.ts})}else{keys={};joy=null;pid=null}});
window.__wobble={C,get M(){return M},get P(){return P},get V(){return V},get E(){return E},get WL(){return WL},get ER(){return ER},get Q(){return Q},get v3(){return v3},me,folks,start,tick,set auto(b){this._a=b;const k=me();if(b&&!this._o){this._o=1;const s=C.step;C.step=(e,q,w,t,h)=>{if(e.k===me()&&P.ph==='run'){e.ab=e.ab&&e.ar===wr?e.ab:C.brain(M.seed,e.k+9,wr);e.ar=wr;q=C.ai(e,e.ab,w,t)}return s(e,q,w,t,h)}}},get room(){return room}};
view('menu');requestAnimationFrame(frame);
window.__wobbleInvite=(u,n)=>{if(!room||V!=='room')return false;invite(u);ask1('i'+u,15000);note((n||'친구')+'님을 불렀어요.');return true};
const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');
if(rq.length===5)guard(()=>enter(rq,false));else if(iu)make(false).then(()=>{if(room){invite(iu);ask1('i'+iu,20000);note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}});
})();

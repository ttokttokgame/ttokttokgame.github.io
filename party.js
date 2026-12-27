/* 똑똑 한판 붙자: 각자 폰으로 최대 6명. 방 정보는 서버에 잠깐만 있고 나가면 지워져요 */
(function(){
const C=PartyCore,G=C.G,$=i=>document.getElementById(i),cv=$('board'),W=800,H=1120,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let x=cv.getContext('2d');
const COL=['#ff5d6c','#3d8bff','#ffb21e','#2fbf71','#a05cff','#ff7ac0'],JUA='Jua,"Noto Sans KR",sans-serif',MAX=6;
const EMO={hi:'안녕! 👋',more:'한판 더! 🎮',gg:'잘했어! 👍',wow:'와! 😮',ha:'으하하! 😆',ty:'고마워! 🙏'};
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem('party-'+k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('party-'+k,JSON.stringify(v))}catch(e){}}};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bk=v=>{v=cl(v);const s=1.7;return 1+(s+1)*Math.pow(v-1,3)+s*Math.pow(v-1,2)};
/* ---------- 소리 ---------- */
let AC=null,mute=store.get('mute',false),bgT=0,bgN=0;
function au(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume()}
function beep(f,d=.12,v=.1,type='triangle',w=0,to){if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const S={tap:()=>beep(620+Math.random()*80,.05,.07),good:()=>{beep(880,.09,.1);beep(1320,.12,.08,'triangle',.06)},bad:()=>beep(180,.22,.14,'sawtooth',0,90),cnt:()=>beep(660,.12,.12),go:()=>beep(1100,.35,.14),pop:()=>{beep(300,.25,.25,'square',0,60)},win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.22,.12,'triangle',i*.11))};
const MEL=[72,76,79,76,74,77,81,77,76,79,84,79,77,74,71,74],hz=n=>440*2**((n-69)/12);
setInterval(()=>{if(!AC||mute||document.hidden||!M||P.ph==='wait')return;if(AC.currentTime<bgT-.1)return;if(bgT<AC.currentTime-.3)bgT=AC.currentTime+.05;const n=bgN++;beep(hz(MEL[n%16]-12),.16,.022,'triangle',bgT-AC.currentTime);if(n%2===0)beep(hz([48,50,52,43][n/4%4|0]),.2,.035,'sine',bgT-AC.currentTime);bgT+=.19},60);
/* ---------- 접속 ---------- */
let be=null,room=null,pub=false,all={},my=null,M=null,P={ph:'wait',i:0,t:0,left:0},solo=false,vals={},cur=null,roundI=-1,sentV={},lastPv=0,lastPvV=-1,ended=false,busy=false;
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20);
const uid=()=>be?be.uid:'me',now=()=>be&&!solo?be.now():Date.now(),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const mine=c=>D.ref(db,'hockey/pt'+c+'/p/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,'hockey/pt'+c+'/p'))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const o=get();if(o)D.set(mine(c),o).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,'hockey/pt'+c+'/p'),s=>cb(s.val()||{}))},
  update:(c,o)=>D.update(mine(c),o).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:o=>{if(o.pty)D.onDisconnect(D.ref(db,'hockey/lobby/p/'+u+'/pty')).remove();return D.update(lob,{n:nick(),...o}).catch(()=>{})}}}
const fresh=v=>v&&now()-(v.ts||0)<14000;
/* 방에 있는 사람: 들어온 차례대로. 맨 앞사람이 방장 */
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
const playing=()=>!!M&&P.ph!=='end'&&P.ph!=='wait';
async function enter(code,isPub){solo=false;pub=!!isPub;const old=await be.read(code);const f=Object.values(old).filter(v=>now()-(v.ts||0)<14000);if(f.length>=MAX)throw'full';
 room=code;all={};my={n:nick(),ts:now(),j:now(),pub:pub?1:0};if(f.some(v=>v.pub))pub=true;await be.join(code,()=>my,recv);
 try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function leave(){if(room&&be){be.leave(room);be.lob({pty:null,pinv:null})}room=null;all={};M=null;P={ph:'wait',i:0,t:0,left:0};setBusy(false);try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){leave();note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(m&&okM(m)&&(!M||m.at>M.at)&&now()<m.at+C.total(m)+500)begin({...m,p:m.p.map((q,i)=>({u:q.u,b:/^bot[0-9]$/.test(q.u)?1:0,n:/^bot[0-9]$/.test(q.u)?BOTN[i%3]:nm0(q.n)}))})}
 if(M)for(const p of f)for(let i=0;i<M.g.length;i++){const v=p.v.r&&p.v.r[M.id+'_'+i];if(v!=null)put(p.u,i,v)}
 for(const p of f){const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u)))bub[p.u]={k:q.k,t:q.t}}
 if(V==='room')drawRoom()}
function okM(m){return typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&Array.isArray(m.g)&&m.g.length===C.ROUNDS&&m.g.every(i=>G[i])&&Array.isArray(m.p)&&m.p.length>1&&m.p.length<=MAX&&m.p.every(p=>p&&typeof p.u==='string')}
function put(u,i,v){const k=M.p.findIndex(p=>p.u===u);if(k<0)return;const c=C.clean(G[M.g[i]],v);if(c!=null)vals[i+'_'+k]=c}
const bub={};
setInterval(()=>{if(!room||!be||!my)return;my.ts=now();my.n=nick();be.update(room,{ts:my.ts,n:my.n});if(pub&&isHost()&&!playing())be.lob({pty:{code:room,ts:my.ts,n:folks().length}});else if(pub&&my.ad){be.lob({pty:null})}my.ad=pub&&isHost()&&!playing();if(V==='room')drawRoom()},4000);
/* ---------- 시작 ---------- */
let fill=store.get('fill',true),auto=0;
const BOTN=['로봇 깡통','로봇 나사','로봇 삐빅'];
function start(){const f=solo?[{u:'me',n:nick()}]:folks().slice(0,MAX);const p=f.map(q=>({u:q.u,n:q.n}));if(fill||solo||p.length<2)while(p.length<4)p.push({u:'bot'+p.length,n:BOTN[p.length%3],b:1});
 const seed=Math.floor(Math.random()*4294967295),m={id:seed.toString(36)+(p.length),seed,g:C.pick(seed),p,at:now()+1800};my=my||{};
 if(solo)begin(m);else{my.m=m;my.r=null;my.pe=m.at+C.total(m);be.update(room,{m,r:null,pe:my.pe});be.lob({pty:null});begin(m)}}
function begin(m){if(M&&M.id===m.id)return;M=m;vals={};sentV={};roundI=-1;cur=null;ended=false;conf=[];const inM=M.p.some(p=>p.u===uid());setBusy(inM);if(!solo&&inM&&my&&room){my.pe=m.at+C.total(m);be.update(room,{pe:my.pe})}view('play')}
function setBusy(b){if(window.TTK)TTK.busy=b}
const me=()=>M?M.p.findIndex(p=>p.u===uid()):-1;
function val(i,k){const p=M.p[k];if(p.b)return C.bot(M,i,k).v;const v=vals[i+'_'+k];return v===undefined?null:v}
function live(i,k,t){const p=M.p[k];if(p.b)return C.bot(M,i,k).live(t);if(k===me())return cur?cur.live():0;const v=all[p.u]&&all[p.u].pv;return v&&v.i===M.id+'_'+i&&typeof v.v==='number'&&isFinite(v.v)?cl(v.v,0,200):0}
function sums(n){const s=M.p.map(()=>0);for(let i=0;i<n;i++)C.points(M,i,M.p.map((_,k)=>val(i,k))).forEach((v,k)=>s[k]+=v);return s}
function submit(i,v){if(sentV[i]!=null||me()<0)return;v=C.clean(G[M.g[i]],v);if(v==null)v=0;sentV[i]=v;vals[i+'_'+me()]=v;if(!solo){my.r=my.r||{};my.r[M.id+'_'+i]=v;be.update(room,{['r/'+M.id+'_'+i]:v})}}
/* ---------- 미니게임 ---------- */
const PY=250,PH=H-PY;/* 놀이 칸은 화면 아래쪽 */
let holding=false,ptr={x:W/2,y:H/2},kx=0;
const MG={
red(seed){const P=C.redPlan(seed);let pos=0,stun=0,done=0,fx=0,lastS='go',run=0;return{
 tick(dt,t){const s=C.redAt(P,t);if(s!==lastS){if(s==='warn')beep(500,.3,.12,'sine',0,900);if(s==='stop')beep(240,.2,.13,'square');lastS=s}if(done)return;stun=Math.max(0,stun-dt);
  if(holding&&!stun){const pl=P.find(p=>t<p.c);if(s==='stop'&&pl&&t>pl.b+.2){pos=Math.max(0,pos-22);stun=1.1;fx=1;S.bad();try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}}else{pos+=dt*12.5;run+=dt*13}}fx=Math.max(0,fx-dt*1.5);if(pos>=100){pos=100;done=t;S.win();submit(roundI,1000+Math.round((20-t)*10))}},
 v:()=>done?1000+Math.round((20-done)*10):pos,live:()=>pos,
 draw(t){const s=C.redAt(P,t),y=p=>1010-p*5.7;x.fillStyle='#9ddc7a';x.fillRect(0,PY,W,PH);for(let i=0;i<7;i++){x.fillStyle=i%2?'#8fd06c':'#a8e487';x.fillRect(0,PY+i*125,W,125)}x.fillStyle='#fff';for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#fff':'#333';x.fillRect(i*50,y(100)-20+j*18,50,18)}
  doll(400,PY+95,s);const n=M.p.length;M.p.forEach((p,k)=>{const q=k===me()?pos:Math.min(100,live(roundI,k,t)),X=(k+.5)*W/n;blob(X,y(q),k===me()?56:44,k,{run:k===me()?run:q*1.1,hurt:k===me()&&stun>0,tag:k===me()})});
  if(s==='stop')ban('멈춰!','#ff3b4e');else if(s==='warn')ban('돌아본다…','#ffb21e');else if(!done)ban('달려!','#1f9a56');if(done)big('도착! 🎉');if(stun)big('들켰다!');big2(done?'':'꾹 누르기')}}},
tug(){let n=0,sh=0,last=[];return{down(){const t=performance.now();last=last.filter(q=>t-q<1000);if(last.length>=15)return;last.push(t);n++;sh=1;S.tap()},tick(dt){sh=Math.max(0,sh-dt*8)},v:()=>n,live:()=>n,
 draw(t){x.fillStyle='#8fd6f7';x.fillRect(0,PY,W,PH);x.fillStyle='#f0d49a';x.fillRect(0,800,W,H-800);const L=M.p.map((_,k)=>live(roundI,k,t)),[a,b]=C.team(L),d=cl((b-a)/14,-1,1)*150+Math.sin(t*22)*3,Y=700;x.fillStyle='#ffffffaa';x.fillRect(396,560,8,240);
  x.strokeStyle='#b07a3e';x.lineWidth=20;x.lineCap='round';x.beginPath();x.moveTo(40+d,Y);x.lineTo(760+d,Y);x.stroke();x.fillStyle='#ff3b4e';x.beginPath();x.moveTo(400+d-26,Y-34);x.lineTo(400+d+26,Y-34);x.lineTo(400+d,Y+34);x.fill();
  M.p.forEach((p,k)=>{const s=k%2,i=k>>1;blob((s?500+i*105:300-i*105)+d,Y+22,50,k,{lean:s?.25:-.25,tag:k===me(),run:t*9+k})});txt('빨간 편',170,470,46,'#c22b3a');txt('파란 편',630,470,46,'#1d5fc4');txt(Math.round(a),170,535,60,'#fff',10);txt(Math.round(b),630,535,60,'#fff',10);
  const s=me()%2;btn(400,975,128-sh*12,s?'#3d8bff':'#ff5d6c','당겨!');txt('내가 '+n+'번',150,975,40,'#7a5220')}}},
bal(seed){const B=C.burst(seed);let z=8,st=0,pop=0,on=false;return{down(){if(!st)on=true},up(){if(on&&!st){st=1;S.good();submit(roundI,z)}},tick(dt,t){if(on&&!st){z+=dt*(9+z*.17);if(z>B){z=B;st=2;pop=1;S.pop();submit(roundI,0);try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}else if(Math.random()<dt*9)beep(200+z*7,.05,.05,'sine')}pop=Math.max(0,pop-dt)},v:()=>st===2?0:on||st?z:0,live:()=>st===2?0:on||st?z:0,
 draw(t){x.fillStyle='#ffe3f0';x.fillRect(0,PY,W,PH);x.fillStyle='#ffc3de';x.fillRect(0,980,W,H-980);const wob=on&&!st?Math.sin(t*(20+z*.4))*z*.05:0,R=z*2.6;if(st!==2){x.strokeStyle='#b06a8a';x.lineWidth=6;x.beginPath();x.moveTo(400,880);x.lineTo(400,860);x.stroke();const g=x.createRadialGradient(400-R*.35+wob,880-R*1.4,R*.1,400,880-R,R*1.1);g.addColorStop(0,'#fff');g.addColorStop(.25,COL[me()<0?0:me()]);g.addColorStop(1,COL[me()<0?0:me()]);x.fillStyle=g;x.beginPath();x.ellipse(400+wob,870-R,R*.94+wob,R,0,0,7);x.fill();txt(Math.round(z)+'cm',400+wob,875-R,24+z*.5,'#fff',8)}else{for(let i=0;i<14;i++){const a=i*.45,q=(1-pop)*330;x.fillStyle=COL[i%6];x.beginPath();x.ellipse(400+Math.cos(a)*q,640+Math.sin(a)*q,22,11,a,0,7);x.fill()}}
  blob(400,960,60,Math.max(0,me()),{puff:on&&!st});if(st===2)big('펑!!');else if(st===1)big('여기까지!');else big2(on?'언제 뗄까?':'꾹 눌러서 불기')}}},
ref(seed){const P=C.refPlan(seed),R=[null,null,null];let k=0,msg='',mt=0;return{
 down(){const t=P0t();const i=P.findIndex((p,j)=>t>=p.a&&t<p.a+4.2);if(i<0||R[i]!=null)return;const p=P[i],d=t-p.s;if(d<0){R[i]=900;msg='너무 빨라요!';S.bad()}else{R[i]=Math.round(cl(d*1000,60,1000));msg=R[i]+'ms';S.good()}mt=1.2},
 tick(dt,t){mt-=dt;P.forEach((p,i)=>{if(R[i]==null&&t>p.s+1){R[i]=1000;msg='놓쳤어요';mt=1}if(!p.b&&t>=p.s){p.b=1;beep(1200,.08,.1)}})},v:()=>Math.max(0,3000-R.reduce((s,v)=>s+(v==null?1000:v),0)),live:()=>R.filter(v=>v!=null).length*33,
 draw(t){const i=P.findIndex(p=>t>=p.a&&t<p.a+4.2),p=P[i],on=p&&t>=p.s&&R[i]==null,fk=p&&p.fake&&t>=p.fake&&t<p.fake+.4&&R[i]==null;x.fillStyle=on?'#22c063':fk?'#ffb21e':'#3a3370';x.fillRect(0,PY,W,PH);x.fillStyle='#0003';x.beginPath();x.arc(400,690,235,0,7);x.fill();x.fillStyle=on?'#7dffab':fk?'#ffe08a':'#574da0';x.beginPath();x.arc(400,690,205+(on?Math.sin(t*30)*8:0),0,7);x.fill();txt(on?'지금!':fk?'아직!':R[i]!=null?(mt>0?msg:'…'):'기다려…',400,690,96,on?'#0d5a2b':'#fff',on?0:10);R.forEach((v,j)=>{x.fillStyle=v==null?'#ffffff33':v>=900?'#ff7d8a':'#7dffab';x.beginPath();x.arc(300+j*100,1000,32,0,7);x.fill();if(v!=null&&v<900)txt(v,300+j*100,1056,26,'#fff')})}}},
snow(seed){const P=C.snowPlan(seed);let X=.5,h=3,inv=0,dead=0,fx=0;return{
 tick(dt,t){if(dead)return;const g=holding?cl(ptr.x/W,.06,.94):cl(X+kx*dt*1.1,.06,.94);X+=cl(g-X,-dt*2.1,dt*2.1);inv=Math.max(0,inv-dt);fx=Math.max(0,fx-dt*2);for(const p of P){if(p.d)continue;const y=(t-p.t)*p.v*1.25;if(y>1.12){p.d=1;continue}const Yp=PY-40+y*PH;if(t>p.t&&!inv&&Math.hypot((p.x-X)*W,Yp-990)<p.r*W+36){p.d=1;h--;inv=1;fx=1;S.bad();try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}if(h<=0){dead=t;submit(roundI,Math.round(t*10));return}}}},
 v:()=>dead?Math.round(dead*10):150+h*10,live:()=>dead?dead/15*100:cl(P0t()/15)*100,
 draw(t){const g=x.createLinearGradient(0,PY,0,H);g.addColorStop(0,'#7fb8ea');g.addColorStop(1,'#dff2ff');x.fillStyle=g;x.fillRect(0,PY,W,PH);x.fillStyle='#fff';x.beginPath();x.moveTo(0,H);for(let i=0;i<=8;i++)x.lineTo(i*100,1030+Math.sin(i*1.7)*16);x.lineTo(W,H);x.fill();for(const p of P){if(p.d||t<p.t)continue;const y=PY-40+(t-p.t)*p.v*1.25*PH,r=p.r*W;x.fillStyle='#b9d8ef';x.beginPath();x.arc(p.x*W+3,y+4,r,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(p.x*W,y,r,0,7);x.fill();x.fillStyle='#dcecf8';x.beginPath();x.arc(p.x*W-r*.2,y+r*.25,r*.3,0,7);x.fill()}
  if(!(inv&&Math.floor(t*14)%2))blob(X*W,1035,54,Math.max(0,me()),{hurt:!!dead||fx>0,run:X*30});for(let i=0;i<3;i++)txt(i<h?'❤️':'🤍',330+i*70,PY+50,50);if(dead)big('눈사람이 됐다!');else if(t<2)big2('옆으로 끌기')}}},
ord(seed){const P=C.ordPlan(seed),gone={};let n=1,lock=0,done=0,shx=0,wr=-1;const cell=i=>[118+(i%4)*188,PY+158+(i>>2)*172];return{
 down(p){if(done||lock>0)return;for(let i=0;i<16;i++){const[a,b]=cell(i);if(Math.abs(p.x-a)<90&&Math.abs(p.y-b)<84&&!gone[i]){if(P[i]===n){gone[i]=1;n++;beep(500+n*45,.09,.1);if(n>16){done=P0t();S.win();submit(roundI,1000+Math.round((17-done)*10))}}else{lock=.5;wr=i;shx=1;S.bad()}return}}},
 tick(dt){lock-=dt;shx=Math.max(0,shx-dt*3)},v:()=>done?1000+Math.round((17-done)*10):n-1,live:()=>(n-1)/16*100,
 draw(t){x.fillStyle='#d5f7da';x.fillRect(0,PY,W,PH);for(let i=0;i<16;i++){const[a,b]=cell(i),q=lock>0&&i===wr;x.save();x.translate(a+(q?Math.sin(t*60)*8*shx:0),b);rr(-84,-70,168,154,28,gone[i]?'#b9e6c1':q?'#c93747':'#2f8f4d');if(!gone[i]){rr(-84,-78,168,154,28,q?'#ff6b78':'#4cc274');txt(P[i],0,2,78,'#fff',0)}x.restore()}if(!done)txt('다음은 '+n,400,1066,52,'#1d6a37');else big('다 했다! 🎉')}}},
five(){let hit=null;return{down(){const t=P0t();if(hit!=null||t<1)return;hit=t;S.go();submit(roundI,Math.max(1,10000-Math.round(Math.abs(t-5)*1000)))},tick(){},v:()=>hit==null?0:Math.max(1,10000-Math.round(Math.abs(hit-5)*1000)),live:()=>hit==null?0:100,
 draw(t){x.fillStyle='#fff3c9';x.fillRect(0,PY,W,PH);const show=hit!=null&&t>7.2;x.fillStyle='#e8a800';x.beginPath();x.arc(400,650,262,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(400,650,236,0,7);x.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;x.fillStyle='#e8a800';x.beginPath();x.arc(400+Math.cos(a)*208,650+Math.sin(a)*208,i%3?6:12,0,7);x.fill()}
  txt(show?hit.toFixed(2):t<1.6&&hit==null?t.toFixed(2):hit!=null?'눌렀다!':'?.??',400,650,show||t<1.6&&hit==null?120:100,show?'#d2343f':'#5a4300');btn(400,1010,86,hit==null?'#ff5d6c':'#b9b9b9',hit==null?'5초!':'✓');if(t>1.6&&hit==null)txt('시계가 숨었어요',400,PY+60,44,'#8a6a00')}}},
coin(seed){const P=C.coinPlan(seed);let s=0,pops=[];const cell=i=>[150+(i%3)*250,PY+130+Math.floor(i/3)*205];return{
 down(p){const t=P0t();let h=null,bd=125;for(const q of P){if(q.d||t<q.t||t>q.t+q.life)continue;const[a,b]=cell(q.c),d=Math.hypot(p.x-a,p.y-b);if(d<bd){bd=d;h=q}}if(!h)return;h.d=1;const g=h.k==='bomb'?-2:h.k==='big'?3:1;s=Math.max(0,s+g);pops.push({c:h.c,g,t});if(g<0){S.pop();try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}else g>1?S.win():S.good()},
 tick(){},v:()=>s,live:()=>Math.min(100,s*5),
 draw(t){x.fillStyle='#ffedd2';x.fillRect(0,PY,W,PH);for(let i=0;i<12;i++){const[a,b]=cell(i);x.fillStyle='#c98e4c';x.beginPath();x.ellipse(a,b+56,98,34,0,0,7);x.fill();x.fillStyle='#8a5a28';x.beginPath();x.ellipse(a,b+60,84,26,0,0,7);x.fill()}for(const q of P){if(q.d||t<q.t||t>q.t+q.life)continue;const[a,b]=cell(q.c),e=Math.min(1,(t-q.t)/.12,(q.t+q.life-t)/.12),Y=b+60-e*70;x.save();x.beginPath();x.rect(a-120,b-120,240,184);x.clip();if(q.k==='bomb'){x.fillStyle='#33343f';x.beginPath();x.arc(a,Y,56,0,7);x.fill();x.strokeStyle='#8a5a28';x.lineWidth=9;x.beginPath();x.moveTo(a+20,Y-50);x.quadraticCurveTo(a+34,Y-82,a+54,Y-76);x.stroke();x.fillStyle=Math.floor(t*12)%2?'#ffd24a':'#ff5d3c';x.beginPath();x.arc(a+56,Y-76,13,0,7);x.fill();txt('X X',a,Y,34,'#ff7d8a')}else{const R=q.k==='big'?70:54;x.fillStyle='#d98b00';x.beginPath();x.arc(a,Y+5,R,0,7);x.fill();x.fillStyle=q.k==='big'?'#ff9ecb':'#ffd23f';x.beginPath();x.arc(a,Y,R,0,7);x.fill();txt(q.k==='big'?'3':'1',a,Y+2,R,q.k==='big'?'#a51c63':'#9a5f00')}x.restore()}pops=pops.filter(p=>t-p.t<.7);for(const p of pops){const[a,b]=cell(p.c);txt((p.g>0?'+':'')+p.g,a,b-40-(t-p.t)*90,56,p.g>0?'#1f9a56':'#d2343f',10)}txt(s+'점',400,PY+44,52,'#7a4a10')}}}};
const P0t=()=>P.t/1000;
/* ---------- 그리기 도움 ---------- */
function txt(s,X,Y,z,c='#222',st=0,al='center'){x.font=`400 ${z}px ${JUA}`;x.textAlign=al;x.textBaseline='middle';if(st){x.lineWidth=st;x.lineJoin='round';x.strokeStyle='#2b2350';x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y)}
function rr(a,b,w,h,r,f){x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=f;x.fill()}
function ban(s,c){rr(230,PY+178,340,70,35,c);txt(s,400,PY+214,46,'#fff')}
function big(s){txt(s,400,640,110,'#fff',22)}
function big2(s){if(s){x.globalAlpha=.85+.15*Math.sin(performance.now()/160);txt(s,400,1072,50,'#fff',12);x.globalAlpha=1}}
function btn(X,Y,r,c,s){x.fillStyle='#0003';x.beginPath();x.arc(X,Y+12,r,0,7);x.fill();x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill();txt(s,X,Y,r*.52,'#fff')}
function blob(X,Y,r,k,o={}){const c=COL[k%6];x.save();x.translate(X,Y);x.fillStyle='#0002';x.beginPath();x.ellipse(0,3,r*.8,r*.2,0,0,7);x.fill();x.rotate(o.lean||0);const b=o.run!=null?Math.abs(Math.sin(o.run))*r*.16:0;x.translate(0,-r*.95-b);x.fillStyle=c;const e=k%6;if(e===0||e===4){x.beginPath();x.moveTo(-r*.75,-r*.4);x.lineTo(-r*.55,-r*1.25);x.lineTo(-r*.1,-r*.8);x.moveTo(r*.75,-r*.4);x.lineTo(r*.55,-r*1.25);x.lineTo(r*.1,-r*.8);x.fill()}else if(e===1||e===5){for(const s of[-1,1]){x.beginPath();x.ellipse(s*r*.35,-r*1.15,r*.2,r*.5,s*.15,0,7);x.fill()}}else for(const s of[-1,1]){x.beginPath();x.arc(s*r*.62,-r*.72,r*.32,0,7);x.fill()}
 x.beginPath();x.ellipse(0,0,r*(o.puff?1.05:.95),r,0,0,7);x.fill();x.fillStyle='#ffffff55';x.beginPath();x.ellipse(0,r*.32,r*.55,r*.48,0,0,7);x.fill();x.fillStyle='#2b2350';if(o.hurt){x.lineWidth=r*.1;x.strokeStyle='#2b2350';for(const s of[-1,1]){x.beginPath();x.moveTo(s*r*.36-r*.13,-r*.28);x.lineTo(s*r*.36+r*.13,-r*.02);x.moveTo(s*r*.36+r*.13,-r*.28);x.lineTo(s*r*.36-r*.13,-r*.02);x.stroke()}}else for(const s of[-1,1]){x.beginPath();x.arc(s*r*.34,-r*.14,r*.13,0,7);x.fill()}
 x.fillStyle='#ff9bb0';for(const s of[-1,1]){x.beginPath();x.ellipse(s*r*.62,r*.12,r*.15,r*.1,0,0,7);x.fill()}x.strokeStyle='#2b2350';x.lineWidth=r*.07;x.lineCap='round';x.beginPath();if(o.puff){x.arc(0,r*.2,r*.1,0,7)}else if(o.hurt)x.arc(0,r*.38,r*.18,Math.PI*1.15,Math.PI*1.85);else x.arc(0,r*.06,r*.2,.3,Math.PI-.3);x.stroke();x.restore();if(o.tag)txt('나',X,Y+r*.5,r*.62,'#fff',9)}
function doll(X,Y,s){x.save();x.translate(X,Y);x.fillStyle='#8a5a28';x.fillRect(80,-90,34,150);x.fillStyle='#4fae5a';x.beginPath();x.arc(97,-110,76,0,7);x.fill();const f=s==='stop',w=s==='warn';x.rotate(w?Math.sin(performance.now()/45)*.08:0);x.fillStyle='#ff8a3c';x.beginPath();x.moveTo(-30,0);x.lineTo(-58,82);x.lineTo(58,82);x.lineTo(30,0);x.fill();x.fillStyle=f?'#ffd9b8':'#3a2a22';x.beginPath();x.arc(0,-32,52,0,7);x.fill();x.fillStyle='#3a2a22';for(const q of[-1,1]){x.beginPath();x.arc(q*56,-34,20,0,7);x.fill()}if(f){x.beginPath();x.arc(0,-46,52,Math.PI,0);x.fill();x.fillStyle='#ff2f43';for(const q of[-1,1]){x.beginPath();x.arc(q*20,-26,10,0,7);x.fill()}x.strokeStyle='#7a1d28';x.lineWidth=5;x.beginPath();x.moveTo(-12,0);x.lineTo(12,0);x.stroke()}x.restore()}
function strip(i,ph){const n=M.p.length,w=W/n;x.fillStyle='#2b2350';x.fillRect(0,0,W,PY);const s=sums(ph==='res'||ph==='end'?i+1:i),t=P0t();M.p.forEach((p,k)=>{const X=(k+.5)*w,mine=k===me();if(mine)rr(k*w+5,6,w-10,PY-14,18,'#ffffff24');blob(X,120,Math.min(40,w*.3),k,{run:ph==='play'?t*6+k:null});const gone=!p.b&&!solo&&!mine&&!fresh(all[p.u]);if(gone)txt('나감',X,85,30,'#fff',8);let nm=p.n;x.font=`400 24px ${JUA}`;while(x.measureText(nm).width>w-14&&nm.length>2)nm=nm.slice(0,-1);txt(nm,X,146,24,mine?'#ffe14d':'#fff');txt(s[k]+'점',X,176,27,'#ffd24a');
  if(ph==='play'){rr(k*w+14,198,w-28,20,10,'#ffffff30');const q=G[M.g[i]].team?live(i,k,t)/80:live(i,k,t)/100;if(q>0)rr(k*w+14,198,Math.max(20,(w-28)*cl(q)),20,10,COL[k%6])}
  const b=bub[p.u];if(b&&now()-b.t<3000){x.font=`400 26px ${JUA}`;const bw=Math.min(w*1.5,x.measureText(EMO[b.k]).width+24),bx=cl(X-bw/2,4,W-bw-4);rr(bx,8,bw,44,16,'#fff');txt(EMO[b.k],bx+bw/2,31,26,'#2b2350')}})}
let conf=[];function party(){for(let i=0;i<70;i++)conf.push({x:Math.random()*W,y:-Math.random()*500,v:200+Math.random()*260,c:COL[i%6],a:Math.random()*6})}
/* ---------- 매 순간 ---------- */
let lt=performance.now(),lastC=-1;
function frame(q){requestAnimationFrame(frame);const dt=Math.min(.2,(q-lt)/1000);lt=q;if(V!=='play'||!M)return;P=C.phase(M,now());const{ph,i,left}=P,t=P0t();
 if(ph!=='end'&&ph!=='wait'&&i!==roundI){roundI=i;cur=null;holding=false;lastC=-1}
 if(roundI>0&&me()>=0&&sentV[roundI-1]==null&&ph!=='end')sentV[roundI-1]=0;
 const g=G[M.g[Math.min(i,M.g.length-1)]];
 if(ph==='wait'){x.fillStyle='#5a3fd0';x.fillRect(0,0,W,H);txt('준비!',400,500,170,'#ffe14d',26);M.p.forEach((p,k)=>{const n=M.p.length;blob((k+.5)*W/n,800,Math.min(62,W/n*.38),k,{run:q/160+k});let nm=p.n;txt(nm.length>8?nm.slice(0,7)+'…':nm,(k+.5)*W/n,840,n>4?20:26,'#fff')});return}
 if(ph==='intro'){const gr=x.createLinearGradient(0,PY,0,H);gr.addColorStop(0,g.col[0]);gr.addColorStop(1,g.col[1]);x.fillStyle=gr;x.fillRect(0,0,W,H);strip(i,ph);const e=bk(t/.35);txt((i+1)+' / '+M.g.length+(i===M.g.length-1?' · 마지막 판, 점수 두 배!':''),400,PY+90,42,'#2b2350');x.save();x.translate(400,PY+230);x.scale(e,e);let z=112;x.font=`400 ${z}px ${JUA}`;while(x.measureText(g.n).width>730)x.font=`400 ${--z}px ${JUA}`;txt(g.n,0,0,z,'#fff',20);x.restore();rr(40,PY+330,720,150,30,'#fffffff0');wrap(g.how,400,PY+405,40,650);if(g.team&&me()>=0)txt(me()%2?'나는 파란 편 →':'← 나는 빨간 편',400,PY+540,52,me()%2?'#1d5fc4':'#c22b3a');const c=Math.ceil(left/1000);if(c<=3){if(c!==lastC){lastC=c;S.cnt()}txt(c,400,PY+680,210*(1+.25*((left%1000)/1000)),'#fff',28)}return}
 if(ph==='play'){if(!cur){cur=MG[g.k](C.rseed(M,i));S.go()}if(me()>=0&&sentV[i]==null)cur.tick(dt,t);else if(g.k!=='red'&&g.k!=='snow')cur.tick(dt,t);cur.draw(t);strip(i,ph);const s=Math.ceil(left/1000);if(g.k!=='five'){rr(694,PY+10,96,56,28,s<=3?'#ff3b4e':'#2b2350');txt(s,742,PY+39,40,'#fff');if(s<=3&&s!==lastC){lastC=s;S.cnt()}}if(me()<0)txt('구경하는 중',400,H-30,34,'#fff',8);
  if(!solo&&me()>=0&&q-lastPv>330){const v=Math.round(cur.live()*10)/10;if(v!==lastPvV){lastPv=q;lastPvV=v;be.update(room,{pv:{i:M.id+'_'+i,v}})}}
  if(left<40&&me()>=0)submit(i,cur.v());return}
 if(ph==='res'){if(cur&&sentV[i]==null&&me()>=0)submit(i,cur.v());cur=null;x.fillStyle='#5a3fd0';x.fillRect(0,0,W,H);strip(i,ph);const vs=M.p.map((_,k)=>val(i,k)),pt=C.points(M,i,vs),od=M.p.map((_,k)=>k).sort((a,b)=>pt[b]-pt[a]||(vs[b]||0)-(vs[a]||0));if(lastC!==99&&t>.5){lastC=99;const mp=me()>=0?pt[me()]:0;mp>=Math.max(...pt)&&mp>0?(S.win(),party()):S.good()}
  txt(g.n,400,PY+62,58,'#ffe14d',12);if(g.team){const[a,b]=C.team(vs.map(v=>v||0));txt(Math.abs(a-b)<.01?'비겼어요!':a>b?'빨간 편 승리!':'파란 편 승리!',400,PY+132,50,'#fff')}const y0=PY+(g.team?185:120),hh=Math.min(122,(H-y0-20)/od.length);od.forEach((k,r)=>{const e=cl((t-.25-r*.12)/.25);if(!e)return;const X=(1-e)*300,Y=y0+r*hh;x.globalAlpha=e;rr(30+X,Y,740,hh-12,24,k===me()?'#ffe9a8':'#fff');blob(100+X,Y+hh-24,Math.min(36,hh*.31),k);let nm=M.p[k].n;txt(nm.length>10?nm.slice(0,9)+'…':nm,155+X,Y+hh*.3,31,'#2b2350',0,'left');txt(vs[k]==null?'기록 없음':g.fmt(vs[k]),155+X,Y+hh*.63,29,'#6b5fa8',0,'left');txt('+'+pt[k],690+X,Y+hh*.45,56,pt[k]?'#1f9a56':'#aaa');x.globalAlpha=1});confetti(dt);return}
 if(ph==='end'){const s=sums(M.g.length),pl=C.places(s);x.fillStyle='#5a3fd0';x.fillRect(0,0,W,H);const od=M.p.map((_,k)=>k).sort((a,b)=>s[b]-s[a]);if(!ended){ended=true;setBusy(false);party();S.win();lastPvV=-1;finish(s,pl,od)}confetti(dt)}}
function confetti(dt){conf=conf.filter(c=>c.y<H+30);for(const c of conf){c.y+=c.v*dt;c.a+=dt*5;x.save();x.translate(c.x+Math.sin(c.a)*20,c.y);x.rotate(c.a);x.fillStyle=c.c;x.fillRect(-9,-5,18,10);x.restore()}}
function wrap(s,X,Y,z,w){x.font=`400 ${z}px ${JUA}`;const L=[''];s.split(' ').forEach(q=>{const n=L[L.length-1]+(L[L.length-1]?' ':'')+q;if(x.measureText(n).width>w)L.push(q);else L[L.length-1]=n});L.forEach((l,i)=>txt(l,X,Y+(i-(L.length-1)/2)*z*1.25,z,'#2b2350'))}
/* ---------- 누르기 ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};const act=()=>V==='play'&&M&&P.ph==='play'&&cur&&me()>=0&&sentV[P.i]==null;
let hid=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();ptr=pos(e);holding=true;hid=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(act()&&cur.down){P=C.phase(M,now());cur.down(ptr)}});
cv.addEventListener('pointermove',e=>{if(holding&&e.pointerId===hid)ptr=pos(e)});
const up=e=>{if(e.pointerId!==hid)return;holding=false;if(act()&&cur.up)cur.up()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(V!=='play'||document.getElementById('ttkInv'))return;if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.repeat)return;au();holding=true;ptr={x:W/2,y:H/2};if(act()&&cur.down&&G[M.g[P.i]].k!=='ord'&&G[M.g[P.i]].k!=='coin'){P=C.phase(M,now());cur.down(ptr)}if(G[M.g[Math.min(P.i,4)]].k==='snow')holding=false}else if(e.key==='ArrowLeft'){e.preventDefault();kx=-1}else if(e.key==='ArrowRight'){e.preventDefault();kx=1}});
addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){if(holding){holding=false;if(act()&&cur.up)cur.up()}}else if(/Arrow(Left|Right)/.test(e.key))kx=0});
/* ---------- 화면 (첫 화면 · 방 · 결과) ---------- */
let V='menu';const ov=$('ov');
function view(v){V=v;ov.classList.toggle('on',v!=='play');document.body.classList.toggle('ptPlay',v==='play');$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function note(s){const e=$('nst');if(e)e.textContent=s||''}
function av(k,z=44){const c=document.createElement('canvas');c.width=c.height=z*2;const o=x;try{x=c.getContext('2d');x.scale(z*2/100,z*2/100);blob(50,92,34,k)}finally{x=o}return c.toDataURL()}
const AV=[];
function drawMenu(){ov.innerHTML=`<div class="card"><h2>⚡ 똑똑 한판 붙자</h2><p>각자 폰으로 모여서 10초 대결 다섯 판!<br>친구가 없어도 로봇이랑 할 수 있어요.</p>
<p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b" id="mQuick" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">⚡ 아무나 바로 붙기</button><button class="b gray" id="mSolo" type="button">🤖 로봇이랑 연습</button><p class="st" id="nst"></p>
<div class="tipbox">🏅 1등 5점, 2등 3점, 3등 2점, 4등 1점. 마지막 판은 두 배!<br>무궁화 꽃, 줄다리기, 풍선 불기, 번개 손가락, 눈덩이 피하기, 1부터 16까지, 딱 5초, 동전 줍기 중에 다섯 가지가 나와요.</div></div>`;
 $('mFriend').onclick=()=>make(false);$('mQuick').onclick=quick;$('mSolo').onclick=()=>{au();solo=true;room=null;start()};bindNick()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room&&my){my.n=n;be.update(room,{n})}}):note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();note('연결하는 중…');try{await net();await f()}catch(e){room=null;note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑 연습은 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(isPub){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),o=await be.read(c);if(!Object.values(o).some(fresh)){await enter(c,isPub);return}}throw 0})}
function quick(){return guard(async()=>{const L=await be.lobby(),a=[];for(const u in L){const v=L[u],q=v&&v.pty;if(u!==uid()&&q&&now()-q.ts<13000&&q.n<MAX&&!(TTK.isBlocked&&TTK.isBlocked(u)))a.push(q)}a.sort((p,q)=>q.n-p.n);for(const q of a){try{await enter(String(q.code),true);return}catch(e){}}const c=code5();await enter(c,true)})}
let sig='';
function drawRoom(force){if(!AV.length)for(let i=0;i<6;i++)AV.push(av(i));const f=folks(),host=isHost(),n=f.length,others=f.filter(p=>p.u!==uid());let m2=null;for(const p of f)if(p.v.m&&okM(p.v.m)&&now()<p.v.m.at+C.total(p.v.m))m2=p.v.m;
 const wait=m2?!m2.p.some(p=>p.u===uid()):others.some(p=>typeof p.v.pe==='number'&&p.v.pe>now()+500);const people=(window.TTK&&TTK.people?TTK.people():[]).filter(p=>!f.some(q=>q.u===p.u)),fr=(window.TTK&&TTK.friends?TTK.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map(p=>[p.u,p.n]),host,wait,people.map(p=>p.u+p.n),fr,fill,pub,Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const top=ov.querySelector('.card')?ov.querySelector('.card').scrollTop:0;
 const slot=k=>{const p=f[k];if(!p)return`<li class="em"><i>+</i><span>${k<4&&fill?'🤖 로봇':'빈자리'}</span></li>`;const nf=p.u!==uid()&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li><img src="${AV[k]}" alt=""><span>${k===0?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐ 친구 신청'}</button>`:p.u!==uid()?'<em>⭐ 친구</em>':''}</li>`};
 const on=new Set(people.map(p=>p.u)),row=(p,isF)=>`<li><span>${on.has(p.u)?'🟢':'⚪'} ${isF?'⭐ ':''}${esc(p.n)}</span>${on.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 const inv=fr.sort((a,b)=>on.has(b.u)-on.has(a.u)).map(p=>row(p,1)).concat(people.filter(p=>!fr.some(q=>q.u===p.u)).slice(0,12).map(p=>row(p,0))).join('');
 ov.innerHTML=`<div class="card room"><h2>${pub?'⚡ 바로 붙기 방':'👫 친구 방'} <small>${n}/${MAX}명</small></h2><ul class="slots">${[0,1,2,3,4,5].map(slot).join('')}</ul>
 ${wait?'<p class="st">지금 한 판 하는 중이에요. 끝나면 같이 시작해요!</p>':host?`<button class="b" id="go" type="button">▶ 시작!${n<2?' (로봇이랑)':''}</button><label class="ck"><input type="checkbox" id="fill" ${fill?'checked':''}> 4명이 안 되면 로봇 채우기</label>`:`<p class="st">👑 ${esc(f[0]?f[0].n:'')}님이 시작하면 바로 해요</p>`}
 <button class="b kk" id="kk" type="button">💬 카톡으로 친구 부르기</button><p class="st" id="nst"></p>
 <h3>⭐ 친구와 지금 접속한 사람</h3><ul class="inv">${inv||'<li class="none">아직 없어요. 카톡으로 불러 보세요. 같이 한 사람에게 친구 신청을 하면 여기에 남아요.</li>'}</ul>
 <p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p><button class="b gray" id="out" type="button">나가기</button></div>`;ov.querySelector('.card').scrollTop=top;
 if($('go'))$('go').onclick=()=>{au();start()};if($('fill'))$('fill').onchange=e=>{fill=e.target.checked;store.set('fill',fill);drawRoom()};$('out').onclick=leave;$('kk').onclick=kakao;bindNick();bindF(ov)}
const asked={};
function ask1(k,ms){asked[k]=1;setTimeout(()=>{delete asked[k];if(V==='room')drawRoom()},ms)}
function bindF(r){r.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.fr,'req',b.dataset.n);b.disabled=true;b.textContent='신청함';ask1('f'+b.dataset.fr,60000)});
 r.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ask1('i'+b.dataset.iv,15000);b.disabled=true;b.textContent='부르는 중…';invite(b.dataset.iv)});
 r.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.cm,'come',b.dataset.n);ask1('c'+b.dataset.cm,60000);b.disabled=true;b.textContent='보냈어요'})}
const invite=u=>be.lob({pinv:{to:u,code:room,ts:now()}});
async function kakao(){const url='https://ttokttokgame.com/party.html?room='+room,t='똑똑 한판 붙자! ⚡ 누르면 바로 내 방으로 들어와요';try{if(navigator.share){await navigator.share({title:'똑똑 한판 붙자',text:t,url});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+url);note('주소를 복사했어요. 카톡에 붙여넣어 보내 주세요.')}catch(e){note('주소창의 주소를 복사해서 보내 주세요.')}}
const TP=['번개 손가락에서 사람은 보통 0.2~0.3초 걸려요. 눈이 본 것을 뇌가 손가락에 알려 주는 시간이에요.','풍선은 고무가 늘어날수록 얇아져요. 가장 얇은 곳이 먼저 찢어지면서 펑 터져요.','줄다리기는 몸을 뒤로 눕히고 발로 땅을 세게 밀어야 잘 버텨요. 신발 바닥의 마찰이 중요해요.','속으로 5초를 셀 때는 "하나 둘"보다 "일천일, 일천이"처럼 길게 세면 잘 맞아요.'];
let wins=store.get('wins',0);
function finish(s,pl,od){const k=me(),r=k<0?0:pl[k];if(r===1){wins++;store.set('wins',wins)}const id=M.id;setTimeout(()=>{if(!M||M.id!==id||P.ph!=='end')return;V='end';document.body.classList.remove('ptPlay');$('emoBar').hidden=solo;ov.classList.add('on');if(!AV.length)for(let i=0;i<6;i++)AV.push(av(i));
 ov.innerHTML=`<div class="card"><h2>${k<0?'한 판 끝!':r===1?'🏆 우승!':r+'등!'}</h2><ul class="fin">${od.map(q=>{const p=M.p[q],nf=!p.b&&q!==k&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li class="${q===k?'me':''}"><b>${['🥇','🥈','🥉'][pl[q]-1]||pl[q]}</b><img src="${AV[q]}" alt=""><span>${esc(p.n)}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}">⭐ 친구</button>`:''}<i>${s[q]}점</i></li>`}).join('')}</ul>
 ${solo?'<button class="b" id="again" type="button">↻ 한 판 더</button><button class="b" id="toF" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">👫 친구랑 하기</button>':'<button class="b" id="again" type="button">🎮 한 판 더 (방으로)</button><button class="b kk" id="kk" type="button">💬 친구 더 부르기</button>'}<button class="b gray" id="out" type="button">나가기</button><p class="st" id="nst"></p>
 <div class="tipbox">🏆 지금까지 우승 ${wins}번<br>💡 ${TP[wins%TP.length]}</div><div class="endad"><p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="endAd"></div></div></div>`;
 bindF(ov);$('again').onclick=()=>{au();if(solo)start();else{M=null;P={ph:'wait',i:0,t:0,left:0};view('room')}};if($('toF'))$('toF').onclick=()=>{solo=false;M=null;view('menu');make(false)};if($('kk'))$('kk').onclick=kakao;$('out').onclick=()=>{if(solo){solo=false;M=null;view('menu')}else leave()};
 const a=$('endAd');if(a)a.innerHTML='<iframe title="쿠팡 추천 상품" src="cp-banner.html?w=300&h=150" width="300" height="150" frameborder="0" scrolling="no" style="border:0;max-width:100%"></iframe>'},1200)}
/* ---------- 정해진 말 ---------- */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');
$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]=q;be.update(room,{q});S.tap()};
/* ---------- 나머지 ---------- */
$('snd').onclick=()=>{au();mute=!mute;store.set('mute',mute);$('snd').textContent=mute?'🔇':'🔊'};$('snd').textContent=mute?'🔇':'🔊';
$('fsBtn').onclick=()=>{const b=$('boardBox'),on=!b.classList.contains('fs');b.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';try{on?b.requestFullscreen&&b.requestFullscreen().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room&&be&&my){my.ts=now();be.update(room,{ts:my.ts})}else holding=false});
window.__party={C,get M(){return M},get P(){return P},get V(){return V},get cur(){return cur},vals:()=>vals,sums:()=>sums(M.g.length),folks,start,get room(){return room},submit};
view('menu');requestAnimationFrame(frame);
window.__partyInvite=(u,n)=>{if(!room||V!=='room')return false;invite(u);ask1('i'+u,15000);note((n||'친구')+'님을 불렀어요.');return true};
const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');
if(rq.length===5)guard(()=>enter(rq,false));else if(iu)make(false).then(()=>{if(room){invite(iu);ask1('i'+iu,20000);note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}});
})();

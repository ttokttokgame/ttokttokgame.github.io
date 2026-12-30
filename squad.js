/* 합체 용사단: 각자 폰으로 최대 4명. 용사를 사서 셋을 합치고, 싸움은 저절로. 방 정보는 서버에 잠깐만 있고 나가면 지워져요 */
(function(){
const C=SquadCore,HH=C.H,$=i=>document.getElementById(i),cv=$('board'),W=800,H=1120,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let x=cv.getContext('2d');
const COL=['#ff5d6c','#3d8bff','#ffb21e','#2fbf71'],JUA='Jua,"Noto Sans KR",sans-serif',MAX=C.MAXP,W0={ph:'wait',r:0,t:0,left:0},AVH=[3,6,9,0];
const EMO={hi:'안녕! 👋',more:'한판 더! 🎮',gg:'잘했어! 👍',wow:'와! 😮',ha:'으하하! 😆',ty:'고마워! 🙏'};
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem('squad-'+k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('squad-'+k,JSON.stringify(v))}catch(e){}}};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bk=v=>{v=cl(v);const s=1.7;return 1+(s+1)*Math.pow(v-1,3)+s*Math.pow(v-1,2)},buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* ---------- 소리 ---------- */
let AC=null,mute=store.get('mute',false),bgT=0,bgN=0;
function au(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume()}
function beep(f,d=.12,v=.1,type='triangle',w=0,to){if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const S={buy:()=>{beep(700,.07,.08);beep(1050,.1,.07,'triangle',.05)},no:()=>beep(190,.16,.09,'square',0,120),roll:()=>[420,520,640].forEach((f,i)=>beep(f,.06,.06,'triangle',i*.04)),sell:()=>{beep(900,.06,.07);beep(1350,.1,.07,'triangle',.06)},drop:()=>beep(330,.07,.09,'sine',0,240),merge:()=>[523,659,784,1047,1319].forEach((f,i)=>beep(f,.2,.1,'triangle',i*.06)),hit:()=>beep(170+Math.random()*70,.06,.045,'square',0,90),shot:()=>beep(900+Math.random()*200,.06,.03,'triangle',0,500),big:()=>beep(130,.22,.12,'sawtooth',0,55),skill:()=>beep(620,.22,.05,'sine',0,1250),heal:()=>beep(1000,.25,.05,'sine',0,1500),die:()=>beep(320,.3,.08,'triangle',0,70),cnt:()=>beep(660,.12,.1),go:()=>{beep(440,.3,.1,'sawtooth',0,880);beep(660,.35,.08,'sawtooth',.08,1320)},win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.22,.12,'triangle',i*.11)),lose:()=>[440,392,330,262].forEach((f,i)=>beep(f,.24,.09,'triangle',i*.14))};
const M1=[64,67,71,72,71,67,64,62,60,64,67,69,67,64,62,59],M2=[52,64,59,64,55,67,62,67,57,69,64,69,59,71,66,71],hz=n=>440*2**((n-69)/12);
setInterval(()=>{if(!AC||mute||document.hidden||V!=='play'||!M)return;if(AC.currentTime<bgT-.12)return;if(bgT<AC.currentTime-.3)bgT=AC.currentTime+.05;const n=bgN++,f=P.ph==='fight',w=bgT-AC.currentTime;beep(hz((f?M2:M1)[n%16]+(f?0:0)),f?.12:.26,.022,'triangle',w);if(n%4===0)beep(hz([40,43,45,47][(n>>2)%4]),.3,.04,'sine',w);if(f&&n%2===0)beep(90,.08,.05,'sine',w,45);bgT+=f?.15:.24},60);
/* ---------- 접속 ---------- */
let be=null,room=null,pub=false,all={},my=null,M=null,P=W0,solo=false,busy=false;const fin={},bub={};
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20);
const uid=()=>be?be.uid:'me',now=()=>be&&!solo?be.now():Date.now(),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const mine=c=>D.ref(db,'hockey/sq'+c+'/p/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,'hockey/sq'+c+'/p'))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const o=get();if(o)D.set(mine(c),o).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,'hockey/sq'+c+'/p'),s=>cb(s.val()||{}))},
  update:(c,o)=>D.update(mine(c),o).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:o=>{if(o.sqy)D.onDisconnect(D.ref(db,'hockey/lobby/p/'+u+'/sqy')).remove();return D.update(lob,{n:nick(),...o}).catch(()=>{})}}}
const fresh=v=>v&&now()-(v.ts||0)<14000;
/* 방에 있는 사람: 들어온 차례대로. 맨 앞사람이 방장 */
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
const playing=()=>!!M&&P.ph!=='end';
async function enter(code,isPub){solo=false;pub=!!isPub;const old=await be.read(code);const f=Object.values(old).filter(v=>now()-(v.ts||0)<14000);if(f.length>=MAX)throw'full';
 room=code;all={};my={n:nick(),ts:now(),j:now(),pub:pub?1:0};if(f.some(v=>v.pub))pub=true;await be.join(code,()=>my,recv);
 try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function leave(){if(room&&be){be.leave(room);be.lob({sqy:null,sqinv:null})}room=null;all={};M=null;P=W0;setBusy(false);try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){leave();note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(m&&okM(m)&&!fin[m.id]&&(!M||m.at>M.at)&&now()<m.at+C.total()+500&&m.p.some(q=>q.u===uid()))begin({id:m.id,seed:m.seed,at:m.at,lv:1,p:m.p.map((q,i)=>{const b=/^bot[0-9]$/.test(q.u);return{u:q.u,b:b?1:0,n:b?BOTN[i%4]:nm0(q.n)}})})}
 if(M)for(const p of f){const k=M.p.findIndex(q=>q.u===p.u);if(k<0||k===me())continue;for(let r=0;r<C.ROUNDS;r++){const s=p.v.b&&p.v.b[M.id+'_'+r];if(C.okB(s))BD[k][r]=s;const h=p.v.h&&p.v.h[M.id+'_'+r];if(typeof h==='number'&&isFinite(h))HPX[k][r]=cl(Math.round(h),-20,C.HP)}}
 for(const p of f){const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u)))bub[p.u]={k:q.k,t:q.t}}
 if(V==='room')drawRoom()}
function okM(m){return typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&/^[a-z0-9]{3,16}$/.test(m.id)&&Array.isArray(m.p)&&m.p.length>1&&m.p.length<=MAX&&m.p.every(p=>p&&typeof p.u==='string')}
setInterval(()=>{if(!room||!be||!my)return;my.ts=now();my.n=nick();be.update(room,{ts:my.ts,n:my.n});if(pub&&isHost()&&!playing())be.lob({sqy:{code:room,ts:my.ts,n:folks().length}});else if(pub&&my.ad)be.lob({sqy:null});my.ad=pub&&isHost()&&!playing();if(V==='room')drawRoom()},4000);
/* ---------- 한 판 ---------- */
let fill=store.get('fill',true),lv=store.get('lv',0);
const BOTN=['로봇 깡통','로봇 나사','로봇 삐빅','로봇 뚝딱'];
let L=null,BD=[],HPX=[],HA=[],FT={},over=null,out={};
function start(){const f=solo?[{u:'me',n:nick()}]:folks().slice(0,MAX),p=f.map(q=>({u:q.u,n:q.n}));if(fill||solo||p.length<2)while(p.length<4)p.push({u:'bot'+p.length,n:BOTN[p.length%4],b:1});
 const seed=Math.floor(Math.random()*4294967295),m={id:seed.toString(36)+p.length,seed,p,at:now()+1800,lv:solo?lv:1};if(m.id.length<3)m.id='abc'+m.id;
 if(solo)begin(m);else{my.m=m;my.b=null;my.h=null;my.pe=m.at+C.total();be.update(room,{m,b:null,h:null,pe:my.pe});be.lob({sqy:null});begin(m)}}
function begin(m){if(M&&M.id===m.id)return;M=m;BD=M.p.map(()=>[]);HPX=M.p.map(()=>[]);HA=[];FT={};over=null;out={};ended=false;conf=[];fxs=[];rep=null;P=C.phase(M,now());
 L={g:0,bench:Array(5).fill(null),field:Array(8).fill(null),shop:[],r:-1,win:false};drag=null;tip=null;setBusy(true);if(!solo&&my&&room&&!(my.m&&my.m.id===m.id)){my.b=null;my.h=null;my.m=null;my.pe=m.at+C.total();be.update(room,{pe:my.pe,b:null,h:null,m:null})}view('play')}
function setBusy(b){if(window.TTK)TTK.busy=b}
const me=()=>M?M.p.findIndex(p=>p.u===uid()):-1;
const hpB=(k,r)=>{if(r<=0)return C.HP;const o=HPX[k][r-1];if(k!==me()&&o!=null)return o;return HA[r-1]?HA[r-1][k]:C.HP};
const alive=r=>M.p.map((_,k)=>k).filter(k=>hpB(k,r)>0);
function bdOf(k,r){const p=M.p[k];if(p.b)return C.botB(M.seed,k,r,M.lv);for(let q=r;q>=0;q--)if(BD[k][q])return C.fit(BD[k][q],r);return C.EMPTY}
/* 이번 라운드 싸움을 계산. 모든 폰에서 같은 값이 나와요 */
function solve(r){if(HA[r])return;for(let q=0;q<r;q++)solve(q);const al=alive(r),h=M.p.map((_,k)=>hpB(k,r)),F=[];
 for(const p of C.pairs(al,r)){const f=C.fight(bdOf(p.a,r),bdOf(p.b,r),(M.seed+r*7919+p.a*31+p.b)>>>0,true);F.push({...p,f});if(f.win===2)continue;const z=f.win?p.a:p.b;if(!(p.g&&z===p.b))h[z]-=C.loss(r,f.left)}
 FT[r]=F;HA[r]=h;const k=me();if(k>=0&&!solo&&my&&room){my.h=my.h||{};my.h[M.id+'_'+r]=h[k];be.update(room,{['h/'+M.id+'_'+r]:h[k]})}}
function settle(r){/* 라운드가 끝나면 탈락과 끝을 정해요 */M.p.forEach((_,k)=>{if(hpB(k,r+1)<=0&&out[k]==null)out[k]=r});if(alive(r+1).length<2||r===C.ROUNDS-1)over=over==null?r:Math.min(over,r)}
/* ---------- 사고 합치고 놓기 ---------- */
const pubR=()=>P.ph==='prep'?P.r:P.r+1;let pubT=0;
function publish(){const k=me();if(k<0)return;const r=pubR();if(r>=C.ROUNDS)return;const s=C.enc(L.field);BD[k][r]=s;if(solo||!room||!my)return;clearTimeout(pubT);const id=M.id+'_'+r;pubT=setTimeout(()=>{my.b=my.b||{};my.b[id]=s;be.update(room,{['b/'+id]:s})},P.ph==='prep'&&P.left>2500?700:0)}
const cnt=b=>b.reduce((n,u)=>n+(u?1:0),0),own=()=>L.field.concat(L.bench).filter(Boolean);
const capN=()=>C.cap(Math.max(0,Math.min(9,pubR())));
function roll(){const o=C.odds(L.r),mine=own().filter(u=>u.s<3);L.shop=Array.from({length:4},()=>{if(mine.length&&Math.random()<.34)return{h:mine[Math.floor(Math.random()*mine.length)].h};const q=Math.random(),t=q<o[0]?1:q<o[0]+o[1]?2:3,a=HH.map((h,i)=>i).filter(i=>HH[i].t===t);return{h:a[Math.floor(Math.random()*a.length)]}});shopT=performance.now()}
function autoCell(h){const o=HH[h].job==='앞'?[1,2,0,3,5,6,4,7]:[5,6,4,7,1,2,0,3];return o.find(i=>!L.field[i])}
function autofill(){while(cnt(L.field)<capN()){const i=L.bench.findIndex(Boolean);if(i<0)break;const u=L.bench[i],c=autoCell(u.h);if(c==null)break;L.bench[i]=null;L.field[c]=u}}
function canMerge(h,s){return own().filter(u=>u.h===h&&u.s===s).length>=2&&s<3}
function buy(i){const c=L.shop[i];if(!c||me()<0||hpB(me(),P.r)<=0)return;const t=HH[c.h].t;if(L.g<t){S.no();say('금화가 모자라요');shk=1;return}
 const u={h:c.h,s:1},free=L.bench.indexOf(null),cell=cnt(L.field)<capN()?autoCell(c.h):null;if(cell==null&&free<0&&!canMerge(c.h,1)){S.no();say('대기석이 꽉 찼어요. 끌어서 팔 수 있어요');return}
 L.g-=t;L.shop[i]=null;if(cell!=null)L.field[cell]=u;else if(free>=0)L.bench[free]=u;else L.ex=u;S.buy();merge(c.h,1);autofill();publish()}
function merge(h,s){if(s>=3)return;const F=[];L.field.forEach((u,i)=>u&&u.h===h&&u.s===s&&F.push([L.field,i]));L.bench.forEach((u,i)=>u&&u.h===h&&u.s===s&&F.push([L.bench,i]));const ex=L.ex&&L.ex.h===h&&L.ex.s===s?1:0;if(F.length+ex<3){return}
 const pts=F.slice(0,3-ex).map(([a,i])=>a===L.field?cellXY(i):benchXY(i));F.slice(0,3-ex).forEach(([a,i])=>a[i]=null);if(ex)L.ex=null;const[a,i]=F[0];a[i]={h,s:s+1};const q=a===L.field?cellXY(i):benchXY(i);pts.forEach(p=>fxs.push({k:'fly',h,x:p[0],y:p[1],X:q[0],Y:q[1],t:0,d:.32}));fxs.push({k:'boom',x:q[0],y:q[1]-40,t:-.3,d:.8,s:s+1},{k:'word',x:q[0],y:q[1]-120,t:-.3,d:1.3,w:s+1===3?'최고 합체!!':'합체!'});S.merge();buzz(60);merges++;store.set('mg',merges);if(a===L.bench){/* 합체한 용사가 더 세면 약한 용사와 저절로 바꿔요 */let w=-1;L.field.forEach((u,j)=>{if(u&&(w<0||pw(u)<pw(L.field[w])))w=j});if(w>=0&&pw(L.field[w])<pw(a[i])&&P.ph!=='lock'){const o=L.field[w];L.field[w]=null;const c=autoCell(h);L.field[c==null?w:c]=a[i];a[i]=o}}merge(h,s+1)}
const pw=u=>C.SM[u.s]*(1+.35*(HH[u.h].t-1));
let merges=store.get('mg',0),shopT=0,shk=0,msg='',msgT=0;const say=s=>{msg=s;msgT=1.8};
const price=u=>HH[u.h].t*[0,1,3,9][u.s];
function sell(a,i){const u=a[i];a[i]=null;L.g+=price(u);S.sell();say('금화 '+price(u)+'개를 돌려받았어요');publish()}
function newRound(r){while(L.r<r){L.r++;L.g+=C.income(L.r)+(L.win?1:0);L.win=false}if(hpB(me(),r)>0)roll();else L.shop=[];autofill();publish()}
/* ---------- 자리 ---------- */
const PX=(X,Y)=>400+(X-1.5)*(142+Y*9),PY=Y=>214+Y*102;
const cellXY=i=>{const q=i<4?0:1;return[PX(i%4,3.45+q*1.05),PY(3.45+q*1.05)]},benchXY=i=>[88+i*156,872],SHOP=i=>[14+i*155,916,147,192];
/* ---------- 그림 ---------- */
const SP={};function spr(h){if(SP[h])return SP[h];const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');g.scale(1.5,1.5);SquadArt.draw(g,h);return SP[h]=c}
function txt(s,X,Y,z,c='#222',st=0,al='center',w){x.font=`400 ${z}px ${JUA}`;if(w)while(x.measureText(s).width>w&&z>12)x.font=`400 ${--z}px ${JUA}`;x.textAlign=al;x.textBaseline='middle';if(st){x.lineWidth=st;x.lineJoin='round';x.strokeStyle='#2a2140';x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y)}
function cutN(s,w,z){x.font=`400 ${z}px ${JUA}`;if(x.measureText(s).width<=w)return s;while(s.length>1&&x.measureText(s+'…').width>w)s=s.slice(0,-1);return s+'…'}
function rr(a,b,w,h,r,f,st,lw=4){x.beginPath();x.roundRect(a,b,w,h,r);if(f){x.fillStyle=f;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=lw;x.stroke()}}
function star(X,Y,r,f='#ffd23f'){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath();x.lineWidth=5;x.lineJoin='round';x.strokeStyle='#2a2140';x.stroke();x.fillStyle=f;x.fill()}
const SZ=[0,1,1.14,1.3];
/* o: s별 hp sh 보호막 fl 뒤집기 lx,ly 밀림 hurt sc a 투명 st 상태 */
function hero(X,Y,h,s,o={}){const z=(o.z||122)*SZ[s],b=o.still?0:Math.sin(performance.now()/260+h*1.7+X*.01)*.025;x.save();x.globalAlpha*=o.a==null?1:o.a;if(s>1&&!o.flat){x.save();x.globalAlpha*=.55;const g=x.createRadialGradient(X,Y-4,4,X,Y-4,z*.55);g.addColorStop(0,s===3?'#fff3a0':'#c8f0ff');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.beginPath();x.ellipse(X,Y-4,z*.56,z*.24,0,0,7);x.fill();x.restore()}
 x.translate(X+(o.lx||0),Y+(o.ly||0));x.rotate(o.rot||0);x.scale((o.fl?-1:1)*(1-b)*(o.sx||1),(1+b)*(o.sy||1));if(o.hurt>0)x.filter='brightness(1.9)';x.drawImage(spr(h),-z/2,-z*.93,z,z);x.filter='none';x.restore();
 if(o.bar!==false){const w=78,y=Y-z*.93-8;x.save();x.globalAlpha*=o.a==null?1:o.a;if(o.hp!=null){rr(X-w/2-2,y-2,w+4,14,7,'#2a2140');rr(X-w/2,y,w*Math.max(.04,o.hp),10,5,o.col||'#5be07a');if(o.sh>.01)rr(X-w/2,y,w*cl(o.sh),5,3,'#ffffffcc')}for(let i=0;i<s;i++)if(s>1)star(X+(i-(s-1)/2)*22,y-(o.hp!=null?13:0),11,s===3?'#ff9d2e':'#ffd23f');x.restore()}
 if(o.st===1)for(let i=0;i<3;i++){const a=performance.now()/180+i*2.1;star(X+Math.cos(a)*30,Y-z*.92+Math.sin(a)*8,7)}if(o.st===2){x.globalAlpha=.35;x.fillStyle='#5a35c8';x.beginPath();x.ellipse(X,Y,44,15,0,0,7);x.fill();x.globalAlpha=1}}
let BG=null;
function bg(){if(BG)return BG;BG=document.createElement('canvas');BG.width=W;BG.height=H;const o=x;x=BG.getContext('2d');let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7cc7ff');g.addColorStop(.2,'#cbeeff');g.addColorStop(.2,'#5fbf62');g.addColorStop(.75,'#3f9a55');g.addColorStop(1,'#2f7a4b');x.fillStyle=g;x.fillRect(0,0,W,H);
 const R=C.rng(7);for(let i=0;i<9;i++){x.fillStyle=i%2?'#4fae63':'#3f9d5b';x.beginPath();x.arc(i*105-20,232,72+R()*26,0,7);x.fill()}
 /* 돌바닥 싸움터 */x.fillStyle='#2a2140';x.beginPath();x.moveTo(128,190);x.lineTo(672,190);x.lineTo(792,762);x.lineTo(8,762);x.fill();x.fillStyle='#8d7a63';x.beginPath();x.moveTo(134,196);x.lineTo(666,196);x.lineTo(784,744);x.lineTo(16,744);x.fill();
 for(let r=0;r<10;r++)for(let c=0;c<8;c++){const y0=-.0+r*.51,y1=y0+.51,X=(q,y)=>400+(q-4)*(66+y*4.6)*1;x.beginPath();const a=PY(y0)+8,b=PY(y1)+8;x.moveTo(X(c,y0),a);x.lineTo(X(c+1,y0),a);x.lineTo(X(c+1,y1),b);x.lineTo(X(c,y1),b);x.closePath();const t=(r+c)%2,k=R()*.1;x.fillStyle=SquadArt.mix(r<5?(t?'#e9b9a0':'#f3cdb4'):(t?'#a9d3ea':'#bfe3f3'),'#6b5a80',k);x.fill();x.strokeStyle='#ffffff30';x.lineWidth=2;x.stroke()}
 x.strokeStyle='#ffffffb0';x.lineWidth=7;x.setLineDash([22,16]);x.beginPath();x.moveTo(400-312,PY(2.5)+8);x.lineTo(400+312,PY(2.5)+8);x.stroke();x.setLineDash([]);
 for(const s of[-1,1])for(const[y,c]of[[212,'#ff5d6c'],[742,'#3d8bff']]){const X=400+s*(y<400?300:386);x.fillStyle='#2a2140';rr(X-9,y-150,18,156,8,'#8a6a45','#2a2140',5);x.fillStyle=c;x.strokeStyle='#2a2140';x.lineWidth=5;x.beginPath();x.moveTo(X-s*8,y-140);x.lineTo(X-s*62,y-124);x.lineTo(X-s*46,y-104);x.lineTo(X-s*62,y-84);x.lineTo(X-s*8,y-80);x.closePath();x.fill();x.stroke();star(X,y-156,15)}
 g=x.createLinearGradient(0,770,0,H);g.addColorStop(0,'#57408f');g.addColorStop(1,'#2f2259');x.fillStyle=g;x.fillRect(0,770,W,H-770);x.fillStyle='#ffffff22';x.fillRect(0,770,W,4);x=o;return BG}
/* ---------- 위쪽 이름표 ---------- */
function strip(r){const sh=P.ph==='res'?r+1:r;x.fillStyle='#2f2259ee';x.fillRect(0,0,W,120);const n=M.p.length,w=(W-150)/n;M.p.forEach((p,k)=>{const X=8+k*w,h=Math.max(0,hpB(k,sh)),dead=h<=0,mine=k===me();rr(X,8,w-8,104,18,mine?'#ffffff33':'#ffffff14',mine?'#ffe14d':null,4);x.save();x.globalAlpha=dead?.35:1;x.beginPath();x.rect(X,8,w-8,64);x.clip();x.drawImage(spr(AVH[k]),X+2,4,72,72);x.restore();txt(mine?'나':cutN(p.b?p.n.slice(3):p.n,w-86,23),X+74,30,23,mine?'#ffe14d':'#fff',0,'left');txt(dead?'탈락':'♥ '+h,X+74,57,24,dead?'#aaa':'#ff9aa8',0,'left');rr(X+10,82,w-28,18,9,'#00000055');if(h>0)rr(X+10,82,Math.max(16,(w-28)*cl(h/C.HP)),18,9,h>12?'#5be07a':h>6?'#ffc83d':'#ff5d6c');
  if(!p.b&&!solo&&!mine&&!fresh(all[p.u]))txt('나감',X+36,42,24,'#fff',7);const b=bub[p.u];if(b&&now()-b.t<3000){x.font=`400 24px ${JUA}`;const bw=x.measureText(EMO[b.k]).width+22;rr(cl(X,4,W-bw-4),122,bw,42,16,'#fff','#2a2140',3);txt(EMO[b.k],cl(X,4,W-bw-4)+bw/2,144,24,'#2a2140')}});
 rr(W-142,8,134,104,18,'#1c1340');txt((Math.min(r,C.ROUNDS-1)+1)+' 라운드',W-75,32,23,'#cfc3ff');if(P.ph==='prep'){const s=Math.ceil(P.left/1000);txt(s,W-75,76,54,s<=5?'#ff7d8a':'#fff')}else txt(P.ph==='fight'?'⚔️':P.ph==='lock'?'시작!':'끝',W-75,76,P.ph==='fight'?46:38,'#ffe14d')}
/* ---------- 효과 ---------- */
let fxs=[],conf=[],shake=0;
function drawFx(dt){fxs=fxs.filter(f=>(f.t+=dt)<f.d);for(const f of fxs){if(f.t<0)continue;const q=f.t/f.d;x.save();switch(f.k){
 case'fly':{const e=q*q;hero(f.x+(f.X-f.x)*e,f.y+(f.Y-f.y)*e-Math.sin(q*3.14)*60,f.h,1,{bar:false,z:96,a:1-q*.4,flat:1});break}
 case'boom':x.globalAlpha=1-q;for(let i=0;i<12;i++){const a=i*Math.PI/6+q,R=q*(f.s===3?170:120);star(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R*.8,(1-q)*18+3,i%2?'#fff':'#ffd23f')}x.strokeStyle='#fff6b0';x.lineWidth=16*(1-q);x.beginPath();x.arc(f.x,f.y,q*110,0,7);x.stroke();break;
 case'word':{const e=bk(q*4);x.globalAlpha=cl((1-q)*3);x.translate(cl(f.x,150,650),Math.max(190,f.y-q*30));x.scale(e,e);txt(f.w,0,0,f.z||58,f.c||'#ffe14d',14);break}
 case'num':x.globalAlpha=cl((1-q)*2.4);txt(f.w,f.x,f.y-q*46,f.z,f.c,6);break;
 case'shot':{const X=f.x+(f.X-f.x)*q,Y=f.y+(f.Y-f.y)*q-Math.sin(q*3.14)*(f.arc||0);if(f.p==='star')star(X,Y,13);else{x.shadowColor=f.c;x.shadowBlur=14;x.fillStyle=f.c;x.strokeStyle='#2a2140';x.lineWidth=3;x.beginPath();x.arc(X,Y,f.r||8,0,7);x.fill();x.shadowBlur=0;x.stroke()}break}
 case'slash':x.globalAlpha=1-q;x.translate(f.x,f.y);x.rotate(f.a);x.strokeStyle=f.c||'#fff';x.lineWidth=(f.big?16:9)*(1-q)+2;x.lineCap='round';x.beginPath();x.arc(0,0,f.big?54:32,-1.1+q,1.1+q);x.stroke();break;
 case'ring':x.globalAlpha=(1-q)*.9;x.strokeStyle=f.c;x.lineWidth=12*(1-q)+2;x.beginPath();x.ellipse(f.x,f.y,f.R*q,f.R*q*.55,0,0,7);x.stroke();break;
 case'fire':x.globalAlpha=1-q;for(let i=0;i<7;i++){const a=i*.9,R=q*f.R;x.fillStyle=i%2?f.c:f.c2;x.beginPath();x.arc(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R*.7-q*20,(1-q)*22+4,0,7);x.fill()}break;
 case'puff':x.globalAlpha=(1-q)*.8;x.fillStyle='#fff';for(let i=0;i<6;i++){const a=i*1.05;x.beginPath();x.arc(f.x+Math.cos(a)*q*46,f.y+Math.sin(a)*q*30-q*20,(1-q)*18+3,0,7);x.fill()}break}
 x.restore()}}
function confetti(dt){conf=conf.filter(c=>c.y<H+30);for(const c of conf){c.y+=c.v*dt;c.a+=dt*5;x.save();x.translate(c.x+Math.sin(c.a)*20,c.y);x.rotate(c.a);x.fillStyle=c.c;x.fillRect(-9,-5,18,10);x.restore()}}
function party(n=80){for(let i=0;i<n;i++)conf.push({x:Math.random()*W,y:-Math.random()*500,v:220+Math.random()*280,c:['#ff5d6c','#3d8bff','#ffd23f','#2fbf71','#c58bff'][i%5],a:Math.random()*6})}
/* ---------- 싸움 다시 보기 ---------- */
let rep=null;
function openRep(r){const F=FT[r]||[],k=me();let q=F.find(z=>z.a===k||(z.b===k&&!z.g))||F[0];rep=q?{r,q,f:q.f,flip:q.b===k&&!q.g,mine:q.a===k||(q.b===k&&!q.g),e:0,an:q.f.U.map(()=>({at:0,hu:0,dx:0,dy:0})),done:0}:{r,q:null}}
const upos=(R,u)=>{const X=R.flip?3-u[0]:u[0],Y=R.flip?5-u[1]:u[1];return[PX(X,Y),PY(Y)]};
const FC=h=>C.FAM[HH[h].f].c;
function drawRep(dt){const R=rep;if(!R||!R.q)return;const f=R.f,T=P.ph==='fight'?P.t/1000:99,i=Math.min(f.sn.length-1,Math.floor(T/C.DT)),j=Math.min(f.sn.length-1,i+1),z=j===i?0:cl(T/C.DT-i),A=f.sn[i],B=f.sn[j];
 const at=k=>{const a=upos(R,A[k]),b=upos(R,B[k]);return[a[0]+(b[0]-a[0])*z,a[1]+(b[1]-a[1])*z]};
 while(R.e<f.ev.length&&f.ev[R.e].t<=T){const e=f.ev[R.e++];if(T-e.t>.5)continue;const v=at(e.b),u=e.a!=null?at(e.a):v,ua=e.a!=null?f.U[e.a]:null,mySide=f.U[e.b].side===(R.flip?1:0);
  if(e.k==='die'){fxs.push({k:'puff',x:v[0],y:v[1]-40,t:0,d:.6});S.die();continue}
  if(e.k==='skill'){fxs.push({k:'num',x:u[0],y:Math.max(205,u[1]-125),w:HH[ua.h].sk+'!',z:27,c:'#fff',t:0,d:1},{k:'ring',x:u[0],y:u[1]-6,R:90,c:FC(ua.h),t:0,d:.5});R.an[e.a].at=1.4;S.skill();if(ua.h===0||ua.h===7)fxs.push({k:'ring',x:u[0],y:u[1]-50,R:70,c:'#dff4ff',t:0,d:.7});if(ua.h===5){shake=1;S.big()}continue}
  if(e.k==='heal'){fxs.push({k:'num',x:v[0],y:v[1]-100,w:'+'+e.d,z:30,c:'#7dffa0',t:0,d:.9},{k:'shot',x:u[0],y:u[1]-70,X:v[0],Y:v[1]-50,c:'#7dffa0',t:0,d:.3,arc:50});S.heal();continue}
  const d=[v[0]-u[0],v[1]-u[1]],n=Math.hypot(...d)||1;R.an[e.a].at=1;R.an[e.a].dx=d[0]/n;R.an[e.a].dy=d[1]/n;R.an[e.b].hu=1;const rng=HH[ua.h].r>2,big=e.k==='big'||e.k==='fire'||e.k==='ink';
  if(rng)fxs.push({k:'shot',x:u[0]+d[0]/n*24,y:u[1]-60,X:v[0],Y:v[1]-48,c:e.k==='ink'?'#6a3be0':FC(ua.h),p:ua.h===9||ua.h===11?'star':0,r:e.k==='fire'?13:8,t:0,d:.16,arc:16});
  if(e.k==='fire')fxs.push({k:'fire',x:v[0],y:v[1]-40,R:70,c:'#ff7a2c',c2:'#ffd84a',t:-.12,d:.5});else if(e.k==='ink')fxs.push({k:'fire',x:v[0],y:v[1]-40,R:46,c:'#4a2bb0',c2:'#8a63e8',t:-.12,d:.45});else if(!rng)fxs.push({k:'slash',x:v[0],y:v[1]-48,a:Math.atan2(d[1],d[0]),big:e.k==='big',c:e.k==='big'?'#ffe14d':'#fff',t:0,d:.24});
  if(big||e.d>70)fxs.push({k:'num',x:v[0]+(Math.random()-.5)*34,y:v[1]-88,w:e.d,z:big?34:25,c:mySide?'#ff9aa8':big?'#ffe14d':'#fff',t:-.05,d:.7});if(e.k==='big'){S.big();shake=Math.max(shake,.4)}else rng?S.shot():S.hit()}
 const od=f.U.map((u,k)=>k).sort((a,b)=>at(a)[1]-at(b)[1]);for(const k of od){const a=B[k],u=f.U[k],n=R.an[k];n.at=Math.max(0,n.at-dt*5);n.hu=Math.max(0,n.hu-dt*7);if(a[4])continue;const p=at(k),mv=Math.abs(A[k][0]-B[k][0])+Math.abs(A[k][1]-B[k][1])>.02,t=performance.now(),mine=u.side===(R.flip?1:0),l=n.at>0?Math.sin(Math.min(1,n.at)*3.14)*(HH[u.h].r>2?-8:24):0;
  hero(p[0],p[1],u.h,u.s,{hp:a[2],sh:a[3],st:a[5],hurt:n.hu>.5?1:0,z:104,col:mine?'#5be07a':'#ff6b78',lx:n.dx*l,ly:n.dy*l-(mv?Math.abs(Math.sin(t/90+k))*9:0),rot:mv?Math.sin(t/90+k)*.07:0,sx:1+n.hu*.08,sy:1-n.hu*.08,fl:mine?0:1})}
 if(T>=f.t+.35&&!R.done){R.done=1;const w=f.win===2?0:(f.win===(R.flip?1:0))?1:-1;R.w=w;if(R.mine){if(w>0){S.win();party(40);L.win=true}else if(w<0){S.lose();shake=1;buzz(120)}}R.dt=performance.now()}
 if(R.done){const e=bk((performance.now()-R.dt)/380),w=R.w;x.save();x.translate(400,440);x.scale(e,e);const lo=C.loss(R.r,f.left);if(R.mine){rr(-250,-76,500,152,34,w>0?'#ffd23f':w<0?'#6f7fb5':'#9adf9a','#2a2140',8);txt(w>0?'이겼다! 🎉':w<0?'아깝다!':'비겼다!',0,-20,70,'#fff',14);txt(w>0?'다음 라운드 금화 +1':w<0?'하트 -'+lo:'하트는 그대로',0,42,32,'#fff',8)}else{rr(-250,-52,500,104,30,'#5a44a0','#2a2140',8);txt(w===0?'비겼어요':nameOf(R.q,f.win)+' 승리!',0,0,44,'#fff',10,'center',460)}x.restore()}}
const nameOf=(q,w)=>w?M.p[q.b].n:M.p[q.a].n;
/* ---------- 준비 화면 ---------- */
let drag=null,tip=null;
function foe(r){const F=C.pairs(alive(r),r),k=me();for(const q of F){if(q.a===k)return{k:q.b,g:q.g};if(q.b===k&&!q.g)return{k:q.a}}return null}
function syns(b,Y){const o={};b.forEach(u=>{if(u)(o[HH[u.h].f]=o[HH[u.h].f]||new Set()).add(u.h)});const L1=Object.keys(o).map(f=>[+f,o[f].size]).sort((a,b)=>b[1]-a[1]);L1.forEach(([f,n],i)=>{const F=C.FAM[f],on=n>1;rr(112+i*116,Y,110,40,20,on?F.c:'#2a2140aa',on?'#fff':null,3);txt(F.e+' '+F.n+' '+n,167+i*116,Y+21,22,on?'#fff':'#ddd')})}
function prep(dt){const r=P.r,k=me(),al=k>=0&&hpB(k,r)>0,fo=al?foe(r):null,dr=drag&&drag.mv;
 if(fo){const s=M.p[fo.k].b?bdOf(fo.k,r):r>0?bdOf(fo.k,r-1):C.EMPTY;C.dec(s).forEach((u,i)=>{if(!u)return;const Y=1.55-(i>>2)*1.05;hero(PX(3-i%4,Y),PY(Y),u.h,u.s,{a:.62,fl:1,z:98})});rr(210,160,380,46,23,'#2a2140cc');txt('다음 상대  '+M.p[fo.k].n+(fo.g?'의 그림자':''),400,184,25,'#ffd0d6',0,'center',360)}
 for(let i=0;i<8;i++){const[X,Y]=cellXY(i),h=drag&&drag.mv&&near(drag)===i;x.fillStyle=h?'#ffe14d99':dr?'#ffffff66':'#ffffff2e';x.strokeStyle=h?'#ffb21e':'#ffffffaa';x.lineWidth=4;x.beginPath();x.ellipse(X,Y,62,24,0,0,7);x.fill();x.stroke()}
 for(let i=0;i<8;i++){const u=L.field[i];if(u&&!(dr&&drag.a===L.field&&drag.i===i)){const[X,Y]=cellXY(i);hero(X,Y,u.h,u.s,{z:108})}}
 if(al){syns(L.field,404);const n=cnt(L.field),c=C.cap(r);rr(580,404,110,40,20,n<c?'#ff5d6c':'#2a2140cc');txt('출전 '+n+'/'+c,635,425,22,'#fff')}
 if(!al){rr(130,440,540,110,30,'#2a2140dd');txt(k<0?'구경하는 중이에요':'탈락했어요. 친구를 응원해요!',400,495,38,'#fff',0,'center',500)}}
function panel(dt){const k=me(),al=k>=0&&hpB(k,P.r)>0;if(!al){txt('남은 용사단의 싸움을 구경하고 있어요',400,930,32,'#cfc3ff');return}const dr=drag&&drag.mv;
 for(let i=0;i<5;i++){const[X,Y]=benchXY(i);rr(X-70,782,140,106,20,'#ffffff1c','#ffffff30',3);const u=L.bench[i];if(u&&!(dr&&drag.a===L.bench&&drag.i===i))hero(X,Y+6,u.h,u.s,{z:88,still:1})}if(!L.bench.some(Boolean)&&!dr)txt('대기석: 남는 용사가 쉬는 곳',400,836,25,'#ffffff77');
 if(dr){const on=drag.y>905;rr(10,900,780,210,28,on?'#ffb21e':'#ff5d6cdd','#fff',5);txt('여기에 놓으면 팔아요',400,945,40,'#fff',8);txt('금화 +'+price(drag.a[drag.i]),400,1078,40,'#fff6b0',8);return}
 const e0=(performance.now()-shopT)/220;L.shop.forEach((c,i)=>{const[X,Y,w,h]=SHOP(i);if(!c){rr(X,Y,w,h,20,'#ffffff12');return}const e=bk(e0-i*.35);if(e<=0)return;const q=HH[c.h],F=C.FAM[q.f],mg=canMerge(c.h,1),ok=L.g>=q.t;x.save();x.translate(X+w/2,Y+h/2);x.scale(e,e);x.translate(-w/2,-h/2);if(!ok)x.globalAlpha=.55;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,SquadArt.mix(F.c,'#ffffff',.55));g.addColorStop(1,F.c);rr(0,0,w,h,20,g,mg?'#ffe14d':'#2a2140',mg?8+Math.sin(performance.now()/120)*2:4);x.drawImage(spr(c.h),w/2-58,8,116,116);rr(6,126,w-12,30,10,'#2a2140cc');txt(q.n,w/2,142,21,'#fff',0,'center',w-20);txt(F.e,24,24,22);x.fillStyle='#ffd23f';x.strokeStyle='#2a2140';x.lineWidth=3;x.beginPath();x.arc(w/2-16,173,12,0,7);x.fill();x.stroke();txt(q.t,w/2+12,175,28,'#fff',6);if(mg){rr(w/2-46,-14,92,32,16,'#ff4d6d','#fff',3);txt('합체!',w/2,3,22,'#fff')}x.restore()});
 const sx=shk>0?Math.sin(shk*50)*7:0;shk=Math.max(0,shk-dt*2.5);rr(640+sx,908,150,62,20,'#1c1340','#ffd23f',4);x.fillStyle='#ffd23f';x.strokeStyle='#a86a00';x.lineWidth=4;x.beginPath();x.arc(676+sx,939,19,0,7);x.fill();x.stroke();txt(L.g,738+sx,941,44,'#ffe14d');
 rr(640,980,150,60,20,L.g>0?'#3d8bff':'#5b5b7d','#2a2140',4);txt('🎲 바꾸기 1',715,1011,25,'#fff');
 if(solo&&P.ph==='prep'){rr(640,1050,150,62,20,'#2fbf71','#2a2140',4);txt('⚔️ 싸우자!',715,1082,27,'#fff')}else{rr(640,1050,150,62,20,'#ffffff18');txt(P.ph==='prep'?'준비 시간':'미리 사도 돼요',715,1082,22,'#cfc3ff')}
 if(L.r===0&&P.ph==='prep'&&merges<1&&!tip&&msgT<=0){rr(110,742,580,42,21,'#ffe14d','#2a2140',3);txt(own().length<2?'👇 아래 카드를 눌러 용사를 사요':'같은 용사 셋이면 합체! 용사는 끌어서 옮겨요',400,764,25,'#2a2140')}}
function info(){if(!tip||performance.now()>tip.till)return void(tip=null);const u=tip.u,h=HH[u.h],F=C.FAM[h.f];rr(120,410,560,176,28,'#fffffff5',F.c,7);x.drawImage(spr(u.h),128,428,140,140);txt(h.n+' '+'★'.repeat(u.s),280,446,34,'#2a2140',0,'left',385);txt(F.e+' '+F.n+' 용사 · '+(h.job==='앞'?'앞줄에서 버텨요':'뒷줄에서 쏴요'),280,486,24,F.c,0,'left',385);txt(h.sk+': '+h.sd,280,522,23,'#4a4066',0,'left',385);txt(F.n+' 용사 둘·셋이면 '+F.d[0],280,556,21,'#7a6fa0',0,'left',385)}
/* ---------- 매 순간 ---------- */
let lt=performance.now(),lastS=-1,lastPh='',ended=false;
function phaseNow(){const p=C.phase(M,now());if(over!=null&&(p.r>over||p.ph==='end'))return{ph:'end',r:over+1,t:0,left:0};return p}
function frame(q){requestAnimationFrame(frame);const dt=Math.min(.1,(q-lt)/1000);lt=q;if(V!=='play'||!M)return;P=phaseNow();const{ph,r}=P;
 if(ph==='wait'){x.drawImage(bg(),0,0);x.fillStyle='#2a2140aa';x.fillRect(0,0,W,H);txt('용사단 모여라!',400,300,92,'#ffe14d',20);M.p.forEach((p,k)=>{const X=(k+.5)*W/M.p.length;hero(X,660-Math.abs(Math.sin(q/200+k))*22,AVH[k],1,{z:180,bar:false});txt(k===me()?'나':cutN(p.n,W/M.p.length-14,27),X,700,27,k===me()?'#ffe14d':'#fff',7)});txt('하트 30개로 시작해서 마지막까지 남으면 우승!',400,840,34,'#fff',8);return}
 if(ph==='end'){if(!ended){ended=true;for(let i=0;i<=Math.min(over==null?9:over,9);i++){solve(i);settle(i)}finish()}x.drawImage(bg(),0,0);confetti(dt);return}
 for(let i=L.r+1;i<=r;i++){if(i>0){solve(i-1);settle(i-1);if(over!=null&&i>over)return}newRound(i);tip=null;drag=null}
 if(ph!=='prep'&&ph!=='lock')solve(r);
 const key=ph+r;if(key!==lastPh){lastPh=key;lastS=-1;if(ph==='lock'){if(drag&&drag.a===L.field)drag=null;tip=null;autofill();const k=me();if(k>=0){BD[k][r]=C.enc(L.field);if(!solo&&room&&my){clearTimeout(pubT);my.b=my.b||{};my.b[M.id+'_'+r]=BD[k][r];be.update(room,{['b/'+M.id+'_'+r]:BD[k][r]})}}S.go()}if(ph==='fight')openRep(r);if(ph==='res'){settle(r);if(!rep||rep.r!==r)openRep(r)}if(ph==='prep')rep=null}
 msgT-=dt;shake=Math.max(0,shake-dt*3);x.save();if(shake>0)x.translate(Math.sin(q/14)*9*shake,Math.cos(q/11)*7*shake);x.drawImage(bg(),0,0);
 if(ph==='prep'||ph==='lock'){prep(dt);if(ph==='prep'){const s=Math.ceil(P.left/1000);if(s<=5&&s!==lastS){lastS=s;S.cnt()}}else{const e=bk(P.t/300);x.save();x.translate(400,450);x.scale(e,e);txt('싸움 시작!',0,0,104,'#ffe14d',22);x.restore()}}else drawRep(dt);x.restore();
 strip(r);panel(dt);drawFx(dt);if(tip)info();if(msgT>0){x.globalAlpha=cl(msgT*2);rr(140,736,520,48,24,'#2a2140ee');txt(msg,400,761,27,'#fff',0,'center',500);x.globalAlpha=1}
 if(drag&&drag.mv){const u=drag.a[drag.i];if(u)hero(drag.x,drag.y+40,u.h,u.s,{z:136})}confetti(dt);
 if(solo&&ph==='fight'&&rep&&(!rep.q||rep.done&&q-rep.dt>1500))M.at-=P.left;
 if(solo&&hpB(me(),r+1)<=0&&ph==='res'&&P.t>1800)over=r}
/* ---------- 누르기 ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
function near(p){for(let i=0;i<8;i++){const[X,Y]=cellXY(i);if(Math.abs(p.x-X)<82&&p.y>Y-78&&p.y<Y+30)return i}return-1}
const nearB=p=>p.y>778&&p.y<898?cl(Math.floor((p.x-10)/156),0,4):-1;
const inR=(p,X,Y,w,h)=>p.x>=X&&p.x<=X+w&&p.y>=Y&&p.y<=Y+h;
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();if(V!=='play'||!M||drag)return;const p=pos(e),ph=P.ph;if(tip){tip=null}if(me()<0||hpB(me(),P.r)<=0||!/prep|lock|fight|res/.test(ph))return;
 for(let i=0;i<4;i++)if(inR(p,...SHOP(i)))return buy(i);
 if(inR(p,640,980,150,60)){if(L.g<1){S.no();shk=1;say('금화가 모자라요')}else{L.g--;roll();S.roll()}return}
 if(solo&&ph==='prep'&&inR(p,640,1050,150,62)){if(!cnt(L.field)){say('용사를 먼저 사 주세요');S.no();return}M.at-=P.left;return}
 const b=nearB(p);if(b>=0&&L.bench[b])drag={a:L.bench,i:b,...p,x0:p.x,y0:p.y,id:e.pointerId};else if(ph==='prep'){let c=near(p);if(c<0||!L.field[c])for(let i=0;i<8;i++){const[X,Y]=cellXY(i);if(L.field[i]&&Math.abs(p.x-X)<60&&p.y>Y-120&&p.y<Y+20)c=i}if(c>=0&&L.field[c])drag={a:L.field,i:c,...p,x0:p.x,y0:p.y,id:e.pointerId}}
 if(drag)try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const p=pos(e);drag.x=p.x;drag.y=p.y;if(Math.hypot(p.x-drag.x0,p.y-drag.y0)>14)drag.mv=1});
const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;const u=d.a[d.i];if(!u||e.type==='pointercancel')return;if(!d.mv){tip={u,till:performance.now()+3500};return}
 if(d.y>905){sell(d.a,d.i);return}const b=nearB(d);let to=null,j=-1;if(b>=0){to=L.bench;j=b}else if(P.ph==='prep'){const c=near(d);if(c>=0){to=L.field;j=c}}if(!to)return;
 if(to===L.field&&d.a===L.bench&&!L.field[j]&&cnt(L.field)>=capN()){S.no();say('이번에는 '+capN()+'명까지 나갈 수 있어요. 용사 위에 놓으면 바꿔요');return}
 d.a[d.i]=to[j];to[j]=u;S.drop();publish()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(V!=='play'||!M||$('ttkInv')||me()<0||hpB(me(),P.r)<=0||e.repeat||e.ctrlKey||e.metaKey)return;if(/^[1-4]$/.test(e.key)){au();buy(+e.key-1)}else if(e.key==='r'||e.key==='R'||e.key==='ㄱ'){if(L.g>0){L.g--;roll();S.roll()}}else if((e.key===' '||e.key==='Enter')&&solo&&P.ph==='prep'&&cnt(L.field)){e.preventDefault();M.at-=P.left}});
/* ---------- 화면 (첫 화면 · 방 · 결과) ---------- */
let V='menu';const ov=$('ov');
function view(v){V=v;ov.classList.toggle('on',v!=='play');document.body.classList.toggle('ptPlay',v==='play');$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function note(s){const e=$('nst');if(e)e.textContent=s||''}
function av(h){const c=document.createElement('canvas');c.width=c.height=96;c.getContext('2d').drawImage(spr(h),0,0,96,96);return c.toDataURL()}
const AV=[];let big='';
function drawMenu(){if(!big){const c=document.createElement('canvas');c.width=760;c.height=230;const g=c.getContext('2d');[[8,40],[5,150],[10,470],[11,570]].forEach(([h,X])=>g.drawImage(spr(h),X,20,170,170));[[3,230],[9,350]].forEach(([h,X])=>g.drawImage(spr(h),X,18,205,205));big=c.toDataURL()}
 const LV=['쉬움','보통','어려움'];ov.innerHTML=`<div class="card"><img class="hero" src="${big}" alt="동물 용사들"><h2>합체 용사단</h2><p>같은 용사 셋을 합쳐 더 강하게!<br>싸움은 용사들이 알아서 해요.</p>
<p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b" id="mQuick" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">⚔️ 아무나 바로 붙기</button><button class="b" id="mSolo" type="button" style="background:#2f9e60;box-shadow:0 5px 0 #1c6b3f">🤖 혼자 하기</button>
<div class="lv" role="group" aria-label="로봇 실력">${LV.map((n,i)=>`<button type="button" data-lv="${i}" class="${i===lv?'on':''}">${n}</button>`).join('')}</div><p class="st" id="nst"></p>
<div class="tipbox">① 아래 카드를 눌러 용사를 사요.<br>② 똑같은 용사가 셋이 되면 저절로 합체!<br>③ 튼튼한 용사는 앞줄, 쏘는 용사는 뒷줄에 놓아요.</div></div>`;
 $('mFriend').onclick=()=>make(false);$('mQuick').onclick=quick;$('mSolo').onclick=()=>{au();solo=true;room=null;M=null;start()};ov.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{lv=+b.dataset.lv;store.set('lv',lv);ov.querySelectorAll('[data-lv]').forEach(c=>c.classList.toggle('on',c===b))});bindNick()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room&&my){my.n=n;be.update(room,{n})}}):note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();note('연결하는 중…');try{await net();await f()}catch(e){room=null;note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑 연습은 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(isPub){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),o=await be.read(c);if(!Object.values(o).some(fresh)){await enter(c,isPub);return}}throw 0})}
function quick(){return guard(async()=>{const L=await be.lobby(),a=[];for(const u in L){const v=L[u],q=v&&v.sqy;if(u!==uid()&&q&&now()-q.ts<13000&&q.n<MAX&&!(TTK.isBlocked&&TTK.isBlocked(u)))a.push(q)}a.sort((p,q)=>q.n-p.n);for(const q of a){try{await enter(String(q.code),true);return}catch(e){}}const c=code5();await enter(c,true)})}
let sig='';
function drawRoom(force){if(!AV.length)for(let i=0;i<4;i++)AV.push(av(AVH[i]));const f=folks(),host=isHost(),n=f.length,others=f.filter(p=>p.u!==uid());let m2=null;for(const p of f)if(p.v.m&&okM(p.v.m)&&!fin[p.v.m.id]&&now()<p.v.m.at+C.total(p.v.m))m2=p.v.m;
 const wait=m2?!m2.p.some(p=>p.u===uid()):others.some(p=>typeof p.v.pe==='number'&&p.v.pe>now()+500);const people=(window.TTK&&TTK.people?TTK.people():[]).filter(p=>!f.some(q=>q.u===p.u)),fr=(window.TTK&&TTK.friends?TTK.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map(p=>[p.u,p.n]),host,wait,people.map(p=>p.u+p.n),fr,fill,pub,Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const top=ov.querySelector('.card')?ov.querySelector('.card').scrollTop:0;
 const slot=k=>{const p=f[k];if(!p)return`<li class="em"><i>+</i><span>${fill?'🤖 로봇':'빈자리'}</span></li>`;const nf=p.u!==uid()&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li><img src="${AV[k]}" alt=""><span>${k===0?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐ 친구 신청'}</button>`:p.u!==uid()?'<em>⭐ 친구</em>':''}</li>`};
 const on=new Set(people.map(p=>p.u)),row=(p,isF)=>`<li><span>${on.has(p.u)?'🟢':'⚪'} ${isF?'⭐ ':''}${esc(p.n)}</span>${on.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 const inv=fr.sort((a,b)=>on.has(b.u)-on.has(a.u)).map(p=>row(p,1)).concat(people.filter(p=>!fr.some(q=>q.u===p.u)).slice(0,12).map(p=>row(p,0))).join('');
 ov.innerHTML=`<div class="card room"><h2>${pub?'⚔️ 바로 붙기 방':'👫 친구 방'} <small>${n}/${MAX}명</small></h2><ul class="slots">${[0,1,2,3].map(slot).join('')}</ul>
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
const invite=u=>be.lob({sqinv:{to:u,code:room,ts:now()}});
async function kakao(){const url='https://ttokttokgame.com/squad.html?room='+room,t='합체 용사단 한판 하자! ⚔️ 누르면 바로 내 방으로 들어와요';try{if(navigator.share){await navigator.share({title:'합체 용사단',text:t,url});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+url);note('주소를 복사했어요. 카톡에 붙여넣어 보내 주세요.')}catch(e){note('주소창의 주소를 복사해서 보내 주세요.')}}
const TP=['거북의 등껍질은 갈비뼈와 등뼈가 이어져 만들어진 진짜 뼈예요. 그래서 껍질 밖으로 나올 수 없어요.','문어는 심장이 세 개이고 피가 푸른색이에요.','다람쥐가 땅에 묻고 잊어버린 도토리는 자라서 참나무가 되기도 해요.','펭귄은 몸을 다닥다닥 붙이고 번갈아 안쪽으로 들어가며 추위를 이겨요.','호랑이의 줄무늬는 사람 지문처럼 한 마리 한 마리 모두 달라요.','판다는 하루에 열 시간 넘게 대나무를 먹어요.','꽃게는 맨 뒤쪽 다리가 노처럼 납작해서 헤엄을 잘 쳐요.'];
let wins=store.get('wins',0);
function ranks(){const e=M.p.map((_,k)=>{const o=out[k];return{k,o:o==null?99:o,h:hpB(k,(o==null?over==null?C.ROUNDS-1:over:o)+1)}});e.sort((a,b)=>b.o-a.o||b.h-a.h||a.k-b.k);const pl=[];e.forEach((q,i)=>{pl[q.k]=i&&e[i-1].o===q.o&&e[i-1].h===q.h?pl[e[i-1].k]:i+1});return{pl,od:e.map(q=>q.k)}}
function finish(){const{pl,od}=ranks(),k=me(),r=k<0?0:pl[k],id=M.id;fin[id]=1;setBusy(false);if(r===1){wins++;store.set('wins',wins);party();S.win()}else S.good&&S.good();if(!solo&&room&&my){my.m=null;my.pe=0;be.update(room,{m:null,pe:0})}
 const team=L.field.filter(Boolean).sort((a,b)=>b.s-a.s);setTimeout(()=>{if(!M||M.id!==id)return;V='end';document.body.classList.remove('ptPlay');$('emoBar').hidden=solo;ov.classList.add('on');if(!AV.length)for(let i=0;i<4;i++)AV.push(av(AVH[i]));
 ov.innerHTML=`<div class="card"><h2>${k<0?'한 판 끝!':r===1?'🏆 우승!':r+'등!'}</h2><div class="team">${team.map(u=>`<span><img src="${av(u.h)}" alt="${HH[u.h].n}"><i>${'★'.repeat(u.s)}</i></span>`).join('')}</div><ul class="fin">${od.map(q=>{const p=M.p[q],nf=!p.b&&q!==k&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li class="${q===k?'me':''}"><b>${['🥇','🥈','🥉'][pl[q]-1]||pl[q]}</b><img src="${AV[q]}" alt=""><span>${esc(p.n)}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}">⭐ 친구</button>`:''}<i>${out[q]==null?'끝까지 버팀':(out[q]+1)+'라운드'}</i></li>`}).join('')}</ul>
 ${solo?'<button class="b" id="again" type="button">↻ 한 판 더</button><button class="b" id="toF" type="button" style="background:#ff5d6c;box-shadow:0 5px 0 #b02f3d">👫 친구랑 하기</button>':'<button class="b" id="again" type="button">🎮 한 판 더 (방으로)</button><button class="b kk" id="kk" type="button">💬 친구 더 부르기</button>'}<button class="b gray" id="out" type="button">나가기</button><p class="st" id="nst"></p>
 <div class="tipbox">🏆 지금까지 우승 ${wins}번 · 합체 ${merges}번<br>💡 ${TP[(wins+merges)%TP.length]}</div><div class="endad"><p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="endAd"></div></div></div>`;
 bindF(ov);$('again').onclick=()=>{au();M=null;P=W0;if(solo)start();else view('room')};if($('toF'))$('toF').onclick=()=>{solo=false;M=null;view('menu');make(false)};if($('kk'))$('kk').onclick=kakao;$('out').onclick=()=>{if(solo){solo=false;M=null;view('menu')}else leave()};
 const a=$('endAd');if(a)a.innerHTML='<iframe title="쿠팡 추천 상품" src="cp-banner.html?w=300&h=150" width="300" height="150" frameborder="0" scrolling="no" style="border:0;max-width:100%"></iframe>'},1200)}
/* ---------- 정해진 말 ---------- */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');
$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]=q;be.update(room,{q});S.drop()};
$('snd').onclick=()=>{au();mute=!mute;store.set('mute',mute);$('snd').textContent=mute?'🔇':'🔊'};$('snd').textContent=mute?'🔇':'🔊';
$('fsBtn').onclick=()=>{const b=$('boardBox'),on=!b.classList.contains('fs');b.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';try{on?b.requestFullscreen&&b.requestFullscreen().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room&&be&&my){my.ts=now();be.update(room,{ts:my.ts})}});
window.__squad={C,get M(){return M},get P(){return P},get V(){return V},get L(){return L},get over(){return over},get HA(){return HA},get out(){return out},BD:()=>BD,hpB:(k,r)=>hpB(k,r),ranks,folks,start,buy,roll,merge,get room(){return room}};
view('menu');requestAnimationFrame(frame);
window.__squadInvite=(u,n)=>{if(!room||V!=='room')return false;invite(u);ask1('i'+u,15000);note((n||'친구')+'님을 불렀어요.');return true};
const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');
if(rq.length===5)guard(()=>enter(rq,false));else if(iu)make(false).then(()=>{if(room){invite(iu);ask1('i'+iu,20000);note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}});
})();

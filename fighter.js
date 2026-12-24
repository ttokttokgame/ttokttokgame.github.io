/* 무술왕 대격돌 — 관절로 움직이는 2D 격투 게임. 인물·기술 이름·그림은 모두 이 게임을 위해 새로 만든 것 */
{
const $=i=>document.getElementById(i),cv=$('cv'),C=cv.getContext('2d'),wrap=$('wrap'),R=Math.random,PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lp=(a,b,t)=>a+(b-a)*t,pick=a=>a[Math.floor(R()*a.length)];
const store={get(k,d){try{const v=localStorage.getItem('fighter-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('fighter-'+k,JSON.stringify(v))}catch(e){}}};

/* ---------- 자세: t 몸통 기울기, h 머리, a 앞팔, b 뒷팔, l 앞다리, k 뒷다리 [윗마디, 아랫마디] (도, 앞쪽이 +) ---------- */
const Q=(t,a,b,l,k,h=0,r=0)=>[t,h,a[0],a[1],b[0],b[1],l[0],l[1],k[0],k[1],r];
const P={
idle:Q(10,[48,88],[24,108],[30,30],[-20,24]),idleBox:Q(12,[62,112],[48,122],[24,26],[-22,28]),idleLow:Q(26,[60,40],[34,60],[48,58],[-24,40]),idleSway:Q(20,[70,60],[-50,30],[42,40],[-36,20]),
crouch:Q(24,[62,96],[40,110],[84,104],[34,112]),jump:Q(8,[70,60],[-20,60],[70,98],[24,86]),
block:Q(-6,[82,112],[70,122],[26,34],[-24,28],-8),cblock:Q(12,[88,112],[74,122],[84,104],[34,112]),
hit:Q(-24,[10,30],[-20,34],[22,16],[-24,40],-24),hit2:Q(34,[30,40],[6,30],[34,50],[-14,40],30),air:Q(-30,[-40,20],[-60,20],[40,30],[10,50],-20,-60),
lie:Q(0,[-20,10],[-50,16],[6,8],[-8,14],0,-90),rise:Q(40,[30,30],[70,10],[92,110],[10,100]),
j0:Q(4,[40,120],[24,112],[30,32],[-22,26]),j1:Q(16,[92,0],[30,118],[36,30],[-28,12]),
c0:Q(0,[60,100],[-30,100],[30,34],[-22,28]),c1:Q(24,[24,100],[94,0],[44,46],[-38,6]),
u0:Q(30,[30,60],[-10,60],[50,70],[-10,60]),u1:Q(-8,[168,10],[20,100],[30,20],[-18,16],-6),
k0:Q(-6,[50,80],[10,100],[84,110],[-10,16]),k1:Q(-26,[30,60],[-34,50],[98,2],[-12,8],8),
hk0:Q(4,[40,80],[0,90],[70,120],[-12,20]),hk1:Q(-46,[20,50],[-50,40],[128,0],[-14,4],20),
b0:Q(24,[30,80],[20,90],[30,30],[60,120]),b1:Q(58,[0,60],[-30,50],[-8,6],[-98,-2],-30),
cj:Q(26,[94,0],[40,110],[84,104],[34,112]),sw0:Q(34,[50,60],[0,50],[70,120],[40,118]),sw1:Q(-14,[-30,20],[-60,10],[84,0],[52,132]),
aj:Q(20,[100,0],[20,90],[70,100],[20,90]),ak:Q(-14,[20,60],[-40,40],[78,0],[10,112],10),
th0:Q(22,[86,20],[80,24],[40,40],[-30,20]),th1:Q(-30,[150,10],[140,14],[30,20],[-24,20]),
kn:Q(-10,[50,60],[-20,70],[112,128],[-30,4]),elb:Q(22,[88,130],[10,90],[46,44],[-36,8]),
ball0:Q(-4,[-20,96],[-34,90],[40,44],[-30,30]),ball1:Q(28,[88,4],[84,10],[56,54],[-44,6]),
han0:Q(40,[110,0],[80,0],[30,40],[-10,30],30),han1:Q(20,[20,40],[-20,30],[80,0],[-40,0],20,-150),
win:Q(-4,[172,8],[-24,60],[14,6],[-14,6],-6),win2:Q(0,[60,130],[50,136],[12,4],[-12,4]),bow:Q(44,[14,6],[10,6],[6,4],[-4,4],24)};

/* ---------- 선수 ---------- */
const F={
han:{n:'한결',a:'태권도',c:'한국',top:'#f7f8fb',bot:'#f7f8fb',trim:'#1d4fb8',belt:'#191919',skin:'#f0c39a',hair:'#20191a',hs:'short',idle:'idle',hp:102,sp:1.03,pw:1.08,sz:1,st:0,sn:'회오리차기',un:'천둥 삼단차기',d:'빠르고 긴 발차기. 누구나 쓰기 좋아요.',sk:'spin',v:1},
tan:{n:'탄야',a:'무에타이',c:'태국',top:null,bot:'#d32f2f',short:1,trim:'#ffd24a',belt:'#ffd24a',skin:'#c98d5c',hair:'#17110f',hs:'band',band:'#ffd24a',wrap:'#f3e6cf',idle:'idleBox',hp:104,sp:.98,pw:1.08,sz:1.02,st:5,sn:'호랑이 무릎',un:'여덟 무기 난타',d:'묵직한 무릎과 팔꿈치. 가까이 붙으면 무서워요.',sk:'knee',v:.86},
lua:{n:'루아',a:'카포에이라',c:'브라질',top:'#ffd83d',bot:'#fdfdfd',crop:1,trim:'#1ea55b',belt:'#1ea55b',skin:'#9a6238',hair:'#2a1712',hs:'curl',fem:1,idle:'idleSway',hp:98,sp:1.14,pw:1.03,sz:.97,st:1,sn:'바람개비차기',un:'삼바 회전풍',d:'춤추듯 도는 낮은 발차기. 제일 날렵해요.',sk:'wheel',v:1.2},
mei:{n:'설란',a:'쿵푸',c:'중국',top:'#127a7a',bot:'#1c2f3a',trim:'#f4d27a',belt:'#f4d27a',skin:'#f4cfae',hair:'#1a1518',hs:'buns',fem:1,idle:'idle',hp:98,sp:1.08,pw:1.04,sz:.96,st:2,sn:'기공탄',un:'만월 기공포',d:'멀리서 기공탄을 쏘고 다가오면 받아쳐요.',sk:'ball',v:1.28},
jak:{n:'잭슨',a:'권투',c:'미국',top:null,bot:'#24408e',short:1,trim:'#ffffff',belt:'#ffffff',skin:'#7a4a2e',hair:'#120e0d',hs:'flat',glove:'#e02b2b',shoe:'#f4f4f4',idle:'idleBox',hp:101,sp:1.05,pw:1.03,sz:1.03,st:3,sn:'로켓 어퍼컷',un:'백만 볼트 연타',d:'번개 같은 주먹. 뛰어드는 상대를 어퍼컷으로 잡아요.',sk:'upper',v:.92},
san:{n:'태산',a:'씨름',c:'한국',top:null,bot:'#2f62c9',short:1,sat:1,trim:'#d63a3a',belt:'#d63a3a',skin:'#eeb98d',hair:'#1c1614',hs:'top',big:1,idle:'idleLow',hp:110,sp:.84,pw:.95,sz:1.12,st:4,sn:'들배지기',un:'백두산 뒤집기',d:'느리지만 단단해요. 막아도 소용없는 잡기 기술!',sk:'grab',v:.7},
mu:{n:'무영',a:'그림자 권법',c:'???',top:'#2b2140',bot:'#1a142a',trim:'#c43bff',belt:'#c43bff',skin:'#d9c3d6',hair:'#eee6f7',hs:'long',mask:'#1a142a',glow:'#b03bff',idle:'idleSway',hp:112,sp:1.1,pw:1.08,sz:1.03,st:6,sn:'그림자 이동',un:'달을 삼킨 밤',d:'무술왕 대회의 마지막 상대. 순식간에 뒤로 돌아가요.',sk:'tele',v:.8}};
const IDS=['han','tan','lua','mei','jak','san','mu'];
const FACT={han:'<b>태권도</b>는 2000년 시드니 올림픽부터 정식 종목이 됐어요. 발차기가 센 건 엉덩이 → 허벅지 → 종아리 차례로 속도를 더해 발끝이 가장 빨라지기 때문이에요.',tan:'<b>무에타이</b>는 두 주먹, 두 팔꿈치, 두 무릎, 두 발을 써서 "여덟 개의 무기"라고 불러요. 경기 전에 스승에게 감사하는 춤을 춰요.',lua:'<b>카포에이라</b>는 브라질에서 아프리카계 사람들이 이어 온 무술이에요. 둥글게 둘러서서 노래와 악기에 맞춰 춤추듯 겨뤄요.',mei:'<b>쿵푸</b>는 본래 "오랜 시간 노력해서 얻은 솜씨"라는 뜻이에요. 요리나 글씨를 아주 잘해도 쿵푸가 있다고 말해요.',jak:'<b>권투</b>는 고대 그리스 올림픽에서도 겨뤘어요. 선수들은 주먹보다 발을 먼저 배워요. 잘 움직여야 맞지 않으니까요.',san:'<b>씨름</b>은 2018년 남북이 함께 유네스코 인류무형문화유산에 올렸어요. 상대 무게중심을 들어 올리거나 옆으로 빼면 큰 사람도 넘어가요.',mu:'진짜 고수는 상대를 다치게 하지 않아요. 무술 시합이 <b>인사로 시작해 인사로 끝나는</b> 건 서로를 존중한다는 약속이에요.'};

/* ---------- 기술표: s 준비, a 공격, r 마무리(초), d 피해, x 닿는 거리, h 높이(H 위 M 가운데 L 아래) ---------- */
const M={
p1:{s:.06,a:.06,r:.11,d:4,x:76,h:'H',p:['j0','j1'],stun:.26,push:120,lim:'a'},
p2:{s:.07,a:.06,r:.14,d:4.5,x:82,h:'H',p:['c0','c1'],stun:.29,push:130,lim:'b'},
p3:{s:.1,a:.08,r:.24,d:7,x:72,h:'M',p:['u0','u1'],stun:.4,push:190,lim:'a',heavy:1},
k:{s:.13,a:.08,r:.21,d:8.5,x:100,h:'M',p:['k0','k1'],stun:.38,push:260,lim:'l',heavy:1},
kf:{s:.17,a:.09,r:.26,d:10.5,x:98,h:'H',p:['hk0','hk1'],stun:.44,push:330,lim:'l',heavy:1,adv:220},
cp:{s:.06,a:.06,r:.12,d:3.5,x:74,h:'M',p:['crouch','cj'],stun:.25,push:110,lim:'a',low:1},
ck:{s:.12,a:.08,r:.27,d:7.5,x:98,h:'L',p:['sw0','sw1'],stun:.3,push:130,lim:'l',low:1,kd:1,heavy:1},
jp:{s:.05,a:.4,r:.05,d:6,x:70,h:'A',p:['jump','aj'],stun:.34,push:150,lim:'a',air:1},
jk:{s:.07,a:.4,r:.05,d:8,x:84,h:'A',p:['jump','ak'],stun:.4,push:200,lim:'l',air:1,heavy:1},
th:{s:.07,a:.05,r:.3,d:12,x:72,h:'T',p:['th0','th0'],throw:1}};
const SK={
spin:{s:.12,a:.44,r:.2,d:4.6,n:3,x:92,h:'M',stun:.4,push:120,adv:300,lim:'l',kd:1,rot:1,p:['hk0','k1'],heavy:1},
knee:{s:.12,a:.26,r:.2,d:13,n:1,x:70,h:'M',stun:.5,push:380,adv:560,lim:'l',kd:1,p:['k0','kn'],heavy:1},
wheel:{s:.1,a:.5,r:.18,d:4.4,n:3,x:96,h:'L',stun:.4,push:80,adv:230,lim:'l',kd:1,rot:1,low:1,p:['sw0','sw1'],heavy:1},
ball:{s:.2,a:.06,r:.28,d:9,ball:1,p:['ball0','ball1']},
upper:{s:.06,a:.34,r:.26,d:13,n:1,x:66,h:'M',stun:.5,push:200,adv:150,rise:560,inv:.16,lim:'a',kd:1,launch:1,p:['u0','u1'],heavy:1},
grab:{s:.16,a:.12,r:.34,d:15,x:80,h:'T',throw:2,adv:250,p:['idleLow','th0']},
tele:{s:.2,a:.1,r:.2,d:10,x:96,h:'M',n:1,stun:.45,push:320,tele:1,lim:'l',kd:1,p:['ball0','k1'],heavy:1}};
const ST={spin:['k1','b1','hk1','k1','b1','hk1'],knee:['c1','elb','j1','kn','elb','kn'],wheel:['sw1','b1','k1','sw1','b1','hk1'],upper:['j1','c1','j1','c1','j1','u1'],tele:['j1','k1','c1','b1','kn','hk1']};

/* ---------- 상태 ---------- */
const WALL=560,GR=2300;let A,B,G=null,shots=[],fx=[],txt=[],aft=[],cam={x:0,k:1,z:1},shake=0,stop=0,slow=0,flash=0,sup=null,mode='cup',sel='han',sel2='tan',phase='home',paused=false,T=0,mute=store.get('mute',false),beaten=store.get('win',0),best=store.get('best',0);
function mk(id,x,face,cpu,lv){const c=F[id];return{id,c,x,y:0,vx:0,vy:0,f:face,hp:c.hp,shp:c.hp,mt:0,st:'idle',t:0,mv:null,mk:'',ps:P[c.idle].slice(),fr:P[c.idle],rate:16,cpu,lv,w:0,inp:{x:0,y:0},buf:[],hits:0,combo:0,comboT:0,cd:0,hist:[],tap:[0,0],dash:0,trail:[],inv:0,hurt:0,blinkT:R()*3,ai:{t:0,act:'',b:0},chain:0,alt:0,dmgIn:0,wt:R()*6,rotY:0,ghost:0}}
const opp=f=>f===A?B:A;
function newMatch(a,b,cpuA,cpuB,lv,stage){A=mk(a,-130,1,cpuA,lv);B=mk(b,130,-1,cpuB,lv);if(a===b)B.alt=1;G={round:1,time:60,ph:'intro',t:0,stage,lv,score:G&&mode==='cup'?G.score:0,no:G?G.no:0,perfect:0,maxc:G?G.maxc||0:0};shots=[];fx=[];txt=[];cam.x=0;cam.z=1.35;phase='fight';paused=false;wrap.classList.remove('idle');say(`${A.c.n} 대 ${B.c.n}`,1.1,.9);setTimeout(size,0)}
function reset(){for(const[f,x,d]of[[A,-130,1],[B,130,-1]]){const w=f.w,m=f.mt,n=mk(f.id,x,d,f.cpu,f.lv);n.alt=f.alt;Object.assign(f,n,{w,mt:m})}G.time=60;G.ph='intro';G.t=0;shots=[];cam.x=0}
let big=null;function say(t,d=1,s=1){big={t,d,m:d,s}}

/* ---------- 입력 ---------- */
const keys={},K1={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyJ:'L',KeyK:'H',KeyL:'S',KeyI:'U',KeyU:'U'},K2A={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',KeyF:'L',KeyG:'H',KeyH:'S',KeyR:'U'},K2B={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',Comma:'L',Period:'H',Slash:'S',KeyL:'U',Numpad1:'L',Numpad2:'H',Numpad3:'S',Numpad0:'U'};
const held=[{},{}];
function key(e,d){if(phase!=='fight'||e.target.closest&&e.target.closest('input'))return;if(e.code==='Escape'||e.code==='KeyP'){if(d&&!e.repeat)setPause(!paused);return}const maps=mode==='two'?[K2A,K2B]:[K1];maps.forEach((m,i)=>{const a=m[e.code];if(!a)return;e.preventDefault();if('lrud'.includes(a))held[i][a]=d;else if(d&&!e.repeat)press(i?B:A,a)})}
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));addEventListener('blur',()=>{held[0]={};held[1]={}});
const stick={x:0,y:0,id:null};
function press(f,b){if(!f||f.cpu||paused)return;f.buf.push({b,t:.2});if(f.buf.length>3)f.buf.shift()}
{const s=$('stick'),kn=$('knob'),mv=e=>{const r=s.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}stick.x=Math.abs(x)>.32?Math.sign(x):0;stick.y=y<-.5?-1:y>.45?1:0;kn.style.transform=`translate(${x*46}px,${y*46}px)`};
s.addEventListener('pointerdown',e=>{e.preventDefault();stick.id=e.pointerId;try{s.setPointerCapture(e.pointerId)}catch(_){}mv(e)});s.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)mv(e)});const up=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.y=0;kn.style.transform=''};s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);
for(const[id,b]of[['bL','L'],['bH','H'],['bS','S'],['bU','U']]){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();audio();el.classList.add('dn');press(A,b)});for(const n of['pointerup','pointercancel','pointerleave'])el.addEventListener(n,()=>el.classList.remove('dn'))}
$('pad').addEventListener('contextmenu',e=>e.preventDefault());$('pad').addEventListener('touchstart',e=>e.preventDefault(),{passive:false})}
if(matchMedia('(pointer:coarse)').matches||'ontouchstart'in window)wrap.classList.add('touch');
function readInput(f,i,dt){const h=held[i];let x=(h.r?1:0)-(h.l?1:0),y=(h.d?1:0)-(h.u?1:0);if(i===0&&stick.id!=null){x=stick.x;y=stick.y}setDir(f,x,y)}
function setDir(f,x,y){const p=f.inp;if(x&&x!==p.x){const i=x>0?1:0;if(T-f.tap[i]<.24&&f.st!=='atk')f.dash=x;f.tap[i]=T}f.inp={x,y};const d=y>0?(x*f.f>0?'3':'2'):(x*f.f>0?'6':'5');const l=f.hist[f.hist.length-1];if(!l||l.d!==d)f.hist.push({d,t:T});if(f.hist.length>8)f.hist.shift()}
const quarter=f=>{const h=f.hist.filter(q=>T-q.t<.45).map(q=>q.d).join('');return/2.*6|3.*6/.test(h)};

/* ---------- 컴퓨터 상대: 처음은 아주 쉽고 점점 영리해짐 ---------- */
function think(f,dt){const o=opp(f),a=f.ai,lv=f.lv,d=Math.abs(o.x-f.x),dir=Math.sign(o.x-f.x)||f.f;a.t-=dt;
 if(a.b>0){a.b-=dt;setDir(f,-dir,a.low?1:0);return}
 const thr=o.st==='atk'&&d<o.mv.x+40||shots.some(s=>s.o!==f&&Math.abs(s.x-f.x)<150);
 if(thr&&!a.saw){a.saw=1;if(R()<.1+lv*.095){a.b=.32;a.low=o.mv&&(o.mv.h==='L')&&R()<.35+lv*.08;return}if(shots.length&&R()<.2+lv*.07){setDir(f,dir,-1);return}}if(!thr)a.saw=0;
 if(f.st==='atk'&&f.touch&&!a.ch){a.ch=1;if(R()<.12+lv*.11){const n={p1:'L',p2:R()<.5?'L':'H',p3:'S',k:'S',kf:'S',cp:'H'}[f.mk]||(f.mt>=100?'U':'');if(n)f.buf.push({b:n,t:.25})}}if(f.st!=='atk')a.ch=0;
 if(a.t>0){setDir(f,a.x||0,a.y||0);return}
 a.t=lp(.62,.15,lv/7)*(.6+R()*.8);a.x=0;a.y=0;const r=R(),near=d<92*f.c.sz;
 if(o.st==='lie'||o.st==='rise'){a.x=d<110?-dir:0;return}
 if(f.mt>=100&&d<130&&r<.1+lv*.07){f.buf.push({b:'U',t:.2});return}
 if(near){if(r<.34)f.buf.push({b:'L',t:.2});else if(r<.52)f.buf.push({b:'H',t:.2});else if(r<.56+lv*.012){a.y=1;setDir(f,0,1);f.buf.push({b:'H',t:.2})}else if(r<.6+lv*.02){setDir(f,dir,0);a.x=dir;f.buf.push({b:'L',t:.2})}else if(r<.72+lv*.02)f.buf.push({b:'S',t:.2});else if(r<.9)a.x=-dir;else{a.x=-dir;a.y=-1}}
 else if(d<230){if(r<.5)a.x=dir;else if(r<.62)f.buf.push({b:'S',t:.2});else if(r<.72){a.x=dir;a.y=-1;a.air=1}else if(r<.8&&lv>2)f.dash=dir;else if(r<.9)a.x=-dir}
 else{if(f.c.sk==='ball'&&r<.4)f.buf.push({b:'S',t:.2});else if(r<.86)a.x=dir;else{a.x=dir;a.y=-1}}}

/* ---------- 움직임과 공격 ---------- */
const free=f=>f.st==='idle'||f.st==='walk'||f.st==='crouch'||f.st==='block';
function to(f,st,p,rate=16){f.st=st;f.t=0;if(p)f.fr=P[p];f.rate=rate}
function atk(f,k,mv){f.st='atk';f.t=0;f.mk=k;f.mv=mv;f.touch=0;f.hits=0;f.hn=0;f.trail=[];f.fr=P[mv.p[0]];f.rate=30;f.rotY=0;if(f.cpu||!free(f))f.f=Math.sign(opp(f).x-f.x)||f.f;f.did=0;snd('wh',mv.heavy)}
function tryAtk(f){const q=f.buf[0];if(!q)return;const o=opp(f),d=Math.abs(o.x-f.x),fw=f.inp.x*f.f>0,dn=f.inp.y>0,can=free(f),ch=f.st==='atk'&&f.touch&&!f.mv.air&&!f.mv.throw;let k=null;
 if(q.b==='U'){if(f.mt>=100&&(can||ch&&f.mk!=='U')){f.buf.length=0;return superGo(f)}if(f.mt<100){f.buf.shift();return}}
 if(f.y>0){if(f.st==='jump'&&!f.airAtk){f.airAtk=1;f.buf.shift();const m=q.b==='L'?'jp':'jk';atk(f,m,M[m]);f.st='atk'}return}
 if(q.b==='S'){if(can||ch&&!'SU'.includes(f.mk)){f.buf.shift();const up=quarter(f);skill(f,up)}return}
 if(q.b==='L'&&can&&quarter(f)){f.buf.shift();skill(f,true);return}
 if(can){if(q.b==='L')k=dn?'cp':fw&&d<74*(f.c.sz+o.c.sz)/2&&o.y<=0&&(o.st!=='hit'&&o.st!=='lie'&&o.st!=='air'&&o.st!=='rise')?'th':'p1';else k=dn?'ck':fw?'kf':'k'}
 else if(ch){if(q.b==='L')k={p1:'p2',p2:'p3',cp:f.hn<1?'cp':null}[f.mk];else if(['p1','p2','p3','cp'].includes(f.mk))k=dn?'ck':fw?'kf':'k'}
 if(k){f.buf.shift();if(f.c.sk==='upper'&&k==='k')atk(f,k,{...M.k,p:['c0','c1'],x:90,lim:'b',s:.11});else if(f.c.sk==='knee'&&k==='p3')atk(f,k,{...M.p3,p:['c0','elb']});else if(f.c.sk==='spin'&&k==='kf')atk(f,k,{...M.kf,p:['b0','b1'],lim:'k',x:104,turn:1});else atk(f,k,M[k])}}
function skill(f,up){const m={...SK[f.c.sk]};if(up){m.d*=1.25;m.adv=(m.adv||0)*1.15;m.up=1}atk(f,'S',m);txt.push({x:f.x,y:170*f.c.sz,s:f.c.sn+'!',t:.9,c:up?'#ffd24a':'#fff',z:20});snd('sk')}
function superGo(f){f.mt=0;atk(f,'U',{s:.1,a:1.5,r:.35,d:0,x:0,p:['ball0','ball0'],u:1});f.inv=2.2;sup={f,t:.85};snd('sup');f.uh=0;f.un=0}
function hurt(o,f,d,m,x,y){/* 실제로 맞음 */
 const cb=f.comboT>0?f.combo:0,sc=[1,1,.92,.84,.76,.68,.6,.54][Math.min(7,cb)],dm=d*f.c.pw*sc*(f.cpu&&mode==='cup'?lp(.55,1,f.lv/7):1);o.hp=Math.max(0,o.hp-dm);o.dmgIn=.5;f.combo=cb+1;f.comboT=.9;if(!f.cpu||mode!=='cup'){G.maxc=Math.max(G.maxc,f.combo)}
 f.mt=Math.min(100,f.mt+(m.u?0:d*1.7));o.mt=Math.min(100,o.mt+d*1.1);if(f===A&&mode==='cup')G.score+=Math.round(dm*10+f.combo*5);
 o.hurt=.16;o.touch=0;stop=Math.max(stop,m.heavy?.1:.055);shake=Math.max(shake,m.heavy?9:4);spark(x,y,m.heavy?1:0);snd(m.heavy?'big':'hit');
 if(o.hp<=0&&G.ph==='fight')return ko(o,f);
 if(m.kd&&(m.last||!m.n||m.n<=1)||o.y>2||m.launch)fall(o,f,m);else{o.st='hit';o.t=0;o.stun=m.stun;o.fr=P[R()<.5||m.h==='H'?'hit':'hit2'];o.rate=34;o.vx=f.f*m.push*(o.x*f.f>WALL-40?.3:1);if(Math.abs(o.x)>WALL-30)f.vx=-f.f*m.push*.8}}
function fall(o,f,m){o.st='air';o.t=0;o.fr=P.air;o.rate=18;o.vx=f.f*Math.max(150,m.push*.8);o.vy=m.launch?620:380;o.y=Math.max(o.y,2);o.inv=0}
function ko(o,f){o.st='air';o.t=0;o.fr=P.air;o.rate=18;o.vx=f.f*300;o.vy=520;o.y=Math.max(2,o.y);G.ph='ko';G.t=0;slow=1.5;flash=.25;shake=16;stop=.22;snd('ko');say('K.O.!',1.8,1.5);f.st==='atk'&&(f.mv={...f.mv,n:0});sup=null}
function guard(o,m){if(m.throw||!(free(o)))return false;const back=o.inp.x*-o.f>0;if(back||o.st==='block'){return !(m.h==='L'&&!(o.inp.y>0))}/* 가만히 있으면 가끔 스스로 막기 */return !o.cpu&&o.inp.x===0&&o.inp.y<=0&&m.h!=='L'&&R()<.33}
function limb(f){const j=joints(f),n={a:j.a2,b:j.b2,l:j.l2,k:j.k2}[f.mv.lim||'a'];return n}
const snap=(f,k)=>{for(let i=0;i<11;i++)f.ps[i]+=(f.fr[i]-f.ps[i])*k}; /* 맞는 순간 팔다리가 끝까지 뻗어 있게 */
function hitTest(f){const m=f.mv,o=opp(f);if(o.inv>0||o.st==='lie'||o.st==='rise'||G.ph!=='fight')return;const dx=(o.x-f.x)*f.f,rc=(m.x+16*(o.c.sz-1)*4)*f.c.sz;if(dx<-24||dx>rc+14)return;
 if(m.air){if(Math.abs((f.y+60)-(o.y+70))>74)return}else if(m.throw){if(o.y>4||o.st==='air'||o.st==='hit')return}else{if(o.y>(m.launch?150:m.h==='L'?18:88))return;if(m.h==='H'&&(o.st==='crouch'||o.st==='atk'&&o.mv.low||o.inp.y>0&&free(o))&&o.y<=0)return}
 if(m.throw)return doThrow(f,o,m);
 const y=m.h==='L'?22:m.air?90:m.h==='H'?112*f.c.sz:84,x=f.x+f.f*Math.min(rc-6,Math.max(30,dx-8));f.touch=1;f.hits++;snap(f,.92);
 if(guard(o,m)){o.st='block';o.t=0;o.bt=.22;o.fr=P[o.inp.y>0?'cblock':'block'];o.rate=40;o.vx=f.f*m.push*.75;if(f.mk==='S')o.hp=Math.max(1,o.hp-m.d*.18);f.mt=Math.min(100,f.mt+m.d*.7);o.mt=Math.min(100,o.mt+m.d*.7);stop=Math.max(stop,.045);fx.push({k:'g',x,y,t:.22,m:.22});snd('gd');return}
 hurt(o,f,m.d,{...m,last:f.hits>=(m.n||1)},x,y)}
function doThrow(f,o,m){f.touch=0;f.st='toss';f.t=0;f.o=o;f.tm=m;f.fr=P.th1;f.rate=14;o.st='held';o.t=0;o.fr=P.air;o.rate=20;f.inv=1;snd('gd')}
function shot(f,big){shots.push({o:f,x:f.x+f.f*56,y:92*f.c.sz,vx:f.f*(big?430:f.mv.up?430:330),r:big?46:19,big,d:big?6:f.mv.d,n:big?6:1,cd:0,t:0,c:f.c.glow||'#4fe3ff'});snd('ball')}
function phys(f,dt){const o=opp(f);
 f.wt+=dt;f.inv=Math.max(0,f.inv-dt);f.hurt=Math.max(0,f.hurt-dt);f.comboT-=dt;if(f.comboT<=0&&f.st!=='toss'){if(f.combo>2)txt.push({x:f.x,y:200,s:`${f.combo}연속!`,t:.9,c:'#ffd24a',z:26});f.combo=0}f.dmgIn=Math.max(0,f.dmgIn-dt);if(f.dmgIn<=0)f.shp=lp(f.shp,f.hp,1-Math.exp(-6*dt));
 for(const b of f.buf)b.t-=dt;f.buf=f.buf.filter(b=>b.t>0);f.t+=dt;f.ghost=Math.max(0,f.ghost-dt);
 const ok=G.ph==='fight',sp=205*f.c.sp;
 if(ok){if(f.cpu)think(f,dt)}else{f.inp={x:0,y:0};f.buf.length=0}
 if(free(f)&&f.y<=0){const d=Math.sign(o.x-f.x)||f.f;f.f=d;if(ok)tryAtk(f)}else if(ok&&(f.st==='atk'||f.st==='jump'))tryAtk(f);
 switch(f.st){
 case'idle':case'walk':case'crouch':case'block':{
  if(f.st==='block'&&f.bt>0){f.bt-=dt;f.vx*=Math.exp(-9*dt);break}
  const{x,y}=f.inp;f.vx=0;
  if(f.dash&&ok){f.st='dash';f.t=0;f.vx=f.dash*(f.dash===f.f?640:560)*f.c.sp;f.fr=f.dash===f.f?P.c0:P.block;f.rate=24;f.dash=0;f.ghost=.2;snd('wh');dust(f.x,6);break}
  if(y<0&&ok){f.st='jump';f.t=0;f.airAtk=0;f.vy=790;f.vx=x*250*f.c.sp;f.fr=P.jump;f.rate=14;snd('jp');dust(f.x,5);f.y=1;break}
  if(y>0){f.st='crouch';f.fr=P[x*f.f<0?'cblock':'crouch'];f.rate=22;break}
  if(x){f.st='walk';f.vx=x*sp*(x===f.f?1:.78);const w=f.wt*(9.5*f.c.sp)*x*f.f,b=P[f.c.idle].slice();b[6]=8+Math.sin(w)*32;b[7]=18+Math.max(0,Math.cos(w))*42;b[8]=2-Math.sin(w)*32;b[9]=18+Math.max(0,-Math.cos(w))*42;if(x!==f.f){b[2]=lp(b[2],80,.5);b[0]-=8}f.fr=b;f.rate=22}
  else{f.st='idle';const b=P[f.c.idle].slice(),s=Math.sin(f.wt*(f.c.sk==='upper'?7:f.c.sk==='wheel'?4.4:3.4));b[0]+=s*2.5;b[2]+=s*4;b[4]-=s*4;b[7]+=6+s*6;b[9]+=6+s*6;if(f.c.sk==='wheel'){const q=Math.sin(f.wt*2.2);b[0]+=q*12;b[2]+=q*46;b[4]-=q*60;b[6]-=q*22;b[8]+=q*18}f.fr=b;f.rate=12}break}
 case'dash':if(f.t>.2){f.st='idle'}break;
 case'jump':break;
 case'atk':act(f,o,dt);break;
 case'toss':{const m=f.tm;if(f.o.st!=='held'){f.st='idle';break}const k=Math.min(1,f.t/.34),h=f.o;if(m.throw===2){h.x=f.x+f.f*lp(46,-6,k);h.y=lp(20,118*f.c.sz,k);h.spin=lp(0,-150,k);f.fr=P.th1}else{const a=PI*(1-k);h.x=f.x+f.f*Math.cos(PI-a)*-1*(-52)*1;h.x=f.x+f.f*lp(46,-50,k);h.y=10+Math.sin(k*PI)*110;h.spin=lp(0,-170,k);f.fr=k<.6?P.th1:P.th0}
  if(f.t>(m.throw===2?.52:.36)){h.spin=0;h.x=f.x+f.f*(m.throw===2?54:-54);const ff=f.f;if(m.throw!==2)f.f=-f.f;h.y=8;h.vy=-300;f.combo=0;f.comboT=0;hurt(h,f,m.d,{heavy:1,kd:1,push:170,stun:.4,u:m.u},h.x,30);shake=14;stop=.13;dust(h.x,14);if(G.ph==='fight'){h.vy=260}f.st='rec';f.t=0;f.rt=.28;f.fr=P[m.throw===2?'c1':'th0']}break}
 case'held':if(o.st!=='toss'){f.st='air';f.spin=0}break;
 case'rec':f.vx*=Math.exp(-10*dt);if(f.t>f.rt)f.st='idle';break;
 case'hit':f.vx*=Math.exp(-6*dt);if(f.t>f.stun){f.st='idle'}break;
 case'air':break;
 case'lie':f.vx*=Math.exp(-7*dt);f.fr=P.lie;f.rate=20;if(f.t>.5&&f.hp>0){f.st='rise';f.t=0;f.fr=P.rise;f.rate=12;f.inv=.75}break;
 case'rise':if(f.t>.3)f.st='idle';break;
 case'win':f.vx=0;break}
 if(f.st!=='held'){if(f.y>0||f.vy>0&&f.st!=='idle'){f.vy-=GR*dt;f.y+=f.vy*dt;if(f.y<=0&&f.vy<=0){f.y=0;dust(f.x,f.st==='air'?10:4);if(f.st==='air'){if(f.t>.12&&f.vy<-420&&!f.bnc){f.bnc=1;f.vy=230;f.y=1;f.vx*=.5;snd('fl');shake=Math.max(shake,5)}else{f.bnc=0;f.st='lie';f.t=0;f.vy=0;snd('fl')}}else{f.vy=0;if(f.st==='jump'||f.st==='atk'&&(f.mv.air||f.mv.rise)){f.st='rec';f.t=0;f.rt=f.mv&&f.mv.rise&&f.mk==='S'?.2:.05;f.fr=P.crouch;f.rate=30;f.vx=0;if(f.mv&&f.mv.air)f.mv=null}}}}
 f.x+=f.vx*dt}
 f.x=cl(f.x,-WALL,WALL);
 /* 몸끼리 밀어내기 */
 if(f===A&&A.st!=='held'&&B.st!=='held'&&A.st!=='toss'&&B.st!=='toss'&&Math.abs(A.y-B.y)<95&&A.st!=='lie'&&B.st!=='lie'){const mn=56*(A.c.sz+B.c.sz)/2+(A.c.big||B.c.big?8:0),d=B.x-A.x,g=mn-Math.abs(d);if(g>0){const s=(Math.sign(d)||1)*g/2;A.x=cl(A.x-s,-WALL,WALL);B.x=cl(B.x+s,-WALL,WALL)}}
 const e=1-Math.exp(-f.rate*dt);for(let i=0;i<11;i++)f.ps[i]+=(f.fr[i]-f.ps[i])*e}
function act(f,o,dt){const m=f.mv,t=f.t;
 if(m.u)return superAct(f,o,dt);
 if(t<m.s){if(m.inv)f.inv=Math.max(f.inv,.05);if(!m.air)f.vx*=Math.exp(-14*dt);return}
 if(!f.did){f.did=1;f.fr=P[m.p[1]];if(m.turn)f.rotY=PI;snap(f,m.turn?.85:.45);f.rate=m.heavy?34:48;if(m.adv)f.vx=f.f*m.adv;if(m.rise){f.vy=m.rise;f.y=1}if(m.ball)shot(f);if(m.tele){f.ghost=.4;dust(f.x,10);const d=o.x+f.f*66;f.x=Math.abs(d)<WALL?d:o.x-f.f*66;f.f=Math.sign(o.x-f.x)||f.f;f.trail=[];snd('sk')}if(m.adv)dust(f.x,5)}
 if(t<m.s+m.a){if(m.rot){f.rotY=(t-m.s)/m.a*m.n*PI*2}
  if(m.lim){const p=limb(f);f.trail.push([p[0],p[1]]);if(f.trail.length>9)f.trail.shift()}
  if(!m.ball&&(m.n||1)>f.hits&&t>m.s+f.hits*(m.a/(m.n||1)))hitTest(f)}
 else{f.rotY=0;if(f.trail.length)f.trail.shift();if(!m.air&&f.y<=0)f.vx*=Math.exp(-12*dt);if(!f.rc){f.rc=1;f.rate=13}if(t>m.s+m.a*.5+m.r*.35)f.fr=P[m.air?'jump':m.low?'crouch':f.c.idle];if(!m.air&&f.y<=0&&t>m.s+m.a+m.r){f.st='idle';f.rc=0;f.trail=[]}}
 if(m.air&&t>m.s+m.a)f.fr=P.jump}
function superAct(f,o,dt){const k=f.c.sk,t=f.t;f.inv=Math.max(f.inv,.1);if(!f.uh){f.uh=1;f.hitN=0;if(k==='ball'){f.fr=P.ball1;f.rate=30;f.vx=0;setTimeout(()=>{},0);shot(f,1)}}
 const end=()=>{f.st='rec';f.t=0;f.rt=.3;f.fr=P[f.c.idle];f.trail=[];f.rotY=0};
 if(k==='ball'){if(t>.95)end();return}
 const d=Math.abs(o.x-f.x);
 if(!f.un){f.fr=P[k==='grab'?'th0':'c0'];f.vx=f.f*880;f.ghost=.2;if(d<84*f.c.sz&&o.y<120&&o.st!=='lie'&&o.st!=='rise'){f.un=.001;f.vx=0;f.hitT=0;if(k!=='grab'&&guard(o,{h:'M'})){f.un=0;o.st='block';o.bt=.5;o.fr=P.block;o.hp=Math.max(1,o.hp-7);o.vx=f.f*320;spark(o.x,90,0);snd('gd');end();f.rt=.55;return}if(k==='grab'){doThrow(f,o,{throw:2,d:36,u:1});return}}else if(t>.62)end();return}
 f.un+=dt;f.hitT-=dt;const L=ST[k];
 if(f.hitT<=0){if(f.hitN>=L.length){if(f.un>L.length*.13+.25)end();return}const i=f.hitN++,last=i===L.length-1,p=L[i];f.hitT=last?.4:.13;f.fr=P[p];f.rotY=p==='b1'?PI:0;f.rate=60;f.mv.lim=/^(j|e|u)/.test(p)?'a':/^c/.test(p)?'b':/^b/.test(p)?'k':'l';f.f=Math.sign(o.x-f.x)||f.f;f.x=lp(f.x,o.x-f.f*68,.7);snap(f,.9);if(G.ph==='fight')hurt(o,f,last?12:4.6,{h:i%2?'M':'H',stun:.5,push:last?460:40,heavy:last||i%2,kd:last,launch:last,u:1},o.x-f.f*8,80+R()*40);}
 const p=limb(f);f.trail.push([p[0],p[1]]);if(f.trail.length>8)f.trail.shift()}
function shotsTick(dt){for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.cd-=dt;const o=opp(s.o);if(s.n>0&&s.cd<=0&&Math.abs(o.x-s.x)<s.r+22&&o.y<s.y+s.r-20&&!(o.st==='crouch'&&!s.big&&o.inp.y>0&&false)&&o.st!=='lie'&&o.st!=='rise'&&o.inv<=0&&G.ph==='fight'){s.n--;s.cd=.1;const m={h:'M',d:s.d,stun:.4,push:s.big?90:240,heavy:1,u:s.big,kd:s.big&&s.n===0,launch:s.big&&s.n===0};if(guard(o,m)){o.st='block';o.t=0;o.bt=.24;o.fr=P.block;o.rate=40;o.vx=Math.sign(s.vx)*170;o.hp=Math.max(1,o.hp-s.d*.18);fx.push({k:'g',x:s.x,y:s.y,t:.22,m:.22});snd('gd')}else hurt(o,s.o,s.d,m,s.x,s.y);if(s.n<=0)s.dead=1;if(s.big)s.vx*=.8}
  for(const q of shots)if(q!==s&&q.o!==s.o&&Math.abs(q.x-s.x)<s.r+q.r){if(!s.big)s.dead=1;if(!q.big)q.dead=1;spark(s.x,s.y,1);snd('gd')}if(Math.abs(s.x)>WALL+160)s.dead=1}shots=shots.filter(s=>!s.dead)}
function spark(x,y,b){fx.push({k:'s',x,y,t:b?.26:.17,m:b?.26:.17,b,a:R()*6});for(let i=0;i<(b?16:8);i++){const a=R()*7,v=(b?420:260)*(.4+R());fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.35,m:.35,c:pick(['#fff','#ffe27a','#ff9b2f'])})}}
function dust(x,n){for(let i=0;i<n;i++)fx.push({k:'d',x:x+(R()-.5)*30,y:3,vx:(R()-.5)*170,vy:20+R()*50,t:.45,m:.45})}

/* ---------- 한 판의 흐름 ---------- */
function step(dt){T+=dt;G.t+=dt;if(big&&(big.d-=dt)<=0)big=null;
 if(G.ph==='intro'){if(G.t>1.15&&!G.s1){G.s1=1;say(G.round===3?'마지막 판':`${G.round}번째 판`,.8);snd('bell')}if(G.t>2){G.ph='fight';G.t=0;G.s1=0;say('싸워라!',.45,.95);snd('go')}}
 if(G.ph==='fight'){G.time-=dt*(mode==='two'?1:1);if(G.time<=0){G.time=0;G.ph='ko';G.t=0;say('시간 끝!',1.6);const w=A.hp/A.c.hp>=B.hp/B.c.hp?A:B;G.win=w}}
 if(G.ph==='ko'){if(!G.win){G.win=A.hp>0?A:B}const w=G.win;if(G.t>1.6&&w.st!=='win'&&w.y<=0&&free(w)){w.st='win';w.fr=P[w.c.sk==='upper'||w.c.big?'win':w.c.sk==='ball'?'bow':w.hp>=w.c.hp?'win2':'win'];w.rate=9;snd('win')}if(G.t>3.4)endRound()}
 if(mode!=='watch'){if(!A.cpu)readInput(A,0,dt);if(!B.cpu)readInput(B,1,dt)}
 phys(A,dt);phys(B,dt);shotsTick(dt)}
function endRound(){const w=G.win;w.w++;if(w===A&&mode==='cup'){G.score+=Math.round(300+G.time*10+A.hp*5);if(A.hp>=A.c.hp){G.score+=500;G.perfect++}}
 if(w.w>=2)return endMatch(w);G.round++;G.win=null;reset()}
let ladder=[];
function endMatch(w){phase='menu';wrap.classList.add('idle');const o=opp(w);
 if(mode==='cup'){if(w===A){beaten=Math.max(beaten,G.no+1);store.set('win',beaten);if(G.no>=6)return finish(true);$('vT').textContent=`${B.c.n} 격파!`;const nx=F[ladder[G.no+1]];$('vS').innerHTML=`점수 <b>${G.score.toLocaleString()}</b> · 최고 ${G.maxc}연속<br>다음 상대는 <b>${nx.c}의 ${nx.n}</b> (${nx.a})`;$('vTip').innerHTML=FACT[B.id];$('vGo').textContent='다음 상대!';show('vs')}else finish(false);return}
 $('vT').textContent=`${w.c.n} 승리!`;$('vS').textContent=mode==='two'?(w===A?'1번 선수가 이겼어요!':'2번 선수가 이겼어요!'):`최고 ${G.maxc}연속 공격이 나왔어요`;$('vTip').innerHTML=FACT[w.id];$('vGo').textContent='한 번 더!';show('vs')}
function finish(won){const s=G.score,nb=s>best;if(nb){best=s;store.set('best',s)}if(window.TTK&&TTK.submit)try{TTK.submit('fighter',s)}catch(e){}
 $('oT').textContent=won?'👑 무술왕 탄생!':`${B.c.n}에게 졌어요`;$('oS').innerHTML=`<b>${s.toLocaleString()}점</b>${nb?' · 새 기록!':` · 최고 ${best.toLocaleString()}점`}<br>${won?'일곱 명을 모두 이겼어요!':`${G.no}명을 이겼어요`} · 최고 ${G.maxc}연속`;
 $('oTip').innerHTML=won?FACT.mu:pick(['<b>이렇게 해 보세요</b><br>상대가 막고만 있으면 바짝 붙어 앞으로 밀며 주먹! 잡아서 던질 수 있어요.','<b>이렇게 해 보세요</b><br>상대가 때리기 시작하면 반대쪽으로 당겨 막고, 끝나는 순간 주먹 → 주먹 → 발차기로 받아치세요.','<b>이렇게 해 보세요</b><br>필살 막대가 가득 차면 주먹이 맞는 순간 필살을 누르세요. 막히지 않아요.','<b>이렇게 해 보세요</b><br>뛰어오는 상대는 기다렸다가 앉아서 발차기로 다리를 거세요.'])+'<br><br>'+(won?'':FACT[B.id]);
 $('again').textContent=won?'처음부터 한 번 더':'이 상대에게 다시 도전!';const el=$('rank');el.innerHTML='<li>불러오는 중…</li>';if(window.TTK&&TTK.watch)setTimeout(()=>{try{TTK.watch('fighter',el)}catch(e){}},400);else el.innerHTML='<li>순위표를 불러오지 못했어요.</li>';show('over');adFrame($('endAd'))}
let ease=0;const lvOf=n=>Math.max(0,[0,.6,1.2,1.9,2.7,3.6,4.7][n]-ease);
function startCup(n,keep){const sc=keep?G.score:0,mx=keep?G.maxc:0;if(!n&&!keep){ladder=IDS.filter(i=>i!==sel&&i!=='mu').sort(()=>R()-.5);if(sel!=='mu')ladder.push(sel);else ladder=ladder.slice(0,6);while(ladder.length<6)ladder.push(sel);ladder=ladder.slice(0,6).concat('mu')}G={score:sc,maxc:mx,no:n};newMatch(sel,ladder[n],false,true,lvOf(n),F[ladder[n]].st)}
function start(){audio();ease=0;if(mode==='cup')startCup(0);else if(mode==='two'){G=null;newMatch(sel,sel2,false,false,4,Math.floor(R()*7))}else{G=null;newMatch(sel,sel2,true,true,5.5,Math.floor(R()*7))}show(null);if(wrap.classList.contains('touch'))wrap.scrollIntoView({block:'start'})}
function show(id){for(const i of['home','vs','pause','over'])$(i).classList.toggle('on',i===id)}
function setPause(p){if(phase!=='fight')return;paused=p;held[0]={};held[1]={};if(p){$('pTip').innerHTML=`<b>${A.c.n}의 기술</b><br>기본 연속기: 주먹 → 주먹 → 발차기 → 기술 → 필살<br>기술: ${A.c.sn} · 필살: ${A.c.un}<br>막기: 상대 반대쪽으로 당기기 · 잡기: 붙어서 앞 + 주먹`}show(p?'pause':null)}
function home(){phase='home';wrap.classList.add('idle');G=null;roster();show('home');$('best').textContent=best?`내 최고 점수 ${best.toLocaleString()}점`:''}
$('go').onclick=start;$('vGo').onclick=()=>{audio();if(mode==='cup')startCup(G.no+1,1);else start();show(null)};$('vQ').onclick=$('pQ').onclick=$('oHome').onclick=home;$('pGo').onclick=()=>setPause(false);$('bP').onclick=()=>setPause(true);
$('again').onclick=()=>{audio();if(G.no>=6&&A.w>=2){ease=0;startCup(0)}else{ease=Math.min(2,ease+.5);const n=G.no;G.score=0;G.maxc=0;startCup(n,1)}show(null)};
$('mode').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;document.querySelectorAll('#mode button').forEach(x=>x.classList.toggle('on',x===b));pickN=0;roster()};
let pickN=0;
function roster(){$('ros').innerHTML=IDS.map(i=>{const c=F[i],lock=i==='mu'&&beaten<7&&mode!=='watch';return`<button data-i="${i}" ${lock?'disabled':''} class="${i===sel?'on':''} ${mode!=='cup'&&i===sel2?'on2':''}"><canvas width="220" height="190" data-c="${i}"></canvas>${lock?'???':c.n}<small>${lock?'대회 우승하면 열려요':c.a}</small></button>`}).join('');for(const q of document.querySelectorAll('#ros canvas'))portrait(q,q.dataset.c,q.closest('button').disabled);
 const c=F[sel],d=F[sel2];$('inf').innerHTML=mode==='cup'?`<b>${c.c}의 ${c.n}</b> — ${c.d}<br>기술: ${c.sn} · 필살: ${c.un}`:`<b>1번</b> ${c.n} 대 <b style="color:#7cc4ff">2번</b> ${d.n}<br>${pickN?'이제 2번 선수를 고르세요':'1번 선수부터 차례로 누르세요'}${mode==='two'&&wrap.classList.contains('touch')?' · 둘이서 대결은 키보드가 필요해요':''}`}
$('ros').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audio();snd('hit');if(mode==='cup')sel=b.dataset.i;else{if(pickN)sel2=b.dataset.i;else sel=b.dataset.i;pickN^=1}roster()};
function portrait(q,id,lock){const x=q.getContext('2d'),f=mk(id,0,1);f.ps=P[f.c.idle].slice();x.fillStyle=['#7a2f2f','#8a6420','#1f7a6b','#2b4f7a','#4a3a86','#7a5a2f','#35204f'][IDS.indexOf(id)];x.fillRect(0,0,220,190);x.fillStyle='#ffffff18';for(let i=0;i<7;i++){x.beginPath();x.moveTo(110,120);x.arc(110,120,220,i*.9,i*.9+.42);x.fill()}x.save();x.translate(96,300/f.c.sz**.5);x.scale(1.62,1.62);if(lock)x.filter='brightness(0)';drawF(x,f);x.restore()}
async function share(t){const u='https://ttokttokgame.com/fighter.html';try{if(navigator.share){await navigator.share({title:'무술왕 대격돌',text:t,url:u});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+u);$('share').textContent='복사됐어요! 카톡에 붙여넣기'}catch(e){$('share').textContent='주소창의 링크를 복사해 주세요'}}
$('share').onclick=()=>share(`무술왕 대격돌 ${G.score.toLocaleString()}점! ${F[sel].n}(${F[sel].a})로 ${A.w>=2&&G.no>=6?'무술왕 됐다 👑':G.no+'명 격파'} 덤벼!`);
function adFrame(b){const w=cl(Math.round(b.clientWidth||300),260,360);b.innerHTML=`<iframe src="cp-banner.html?w=${w}&h=150&r=${Date.now()}" width="${w}" height="150" frameborder="0" scrolling="no" title="쿠팡 추천 상품" style="display:block;margin:0 auto;max-width:100%"></iframe>`}
$('bM').onclick=()=>{mute=!mute;store.set('mute',mute);$('bM').textContent=mute?'🔇':'🔊'};$('bM').textContent=mute?'🔇':'🔊';
$('bF').onclick=async()=>{const on=wrap.classList.contains('fs');try{if(!on&&wrap.requestFullscreen){await wrap.requestFullscreen();try{await screen.orientation.lock('landscape')}catch(e){}}else if(document.fullscreenElement)await document.exitFullscreen()}catch(e){}wrap.classList.toggle('fs',!on);document.body.style.overflow=on?'':'hidden';size()};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){wrap.classList.remove('fs');document.body.style.overflow=''}setTimeout(size,60)});document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});

/* ---------- 소리 ---------- */
let ac=null,mg,nb;function audio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=.55;const cp=ac.createDynamicsCompressor();mg.connect(cp).connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}if(ac.state==='suspended')ac.resume()}catch(e){}}
function ton(f,e,d,v,ty='sine',at=0){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,e),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(mg);o.start(t);o.stop(t+d)}
function noi(f,e,d,v,q=1,ty='bandpass',at=0){const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(40,e),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(mg);s.start(t,R()*.2,d)}
function snd(k,h){if(!ac||mute)return;try{({wh:()=>noi(h?700:1300,h?2200:3400,h?.16:.09,h?.3:.2,1.4),hit:()=>{noi(2400,500,.08,.8,.8);ton(230,70,.1,.7)},big:()=>{noi(1600,200,.17,1.1,.7);ton(170,38,.22,1.1);noi(4200,1800,.05,.5,1)},gd:()=>{noi(900,400,.08,.5,2);ton(420,260,.06,.25,'square')},jp:()=>noi(500,1400,.1,.15),fl:()=>{noi(300,80,.2,.9,.7,'lowpass');ton(90,35,.2,.7)},ball:()=>{ton(300,900,.25,.3,'sawtooth');noi(800,3000,.3,.3)},sk:()=>{ton(440,880,.14,.22,'triangle');noi(600,2600,.2,.3)},sup:()=>{ton(80,640,.7,.5,'sawtooth');noi(300,5000,.75,.5);ton(880,1760,.5,.2,'triangle',.25)},ko:()=>{ton(140,28,.9,1.2);noi(2000,90,.8,1.1,.6);ton(60,30,1,1)},bell:()=>{for(const m of[1,2.4,3.8])ton(620*m,600*m,.9,.22/m)},go:()=>{ton(520,520,.1,.3,'square');ton(780,780,.25,.3,'square',.1)},win:()=>[523,659,784,1046].forEach((q,i)=>ton(q,q,.28,.28,'triangle',i*.11))}[k]||(()=>{}))()}catch(e){}}
/* 북과 베이스로만 된 배경 리듬 */
let bs=0,bt=0;function music(dt){if(!ac||mute||paused||phase!=='fight'||G.ph==='ko')return;bt-=dt;if(bt>0)return;bt=.155;const s=bs++%32,sc=[110,130.8,146.8,164.8,196],fast=G.time<15;if(fast)bt=.128;try{if(s%8===0||s%16===10)ton(120,42,.16,.42);if(s%8===4)noi(1800,700,.1,.2,.8);if(s%2===0)noi(7000,6000,.03,.06,1);if([0,3,6,8,11,14].includes(s%16))ton(sc[[0,0,2,0,3,1][[0,3,6,8,11,14].indexOf(s%16)]]/2*(s>=16?1.19:1),50,.17,.24,'triangle');if(s%16===12&&R()<.7)ton(sc[Math.floor(R()*5)]*4,sc[2]*4,.2,.06,'triangle')}catch(e){}}

/* ---------- 선수 그리기 ---------- */
const DR=PI/180;
function joints(f){const p=f.ps,S=f.c.sz,big=f.c.big?1:0,fem=f.c.fem,rot=((f.spin||0)+p[10])*DR,cy=Math.cos(f.rotY||0),D=(a,l)=>{const q=a*DR+0;return[Math.sin(q)*l,Math.cos(q)*l]},U=(b,v)=>[b[0]+v[0],b[1]+v[1]];
 const tl=46+big*4,th=33,sh=33,ua=23,fa=24;const h=[0,0],ch=U(h,D(180-p[0],tl)),nk=U(h,D(180-p[0],tl+5)),hd=U(ch,D(180-p[0]-p[1]*.6,19+big));
 const sw=big?6:4,s1=[ch[0]+3,ch[1]+5],s2=[ch[0]-4,ch[1]+5];const arm=(s,a,e)=>{const m=U(s,D(a,ua));return[s,m,U(m,D(a+e,fa))]},leg=(s,a,k)=>{const m=U(s,D(a,th));return[s,m,U(m,D(a-k,sh))]};
 const a=arm(s1,p[2],p[3]),b=arm(s2,p[4],p[5]),l=leg([sw,2],p[6],p[7]),k=leg([-sw,2],p[8],p[9]);
 const all=[h,ch,nk,hd,...a,...b,...l,...k],c=Math.cos(rot),s=Math.sin(rot);for(const q of all){const X=q[0]*cy,Y=q[1];q[0]=(X*c-Y*s);q[1]=(X*s+Y*c)}
 const ex=Math.abs(rot)>.3?[h[1]+12,ch[1]+12,hd[1]+13]:[];let g=Math.max(l[2][1],k[2][1],l[1][1],k[1][1],...ex)+4;
 const W=q=>[f.x+f.f*q[0]*S,f.y+(g-q[1])*S];
 return{h,ch,nk,hd,a,b,l,k,g,rot,a2:W(a[2]),b2:W(b[2]),l2:W(l[2]),k2:W(k[2])}}
const shd=(c,f)=>{if(c[0]!=='#')return c;const n=parseInt(c.slice(1),16),g=v=>cl(Math.round(v*f),0,255);return`rgb(${g(n>>16)},${g(n>>8&255)},${g(n&255)})`};
const OUT='#1b1220';
function seg(x,a,b,w1,w2,c,hi){const d=Math.atan2(b[1]-a[1],b[0]-a[0]),n=d+PI/2,cn=Math.cos(n),sn=Math.sin(n);const path=e=>{x.beginPath();x.arc(a[0],a[1],w1+e,n,n+PI);x.arc(b[0],b[1],w2+e,n+PI,n+PI*2);x.closePath()};path(1.7);x.fillStyle=OUT;x.fill();path(0);x.fillStyle=c;x.fill();if(hi!==0){x.save();path(0);x.clip();x.strokeStyle='#ffffff38';x.lineWidth=Math.max(w1,w2)*.6;x.beginPath();x.moveTo(a[0]-cn*w1*.7,a[1]-sn*w1*.7);x.lineTo(b[0]-cn*w2*.7,b[1]-sn*w2*.7);x.stroke();x.restore()}}
function drawF(x,f){const c=f.c,j=joints(f),S=c.sz,W=c.big?1.32:c.fem?.86:1;x.save();x.scale(f.f*S,S);x.translate(0,-j.g);if(f.alt)x.filter='hue-rotate(150deg) saturate(1.1)';if(f.hurt>.09)x.filter='brightness(3) saturate(0)';
 const sk=c.skin,skd=shd(sk,.8),bot=c.bot,botd=shd(bot,.76),up=c.top?(c.crop?sk:c.top):sk;
 const foot=(p,q,back)=>{const a=Math.atan2(q[1]-p[1],q[0]-p[0])-PI/2,col=c.shoe||(back?skd:sk);x.save();x.translate(q[0],q[1]);x.rotate(cl(a,-1.7,1.7));x.beginPath();x.ellipse(5,2,9.5*W**.4,4.6,0,0,7);x.fillStyle=OUT;x.lineWidth=3;x.strokeStyle=OUT;x.stroke();x.fillStyle=col;x.fill();x.restore()};
 const leg=(L,back)=>{const col=back?botd:bot;foot(L[1],L[2],back);if(c.short){seg(x,L[1],L[2],7.4*W,4.8*W,back?skd:sk);const m=[lp(L[0][0],L[1][0],.86),lp(L[0][1],L[1][1],.86)];seg(x,L[0],L[1],10*W,7.6*W,back?skd:sk);if(c.sat){seg(x,L[0],[lp(L[0][0],L[1][0],.4),lp(L[0][1],L[1][1],.4)],11*W,10.5*W,col)}else seg(x,L[0],m,11.5*W,11*W,col);if(!c.sat){x.strokeStyle=c.trim;x.lineWidth=2.6;const n=Math.atan2(L[1][1]-L[0][1],L[1][0]-L[0][0])+PI/2;x.beginPath();x.moveTo(m[0]+Math.cos(n)*10*W,m[1]+Math.sin(n)*10*W);x.lineTo(m[0]-Math.cos(n)*10*W,m[1]-Math.sin(n)*10*W);x.stroke()}}else{seg(x,L[1],L[2],8.6*W,7.2*W,col);seg(x,L[0],L[1],11*W,8.8*W,col)}};
 const arm=(L,back)=>{const s=back?skd:sk,t=c.top&&!c.crop?(back?shd(c.top,.78):c.top):s;seg(x,L[0],L[1],8*W,6.4*W,t);seg(x,L[1],L[2],6.6*W,5*W,c.top&&!c.crop?t:s);if(c.wrap){const m=[lp(L[1][0],L[2][0],.55),lp(L[1][1],L[2][1],.55)];seg(x,m,L[2],5.8,5.4,c.wrap,0)}const g=c.glove;x.beginPath();x.arc(L[2][0],L[2][1],(g?10:6.6)*W**.5,0,7);x.fillStyle=OUT;x.lineWidth=3.2;x.strokeStyle=OUT;x.stroke();x.fillStyle=g?(back?shd(g,.75):g):c.wrap||s;x.fill();if(g){x.fillStyle='#ffffff66';x.beginPath();x.arc(L[2][0]-3,L[2][1]-4,3,0,7);x.fill()}};
 arm(j.b,1);leg(j.k,1);
 /* 몸통 */
 const n=Math.atan2(j.ch[1]-j.h[1],j.ch[0]-j.h[0])+PI/2,X=Math.cos(n),Y=Math.sin(n),cw=(c.big?19:c.fem?12.5:16),ww=(c.big?18:c.fem?9.5:12),flat=.55+.45*Math.abs(Math.cos(f.rotY||0)),q=(p,w)=>[p[0]+X*w*flat,p[1]+Y*w*flat];
 const body=()=>{const a=q(j.ch,cw),b=q(j.h,ww),d=q(j.h,-ww),e=q(j.ch,-cw),m=[(j.h[0]+j.ch[0])/2,(j.h[1]+j.ch[1])/2],mw=c.big?22:c.fem?9:12.5,m1=q(m,mw),m2=q(m,-mw);x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...m1,...b);x.lineTo(...d);x.quadraticCurveTo(...m2,...e);x.quadraticCurveTo(j.nk[0]+(j.nk[0]-j.ch[0])*1.1,j.nk[1]+(j.nk[1]-j.ch[1])*1.1,...a);x.closePath()};
 x.lineJoin='round';body();x.strokeStyle=OUT;x.lineWidth=3.6;x.stroke();x.fillStyle=up;x.fill();x.save();body();x.clip();
 const at=(k,w)=>q([lp(j.h[0],j.ch[0],k),lp(j.h[1],j.ch[1],k)],w);x.fillStyle='#00000022';x.beginPath();x.moveTo(...at(-.1,-26));x.lineTo(...at(1.2,-26));x.lineTo(...at(1.2,-5));x.lineTo(...at(-.1,-7));x.fill();
 if(c.crop){x.fillStyle=c.top;x.beginPath();x.moveTo(...at(.52,-30));x.lineTo(...at(.52,30));x.lineTo(...at(1.3,30));x.lineTo(...at(1.3,-30));x.fill();x.strokeStyle=c.trim;x.lineWidth=3;x.beginPath();x.moveTo(...at(.52,-30));x.lineTo(...at(.52,30));x.stroke()}
 else if(c.top){x.strokeStyle=c.trim;x.lineWidth=3.4;x.beginPath();x.moveTo(...at(1.08,10));x.lineTo(...at(.35,1));x.moveTo(...at(1.08,-4));x.lineTo(...at(.35,3));x.stroke();if(c.sk==='ball'){x.fillStyle=c.trim;for(const k of[.3,.5,.7])x.fillRect(at(k,3)[0]-2,at(k,3)[1]-1.5,5,3)}}
 else{x.strokeStyle='#00000038';x.lineWidth=1.8;x.beginPath();x.moveTo(...at(.68,cw-3));x.quadraticCurveTo(...at(.56,6),...at(.7,1));x.moveTo(...at(.6,2));x.lineTo(...at(.12,2));if(!c.big)for(const k of[.42,.27]){x.moveTo(...at(k,8));x.lineTo(...at(k,-3))}x.stroke()}x.restore();
 /* 허리띠 */
 {const a=at(.03,ww+1),b=at(.03,-ww-1);seg(x,a,b,3.4,3.4,c.belt,0);if(!c.short||c.sat){const w=f.vx?cl(-f.vx*f.f*.03,-14,14):0,wv=Math.sin(f.wt*6)*2;for(const o of[0,5]){const p=at(.03,ww-3);x.strokeStyle=OUT;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(p[0]+w*.4+o,p[1]+10,p[0]+w+o*.8+wv,p[1]+20-o);x.stroke();x.strokeStyle=c.belt;x.lineWidth=3.4;x.stroke()}}}
 leg(j.l,0);
 /* 머리 */
 x.save();x.translate(j.hd[0],j.hd[1]);x.rotate(cl((f.ps[0]+f.ps[1]*.6)*DR*.7+j.rot,-9,9));const hr=12.4*(c.big?1.1:1);
 if(c.hs==='long'||c.hs==='curl'||c.hs==='band'){const w=cl(-f.vx*f.f*.03,-10,10);x.fillStyle=c.hs==='band'?c.band:c.hair;if(c.hs==='long'){x.beginPath();x.moveTo(-6,-12);x.quadraticCurveTo(-26+w,0,-22+w*1.6,32+Math.sin(f.wt*4)*3);x.quadraticCurveTo(-12+w,16,-2,8);x.lineWidth=3;x.strokeStyle=OUT;x.stroke();x.fill()}else if(c.hs==='band'){x.strokeStyle=c.band;x.lineWidth=3.4;x.beginPath();x.moveTo(-11,-3);x.quadraticCurveTo(-20+w,-2,-25+w*1.5,6+Math.sin(f.wt*7)*3);x.stroke()}}
 x.beginPath();x.ellipse(0,0,hr,hr*1.08,0,0,7);x.strokeStyle=OUT;x.lineWidth=3.4;x.stroke();x.fillStyle=sk;x.fill();
 x.save();x.beginPath();x.ellipse(0,0,hr,hr*1.08,0,0,7);x.clip();x.fillStyle='#00000020';x.fillRect(-20,-20,12,40);if(c.mask){x.fillStyle=c.mask;x.fillRect(-20,1.5,40,20)}x.restore();
 const hurtF=['hit','air','lie','held'].includes(f.st),blink=(f.wt%3.1)<.1;x.fillStyle='#1a1216';if(hurtF){x.strokeStyle='#1a1216';x.lineWidth=1.8;x.beginPath();for(const e of[2.5,8]){x.moveTo(e-2,-3);x.lineTo(e+2,1);x.moveTo(e+2,-3);x.lineTo(e-2,1)}x.stroke()}else if(blink){x.fillRect(.5,-1,4,1.6);x.fillRect(6.5,-1,4,1.6)}else{x.fillStyle='#fff';x.fillRect(.2,-3.4,4.8,4.6);x.fillRect(6.4,-3.4,4.4,4.6);x.fillStyle=c.glow||'#1a1216';x.fillRect(2.4,-3.2,2.6,4.2);x.fillRect(8.2,-3.2,2.4,4.2)}
 x.strokeStyle=c.hs==='long'?'#7a6a92':c.hair;x.lineWidth=c.fem?1.7:2.5;x.beginPath();x.moveTo(-.6,-6.6);x.lineTo(5,-4.8);x.moveTo(6.6,-4.8);x.lineTo(11,-6.4);x.stroke();
 if(!c.mask){x.strokeStyle='#6b2f28';x.lineWidth=1.7;x.beginPath();if(hurtF){x.ellipse(6,6.6,2.6,2,0,0,7);x.fillStyle='#6b2f28';x.fill()}else if(f.st==='atk'){x.fillStyle='#6b2f28';x.fillRect(3,5,6,3.6);x.fillStyle='#fff';x.fillRect(3,5,6,1.4)}else if(f.st==='win'){x.arc(5.6,4.4,3.4,.2,2.9)}else{x.moveTo(3.4,6.6);x.lineTo(8.6,6.2)}x.stroke()}
 x.fillStyle=c.hair;x.strokeStyle=OUT;x.lineWidth=1.6;const cap=(y,e)=>{x.beginPath();x.arc(0,-1,hr+1.4,PI*.93,PI*(e||1.86));x.quadraticCurveTo(6,y,-3,y+1.5);x.quadraticCurveTo(-9,y+5,-hr-1,3);x.closePath();x.fill();x.stroke()};
 if(c.hs==='short'){cap(-7);x.beginPath();x.moveTo(-4,-13);x.lineTo(2,-19);x.lineTo(4,-13);x.lineTo(10,-16);x.lineTo(11,-8);x.lineTo(0,-8);x.fill()}
 else if(c.hs==='flat'){x.beginPath();x.moveTo(-hr-1,-2);x.lineTo(-hr,-15);x.lineTo(hr-1,-16);x.lineTo(hr,-7);x.lineTo(-4,-7);x.closePath();x.fill();x.stroke()}
 else if(c.hs==='band'){cap(-6);x.fillStyle=c.band;x.fillRect(-hr-.6,-8.2,hr*2+.6,4.2)}
 else if(c.hs==='curl'){for(const[a,b,r]of[[-10,-6,8],[-5,-13,8],[4,-14,7.5],[-13,2,7],[10,-9,5],[-12,10,6]]){x.beginPath();x.arc(a,b,r,0,7);x.stroke();x.fill()}x.fillStyle=c.trim;x.fillRect(-12,-8,22,3.6)}
 else if(c.hs==='buns'){for(const[a,b]of[[-9,-13],[5,-15]]){x.beginPath();x.arc(a,b,6.4,0,7);x.stroke();x.fill();x.fillStyle=c.trim;x.fillRect(a-3,b+3.6,7,2.6);x.fillStyle=c.hair}cap(-6)}
 else if(c.hs==='top'){cap(-7);x.beginPath();x.ellipse(-3,-17,4.4,6,.2,0,7);x.stroke();x.fill();x.fillStyle=c.trim;x.fillRect(-7,-14,8,2.6)}
 else if(c.hs==='long')cap(-5,1.9);
 x.restore();arm(j.a,0);x.restore()}

/* ---------- 무대: 미리 그려 두고 움직임만 다르게 ---------- */
const LW=1700,LH=620,GY=470,stg={};
function layer(){const c=document.createElement('canvas');c.width=LW;c.height=LH;return c}
const rnd=s=>{let a=s;return()=>(a=(a*16807)%2147483647)/2147483647};
function stage(i){if(stg[i])return stg[i];const a=layer(),b=layer(),x=a.getContext('2d'),y=b.getContext('2d'),q=rnd(i*97+13);const sky=(...c)=>{const g=x.createLinearGradient(0,0,0,430);c.forEach((k,n)=>g.addColorStop(n/(c.length-1),k));x.fillStyle=g;x.fillRect(0,0,LW,LH)},sun=(X,Y,r,c)=>{const g=x.createRadialGradient(X,Y,r*.3,X,Y,r*4);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(X-r*4,Y-r*4,r*8,r*8);x.fillStyle='#fff8e0';x.beginPath();x.arc(X,Y,r,0,7);x.fill()},hill=(c,h,w,o)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,LH);for(let k=0;k<=LW;k+=20)x.lineTo(k,o-Math.abs(Math.sin(k/w+i))*h-Math.sin(k/67)*8);x.lineTo(LW,LH);x.fill()},floor=(c1,c2,l,fn)=>{const g=y.createLinearGradient(0,GY-46,0,LH);g.addColorStop(0,c1);g.addColorStop(1,c2);y.fillStyle=g;y.fillRect(0,GY-46,LW,LH);y.strokeStyle=l;y.lineWidth=2;if(fn!==0){for(let k=-20;k<=20;k++){y.beginPath();y.moveTo(850+k*70,GY-46);y.lineTo(850+k*150,LH);y.stroke()}for(let k=0,Y=GY-40;Y<LH;k++,Y+=8+k*7){y.beginPath();y.moveTo(0,Y);y.lineTo(LW,Y);y.stroke()}}},crowd=(Y,n,d)=>{for(let k=0;k<n;k++){const X=k*LW/n+q()*14,h=Y+q()*10;y.fillStyle=`hsl(${q()*360},${d?22:45}%,${d?22:42}%)`;y.beginPath();y.roundRect(X-15,h,30,60,10);y.fill();y.fillStyle=d?'#5a4350':pick(['#e8b991','#c98d5c','#f0cba8']);y.beginPath();y.arc(X,h-9,11,0,7);y.fill();y.fillStyle='#2a1c1c';y.beginPath();y.arc(X,h-12,11.5,PI,0);y.fill()}};
 const roof=(c,X,Y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(X-w/2-34,Y+h+2);c.quadraticCurveTo(X-w/2+10,Y+h-10,X-w/2+46,Y);c.lineTo(X+w/2-46,Y);c.quadraticCurveTo(X+w/2-10,Y+h-10,X+w/2+34,Y+h+2);c.quadraticCurveTo(X,Y+h+12,X-w/2-34,Y+h+2);c.fill();c.strokeStyle='#ffffff20';c.lineWidth=3;for(let k=X-w/2+20;k<X+w/2-10;k+=15){c.beginPath();c.moveTo(lp(X,k,.86),Y+3);c.lineTo(k,Y+h+4);c.stroke()}};
 if(i===0){sky('#2c2358','#a4416b','#ff9d5c');sun(1180,300,44,'#ffcf7a');hill('#5b3568',120,190,380);hill('#45294f',70,120,410);for(const[X,w]of[[850,620],[300,360],[1400,360]]){y.fillStyle='#e9dcc4';y.fillRect(X-w/2,300,w,130);for(let k=X-w/2;k<=X+w/2;k+=w/8){y.fillStyle='#9c2f2a';y.fillRect(k-7,300,14,130)}for(let k=0;k<7;k++){y.fillStyle='#d9a441';y.fillRect(X-w/2+12+k*w/8+w/32,330,w/14,78)}y.fillStyle='#1f6f63';y.fillRect(X-w/2-14,286,w+28,18);for(let k=X-w/2;k<X+w/2;k+=22){y.fillStyle=k%3?'#d14b3a':'#3a62c4';y.fillRect(k,290,9,9)}roof(y,X,218,w+30,68,'#3b3f52');if(X===850){y.fillStyle='#e9dcc4';y.fillRect(X-170,176,340,46);roof(y,X,112,380,62,'#3b3f52')}}floor('#b9a58c','#8c7a68','#7a6a5866');for(let k=0;k<8;k++){const X=110+k*212;y.fillStyle='#402a2a';y.fillRect(X-2,330,5,96);const g=y.createRadialGradient(X,336,4,X,336,60);g.addColorStop(0,'#ffcf6acc');g.addColorStop(1,'#ffcf6a00');y.fillStyle=g;y.fillRect(X-60,276,120,120);y.fillStyle='#e8452f';y.beginPath();y.ellipse(X,336,15,19,0,0,7);y.fill();y.fillStyle='#ffd98a';y.fillRect(X-4,322,8,28)}}
 if(i===1){sky('#1f7fd6','#6fc6f0','#ffe7b0');sun(420,190,40,'#fff0b0');x.fillStyle='#2f8f63';x.beginPath();x.moveTo(1050,420);x.quadraticCurveTo(1120,150,1210,160);x.quadraticCurveTo(1300,180,1330,420);x.fill();x.fillStyle='#3aa674';x.beginPath();x.moveTo(1240,420);x.quadraticCurveTo(1420,250,1700,330);x.lineTo(1700,420);x.fill();x.fillStyle='#1c8fc0';x.fillRect(0,386,LW,120);x.fillStyle='#ffffff90';for(let k=0;k<70;k++)x.fillRect(q()*LW,392+q()*50,20+q()*50,2.4);floor('#f7dfa6','#e0b870','#d1a55e55',0);y.fillStyle='#fff9';y.beginPath();for(let k=0;k<=LW;k+=30)y.lineTo(k,GY-44+Math.sin(k/60)*5);y.lineTo(LW,GY-54);y.lineTo(0,GY-54);y.fill();crowd(372,30);for(const X of[90,560,1160,1610]){y.strokeStyle='#8a5a34';y.lineWidth=20;y.beginPath();y.moveTo(X,440);y.quadraticCurveTo(X+30,300,X-16,176);y.stroke();for(let k=0;k<9;k++){const a=k*.72;y.strokeStyle=k%2?'#2f9e52':'#1f7f42';y.lineWidth=13;y.beginPath();y.moveTo(X-16,176);y.quadraticCurveTo(X-16+Math.cos(a)*62,146+Math.sin(a)*30,X-16+Math.cos(a)*112,196+Math.sin(a)*46);y.stroke()}}}
 if(i===2){sky('#7fb7b0','#cfe7da','#f3f3df');hill('#9cc7b8',190,170,400);hill('#77ab99',120,110,420);for(let k=0;k<70;k++){const X=q()*LW,w=5+q()*7;x.fillStyle=`hsl(${130+q()*20},34%,${34+q()*22}%)`;x.fillRect(X,0,w,440);x.fillStyle='#0002';for(let m=0;m<440;m+=44+q()*20)x.fillRect(X-1,m,w+2,3)}for(const[X,s]of[[850,1],[1420,.7]]){for(let k=0;k<3;k++){const w=(330-k*70)*s,Y=330-k*86*s;y.fillStyle='#8f2f28';y.fillRect(X-w/2+22,Y,w-44,104*s);y.fillStyle='#e8c872';for(let m=0;m<4;m++)y.fillRect(X-w/2+44+m*(w-80)/4,Y+22*s,20*s,48*s);roof(y,X,Y-40*s,w+30,40*s,'#28414a')}}floor('#a87a4e','#7a5232','#5a391f77');}
 if(i===3){sky('#070b26','#1c1f55','#5a2a78');for(let k=0;k<60;k++){x.fillStyle='#fff8';x.fillRect(q()*LW,q()*190,2,2)}for(let m=0;m<2;m++)for(let k=0;k<22;k++){const w=60+q()*50,h=(m?120:190)+q()*150,X=k*80+q()*20;x.fillStyle=m?'#141433':'#22235a';x.fillRect(X,440-h,w,h);for(let a=0;a<w/15-1;a++)for(let c=0;c<h/20;c++)if(q()>.55){x.fillStyle=pick(['#ffd98a','#8ae0ff','#ffd98a','#ff9de0'])+(m?'':'99');x.fillRect(X+7+a*14,448-h+c*20,7,9)}}y.fillStyle='#2c2b45';y.fillRect(0,372,LW,60);y.fillStyle='#403e63';y.fillRect(0,366,LW,9);for(const[X,t,c]of[[260,'체육관','#ff4d8d'],[850,'무술왕전','#40e0ff'],[1440,'떡볶이','#ffcf40']]){y.shadowColor=c;y.shadowBlur=24;y.strokeStyle=c;y.lineWidth=5;y.strokeRect(X-105,262,210,74);y.fillStyle=c;y.font='44px "Black Han Sans",Jua,sans-serif';y.textAlign='center';y.textBaseline='middle';y.fillText(t,X,301);y.shadowBlur=0;y.fillStyle='#191a30';y.fillRect(X-80,338,8,34);y.fillRect(X+72,338,8,34)}floor('#4a4a68','#2a2a42','#6d6ea055')}
 if(i===4){sky('#58a9e6','#b9e3f5','#f8f1d6');hill('#7db58a',130,200,390);hill('#5f9c72',70,130,410);for(const X of[180,620,1080,1520]){y.fillStyle='#d8b98a';y.fillRect(X-90,330,180,100);y.fillStyle='#b99a5a';y.beginPath();y.ellipse(X,332,130,46,0,PI,0);y.fill();y.fillStyle='#6b4a2f';y.fillRect(X-18,362,36,68)}for(let k=0;k<17;k++){y.strokeStyle='#fff';y.lineWidth=2;y.beginPath();y.moveTo(k*100,250);y.quadraticCurveTo(k*100+50,278,k*100+100,250);y.stroke();for(let m=0;m<4;m++){y.fillStyle=['#e8452f','#3a7bd6','#ffd24a','#2fa35a'][m];y.beginPath();y.moveTo(k*100+10+m*24,256+Math.sin((m+.5)/4*PI)*10);y.lineTo(k*100+26+m*24,256+Math.sin((m+.5)/4*PI)*10);y.lineTo(k*100+18+m*24,282);y.fill()}}crowd(368,40);floor('#e8cf98','#c9a666','#0000',0);y.strokeStyle='#c2412f';y.lineWidth=13;y.beginPath();y.ellipse(850,GY+30,700,62,0,0,7);y.stroke()}
 if(i===5){sky('#ff8f5a','#ffc27a','#fff0c4');sun(850,230,60,'#ffe08a');for(let k=0;k<9;k++){const X=90+k*190,h=150+(k%3)*70;x.fillStyle='#d9862f';x.beginPath();x.moveTo(X-70,430);x.quadraticCurveTo(X-52,430-h*.5,X-12,430-h);x.lineTo(X,360-h);x.lineTo(X+12,430-h);x.quadraticCurveTo(X+52,430-h*.5,X+70,430);x.fill();x.strokeStyle='#ffe0a0';x.lineWidth=3;for(let m=1;m<6;m++){x.beginPath();x.moveTo(X-64+m*8,430-m*h/7);x.lineTo(X+64-m*8,430-m*h/7);x.stroke()}}for(const X of[250,850,1450]){y.fillStyle='#b3261e';y.fillRect(X-150,322,300,108);y.fillStyle='#ffd24a';for(let k=0;k<7;k++)y.fillRect(X-146+k*46,322,9,108);roof(y,X,262,310,62,'#c4541f')}crowd(374,34);floor('#cf8f5a','#9a5a34','#7a432444')}
 if(i===6){sky('#0a0716','#2a1446','#6b2a6b');sun(850,210,88,'#e9c8ff');for(let k=0;k<90;k++){x.fillStyle='#fff9';x.fillRect(q()*LW,q()*300,1.6,1.6)}hill('#1c1030',210,150,430);hill('#120a22',110,90,440);for(const X of[330,1370]){y.fillStyle='#160d26';y.fillRect(X-14,210,28,220);y.fillRect(X-120,190,240,24);y.fillRect(X-100,232,200,14);y.fillRect(X-92,232,22,200);y.fillRect(X+70,232,22,200)}floor('#3b2a55','#1b1230','#8a5ac044')}
 return stg[i]=[a,b]}

/* ---------- 화면 ---------- */
let W=0,H=0,DP=1;function size(){DP=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DP;cv.height=H*DP}new ResizeObserver(size).observe(cv);
function draw(dt){if(!W)size();if(!W||!H)return;if(!G){C.setTransform(DP,0,0,DP,0,0);C.fillStyle='#1a1020';C.fillRect(0,0,W,H);return}
 const mx=(A.x+B.x)/2,ds=Math.abs(A.x-B.x),kmin=Math.max(H/520,W/1300);let kt=cl(W/(ds+(W<520?250:380)),kmin,H/255);const air=Math.max(A.y,B.y);if(air>10)kt=Math.max(kmin,Math.min(kt,H*.82/(air+165)));if(sup)kt=Math.min(H/215,kt*1.2);if(G.ph==='ko'&&G.win&&G.t>1.7)kt=H/235;
 const e=1-Math.exp(-(sup?14:5)*dt);cam.k=cam.k?lp(cam.k,kt,e):kt;const half=W/cam.k/2,lim=Math.max(0,LW/2-60-half);let tx=sup?sup.f.x:G.ph==='ko'&&G.win&&G.t>1.7?G.win.x:mx;cam.x=lp(cam.x,cl(tx,-Math.min(lim,WALL+90-half>0?WALL+90-half:0),Math.min(lim,WALL+90-half>0?WALL+90-half:0)),1-Math.exp(-(sup?14:9)*dt));
 const k=cam.k,gy=H*.86,sx=shake>0?(R()-.5)*shake:0,sy=shake>0?(R()-.5)*shake:0;shake=Math.max(0,shake-dt*42);
 const top=Math.max(A.y,B.y),lift=Math.max(0,top*k+180*k-gy)*.35;
 C.setTransform(DP,0,0,DP,sx*DP,(sy+lift)*DP);const[L0,L1]=stage(G.stage);
 const lay=(im,p)=>{C.drawImage(im,W/2-(LW/2+cam.x*p)*k,gy-GY*k,LW*k,LH*k)};C.fillStyle='#000';C.fillRect(-20,-220,W+40,H+400);
 if(lift>0||gy-GY*k>0){C.fillStyle=['#2c2358','#1f7fd6','#7fb7b0','#070b26','#58a9e6','#ff8f5a','#0a0716'][G.stage];C.fillRect(-20,-220,W+40,H)}
 lay(L0,.45);lay(L1,1);
 C.save();C.translate(W/2,gy);C.scale(k,k);C.translate(-cam.x,0);
 if(sup){C.fillStyle='#08030fd9';C.fillRect(cam.x-half*2,-900,half*4,1400);C.save();C.translate(sup.f.x,-90);C.globalAlpha=.55;const u=.85-sup.t;for(let i=0;i<26;i++){const a=i*.2417*PI+u*.6;C.fillStyle=i%2?'#ffcf40':'#ff5a3a';C.beginPath();C.moveTo(Math.cos(a)*(60+u*40),Math.sin(a)*(60+u*40));C.lineTo(Math.cos(a-.035)*900,Math.sin(a-.035)*900);C.lineTo(Math.cos(a+.035)*900,Math.sin(a+.035)*900);C.fill()}C.restore()}
 for(const f of[A,B]){const s=1-Math.min(.6,f.y/300);C.fillStyle='#0006';C.beginPath();C.ellipse(f.x,5,40*f.c.sz*s*(f.st==='lie'?1.5:1),8*s,0,0,7);C.fill()}
 const back=A.st==='atk'||A.st==='toss'?B:A,front=opp(back);
 for(const g of aft){C.globalAlpha=g.t*1.6;C.save();C.translate(g.x,-g.y);C.filter=g.c;drawF(C,g.f);C.restore()}C.globalAlpha=1;C.filter='none';
 for(const f of[back,front]){if(f.mt>=100||f.c.glow){C.save();C.translate(f.x,-f.y-70*f.c.sz);const g=C.createRadialGradient(0,0,10,0,0,88);g.addColorStop(0,(f.c.glow||'#ffcf40')+(f.mt>=100?'66':'33'));g.addColorStop(1,'#0000');C.fillStyle=g;C.fillRect(-90,-90,180,180);C.restore()}C.save();C.translate(f.x+(f.hurt>0?(R()-.5)*7:0),-f.y);drawF(C,f);C.restore();
  if(f.trail.length>2&&f.mv){C.save();C.lineCap='round';C.lineJoin='round';const w=f.mv.heavy||f.mv.u?17:9;for(let i=1;i<f.trail.length;i++){const q=i/f.trail.length;C.strokeStyle=f.mv.u||f.mv.up?`rgba(255,190,60,${q*.75})`:`rgba(255,255,255,${q*.6})`;C.lineWidth=w*q;C.beginPath();C.moveTo(f.trail[i-1][0],-f.trail[i-1][1]);C.lineTo(f.trail[i][0],-f.trail[i][1]);C.stroke()}C.restore()}}
 for(const s of shots){C.save();C.translate(s.x,-s.y);const g=C.createRadialGradient(0,0,2,0,0,s.r*2.3);g.addColorStop(0,'#fff');g.addColorStop(.35,s.c);g.addColorStop(1,'#0000');C.fillStyle=g;C.fillRect(-s.r*2.4,-s.r*2.4,s.r*4.8,s.r*4.8);C.strokeStyle='#fff';C.lineWidth=2.5;for(let i=0;i<3;i++){C.beginPath();C.arc(0,0,s.r*(.7+i*.18),s.t*14+i*2,s.t*14+i*2+1.7);C.stroke()}C.fillStyle=s.c+'66';for(let i=1;i<6;i++){C.beginPath();C.arc(-Math.sign(s.vx)*i*s.r*.62,Math.sin(s.t*30+i)*4,s.r*(1-i*.15),0,7);C.fill()}C.restore()}
 for(const p of fx){const q=p.t/p.m;C.globalAlpha=Math.min(1,q*1.6);if(p.k==='p'){C.strokeStyle=p.c;C.lineWidth=3.2*q+.6;C.beginPath();C.moveTo(p.x,-p.y);C.lineTo(p.x-p.vx*.032,-(p.y-p.vy*.032));C.stroke()}else if(p.k==='d'){C.fillStyle='#e9dcc6';C.beginPath();C.arc(p.x,-p.y,(1-q)*13+4,0,7);C.globalAlpha=q*.5;C.fill()}else if(p.k==='s'){C.save();C.translate(p.x,-p.y);C.rotate(p.a);const r=(p.b?64:36)*(1.25-q*.6);for(const[c,z]of[['#ff8a1f',1],['#ffe27a',.74],['#fff',.46]]){C.fillStyle=c;C.beginPath();for(let i=0;i<16;i++){const a=i/16*PI*2,d=(i%2?.36:i%4?.8:1.12)*r*z;C.lineTo(Math.cos(a)*d,Math.sin(a)*d)}C.fill()}C.restore()}else if(p.k==='g'){C.strokeStyle='#7fd4ff';C.lineWidth=6*q;C.beginPath();C.arc(p.x,-p.y,16+(1-q)*36,0,7);C.stroke();C.fillStyle='#bfeaff66';C.beginPath();C.arc(p.x,-p.y,20*q,0,7);C.fill()}}C.globalAlpha=1;
 C.textAlign='center';C.lineJoin='round';for(const t of txt){C.globalAlpha=Math.min(1,t.t*3);C.font=`${t.z}px "Black Han Sans",Jua,sans-serif`;C.lineWidth=6;C.strokeStyle='#1b1220';C.strokeText(t.s,t.x,-t.y);C.fillStyle=t.c;C.fillText(t.s,t.x,-t.y)}C.globalAlpha=1;C.restore();
 C.setTransform(DP,0,0,DP,0,0);if(flash>0){C.fillStyle=`rgba(255,255,255,${flash*3})`;C.fillRect(0,0,W,H)}hudDraw()}
function hudDraw(){const s=cl(W/900,.52,1.15),bw=W/2-46*s-10,bh=22*s+3,y=12*s+2;
 for(const f of[A,B]){const L=f===A,x0=L?10:W-10-bw,p=f.hp/f.c.hp,q=f.shp/f.c.hp;C.fillStyle='#1b1220';C.beginPath();C.roundRect(x0-3,y-3,bw+6,bh+6,5);C.fill();C.fillStyle='#4b1a22';C.fillRect(x0,y,bw,bh);const bar=(v,c)=>{C.fillStyle=c;C.fillRect(L?x0+bw*(1-v):x0,y,bw*v,bh)};bar(q,'#fff');const g=C.createLinearGradient(0,y,0,y+bh);p>.3?(g.addColorStop(0,'#ffe96a'),g.addColorStop(1,'#f0a01c')):(g.addColorStop(0,T*6%2<1?'#ff8f7a':'#ff5a4a'),g.addColorStop(1,'#c41e2e'));bar(p,g);C.fillStyle='#ffffff50';C.fillRect(L?x0+bw*(1-p):x0,y+2,bw*p,bh*.26);
  C.font=`${Math.round(19*s+3)}px "Black Han Sans",Jua,sans-serif`;C.textBaseline='top';C.textAlign=L?'left':'right';C.lineWidth=4;C.strokeStyle='#1b1220';const nx=L?x0:x0+bw,ny=y+bh+7;const nm=f.c.n+(mode==='two'?(L?' 1P':' 2P'):'');C.strokeText(nm,nx,ny);C.fillStyle='#fff';C.fillText(nm,nx,ny);
  for(let i=0;i<2;i++){const X=L?x0+bw-10*s-i*24*s:x0+10*s+i*24*s;C.beginPath();C.arc(X,ny+9*s+2,8*s+1,0,7);C.fillStyle=f.w>i?'#ff3b3b':'#0008';C.fill();C.strokeStyle='#ffd24a';C.lineWidth=2;C.stroke()}
  const mw=bw*.62,mh=9*s+3,my=H-mh-10,X0=L?10:W-10-mw,rd=f.mt>=100;C.fillStyle='#1b1220';C.fillRect(X0-2,my-2,mw+4,mh+4);C.fillStyle=rd?(T*8%2<1?'#fff3a0':'#ff5a3a'):'#36a3ff';C.fillRect(L?X0:X0+mw*(1-f.mt/100),my,mw*f.mt/100,mh);if(rd){C.font=`${Math.round(15*s+4)}px "Black Han Sans",Jua,sans-serif`;C.textBaseline='bottom';C.strokeText('필살기!',L?X0:X0+mw,my-3);C.fillStyle='#ffd24a';C.fillText('필살기!',L?X0:X0+mw,my-3)}
  if(f.combo>1){C.textBaseline='middle';C.font=`${Math.round(38*s+8)}px "Black Han Sans",Jua,sans-serif`;const X=L?18:W-18,Y=H*.36;C.lineWidth=7;C.strokeText(f.combo,X,Y);C.fillStyle='#ffd24a';C.fillText(f.combo,X,Y);C.font=`${Math.round(17*s+5)}px "Black Han Sans",Jua,sans-serif`;const w=(34*s+8)*(''+f.combo).length*.62+8;C.strokeText('연속!',L?X+w:X-w,Y+6);C.fillStyle='#fff';C.fillText('연속!',L?X+w:X-w,Y+6)}}
 C.textAlign='center';C.textBaseline='top';C.font=`${Math.round(36*s+4)}px "Black Han Sans",Jua,sans-serif`;C.lineWidth=6;C.strokeStyle='#1b1220';const tt=Math.ceil(G.time);C.strokeText(tt,W/2,y-3);C.fillStyle=tt<=10?'#ff5a4a':'#fff';C.fillText(tt,W/2,y-3);
 if(mode==='cup'){C.font=`${Math.round(13*s+4)}px Jua,sans-serif`;C.lineWidth=4;C.strokeText(`${G.no+1}/7 · ${G.score.toLocaleString()}점`,W/2,y+38*s+7);C.fillStyle='#ffe9a8';C.fillText(`${G.no+1}/7 · ${G.score.toLocaleString()}점`,W/2,y+38*s+7)}
 C.textBaseline='middle';if(big&&!sup){const u=big.m-big.d,z=u<.12?lp(2.6,1,u/.12):1,al=Math.min(1,big.d*5);C.save();C.globalAlpha=al;C.translate(W/2,H*.34);C.scale(z,z);C.font=`${Math.round(Math.min(W*.13,H*.24)*Math.min(1.3,big.s))}px "Black Han Sans",Jua,sans-serif`;C.lineWidth=14;C.strokeStyle='#1b1220';C.strokeText(big.t,0,0);const g=C.createLinearGradient(0,-40,0,40);g.addColorStop(0,'#fff3a0');g.addColorStop(.5,'#ffb02e');g.addColorStop(1,'#ff4a2e');C.fillStyle=g;C.fillText(big.t,0,0);C.restore()}
 if(sup){const u=.85-sup.t,z=cl(u/.14,0,1),L=sup.f===A;C.save();C.globalAlpha=Math.min(1,sup.t*6);C.fillStyle='#d4143c';C.beginPath();const Y=H*.8;C.moveTo(0,Y-34*s-6);C.lineTo(W*z,Y-44*s-8);C.lineTo(W*z,Y+30*s+6);C.lineTo(0,Y+40*s+8);C.fill();C.font=`${Math.round(Math.min(W*.085,50))}px "Black Han Sans",Jua,sans-serif`;C.lineWidth=8;C.strokeStyle='#1b1220';const X=W/2+(L?-1:1)*(1-z)*W*.6;C.strokeText(sup.f.c.un+'!!',X,Y);C.fillStyle='#fff3a0';C.fillText(sup.f.c.un+'!!',X,Y);C.restore()}
 const bu=$('bU'),rd=A.mt>=100;if(bu._r!==rd){bu._r=rd;bu.classList.toggle('rdy',rd)}}
let last=0,acc=0;const TS=1/90;
function advance(dt){/* 멈칫·느린 화면·필살기 정지 */
 flash=Math.max(0,flash-dt);for(const p of fx){p.t-=dt;if(p.vx!=null){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.93;p.vy=p.k==='p'?p.vy*.93-260*dt:p.vy*.95}}fx=fx.filter(p=>p.t>0);for(const t of txt){t.t-=dt;t.y+=26*dt}txt=txt.filter(t=>t.t>0);for(const g of aft)g.t-=dt;aft=aft.filter(g=>g.t>0);
 if(sup){sup.t-=dt;const f=sup.f;f.fr=P.ball0;const e=1-Math.exp(-18*dt);for(let i=0;i<11;i++)f.ps[i]+=(f.fr[i]-f.ps[i])*e;if(sup.t<=0){sup=null;flash=.12}return}
 if(stop>0){stop-=dt;return}
 let d=dt;if(slow>0){slow-=dt;d*=.28}acc+=d;let n=0;while(acc>=TS&&n++<8){acc-=TS;step(TS);if(phase!=='fight'){acc=0;break}if(stop>0||sup){acc=0;break}}
 for(const f of[A,B])if(f.ghost>0||f.st==='atk'&&f.mv&&f.mv.u)if(R()<dt*34)aft.push({f:{...f,ps:f.ps.slice()},x:f.x,y:f.y,t:.26,c:f.mv&&f.mv.u?'sepia(1) saturate(6) hue-rotate(-20deg)':'brightness(1.6) saturate(.3)'})}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(phase==='fight'&&!paused){advance(dt);music(dt)}if(G)draw(paused?0:dt);requestAnimationFrame(loop)}
window.__ft={set ladder(v){ladder=v},get A(){return A},get B(){return B},get G(){return G},get phase(){return phase},set mode(m){mode=m},go(a,b,m,l){mode=m||'watch';sel=a;sel2=b;audio();G=null;newMatch(a,b,true,true,l==null?5:l,0);show(null)},press:(f,b)=>f.buf.push({b,t:.2}),adv(s){for(let i=0;i<s*60&&phase==='fight';i++)advance(1/60)},draw,setStage(i){G.stage=i},set sup(v){},P,F,joints};
home();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{for(const k in stg)delete stg[k]});requestAnimationFrame(loop);
}

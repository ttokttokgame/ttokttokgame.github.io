/* 땅속 광부 대작전 — 드릴차를 타고 파고 내려가 광물을 캐고 장비를 키우는 게임. 인물·그림은 모두 이 게임을 위해 새로 만든 것 */
{
const $=i=>document.getElementById(i);
const cv=$('cv'),cx=cv.getContext('2d'),wrap=$('wrap');
const COLS=21,ROWS=200,M=20,MID=10;
// 0 빈칸 1 흙(층별) 2 바위 3 가스 4 용암 5 보물 6 심장 10+ 광물
const LAYERS=[
 {n:'흙',to:15,h:1,c:'#9a6638',d:'#7d4f28',l:'#b98350',bg:'#4b2f1b'},
 {n:'퇴적암층',to:45,h:1.8,c:'#b08a4e',d:'#8d6b38',l:'#d0ab6c',bg:'#4d3b20'},
 {n:'석회암층',to:80,h:3.2,c:'#8f9aa0',d:'#707b82',l:'#b6c0c4',bg:'#333b41'},
 {n:'변성암층',to:120,h:5.4,c:'#5f7f86',d:'#48646b',l:'#84a5aa',bg:'#1f3036'},
 {n:'화강암층',to:160,h:8.6,c:'#8a5f72',d:'#6c4759',l:'#b08296',bg:'#33202b'},
 {n:'뜨거운 현무암층',to:201,h:12.5,c:'#4a4250',d:'#362f3c',l:'#6c6274',bg:'#2a1016'},
];
const layerOf=r=>{for(let i=0;i<6;i++)if(r<LAYERS[i].to)return i;return 5};
const ORES=[
 {n:'석탄',v:12,a:1,b:62,w:6,c:'#23232b',l:'#5c5c6c'},
 {n:'구리',v:28,a:5,b:92,w:4.5,c:'#d9713a',l:'#ffb07c'},
 {n:'철',v:48,a:16,b:122,w:4.2,c:'#b9402e',l:'#f08a6c'},
 {n:'은',v:105,a:36,b:155,w:3.6,c:'#d5dee6',l:'#ffffff'},
 {n:'금',v:240,a:62,b:188,w:3.2,c:'#ffc12e',l:'#fff0a8'},
 {n:'루비',v:520,a:92,b:200,w:2.6,c:'#e8274f',l:'#ff9db2'},
 {n:'에메랄드',v:900,a:116,b:200,w:2.3,c:'#1fc27a',l:'#a5ffd6'},
 {n:'다이아몬드',v:1900,a:142,b:200,w:2,c:'#7fe3ff',l:'#ffffff'},
];
const FINDS=[
 ['🏺','빗살무늬토기',1,'신석기 시대 사람들이 쓰던 그릇이에요. 겉에 빗으로 그은 듯한 무늬가 있어요.'],
 ['🪨','고인돌 조각',1,'고인돌은 청동기 시대의 무덤이에요. 고창·화순·강화 고인돌은 세계유산이에요.'],
 ['🪙','상평통보',1,'조선 시대에 널리 쓰인 엽전이에요. 가운데 네모난 구멍에 끈을 꿰었어요.'],
 ['🌱','지렁이 굴',1,'지렁이가 흙을 먹고 다니면 흙에 공기가 통해서 식물이 잘 자라요.'],
 ['🐚','조개 화석',2,'산에서 조개 화석이 나오면 그곳이 옛날에는 바다였다는 뜻이에요.'],
 ['🐌','암모나이트',2,'공룡과 같은 때 바다에 살던 동물이에요. 돌돌 말린 껍데기가 화석으로 남았어요.'],
 ['🪲','삼엽충',2,'고생대 바다에 살던 동물이에요. 삼엽충이 나온 땅은 고생대에 생긴 땅이에요.'],
 ['🌿','고사리 화석',2,'석탄은 아주 오래전 식물이 땅에 묻혀 눌리고 데워져서 만들어졌어요.'],
 ['🦴','공룡 발자국',2,'우리나라 남해안에는 공룡 발자국 화석이 아주 많이 남아 있어요.'],
 ['🗿','종유석',3,'석회 동굴 천장에 고드름처럼 자라요. 아주 천천히 자라서 만지면 안 돼요.'],
 ['🦇','동굴 박쥐',3,'박쥐는 소리를 내고 되돌아오는 메아리를 들어서 어둠 속에서도 날아요.'],
 ['💧','지하수',3,'빗물이 땅속으로 스며들어 고인 물이에요. 우물과 샘물이 바로 지하수예요.'],
 ['⬜','대리석',4,'석회암이 땅속 열과 누르는 힘을 받아 바뀐 돌이에요. 조각상과 건물에 써요.'],
 ['🧱','편마암',4,'줄무늬가 또렷한 변성암이에요. 땅속에서 세게 눌려 광물이 줄지어 늘어섰어요.'],
 ['🧭','자철석',4,'자석에 달라붙는 돌이에요. 옛날 나침반 바늘도 이 돌로 만들었어요.'],
 ['🔮','자수정',5,'보랏빛 석영이에요. 우리나라 울산 언양 자수정이 예로부터 유명해요.'],
 ['⏱️','석영',5,'석영에 전기를 흘리면 아주 고르게 떨려요. 그래서 시계 속에 들어가요.'],
 ['♨️','온천수',5,'땅속으로 1km 내려갈 때마다 온도가 25~30도쯤 올라요. 그 열로 물이 데워져요.'],
 ['🌋','마그마 방울',6,'땅속에서 돌이 녹은 것이 마그마, 땅 위로 나온 것이 용암이에요.'],
 ['🫒','감람석',6,'지구 맨틀에 많은 초록빛 광물이에요. 맑고 예쁜 것은 페리도트라는 보석이에요.'],
];
const MILES=[[28,'롯데월드타워 높이(555m)만큼 내려왔어요!'],[42,'부르즈 할리파 높이(828m)만큼 내려왔어요!'],[98,'한라산 높이(1,947m)만큼 내려왔어요!'],[138,'백두산 높이(2,744m)만큼 내려왔어요!'],[189,'후지산 높이(3,776m)만큼 내려왔어요!']];
const UP={
 drill:{n:'드릴',e:'🔩',d:'더 빨리 파요',v:[1,1.6,2.4,3.6,5.2,7.4,10],c:[90,320,1000,3200,9000,24000]},
 tank:{n:'연료통',e:'⛽',d:'더 오래 있어요',v:[45,65,90,120,155,200,260],c:[70,240,760,2400,7000,18000]},
 bag:{n:'화물칸',e:'📦',d:'더 많이 실어요',v:[8,12,18,26,36,50,70],c:[60,220,700,2200,6500,17000]},
 eng:{n:'프로펠러',e:'🌀',d:'빨리 올라가요',v:[5.5,6.8,8.2,9.8,11.6,13.6,16],c:[60,200,650,2000,6000,15000]},
 cool:{n:'냉각 장갑',e:'🧊',d:'뜨거운 곳을 견뎌요',v:[45,58,72,86,100,112,125],c:[80,260,800,2600,7500,19000]},
 lamp:{n:'전등',e:'💡',d:'더 멀리 보여요',v:[2.7,3.3,4,4.8,5.7,6.8,8.2],c:[50,180,560,1700,5000,13000]},
};
const ITEMS={bomb:{n:'다이너마이트',e:'🧨',d:'바위까지 펑! 둘레를 뚫어요',c:60},rope:{n:'구조 풍선',e:'🎈',d:'바로 땅 위로 돌아가요',c:80}};
const ST=[50,100,150];
const store={get(k,d){try{const v=localStorage.getItem('digger-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('digger-'+k,JSON.stringify(v))}catch(e){}}};
let found=store.get('found',[]),G=null,grid,seenM;
const lv=k=>UP[k].v[G.u[k]],won=n=>n.toLocaleString()+'원';

let W=0,H=0,TS=42,spr={};
function resize(){const d=Math.min(2,devicePixelRatio||1);W=wrap.clientWidth;H=wrap.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);TS=Math.max(34,Math.min(W/8.6,H/11));spr={};draw()}

// ---------- 땅 만들기 ----------
function makeWorld(){
  grid=[];const R=Math.random;
  for(let r=0;r<ROWS;r++){const row=[];for(let c=0;c<COLS;c++){
    let t=1;const x=R();const L=layerOf(r);
    const ore=.13+Math.min(.07,r/2200);
    if(r>0&&x<ore){const pool=ORES.map((o,i)=>({i,w:r>=o.a&&r<=o.b?o.w*Math.min(1,(r-o.a+3)/12)*(r>o.b-25?.5:1)*(1+i*.1):0}));let s=pool.reduce((a,p)=>a+p.w,0),y=R()*s;for(const p of pool){y-=p.w;if(y<=0){t=10+p.i;break}}}
    else if(r>18&&x<ore+.035+r/6000)t=2;
    else if(r>45&&x<ore+.07+r/6000&&R()<.4)t=3;
    else if(r>122&&x>1-.03-(r-122)/1500)t=4;
    row.push(t)}grid.push(row)}
  // 석회암 동굴
  for(let k=0;k<9;k++){let c=1+Math.floor(R()*16),r=47+Math.floor(R()*30);for(let i=0;i<5+R()*8;i++){for(let a=0;a<2;a++)if(grid[r+a]&&c<COLS)grid[r+a][c]=0;c+=1;if(R()<.4)r+=R()<.5?-1:1;r=Math.max(46,Math.min(78,r))}}
  // 광맥: 같은 광물이 뭉친 곳
  for(let k=0;k<60;k++){const r=4+Math.floor(R()*188),ok=ORES.map((o,i)=>i).filter(i=>r>=ORES[i].a+3&&r<=ORES[i].b),i=ok[Math.floor(R()*ok.length)];if(i==null)continue;let c=Math.floor(R()*COLS),q=r;for(let n=0;n<4;n++){if(grid[q]&&grid[q][c])grid[q][c]=10+i;if(R()<.5)c=Math.max(0,Math.min(COLS-1,c+(R()<.5?-1:1)));else q=Math.min(196,q+1)}}
  // 보물
  const lo=[2,16,46,81,121,161],hi=[14,44,79,119,159,194];
  for(let L=0;L<6;L++)for(let k=0;k<(L?4:3);k++)grid[lo[L]+Math.floor(R()*(hi[L]-lo[L]))][Math.floor(R()*COLS)]=5;
  // 정거장과 심장
  for(const s of ST)for(let r=s-1;r<=s;r++)for(let c=MID-2;c<=MID+2;c++)grid[r][c]=0;
  for(const s of ST)for(let c=MID-2;c<=MID+2;c++)if(grid[s+1][c]!==1)grid[s+1][c]=1;
  for(let c=MID-2;c<=MID+2;c++){grid[197][c]=0;grid[196][c]=0;grid[198][c]=6;grid[199][c]=6}
  // 첫걸음은 쉽게
  grid[1][MID]=10;grid[2][MID-1]=10;grid[3][MID]=11;grid[2][MID+1]=10;
}
const at=(c,r)=>c<0||c>=COLS?99:r<0?0:r>=ROWS?99:grid[r][c];
const enc=()=>grid.map(r=>r.map(v=>v.toString(36)).join('').replace(/i/g,'i')).join('');
function dec(s){if(!s||s.length<COLS*ROWS)return false;grid=[];for(let r=0;r<ROWS;r++)grid.push([...s.slice(r*COLS,r*COLS+COLS)].map(v=>parseInt(v,36)));return true}
function save(){store.set('save',{...G,x:undefined,g:enc()})}
function fresh(mine=1){G={money:0,total:G?G.total:0,mine,best:0,u:{drill:0,tank:0,bag:0,eng:0,cool:0,lamp:0},it:{bomb:1,rope:1},st:[],cargo:{},ml:0,dives:0};makeWorld();save()}
function load(){const s=store.get('save',null);if(s&&s.u&&dec(s.g)){G=s;delete G.g;return true}return false}
const cargoN=()=>Object.values(G.cargo).reduce((a,b)=>a+b,0);
const mul=()=>1+(G.mine-1)*.5;

// ---------- 소리 ----------
let ac=null,mute=store.get('mute',false);
function snd(f,d,type='square',v=.05,slide=0){if(!ac||mute)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),ac.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function noise(d,f0,v){if(!ac||mute)return;try{const n=ac.sampleRate*d,b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=f0;s.buffer=b;g.gain.value=v;s.connect(f).connect(g).connect(ac.destination);s.start()}catch(e){}}

// ---------- 조작 ----------
const joy={on:false,id:null,sx:0,sy:0,x:0,y:0},keys={};
const rc=()=>cv.getBoundingClientRect();
cv.addEventListener('pointerdown',e=>{if(!running||paused)return;e.preventDefault();const r=rc();joy.on=true;joy.id=e.pointerId;joy.sx=joy.x=e.clientX-r.left;joy.sy=joy.y=e.clientY-r.top;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
addEventListener('pointermove',e=>{if(joy.on&&e.pointerId===joy.id){const r=rc();joy.x=e.clientX-r.left;joy.y=e.clientY-r.top;const dx=joy.x-joy.sx,dy=joy.y-joy.sy,l=Math.hypot(dx,dy);if(l>62){joy.sx+=dx*(1-62/l);joy.sy+=dy*(1-62/l)}}});
const pu=e=>{if(e.pointerId===joy.id)joy.on=false};addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(running&&!paused&&/^arrow|^ $/.test(k))e.preventDefault();keys[k]=1;if(running&&!paused&&!e.repeat){if(k==='1'||k===' ')useBomb();if(k==='2')useRope()}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;joy.on=false});
function input(){let x=0,y=0;if(joy.on){const dx=joy.x-joy.sx,dy=joy.y-joy.sy,l=Math.hypot(dx,dy);if(l>12){const a=dx/l,b=dy/l;if(Math.abs(a)>.42)x=Math.sign(a);if(b<-.38)y=-1;else if(b>.72){y=1;x=0}}}
  if(keys.arrowleft||keys.a)x=-1;if(keys.arrowright||keys.d)x=1;if(keys.arrowup||keys.w)y=-1;if(keys.arrowdown||keys.s){y=1;x=0}return{x,y}}

// ---------- 놀이 ----------
let running=false,paused=false,last=0,P,parts=[],texts=[],shake=0,time=0,camX=0,camY=0,warn=0,armed=false,home=-1;
const R=.36; // 반지름(칸)
function place(st){ // st -1 땅 위, 0.. 정거장
  const y=st<0?-R-.02:ST[st]+1-R-.02;P={x:MID+.5,y,vx:0,vy:0,dir:1,face:'d',dig:null,hp:100,fuel:lv('tank'),fly:0,ph:0,hurt:0,gr:true};home=st;armed=false;camX=P.x;camY=P.y;joy.on=false;warn=0}
const solid=(c,r)=>at(c,r)!==0;
function hitX(x,y){return solid(Math.floor(x),Math.floor(y-R+.06))||solid(Math.floor(x),Math.floor(y+R-.06))}
function hitY(x,y){return solid(Math.floor(x-R+.06),Math.floor(y))||solid(Math.floor(x+R-.06),Math.floor(y))}
function burst(x,y,n,cs,sp=5,s=4){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*sp,vy:(Math.random()-.7)*sp,t:.4+Math.random()*.4,c:cs[i%cs.length],s:s*(.5+Math.random())})}
const say=(s,c='#fff',big=0)=>texts.push({x:P.x,y:P.y-.7,t:big?1.7:1.1,s,c,big});
function hurt(n,why){P.hp-=n;P.hurt=.35;shake=.25;say('-'+n,'#ff8a7a');P.why=why}
const digTime=r=>Math.max(.09,.44*LAYERS[layerOf(r)].h*(1+(G.mine-1)*.15)/lv('drill'));
function tryDig(dc,dr){const c=Math.floor(P.x)+dc,r=Math.floor(P.y)+dr,t=at(c,r);if(t===0||t===99){if(t===99)P.face=dc?'s':'d';return}
  if(t===2){P.face=dc?'s':'d';if(!P.clank||time-P.clank>.5){P.clank=time;snd(210,.08,'square',.05);snd(330,.05,'square',.03);if(!G.tip){G.tip=1;toast('🪨 <b>단단한 바위</b><br>드릴로는 못 뚫어요. 돌아가거나 🧨로 터뜨리세요.')}}return}
  P.face=dc?'s':'d';P.dig={c,r,t,x0:P.x,y0:P.y,k:0,d:digTime(r)*(t>=10?1.15:1)};P.vx=P.vy=0}
function finish(){const{c,r,t}=P.dig;P.x=c+.5;P.y=r+1-R-.02;P.dig=null;P.vy=0;grid[r][c]=0;take(c,r,t);
  const m=r+1;if(m>G.best){G.best=m;while(G.ml<MILES.length&&m>=MILES[G.ml][0]){toast('📏 <b>'+(m*M).toLocaleString()+'m</b><br>'+MILES[G.ml][1]);G.ml++}}}
function take(c,r,t){const L=LAYERS[layerOf(r)];burst(c+.5,r+.5,7,[L.c,L.l,L.d]);
  if(t>=10){const o=ORES[t-10];if(cargoN()>=lv('bag')){say('화물칸이 가득!','#ffd23c');snd(160,.15,'square',.05,-40);if(!P.full){P.full=1;toast('📦 <b>화물칸이 가득 찼어요</b><br>위로 올라가서 팔면 더 큰 화물칸을 살 수 있어요.')}}
    else{G.cargo[t-10]=(G.cargo[t-10]||0)+1;say('+'+o.n,t===10?'#e2e3ee':o.l);burst(c+.5,r+.5,8,[o.c,o.l],6);const f=440+70*(t-10);snd(f,.1,'triangle',.07);setTimeout(()=>snd(f*1.5,.16,'triangle',.06),70)}}
  else if(t===3){noise(.5,600,.4);burst(c+.5,r+.5,30,['#ffd23c','#ff7a2e','#fff3b0'],12,6);blast(c,r,1,1);hurt(22,'가스 폭발');if(!G.gas){G.gas=1;toast('💥 <b>가스 주머니!</b><br>초록 거품이 보이는 흙은 피하세요. 옛날 광부들은 가스를 먼저 느끼는 카나리아를 데리고 다녔어요.')}}
  else if(t===4){hurt(28,'용암');burst(c+.5,r+.5,20,['#ff5a1e','#ffc12e'],8,5);noise(.4,900,.2)}
  else if(t===5)treasure(layerOf(r)+1);
  else if(t===6)win()}
function blast(c0,r0,rad,soft){for(let r=r0-rad;r<=r0+rad;r++)for(let c=c0-rad;c<=c0+rad;c++){const t=at(c,r);if(t===0||t===99||t===6||t===5||r<0)continue;if(soft&&t!==1)continue;grid[r][c]=0;if(!soft){if(t>=10&&cargoN()<lv('bag'))G.cargo[t-10]=(G.cargo[t-10]||0)+1;const L=LAYERS[layerOf(r)];burst(c+.5,r+.5,4,[L.c,'#ffb347'],9,5)}}}
function useBomb(){if(!running||paused||P.dig||P.y<0)return;if(!G.it.bomb){say('다이너마이트가 없어요');return}G.it.bomb--;blast(Math.floor(P.x),Math.floor(P.y),2,0);noise(.6,800,.5);shake=.45;burst(P.x,P.y,40,['#ffd23c','#ff7a2e','#fff'],16,7);say('펑!','#ffd23c',1);hud()}
function useRope(){if(!running||paused||P.dig||P.y<0)return;if(!G.it.rope){say('구조 풍선이 없어요');return}G.it.rope--;snd(400,.6,'triangle',.07,900);home=-1;P.y=-1.5;P.x=MID+.5;P.vy=0;arrive(-1)}
function treasure(L){const all=FINDS.map((_,i)=>i).filter(i=>FINDS[i][2]===L),left=all.filter(i=>!found.includes(i)),i=(left.length?left:all)[Math.floor(Math.random()*(left.length||all.length))],nw=!found.includes(i);
  if(nw){found.push(i);store.set('found',found)}const g=Math.round([60,200,600,1800,4500,10000][L-1]*mul());G.money+=g;G.total+=g;const[e,n,,d]=FINDS[i];
  toast(`${e} <b>${nw?'새 보물: ':''}${n}</b> (${found.length}/${FINDS.length})<br>${d}<em>박물관에서 ${won(g)}을 받았어요</em>`,6500);burst(P.x,P.y,26,['#ffd23c','#fff','#ffe98a'],9,5);[660,880,1100,1320].forEach((f,k)=>setTimeout(()=>snd(f,.16,'triangle',.06),k*85))}
let toastT=0;function toast(h,ms=4600){$('toast').innerHTML=h;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),ms)}
const tempAt=y=>Math.round(15+Math.max(0,y)*M/1000*25);

function update(dt){time+=dt;P.ph+=dt;P.hurt=Math.max(0,P.hurt-dt);shake=Math.max(0,shake-dt);
  const k=input();let use=.35;
  if(P.dig){const d=P.dig;d.k+=dt/d.d;use=1.25;const e=Math.min(1,d.k);P.x=d.x0+(d.c+.5-d.x0)*e;P.y=d.y0+(d.r+1-R-.02-d.y0)*e;
    P.tick=(P.tick||0)-dt;if(P.tick<=0){P.tick=.07;noise(.05,500+lv('drill')*120,.09);const L=LAYERS[layerOf(d.r)],o=d.t>=10?ORES[d.t-10]:null;burst(d.c===Math.floor(d.x0)?P.x:P.x+P.dir*.45,d.c===Math.floor(d.x0)?P.y+.4:P.y,2,[o?o.l:L.l,L.d],5,3)}
    if(d.k>=1)finish();if(!running||paused)return}
  else{
    if(k.x)P.dir=k.x;const sp=4.6+G.u.eng*.35;P.vx+=(k.x*sp-P.vx)*Math.min(1,dt*12);
    if(k.y<0){P.vy+=(-lv('eng')-P.vy)*Math.min(1,dt*5);P.fly=Math.min(1,P.fly+dt*6);use=1;P.face='s'}else{P.vy=Math.min(13,P.vy+26*dt);P.fly=Math.max(0,P.fly-dt*4)}
    if(k.x&&use<.8)use=.7;
    let nx=P.x+P.vx*dt,blk=0;nx=Math.max(R,Math.min(COLS-R,nx));if(P.vx&&hitX(nx+Math.sign(P.vx)*R,P.y)){blk=1;const c=Math.floor(nx+Math.sign(P.vx)*R);nx=P.vx>0?c-R-.001:c+1+R+.001;P.vx=0}P.x=nx;
    let ny=P.y+P.vy*dt;P.gr=false;if(P.vy>0&&hitY(P.x,ny+R)){ny=Math.floor(ny+R)-R-.02;if(P.vy>7)noise(.12,300,.15);P.vy=0;P.gr=true}else if(P.vy<0&&hitY(P.x,ny-R)){ny=Math.floor(ny-R)+1+R+.001;P.vy=0;
      // 좁은 굴 입구에 살짝 걸렸을 때 밀어 넣기
      const c=Math.floor(P.x),off=P.x-(c+.5);const up=Math.floor(ny-R-.1),row=Math.floor(ny);if(!solid(c,up))P.x-=Math.sign(off)*Math.min(Math.abs(off),5*dt);else if(!k.x)for(const n of[1,2,3,4]){const o=[off<0?-1:1,off<0?1:-1].find(q=>{for(let j=1;j<=n;j++)if(solid(c+q*j,row))return false;return !solid(c+q*n,up)});if(o){P.x+=o*5*dt;if(hitX(P.x+o*R,ny))P.x-=o*5*dt;P.dir=o;break}}}
    P.y=Math.max(-5,ny);
    if(P.gr){if(k.y>0){const c=Math.floor(P.x);if(solid(c,Math.floor(P.y)+1))tryDig(0,1);else P.x+=(c+.5-P.x)*Math.min(1,dt*14)}
      else if(k.x&&blk&&P.y>0){tryDig(k.x,0)}}
    else if(k.y>0){const c=Math.floor(P.x);P.x+=(c+.5-P.x)*Math.min(1,dt*10)}
  }
  if(P.y>0){P.fuel-=use*dt;const T=tempAt(P.y),lim=lv('cool');if(T>lim){P.hp-=(T-lim)*.22*dt;P.why='뜨거운 열';if(!P.hot){P.hot=1;toast(`🌡️ <b>너무 뜨거워요! ${T}도</b><br>땅속은 1km마다 25~30도쯤 뜨거워져요. 냉각 장갑을 키우면 견딜 수 있어요.`)}}}
  if(P.y>.8)armed=armed||P.y-(home<0?0:ST[home])>1.2||home>=0&&(Math.abs(P.y-ST[home])>2||Math.abs(P.x-MID-.5)>3.2);
  const f=P.fuel/lv('tank'),need=(P.y-(nearUp()<0?0:ST[nearUp()]))/lv('eng')*1.1+2;
  if((f<.18||P.fuel<need)&&!P.low&&P.y>0){P.low=1;toast('⛽ <b>연료가 얼마 안 남았어요!</b><br>지금 위로 올라가면 돌아갈 수 있어요.');[1,2,3].forEach(i=>setTimeout(()=>snd(740,.12,'square',.05),i*170))}
  if(P.fuel<=0)return rescue('연료가 떨어졌어요');if(P.hp<=0)return rescue((P.why||'충격')+' 때문에 드릴차가 멈췄어요');
  if(armed&&P.y<-.2)arrive(-1);
  else{const s=ST.findIndex(r=>P.y>r-1&&P.y<r+1&&Math.abs(P.x-MID-.5)<2.4);if(s>=0&&(armed||!G.st.includes(s)))arrive(s)}
  for(const p of parts){p.vy+=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}parts=parts.filter(p=>p.t>0);for(const t of texts){t.y-=dt*1.1;t.t-=dt}texts=texts.filter(t=>t.t>0);
}
const nearUp=()=>{let s=-1;ST.forEach((r,i)=>{if(G.st.includes(i)&&r<P.y-1)s=i});return s};
function rescue(why){joy.on=false;const n=cargoN();let lost=0;for(const i in G.cargo){const k=Math.ceil(G.cargo[i]/2);lost+=k;G.cargo[i]-=k}noise(.4,400,.3);const h=Math.max(-1,...G.st);arrive(home<0?-1:home,`<b>구조대 출동!</b> ${why}.<br>${n?`구조비로 캔 광물 ${lost}개를 냈어요.`:'다행히 다친 데는 없어요.'}`)}
function arrive(st,msg){const fresh=st>=0&&!G.st.includes(st);if(fresh)G.st.push(st);let sum=0,list=[];for(const i in G.cargo){const n=G.cargo[i];if(!n)continue;const v=Math.round(ORES[i].v*mul())*n;sum+=v;list.push(`<span><i style="background:${ORES[i].c};border-color:${ORES[i].l}"></i>${ORES[i].n} ${n}</span>`)}
  G.cargo={};G.money+=sum;G.total+=sum;G.dives++;const depth=G.best*M;place(st);paused=true;if(window.TTK&&TTK.submit&&G.total>0)TTK.submit('digger',G.total);save();
  $('sold').innerHTML=(msg?`<p>${msg}</p>`:'')+(fresh?`<p><b>${(ST[st]*M).toLocaleString()}m 정거장을 열었어요!</b><br>이제 승강기로 여기까지 바로 올 수 있어요.</p>`:'')+(sum?`<div class="sl">${list.join('')}</div><p class="gain">+${won(sum)}</p>`:'');
  if(sum)[523,659,784,1047].forEach((f,k)=>setTimeout(()=>snd(f,.18,'triangle',.07),k*80));shop();$('shop').classList.add('on');$('shop').querySelector('.card').scrollTop=0;hud()}
function shop(){$('cash').textContent=won(G.money);$('shopT').textContent=home<0?'똑똑 광산 정비소':(ST[home]*M).toLocaleString()+'m 정거장';
  $('ups').innerHTML=Object.entries(UP).map(([k,u])=>{const l=G.u[k],mx=l>=u.c.length,c=u.c[l];return`<button data-u="${k}" ${mx||G.money<c?'disabled':''} class="${!mx&&G.money>=c?'ok':''}"><span class="e">${u.e}</span><span class="t"><b>${u.n}</b> <small>${u.d}</small><span class="pip">${u.c.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span></span><span class="c">${mx?'최고!':won(c)}</span></button>`}).join('')
   +Object.entries(ITEMS).map(([k,u])=>{const c=Math.round(u.c*(1+G.best/25));return`<button data-i="${k}" ${G.money<c?'disabled':''} class="${G.money>=c?'ok':''}"><span class="e">${u.e}</span><span class="t"><b>${u.n}</b> <small>${G.it[k]}개 있음</small><small class="d2">${u.d}</small></span><span class="c">${won(c)}</span></button>`}).join('');
  $('ups').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const k=b.dataset.u,c=UP[k].c[G.u[k]];if(G.money<c)return;G.money-=c;G.u[k]++;P.fuel=lv('tank');snd(520,.12,'square',.05,400);setTimeout(()=>snd(980,.2,'triangle',.07),90);save();shop();hud()});
  $('ups').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const k=b.dataset.i,c=Math.round(ITEMS[k].c*(1+G.best/25));if(G.money<c)return;G.money-=c;G.it[k]++;snd(660,.1,'triangle',.06,200);save();shop();hud()});
  $('lift').innerHTML=G.st.length?'<p>승강기</p>'+[-1,...G.st.slice().sort()].map(s=>`<button data-s="${s}" class="${s===home?'cur':''}">${s<0?'땅 위':(ST[s]*M).toLocaleString()+'m'}</button>`).join(''):'';
  $('lift').querySelectorAll('button').forEach(b=>b.onclick=()=>{place(+b.dataset.s);snd(300,.5,'sine',.07,home<0?300:-150);shop();draw()});
}
function win(){paused=true;joy.on=false;const g=Math.round(100000*mul());G.money+=g;G.total+=g;G.wins=(G.wins||0)+1;save();if(window.TTK&&TTK.submit)TTK.submit('digger',G.total);
  $('winS').innerHTML=`4,000m 아래에서 땅속 심장을 찾았어요!<br>세계에서 가장 깊은 금광도 4km쯤 돼요.<br><b>+${won(g)}</b><br>지금까지 번 돈 ${won(G.total)}`;$('win').classList.add('on');[523,659,784,1047,1319].forEach((f,k)=>setTimeout(()=>snd(f,.35,'triangle',.08),k*130));rank();adFrame($('endAd'))}

// ---------- 그리기 ----------
function mk(key,fn){if(spr[key])return spr[key];const d=Math.min(2,devicePixelRatio||1),c=document.createElement('canvas'),s=Math.ceil(TS)+1;c.width=c.height=s*d;const g=c.getContext('2d');g.scale(d,d);fn(g,s);return spr[key]=c}
const rnd=s=>{let a=s*9301+49297;return()=>(a=(a*9301+49297)%233280)/233280};
function dirt(L,v){return mk('d'+L+v,(g,s)=>{const l=LAYERS[L],q=rnd(L*17+v*31+5);g.fillStyle=l.c;g.fillRect(0,0,s,s);
  if(L===1||L===3){for(let i=0;i<3;i++){g.fillStyle=i%2?l.d:l.l;g.globalAlpha=.45;const y=s*(.12+i*.31)+q()*4;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(s*.3,y-4*(L===3?2:1),s*.6,y+4*(L===3?2:1),s,y);g.lineTo(s,y+s*.09);g.bezierCurveTo(s*.6,y+s*.09+4,s*.3,y+s*.09-4,0,y+s*.09);g.fill()}}
  else if(L===4){for(let i=0;i<20;i++){g.globalAlpha=.55;g.fillStyle=[l.d,l.l,'#e9d8df','#33202b'][i%4];g.fillRect(q()*s,q()*s,2+q()*4,2+q()*3)}}
  else if(L===5){g.globalAlpha=.5;g.strokeStyle=l.d;g.lineWidth=2;for(let i=0;i<2;i++){const x=s*(.3+i*.4);g.beginPath();g.moveTo(x,0);g.lineTo(x-4,s*.5);g.lineTo(x+3,s);g.stroke()}for(let i=0;i<6;i++){g.fillStyle=l.d;g.beginPath();g.arc(q()*s,q()*s,1.5+q()*2,0,7);g.fill()}if(v===3){g.globalAlpha=.8;g.strokeStyle='#ff6a2a';g.lineWidth=1.6;g.beginPath();g.moveTo(s*.1,s*.7);g.lineTo(s*.4,s*.55);g.lineTo(s*.6,s*.75);g.lineTo(s*.9,s*.6);g.stroke()}}
  else for(let i=0;i<8;i++){g.globalAlpha=.55;g.fillStyle=i%2?l.d:l.l;g.beginPath();g.ellipse(q()*s,q()*s,2+q()*s*.08,1.5+q()*s*.05,q()*3,0,7);g.fill()}
  g.globalAlpha=.05;g.fillStyle=v%2?'#000':'#fff';g.fillRect(0,0,s,s);g.globalAlpha=1})}
function oreS(i){return mk('o'+i,(g,s)=>{const o=ORES[i],q=rnd(i*7+3),u=s/42;const pts=[[.3,.32,.17],[.68,.4,.19],[.42,.7,.2]];
  for(const[x,y,r]of pts){g.save();g.translate(x*s,y*s);g.rotate(q()*2-1);const a=r*s;g.lineJoin='round';g.lineWidth=2.4*u;g.strokeStyle='#0008';g.fillStyle=o.c;
    if(i<3){g.beginPath();for(let k=0;k<7;k++){const t=k/7*6.283,z=a*(.8+q()*.35);g.lineTo(Math.cos(t)*z,Math.sin(t)*z)}g.closePath();g.stroke();g.fill();g.fillStyle=o.l;g.globalAlpha=.8;g.beginPath();g.ellipse(-a*.25,-a*.3,a*.34,a*.2,-.5,0,7);g.fill()}
    else if(i<5){g.beginPath();for(let k=0;k<6;k++){const t=k/6*6.283;g.lineTo(Math.cos(t)*a*1.15,Math.sin(t)*a*.8)}g.closePath();g.stroke();g.fill();g.fillStyle=o.l;g.globalAlpha=.85;g.beginPath();g.moveTo(-a*.8,-a*.1);g.lineTo(-a*.3,-a*.6);g.lineTo(a*.4,-a*.6);g.lineTo(-a*.1,-a*.05);g.fill()}
    else{g.beginPath();g.moveTo(-a*.6,-a*.75);g.lineTo(a*.6,-a*.75);g.lineTo(a*1.05,-a*.15);g.lineTo(0,a*1.1);g.lineTo(-a*1.05,-a*.15);g.closePath();g.stroke();g.fill();g.fillStyle=o.l;g.globalAlpha=.75;g.beginPath();g.moveTo(-a*.6,-a*.75);g.lineTo(-a*1.05,-a*.15);g.lineTo(-a*.35,-a*.15);g.fill();g.globalAlpha=.45;g.beginPath();g.moveTo(-a*.35,-a*.15);g.lineTo(a*.35,-a*.15);g.lineTo(0,a*1.1);g.fill()}
    g.restore()}})}
function rockS(){return mk('rock',(g,s)=>{g.fillStyle='#0005';g.beginPath();g.ellipse(s/2,s*.86,s*.42,s*.1,0,0,7);g.fill();g.fillStyle='#6d7178';g.strokeStyle='#2b2d33';g.lineWidth=s*.06;g.lineJoin='round';g.beginPath();[[.08,.6],[.18,.22],[.5,.08],[.82,.2],[.94,.58],[.78,.88],[.24,.9]].forEach(p=>g.lineTo(p[0]*s,p[1]*s));g.closePath();g.stroke();g.fill();g.fillStyle='#a3a8b0';g.beginPath();[[.22,.28],[.5,.15],[.72,.25],[.44,.42]].forEach(p=>g.lineTo(p[0]*s,p[1]*s));g.fill();g.strokeStyle='#4a4d54';g.lineWidth=s*.04;g.beginPath();g.moveTo(s*.44,s*.42);g.lineTo(s*.52,s*.62);g.lineTo(s*.42,s*.8);g.stroke()})}
function draw(){if(!W||!G||!P)return;const s=TS;
  const tx=Math.max(W/s/2,Math.min(COLS-W/s/2,P.x)),ty=P.y+(P.y>0?.6:-.4);camX+=(tx-camX)*(running?.16:1);camY+=(ty-camY)*(running?.2:1);if(Math.abs(ty-camY)>4)camY=ty-Math.sign(ty-camY)*4;
  let ox=camX*s-W/2,oy=camY*s-H*.5;if(shake>0){ox+=(Math.random()-.5)*shake*40;oy+=(Math.random()-.5)*shake*40}
  const X=x=>x*s-ox,Y=y=>y*s-oy;
  // 하늘
  const gy=Y(0);if(gy>0){const g=cx.createLinearGradient(0,gy-H*.8,0,gy);g.addColorStop(0,'#3aa5e8');g.addColorStop(1,'#c9f0ff');cx.fillStyle=g;cx.fillRect(0,0,W,gy);
    cx.fillStyle='#fff6c9';cx.beginPath();cx.arc(W*.82-ox*.05,gy-H*.36,26,0,7);cx.fill();cx.fillStyle='#ffffffcc';for(let i=0;i<4;i++){const x=((i*170+time*6-ox*.15)%(W+160)+W+160)%(W+160)-80,y=gy-H*(.42-.07*(i%3));cx.beginPath();cx.ellipse(x,y,34,12,0,0,7);cx.ellipse(x+16,y-9,20,12,0,0,7);cx.fill()}
    cx.fillStyle='#7fb8a4';for(let i=-1;i<6;i++){const x=i*150-ox*.3;cx.beginPath();cx.moveTo(x-110,gy);cx.lineTo(x,gy-90-(i*37%40));cx.lineTo(x+110,gy);cx.fill()}
    cx.fillStyle='#4f9d6b';for(let i=0;i<9;i++){const x=i*120-ox*.6;cx.beginPath();cx.ellipse(x,gy,80,28+(i*13%16),0,0,7);cx.fill()}
    house(X(MID-3.6),gy);sign(X(MID+3.4),gy)}
  const c0=Math.max(0,Math.floor(ox/s)),c1=Math.min(COLS-1,Math.floor((ox+W)/s)),r0=Math.max(0,Math.floor(oy/s)),r1=Math.min(ROWS+2,Math.floor((oy+H)/s));
  if(gy<H){cx.fillStyle='#17110d';cx.fillRect(0,Math.max(0,gy),W,H)}
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const x=X(c),y=Y(r),L=layerOf(r),t=r>=ROWS?98:grid[r][c],z=s+1;
    if(t===98){cx.fillStyle='#1a0a0c';cx.fillRect(x,y,z,z);continue}
    if(t===0){cx.fillStyle=LAYERS[L].bg;cx.fillRect(x,y,z,z);cx.fillStyle='#0002';if((c*7+r*13)%5===0)cx.fillRect(x+s*.3,y+s*.4,s*.22,s*.12);continue}
    if(t===6){const g=.6+.4*Math.sin(time*3+c);cx.fillStyle='#5a1030';cx.fillRect(x,y,z,z);cx.fillStyle=`rgba(255,${90+90*g|0},${150},1)`;cx.beginPath();cx.moveTo(x+s*.5,y+s*.05);cx.lineTo(x+s*.92,y+s*.45);cx.lineTo(x+s*.5,y+s*.97);cx.lineTo(x+s*.08,y+s*.45);cx.fill();cx.fillStyle='#ffe0ee';cx.beginPath();cx.moveTo(x+s*.5,y+s*.05);cx.lineTo(x+s*.3,y+s*.45);cx.lineTo(x+s*.08,y+s*.45);cx.fill();continue}
    if(t===4){cx.fillStyle='#b3260d';cx.fillRect(x,y,z,z);for(let i=0;i<3;i++){cx.fillStyle=['#ff6a1e','#ff9a2e','#ffd24a'][i];cx.beginPath();cx.ellipse(x+s*(.3+.2*i)+Math.sin(time*2+i+c)*3,y+s*(.35+.17*i)+Math.cos(time*2.3+i+r)*2,s*(.24-.05*i),s*(.16-.03*i),0,0,7);cx.fill()}continue}
    cx.drawImage(dirt(L,(c*5+r*3+(c*r)%7)%4),x,y,z,z);
    if(t>=10)cx.drawImage(oreS(t-10),x,y,z,z);else if(t===2)cx.drawImage(rockS(),x,y,z,z);
    else if(t===3){cx.strokeStyle='#8dff7a';cx.lineWidth=1.6;for(let i=0;i<3;i++){const p=(time*.5+i*.33+c*.17)%1;cx.globalAlpha=.75*(1-p);cx.beginPath();cx.arc(x+s*(.28+.22*i),y+s*(.8-.6*p),s*.07,0,7);cx.stroke()}cx.globalAlpha=1}
    else if(t===5){const p=.5+.5*Math.sin(time*4+c);cx.fillStyle='#ffd23c';cx.globalAlpha=.25+.25*p;cx.beginPath();cx.arc(x+s/2,y+s/2,s*.46,0,7);cx.fill();cx.globalAlpha=1;cx.fillStyle='#8a4f1c';rr(x+s*.2,y+s*.32,s*.6,s*.42,s*.08);cx.fillStyle='#b9702c';rr(x+s*.2,y+s*.26,s*.6,s*.2,s*.08);cx.fillStyle='#ffd23c';cx.fillRect(x+s*.45,y+s*.38,s*.1,s*.16)}
    // 굴과 맞닿은 가장자리
    cx.fillStyle='#0006';if(at(c,r-1)===0&&r>0)cx.fillRect(x,y,z,3);if(at(c-1,r)===0)cx.fillRect(x,y,3,z);if(at(c+1,r)===0)cx.fillRect(x+s-2,y,3,z);if(at(c,r+1)===0)cx.fillRect(x,y+s-2,z,3);
    if(r===0){cx.fillStyle='#55b13f';cx.fillRect(x,y,z,s*.2);cx.fillStyle='#7fd05c';for(let i=0;i<4;i++){cx.beginPath();cx.moveTo(x+s*i/4,y+1);cx.lineTo(x+s*(i+.5)/4,y-s*.12);cx.lineTo(x+s*(i+1)/4,y+1);cx.fill()}}
  }
  ST.forEach((r,i)=>station(X(MID),Y(r-1),i));
  for(const p of parts){cx.globalAlpha=Math.min(1,p.t*2.5);cx.fillStyle=p.c;cx.fillRect(X(p.x)-p.s/2,Y(p.y)-p.s/2,p.s,p.s)}cx.globalAlpha=1;
  car(X(P.x),Y(P.y),s);
  // 어둠
  if(P.y>1.5){const dk=Math.min(.93,(P.y-1.5)/14),rad=lv('lamp')*s*(1+.012*Math.sin(time*9)),px=X(P.x),py=Y(P.y),g=cx.createRadialGradient(px,py,rad*.45,px,py,rad*1.25),hot=layerOf(P.y)===5?'34,6,4':'8,6,14';g.addColorStop(0,`rgba(${hot},0)`);g.addColorStop(1,`rgba(${hot},${dk})`);cx.fillStyle=g;cx.fillRect(0,Math.max(0,gy),W,H)}
  // 어둠 속 반짝임
  for(let r=r0;r<=Math.min(r1,ROWS-1);r++)for(let c=c0;c<=c1;c++){const t=grid[r][c];if(t<14&&t!==5&&t!==4)continue;const tw=Math.sin(time*2.5+c*2.1+r*1.3);if(t===4){cx.fillStyle='#ff5a1e';cx.globalAlpha=.22;cx.fillRect(X(c),Y(r),s,s)}else if(tw>.55){cx.globalAlpha=(tw-.55)*1.6;cx.fillStyle=t===5?'#ffe98a':ORES[t-10].l;const x=X(c)+s*.6,y=Y(r)+s*.35,q=s*.16*tw;cx.beginPath();cx.moveTo(x,y-q);cx.lineTo(x+q*.25,y-q*.25);cx.lineTo(x+q,y);cx.lineTo(x+q*.25,y+q*.25);cx.lineTo(x,y+q);cx.lineTo(x-q*.25,y+q*.25);cx.lineTo(x-q,y);cx.lineTo(x-q*.25,y-q*.25);cx.fill()}}cx.globalAlpha=1;
  cx.textAlign='center';for(const t of texts){cx.globalAlpha=Math.min(1,t.t*2);cx.font=(t.big?30:18)+'px Jua,sans-serif';cx.lineWidth=5;cx.lineJoin='round';cx.strokeStyle='#000c';cx.strokeText(t.s,X(t.x),Y(t.y));cx.fillStyle=t.c;cx.fillText(t.s,X(t.x),Y(t.y))}cx.globalAlpha=1;
  if(P.hurt>0){cx.fillStyle=`rgba(255,40,20,${P.hurt*.8})`;cx.fillRect(0,0,W,H)}
  if(joy.on){cx.strokeStyle='#fff6';cx.lineWidth=3;cx.beginPath();cx.arc(joy.sx,joy.sy,50,0,7);cx.stroke();cx.fillStyle='#fff8';const dx=joy.x-joy.sx,dy=joy.y-joy.sy,l=Math.min(46,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);cx.beginPath();cx.arc(joy.sx+Math.cos(a)*l,joy.sy+Math.sin(a)*l,21,0,7);cx.fill()}
}
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h);cx.fill()}
function house(x,y){const u=TS/42;cx.save();cx.translate(x,y);cx.scale(u,u);cx.lineJoin='round';
  cx.fillStyle='#8a4f2a';rr(-62,-78,124,78,4);cx.fillStyle='#a5653a';for(let i=0;i<5;i++)cx.fillRect(-60,-74+i*15,120,10);
  cx.fillStyle='#d8412f';cx.beginPath();cx.moveTo(-76,-74);cx.lineTo(-50,-112);cx.lineTo(50,-112);cx.lineTo(76,-74);cx.fill();cx.fillStyle='#f06a50';cx.beginPath();cx.moveTo(-50,-112);cx.lineTo(50,-112);cx.lineTo(56,-102);cx.lineTo(-57,-102);cx.fill();
  cx.fillStyle='#ffe9a8';rr(-46,-52,30,26,3);cx.fillStyle='#4a2a14';rr(8,-54,34,54,4);cx.fillStyle='#ffd23c';cx.beginPath();cx.arc(36,-26,3,0,7);cx.fill();
  cx.fillStyle='#ffd23c';rr(-50,-98,100,24,6);cx.fillStyle='#3a2410';cx.font='17px Jua,sans-serif';cx.textAlign='center';cx.fillText('똑똑 광산',0,-80);cx.restore()}
function sign(x,y){const u=TS/42;cx.save();cx.translate(x,y);cx.scale(u,u);cx.fillStyle='#6b4422';cx.fillRect(-3,-44,6,44);cx.fillStyle='#c98f4e';rr(-34,-62,68,28,5);cx.fillStyle='#3a2410';cx.font='14px Jua,sans-serif';cx.textAlign='center';cx.fillText('깊이 4km ↓',0,-43);cx.restore()}
function station(x,y,i){const s=TS;if(y<-s*3||y>H+s)return;const on=G.st.includes(i);cx.save();cx.translate(x-2*s,y);cx.fillStyle='#7a5a34';cx.fillRect(0,0,s*.16,2*s);cx.fillRect(5*s-s*.16,0,s*.16,2*s);cx.fillRect(0,0,5*s,s*.16);
  cx.fillStyle='#2f3440';rr(s*.35,s*.55,s*1.1,s*1.45,4);cx.fillStyle=on?'#ffd98a':'#55606e';rr(s*.45,s*.68,s*.4,s*1.32,2);rr(s*.95,s*.68,s*.4,s*1.32,2);cx.fillStyle='#ffd23c';rr(s*2.9,s*.32,s*1.75,s*.5,5);cx.fillStyle='#2b1a0a';cx.font=s*.33+'px Jua,sans-serif';cx.textAlign='center';cx.fillText((ST[i]*M).toLocaleString()+'m',s*3.77,s*.68);cx.restore()}
function car(x,y,s){const u=s/42,dg=P.dig,sh=dg?Math.sin(time*70)*1.4:0,run=P.ph*14;cx.save();cx.translate(x+sh,y+(P.gr&&!dg?Math.sin(run)*.4:0));cx.scale(u*P.dir,u);
  const dn=P.face==='d';
  // 프로펠러
  if(P.fly>.02){cx.fillStyle='#8b93a0';cx.fillRect(-2,-26,4,8);cx.fillStyle='#e8f4ffcc';cx.beginPath();cx.ellipse(0,-27,19*Math.abs(Math.sin(time*45))+4,3,0,0,7);cx.fill();cx.fillStyle='#ffffff55';for(let i=0;i<2;i++){cx.beginPath();cx.ellipse(-8+16*i,22+((time*90+i*9)%14),3,2,0,0,7);cx.fill()}}
  // 드릴
  const dr=()=>{const tw=(time*(dg?26:3))%1;cx.fillStyle='#5b6470';cx.fillRect(-9,0,18,5);cx.fillStyle=['#c3ccd6','#c3ccd6','#ffcf5a','#ffcf5a','#7fe3ff','#ff9db2','#d8a8ff'][G.u.drill];cx.beginPath();cx.moveTo(-9,4);cx.lineTo(9,4);cx.lineTo(0,20);cx.closePath();cx.fill();cx.strokeStyle='#3b4350';cx.lineWidth=2;for(let i=0;i<3;i++){const k=(i+tw)/3,w=9*(1-k);cx.beginPath();cx.moveTo(-w,4+16*k);cx.lineTo(w,4+16*k-3);cx.stroke()}};
  cx.save();if(dn){cx.translate(0,8)}else{cx.translate(12,3);cx.rotate(-Math.PI/2)}dr();cx.restore();
  // 바퀴
  cx.fillStyle='#2b2f3a';if(dn){rr(-19,2,8,13,3);rr(11,2,8,13,3)}else{rr(-17,8,30,8,4);cx.fillStyle='#8b93a0';for(let i=0;i<3;i++){cx.beginPath();cx.arc(-11+i*9,12,2.4,0,7);cx.fill()}}
  // 몸통
  cx.fillStyle='#1c2233';rr(-17,-17,34,28,10);cx.fillStyle='#ff8a2a';rr(-15,-15,30,24,8);cx.fillStyle='#ffb35c';rr(-13,-14,26,6,4);cx.fillStyle='#c75d10';cx.fillRect(-15,3,30,3);
  // 두더지 광부
  cx.fillStyle='#bfeaff';cx.beginPath();cx.arc(3,-6,10,0,7);cx.fill();cx.save();cx.beginPath();cx.arc(3,-6,9,0,7);cx.clip();cx.fillStyle='#6a4a3a';cx.beginPath();cx.arc(2,-1,8.5,0,7);cx.fill();cx.fillStyle='#ffb0a8';cx.beginPath();cx.ellipse(9,-1,3.4,2.6,0,0,7);cx.fill();cx.fillStyle='#111';cx.beginPath();cx.arc(4.5,-4,1.5,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(5,-4.5,.6,0,7);cx.fill();cx.fillStyle='#ffd23c';cx.beginPath();cx.arc(1,-7,7.5,Math.PI,0);cx.fill();cx.fillRect(-7,-8,18,2);cx.restore();
  cx.fillStyle='#fffbd0';cx.beginPath();cx.arc(9,-13,2.6,0,7);cx.fill();cx.strokeStyle='#ffffffaa';cx.lineWidth=1.5;cx.beginPath();cx.arc(3,-6,8,-2.6,-1.7);cx.stroke();
  cx.restore()}
function hud(){if(!G||!P)return;const f=Math.max(0,P.fuel/lv('tank'));$('dep').textContent=Math.max(0,Math.round(P.y*M/10)*10).toLocaleString()+'m';$('tmp').textContent=tempAt(P.y)+'℃';$('tmp').style.color=tempAt(P.y)>lv('cool')?'#ff8a6a':'';$('mon').textContent=won(G.money);$('car').textContent='📦 '+cargoN()+'/'+lv('bag');$('car').style.color=cargoN()>=lv('bag')?'#ffd23c':'';
  const a=$('fu').firstElementChild;a.style.width=f*100+'%';a.style.background=f<.25?'linear-gradient(#ff8a6a,#d8321e)':'';$('fu').classList.toggle('low',f<.25);$('hp').firstElementChild.style.width=Math.max(0,P.hp)+'%';$('bBomb').lastElementChild.textContent=G.it.bomb;$('bRope').lastElementChild.textContent=G.it.rope}
let hudT=0;function loop(now){const dt=Math.max(0,Math.min(.04,(now-last)/1000||0));last=now;if(running&&!paused){update(dt)}if(running){if(paused)time+=dt;draw();if((hudT-=dt)<=0){hudT=.08;hud()}}requestAnimationFrame(loop)}

// ---------- 화면 ----------
const hide=()=>['start','shop','paused','win','bookOv','resetOv'].forEach(i=>$(i).classList.remove('on'));
function begin(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}hide();parts=[];texts=[];place(-1);running=true;paused=false;last=performance.now();hud();if(G.dives===0)toast('👇 <b>아래로 끌면 땅을 파요</b><br>까만 석탄부터 캐 보세요. 다 캤으면 위로 끌어 날아올라요!',7000);else if(G.money>=60||G.st.length)arriveShop()}
function arriveShop(){paused=true;$('sold').innerHTML='<p>어서 와요! 이어서 파 볼까요?</p>';shop();$('shop').classList.add('on')}
$('go').onclick=begin;
$('dive').onclick=()=>{$('shop').classList.remove('on');paused=false;last=performance.now();P.fuel=lv('tank');P.hp=100;P.low=P.full=P.hot=0;hud()};
$('bP').onclick=()=>{if(!running||paused)return;paused=true;joy.on=false;save();$('paused').classList.add('on')};
$('resume').onclick=()=>{paused=false;last=performance.now();$('paused').classList.remove('on')};
$('quit').onclick=()=>{save();running=false;paused=false;hide();menu();$('start').classList.add('on')};
$('bBomb').onclick=useBomb;$('bRope').onclick=useRope;
const mt=()=>{$('bM').textContent=mute?'🔇':'🔊'};$('bM').onclick=()=>{mute=!mute;store.set('mute',mute);mt()};mt();
$('newMine').onclick=()=>{fresh(G.mine+1);hide();begin()};$('stay').onclick=()=>{hide();place(-1);arriveShop()};
$('reset').onclick=()=>$('resetOv').classList.add('on');$('resetN').onclick=()=>$('resetOv').classList.remove('on');$('resetY').onclick=()=>{G=null;fresh(1);running=false;paused=false;hide();menu();$('start').classList.add('on')};
function menu(){place(-1);const old=G.dives>0;$('go').textContent=old?'이어서 파기':'출발!';$('reset').style.display=old?'':'none';$('bestTxt').textContent=old?`${G.mine}번째 광산 · 가장 깊이 ${(G.best*M).toLocaleString()}m · 번 돈 ${won(G.total)}`:'';draw()}
function openBook(){$('bookN').textContent=`찾은 보물 ${found.length} / ${FINDS.length}`;$('book').innerHTML=FINDS.map(([e,n,L,d],i)=>found.includes(i)?`<div><b>${e} ${n}</b><br>${d}</div>`:`<div class="no"><b>???</b><br>${LAYERS[L-1].n}에 숨어 있어요</div>`).join('');$('bookOv').classList.add('on')}
document.querySelectorAll('.bk').forEach(b=>b.onclick=openBook);$('bookX').onclick=()=>$('bookOv').classList.remove('on');
function rank(){document.querySelectorAll('.rank').forEach(el=>{el.innerHTML='<li class="empty">불러오는 중…</li>';if(window.TTK&&TTK.watch)setTimeout(()=>TTK.watch('digger',el),400);else el.innerHTML='<li class="empty">순위표를 불러오지 못했어요.</li>'})}
function adFrame(box){if(!box)return;const w=Math.max(260,Math.min(360,Math.round(box.clientWidth||300))),h=150;box.innerHTML=`<iframe src="cp-banner.html?w=${w}&h=${h}&r=${Date.now()}" width="${w}" height="${h}" frameborder="0" scrolling="no" title="쿠팡 추천 상품" style="display:block;margin:0 auto;width:${w}px;max-width:100%"></iframe>`}
async function share(b){const url='https://ttokttokgame.com/digger.html',text=`땅속 광부 대작전에서 ${(G.best*M).toLocaleString()}m까지 파고 ${won(G.total)} 벌었어! ⛏️ 너도 파 봐!`;
 try{if(navigator.share){await navigator.share({title:'땅속 광부 대작전',text,url});return}}catch(e){return}
 try{await navigator.clipboard.writeText(text+'\n'+url);b.textContent='복사됐어요! 카톡에 붙여넣기'}catch(e){b.textContent='주소창의 링크를 복사해서 보내 주세요'}}
document.querySelectorAll('.share').forEach(b=>b.onclick=()=>share(b));
$('bFs').onclick=async()=>{try{if(!document.fullscreenElement){await wrap.requestFullscreen();wrap.classList.add('fs')}else await document.exitFullscreen()}catch(_){wrap.classList.toggle('fs')}resize()};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)wrap.classList.remove('fs');setTimeout(resize,50)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){save();if(!paused){paused=true;joy.on=false;$('paused').classList.add('on')}}});
addEventListener('pagehide',()=>{if(running)save()});
if(!load())fresh(1);place(-1);new ResizeObserver(resize).observe(wrap);resize();menu();setTimeout(rank,900);
requestAnimationFrame(t=>{last=t;loop(t)});
if(/[?&]dev\b/.test(location.search))window.__dig={get G(){return G},get P(){return P},get grid(){return grid},get run(){return running&&!paused},update,keys,place,shop,hud,draw,UP,ORES,at,digTime,FINDS};
}

/* 합체 용사단: 용사 정보, 자동 전투, 대진, 로봇 (화면과 상관없는 부분)
   모든 폰이 똑같은 결과를 내야 해서 더하기·빼기·곱하기·나누기·제곱근만 써요 */
(function(R){
const MAXP=4,HP=30,ROUNDS=10,PREP=24000,LOCK=1600,FIGHT=16000,RES=3200,RT=PREP+LOCK+FIGHT+RES,DT=.1,COLS=4,CELLS=8;
const FAM=[{k:'forest',n:'숲',c:'#43b85c',e:'🌿',d:['조금씩 체력 회복','많이 체력 회복']},{k:'fire',n:'불',c:'#f2643c',e:'🔥',d:['공격력 +20%','공격력 +45%']},{k:'sea',n:'바다',c:'#2f94e8',e:'💧',d:['시작할 때 보호막','두꺼운 보호막']},{k:'star',n:'별',c:'#9a62f0',e:'⭐',d:['공격 속도 +20%','공격 속도 +45%']}];
/* t:값 f:무리 hp a:공격 i:공격 간격(초) r:거리 s:걸음 m:몇 번 때리면 기술 */
const H=[
{n:'거북 방패병',t:1,f:0,job:'앞',hp:850,a:48,i:1.2,r:1.15,s:1.5,m:3,sk:'단단 등껍질',sd:'보호막으로 버텨요'},
{n:'다람쥐 새총수',t:1,f:0,job:'뒤',hp:470,a:62,i:.9,r:3.7,s:1.6,m:4,sk:'도토리 세 발',sd:'세 명에게 도토리를 쏴요'},
{n:'사슴 치유사',t:2,f:0,job:'뒤',hp:680,a:58,i:1.1,r:3.5,s:1.6,m:3,sk:'새싹 치료',sd:'가장 아픈 친구를 고쳐요'},
{n:'호랑이 검객',t:1,f:1,job:'앞',hp:590,a:67,i:.8,r:1.15,s:2.2,m:4,sk:'번쩍 베기',sd:'한 명을 아주 세게 베어요'},
{n:'도마뱀 불꽃술사',t:2,f:1,job:'뒤',hp:570,a:72,i:1.1,r:3.5,s:1.6,m:3,sk:'불꽃 펑',sd:'모여 있는 상대를 한꺼번에'},
{n:'코뿔소 대장',t:3,f:1,job:'앞',hp:1080,a:80,i:1.2,r:1.2,s:1.9,m:3,sk:'쿵쿵 돌진',sd:'둘레 상대를 잠깐 멈춰요'},
{n:'펭귄 창병',t:1,f:2,job:'앞',hp:630,a:59,i:.9,r:1.7,s:1.9,m:3,sk:'얼음 찌르기',sd:'두 명을 한 번에 찔러요'},
{n:'꽃게 기사',t:2,f:2,job:'앞',hp:900,a:60,i:1.1,r:1.15,s:1.6,m:3,sk:'거품 방패',sd:'친구들에게도 보호막을 줘요'},
{n:'문어 마법사',t:3,f:2,job:'뒤',hp:760,a:84,i:1.1,r:3.7,s:1.5,m:3,sk:'먹물 비',sd:'세 명을 때리고 느리게 해요'},
{n:'고양이 별궁수',t:1,f:3,job:'뒤',hp:440,a:62,i:1,r:4,s:1.7,m:3,sk:'별똥 화살',sd:'가장 약한 상대를 노려요'},
{n:'판다 무술가',t:2,f:3,job:'앞',hp:800,a:74,i:.8,r:1.15,s:2.1,m:4,sk:'빙글 발차기',sd:'차서 밀어내고 멈추게 해요'},
{n:'아기 용',t:3,f:3,job:'뒤',hp:930,a:102,i:1.2,r:3.2,s:1.6,m:4,sk:'별빛 숨결',sd:'모든 상대에게 별빛을 뿜어요'}];
const SM=[0,1,1.9,3.7];
function rng(s){s=s>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const cap=r=>[3,3,4,4,5,5,6,6,7,7][Math.min(9,r)],income=r=>r===0?6:5+Math.min(4,r>>1);
const odds=r=>r<2?[.8,.2,0]:r<4?[.55,.35,.1]:r<6?[.4,.38,.22]:[.3,.38,.32];
/* 판을 글자로: 여덟 칸, 칸마다 용사 글자+별. 앞줄 넷, 뒷줄 넷 */
const enc=b=>Array.from({length:CELLS},(_,i)=>b[i]?b[i].h.toString(36)+b[i].s:'--').join('');
const okB=s=>typeof s==='string'&&/^(--|[0-9ab][123]){8}$/.test(s);
function dec(s){const o=[];for(let i=0;i<CELLS;i++){const c=s.substr(i*2,2);o.push(c==='--'?null:{h:parseInt(c[0],36),s:+c[1]})}return o}
const EMPTY='-'.repeat(16);
/* 판에 올릴 수 있는 수보다 많으면 뒤에서부터 빼요 */
function fit(s,r){if(!okB(s))return EMPTY;const b=dec(s);let n=0;for(let i=0;i<CELLS;i++)if(b[i]&&++n>cap(r))b[i]=null;return enc(b)}
function syn(b){const o=[0,0,0,0],seen={};b.forEach(u=>{if(u&&!seen[u.h]){seen[u.h]=1;o[H[u.h].f]++}});return o.map(n=>n>=3?2:n>=2?1:0)}
const dist=(p,q)=>Math.sqrt((p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y));
/* 전투: a편은 아래, b편은 위. 0.1초마다 한 칸씩 계산하고 그림에 쓸 기록을 남겨요 */
function fight(sa,sb,seed,rec){
 const rd=rng(seed),U=[],SY=[syn(dec(sa)),syn(dec(sb))];
 [sa,sb].forEach((s,side)=>dec(s).forEach((c,i)=>{if(!c)return;const h=H[c.h],y=SY[side],m=SM[c.s],row=i<COLS?0:1,cx=i%COLS;
  U.push({id:U.length,side,h:c.h,s:c.s,x:side?3-cx:cx,y:side?1.55-row*1.05:3.45+row*1.05,hp:h.hp*m,mx:h.hp*m,a:h.a*m*(y[1]===2?1.45:y[1]?1.2:1),iv:h.i/(y[3]===2?1.45:y[3]?1.2:1),cd:.25+rd()*.35,sh:h.hp*m*(y[2]===2?.32:y[2]?.16:0),rg:y[0]===2?.028:y[0]?.012:0,n:0,st:0,sl:0,tg:-1,dead:0})}));
 const ev=[],sn=[];let t=0,win=-1;const al=s=>U.filter(u=>u.side===s&&!u.dead);
 const hit=(u,v,d,k)=>{if(v.dead)return;d*=t>9?1+(t-9)*.35:1;let q=d;if(v.sh>0){const z=Math.min(v.sh,q);v.sh-=z;q-=z}v.hp-=q;ev.push({t,k:k||'hit',a:u.id,b:v.id,d:Math.round(d)});if(v.hp<=0){v.dead=1;v.hp=0;ev.push({t,k:'die',b:v.id})}};
 const near=(u,L)=>{let b=null,bd=99;for(const v of L){const d=dist(u,v);if(d<bd-1e-9){bd=d;b=v}}return b};
 const skill=(u,v,E,A)=>{ev.push({t,k:'skill',a:u.id,b:v.id});const p=u.a;switch(u.h){
  case 0:u.sh+=u.mx*.3;break;
  case 1:E.slice().sort((p,q)=>dist(u,p)-dist(u,q)||p.id-q.id).slice(0,3).forEach(w=>hit(u,w,p*1.3,'shot'));break;
  case 2:{let w=A[0];for(const z of A)if(z.hp/z.mx<w.hp/w.mx)w=z;w.hp=Math.min(w.mx,w.hp+p*5);ev.push({t,k:'heal',a:u.id,b:w.id,d:Math.round(p*5)});break}
  case 3:hit(u,v,p*2.6,'big');break;
  case 4:for(const w of E)if(dist(w,v)<1.25)hit(u,w,p*1.75,'fire');break;
  case 5:for(const w of E)if(dist(w,u)<1.7){w.st=Math.max(w.st,.9);hit(u,w,p*1.3,'big')}break;
  case 6:{hit(u,v,p*1.6,'big');const w=near(v,E.filter(z=>z!==v&&!z.dead));if(w)hit(u,w,p*1.6,'big');break}
  case 7:for(const w of A)w.sh+=u.mx*(w===u?.2:.1);break;
  case 8:E.slice().sort((p,q)=>dist(u,p)-dist(u,q)||p.id-q.id).slice(0,3).forEach(w=>{w.sl=2;hit(u,w,p*1.25,'ink')});break;
  case 9:{let w=E[0];for(const z of E)if(z.hp<w.hp)w=z;hit(u,w,p*2.3,'star');break}
  case 10:v.st=Math.max(v.st,1);v.y+=u.side?.7:-.7;v.y=Math.max(.2,Math.min(4.8,v.y));hit(u,v,p*2,'big');break;
  case 11:for(const w of E)hit(u,w,p*.95,'star');break}};
 const snap=()=>{if(rec)sn.push(U.map(u=>[u.x,u.y,u.hp/u.mx,Math.min(1,u.sh/u.mx),u.dead,u.st>0?1:u.sl>0?2:0,u.tg]))};snap();
 for(let k=1;k<=155;k++){t=k*DT;const od=k%2?U:U.slice().reverse();
  for(const u of od){if(u.dead)continue;const E=al(1-u.side);if(!E.length)break;
   if(u.rg)u.hp=Math.min(u.mx,u.hp+u.mx*u.rg*DT);
   if(u.st>0){u.st-=DT;continue}if(u.sl>0)u.sl-=DT;
   const v=near(u,E),d=dist(u,v),h=H[u.h];u.tg=v.id;u.cd-=DT*(u.sl>0?.6:1);
   if(d>h.r){const q=Math.min(h.s*DT*(u.sl>0?.6:1),d-h.r+.02);u.x+=(v.x-u.x)/d*q;u.y+=(v.y-u.y)/d*q}
   else if(u.cd<=0){u.cd+=u.iv;if(u.cd<0)u.cd=u.iv;if(++u.n>=h.m){u.n=0;skill(u,v,E,al(u.side))}else hit(u,v,u.a*(.92+rd()*.16),h.r>2?'shot':'hit')}}
  /* 서로 겹치지 않게 살짝 밀기 */
  for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const p=U[i],q=U[j];if(p.dead||q.dead)continue;let d=dist(p,q);if(d<.72){if(d<.01){q.x+=.02;d=.02}const z=(.72-d)*.25,dx=(q.x-p.x)/d*z,dy=(q.y-p.y)/d*z;p.x-=dx;p.y-=dy;q.x+=dx;q.y+=dy}}
  for(const u of U){u.x=Math.max(-.3,Math.min(3.3,u.x));u.y=Math.max(.1,Math.min(4.9,u.y))}
  snap();const na=al(0).length,nb=al(1).length;if(!na||!nb){win=na?0:nb?1:2;break}}
 if(win<0){const s=[0,1].map(q=>al(q).reduce((z,u)=>z+u.hp,0));win=Math.abs(s[0]-s[1])<1e-6?2:s[0]>s[1]?0:1}
 return{win,t,U:U.map(u=>({id:u.id,side:u.side,h:u.h,s:u.s})),ev,sn,left:win===2?0:al(win).length}}
/* 대진: 살아남은 사람끼리 돌아가며 붙어요. 홀수면 한 명은 다른 사람의 그림자와 싸워요. g=1이면 b는 그림자 */
function pairs(al,r){const n=al.length;if(n<2)return[];if(n===2)return[{a:al[0],b:al[1]}];
 if(n===3){const z=r%3,p=al[(z+1)%3],q=al[(z+2)%3];return[{a:Math.min(p,q),b:Math.max(p,q)},{a:al[z],b:r%2?p:q,g:1}]}
 const M=[[0,1,2,3],[0,2,1,3],[0,3,1,2]][r%3];return[{a:al[M[0]],b:al[M[1]]},{a:al[M[2]],b:al[M[3]]}]}
const loss=(r,left)=>2+r+Math.min(4,left);
/* 로봇의 판: 씨앗으로 정해져서 모든 폰에서 같아요. lv 0 쉬움 ~ 2 어려움 */
function botB(seed,k,r,lv){const rd=rng(seed+k*7919+3),f=Math.floor(rd()*4),g=(f+1+Math.floor(rd()*3))%4,q=(lv===0?.3:lv===2?.74:.52)+rd()*.12;let gold=0;for(let i=0;i<=r;i++)gold+=income(i);gold*=q;
 const inF=H.map((h,i)=>i).filter(i=>H[i].f===f),inG=H.map((h,i)=>i).filter(i=>H[i].f===g),rest=H.map((h,i)=>i).filter(i=>H[i].f!==f&&H[i].f!==g);for(let i=rest.length-1;i>0;i--){const j=Math.floor(rd()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
 const mt=r<2?1:r<4?2:3,L=inF.concat(inG,rest).filter(i=>H[i].t<=mt),T=[];for(const h of L){if(T.length>=cap(r))break;if(gold>=H[h].t||T.length<2){T.push({h,s:1});gold-=H[h].t}}
 for(const s of[1,2])for(const u of T){const c=H[u.h].t*2*(s===1?1:3);if(u.s===s&&gold>=c){gold-=c;u.s++}}
 const b=Array(8).fill(null),fr=[1,2,0,3],bk=[5,6,4,7];for(const u of T){const o=H[u.h].job==='앞'?fr.concat(bk):bk.concat(fr);b[o.find(i=>!b[i])]=u}return enc(b)}
const total=()=>ROUNDS*RT;
function phase(m,now){const t=now-m.at;if(t<0)return{ph:'wait',r:0,t,left:-t};const r=Math.floor(t/RT);if(r>=ROUNDS)return{ph:'end',r:ROUNDS,t:t-total(),left:0};let q=t-r*RT;if(q<PREP)return{ph:'prep',r,t:q,left:PREP-q};q-=PREP;if(q<LOCK)return{ph:'lock',r,t:q,left:LOCK-q};q-=LOCK;if(q<FIGHT)return{ph:'fight',r,t:q,left:FIGHT-q};q-=FIGHT;return{ph:'res',r,t:q,left:RES-q}}
R.SquadCore={MAXP,HP,ROUNDS,PREP,LOCK,FIGHT,RES,RT,DT,COLS,CELLS,FAM,H,SM,EMPTY,rng,cap,income,odds,enc,dec,okB,fit,syn,fight,pairs,loss,botB,phase,total};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.SquadCore;

/* 물풍선 대작전: 규칙 (화면과 상관없는 부분). 방장이 계산하고, 모두가 같은 상태를 받아 그려요.
   칸은 가로 11, 세로 13. 0 길 · 1 바위 · 2 부서지는 상자 · 4 떨어진 조개 바위 */
(function(R){
const X=11,Z=13,N=X*Z,DT=1/30,FUSE=2.5,WET=.46,TRAP=5.2,RISE=100,GAP=.27;
/* 친구 넷: 처음 가진 힘이 달라요 */
const H=[
 {k:'duck',n:'꽥꽥 오리',r:'물줄기 길게',c:'#ffd23a',len:3,bal:1,spd:1,pin:0,d:'물줄기가 한 칸 더 길게 시작해요. 멀리서 노리기 좋아요.'},
 {k:'peng',n:'뒤뚱 펭귄',r:'발이 빨라요',c:'#5aa7ff',len:2,bal:1,spd:3,pin:0,d:'제일 빠르게 시작해요. 물줄기를 요리조리 피해요.'},
 {k:'hipp',n:'통통 하마',r:'풍선 두 개',c:'#ff8fb4',len:2,bal:2,spd:1,pin:0,d:'물풍선 두 개로 시작해요. 앞뒤를 막아 가두기 좋아요.'},
 {k:'octo',n:'말랑 문어',r:'바늘 하나',c:'#a87bff',len:2,bal:1,spd:1,pin:1,d:'바늘을 하나 갖고 시작해요. 갇혀도 한 번은 스스로 나와요.'}];
/* 아이템: 물줄기 풍선 신발 발차기 바늘 */
const IT=['len','bal','spd','kick','pin'],MX={len:7,bal:6,spd:6,kick:1,pin:2};
const MAPS=[
 ['...........','.#.#.#.#.#.','...........','.#.#.#.#.#.','...........','.#.#...#.#.','...........','.#.#...#.#.','...........','.#.#.#.#.#.','...........','.#.#.#.#.#.','...........'],
 ['...........','.##.....##.','.#..#.#..#.','....#.#....','.#.......#.','.#..#.#..#.','...........','.#..#.#..#.','.#.......#.','....#.#....','.#..#.#..#.','.##.....##.','...........'],
 ['...........','.#..#.#..#.','...........','..##...##..','.....#.....','.#.......#.','...#...#...','.#.......#.','.....#.....','..##...##..','...........','.#..#.#..#.','...........']];
const START=[[0,12],[10,12],[5,12],[10,0],[0,0],[5,0]];/* 앞 셋은 아래, 뒤 셋은 위 */
const cl=(v,a,b)=>v<a?a:v>b?b:v,ab=Math.abs,ix=(x,z)=>z*X+x,inn=(x,z)=>x>=0&&z>=0&&x<X&&z<Z,D4=[[1,0],[-1,0],[0,1],[0,-1]];
function rng(s){s=s>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
/* 조개 바위가 떨어지는 차례: 바깥에서 안으로 빙글빙글 */
const SPI=(()=>{const o=[];let a=0,b=0,c=X-1,d=Z-1;while(a<=c&&b<=d){for(let x=a;x<=c;x++)o.push(ix(x,b));for(let z=b+1;z<=d;z++)o.push(ix(c,z));if(d>b)for(let x=c-1;x>=a;x--)o.push(ix(x,d));if(c>a)for(let z=d-1;z>b;z--)o.push(ix(a,z));a++;b++;c--;d--}return o.slice(0,N-9)})();
function make(p,seed,lv,mode,map){/* p:[{h,t,b}] · mode 0 편 대결, 1 각자 */
 const r=rng(seed),M=MAPS[map]||MAPS[0],m=new Array(N).fill(0),box=new Array(N).fill(-1);
 for(let z=0;z<Z;z++)for(let x=0;x<X;x++)if(M[z][x]==='#')m[ix(x,z)]=1;
 const clear=new Set();for(const[a,b]of START){clear.add(ix(a,b));for(const[dx,dz]of D4)if(inn(a+dx,b+dz))clear.add(ix(a+dx,b+dz));const s=b?-1:1;if(a===5){clear.add(ix(4,b+s));clear.add(ix(6,b+s))}else clear.add(ix(a,b+2*s))}
 const free=[];for(let i=0;i<N/2;i++)if(!m[i]&&!clear.has(i)&&!clear.has(N-1-i)&&r()<.8){m[i]=2;m[N-1-i]=2;free.push(i);if(N-1-i!==i)free.push(N-1-i)}
 /* 상자 속 아이템은 위아래 똑같이 나눠요 */
 for(const i of free){if(i>N/2)continue;if(r()<.56){const q=r(),k=q<.3?0:q<.6?1:q<.82?2:q<.92?3:4;box[i]=k;box[N-1-i]=r()<.85?k:r()<.5?0:1}}
 const team=[0,0],sp=p.map((q,i)=>mode?[START[0],START[3],START[1],START[4],START[2],START[5]][i]:START[(q.t?3:0)+team[q.t]++]);
 return{t:0,n:0,seed,lv:lv==null?1:lv,mode:mode|0,map:map|0,m,box,it:[],bl:[],w:[],rs:0,ev:[],en:0,bi:0,over:0,win:-1,hum:-1,h:p.map((q,i)=>{const c=H[q.h];return{i,h:q.h,t:mode?i:q.t,b:q.b?1:0,x:sp[i][0],z:sp[i][1],a:sp[i][1]?Math.PI:0,len:c.len,bal:c.bal,spd:c.spd,pin:c.pin,kick:0,st:0,tr:0,by:-1,inv:1.6,out:0,cd:0,k:0,sv:0,bx:0,mx:0,mz:0,ax:0,ai:{th:r()*.2,pa:null,wt:0}}})}}
function ev(S,k,a,b,c,d){S.ev.push([++S.en,k,a,b,c,d].map(v=>typeof v==='number'?Math.round(v*100)/100:v));if(S.ev.length>30)S.ev.shift()}
const cx=v=>cl(Math.round(v),0,X-1),cz=v=>cl(Math.round(v),0,Z-1);
const balAt=(S,x,z)=>S.bl.find(b=>cx(b.x)===x&&cz(b.z)===z);
/* 걷기: 길을 따라 네 방향. 모퉁이에서는 저절로 줄을 맞춰 줘요 */
function wall(S,x,z){return!inn(x,z)||S.m[ix(x,z)]>0}
function block(S,h,x,z){if(wall(S,x,z))return true;for(const b of S.bl)if(cx(b.x)===x&&cz(b.z)===z&&(ab(b.x-h.x)>=.86||ab(b.z-h.z)>=.86))return true;return false}
const speed=h=>h.tr>0?.55:3.05+h.spd*.36;
function go(S,h,ax,s,step){/* ax 0 가로, 1 세로 */const A=ax?'z':'x',O=ax?'x':'z',a=h[A],o=h[O],ra=Math.round(a),lo=Math.round(o),at=(p,l)=>ax?block(S,h,l,p):block(S,h,p,l);let lane=lo;
 const fwd=(ra-a)*s>.02?ra:ra+s;if(at(fwd,lo)){const q=o>lo+.12?lo+1:o<lo-.12?lo-1:null;if(q!=null&&!at(ra,q)&&!at(ra+s,q))lane=q;else{/* 벽 앞: 가운데까지만 */if((ra-a)*s>0){const v=Math.min(step,ab(ra-a));h[A]+=s*v;return v}return 0}}
 let left=step,mv=0;const d=lane-o;if(ab(d)>.001){const v=Math.min(left,ab(d));h[O]+=Math.sign(d)*v;left-=v;mv+=v}
 if(left>0){let t=a+s*left;const n=(ra-a)*s>.02?ra:ra+s;if((t-n)*s>0&&at(n+s,lane))t=n;h[A]=t;mv+=ab(t-a)}return mv}
function walk(S,h,dx,dz,dt){const l=Math.hypot(dx,dz);if(l<.2)return 0;const step=speed(h)*dt*Math.min(1,l+.25);
 if(h.out){/* 구름은 어디든 떠다녀요 */h.x=cl(h.x+dx/l*step*1.25,0,X-1);h.z=cl(h.z+dz/l*step*1.25,0,Z-1);h.a=Math.atan2(dx,dz);return step}
 let ax=ab(dx)>ab(dz)*(h.ax?1.25:.8)?0:1;const ot=ax?dx:dz;const s=Math.sign(ax?dz:dx);h.a=ax?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2);let v=go(S,h,ax,s,step);if(v>.001){h.ax=ax;return v}
 /* 막혔으면 살짝 기운 쪽으로 */if(ab(ot)>.38*l){v=go(S,h,1-ax,Math.sign(ot),step);if(v>.001){h.ax=1-ax;h.a=ax?(ot>0?Math.PI/2:-Math.PI/2):(ot>0?0:Math.PI)}}return v}
/* 물풍선 놓기 · 바늘 · 구름 물방울 */
const mine=(S,h)=>S.bl.reduce((a,b)=>a+(b.o===h.i?1:0),0);
function canDrop(S,h){const x=cx(h.x),z=cz(h.z);if(S.over||wall(S,x,z)||balAt(S,x,z))return false;if(h.out)return h.cd<=0&&S.t<RISE+20&&!S.h.some(o=>!o.out&&cx(o.x)===x&&cz(o.z)===z);return h.tr<=0&&mine(S,h)<h.bal}
function press(S,h){if(S.over)return false;if(!h.out&&h.tr>0){if(h.pin>0){h.pin--;h.tr=0;h.inv=1.5;ev(S,'f',h.i,h.i);return true}return false}
 if(!canDrop(S,h))return false;const x=cx(h.x),z=cz(h.z);S.bl.push({i:++S.bi,x,z,o:h.i,t:h.out?2:FUSE,r:h.out?1:h.len,vx:0,vz:0});if(h.out)h.cd=8;ev(S,'b',x,z,h.i);return true}
function trap(S,h,by){if(h.out||h.tr>0||h.inv>0)return;h.tr=TRAP;h.by=by;ev(S,'t',h.i,by)}
function out(S,h,by){if(h.out)return;h.out=S.t;h.tr=0;h.cd=4;if(by>=0&&by!==h.i&&S.h[by].t!==h.t)S.h[by].k++;ev(S,'o',h.i,by,h.x,h.z);
 /* 갖고 있던 것을 조금 떨어뜨려요 */const c=H[h.h],L=[];for(let k=0;k<5;k++){const q=IT[k],n=h[q]-(c[q]||0);for(let j=0;j<n;j++)L.push(k)}const r=rng(S.seed+S.en*77);for(let j=0;j<4&&L.length;j++){const k=L.splice(Math.floor(r()*L.length),1)[0];for(let q=0;q<20;q++){const x=Math.floor(r()*X),z=Math.floor(r()*Z);if(!S.m[ix(x,z)]&&!S.it.some(e=>e[0]===ix(x,z))&&!balAt(S,x,z)){S.it.push([ix(x,z),k]);break}}}}
/* 물줄기가 닿는 칸 */
function reach(m,x,z,r,box){const o=[ix(x,z)];for(const[dx,dz]of D4)for(let k=1;k<=r;k++){const a=x+dx*k,b=z+dz*k;if(!inn(a,b))break;const q=m[ix(a,b)];if(q===1||q===4)break;if(q===2){box&&box.push(ix(a,b));break}o.push(ix(a,b))}return o}
function burst(S,b){const x=cx(b.x),z=cz(b.z);S.bl=S.bl.filter(e=>e!==b);const bx=[],c=reach(S.m,x,z,b.r,bx);ev(S,'x',x,z,b.r,b.o);
 S.it=S.it.filter(e=>!c.includes(e[0]));for(const i of c){const w=S.w.find(e=>e.i===i);if(w){w.t=WET;w.o=b.o}else S.w.push({i,t:WET,o:b.o})}
 for(const i of bx){if(S.m[i]!==2)continue;S.m[i]=0;S.h[b.o].bx++;const k=S.box[i];S.box[i]=-1;ev(S,'c',i%X,i/X|0,k);if(k>=0)S.it.push([i,k])}
 for(const e of S.bl)if(e.t>.09&&c.includes(ix(cx(e.x),cz(e.z)))){e.t=.09;if(e.vx||e.vz){e.x=cx(e.x);e.z=cz(e.z);e.vx=e.vz=0}}}
/* ---------- 로봇 ---------- */
/* 칸마다 물이 닿을 시각과 마를 시각 */
function danger(S,add,me,late){/* late: 남이 막 놓은 풍선은 조금 늦게 알아채요 */const T=new Float32Array(N).fill(99),E=new Float32Array(N).fill(-1),L=S.bl.filter(b=>me==null||b.o===me||b.t<FUSE-late||b.t<.8).map(b=>({x:cx(b.x+b.vx*.3),z:cz(b.z+b.vz*.3),r:b.r,t:b.t}));if(add)L.push(add);for(const b of L)b.c=reach(S.m,b.x,b.z,b.r);L.sort((a,b)=>a.t-b.t);for(let k=0;k<3;k++)for(const a of L)for(const b of L)if(b.t>a.t+.09&&a.c.includes(ix(b.x,b.z)))b.t=a.t+.09;
 for(const b of L)for(const i of b.c){T[i]=Math.min(T[i],b.t);E[i]=Math.max(E[i],b.t+WET)}for(const w of S.w){T[w.i]=0;E[w.i]=Math.max(E[w.i],w.t)}
 if(S.t>RISE-3.5)for(let k=S.rs;k<SPI.length;k++){const t=RISE+k*GAP-S.t;if(t>3.4)break;T[SPI[k]]=Math.min(T[SPI[k]],Math.max(0,t));E[SPI[k]]=99}return{T,E}}
function field(S,h,dg,v){/* 안전하게 닿을 수 있는 칸과 걸리는 시간 */const d=new Float32Array(N).fill(-1),p=new Int16Array(N).fill(-1),sx=cx(h.x),sz=cz(h.z),s=ix(sx,sz),st=1/v;d[s]=0;const Q=[s];for(let q=0;q<Q.length;q++){const i=Q[q],x=i%X,z=i/X|0,t=d[i]+st;for(const[dx,dz]of D4){const a=x+dx,b=z+dz;if(!inn(a,b))continue;const j=ix(a,b);if(d[j]>=0||S.m[j]>0||S.bl.some(e=>cx(e.x)===a&&cz(e.z)===b))continue;if(dg&&dg.T[j]<98&&t>dg.T[j]-st*.62-.08&&t<dg.E[j]+.12)continue;d[j]=t;p[j]=i;Q.push(j)}}return{d,p,s,Q}}
const path=(F,i)=>{const o=[];while(i>=0&&i!==F.s){o.unshift(i);i=F.p[i]}return o};
function think(S,h,r){const A=h.ai,lv=h.t===S.hum?1:S.lv,v=speed(h),late=[1.15,.75,.4][lv],dg=danger(S,null,h.i,late),me=ix(cx(h.x),cz(h.z)),F=field(S,h,dg,v),foes=S.h.filter(o=>o.t!==h.t&&!o.out),pals=S.h.filter(o=>o.t===h.t&&o!==h&&!o.out);A.pa=null;
 const safe=i=>dg.T[i]>98;
 /* 피하기가 먼저 */if(!safe(me)){let b=-1,bs=1e9;for(const i of F.Q){if(!safe(i))continue;let e=0;for(const[dx,dz]of D4){const a=i%X+dx,c=(i/X|0)+dz;if(inn(a,c)&&!S.m[ix(a,c)])e++}const s=F.d[i]-e*.06;if(s<bs){bs=s;b=i}}if(b>=0){A.pa=path(F,b);return}
  /* 길이 없으면 가장 늦게 젖는 곳 */const G2=field(S,h,null,v);let w=-1,ws=-1;for(const i of G2.Q)if(dg.T[i]>ws&&G2.d[i]<dg.T[i]){ws=dg.T[i];w=i}if(w>=0)A.pa=path(G2,w);return}
 const goTo=(o,m)=>{const i=ix(cx(o.x),cz(o.z));let b=-1;if(F.d[i]>=0)b=i;else for(const[dx,dz]of D4){const a=cx(o.x)+dx,c=cz(o.z)+dz;if(inn(a,c)&&F.d[ix(a,c)]>=0&&(b<0||F.d[ix(a,c)]<F.d[b]))b=ix(a,c)}return b>=0&&F.d[b]<m?b:-1};
 let b=-1,bs=1e9;for(const o of pals)if(o.tr>0){const i=goTo(o,o.tr-.2);if(i>=0&&F.d[i]<bs){bs=F.d[i];b=i}}for(const o of foes)if(o.tr>0){const i=goTo(o,Math.min(o.tr-.1,lv?4:1.6));if(i>=0&&F.d[i]+.3<bs){bs=F.d[i]+.3;b=i}}
 if(b>=0){A.pa=path(F,b);if(!A.pa.length)A.pa=[me];return}
 /* 여기 놓아도 도망칠 수 있나? */const esc=()=>{const a={x:me%X,z:me/X|0,r:h.len,t:FUSE},D2=danger(S,a);let ok=false,n=0;const g={...S,bl:S.bl};const F2=field(g,h,D2,v);for(const i of F2.Q)if(D2.T[i]>98&&F2.d[i]<FUSE-.55){ok=true;n++}return ok&&n>1};
 const can=mine(S,h)<h.bal&&!balAt(S,me%X,me/X|0),bx=[],hit=reach(S.m,me%X,me/X|0,h.len,bx),up=S.t<6+(2-lv)*7;
 const fd=foes.reduce((a,o)=>o.inv>0||o.tr>0?a:Math.min(a,ab(o.x-h.x)+ab(o.z-h.z)+(hit.includes(ix(cx(o.x),cz(o.z)))?0:1.2)),99),near=fd<=(lv>1?5:lv?4:2.6),pal=pals.some(o=>hit.includes(ix(cx(o.x),cz(o.z)))&&ab(o.x-h.x)+ab(o.z-h.z)<2.3);
 if(can&&!pal&&near&&!up&&r()<[.2,.55,.9][lv]*(S.t>RISE-25?1.3:1)&&esc()){A.drop=1;A.th=.05;return}
 if(can&&bx.length&&r()<[.55,.9,1][lv]&&(bx.length>1||r()<.6)&&esc()){A.drop=1;A.th=.05;return}
 /* 갈 곳 고르기: 아이템, 상자 옆, 상대 쪽 */let g=-1,gs=-1e9;const left=S.m.reduce((a,q)=>a+(q===2?1:0),0),hunt=lv>1?1:lv?.75:.45;for(const i of F.Q){if(!safe(i)||F.d[i]>5)continue;let s=-F.d[i]*1.7+r()*.5;const it=S.it.find(e=>e[0]===i);if(it&&h[IT[it[1]]]<MX[IT[it[1]]])s+=5.5;const q=[];reach(S.m,i%X,i/X|0,h.len,q);s+=Math.min(3,q.length)*1.5;
   if(S.t>12||left<14){let d=99;for(const o of foes)d=Math.min(d,ab(o.x-i%X)+ab(o.z-(i/X|0)));s-=d*hunt*(left<34||S.t>40?1.25:.5);if(d<1)s-=.8}
   if(S.t>RISE-14){s-=(ab(i%X-5)+ab((i/X|0)-6))*1.1}if(s>gs){gs=s;g=i}}
 if(g>=0&&g!==me)A.pa=path(F,g)}
function bot(S,h,dt,r){const A=h.ai,lv=h.t===S.hum?1:S.lv;h.mx=h.mz=0;A.th-=dt;
 if(h.out){/* 구름 로봇은 상대 위로 */if(A.th<=0){A.th=1.2+r();const f=S.h.filter(o=>o.t!==h.t&&!o.out);A.g=f.length?f[Math.floor(r()*f.length)]:null}if(A.g&&!A.g.out){const dx=A.g.x+(h.i%2?1:-1)-h.x,dz=A.g.z-h.z,l=Math.hypot(dx,dz);if(l>.3){h.mx=dx/l*.7;h.mz=dz/l*.7}else if(h.cd<=0&&r()<dt*[.15,.35,.7][lv])press(S,h)}return}
 if(h.tr>0){if(h.pin>0&&h.tr<TRAP-1.2-r()*3)press(S,h);return}
 if(A.th<=0){A.th=[.3,.17,.1][lv]*(.8+r()*.4);A.drop=0;think(S,h,r)}
 if(A.drop){A.drop=0;if(press(S,h)){think(S,h,r)}}
 if(A.pa&&A.pa.length){const i=A.pa[0],x=i%X,z=i/X|0,dx=x-h.x,dz=z-h.z;if(ab(dx)<.06&&ab(dz)<.06){A.pa.shift();if(A.pa.length)return bot2(S,h,A.pa[0]);return}bot2(S,h,i)}else{const dx=cx(h.x)-h.x,dz=cz(h.z)-h.z;if(ab(dx)+ab(dz)>.08&&!block(S,h,cx(h.x),cz(h.z)))bot2(S,h,ix(cx(h.x),cz(h.z)))}}
function bot2(S,h,i){const x=i%X,z=i/X|0,dx=x-h.x,dz=z-h.z,v=speed(h)*DT,k=d=>Math.sign(d)*Math.min(1,Math.max(.21,ab(d)/v-.25));/* 줄을 먼저 맞추고 앞으로 */if(ab(dx)>.05&&ab(dz)>.05){if(ab(dx)<ab(dz))h.mx=k(dx);else h.mz=k(dz)}else if(ab(dx)>ab(dz))h.mx=k(dx);else h.mz=k(dz)}
/* ---------- 한 걸음 ---------- */
function step(S,dt){if(S.over)return;S.n++;S.t+=dt;const r=rng(S.seed^(S.n*2654435761));
 for(const h of S.h){h.inv=Math.max(0,h.inv-dt);h.cd=Math.max(0,h.cd-dt);if(h.b)bot(S,h,dt,r);if(S.over)return;
  const ox=h.x,oz=h.z,v=walk(S,h,h.mx,h.mz,dt);
  /* 뻥 차기 */if(!h.out&&h.kick&&h.tr<=0&&v<.02&&Math.hypot(h.mx,h.mz)>.5){const ax=ab(h.mx)>ab(h.mz),dx=ax?Math.sign(h.mx):0,dz=ax?0:Math.sign(h.mz),b=balAt(S,cx(h.x)+dx,cz(h.z)+dz);if(b&&!b.vx&&!b.vz){const a=cx(b.x)+dx,c=cz(b.z)+dz;h.kt=(h.kt||0)+dt;if(h.kt>.07&&!wall(S,a,c)&&!balAt(S,a,c)&&!S.h.some(o=>!o.out&&cx(o.x)===a&&cz(o.z)===c)){b.vx=dx*8.5;b.vz=dz*8.5;ev(S,'k',b.x,b.z,h.i);h.kt=0}}}else h.kt=0;
  if(h.tr>0){h.tr-=dt;if(h.tr<=0){out(S,h,h.by);continue}for(const o of S.h){if(o===h||o.out||o.tr>0)continue;if(Math.hypot(o.x-h.x,o.z-h.z)<.68){if(o.t===h.t){h.tr=0;h.inv=1.3;o.sv++;ev(S,'f',h.i,o.i)}else out(S,h,o.i);break}}}
  else if(!h.out){const i=ix(cx(h.x),cz(h.z)),k=S.it.findIndex(e=>e[0]===i);if(k>=0){const q=S.it[k][1],n=IT[q];S.it.splice(k,1);if(h[n]<MX[n])h[n]++;ev(S,'i',h.i,q)}}}
 for(const b of S.bl.slice()){if(b.vx||b.vz){const nx=b.x+b.vx*dt,nz=b.z+b.vz*dt,sx=Math.sign(b.vx),sz=Math.sign(b.vz),px=cx(b.x),pz=cz(b.z),a=px+sx,c=pz+sz,past=(nx-px)*sx+(nz-pz)*sz>=0;if(past&&(wall(S,a,c)||S.bl.some(o=>o!==b&&cx(o.x)===a&&cz(o.z)===c)||S.h.some(o=>!o.out&&cx(o.x)===a&&cz(o.z)===c))){b.x=px;b.z=pz;b.vx=b.vz=0}else{b.x=nx;b.z=nz}}b.t-=dt}
 for(let g=0;g<30;g++){const b=S.bl.find(e=>e.t<=0);if(!b)break;burst(S,b)}
 for(const w of S.w){w.t-=dt;if(w.t>.06)for(const h of S.h)if(!h.out&&ix(cx(h.x),cz(h.z))===w.i)trap(S,h,w.o)}S.w=S.w.filter(w=>w.t>0);
 /* 조개 바위 */while(S.rs<SPI.length&&S.t>=RISE+S.rs*GAP){const i=SPI[S.rs++],x=i%X,z=i/X|0;if(S.m[i]!==1){S.m[i]=4;S.it=S.it.filter(e=>e[0]!==i);const b=balAt(S,x,z);if(b)S.bl=S.bl.filter(e=>e!==b);S.w=S.w.filter(w=>w.i!==i)}ev(S,'r',x,z);for(const h of S.h)if(!h.out){if(cx(h.x)===x&&cz(h.z)===z)out(S,h,-1)}}
 const al=[...new Set(S.h.filter(h=>!h.out).map(h=>h.t))];if(al.length<2||S.t>RISE+SPI.length*GAP+12){let w=-2;if(al.length===1)w=al[0];else if(al.length>1){/* 끝까지 버티면: 남은 사람, 잡은 수, 부순 상자 차례로 따져요 */const c=t=>S.h.reduce((a,h)=>a+(h.t===t?(h.out?0:10000)+h.k*300+h.sv*20+h.bx:0),0);const s=al.sort((a,b)=>c(b)-c(a));w=c(s[0])>c(s[1])?s[0]:-2}S.over=S.t;S.win=w;ev(S,'e',w)}}
/* ---------- 보내기 · 받기 ---------- */
const f1=v=>Math.round(v*10)/10,f2=v=>Math.round(v*100)/100,V5='0123456789abcdefghijklmnopqrstuvwxyz';
function pack(S){let m='';for(let i=0;i<N;i+=2)m+=V5[S.m[i]*5+(i+1<N?S.m[i+1]:0)];return JSON.stringify([f2(S.t),S.h.map(h=>[f2(h.x),f2(h.z),f1(h.a),h.len,h.bal,h.spd,h.pin,h.kick,f1(h.tr),f1(h.inv),f2(h.out),f1(h.cd),h.k,h.sv,h.bx]),m,S.it.map(e=>e[0]*5+e[1]),S.bl.map(b=>[b.i,f2(b.x),f2(b.z),b.o,f2(b.t),b.r,b.vx,b.vz]),S.w.map(w=>[w.i,f2(w.t),w.o]),S.rs,S.ev.slice(-16),S.en,S.n,S.bi,S.over?f2(S.over):0,S.win])}
const num=a=>Array.isArray(a)&&a.every(n=>typeof n==='number'&&isFinite(n));
function unpack(S,s){let v;try{v=JSON.parse(s)}catch(e){return false}if(!Array.isArray(v)||v.length<13||!Array.isArray(v[1])||v[1].length!==S.h.length||v[1].some(a=>!num(a)||a.length<15)||typeof v[2]!=='string'||v[2].length!==Math.ceil(N/2)||!num(v[3])||!Array.isArray(v[4])||v[4].length>60||!Array.isArray(v[5])||v[5].length>N||!Array.isArray(v[7]))return false;
 S.t=+v[0]||0;v[1].forEach((a,i)=>{const h=S.h[i];h.x=cl(a[0],0,X-1);h.z=cl(a[1],0,Z-1);h.a=a[2];h.len=cl(a[3],1,7);h.bal=cl(a[4],1,6);h.spd=cl(a[5],0,6);h.pin=cl(a[6],0,2);h.kick=a[7]?1:0;h.tr=a[8];h.inv=a[9];h.out=a[10];h.cd=a[11];h.k=a[12];h.sv=a[13];h.bx=a[14]});
 for(let i=0;i<N;i+=2){const q=Math.max(0,V5.indexOf(v[2][i/2]));S.m[i]=q/5|0;if(i+1<N)S.m[i+1]=q%5}S.it=v[3].map(q=>[cl(q/5|0,0,N-1),q%5]);S.bl=v[4].filter(a=>num(a)&&a.length>7&&S.h[a[3]]).map(a=>({i:a[0],x:cl(a[1],0,X-1),z:cl(a[2],0,Z-1),o:a[3],t:a[4],r:cl(a[5],1,7),vx:a[6],vz:a[7]}));S.w=v[5].filter(a=>num(a)&&a.length>2&&a[0]>=0&&a[0]<N&&S.h[a[2]]).map(a=>({i:a[0],t:a[1],o:a[2]}));
 S.rs=cl(+v[6]||0,0,SPI.length);S.ev=v[7].filter(e=>Array.isArray(e)&&typeof e[0]==='number'&&typeof e[1]==='string');S.en=+v[8]||0;S.n=+v[9]||0;S.bi=+v[10]||0;S.over=+v[11]||0;S.win=+v[12];return true}
R.SplashCore={X,Z,N,DT,FUSE,TRAP,RISE,GAP,SPI,H,IT,MX,MAPS,make,step,walk,press,canDrop,mine,reach,pack,unpack,wall,balAt,ix,rng,cl,speed};
})(typeof window!=='undefined'?window:globalThis);

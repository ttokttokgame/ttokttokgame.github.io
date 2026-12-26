/* 나사 풀기 3D: 판과 나사 규칙, 판 만들기, 길 찾기 (화면과 따로) */
(function(G){
const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return((s^s>>>15)>>>0)/4294967296};
/* 물건: 몸통 [가운데 x,y,z, 가로,높이,깊이, 판을 붙일 면]. 면 F앞 B뒤 R오른쪽 L왼쪽 T위 */
const MOD={gift:{n:'선물 상자',b:[[0,0,0,3,3,3,'FBRLT']]},robot:{n:'로봇',b:[[0,-.6,0,3,3,2,'FBRL'],[0,2.05,0,2,2,2,'FBRL']]},block:{n:'장난감 성',b:[[0,-.8,0,4,2,3,'FBRL'],[-1.5,1.2,0,1,2,2,'FBL'],[1.5,1.2,0,1,2,2,'FBR']]},
car:{n:'자동차',b:[[0,-.5,0,3,1,5,'FBRL'],[0,.5,-.5,3,1,3,'FBRLT']]},bus:{n:'버스',b:[[0,.2,0,2,3,5,'FBRLT']]},train:{n:'기차',b:[[0,0,1,2,2,3,'FRL'],[0,.5,-1.5,2,3,2,'BRLT']]},
house:{n:'집',b:[[0,-.4,0,4,3,3,'FBRL']]},tv:{n:'텔레비전',b:[[0,0,0,4,3,2,'FBRL']]},washer:{n:'세탁기',b:[[0,0,0,3,4,3,'FBRLT']]},
sub:{n:'잠수함',b:[[0,-.4,0,2,2,5,'FRL'],[0,1.1,0,2,1,2,'FBRL']]},ship:{n:'배',b:[[0,-.9,0,3,1,5,'FBRL'],[0,.6,-.5,2,2,3,'FBRL']]},crab:{n:'꽃게 로봇',b:[[0,0,0,4,2,3,'FB'],[-3,.2,.4,1,2,2,'FBLT'],[3,.2,.4,1,2,2,'FBRT']]},
rocket:{n:'로켓',b:[[0,-1,0,2,3,2,'FBRL'],[0,1.5,0,2,2,2,'FBRL']]},rover:{n:'탐사차',b:[[0,-.2,0,4,1,4,'FBRL'],[0,1.3,-1,2,2,2,'FBRL']]},station:{n:'우주 정거장',b:[[0,0,0,2,2,2,'FB'],[-2.1,0,0,2,1,2,'FBTL'],[2.1,0,0,2,1,2,'FBTR'],[0,2,0,2,2,2,'FBRL']]}};
const LIST=[['gift','robot','block'],['car','bus','train'],['house','tv','washer'],['sub','ship','crab'],['rocket','rover','station']];
/* 면의 칸 수 [가로, 세로] */
const dim=(b,f)=>f==='T'?[b[3],b[5]]:f==='F'||f==='B'?[b[3],b[4]]:[b[5],b[4]];
/* 면 위 좌표(u 오른쪽, v 위)를 물건 좌표로. 밖을 보는 방향과 두 축 */
const AX={F:[[0,0,1],[1,0,0],[0,1,0]],B:[[0,0,-1],[-1,0,0],[0,1,0]],R:[[1,0,0],[0,0,-1],[0,1,0]],L:[[-1,0,0],[0,0,1],[0,1,0]],T:[[0,1,0],[1,0,0],[0,0,-1]]};
function at(b,f,u,v,o){const[n,a,c]=AX[f],[W,H]=dim(b,f),d=(f==='T'?b[4]:f==='F'||f==='B'?b[5]:b[3])/2+o;return[0,1,2].map(i=>b[i]+n[i]*d+a[i]*(u-W/2)+c[i]*(v-H/2))}
/* 판: p 판자 [몸통,면,u,v,가로,세로,층], s 나사 {p 판자 번호,u,v,c 색}, q 공구함 색 차례 */
function layout(m,N,K,R){const B=MOD[m].b,F=[];B.forEach((b,i)=>{for(const f of b[6]){const[W,H]=dim(b,f).map(x=>Math.floor(x+1e-6));if(W&&H)F.push({i,f,W,H,h:new Int8Array(W*H),a:W*H})}});const P=[],S=[];let g=0;
 while(S.length<N&&g++<2500){/* 비어 있는 면부터 */const low=F.filter(q=>q.h.some(x=>!x)),pool=low.length?low:F,q=pool[Math.floor(R()*pool.length)],w=1+Math.floor(R()*Math.min(3,q.W)),h=1+Math.floor(R()*Math.min(3,q.H)),u=Math.floor(R()*(q.W-w+1)),v=Math.floor(R()*(q.H-h+1));if(w*h>6||(w*h===1&&R()<.75&&q.a>1))continue;let mx=0,new0=0;for(let a=u;a<u+w;a++)for(let b=v;b<v+h;b++){mx=Math.max(mx,q.h[b*q.W+a]);if(!q.h[b*q.W+a])new0++}if(mx>=K||(low.length&&!new0&&R()<.85))continue;
  let c=w*h===1?[[0,0]]:w===1?[[0,0],[0,h-1]]:h===1?[[0,0],[w-1,0]]:R()<.45?[[0,0],[w-1,h-1]]:R()<.5?[[0,h-1],[w-1,0]]:[[0,0],[w-1,0],[0,h-1],[w-1,h-1]];if(S.length+c.length>N)c=c.slice(0,N-S.length);for(let a=u;a<u+w;a++)for(let b=v;b<v+h;b++)q.h[b*q.W+a]=mx+1;P.push([q.i,q.f,u,v,w,h,mx]);for(const[a,b]of c)S.push({p:P.length-1,u:u+a,v:v+b,c:-1})}
 return S.length===N?{m,p:P,s:S}:null}
/* 누가 누구를 덮나 */
function link(l){const cov=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[6]>b[6];l.on=l.p.map(b=>l.p.map((a,j)=>cov(a,b)&&a[2]<b[2]+b[4]&&b[2]<a[2]+a[4]&&a[3]<b[3]+b[5]&&b[3]<a[3]+a[5]?j:-1).filter(j=>j>=0));l.sb=l.s.map(s=>{const b=l.p[s.p];return l.p.map((a,j)=>cov(a,b)&&s.u>=a[2]&&s.u<a[2]+a[4]&&s.v>=a[3]&&s.v<a[3]+a[5]?j:-1).filter(j=>j>=0)});return l}
/* 진행 상태. box: 열린 공구함 두 개 {i 차례 번호, n 담은 수} */
const CAP=5;
function make(l){const n=l.p.map(()=>0);l.s.forEach(s=>n[s.p]++);const M={l,r:new Uint8Array(l.s.length),g:new Uint8Array(l.p.length),n,box:[null,null],nx:0,tr:[],cap:CAP,mx:0,k:0};M.box=[0,1].map(()=>M.nx<l.q.length?{i:M.nx++,n:0}:null);return M}
const copy=M=>({l:M.l,r:M.r.slice(),g:M.g.slice(),n:M.n.slice(),box:M.box.map(b=>b&&{i:b.i,n:b.n}),nx:M.nx,tr:M.tr.slice(),cap:M.cap,mx:M.mx,k:M.k});
const free=(M,i)=>!M.r[i]&&M.l.sb[i].every(j=>M.g[j]);
const slot=(M,c)=>M.box.findIndex(b=>b&&M.l.q[b.i]===c);
const can=(M,i)=>free(M,i)&&(slot(M,M.l.s[i].c)>=0||M.tr.length<M.cap);
/* 나사 하나 풀기. ev: 화면이 따라 할 일 */
function take(M,i,ev){if(!free(M,i))return 0;const l=M.l,s=l.s[i],k=slot(M,s.c);if(k<0&&M.tr.length>=M.cap)return 0;M.r[i]=1;M.k++;if(k>=0)put(M,k,{s:i,c:s.c,from:'obj'},ev);else{M.tr.push(i);M.mx=Math.max(M.mx,M.tr.length);ev&&ev.push({t:'tray',s:i,c:s.c,at:M.tr.length-1})}M.n[s.p]--;let go=1;while(go){go=0;for(let p=0;p<l.p.length;p++)if(!M.g[p]&&!M.n[p]&&l.on[p].every(j=>M.g[j])){M.g[p]=1;go=1;ev&&ev.push({t:'drop',p})}}return 1}
function put(M,k,x,ev){const b=M.box[k];ev&&ev.push({t:'box',s:x.s,c:x.c,k,i:b.i,at:b.n,from:x.from});if(++b.n<3)return;ev&&ev.push({t:'full',k,i:b.i});M.box[k]=M.nx<M.l.q.length?{i:M.nx++,n:0}:null;if(!M.box[k])return;ev&&ev.push({t:'open',k,i:M.box[k].i});/* 보조 칸에 있던 같은 색이 새 공구함으로 */
 for(;;){const nb=M.box[k];if(!nb)return;const j=M.tr.findIndex(q=>M.l.s[q].c===M.l.q[nb.i]);if(j<0)return;const q=M.tr.splice(j,1)[0];put(M,k,{s:q,c:M.l.s[q].c,from:'tray'},ev);if(M.box[k]!==nb)return}}
const win=M=>M.k===M.l.s.length;
const moves=M=>{const o=[];for(let i=0;i<M.r.length;i++)if(can(M,i))o.push(i);return o};
/* 갈래를 넓혀 가며 길 찾기. 맞는 공구함이 있으면 그것부터 */
function solve(M0,W){W=W||50;let L=[{m:M0,p:null}],best=null;while(L.length){const N=[],seen=new Set();for(const q of L){if(win(q.m)){const o=[];for(let y=q;y.p;y=y.p)o.push(y.i);return o.reverse()}let v=moves(q.m);const a=v.filter(i=>slot(q.m,q.m.l.s[i].c)>=0);if(a.length)v=[a[0]];for(const i of v){const m=copy(q.m);take(m,i);const k=m.r.join('');if(seen.has(k))continue;seen.add(k);let f=0;for(let j=0;j<m.r.length;j++)if(free(m,j)&&slot(m,m.l.s[j].c)>=0)f++;N.push({m,p:q,i,s:m.tr.length*3-Math.min(3,f)*2+m.mx})}}N.sort((a,b)=>a.s-b.s);L=N.slice(0,W)}return null}
/* 푸는 차례를 먼저 정하고 색을 입힌다 → 반드시 풀린다. D: 보조 칸을 몇 개까지 쓰게 할지, H: 헷갈리는 색을 섞는 정도 */
function paint(l,nc,D,H,R){const N=l.s.length,Q=N/3;for(let t=0;t<40;t++){l.q=[];for(let i=0;i<Q;i++){let c,g=0;do c=Math.floor(R()*nc);while(g++<20&&(c===l.q[i-1]||c===l.q[i-2]));l.q.push(c)}const left=Array(nc).fill(0);l.q.forEach(c=>left[c]+=3);l.s.forEach(s=>s.c=-1);const M=make(l);let ok=1;while(!win(M)){const f=[];for(let i=0;i<N;i++)if(free(M,i))f.push(i);const i=f[Math.floor(R()*f.length)],act=M.box.filter(Boolean).map(b=>l.q[b.i]).filter(c=>left[c]>0),fut=[...new Set(l.q.slice(M.nx,M.nx+3))].filter(c=>left[c]>0&&!act.includes(c));let c;if((R()<H||!act.length)&&fut.length&&M.tr.length<D)c=fut[Math.floor(R()*fut.length)];else if(act.length)c=act[Math.floor(R()*act.length)];else{ok=0;break}l.s[i].c=c;left[c]--;if(!take(M,i)){ok=0;break}}if(ok)return l}return null}
function gen(m,N,K,nc,D,H,seed){const R=rnd(seed);const l=layout(m,N,K,R);return l&&paint(link(l),nc,D,H,R)}
/* 40판 얼개 */
function spec(i){const w=Math.floor(i/8),t=i/39,m=LIST[w][i%3];return{w,m,N:3*Math.round((i<1?6:i<2?9:12+t*48)/3),K:i<3?1:i<14?2:3,nc:Math.min(8,2+Math.round(t*9)),D:Math.min(4,1+Math.floor(t*5)),H:.12+t*.4}}
const level=(i,sd)=>{const o=spec(i),l=gen(o.m,o.N,o.K,o.nc,o.D,o.H,sd);if(l){l.i=i;l.w=o.w;l.n=MOD[o.m].n}return l};
function endless(n,seed){const all=LIST.flat();for(let s=0;s<80;s++){const m=all[(seed+n*7+s)%15],t=Math.min(1,n/20),l=gen(m,3*Math.round((15+t*36)/3),2+(t>.4?1:0),Math.min(8,4+Math.floor(t*5)),1+Math.floor(t*3.4),.2+t*.3,seed+s*7919);if(!l)continue;const z=solve(make(l));if(z){l.w=LIST.findIndex(a=>a.includes(m));l.n=MOD[m].n;l.T=5;return l}}}
/* 미리 풀어 본 40판 [씨앗, 별을 받는 보조 칸 수] */const LV=[[37,1],[7754,1],[15471,1],[23188,1],[30905,1],[38622,1],[46339,1],[54056,1],[61773,1],[69490,1],[77207,1],[85405,2],[92974,2],[100506,3],[108186,4],[115940,2],[123583,3],[131411,3],[139128,1],[146697,2],[154451,3],[162131,4],[170255,3],[177602,3],[185615,2],[193110,2],[200901,3],[208433,3],[216224,2],[224126,3],[231695,3],[239597,4],[247425,3],[255142,3],[262711,4],[270354,3],[277923,4],[285640,4],[293616,3],[301148,4]].map((a,i)=>Object.assign(level(i,a[0]),{T:a[1]}));
const API={LV,rnd,MOD,LIST,AX,dim,at,make,copy,free,slot,can,take,win,moves,solve,spec,level,endless,CAP};if(typeof module!=='undefined')module.exports=API;else G.SC=API;
})(typeof window!=='undefined'?window:globalThis);

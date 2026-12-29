/* 우주선 범인 찾기: 지도, 길 찾기, 시야, 역할과 할 일. 화면과 따로 두어 시험하기 쉽게 */
(function(g){
const W=40,H=34;
/* 방 9개: 가운데 식당을 중심으로 세 줄 세 칸 */
const R=[
 {n:'조종실',x:15,y:2,w:10,h:7,c:'#5b7fd6'},{n:'정원',x:2,y:3,w:9,h:8,c:'#5fae6a'},{n:'연구실',x:29,y:3,w:9,h:8,c:'#58b3c4'},
 {n:'식당',x:14,y:13,w:12,h:9,c:'#e0a45c'},{n:'전기실',x:2,y:14,w:8,h:7,c:'#d9b13c'},{n:'의무실',x:30,y:14,w:8,h:7,c:'#e58aa6'},
 {n:'창고',x:15,y:26,w:10,h:6,c:'#a98663'},{n:'침실',x:2,y:24,w:9,h:8,c:'#9b7fd0'},{n:'기관실',x:29,y:24,w:9,h:8,c:'#d4705c'}];
const K=[[18,9,4,4],[18,22,4,4],[10,16,4,3],[26,16,4,3],[11,5,4,3],[25,5,4,3],[11,28,4,3],[25,28,4,3],[5,11,3,3],[5,21,3,3],[32,11,3,3],[32,21,3,3]];
/* 가구: 지나갈 수 없는 것 */
const F=[{k:'table',x:18,y:16,w:4,h:2},{k:'seat',x:17,y:5,w:1,h:1},{k:'seat',x:22,y:5,w:1,h:1},{k:'bed',x:3,y:27,w:2,h:3},{k:'bed',x:8,y:27,w:2,h:3},{k:'grow',x:4,y:7,w:2,h:1},{k:'grow',x:7,y:7,w:2,h:1},{k:'bench',x:32,y:7,w:3,h:1},{k:'cot',x:31,y:18,w:2,h:1},{k:'cot',x:35,y:18,w:2,h:1},{k:'box',x:17,y:29,w:2,h:1},{k:'box',x:22,y:28,w:1,h:2},{k:'core',x:32,y:27,w:3,h:2},{k:'rack',x:3,y:18,w:2,h:1},{k:'rack',x:7,y:18,w:2,h:1}];
const grid=new Uint8Array(W*H),rm=new Int8Array(W*H).fill(-1);
const fill=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j*W+i]=v};
K.forEach(k=>fill(...k,1));R.forEach((r,i)=>{fill(r.x,r.y,r.w,r.h,1);for(let j=r.y;j<r.y+r.h;j++)for(let k=r.x;k<r.x+r.w;k++)rm[j*W+k]=i});F.forEach(f=>fill(f.x,f.y,f.w,f.h,2));
const at=(x,y)=>x<0||y<0||x>=W||y>=H?0:grid[Math.floor(y)*W+Math.floor(x)];
const room=(x,y)=>{const i=x<0||y<0||x>=W||y>=H?-1:rm[Math.floor(y)*W+Math.floor(x)];if(i>=0)return i;let b=0,d=1e9;R.forEach((r,k)=>{const q=Math.hypot(r.x+r.w/2-x,r.y+r.h/2-y);if(q<d){d=q;b=k}});return b};
/* 할 일 자리: 방 위쪽 벽에 붙은 기계. 여섯 가지 작은 놀이 */
const ST=[[0,17.5,'rock','운석 치우기'],[0,22.5,'dial','별길 맞추기'],[1,4.5,'pots','꽃에 물 주기'],[1,8.5,'num','온도 누르기'],[2,31.5,'wire','실험 줄 잇기'],[2,35.5,'fuel','비커 채우기'],[4,3.5,'wire','전선 잇기'],[4,8,'dial','전기 맞추기'],[5,32,'num','약 순서대로'],[5,36,'fuel','물약 채우기'],[6,17,'rock','먼지 치우기'],[6,23,'num','상자 번호 세기'],[7,4.5,'pots','이불 털기'],[7,8.5,'dial','자장가 맞추기'],[8,31.5,'fuel','연료 채우기'],[8,35.5,'wire','엔진 줄 잇기']].map(s=>({r:s[0],x:s[1],y:R[s[0]].y+.55,k:s[2],n:s[3]}));
const SW={x:5.8,y:R[4].y+.55,r:4};/* 전등 스위치 */
/* 비밀 통로: 짝끼리 이어져요 */
const VT=[[10,10,1],[24,31,6],[30,10,2],[9,20,4],[37,20,5],[3,31,7]].map(v=>({x:v[0]+.5,y:v[1]+.5,r:v[2]})),VP=[1,0,3,2,5,4];
const BTN={x:20,y:17};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=6,JOBS=4;
const culprit=(seed,n)=>Math.floor(rng(seed)()*n);
function jobs(seed,i){const r=rng(seed+i*7919+13),a=ST.map((_,k)=>k);for(let k=a.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]]}const o=[],ks={};for(const k of a){if(o.length>=JOBS)break;if(o.some(q=>ST[q].r===ST[k].r)||(ks[ST[k].k]||0)>1)continue;ks[ST[k].k]=(ks[ST[k].k]||0)+1;o.push(k)}return o}
const seat=i=>{const a=i/N*6.283+.5;return{x:20+Math.cos(a)*3.6,y:17+Math.sin(a)*2.5}};
/* 벽이 가로막는지 */
function los(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/.12);for(let i=1;i<n;i++){const t=i/n;if(!at(x0+(x1-x0)*t,y0+(y1-y0)*t))return false}return true}
function ray(x,y,a,m){const c=Math.cos(a),s=Math.sin(a);let i=Math.floor(x),j=Math.floor(y);const sx=c>0?1:-1,sy=s>0?1:-1,dx=c?Math.abs(1/c):1e9,dy=s?Math.abs(1/s):1e9;let tx=c?(c>0?i+1-x:x-i)*dx:1e9,ty=s?(s>0?j+1-y:y-j)*dy:1e9,t=0;while(t<m){if(tx<ty){t=tx;tx+=dx;i+=sx}else{t=ty;ty+=dy;j+=sy}if(i<0||j<0||i>=W||j>=H||!grid[j*W+i])break}return Math.min(m,t+.55)}
/* 움직이기: 벽과 가구를 따라 미끄러져요 */
const RD=.33,ok=(x,y)=>at(x-RD,y-RD)===1&&at(x+RD,y-RD)===1&&at(x-RD,y+RD)===1&&at(x+RD,y+RD)===1;
function step(e,dx,dy,d,ghost){const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}const nx=e.x+dx*d,ny=e.y+dy*d;if(ghost){e.x=Math.max(1,Math.min(W-1,nx));e.y=Math.max(1,Math.min(H-1,ny));return}
 if(ok(nx,e.y))e.x=nx;else if(!dy){/* 모서리에서 살짝 비켜 주기 */if(ok(nx,e.y-.45))e.y-=d*.7;else if(ok(nx,e.y+.45))e.y+=d*.7}if(ok(e.x,ny))e.y=ny;else if(!dx){if(ok(e.x-.45,ny))e.x-=d*.7;else if(ok(e.x+.45,ny))e.x+=d*.7}}
/* 길 찾기 */
function path(x0,y0,x1,y1){const fr=(x,y)=>{let i=Math.floor(x),j=Math.floor(y);if(at(i,j)===1)return j*W+i;let b=-1,d=1e9;for(let q=-2;q<3;q++)for(let p=-2;p<3;p++)if(at(i+p,j+q)===1){const e=Math.hypot(i+p+.5-x,j+q+.5-y);if(e<d){d=e;b=(j+q)*W+i+p}}return b},s=fr(x0,y0),t=fr(x1,y1);if(s<0||t<0)return[];const pr=new Int32Array(W*H).fill(-1),dist=new Float32Array(W*H).fill(1e9),Q=[s];pr[s]=s;dist[s]=0;/* 작은 지도라 간단히 */
 while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(dist[Q[i]]<dist[Q[bi]])bi=i;const c=Q.splice(bi,1)[0];if(c===t)break;const cx=c%W,cy=c/W|0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){if(!p&&!q)continue;const nx=cx+p,ny=cy+q;if(at(nx,ny)!==1||p&&q&&(at(cx+p,cy)!==1||at(cx,cy+q)!==1))continue;const k=ny*W+nx,d=dist[c]+(p&&q?1.414:1);if(d<dist[k]-1e-6){if(dist[k]===1e9)Q.push(k);dist[k]=d;pr[k]=c}}}
 if(pr[t]<0)return[];const o=[];for(let c=t;c!==s;c=pr[c])o.unshift({x:c%W+.5,y:(c/W|0)+.5});return o}
/* 투표 결과: 제일 많은 사람. 같으면 아무도 아님 */
function tally(v,n){const c=Array(n+1).fill(0);v.forEach(a=>{if(a!=null)c[a<0?n:a]++});let b=n,m=c[n],tie=false;for(let i=0;i<n;i++)if(c[i]>m){m=c[i];b=i;tie=false}else if(c[i]===m)tie=true;return{out:tie||b===n?-1:b,c}}
g.SpyCore={W,H,R,K,F,ST,SW,VT,VP,BTN,N,JOBS,grid,rm,at,room,rng,culprit,jobs,seat,los,ray,step,ok,path,tally,SPD:3.5,KCD:27000,LCD:38000,LT:26000,ECD:14000,TALK:55000,OUT:7000,INTRO:5200,REACH:1.75};
if(typeof module!=='undefined')module.exports=g.SpyCore;
})(typeof window!=='undefined'?window:globalThis);

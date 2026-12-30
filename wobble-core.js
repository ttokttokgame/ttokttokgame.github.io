/* 뒤뚱뒤뚱 장애물 달리기: 코스, 움직임, 부딪힘, 로봇 (화면과 상관없는 부분)
   앞쪽이 z가 커지는 방향. 장애물은 시각만으로 정해져서 모든 폰에서 같은 자리에 있어요 */
(function(R){
const MAX=6,SPD=6.3,JV=8.7,GR=24,INTRO=5000,RES=4300,CAP=[80,80,60],ROUNDS=3;
function rng(s){s=s>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const cl=(v,a,b)=>v<a?a:v>b?b:v,sin=Math.sin,cos=Math.cos,PI=Math.PI;
const SEG={
 bars(c){const L=17;c.plat(0,L/2,4.4,L/2);for(const z of[5,12])c.obs({k:'bar',x:0,z,len:4.1,w:(c.r()<.5?-1:1)*(1.25+c.r()*.35+c.h*.25),p:c.r()*6});return L},
 gaps(c){let z=1.7,x=0;const n=5;for(let i=0;i<n;i++){let q;do{q=[-2.3,0,2.3][Math.floor(c.r()*3)]}while(q===x&&i>0||Math.abs(q-x)>2.4);x=q;c.plat(x,z+1.3,1.55,1.3);if(i===2)c.plat(-x||2.3,z+1.3,1.2,1.1);z+=4.1}return z},
 push(c){const L=20;c.plat(0,L/2,4.4,L/2);let s=c.r()<.5?-1:1;for(const z of[4.5,10,15.5]){c.obs({k:'push',side:s,z,hd:.95,w:1.5+c.r()*.4+c.h*.25,p:c.r()*6});s=-s}return L},
 move(c){let z=1.9;for(let i=0;i<4;i++){c.plat(0,z+1.5,1.8,1.5,{a:2.1,w:(i%2?-1:1)*(1+c.r()*.25+c.h*.15),p:c.r()*6});z+=4.5}return z},
 hammer(c){const L=19;c.plat(0,L/2,2.7,L/2);for(const z of[4,9.5,15])c.obs({k:'ham',z,a:4.2,w:1.6+c.r()*.4+c.h*.3,p:c.r()*6});return L},
 doors(c){const L=15;c.plat(0,L/2,4.4,L/2);for(const z of[5,11]){const a=Math.floor(c.r()*4),b=(a+1+Math.floor(c.r()*3))%4;c.obs({k:'door',z,real:[0,1,2,3].map(i=>i===a||i===b)})}return L},
 roll(c){const L=22;c.plat(0,L/2,4.4,L/2,null,.2);c.obs({k:'roll',z:0,len:L,sp:5+c.h*.8,ln:[0,1,2,3].map(()=>c.r()*L*1.35),gap:L*1.35});c.y+=L*.2;return L}};
const KEYS=Object.keys(SEG);
/* i: 몇 번째 판. 0·1은 달리기, 2는 버티기 */
function gen(seed,i){const r=rng((seed*31+i*7919+11)>>>0);if(i>=2)return{final:1,P:[],O:[],S:[],len:0,rad:8,rings:[{r:8,t:14},{r:6.7,t:26},{r:5.4,t:39},{r:4.2,t:999}]};
 const W={P:[],O:[],S:[],y:0,r,h:i},prev=i?gen(seed,0).S.map(s=>s.k):[];let z0=0;W.plat=(x,z,hw,hd,mv,sl)=>W.P.push({x,z:z0+z,hw,hd,y:W.y,mv:mv||null,sl:sl||0,s:W.S.length});W.obs=o=>W.O.push({...o,z:z0+o.z,y:W.y,s:W.S.length});
 const add=(k,L)=>{W.S.push({k,z:z0,y:W.y});W.S[W.S.length-1].len=L;z0+=L};W.plat(0,-1,4.4,5);add('start',4);
 const pool=KEYS.slice().sort((a,b)=>(prev.includes(a)-prev.includes(b)));const a=pool.slice(0,i?5:7);for(let k=a.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]]}
 if(!i){const e=a.findIndex(k=>k==='bars'||k==='push'||k==='doors');[a[0],a[e]]=[a[e],a[0]]}
 a.slice(0,i?5:4).forEach(k=>{const s={k,z:z0,y:W.y};W.S.push(s);W.S.pop();const n0=W.S.length;W.S.push(s);const keep=W.S.pop();const L=(W.S.push(keep),W.P.length,W._=n0,SEG[k](W));s.len=L;z0+=L;const f={k:'rest',z:z0,y:W.y,len:3.6};W.S.push(f);W.plat(0,1.8,4.4,1.8);z0+=3.6});
 W.S.push({k:'goal',z:z0,y:W.y,len:8});W.plat(0,4,4.4,4);W.len=z0+1.2;W.P.forEach(p=>{p.z0=p.z-p.hd;p.z1=p.z+p.hd});delete W.plat;delete W.obs;return W}
const px=(p,t)=>p.mv?p.x+p.mv.a*sin(p.mv.w*t+p.mv.p):p.x,top=(p,z)=>p.y+(p.sl?cl(z-p.z0,0,p.hd*2)*p.sl:0);
/* 지금 시각의 장애물 자리 */
const barA=(o,t)=>o.w*t+o.p,pushX=(o,t)=>Math.max(0,sin(o.w*t+o.p))*6.1,hamX=(o,t)=>o.a*sin(o.w*t+o.p),ballZ=(o,i,t)=>{const q=((o.sp*t+o.ln[i])%o.gap+o.gap)%o.gap;return o.z+o.len+1-q};
const finA=t=>.95*t+.017*t*t,finA2=t=>-(.75*(t-24)+.012*(t-24)*(t-24))+finA(24)+PI/2,rad=(W,t)=>{for(const g of W.rings)if(t<g.t)return g.r;return W.rings[W.rings.length-1].r};
const DX=[-3.3,-1.1,1.1,3.3];
function ground(W,x,z,y,t){if(W.final)return x*x+z*z<=(rad(W,t)+.1)*(rad(W,t)+.1)?{y:0}:null;let b=null;for(const p of W.P){if(z<p.z0-.18||z>p.z1+.18||Math.abs(x-px(p,t))>p.hw+.18)continue;const h=top(p,z);if(h<=y+.55&&(!b||h>b.y))b={y:h,p}}return b}
function spawn(W,k,n,t){if(W.final){const a=k/n*PI*2+.4;return{x:cos(a)*4.6,z:sin(a)*4.6,y:0}}return{x:(k-(n-1)/2)*1.35,z:-1.6-(k%2)*1.2,y:0}}
function make(W,k,n){const s=spawn(W,k,n);return{x:s.x,y:s.y,z:s.z,vx:0,vy:0,vz:0,a:W.final?Math.atan2(-s.x,-s.z):0,g:1,stun:0,inv:1,cp:0,out:0,fin:0,dead:0,best:-3,jb:0,ev:[],br:{}}}
function hit(e,nx,nz,p,k){if(e.inv>0)return;const l=Math.hypot(nx,nz)||1;e.vx=nx/l*p;e.vz=nz/l*p;e.vy=5.6;e.g=0;e.stun=.75;e.inv=1.25;e.ev.push(k||'hit')}
/* e를 dt만큼 움직여요. q: {x,z,j} 원하는 방향과 뛰기 */
function step(e,q,W,t,dt){if(e.fin||e.dead)return;if(e.out>0){e.out-=dt;if(e.out<=0){const s=W.S[e.cp];e.x=cl(e.x,-2,2);e.z=s.z+(s.k==='start'?-1:1);e.y=s.y+1.6;e.vx=e.vy=e.vz=0;e.stun=0;e.inv=1.6;e.g=0;e.ev.push('back')}return}
 e.inv=Math.max(0,e.inv-dt);e.stun=Math.max(0,e.stun-dt);let ix=0,iz=0;if(!e.stun){ix=q.x||0;iz=q.z||0;const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}}
 const c=e.stun?1.3:e.g?11:5.5,f=1-Math.exp(-c*dt);e.vx+=(ix*SPD-e.vx)*f;e.vz+=(iz*SPD-e.vz)*f;if(Math.hypot(ix,iz)>.15){const w=Math.atan2(ix,iz);let d=((w-e.a+PI)%(2*PI)+2*PI)%(2*PI)-PI;e.a+=d*Math.min(1,dt*13)}
 e.jb=q.j?.13:Math.max(0,e.jb-dt);e.co=e.g?.1:Math.max(0,(e.co||0)-dt);if(e.jb>0&&e.co>0&&!e.stun){e.vy=JV;e.g=0;e.jb=0;e.co=0;e.ev.push('jump')}
 if(!e.g)e.vy-=GR*dt;e.x+=e.vx*dt;e.z+=e.vz*dt;if(!e.g)e.y+=e.vy*dt;
 const G=ground(W,e.x,e.z,e.y+(e.vy<0?-e.vy*dt:0),t);if(G&&e.vy<=0&&e.y<=G.y+(e.g?.4:.02)){if(!e.g&&e.vy<-3)e.ev.push('land');e.y=G.y;e.vy=0;e.g=1;if(G.p&&G.p.mv)e.x+=px(G.p,t)-px(G.p,t-dt)}else if(e.g&&!G){e.g=0;e.vy=0}
 if(W.final){const R2=Math.hypot(e.x,e.z);if(e.y>-.4&&R2<1.35){const l=R2||1;e.x=e.x/l*1.35;e.z=e.z/l*1.35}for(const[a,on]of[[finA(t),t>0],[finA2(t),t>24]]){if(!on||e.y>.72||e.y<-.4)continue;const u=e.x*cos(a)+e.z*sin(a),v=-e.x*sin(a)+e.z*cos(a);if(Math.abs(v)<.52&&Math.abs(u)<8.2){const s=(a===finA(t)?1:-1)*(u>0?1:-1);hit(e,-sin(a)*s*1.2+e.x/(R2||1)*.75,cos(a)*s*1.2+e.z/(R2||1)*.75,5+t*.03,'bar')}}
  if(e.y<-5){e.dead=t;e.ev.push('out')}return}
 for(const o of W.O){if(o.k==='bar'){const dx=e.x-o.x,dz=e.z-o.z;if(Math.abs(dz)>5||e.y>o.y+.72)continue;const a=barA(o,t),u=dx*cos(a)+dz*sin(a),v=-dx*sin(a)+dz*cos(a);if(dx*dx+dz*dz<.8){const l=Math.hypot(dx,dz)||1;e.x=o.x+dx/l*.9;e.z=o.z+dz/l*.9}else if(Math.abs(v)<.5&&Math.abs(u)<o.len+.2){const s=(o.w>0?1:-1)*(u>0?1:-1);hit(e,-sin(a)*s,cos(a)*s-.25,7.2,'bar')}}
  else if(o.k==='push'){if(Math.abs(e.z-o.z)<o.hd+.4&&e.y<o.y+1.5){const f=o.side*4.6-o.side*pushX(o,t),d=(e.x-f)*-o.side;if(d<.42&&d>-7){const v=(pushX(o,t)-pushX(o,t-.02))/.02;e.x=f-o.side*.42;if(v>.5){e.vx=-o.side*Math.max(4,v*1.25);if(!e.pu||t-e.pu>1){e.pu=t;e.ev.push('push')}}}}}
  else if(o.k==='ham'){const hx=hamX(o,t);if(Math.hypot(e.x-hx,e.z-o.z)<1.12&&e.y<o.y+1.7)hit(e,(e.x-hx)*.6+(cos(o.w*t+o.p)*o.w>0?1:-1),-.35,6.6,'ham')}
  else if(o.k==='door'){if(Math.abs(e.z-o.z)<.5&&e.y<o.y+2.6&&e.vz>-1){let i=0;for(let k=1;k<4;k++)if(Math.abs(e.x-DX[k])<Math.abs(e.x-DX[i]))i=k;if(o.real[i]){if(!e.br[o.z+'_'+i]){e.br[o.z+'_'+i]=1;e.ev.push('door')}}else if(e.z<o.z){e.z=o.z-.5;e.wd=i;if(e.vz>3&&e.stun<=0){e.vz=-3.2;e.ev.push('wall');e.stun=.28}else e.vz=Math.min(0,e.vz)}}}
  else if(o.k==='roll'){if(e.z>o.z-1&&e.z<o.z+o.len+1)for(let i=0;i<4;i++){const z=ballZ(o,i,t);if(z<o.z-.5||z>o.z+o.len+.6)continue;const y=o.y+cl(z-o.z,0,o.len)*.2+.95;if(Math.hypot(e.x-DX[i],e.z-z)<1.25&&Math.abs(e.y+.5-y)<1.3)hit(e,(e.x-DX[i])*.8,-1,8,'ball')}}}
 for(let i=e.cp+1;i<W.S.length;i++)if(e.g&&e.z>W.S[i].z+.3&&/rest|goal/.test(W.S[i].k))e.cp=i;
 e.best=Math.max(e.best,e.z);const s=W.S[e.cp];if(e.y<ylow(W,e.z)-6){e.out=.75;e.ev.push('fall')}if(e.z>=W.len&&e.g){e.fin=t;e.ev.push('fin')}}
function ylow(W,z){let y=W.S[0].y;for(const s of W.S)if(s.z<=z)y=s.y;return y}
/* 로봇이 어디로 갈지 고르기. b: {sk 실력, ln 좋아하는 줄, n 다음에 다시 생각할 때} */
/* lv 0: 처음 하는 사람용 천천히, 1: 보통, 2: 빠르게 */
function brain(seed,k,i,lv=1){const r=rng((seed+k*104729+i*31)>>>0);return{w:i>1?0:r()*[2.4,1,.4][lv],sk:(lv?.62:.5)+r()*.33,v:i>1?1:Math.min(1,[.48,.7,.9][lv]+i*.05+((k*7+seed)%5)*.05),ln:(r()-.5)*4,r,d:{},err:0,et:0}}
function ai(e,b,W,t){if(t<b.w)return{x:0,z:0,j:0};const q=ai0(e,b,W,t);if(b.v<1&&e.g&&!q.j&&!W.final){let s=null;for(const o of W.S)if(o.z<=e.z)s=o;if(s&&/start|rest|doors|goal/.test(s.k)&&s.z+s.len-e.z>1.3){q.x*=b.v;q.z*=b.v}}return q}
function ai0(e,b,W,t){const q={x:0,z:1,j:0};if(e.out>0||e.stun>0)return q;if(t>b.et){b.et=t+.7+b.r();b.err=b.r()>b.sk?1:0}
 if(W.final){const R2=Math.hypot(e.x,e.z)||.01,rr=Math.min(rad(W,t+2.4)-1.6,4.4);let ang=Math.atan2(e.z,e.x);const chk=(a,w)=>{let d=((a-ang)%PI+PI)%PI;/* 막대가 나에게 올 때까지 남은 각 */const left=w>0?(PI-d)%PI:d;return left/Math.abs(w)};const w1=.95+.034*t,g1=chk(finA(t),w1),g2=t>24?chk(finA2(t),-(.75+.024*(t-24))):9,g=Math.min(g1,g2);const lead=.2+(b.err?(b.r()-.35)*.24*(1+t*.018):0);q.x=-e.x/R2*(R2-rr);q.z=-e.z/R2*(R2-rr);const m=Math.hypot(q.x,q.z);if(m<.35)q.x=q.z=0;if(g<lead&&g>.02&&e.g)q.j=1;return q}
 const z=e.z;let tx=b.ln,wait=0,S=W.S[0];for(const s of W.S)if(s.z<=z+.6)S=s;
 const cur=ground(W,e.x,e.z,e.y,t),nx=W.P.filter(p=>p.z0>z+.05&&p.z0<z+4.6).sort((p,q)=>p.z0-q.z0||Math.abs(px(p,t)-e.x)-Math.abs(px(q,t)-e.x))[0];
 if(S.k==='hammer'||W.S.some(s=>s.k==='hammer'&&s.z>z&&s.z<z+3))tx=cl(b.ln*.2,-.5,.5);
 for(const o of W.O){const d=o.z-z;if(o.k==='bar'&&Math.abs(d)<5.2){const dx=e.x,dz=z-o.z,rr=Math.hypot(dx,dz),ang=Math.atan2(dz,dx),a=barA(o,t);let f=(((a-ang)%PI)+PI)%PI;const left=(o.w>0?(PI-f)%PI:f)/Math.abs(o.w);if(rr<4.4&&left<.2&&left>.03&&e.g&&!b.err)q.j=1;if(Math.abs(b.ln)<1.6)tx=b.ln<0?-1.9:1.9}
  else if(o.k==='push'&&d>-1.3&&d<3.2){tx=-o.side*3.5;if(d>1.35&&d<2.3&&pushX(o,t+.3)>1.2&&e.x*-o.side<2.2&&!b.err)wait=1}
  else if(o.k==='ham'&&d>1.2&&d<2.1&&!b.err){const T=d/SPD;if([T-.16,T,T+.16].some(u=>Math.abs(hamX(o,t+u)-e.x)<1.45))wait=1}
  else if(o.k==='door'&&d>-.3&&d<5.5){let i=b.d[o.z];if(i==null)i=b.d[o.z]=Math.floor(b.r()*4);if(e.wd!=null&&e.wd===i&&d<1.6){const T=b.d['t'+o.z]=b.d['t'+o.z]||{};T[i]=1;const L=[0,1,2,3].filter(q=>!T[q]);i=b.d[o.z]=L[Math.floor(b.r()*L.length)]||0;e.wd=null}tx=DX[i];if(d<1.3&&Math.abs(e.x-tx)>.6)wait=1}
  else if(o.k==='roll'&&z>o.z-3&&z<o.z+o.len){let best=0,bs=-1;for(let i=0;i<4;i++){const bz=ballZ(o,i,t),dz=bz-z,s=(dz<-1.4?20:dz)-Math.abs(DX[i]-e.x)*1.1;if(s>bs){bs=s;best=i}}tx=b.err?e.x:DX[best]}}
 const edge=cur&&cur.p&&!ground(W,cl(e.x,-4.4,4.4),z+.62,e.y,t+.08);if(nx&&(!cur||edge||cur.p&&cur.p.z1<z+3.2&&nx.hw<4)){const ta=.42,X=px(nx,t+ta);tx=cl(e.x,X-nx.hw*.45,X+nx.hw*.45);if(edge){if(Math.abs(X-e.x)<nx.hw+1.5+(b.err?.8:0))q.j=1;else wait=1}else if(cur&&cur.p.hw<4)tx=cl(tx,px(cur.p,t)-cur.p.hw+.3,px(cur.p,t)+cur.p.hw-.3)}
 else if(cur&&cur.p&&cur.p.mv)tx=px(cur.p,t);
 if(cur&&cur.p&&cur.p.hw<4&&!edge){const c=px(cur.p,t+.1),h=cur.p.hw-.45;tx=cl(tx,c-h,c+h)}
 q.x=cl((tx-e.x)*1.5,-1,1);if(wait)q.z=0;else if(!e.g&&!cur)q.z=1;return q}
/* 서로 몸으로 살짝 밀기 */
function bump(e,o){if(e.fin||o.fin||e.dead||o.dead||e.out>0||o.out>0)return;const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz);if(d<.8&&Math.abs(e.y-o.y)<.9){const l=d||1,p=(.8-d)*.5;e.x+=(d?dx/l:1)*p;e.z+=dz/l*p;return 1}}
/* 몇 명이 다음 판으로 가는지 */
const pass=(n,i)=>i>=2?1:n<=2?n:i===0?Math.max(2,Math.ceil(n*.66)):Math.max(2,Math.ceil(n*.7));
R.WobbleCore={MAX,INTRO,RES,CAP,ROUNDS,DX,SPD,rng,gen,px,top,barA,pushX,hamX,ballZ,finA,finA2,rad,ground,make,step,brain,ai,bump,pass,ylow,NAME:{bars:'빙글빙글 막대',gaps:'징검다리',push:'밀어내기 벽',move:'움직이는 발판',hammer:'흔들흔들 망치',doors:'가짜 문 찾기',roll:'굴러오는 공'}};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.WobbleCore;

/* 수정탑 대작전 3대3: 전투 규칙 (화면과 상관없는 부분). 방장이 계산하고, 모두가 같은 상태를 받아 그려요.
   파랑(0)은 아래쪽(+z), 빨강(1)은 위쪽(-z)이 집이에요. */
(function(R){
const HX=8.4,HZ=20,TIME=300,RUSH=240,DT=1/30;
/* 영웅: 체력, 공격, 사거리, 초당 공격, 빠르기 · s 기술 · u 필살기 */
const H=[
 {k:'bear',n:'쿵쿵 곰',r:'앞에서 막기',c:'#c98647',hp:1180,at:46,rg:2,as:.95,sp:4.1,cd:7,uc:46,s:'돌진 박치기',u:'대지 쿵',sd:'앞으로 달려들어 상대를 밀치고 잠깐 멈추게 해요',ud:'땅을 내리쳐 둘레 상대를 모두 멈추고, 보호막을 얻어요'},
 {k:'fox',n:'불꽃 여우',r:'멀리서 쏘기',c:'#ff7a3c',hp:700,at:52,rg:6.2,as:1.02,sp:4.35,cd:6,uc:44,s:'꿰뚫는 화살',u:'별똥별 비',sd:'한 줄로 선 상대를 모두 꿰뚫어요',ud:'상대가 있는 곳에 별똥별이 쏟아져요'},
 {k:'bun',n:'번개 토끼',r:'빠르게 콕콕',c:'#6aa8ff',hp:850,at:56,rg:2.1,as:1.3,sp:4.9,cd:6,uc:42,s:'깡충 베기',u:'번개 연타',sd:'약해진 상대 뒤로 뛰어들어 베어요',ud:'번개처럼 여섯 번 때려요. 그동안은 다치지 않아요'},
 {k:'owl',n:'별빛 부엉이',r:'얼리고 고치기',c:'#9b7bff',hp:745,at:45,rg:5.7,as:.92,sp:4.25,cd:6.5,uc:44,s:'얼음 별',u:'별빛 노래',sd:'상대를 느리게 만들어요',ud:'우리 편을 크게 고치고, 가까운 상대를 때려요'}];
const ROCK=[[-3.7,3.4,1.05],[3.7,-3.4,1.05],[3.9,3.9,.8],[-3.9,-3.9,.8],[-7.4,11.4,.9],[7.4,-11.4,.9],[7.4,11.4,.9],[-7.4,-11.4,.9],[-3.6,13.2,.7],[3.6,-13.2,.7]];
const BUSH=[[-6.8,0,1.55],[6.8,0,1.55],[-6.6,6.7,1.25],[6.6,-6.7,1.25],[6.7,8,1.1],[-6.7,-8,1.1]];
const TOW=[{t:0,x:0,z:8.6,r:1},{t:1,x:0,z:-8.6,r:1},{t:0,x:0,z:16.2,r:1.45},{t:1,x:0,z:-16.2,r:1.45}],THP=[2300,2300,3200,3200];
const cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
function rng(s){s=s>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const up=l=>1+.085*(l-1),xpOf=l=>70+l*45;/* 다음 단계까지 */
const maxHp=h=>Math.round(H[h.h].hp*up(h.l));
const home=t=>t?-18.3:18.3;
function make(p,seed,lv){/* p: [{h:영웅,t:편,b:로봇}] */
 const S={t:0,n:0,seed,lv:lv==null?1:lv,h:p.map((q,i)=>{const k=p.slice(0,i).filter(o=>o.t===q.t).length;return{i,h:q.h,t:q.t,b:q.b?1:0,x:(k-1)*2.2,z:home(q.t),a:q.t?0:Math.PI,l:1,xp:0,hp:0,sh:0,dead:0,cd:0,uc:18,at:0,st:0,sl:0,rv:0,inv:0,k:0,d:0,as:0,dmg:0,heal:0,buf:0,tw:0,ls:-9,sq:0,uq:0,mx:0,mz:0,hit:[],dash:null,ult:null,o:k}}),
  m:[],w:THP.map((v,i)=>({hp:v,at:0,tg:null})),b:{on:0,hp:0,x:0,z:0,a:0,at:0,nx:70,tg:-1,tb:0},z:[],ev:[],en:0,wv:6,wn:0,over:0,win:-1};
 S.h.forEach(h=>h.hp=maxHp(h));return S}
function ev(S,k,a,b,c,d){S.ev.push([++S.en,k,a,b,c,d].map(v=>typeof v==='number'?Math.round(v*100)/100:v));if(S.ev.length>26)S.ev.shift()}
/* ---------- 보이기와 고르기 ---------- */
const bushAt=(x,z)=>BUSH.findIndex(b=>hyp(b[0]-x,b[1]-z)<b[2]+.1);
function seen(S,o,t){/* t 편에게 보이나? 풀숲에 숨으면 가까이 와야 보여요 */if(o.t===t||o.rv>0)return true;const b=bushAt(o.x,o.z);if(b<0)return true;return S.h.some(h=>h.t===t&&!h.dead&&(bushAt(h.x,h.z)===b||hyp(h.x-o.x,h.z-o.z)<2.3))||S.m.some(m=>m.t===t&&hyp(m.x-o.x,m.z-o.z)<1.8)}
const open=(S,i)=>S.w[i].hp>0&&(i<2||S.w[i-2].hp<=0);
/* 때릴 상대: 'h'영웅 'm'병정 'w'탑 'b'거북 */
function pos(S,q){if(!q)return null;const o=q[0]==='h'?S.h[q[1]]:q[0]==='m'?S.m.find(m=>m.i===q[1]):q[0]==='w'?TOW[q[1]]:S.b;if(!o)return null;if(q[0]==='h'&&o.dead||q[0]==='w'&&S.w[q[1]].hp<=0||q[0]==='b'&&!S.b.on)return null;return o}
const rad=q=>q[0]==='w'?TOW[q[1]].r:q[0]==='b'?1.1:q[0]==='h'?.5:.4;
function near(S,h,rg,only){let b=null,bs=1e9;const add=(q,o,s)=>{const d=hyp(o.x-h.x,o.z-h.z)-rad(q);if(d<=rg&&d+s<bs){bs=d+s;b=q}};
 for(const o of S.h)if(o.t!==h.t&&!o.dead&&!(o.inv>0)&&seen(S,o,h.t))add(['h',o.i],o,-6+4*o.hp/maxHp(o));
 if(only==='h')return b;for(const m of S.m)if(m.t!==h.t)add(['m',m.i],m,0+m.hp/400);
 if(only==='c')return b;for(let i=0;i<4;i++)if(TOW[i].t!==h.t&&open(S,i))add(['w',i],TOW[i],1);if(S.b.on)add(['b',0],S.b,5);return b}
/* ---------- 다치기와 쓰러지기 ---------- */
function hurt(S,q,d,by){/* by: ['h',i]… */const src=by&&by[0]==='h'?S.h[by[1]]:null;if(src){if(src.buf>0)d*=1.25;if(src.b&&src.t!==S.hum)d*=S.hum===0?[.55,.8,1][S.lv]:.95}
 if(S.hum===0&&q[0]==='h'&&!S.h[q[1]].b)d*=[.75,.9,1][S.lv];
 if(q[0]==='h'){const o=S.h[q[1]];if(o.dead||o.inv>0)return;if(by&&by[0]==='w')o.tw++;if(o.sh>0){const u=Math.min(o.sh,d);o.sh-=u;d-=u}o.hp-=d;o.ls=S.t;if(src){src.dmg+=d;src.rv=1.3;o.rv=Math.max(o.rv,.4);o.hit=o.hit.filter(e=>e[0]!==src.i&&S.t-e[1]<9);o.hit.push([src.i,S.t]);src.hh=S.t;src.ht=o.i}
  if(d>=60)ev(S,'n',o.x,o.z,Math.round(d),o.i);
  if(o.hp<=0){o.hp=0;o.d++;const al=S.h.filter(e=>e.t===o.t).reduce((a,e)=>a+e.k,0),en=S.h.filter(e=>e.t!==o.t).reduce((a,e)=>a+e.k,0);o.dead=Math.max(3.5,4+o.l*.75+S.t/60-(en-al>3?2:0));o.sh=o.st=o.sl=o.buf=0;o.dash=o.ult=null;const L=o.hit.filter(e=>S.t-e[1]<9).map(e=>e[0]);let kk=src?src.i:L.length?L[L.length-1]:-1;ev(S,'k',kk,o.i,o.x,o.z);if(kk>=0){const g=95+o.l*22+(al>en+3?50:0);S.h[kk].k++;gain(S,S.h[kk],g);S.h[kk].uc=Math.max(0,S.h[kk].uc-6);for(const e of L)if(e!==kk&&S.h[e].t!==o.t){S.h[e].as++;gain(S,S.h[e],g*.6)}}o.hit=[]}}
 else if(q[0]==='m'){const m=S.m.find(e=>e.i===q[1]);if(!m)return;m.hp-=d;if(m.hp<=0){S.m=S.m.filter(e=>e!==m);ev(S,'d',m.x,m.z,m.t,m.c);for(const h of S.h)if(h.t!==m.t&&!h.dead&&hyp(h.x-m.x,h.z-m.z)<8.5)gain(S,h,m.c?34:20)}}
 else if(q[0]==='w'){const i=q[1],w=S.w[i];if(!open(S,i))return;if(S.t>RUSH)d*=1.5;if(src)d*=.8;w.hp-=d;if(src)src.dmg+=d*.5;if(w.hp<=0){w.hp=0;ev(S,'t',i);for(const h of S.h)if(h.t!==TOW[i].t)gain(S,h,120);if(i>1){S.over=S.t;S.win=1-TOW[i].t}}}
 else{const b=S.b;b.hp-=d;if(src){b.tg=src.i;b.tb=S.t}if(b.hp<=0&&b.on){b.on=0;b.nx=S.t+75;const t=src?src.t:0;ev(S,'g',t,b.x,b.z);for(const h of S.h)if(h.t===t){h.buf=35;gain(S,h,110);if(!h.dead)h.hp=Math.min(maxHp(h),h.hp+maxHp(h)*.3)}S.big=t+1}}}
function gain(S,h,v){if(h.l>=10)return;h.xp+=v;while(h.l<10&&h.xp>=xpOf(h.l)){h.xp-=xpOf(h.l);const r=h.hp/maxHp(h);h.l++;if(!h.dead)h.hp=Math.min(maxHp(h),maxHp(h)*r+90);ev(S,'l',h.i,h.l)}}
/* ---------- 움직이기 ---------- */
function solid(o,r,ghost){for(const k of ROCK){const dx=o.x-k[0],dz=o.z-k[1],d=hyp(dx,dz),m=k[2]+r;if(d<m){const q=d||.01;o.x=k[0]+dx/q*m;o.z=k[1]+dz/q*m}}for(let i=0;i<4;i++){if(ghost&&ghost.w[i].hp<=0)continue;const k=TOW[i],dx=o.x-k.x,dz=o.z-k.z,d=hyp(dx,dz),m=k.r+r;if(d<m){const q=d||.01;o.x=k.x+(d<.01?1:dx/q)*m;o.z=k.z+dz/q*m}}o.x=cl(o.x,-HX+r,HX-r);o.z=cl(o.z,-HZ+r,HZ-r)}
const spd=h=>H[h.h].sp*(h.sl>0?.55:1)*(h.at>0&&h.at>1/H[h.h].as-.22?.6:1);
function walk(S,h,dx,dz,dt){const l=hyp(dx,dz);if(l<.08)return;const k=Math.min(1,l)/l,v=spd(h)*dt;const ox=h.x,oz=h.z;h.x+=dx*k*v;h.z+=dz*k*v;h.a=Math.atan2(dx,dz);solid(h,.42,S);/* 정면으로 막히면 옆으로 미끄러져요 */if(hyp(h.x-ox,h.z-oz)<v*.45*Math.min(1,l)){const q=((h.x*dz-0)>=0?1:-1),o=[...ROCK,...TOW.map(t=>[t.x,t.z])].reduce((a,b)=>hyp(a[0]-h.x,a[1]-h.z)<hyp(b[0]-h.x,b[1]-h.z)?a:b),c=(h.x-o[0])*dz-(h.z-o[1])*dx,m=Math.abs(c)>.02?Math.sign(c):q;h.x+=dz/l*m*v*.75;h.z-=dx/l*m*v*.75;solid(h,.42,S)}}
/* ---------- 기술 ---------- */
const dir=(h,o)=>{const dx=o.x-h.x,dz=o.z-h.z,l=hyp(dx,dz)||1;return[dx/l,dz/l]};
function aoe(S,h,x,z,r,d,f){for(const o of S.h)if(o.t!==h.t&&!o.dead&&hyp(o.x-x,o.z-z)<r+.4){hurt(S,['h',o.i],d,['h',h.i]);if(f&&!o.dead)f(o)}for(const m of S.m.slice())if(m.t!==h.t&&hyp(m.x-x,m.z-z)<r+.3)hurt(S,['m',m.i],d*.9,['h',h.i]);if(S.b.on&&hyp(S.b.x-x,S.b.z-z)<r+1)hurt(S,['b',0],d*.7,['h',h.i])}
function skill(S,h){if(h.dead||h.st>0||h.cd>0||h.dash||h.ult)return false;const u=up(h.l);let q,o,f=[Math.sin(h.a),Math.cos(h.a)];
 if(h.h===0){q=near(S,h,5.5,'h')||near(S,h,5,'c');o=pos(S,q);if(o)f=dir(h,o);h.dash={x:f[0],z:f[1],t:.32,v:13,d:85*u,hit:[]};h.a=Math.atan2(f[0],f[1])}
 else if(h.h===1){q=near(S,h,8.5,'h')||near(S,h,8,'c');o=pos(S,q);if(o)f=dir(h,o);h.a=Math.atan2(f[0],f[1]);ev(S,'a',h.x,h.z,h.x+f[0]*9.5,h.z+f[1]*9.5);const on=(p,r)=>{const dx=p.x-h.x,dz=p.z-h.z,a=dx*f[0]+dz*f[1];return a>-.2&&a<9.6&&Math.abs(dx*f[1]-dz*f[0])<r};for(const p of S.h)if(p.t!==h.t&&!p.dead&&on(p,.85))hurt(S,['h',p.i],125*u,['h',h.i]);for(const m of S.m.slice())if(m.t!==h.t&&on(m,.8))hurt(S,['m',m.i],115*u,['h',h.i]);if(S.b.on&&on(S.b,1.4))hurt(S,['b',0],90*u,['h',h.i])}
 else if(h.h===2){let b=null,bs=9;for(const p of S.h)if(p.t!==h.t&&!p.dead&&seen(S,p,h.t)&&hyp(p.x-h.x,p.z-h.z)<6.3){const s=p.hp/maxHp(p);if(s<bs){bs=s;b=['h',p.i]}}q=b||near(S,h,5.5,'c');o=pos(S,q);const fx=h.x,fz=h.z;if(o){f=dir(h,o);h.x=o.x+f[0]*.95;h.z=o.z+f[1]*.95;solid(h,.42,S);h.a=Math.atan2(o.x-h.x,o.z-h.z);hurt(S,q,118*u,['h',h.i])}else{h.x+=f[0]*4;h.z+=f[1]*4;solid(h,.42,S)}ev(S,'j',fx,fz,h.x,h.z);h.at=Math.min(h.at,.12)}
 else{q=near(S,h,8,'h')||near(S,h,7.5,'c');o=pos(S,q);const x=o?o.x:h.x+f[0]*5,z=o?o.z:h.z+f[1]*5;if(o)h.a=Math.atan2(x-h.x,z-h.z);ev(S,'i',h.x,h.z,x,z);S.z.push({k:'ice',i:h.i,x,z,t:.34,d:92*u})}
 h.cd=H[h.h].cd;h.rv=Math.max(h.rv,1);ev(S,'s',h.i,0);return true}
function ult(S,h){if(h.dead||h.st>0||h.uc>0||h.dash||h.ult)return false;const u=up(h.l);
 if(h.h===0){aoe(S,h,h.x,h.z,4,150*u,o=>o.st=Math.max(o.st,1.25));h.sh=300*u;ev(S,'q',h.x,h.z,4,0)}
 else if(h.h===1){const q=near(S,h,8.5,'h')||near(S,h,8,'c'),o=pos(S,q);const x=o?o.x:h.x+Math.sin(h.a)*5,z=o?o.z:h.z+Math.cos(h.a)*5;S.z.push({k:'met',i:h.i,x,z,t:.5,n:6,d:62*u});ev(S,'z',x,z,2.9,h.t)}
 else if(h.h===2){const q=near(S,h,6,'h')||near(S,h,5,'c');if(!q)return false;h.ult={q,n:6,t:.05};h.inv=1.25}
 else{for(const o of S.h)if(o.t===h.t&&!o.dead&&hyp(o.x-h.x,o.z-h.z)<6.6){const v=300*u;h.heal+=Math.min(v,maxHp(o)-o.hp);o.hp=Math.min(maxHp(o),o.hp+v);o.sl=o.st=0;ev(S,'+',o.i,Math.round(v))}aoe(S,h,h.x,h.z,5,115*u);ev(S,'q',h.x,h.z,5.6,3)}
 h.uc=H[h.h].uc;h.rv=Math.max(h.rv,1);ev(S,'s',h.i,1);return true}
/* ---------- 병정, 탑, 거북 ---------- */
function wave(S){S.wn++;for(const t of[0,1]){const big=S.big===t+1||S.wn%4===0;for(let k=0;k<3+(big?1:0);k++){const c=k===3?1:0,g=1+S.t/420;S.m.push({i:++S.n,t,c,x:[-1.5,1.5,0,0][k],z:(t?-1:1)*(14.2+[0,0,.9,-1.3][k]),a:t?0:Math.PI,hp:(c?760:235)*g,mh:(c?760:235)*g,at:0,g})}}S.big=0}
function mins(S,dt){for(const m of S.m){m.at-=dt;let b=null,bd=c0(m);for(const o of S.m)if(o.t!==m.t){const d=hyp(o.x-m.x,o.z-m.z);if(d<bd){bd=d;b=['m',o.i]}}for(let i=0;i<4;i++)if(TOW[i].t!==m.t&&open(S,i)){const d=hyp(TOW[i].x-m.x,TOW[i].z-m.z)-TOW[i].r;if(d<bd-.4){bd=d;b=['w',i]}}if(!b)for(const h of S.h)if(h.t!==m.t&&!h.dead&&seen(S,h,m.t)){const d=hyp(h.x-m.x,h.z-m.z);if(d<Math.min(bd,3.4)){bd=d;b=['h',h.i]}}
  const o=pos(S,b),r=m.c?1.2:.95;let gx=0,gz=m.t?1:-1;if(o){const d=hyp(o.x-m.x,o.z-m.z)-rad(b);if(d<r){m.a=Math.atan2(o.x-m.x,o.z-m.z);if(m.at<=0){m.at=1.05;m.hop=S.t;hurt(S,b,(b[0]==='w'?(m.c?88:30):b[0]==='h'?(m.c?30:14):(m.c?48:25))*m.g*(S.t>RUSH?1.3:1),['m',m.i])}continue}[gx,gz]=dir(m,o)}else if(Math.abs(m.x)>2)gx=-Math.sign(m.x)*.5;
  let sx=0,sz=0;for(const p of S.m)if(p!==m){const dx=m.x-p.x,dz=m.z-p.z,d=hyp(dx,dz);if(d<.85){sx+=dx/(d+.05)*(.85-d);sz+=dz/(d+.05)*(.85-d)}}const v=(m.c?1.9:2.35)*dt;for(let i=0;i<4;i++)if(S.w[i].hp>0&&TOW[i].t===m.t){const dx=m.x-TOW[i].x,dz=m.z-TOW[i].z;if(hyp(dx,dz)<TOW[i].r+1)sx+=(dx<0||dx===0&&m.i%2?-1:1)*1.1}m.x+=(gx+sx*1.3)*v;m.z+=(gz+sz*1.1)*v;m.a=Math.atan2(gx,gz);solid(m,.36,S)}}
const c0=()=>5.2;
function towers(S,dt){for(let i=0;i<4;i++){const w=S.w[i],T=TOW[i];w.at-=dt;if(w.hp<=0||i>1&&S.w[i-2].hp>0&&false)continue;const rg=6;let q=w.tg,o=pos(S,q);if(!o||hyp(o.x-T.x,o.z-T.z)>rg)q=null;
  /* 우리 영웅을 때린 상대부터 */for(const h of S.h)if(h.t!==T.t&&!h.dead&&S.t-(h.hh||-9)<1&&hyp(h.x-T.x,h.z-T.z)<rg&&!(h.inv>0)){const v=S.h[h.ht];if(v&&hyp(v.x-T.x,v.z-T.z)<rg+1)q=['h',h.i]}
  if(!q){let bd=rg;for(const m of S.m)if(m.t!==T.t){const d=hyp(m.x-T.x,m.z-T.z);if(d<bd){bd=d;q=['m',m.i]}}if(!q)for(const h of S.h)if(h.t!==T.t&&!h.dead&&!(h.inv>0)&&seen(S,h,T.t)){const d=hyp(h.x-T.x,h.z-T.z);if(d<bd){bd=d;q=['h',h.i]}}}
  if((w.tg||[])[1]!==(q||[])[1])w.wu=0;w.tg=q;o=pos(S,q);if(o&&w.at<=0){w.at=1.05;const d=q[0]==='h'?105*(1+.25*(w.wu||0)):150;w.wu=Math.min(4,(w.wu||0)+1);ev(S,'w',i,q[0]==='h'?q[1]:-1,o.x,o.z);hurt(S,q,d,['w',i])}}}
function turtle(S,dt){const b=S.b;if(!b.on){if(S.t>=b.nx&&S.t<TIME-20){b.on=1;b.mh=b.hp=1500+S.t*4;b.x=b.z=0;b.tg=-1;ev(S,'G')}return}b.at-=dt;if(b.tg>=0){const h=S.h[b.tg],d=hyp(h.x-b.x,h.z-b.z);if(h.dead||S.t-b.tb>4||hyp(b.x,b.z)>4){b.tg=-1}else{b.a=Math.atan2(h.x-b.x,h.z-b.z);if(d<2.4){if(b.at<=0){b.at=1.4;ev(S,'B',b.x,b.z);for(const o of S.h)if(!o.dead&&hyp(o.x-b.x,o.z-b.z)<2.8)hurt(S,['h',o.i],70,['b',0])}}else{const f=dir(b,h);b.x+=f[0]*2*dt;b.z+=f[1]*2*dt}return}}const d=hyp(b.x,b.z);if(d>.2){b.x-=b.x/d*2*dt;b.z-=b.z/d*2*dt}if(S.t-b.tb>5)b.hp=Math.min(b.mh,b.hp+90*dt)}
/* ---------- 로봇 친구 ---------- */
function bot(S,h,dt,r){const B=h.B||(h.B={th:0,mx:0,mz:0,back:0,of:(h.o-1)*1.8,sw:0});B.th-=dt;const mh=maxHp(h),t=h.t,s=t?1:-1,L=h.t===S.hum?1:S.lv;
 if(B.th<=0){B.th=[.42,.3,.2][L]*(.8+r()*.5);const D=(o)=>hyp(o.x-h.x,o.z-h.z),en=S.h.filter(o=>o.t!==t&&!o.dead&&seen(S,o,t)),al=S.h.filter(o=>o.t===t&&!o.dead&&o!==h);
  if(h.hp<mh*[.2,.27,.32][L])B.back=1;if(h.hp>mh*.85)B.back=0;
  const front=S.m.filter(m=>m.t===t).reduce((a,m)=>t?Math.max(a,m.z):Math.min(a,m.z),t?-15:15),eT=[t?0:1,t?2:3].find(i=>S.w[i].hp>0),et=TOW[eT==null?(t?2:3):eT];
  let gx=B.of,gz=front-s*1.5,go=1;const rg=H[h.h].rg;
  const inT=o=>[0,1,2,3].some(i=>TOW[i].t!==t&&S.w[i].hp>0&&hyp(o.x-TOW[i].x,o.z-TOW[i].z)<6.6),shield=S.m.some(m=>m.t===t&&hyp(m.x-et.x,m.z-et.z)<6);
  /* 상대 하나를 골라요 */let tg=null,ts=-1e9;for(const o of en){const d=D(o);if(d>9)continue;const pw=(h.hp/mh+al.filter(a=>hyp(a.x-o.x,a.z-o.z)<6).length*.6)-(o.hp/maxHp(o)+en.filter(e=>e!==o&&hyp(e.x-o.x,e.z-o.z)<6).length*.6);const v=-d*.35+(1-o.hp/maxHp(o))*4+pw*1.6-(inT(o)&&!shield?6:0);if(v>ts){ts=v;tg=o}}
  if(tg&&ts>[-1.2,-1.4,-1.5][L]){const f=dir(tg,h),k=Math.max(.8,rg*.86);gx=tg.x+f[0]*k+(r()-.5)*1.4;gz=tg.z+f[1]*k+(r()-.5)*1.4}
  else{const own=S.w[t].hp>0?TOW[t]:TOW[t+2],th=S.h.filter(o=>o.t!==t&&!o.dead&&hyp(o.x-own.x,o.z-own.z)<7);
   if(S.b.on&&S.t>S.b.nx+[9,5,2][L]&&h.hp>mh*.6&&(h.t===S.hum||L)&&h.o!==0&&!th.length){gx=S.b.x+B.of*.8;gz=S.b.z-s*(rg*.7+.6)}
   else if(th.length&&h.o!==2){gx=own.x+B.of;gz=own.z+s*1.5}
   if(!shield&&hyp(gx-et.x,gz-et.z)<7.2&&eT!=null){gz=et.z-s*7.4}else if(shield&&hyp(h.x-et.x,h.z-et.z)<8){const f=dir(et,h);gx=et.x+f[0]*(rg*.8+et.r)+B.of*.3;gz=et.z+f[1]*(rg*.8+et.r)}}
  if(h.tw>1&&!shield){h.tw=0;B.run=1}if(B.run>0){B.run-=.3;gz=h.z-s*6}h.tw=Math.max(0,h.tw-.2);
  if(B.back){gx=B.of*.6;gz=home(t);}
  const dx=gx-h.x,dz=gz-h.z,d=hyp(dx,dz);if(d<.45){B.mx=B.mz=0}else{B.mx=dx/d;B.mz=dz/d}
  /* 바위와 탑 돌아가기 */const ob=ROCK.map(k=>[k[0],k[1],k[2]]).concat(TOW.filter((_,i)=>S.w[i].hp>0).map(k=>[k.x,k.z,k.r]));for(const k of ob){const ox=k[0]-h.x,oz=k[1]-h.z,ol=hyp(ox,oz);if(ol<k[2]+1.5&&ox*B.mx+oz*B.mz>0&&d>k[2]+.8){const sd=(ox*B.mz-oz*B.mx)>0?1:-1,c=Math.cos(1.15),q=Math.sin(1.15)*sd,x=B.mx*c-B.mz*q;B.mz=B.mx*q+B.mz*c;B.mx=x;break}}
  /* 기술 쓰기 */const pr=[.3,.55,.8][L];const n5=en.filter(o=>D(o)<5.5);if(B.back&&h.h===2&&false)0;
  if(h.cd<=0&&r()<pr){if(h.h===0&&n5.length&&!B.back)skill(S,h);else if(h.h===1&&(en.some(o=>D(o)<8)||S.m.filter(m=>m.t!==t&&D(m)<7).length>2))skill(S,h);else if(h.h===2&&!B.back&&en.some(o=>D(o)<6&&!(inT(o)&&!shield)))skill(S,h);else if(h.h===3&&(en.some(o=>D(o)<7.5)||S.m.filter(m=>m.t!==t&&D(m)<7).length>2))skill(S,h)}
  if(h.uc<=0&&r()<pr){if(h.h===0&&en.filter(o=>D(o)<4).length)ult(S,h);else if(h.h===1&&n5.some(o=>o.hp<maxHp(o)*.75))ult(S,h);else if(h.h===2&&!B.back&&en.some(o=>D(o)<5&&o.hp<maxHp(o)*.7))ult(S,h);else if(h.h===3&&(h.hp<mh*.45||al.some(o=>D(o)<6&&o.hp<maxHp(o)*.45)))ult(S,h)}}
 h.mx=B.mx;h.mz=B.mz}
/* ---------- 한 걸음 ---------- */
function step(S,dt){if(S.over){return}S.t+=dt;const r=S.r||(S.r=rng(S.seed+Math.floor(S.t*1000)));
 if(S.t>=S.wv){S.wv+=15;wave(S)}
 for(const h of S.h){for(const k of['cd','st','sl','rv','inv','buf','at'])if(h[k]>0)h[k]=Math.max(0,h[k]-dt);if(S.t>3&&h.uc>0)h.uc=Math.max(0,h.uc-dt*(h.dead?.5:1));if(h.sh>0)h.sh=Math.max(0,h.sh-dt*32);
  if(h.dead){h.dead-=dt;if(h.dead<=0){h.dead=0;h.hp=maxHp(h);h.x=(h.o-1)*2.2;h.z=home(h.t);h.a=h.t?0:Math.PI;h.inv=1.5;if(h.B)h.B.back=0;ev(S,'r',h.i)}continue}
  const base=Math.abs(h.z-home(h.t))<2.6;if(base)h.hp=Math.min(maxHp(h),h.hp+maxHp(h)*.2*dt);else if(S.t-h.ls>6)h.hp=Math.min(maxHp(h),h.hp+maxHp(h)*.016*dt);
  if(h.b)bot(S,h,dt,r);
  if(h.dash){const d=h.dash;d.t-=dt;h.x+=d.x*d.v*dt;h.z+=d.z*d.v*dt;solid(h,.42,S);for(const o of S.h)if(o.t!==h.t&&!o.dead&&!d.hit.includes('h'+o.i)&&hyp(o.x-h.x,o.z-h.z)<1.3){d.hit.push('h'+o.i);hurt(S,['h',o.i],d.d,['h',h.i]);if(!o.dead){o.st=Math.max(o.st,.9);o.x+=d.x*1.2;o.z+=d.z*1.2;solid(o,.42,S)}}for(const m of S.m.slice())if(m.t!==h.t&&!d.hit.includes('m'+m.i)&&hyp(m.x-h.x,m.z-h.z)<1.3){d.hit.push('m'+m.i);hurt(S,['m',m.i],d.d,['h',h.i])}if(S.b.on&&!d.hit.includes('b')&&hyp(S.b.x-h.x,S.b.z-h.z)<2){d.hit.push('b');hurt(S,['b',0],d.d,['h',h.i])}if(d.t<=0)h.dash=null;continue}
  if(h.ult){const u=h.ult;u.t-=dt;if(u.t<=0){const o=pos(S,u.q)||pos(S,u.q=near(S,h,5,'c')||u.q);if(!o||!u.n){h.ult=null}else{u.n--;u.t=.17;const a=r()*6.283,fx=h.x,fz=h.z;h.x=o.x+Math.sin(a);h.z=o.z+Math.cos(a);solid(h,.42,S);h.a=Math.atan2(o.x-h.x,o.z-h.z);ev(S,'j',fx,fz,h.x,h.z);hurt(S,u.q,50*up(h.l),['h',h.i])}}continue}
  if(h.st>0)continue;walk(S,h,h.mx,h.mz,dt);
  if(h.at<=0){const q=near(S,h,H[h.h].rg),o=pos(S,q);if(o){h.at=1/H[h.h].as;h.a=Math.atan2(o.x-h.x,o.z-h.z);ev(S,'h',h.i,q[0]==='h'?q[1]:-1,o.x,o.z);hurt(S,q,H[h.h].at*up(h.l),['h',h.i])}}}
 for(let i=0;i<S.h.length;i++)for(let j=i+1;j<S.h.length;j++){const a=S.h[i],b=S.h[j];if(a.dead||b.dead||a.ult||b.ult)continue;const dx=a.x-b.x,dz=a.z-b.z,d=hyp(dx,dz);if(d<.8){const k=(.8-d)/2/(d||.01);a.x+=dx*k;a.z+=(dz||.01)*k;b.x-=dx*k;b.z-=(dz||.01)*k}}
 for(const z of S.z){z.t-=dt;if(z.t<=0){const h=S.h[z.i];if(z.k==='ice'){aoe(S,h,z.x,z.z,1.7,z.d,o=>o.sl=Math.max(o.sl,2.2));z.n=0}else{aoe(S,h,z.x,z.z,2.9,z.d,o=>o.sl=Math.max(o.sl,.5));z.n--;z.t=.32}}}S.z=S.z.filter(z=>z.t>0);
 mins(S,dt);towers(S,dt);turtle(S,dt);
 if(!S.over&&S.t>=TIME){const v=t=>S.w[t].hp/THP[t]+S.w[t+2].hp/THP[t+2],d=v(0)-v(1),k=S.h.reduce((a,h)=>a+(h.t?-h.k:h.k),0);S.over=S.t;S.win=Math.abs(d)>.005?(d>0?0:1):k?(k>0?0:1):S.h.reduce((a,h)=>a+(h.t?-h.dmg:h.dmg),0)>=0?0:1}
 if(S.over)ev(S,'e',S.win)}
/* ---------- 보내기 · 받기 (짧은 글자로) ---------- */
const f1=v=>Math.round(v*10)/10,f2=v=>Math.round(v*100)/100;
function pack(S){return JSON.stringify([f2(S.t),S.h.map(h=>[f2(h.x),f2(h.z),f1(h.a),Math.round(h.hp),Math.round(h.sh),h.l,Math.round(h.xp),f1(h.dead),f1(h.cd),f1(h.uc),(h.st>0?1:0)|(h.sl>0?2:0)|(h.inv>0?4:0)|(h.rv>0?8:0)|(h.buf>0?16:0)|(h.dash?32:0),h.k,h.d,h.as,Math.round(h.dmg)]),S.m.map(m=>[m.i,m.t*2+m.c,f1(m.x),f1(m.z),Math.round(m.hp)]),S.w.map(w=>Math.round(w.hp)),S.b.on?[f1(S.b.x),f1(S.b.z),f1(S.b.a),Math.round(S.b.hp),Math.round(S.b.mh)]:Math.round(S.b.nx),S.ev.slice(-14),S.en,S.n,f1(S.wv),S.wn,S.over?f2(S.over):0,S.win])}
function unpack(S,s){let v;try{v=JSON.parse(s)}catch(e){return false}if(!Array.isArray(v)||v.length<12||!Array.isArray(v[1])||v[1].length!==S.h.length||v[1].some(a=>!Array.isArray(a)||a.length<15||a.some(n=>typeof n!=='number'))||!Array.isArray(v[2])||v[2].length>200||!Array.isArray(v[3])||!Array.isArray(v[5]))return false;
 S.t=+v[0]||0;v[1].forEach((a,i)=>{const h=S.h[i];h.x=cl(a[0],-HX,HX);h.z=cl(a[1],-HZ,HZ);h.a=a[2];h.hp=a[3];h.sh=a[4];h.l=cl(a[5]|0,1,10);h.xp=a[6];h.dead=a[7];h.cd=a[8];h.uc=a[9];const f=a[10];h.st=f&1?.4:0;h.sl=f&2?.4:0;h.inv=f&4?.4:0;h.rv=f&8?.5:0;h.buf=f&16?Math.max(1,h.buf||30):0;h.dsh=f&32;h.k=a[11];h.d=a[12];h.as=a[13];h.dmg=a[14]});
 const o={};S.m.forEach(m=>o[m.i]=m);S.m=v[2].filter(a=>Array.isArray(a)&&a.every(n=>typeof n==='number')).map(a=>{const m=o[a[0]]||{i:a[0],t:a[1]>>1&1,c:a[1]&1,at:0,g:1+S.t/420,a:a[1]&2?0:Math.PI,mh:a[1]&1?760*(1+S.t/420):235*(1+S.t/420)};if(o[a[0]]&&hyp(a[2]-m.x,a[3]-m.z)>.05)m.a=Math.atan2(a[2]-m.x,a[3]-m.z);m.x=a[2];m.z=a[3];m.hp=a[4];return m});
 for(let i=0;i<4;i++)S.w[i].hp=+v[3][i]||0;if(Array.isArray(v[4])){const b=S.b;b.on=1;[b.x,b.z,b.a,b.hp,b.mh]=v[4].map(Number)}else{S.b.on=0;S.b.nx=+v[4]||0}
 S.ev=v[5].filter(e=>Array.isArray(e)&&typeof e[0]==='number'&&typeof e[1]==='string');S.en=+v[6]||0;S.n=+v[7]||0;S.wv=+v[8]||0;S.wn=+v[9]||0;S.over=+v[10]||0;S.win=+v[11];return true}
R.CrystalCore={HX,HZ,TIME,RUSH,DT,H,ROCK,BUSH,TOW,THP,make,step,skill,ult,pack,unpack,maxHp,xpOf,walk,solid,near,pos,seen,bushAt,open,home,rng,cl};
})(typeof window!=='undefined'?window:globalThis);

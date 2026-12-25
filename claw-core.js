/* 똑똑 인형뽑기: 인형과 집게의 움직임 (화면과 따로 돌아가는 계산) */
(function(G){
const X=4.4,Z=3.4,CX=-1.7,CZ=.7,WH=1.25,TOP=7.3,ARM=1.15,SPIN={x:1.35,z:-.35,r:2.85};
/* 몸 모양: [x,y,z,반지름] */
const SH={up:[[0,-.52,0,.74],[0,.5,0,.72]],long:[[-.62,0,0,.66],[.08,.06,0,.72],[.78,.02,0,.58]],ball:[[0,0,0,.86]]};
/* 인형 서른 가지: k 이름, w 무게(g), s 몸 모양, z 크기 */
const D=[
 {k:'토끼',w:180,s:'up',f:'토끼는 뒷다리가 길어서 오르막을 아주 잘 달려요.'},
 {k:'곰',w:300,s:'up',z:1.08,f:'곰은 겨울잠을 자는 동안 거의 먹지 않고 지내요.'},
 {k:'여우',w:210,s:'up',f:'여우는 눈 속에서 움직이는 쥐 소리도 들을 만큼 귀가 밝아요.'},
 {k:'다람쥐',w:140,s:'up',z:.92,f:'다람쥐는 볼주머니에 도토리를 넣어 날라요.'},
 {k:'부엉이',w:170,s:'up',z:.95,f:'부엉이는 깃털 끝이 부드러워 거의 소리 없이 날아요.'},
 {k:'황금 사슴',w:420,s:'up',z:1.2,rare:1,f:'사슴뿔은 해마다 떨어지고 새로 자라요.'},
 {k:'펭귄',w:240,s:'up',f:'펭귄은 날지 못하지만 물속에서는 날개로 헤엄쳐요.'},
 {k:'문어',w:200,s:'ball',f:'문어는 심장이 세 개예요.'},
 {k:'고래',w:360,s:'long',z:1.05,f:'고래는 물고기가 아니라 새끼에게 젖을 먹이는 동물이에요.'},
 {k:'꽃게',w:190,s:'ball',z:.95,f:'꽃게는 맨 뒤 넓적한 다리로 헤엄쳐요.'},
 {k:'거북이',w:280,s:'long',f:'거북이 등딱지는 등뼈와 갈비뼈가 이어진 거예요.'},
 {k:'황금 상어',w:460,s:'long',z:1.18,rare:1,f:'상어는 이빨이 빠져도 평생 새로 나요.'},
 {k:'티라노',w:320,s:'up',z:1.06,f:'티라노사우루스는 앞다리가 아주 짧았어요.'},
 {k:'트리케라톱스',w:340,s:'long',f:'트리케라톱스는 얼굴에 뿔이 세 개라는 뜻이에요.'},
 {k:'브라키오',w:380,s:'long',z:1.06,f:'브라키오사우루스는 앞다리가 뒷다리보다 길었어요.'},
 {k:'공룡 알',w:160,s:'ball',z:.92,f:'공룡은 새처럼 알을 낳았어요.'},
 {k:'프테라노돈',w:150,s:'up',z:.95,f:'프테라노돈은 공룡이 아니라 하늘을 난 파충류예요.'},
 {k:'황금 스테고',w:480,s:'long',z:1.18,rare:1,f:'스테고사우루스 등에는 넓적한 골판이 줄지어 있었어요.'},
 {k:'붕어빵',w:170,s:'long',z:.95,f:'붕어빵은 틀에 반죽을 붓고 양쪽을 눌러 구워요.'},
 {k:'도넛',w:150,s:'ball',z:.95,f:'가운데가 뚫려 있으면 속까지 고르게 익어요.'},
 {k:'푸딩',w:220,s:'ball',f:'푸딩은 달걀이 열에 굳는 성질로 만들어요.'},
 {k:'수박',w:350,s:'ball',z:1.1,f:'수박은 열에 아홉이 물이에요.'},
 {k:'아이스크림',w:180,s:'up',f:'아이스크림이 폭신한 건 속에 공기가 들어 있어서예요.'},
 {k:'황금 케이크',w:450,s:'ball',z:1.24,rare:1,f:'케이크는 반죽 속 거품이 부풀면서 폭신해져요.'},
 {k:'외계인',w:160,s:'up',f:'아직 지구 밖에서 생명체를 찾은 적은 없어요.'},
 {k:'로켓',w:260,s:'up',f:'로켓은 가스를 뒤로 뿜고 그 반대쪽으로 날아가요.'},
 {k:'별',w:130,s:'ball',z:.95,f:'밤하늘의 별은 대부분 스스로 빛나는 뜨거운 가스예요.'},
 {k:'토성',w:300,s:'ball',z:1.02,f:'토성 고리는 수많은 얼음과 돌 조각이에요.'},
 {k:'우주비행사',w:290,s:'up',z:1.05,f:'우주 정거장 안에서는 몸이 둥둥 떠다녀요.'},
 {k:'황금 달토끼',w:440,s:'up',z:1.2,rare:1,f:'달에서는 몸무게가 지구의 6분의 1이에요.'}
];
D.forEach((d,i)=>{d.i=i;d.t=Math.floor(i/6);d.z=d.z||1;d.sph=SH[d.s].map(a=>a.map(v=>v*d.z))});
const TH=[{n:'숲속 친구들',e:'🌳',str:1.2,g:16},{n:'바다 친구들',e:'🌊',str:.98,g:16},{n:'공룡 시대',e:'🦖',str:.86,g:16},{n:'간식 나라',e:'🍩',str:.72,g:16,spin:.32},{n:'우주 정거장',e:'🚀',str:.66,g:9,spin:-.38}];
/* 판: g 목표(n 마리 수 / k 정해진 인형 / w 무게 합), t 기회 */
const LV=[
 {n:'처음 뽑는 날',g:{n:1},t:5,c:[2,3,2,2,2,0]},{n:'두 마리 친구',g:{n:2},t:6,c:[2,2,3,2,2,1]},{n:'곰을 찾아요',g:{k:1,n:1},t:5,c:[2,3,2,2,2,1]},{n:'600g 모으기',g:{w:600},t:6,c:[2,3,2,2,2,1]},
 {n:'풍덩 바다 상자',g:{n:3},t:6,c:[3,2,2,2,2,1]},{n:'펭귄 가족',g:{k:6,n:2},t:6,c:[4,2,1,2,2,1]},{n:'800g 모으기',g:{w:800},t:7,c:[2,2,3,2,2,1]},{n:'황금 상어',g:{k:11,n:1},t:5,c:[2,2,2,2,2,2]},
 {n:'쿵쿵 공룡 상자',g:{n:3},t:6,c:[2,2,2,3,2,1]},{n:'뿔이 셋',g:{k:13,n:2},t:5,c:[2,4,2,2,1,1]},{n:'1000g 모으기',g:{w:1000},t:7,c:[3,2,2,2,1,2]},{n:'황금 스테고',g:{k:17,n:1},t:5,c:[2,2,2,2,2,2]},
 {n:'빙글빙글 간식',g:{n:3},t:6,c:[2,3,2,2,2,1]},{n:'도넛 두 개',g:{k:19,n:2},t:5,c:[2,4,2,1,2,1]},{n:'1000g 모으기',g:{w:1000},t:8,c:[2,2,2,3,2,1]},{n:'황금 케이크',g:{k:23,n:1},t:5,c:[2,2,2,2,2,2]},
 {n:'무중력 연습',g:{n:4},t:7,c:[2,2,3,2,2,1]},{n:'별 세 개',g:{k:26,n:3},t:6,c:[2,2,5,1,1,1]},{n:'1200g 모으기',g:{w:1200},t:8,c:[2,2,2,3,2,1]},{n:'황금 달토끼',g:{k:29,n:1},t:5,c:[2,2,2,2,2,2]}
].map((l,i)=>Object.assign(l,{i,th:Math.floor(i/4)}));
const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
/* ---------- 회전 ---------- */
const rot=(q,a)=>{const[x,y,z,w]=q,tx=2*(y*a[2]-z*a[1]),ty=2*(z*a[0]-x*a[2]),tz=2*(x*a[1]-y*a[0]);return[a[0]+w*tx+y*tz-z*ty,a[1]+w*ty+z*tx-x*tz,a[2]+w*tz+x*ty-y*tx]};
const spinQ=(q,x,y,z)=>{const[a,b,c,d]=q;q[0]+=.5*(x*d+y*c-z*b);q[1]+=.5*(y*d+z*a-x*c);q[2]+=.5*(z*d+x*b-y*a);q[3]+=.5*(-x*a-y*b-z*c);const l=1/Math.hypot(q[0],q[1],q[2],q[3]);for(let i=0;i<4;i++)q[i]*=l};
const inv=q=>[-q[0],-q[1],-q[2],q[3]],inCh=(x,z)=>x<CX&&z>CZ;
function body(d,p,q){const m=.5+d.w/400,R=d.s==='ball'?.86*d.z:1.05*d.z;return{d,p,q,pp:p.slice(),pq:q.slice(),v:[0,0,0],w:[0,0,0],im:1/m,ii:1/(.4*m*R*R),R:d.s==='ball'?R:1.5*d.z,c:d.sph.map(()=>[0,0,0,0]),held:0,press:0}}
const upd=b=>{b.d.sph.forEach((s,i)=>{const r=rot(b.q,s),c=b.c[i];c[0]=b.p[0]+r[0];c[1]=b.p[1]+r[1];c[2]=b.p[2]+r[2];c[3]=s[3]})};
function push(b,rx,ry,rz,x,y,z){const m=b.im;b.p[0]+=x*m;b.p[1]+=y*m;b.p[2]+=z*m;const i=b.ii;spinQ(b.q,(ry*z-rz*y)*i,(rz*x-rx*z)*i,(rx*y-ry*x)*i)}
const wOf=(b,rx,ry,rz,x,y,z)=>{const a=ry*z-rz*y,c=rz*x-rx*z,e=rx*y-ry*x;return b.im+b.ii*(a*a+c*c+e*e)};
/* 한 몸과 고정된 것이 닿았을 때: n 방향으로 d만큼 밀고 마찰로 붙잡기. f 는 바닥이 움직인 거리 */
function hit(b,cx,cy,cz,r,nx,ny,nz,d,mu,fx,fz){d=Math.min(d,.045);const px=cx-nx*r,py=cy-ny*r,pz=cz-nz*r,rx=px-b.p[0],ry=py-b.p[1],rz=pz-b.p[2],l=d/wOf(b,rx,ry,rz,nx,ny,nz);push(b,rx,ry,rz,nx*l,ny*l,nz*l);
 const lo=rot(inv(b.q),[rx,ry,rz]),o=rot(b.pq,lo);let tx=b.p[0]+rx-b.pp[0]-o[0]-(fx||0),ty=b.p[1]+ry-b.pp[1]-o[1],tz=b.p[2]+rz-b.pp[2]-o[2]-(fz||0);const k=tx*nx+ty*ny+tz*nz;tx-=k*nx;ty-=k*ny;tz-=k*nz;const t=Math.hypot(tx,ty,tz);if(t<1e-7)return;tx/=t;ty/=t;tz/=t;const f=Math.min(t/wOf(b,rx,ry,rz,tx,ty,tz),mu*l);push(b,rx,ry,rz,-tx*f,-ty*f,-tz*f)}
function pair(a,b){const dx=a.p[0]-b.p[0],dy=a.p[1]-b.p[1],dz=a.p[2]-b.p[2],R=a.R+b.R;if(dx*dx+dy*dy+dz*dz>R*R)return;
 for(const s of a.c)for(const t of b.c){let nx=s[0]-t[0],ny=s[1]-t[1],nz=s[2]-t[2],l=Math.hypot(nx,ny,nz),d=s[3]+t[3]-l;if(d<=0||l<1e-6)continue;if(a.held)b.press||(a.press=.15);if(b.held)a.press||(b.press=.15);d=Math.min(d,.045);nx/=l;ny/=l;nz/=l;const x=t[0]+nx*(t[3]-d/2),y=t[1]+ny*(t[3]-d/2),z=t[2]+nz*(t[3]-d/2),ax=x-a.p[0],ay=y-a.p[1],az=z-a.p[2],bx=x-b.p[0],by=y-b.p[1],bz=z-b.p[2];
  const L=d/(wOf(a,ax,ay,az,nx,ny,nz)+wOf(b,bx,by,bz,nx,ny,nz));push(a,ax,ay,az,nx*L,ny*L,nz*L);push(b,bx,by,bz,-nx*L,-ny*L,-nz*L);
  let tx=(a.p[0]-a.pp[0])-(b.p[0]-b.pp[0]),ty=(a.p[1]-a.pp[1])-(b.p[1]-b.pp[1]),tz=(a.p[2]-a.pp[2])-(b.p[2]-b.pp[2]);const k=tx*nx+ty*ny+tz*nz;tx-=k*nx;ty-=k*ny;tz-=k*nz;const T=Math.hypot(tx,ty,tz);if(T<1e-7)continue;const f=Math.min(T*.5,.35*L*(a.im+b.im))/T/(a.im+b.im);push(a,0,0,0,-tx*f,-ty*f,-tz*f);push(b,0,0,0,tx*f,ty*f,tz*f)}}
/* 칸막이 */
const BX=[[CX-.06,CX+.06,-9,WH,CZ,Z+.2],[-X-.2,CX,-9,WH,CZ-.06,CZ+.06]];
function box(b,s,B){const x=Math.max(B[0],Math.min(B[1],s[0])),y=Math.min(B[3],s[1]),z=Math.max(B[4],Math.min(B[5],s[2]));let nx=s[0]-x,ny=s[1]-y,nz=s[2]-z,l=Math.hypot(nx,ny,nz);if(l>=s[3])return;if(l<1e-6){if(B===BX[0]){nx=s[0]>CX?1:-1;ny=nz=0}else{nz=s[2]>CZ?1:-1;nx=ny=0}l=1;hit(b,s[0],s[1],s[2],0,nx,ny,nz,.045,.1);return}hit(b,s[0],s[1],s[2],s[3],nx/l,ny/l,nz/l,s[3]-l,.12)}
/* ---------- 기계 ---------- */
function make(lv,seed,o){const T=TH[lv.th],R=rnd((seed||1)*7919+lv.i*131),L=[];(lv.c||[]).forEach((n,k)=>{for(let j=0;j<n;j++)L.push(D[lv.th*6+k])});for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
 const M={lv,T,b:[],won:[],ev:[],ph:'move',x:1.2,z:0,y:TOP,vx:0,vz:0,sx:0,sz:0,wx:0,wz:0,open:1,grip:0,held:null,at:null,tw:0,tm:0,ang:0,last:null,shook:0,R,slow:0,tip:null};
 L.forEach((d,i)=>{let x,z;do{x=-3.5+R()*7;z=-2.5+R()*5}while(x<CX+.95&&z>CZ-.95);const a=R()*6.28,t=(R()-.5)*1.5,q=[0,Math.sin(a/2),0,Math.cos(a/2)];spinQ(q,t,0,(R()-.5)*1.5);M.b.push(body(d,[x,1.4+Math.floor(i/4)*1.75,z],q))});
 M.b.forEach(upd);for(let i=0;i<210;i++)step(M,1/60,0,0,1);M.b=M.b.filter(b=>{if(b.p[1]<-1||inCh(b.p[0]-.5,b.p[2]+.5)){const p=[.6+R()*2.6,4.5+R()*2,R()*3-1.5];b.p=p;b.v=[0,0,0];upd(b)}return true});for(let i=0;i<80;i++)step(M,1/60,0,0,1);M.ev=[];M.won=[];return M}
const hub=M=>[M.x+M.sx,M.y,M.z+M.sz],tips=M=>{const h=hub(M),r=.42+.86*M.open,y=h[1]-1.62+.55*M.open;return[0,1,2].map(i=>{const a=.52+i*2.0944;return[h[0]+Math.cos(a)*r,y,h[2]+Math.sin(a)*r]})};
function step(M,dt,jx,jz,settle){const n=5,h=dt/n;M.tm+=dt;for(let i=0;i<n;i++)sub(M,h,jx,jz,settle);
 /* 나온 인형 */
 for(let i=M.b.length-1;i>=0;i--){const b=M.b[i];if(!b.held&&!settle&&b.p[1]<2.6&&b.c.some(c=>inCh(c[0],c[2]))&&inCh(b.p[0]-.3,b.p[2]+.3)&&Math.hypot(b.v[0],b.v[1],b.v[2])<.6){b.st=(b.st||0)+dt;if(b.st>.8)b.gh=1}if(b.p[1]<-2.6&&!settle){M.b.splice(i,1);M.won.push(b.d.i);M.ev.push(['win',b.d.i])}}}
function sub(M,h,jx,jz,settle){const g=M.T.g;
 /* 집게 */
 if(!settle){const can=M.ph==='move'||M.ph==='carry',mx=can?jx*3.7:0,mz=can?jz*3.7:0,A=(can&&(jx||jz)?11:16)*h,ox=M.vx,oz=M.vz;M.vx+=Math.max(-A,Math.min(A,mx-M.vx));M.vz+=Math.max(-A,Math.min(A,mz-M.vz));
  M.x+=M.vx*h;M.z+=M.vz*h;const lx=X-.75,lz=Z-.75;if(Math.abs(M.x)>lx){M.x=lx*Math.sign(M.x);M.vx=0}if(Math.abs(M.z)>lz){M.z=lz*Math.sign(M.z);M.vz=0}
  const k=g*.42,c=M.ph==='down'||M.ph==='close'?7:M.held?.75:1.5;M.wx+=(-k*M.sx-c*M.wx)*h-(M.vx-ox)*.34;M.wz+=(-k*M.sz-c*M.wz)*h-(M.vz-oz)*.34;M.sx+=M.wx*h;M.sz+=M.wz*h;
  if(M.ph==='down'){M.y-=3.7*h;const H=hub(M);let s=M.y<=ARM+.5;for(const b of M.b)for(const c of b.c){const d=Math.hypot(H[0]-c[0],H[1]-c[1],H[2]-c[2]);if(d<c[3]+.36)s=2}if(M.jam>.16)s=3;if(s){M.ph='close';M.tw=.42;M.ev.push(['stop',s])}}
  else if(M.ph==='close'){M.tw-=h;M.open=Math.max(.12,M.tw/.42);if(M.tw<=0){grab(M);M.ph='up'}}
  else if(M.ph==='up'){M.y+=(M.held?2.9:4.6)*h;if(M.y>=TOP){M.y=TOP;if(M.held){M.ph='carry';M.ev.push(['top'])}else{M.ph='move';M.open=1}}else if(!M.held)M.open=Math.min(1,M.open+(M.y>4?2.4*h:0))}
  else if(M.ph==='let'){M.tw-=h;M.open=Math.min(1,M.open+5*h);if(M.tw<=0){M.ph='move';M.open=1}}
  if(M.held){const b=M.held,W=.72+.28*b.d.w/250,sv=Math.hypot(M.wx,M.wz);if(b.press>0)b.press-=h;M.slow=(b.press>0?.16:0);M.sway=sv;M.grip-=(.05+M.slow+Math.max(0,sv-.55)*.2)*W*h;if(M.grip<=.1){let_(M,1)}}}
 const fl=M.T.spin&&!settle?M.T.spin:0;if(fl)M.ang+=fl*h;
 for(const b of M.b){for(let i=0;i<3;i++)b.pp[i]=b.p[i];for(let i=0;i<4;i++)b.pq[i]=b.q[i];const dl=1-(b.held?.5:.35)*h,da=1-(b.held?1.6:2.6)*h;b.v[1]-=g*h;for(let i=0;i<3;i++){b.v[i]*=dl;b.w[i]*=da}
  if(!b.held&&(b.gh||b.p[1]<2.4)&&b.p[0]<CX+.25&&b.p[2]>CZ-.25&&b.c.some(c=>inCh(c[0],c[2]))){b.v[0]+=((-X+CX)/2-b.p[0])*9*h;b.v[2]+=((Z+CZ)/2-b.p[2])*9*h}
  for(let i=0;i<3;i++)b.p[i]+=b.v[i]*h;spinQ(b.q,b.w[0]*h,b.w[1]*h,b.w[2]*h);upd(b)}
 const B=M.b,N=B.length,tp=!settle&&(M.ph==='down')?tips(M):null;M.jam=0;
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)pair(B[i],B[j]);
 for(const b of B){upd(b);
  if(b===M.held){const H=hub(M),r=rot(b.q,M.at),d=[H[0]-b.p[0]-r[0],H[1]-ARM-b.p[1]-r[1],H[2]-b.p[2]-r[2]],l=Math.hypot(...d);if(l>1e-6){const nx=d[0]/l,ny=d[1]/l,nz=d[2]/l,L=Math.min(l,.09)/wOf(b,r[0],r[1],r[2],nx,ny,nz);push(b,r[0],r[1],r[2],nx*L,ny*L,nz*L);upd(b)}if(l>1.1)let_(M,1)}
  for(const s of b.c){const hole=b.gh||inCh(s[0],s[2]);
   if(!hole&&s[1]<s[3]&&s[1]>-1){let fx=0,fz=0;if(fl){const dx=s[0]-SPIN.x,dz=s[2]-SPIN.z;if(dx*dx+dz*dz<SPIN.r*SPIN.r){fx=-dz*-fl*h*-1;fx=fl*dz*h;fz=-fl*dx*h}}hit(b,s[0],s[1],s[2],s[3],0,1,0,s[3]-s[1],.6,fx,fz)}
   if(s[0]>X-s[3])hit(b,s[0],s[1],s[2],s[3],-1,0,0,s[0]-X+s[3],.12);if(s[0]<-X+s[3])hit(b,s[0],s[1],s[2],s[3],1,0,0,-X+s[3]-s[0],.12);if(s[2]>Z-s[3])hit(b,s[0],s[1],s[2],s[3],0,0,-1,s[2]-Z+s[3],.12);if(s[2]<-Z+s[3])hit(b,s[0],s[1],s[2],s[3],0,0,1,-Z+s[3]-s[2],.12);
   if(b!==M.held&&!b.gh&&s[0]<CX+s[3]+.1&&s[2]>CZ-s[3]-.1){box(b,s,BX[0]);box(b,s,BX[1])}
   if(tp&&b!==M.held)for(const t of tp){const nx=s[0]-t[0],ny=s[1]-t[1],nz=s[2]-t[2],l=Math.hypot(nx,ny,nz),d=s[3]+.13-l;if(d>0&&l>1e-6){if(d>M.jam)M.jam=d;hit(b,s[0],s[1],s[2],s[3],nx/l,ny/l,nz/l,d,.1)}}}
  for(let i=0;i<3;i++)b.v[i]=(b.p[i]-b.pp[i])/h;const v=Math.hypot(...b.v);if(v>16)for(let i=0;i<3;i++)b.v[i]*=16/v;
  const a=b.q,e=b.pq,dw=a[3]*e[3]+a[0]*e[0]+a[1]*e[1]+a[2]*e[2],s=(dw<0?-2:2)/h;b.w[0]=s*(-a[3]*e[0]+a[0]*e[3]-a[1]*e[2]+a[2]*e[1]);b.w[1]=s*(-a[3]*e[1]+a[1]*e[3]-a[2]*e[0]+a[0]*e[2]);b.w[2]=s*(-a[3]*e[2]+a[2]*e[3]-a[0]*e[1]+a[1]*e[0]);const w=Math.hypot(...b.w);if(w>12)for(let i=0;i<3;i++)b.w[i]*=12/w;upd(b)}}
/* 집는 순간: 무게중심에 가까울수록 꽉 */
function aim(M){const H=hub(M),gx=H[0],gy=H[1]-ARM,gz=H[2];let bb=null,bd=9;for(const b of M.b)for(const c of b.c){const hd=Math.hypot(c[0]-gx,c[2]-gz),dy=Math.abs(c[1]-gy);if(hd>c[3]+.2||dy>c[3]+.45)continue;const d=Math.hypot(c[0]-gx,c[1]-gy,c[2]-gz)-c[3];if(d<bd){bd=d;bb=b}}return bb}
function grab(M){const b=aim(M);M.last=null;if(!b){M.ev.push(['miss']);return}const H=hub(M),g=[H[0]-b.p[0],H[1]-ARM-b.p[1],H[2]-b.p[2]],d=Math.hypot(g[0],g[2]),q=Math.max(0,1-d/1.3),W=.72+.28*b.d.w/250,l=Math.hypot(...g),m=.75*b.d.z;if(l>m)for(let i=0;i<3;i++)g[i]*=m/l;
 M.held=b;b.held=1;b.press=0;M.at=rot(inv(b.q),g);M.grip=Math.min(1,q*M.T.str/W);M.last={i:b.d.i,q,g:M.grip};M.ev.push(['grab',b.d.i,M.grip])}
function let_(M,slip){const b=M.held;if(!b)return;b.held=0;M.held=null;M.grip=0;const ov=inCh(b.p[0],b.p[2]);if(slip){M.ev.push(['slip',b.d.i,ov]);if(M.ph==='carry'){M.ph='let';M.tw=.5}}else M.ev.push(['let',b.d.i,ov])}
function act(M){if(M.ph==='move'){M.ph='down';M.vx=M.vz=0;return'down'}if(M.ph==='carry'){let_(M,0);M.ph='let';M.tw=.55;return'let'}return''}
function shake(M){if(M.shook)return false;M.shook=1;for(const b of M.b)if(!b.held){b.v[0]+=(M.R()-.5)*7;b.v[1]+=3+M.R()*3;b.v[2]+=(M.R()-.5)*7;b.w[0]+=(M.R()-.5)*8;b.w[2]+=(M.R()-.5)*8}return true}
const calm=M=>M.ph==='move'&&!M.b.some(b=>b.p[1]<-.1||inCh(b.p[0],b.p[2])&&b.p[1]<3.6);
/* 목표에 얼마나 왔나 */
const prog=(lv,won)=>{const g=lv.g;if(g.w)return[won.reduce((a,i)=>a+D[i].w,0),g.w,'g'];if(g.k!=null)return[won.filter(i=>i===g.k).length,g.n,'개'];return[won.length,g.n,'개']};
const API={X,Z,CX,CZ,WH,TOP,ARM,SPIN,D,TH,LV,make,step,act,shake,hub,tips,aim,calm,prog,inCh,rot};if(typeof module!=='undefined')module.exports=API;else G.TC=API;
})(typeof window!=='undefined'?window:globalThis);

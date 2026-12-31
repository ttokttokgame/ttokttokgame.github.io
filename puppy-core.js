/* 강아지를 지켜라: 판 모양과 움직임 계산 (화면과 상관없는 부분)
   벽은 [x1,y1,x2,y2,굵기], 그은 선은 점을 이어 붙인 한 덩어리로 굴러다녀요 */
(function(R){
const DR=36,BR=10,LR=7,GAP=14,GR=1500,SEC=8,hyp=Math.hypot;
const F=(y=900)=>[-60,y+60,860,y+60,60];
/* d 강아지, w 벽, h 벌집[x,y,벌 수], z 위험한 곳[x,y,너비,높이,종류], k 바위[x,y,크기], ink 잉크 */
const LV=[
{n:'벌이 왔어요',d:[400,862],w:[F()],h:[[640,330,4]],ink:900,t:'강아지 둘레에 선을 그어 벌을 막아요'},
{n:'양쪽에서',d:[400,862],w:[F()],h:[[130,360,4],[670,360,4]],ink:900},
{n:'구덩이',d:[400,862],w:[F(),[90,760,240,760,40],[240,760,240,900,40],[560,760,710,760,40],[560,760,560,900,40]],h:[[400,300,6]],ink:620,t:'구덩이 위를 덮어 볼까요?'},
{n:'용암 다리',d:[400,560],w:[[60,800,230,800,40],[570,800,740,800,40],[60,800,60,1080,40],[740,800,740,1080,40]],h:[],z:[[0,940,800,180,'l']],ink:720,t:'강아지가 떨어져요! 다리를 놓아요'},
{n:'벌집 아래',d:[400,482],w:[[280,532,520,532,14],F(980)],h:[[690,470,3],[110,470,3]],ink:900},
{n:'미끄럼틀',d:[230,440],w:[[120,470,520,700,14]],h:[],z:[[0,960,800,160,'w']],ink:620,t:'물에 빠지지 않게 멈춰 세워요'},
{n:'돌이 쿵',d:[400,862],w:[F(),[210,820,210,900,30],[590,820,590,900,30]],h:[],k:[[360,250,34],[440,170,34],[400,330,30]],ink:700,t:'돌이 떨어져요! 지붕을 만들어요'},
{n:'벌이 많아요',d:[400,862],w:[F()],h:[[130,300,6],[400,240,6],[670,300,6]],ink:900},
{n:'벽 뒤에서',d:[190,862],w:[F(),[340,690,340,900,16]],h:[[560,380,8]],ink:760},
{n:'용암 위의 벌',d:[400,520],w:[[40,780,220,780,40],[580,780,760,780,40],[40,780,40,1090,40],[760,780,760,1090,40]],h:[[400,230,5]],z:[[0,940,800,180,'l']],ink:1250,t:'다리도 놓고 벌도 막아야 해요'},
{n:'좁은 발판',d:[400,592],w:[[330,642,470,642,14],F(1010)],h:[[130,480,5],[670,480,5]],z:[[0,945,800,40,'s']],ink:1000},
{n:'상자 속',d:[400,862],w:[F(),[250,560,250,900,16],[550,560,550,900,16]],h:[[400,300,8]],ink:560},
{n:'내리막 가시',d:[600,430],w:[[690,460,300,680,14],[-60,960,200,960,60]],h:[[180,360,4]],z:[[200,900,600,220,'s']],ink:1100},
{n:'굴러오는 돌',d:[470,862],w:[F(),[40,430,360,640,14]],h:[],k:[[90,380,40],[150,330,36],[60,300,34]],ink:640},
{n:'두 갈래 길',d:[388,410],w:[[400,480,400,480,30],[60,860,260,860,40],[540,860,740,860,40]],h:[],z:[[0,980,800,140,'l']],ink:820},
{n:'벌 동굴',d:[400,862],w:[F(),[60,520,300,520,16],[500,520,740,520,16]],h:[[150,420,6],[650,420,6],[400,240,4]],ink:900},
{n:'그네 위',d:[400,520],w:[[250,570,550,570,12],[250,470,250,570,12],[550,470,550,570,12],F(1040)],h:[[400,860,6],[400,200,4]],ink:900},
{n:'폭포 옆',d:[160,480],w:[[40,530,260,530,16],[560,800,760,800,40]],h:[[680,300,5]],z:[[0,930,800,190,'w']],ink:900},
{n:'돌과 벌',d:[400,862],w:[F(),[200,800,200,900,24],[600,800,600,900,24]],h:[[400,520,5]],k:[[340,240,34],[460,200,34]],ink:900},
{n:'기울어진 바닥',d:[400,640],w:[[120,560,680,800,14],[680,700,680,800,14]],h:[[620,300,6]],z:[[0,1000,800,120,'l']],ink:1000},
{n:'세 벌집',d:[400,700],w:[[300,750,500,750,14],F(1040)],h:[[400,940,5],[120,500,5],[680,500,5]],ink:900},
{n:'깊은 골짜기',d:[400,420],w:[[-40,640,190,640,40],[610,640,840,640,40],[190,640,190,1100,40],[610,640,610,1100,40]],h:[],k:[[400,200,40]],z:[[190,960,420,160,'s']],ink:1150},
{n:'벌 떼',d:[400,862],w:[F()],h:[[110,560,8],[690,560,8],[400,260,8]],ink:900},
{n:'움푹한 그릇',d:[400,600],w:[[180,560,300,740,14],[300,740,500,740,14],[500,740,620,560,14],F(1050)],h:[[400,280,7]],k:[[400,170,30]],ink:900},
{n:'가시 사이',d:[400,480],w:[[60,840,60,840,46],[740,840,740,840,46],[250,840,250,840,40],[550,840,550,840,40]],h:[[400,1000,4]],z:[[0,1040,800,80,'s']],ink:1150},
{n:'돌비',d:[400,862],w:[F(),[180,760,180,900,24],[620,760,620,900,24]],h:[],k:[[300,300,32],[360,220,34],[430,300,32],[490,220,34],[400,120,38]],ink:820},
{n:'외나무',d:[404,482],w:[[400,540,400,1090,18]],h:[[120,300,4],[680,300,4]],z:[[0,960,800,160,'l']],ink:1500,t:'기둥 위에서 균형을 잡아요'},
{n:'벌집 터널',d:[140,862],w:[F(),[260,700,800,700,16]],h:[[620,800,7],[620,420,5]],ink:900},
{n:'용암 폭풍',d:[400,460],w:[[30,760,190,760,40],[610,760,770,760,40]],h:[[130,300,5],[670,300,5]],z:[[0,920,800,200,'l']],ink:1500},
{n:'마지막 도전',d:[400,560],w:[[290,610,510,610,14],[60,900,200,900,30],[600,900,740,900,30]],h:[[400,860,6],[110,320,5],[690,320,5]],k:[[400,180,34]],z:[[0,1010,800,110,'s']],ink:1300}];
const seg=(px,py,w)=>{const dx=w[2]-w[0],dy=w[3]-w[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-w[0])*dx+(py-w[1])*dy)/l)):0;return[w[0]+dx*t,w[1]+dy*t]};
/* 선을 같은 간격의 점으로 */
function resample(p){const o=[[p[0][0],p[0][1]]];let r=GAP;for(let i=1;i<p.length;i++){let[ax,ay]=p[i-1];const[bx,by]=p[i];let d=hyp(bx-ax,by-ay);while(d>=r){const f=r/d;ax+=(bx-ax)*f;ay+=(by-ay)*f;o.push([ax,ay]);d-=r;r=GAP}r-=d}return o}
const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s};
/* 여기에 선을 그어도 되는지 (벽과 강아지 위는 안 돼요) */
const free=(L,x,y)=>x>6&&x<794&&y>120&&y<1114&&hyp(x-L.d[0],y-L.d[1])>DR+LR&&L.w.every(w=>{const q=seg(x,y,w);return hyp(x-q[0],y-q[1])>w[4]+LR-1})&&!(L.k||[]).some(k=>hyp(x-k[0],y-k[1])<k[2]+LR)&&!L.h.some(k=>hyp(x-k[0],y-k[1])<44);
function make(L,line,rnd=Math.random){const pts=line&&line.length>1?resample(line):[];const n=pts.length;let cx=0,cy=0;pts.forEach(p=>{cx+=p[0]/n;cy+=p[1]/n});const c=(x,y,r,m)=>({x,y,px:x,py:y,vx:0,vy:0,r,m,a:0,w:0});return{L,t:0,dog:c(L.d[0],L.d[1],DR,1),rk:(L.k||[]).map(k=>c(k[0],k[1],k[2],k[2]*k[2]/900)),P:pts.map(p=>({x:p[0],y:p[1],px:p[0],py:p[1],vx:0,vy:0,rx:p[0]-cx,ry:p[1]-cy})),B:[],q:L.h.map(h=>h[2]),qt:.35,win:0,lose:0,why:'',rnd,ang:0,ev:[]}}
function wall(L,o,r,mu){for(const w of L.w){const q=seg(o.x,o.y,w),dx=o.x-q[0],dy=o.y-q[1],d=hyp(dx,dy),m=w[4]+r;if(d<m){const l=d||.01,nx=dx/l,ny=dy/l;o.x+=nx*(m-d);o.y+=ny*(m-d);const tx=-ny,ty=nx,mv=(o.x-o.px)*tx+(o.y-o.py)*ty;o.x-=tx*mv*mu;o.y-=ty*mv*mu;o.hit=1;if(o.w!=null)o.w=mv*(1-mu)/r}}}
function match(S){const P=S.P,n=P.length;if(!n)return;let cx=0,cy=0;for(const p of P){cx+=p.x;cy+=p.y}cx/=n;cy/=n;let a=0,b=0;for(const p of P){const x=p.x-cx,y=p.y-cy;a+=p.rx*x+p.ry*y;b+=p.rx*y-p.ry*x}const l=hyp(a,b)||1,c=a/l,s=b/l;for(const p of P){p.x=cx+p.rx*c-p.ry*s;p.y=cy+p.rx*s+p.ry*c}S.ang=Math.atan2(s,c)}
function pair(a,b,ma,mb,m){const dx=a.x-b.x,dy=a.y-b.y,d=hyp(dx,dy);if(d<m){const l=d||.01,k=(m-d)/l,s=ma+mb;a.x+=dx*k*mb/s;a.y+=dy*k*mb/s;b.x-=dx*k*ma/s;b.y-=dy*k*ma/s;return 1}}
function step(S,dt){if(S.lose)return;const L=S.L,n=4,h=dt/n;S.t+=dt;
 S.qt-=dt;if(S.qt<=0&&S.q.some(v=>v>0)){S.qt=.13;L.h.forEach((b,i)=>{if(S.q[i]>0){S.q[i]--;const a=S.rnd()*6.28;S.B.push({x:b[0]+Math.cos(a)*14,y:b[1]+30,vx:Math.cos(a)*150,vy:120,s:S.rnd()*6,k:.85+S.rnd()*.3})}})}
 const D=S.dog,C=[D,...S.rk],np=S.P.length,lm=Math.max(.5,np*.045);
 for(let q=0;q<n;q++){for(const o of C){o.px=o.x;o.py=o.y;o.vy+=GR*h;o.x+=o.vx*h;o.y+=o.vy*h;o.hit=0}for(const p of S.P){p.px=p.x;p.py=p.y;p.vy+=GR*h;p.x+=p.vx*h;p.y+=p.vy*h}
  for(let it=0;it<5;it++){for(const p of S.P)wall(L,p,LR,.35);for(const o of C)for(const p of S.P)pair(o,p,o.m,lm*.55,o.r+LR);for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)pair(C[i],C[j],C[i].m,C[j].m,C[i].r+C[j].r);match(S);for(const o of C)wall(L,o,o.r,.006)}
  const g=1-.35*h;for(const o of C){o.vx=(o.x-o.px)/h*g;o.vy=(o.y-o.py)/h*g;const v=hyp(o.vx,o.vy);if(v>1300){o.vx*=1300/v;o.vy*=1300/v}o.a+=o.hit?o.w:(o.lw||0);if(o.hit)o.lw=o.w}for(const p of S.P){p.vx=(p.x-p.px)/h*g;p.vy=(p.y-p.py)/h*g}
  for(const b of S.B){const dx=D.x-b.x,dy=D.y-b.y,d=hyp(dx,dy)||1;b.s+=h*7;const w=Math.sin(b.s)*.75,ax=dx/d-dy/d*w,ay=dy/d+dx/d*w;b.vx+=(ax*310*b.k-b.vx)*h*4.2;b.vy+=(ay*310*b.k-b.vy)*h*4.2;b.x+=b.vx*h;b.y+=b.vy*h;for(const e of S.B)if(e!==b){const u=b.x-e.x,v=b.y-e.y,m=hyp(u,v);if(m<20&&m>.1){b.x+=u/m*(20-m)*.25;b.y+=v/m*(20-m)*.25}}
   const bo=(nx,ny,e)=>{const v=b.vx*nx+b.vy*ny;if(v<0){b.vx-=nx*v*e;b.vy-=ny*v*e}};for(const w2 of L.w){const c=seg(b.x,b.y,w2),u=b.x-c[0],v=b.y-c[1],m=hyp(u,v),r=w2[4]+BR;if(m<r){const l=m||.01;b.x+=u/l*(r-m);b.y+=v/l*(r-m);bo(u/l,v/l,1.5)}}
   for(const p of S.P){const u=b.x-p.x,v=b.y-p.y,m=hyp(u,v),r=LR+BR;if(m<r){const l=m||.01;b.x+=u/l*(r-m);b.y+=v/l*(r-m);p.vx+=b.vx*.10;p.vy+=b.vy*.10;b.hit=1;bo(u/l,v/l,1.75)}}for(const o of S.rk){const u=b.x-o.x,v=b.y-o.y,m=hyp(u,v),r=o.r+BR;if(m<r){const l=m||.01;b.x+=u/l*(r-m);b.y+=v/l*(r-m);bo(u/l,v/l,1.6)}}
   if(d<DR+BR-3){S.lose=S.t;S.why='b';return}}
  for(const o of S.rk)if(hyp(o.x-D.x,o.y-D.y)<o.r+DR+1.5&&(o.y<D.y-8||hyp(o.vx,o.vy)>200)){S.lose=S.t;S.why='k';return}
  for(const z of L.z||[])if(D.y+DR*.55>z[1]&&D.x>z[0]&&D.x<z[0]+z[2]){S.lose=S.t;S.why=z[4];return}if(D.y>1200||D.x<-60||D.x>860){S.lose=S.t;S.why='o';return}}
 if(S.t>=SEC&&!S.win)S.win=1}
R.PuppyCore={LV,DR,BR,LR,GAP,SEC,make,step,free,len,resample,seg};
})(typeof window!=='undefined'?window:globalThis);if(typeof module!=='undefined')module.exports=globalThis.PuppyCore;

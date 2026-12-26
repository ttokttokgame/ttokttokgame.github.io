/* 물길 파기 대작전: 흙과 물의 움직임 (화면과 따로 도는 계산) */
(function(G){
const W=400,H=560,C=4,NX=W/C+1,NY=H/C+1,HR=13,BR=13;let PK=.35,PN=1.3,RH=1.1;
/* 판: src 물웅덩이[x1,y1,x2,y2,r,방울수] tub 물통[x,윗면y,필요,동물] fl 별꽃 rock 바위 hot 뜨거운 돌 ice 얼음 lava 용암 웅덩이 gate 수문 cave 빈 굴
   sol 본보기: [시작 초, 점들] , gs: [초, 수문 번호] */
const LV=[
{n:'첫 물길',src:[[155,124,245,124,30,130]],tub:[[200,470,50,0]],fl:[[200,240],[200,345]],sol:[[0,[200,130,200,445]]]},
{n:'바위를 돌아서',src:[[155,124,245,124,30,135]],rock:[[140,290,260,290,17]],tub:[[200,475,55,0]],fl:[[108,275],[140,385]],sol:[[0,[175,130,108,240,104,320,200,450]]]},
{n:'멀리멀리',src:[[60,130,140,130,36,140]],rock:[[210,120,210,250,14],[120,400,200,400,14]],tub:[[320,475,55,0]],fl:[[130,280],[245,352]],sol:[[0,[100,130,110,250,170,310,260,360,320,450]]]},
{n:'둘이 나눠요',src:[[150,134,250,134,42,190]],rock:[[200,300,200,300,26]],tub:[[95,475,48,0],[305,475,48,0]],fl:[[142,322],[258,322]],sol:[[0,[200,262,150,300,95,450]],[0,[200,262,250,300,305,450]],[0,[200,130,200,262]]]},
{n:'수문을 열어요',src:[[60,130,150,130,36,150]],cave:[[80,250,190,250,24]],rock:[[70,284,142,284,9],[195,284,205,284,9],[56,225,56,284,9],[214,225,214,284,9]],gate:[[153,284,184,284]],tub:[[290,475,70,1]],fl:[[100,238],[230,390]],sol:[[0,[110,130,125,238]],[0,[168,300,205,370,290,450]]],gs:[[3.5,0]]},
{n:'계단 폭포',src:[[290,134,350,134,42,150]],rock:[[190,220,400,220,10],[0,320,230,320,10],[170,415,400,415,10]],tub:[[320,490,70,1]],fl:[[165,250],[262,350]],sol:[[0,[310,130,300,190,170,200,155,250,190,292,250,300,262,345,235,385,150,395,140,440,210,462,320,470]]]},
{n:'위아래 물통',src:[[150,134,250,134,42,200]],rock:[[90,300,140,300,10]],tub:[[90,340,40,1],[310,475,40,1]],fl:[[165,235],[262,365]],sol:[[0,[200,130,200,190,160,240,165,295,95,325]],[0,[200,190,245,300,310,452]]]},
{n:'두 연못',src:[[40,124,120,124,30,95],[280,124,360,124,30,95]],rock:[[200,60,200,330,13]],gate:[[0,0,0,0]],tub:[[200,480,120,1]],fl:[[110,300],[290,300]],sol:[[0,[80,130,110,300,200,455]],[0,[320,130,290,300,200,455]]]},
{n:'뜨거운 돌',src:[[155,130,245,130,36,150]],hot:[[170,270,230,270,20]],tub:[[200,480,80,2]],fl:[[110,265],[165,400]],sol:[[0,[180,130,115,220,108,310,160,400,200,455]]]},
{n:'아슬아슬 틈새',src:[[50,130,130,130,36,160]],hot:[[60,250,130,265,16],[215,235,300,250,16],[150,390,225,390,14]],tub:[[310,480,85,2]],fl:[[172,265],[285,365]],sol:[[0,[90,130,165,205,175,290,220,335,290,365,310,455]]]},
{n:'오아시스 둘',src:[[150,134,250,134,42,210]],hot:[[200,250,200,330,18]],rock:[[60,250,110,250,12],[290,250,340,250,12]],tub:[[90,480,56,2],[310,480,56,2]],fl:[[145,300],[255,300]],sol:[[0,[180,130,145,230,142,320,90,455]],[0,[220,130,255,230,258,320,310,455]]]},
{n:'지글지글 계단',src:[[50,134,110,134,42,185]],hot:[[0,240,170,240,12],[240,330,400,330,12],[60,440,170,440,12]],rock:[[212,240,280,240,9]],tub:[[320,490,100,2]],fl:[[191,262],[225,395]],sol:[[0,[75,130,120,185,190,205,192,280,205,330,212,385,250,430,320,468]]]},
{n:'얼음 마개',src:[[155,130,245,130,36,150]],cave:[[200,200,200,440,13]],rock:[[170,200,170,400,8],[230,200,230,400,8]],ice:[[200,300,200,330,18]],tub:[[200,480,85,3]],fl:[[200,250],[200,390]],sol:[[0,[200,130,200,210]]]},
{n:'얼음 동굴',src:[[50,134,130,134,42,170]],cave:[[80,230,150,250,24],[250,330,320,350,24]],ice:[[172,262,230,316,17]],rock:[[60,284,150,300,9]],tub:[[300,485,95,3]],fl:[[110,238],[300,360]],sol:[[0,[90,130,100,225]],[0,[315,365,305,460]]]},
{n:'녹이고 나누고',src:[[150,134,250,134,42,215]],ice:[[120,290,150,290,15],[250,290,280,290,15]],rock:[[170,290,230,290,10],[60,290,100,290,10],[300,290,340,290,10]],tub:[[90,480,56,3],[310,480,56,3]],fl:[[132,240],[268,240]],sol:[[0,[200,130,200,195,135,235,135,270]],[0,[200,195,265,235,265,270]],[0,[135,308,95,455]],[0,[265,308,305,455]]]},
{n:'얼음 수문',src:[[280,134,350,134,42,190]],cave:[[180,240,320,240,24]],rock:[[156,215,156,275,9],[165,274,205,274,9],[258,274,335,274,9],[345,215,345,275,9]],gate:[[216,274,247,274]],ice:[[160,390,235,372,15]],hot:[[260,410,350,425,11]],tub:[[110,485,110,3]],fl:[[270,232],[150,420]],sol:[[0,[320,130,310,225]],[0,[231,290,220,350]],[0,[165,405,110,460]]],gs:[[3.5,0]]},
{n:'용암을 피해서',src:[[155,130,245,130,36,160]],lava:[[200,310,40,16,46]],tub:[[200,485,95,4]],fl:[[92,300],[130,410]],sol:[[0,[180,130,95,230,88,350,140,420,200,460]]]},
{n:'용암 식히기',src:[[150,134,250,134,42,240]],rock:[[105,215,105,330,10],[295,215,295,330,10]],lava:[[200,315,70,14,34]],tub:[[200,485,110,4]],fl:[[200,230],[200,415]],sol:[[0,[200,130,200,300]],[5,[200,290,200,460]]]},
{n:'불과 얼음',src:[[50,134,130,134,42,200]],ice:[[190,290,250,290,16]],rock:[[262,250,400,250,10],[120,320,175,320,10]],lava:[[330,300,36,14,30]],tub:[[210,485,115,4]],fl:[[150,240],[222,390]],sol:[[0,[90,130,150,235,215,265]],[0,[220,310,222,390,210,460]]]},
{n:'물길 왕',src:[[44,130,110,130,36,125],[290,130,356,130,36,125]],hot:[[130,215,130,290,11]],ice:[[75,330,105,330,14]],lava:[[200,250,34,14,28]],rock:[[40,330,58,330,10],[122,330,170,330,10],[240,330,288,330,10],[346,330,372,330,10]],gate:[[301,330,333,330]],cave:[[285,295,345,295,22]],tub:[[100,485,66,4],[300,485,66,4]],fl:[[88,250],[318,400]],sol:[[0,[75,130,85,250,90,312]],[0,[90,348,100,460]],[0,[325,130,318,280]],[0,[317,350,316,400,300,460]]],gs:[[3.5,0]]}
].map((l,i)=>Object.assign(l,{i,w:Math.floor(i/4),gate:(l.gate||[]).filter(g=>g[2])}));
const FREE={n:'자유 파기',i:20,w:0,free:1,src:[[130,134,270,134,42,190]],spring:[200,110],tub:[[70,300,90,0],[330,380,90,2],[190,490,90,4]],fl:[],rock:[[185,250,215,250,16],[90,400,120,400,12],[270,300,290,310,12]],gate:[],sol:[]};
const cap=(x,y,a)=>{const dx=a[2]-a[0],dy=a[3]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l)):0;return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
const surf=(x,l)=>{let y=104+Math.sin(x/38+l.i)*3;return y};
const sm=d=>Math.max(0,Math.min(1,.5-d/8));
/* ---------- 판 만들기 ---------- */
function make(l){const N=NX*NY,M={l,d:new Float32Array(N),r:new Float32Array(N),ice:new Float32Array(N),hot:new Float32Array(N),s:new Float32Array(N),P:[],got:l.tub.map(()=>0),fl:(l.fl||[]).map(f=>({x:f[0],y:f[1],on:0})),gate:l.gate.map(g=>({a:g,open:0,k:1})),t:0,lost:0,ev:[],dirty:null,bad:0,dug:0};
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=i*C,y=j*C,k=j*NX+i;let d=sm(surf(x,l)-y),r=0,ic=0,ho=0;
  for(const a of l.src)d=Math.min(d,1-sm(cap(x,y,a)-a[4]));for(const a of l.src)if(y<a[1]&&x>a[0]-a[4]&&x<a[2]+a[4]&&y<a[1])d=Math.min(d,1-sm(Math.max(a[0]-a[4]-x,x-a[2]-a[4],y-a[1])));
  for(const a of l.cave||[])d=Math.min(d,1-sm(cap(x,y,a)-a[4]));for(const a of l.gate)d=Math.min(d,1-sm(cap(x,y,a)-15));for(const a of l.lava||[])d=Math.min(d,1-sm(cap(x,y,[a[0]-a[2],a[1],a[0]+a[2],a[1]])-a[3]));
  for(const t of l.tub){d=Math.min(d,1-sm(Math.max(Math.abs(x-t[0])-34,t[1]-26-y,y-t[1]-44)));r=Math.max(r,sm(Math.max(Math.abs(Math.abs(x-t[0])-31)-4,Math.abs(y-t[1]-22)-24)),sm(Math.max(Math.abs(x-t[0])-34,Math.abs(y-t[1]-44)-5)))}
  for(const a of l.rock||[])r=Math.max(r,sm(cap(x,y,a)-a[4]));for(const a of l.hot||[])ho=Math.max(ho,sm(cap(x,y,a)-a[4]));for(const a of l.ice||[])ic=Math.max(ic,sm(cap(x,y,a)-a[4]));
  if(i===0||i===NX-1)r=1;M.d[k]=Math.min(d,1-Math.max(r,ho,ic)*.0);M.r[k]=r;M.hot[k]=ho;M.ice[k]=ic}
 solid(M);
 for(const a of l.src){const n=a[5],st=6.6;let c=0;for(let y=a[1]+a[4]-5;c<n&&y>10;y-=st*.88)for(let x=a[0]-a[4]+6+(Math.round(y/st)%2)*st/2;x<a[2]+a[4]-5&&c<n;x+=st)if(at(M.s,x,y)<.42){M.P.push(pt(x,y,0));c++}}
 for(const a of l.lava||[]){let c=0;for(let y=a[1]+a[3]-5;c<a[4]&&y>a[1]-a[3]+3;y-=6.4)for(let x=a[0]-a[2]-a[3]+6;x<a[0]+a[2]+a[3]-5&&c<a[4];x+=6.6)if(at(M.s,x,y)<.42){M.P.push(pt(x,y,1));c++}}
 M.n0=M.P.filter(p=>!p.k).length;for(let i=0;i<120;i++)step(M,1);M.t=0;M.ev=[];M.dirty=null;return M}
const pt=(x,y,k)=>({x,y,px:x,py:y,vx:0,vy:0,k,a:0});
const node=(M,k)=>Math.max(M.d[k],M.r[k],M.ice[k],M.hot[k]);
function solid(M,x0,y0,x1,y1){const i0=Math.max(0,Math.floor((x0||0)/C)),j0=Math.max(0,Math.floor((y0||0)/C)),i1=Math.min(NX-1,Math.ceil((x1==null?W:x1)/C)),j1=Math.min(NY-1,Math.ceil((y1==null?H:y1)/C));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;let s=node(M,k);for(const g of M.gate)if(!g.open)s=Math.max(s,sm(cap(i*C,j*C,g.a)-6));M.s[k]=s}
 const q=M.dirty;M.dirty=q?[Math.min(q[0],i0*C),Math.min(q[1],j0*C),Math.max(q[2],i1*C),Math.max(q[3],j1*C)]:[i0*C,j0*C,i1*C,j1*C]}
function at(a,x,y){x=Math.max(0,Math.min(W-.01,x))/C;y=Math.max(0,Math.min(H-.01,y))/C;const i=x|0,j=y|0,u=x-i,v=y-j,k=j*NX+i;return(a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+NX]*(1-u)+a[k+NX+1]*u)*v}
/* 흙 파기 */
function dig(M,x0,y0,x1,y1){const a=[x0,y0,x1,y1],R=BR+6,X0=Math.min(x0,x1)-R,X1=Math.max(x0,x1)+R,Y0=Math.min(y0,y1)-R,Y1=Math.max(y0,y1)+R;let n=0;for(let j=Math.max(0,Math.floor(Y0/C));j<=Math.min(NY-1,Math.ceil(Y1/C));j++)for(let i=Math.max(0,Math.floor(X0/C));i<=Math.min(NX-1,Math.ceil(X1/C));i++){const k=j*NX+i,v=1-sm(cap(i*C,j*C,a)-BR);if(v<M.d[k]){n+=M.d[k]-v;M.d[k]=v}}if(n>0){solid(M,X0,Y0,X1,Y1);M.dug+=n}return n}
function stone(M,x,y,r){for(let j=Math.max(0,Math.floor((y-r-5)/C));j<=Math.min(NY-1,Math.ceil((y+r+5)/C));j++)for(let i=Math.max(0,Math.floor((x-r-5)/C));i<=Math.min(NX-1,Math.ceil((x+r+5)/C));i++){const k=j*NX+i,v=sm(Math.hypot(i*C-x,j*C-y)-r);if(v>M.d[k])M.d[k]=v}solid(M,x-r-5,y-r-5,x+r+5,y+r+5)}
function tapGate(M,x,y){let b=null,m=30;for(const g of M.gate){const d=cap(x,y,g.a);if(d<m){m=d;b=g}}if(!b)return false;b.open=b.open?0:1;const a=b.a;solid(M,Math.min(a[0],a[2])-12,Math.min(a[1],a[3])-12,Math.max(a[0],a[2])+12,Math.max(a[1],a[3])+12);M.ev.push(['gate',a[0],a[1],b.open]);return true}
/* ---------- 물 ---------- */
const hd=new Int32Array(40*60),CS=HR;let nx=new Int32Array(1024);
function step(M,quiet){const P=M.P,n=P.length,gw=Math.ceil(W/CS)+1,gh=Math.ceil(H/CS)+3;M.t+=1/60;
 for(let sub=0;sub<2;sub++){
  for(const p of P){p.vy+=(p.k?.03:.045);const v=Math.hypot(p.vx,p.vy),m=p.k?1.6:4.2;if(v>m){p.vx*=m/v;p.vy*=m/v}if(p.k){p.vx*=.97;p.vy*=.97}p.px=p.x;p.py=p.y;p.x+=p.vx;p.y+=p.vy}
  hd.fill(-1);if(nx.length<n)nx=new Int32Array(n*2);for(let i=0;i<n;i++){const p=P[i],c=Math.max(0,Math.min(gh-1,((p.y+20)/CS)|0))*gw+Math.max(0,Math.min(gw-1,(p.x/CS)|0));nx[i]=hd[c];hd[c]=i}
  for(let i=0;i<n;i++){const p=P[i],cx=Math.max(0,Math.min(gw-1,(p.x/CS)|0)),cy=Math.max(0,Math.min(gh-1,((p.y+20)/CS)|0));let rho=0,rn=0;const L=nb;L.length=0;
   for(let b=Math.max(0,cy-1);b<=Math.min(gh-1,cy+1);b++)for(let a=Math.max(0,cx-1);a<=Math.min(gw-1,cx+1);a++)for(let k=hd[b*gw+a];k>=0;k=nx[k]){if(k===i)continue;const o=P[k],dx=o.x-p.x,dy=o.y-p.y,d2=dx*dx+dy*dy;if(d2>=HR*HR)continue;const d=Math.sqrt(d2)||.01,q=1-d/HR;rho+=q*q;rn+=q*q*q;L.push(o,dx/d,dy/d,q);if(o.k!==p.k&&d<9){p.hit=o;o.hit=p}}
   const pr=PK*(rho-RH),pn=PN*rn;let sx=0,sy=0;for(let z=0;z<L.length;z+=4){const o=L[z],q=L[z+3];let D=(pr*q+pn*q*q)*.5;if(D>1.5)D=1.5;const ux=L[z+1]*D,uy=L[z+2]*D;o.x+=ux;o.y+=uy;sx-=ux;sy-=uy}p.x+=sx;p.y+=sy}
  for(const p of P){for(let z=0;z<2;z++){const s=at(M.s,p.x,p.y+0);if(s<=.36)break;const e=2,gx=at(M.s,p.x+e,p.y)-at(M.s,p.x-e,p.y),gy=at(M.s,p.x,p.y+e)-at(M.s,p.x,p.y-e),g=Math.hypot(gx,gy);if(g<.004){p.x=p.px;p.y=p.py-.3;break}const m=Math.min(3.4,(s-.36)/(g/(2*e))+.02);p.x-=gx/g*m;p.y-=gy/g*m;p.touch=1}
   if(p.x<5)p.x=5;if(p.x>W-5)p.x=W-5;p.vx=p.x-p.px;p.vy=p.y-p.py;const v=Math.hypot(p.vx,p.vy);if(v>4.2){p.vx*=4.2/v;p.vy*=4.2/v}}}
 if(quiet)return;const sp=M.l.spring;if(sp&&(M.sc=(M.sc||0)+1)%3===0&&P.length<230)P.push(pt(sp[0]+Math.sin(M.t*9)*30,sp[1],0));
 for(let i=P.length-1;i>=0;i--){const p=P[i];let die=0;
  if(p.y>H+8){die=1;if(!p.k)M.lost++}
  if(!die&&!p.k&&p.touch){if(at(M.hot,p.x,p.y+3)>.22||at(M.hot,p.x+4,p.y)>.25||at(M.hot,p.x-4,p.y)>.25){die=1;M.lost++;M.ev.push(['steam',p.x,p.y])}else if(M.l.ice)melt(M,p)}
  if(!die&&p.hit){const o=p.hit;if(P.includes(o)&&!o.dead&&!p.dead){if(!p.k){p.cool=(p.cool||0)+1;M.lost++}o.dead=1;die=1;const L=p.k?p:o;stone(M,L.x,L.y,6.5);M.ev.push(['cool',L.x,L.y]);if(p.k)M.lost++}}
  if(p.dead)die=1;p.hit=null;p.touch=0;
  if(!die)for(let k=0;k<M.l.tub.length;k++){const t=M.l.tub[k];if(Math.abs(p.x-t[0])<28&&p.y>t[1]+6+(1-Math.min(1,M.got[k]/t[2]))*24&&p.y<t[1]+44){if(p.k){M.bad=1;M.ev.push(['burn',p.x,p.y])}else if(M.got[k]<t[2]){M.got[k]++;M.ev.push(['in',p.x,p.y,k])}else M.over=(M.over||0)+1;die=1;break}}
  if(!die&&!p.k)for(const f of M.fl)if(!f.on&&(f.x-p.x)**2+(f.y-p.y)**2<15*15){f.on=1;M.ev.push(['star',f.x,f.y])}
  if(die)P.splice(i,1)}}
const nb=[];
function melt(M,p){for(const q of[[0,6],[6,0],[-6,0]]){const x=p.x+q[0],y=p.y+q[1];if(at(M.ice,x,y)<.2)continue;const i=Math.round(x/C),j=Math.round(y/C);for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){if(a<0||b<0||a>=NX||b>=NY)continue;const k=b*NX+a;if(M.ice[k]>0){M.ice[k]=Math.max(0,M.ice[k]-.02);if(M.d[k]>0&&M.ice[k]<.5)M.d[k]=Math.min(M.d[k],M.ice[k])}}solid(M,x-9,y-9,x+9,y+9);if(M.t-(M.mt||0)>.1){M.mt=M.t;M.ev.push(['melt',x,y])}return}}
const won=M=>M.l.tub.every((t,k)=>M.got[k]>=t[2]),left=M=>M.P.reduce((a,p)=>a+(p.k?0:1),0);
/* 더는 채울 수 없나 */
const dry=M=>{let need=0;M.l.tub.forEach((t,k)=>need+=Math.max(0,t[2]-M.got[k]));return left(M)<need};
const API={tune:(a,b,c)=>{PK=a;PN=b;RH=c},W,H,C,NX,NY,BR,LV,FREE,make,step,dig,tapGate,at,surf,won,left,dry,cap};if(typeof module!=='undefined')module.exports=API;else G.WD=API;
})(typeof window!=='undefined'?window:globalThis);

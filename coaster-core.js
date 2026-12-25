/* 똑똑 롤러코스터: 레일 다듬기 + 물리 계산 + 코스 (화면과 상관없는 부분) */
(function(root){
const U=.4,G=9.8,MU=.018,KD=.00042,DS=.5;           /* U: 그림 1칸 = 0.4m */
const SX=28,EX=372,EY=16,YMIN=8,YMAX=392;
const hyp=Math.hypot;
function resample(p,d){const o=[p[0]];let ax=p[0][0],ay=p[0][1],i=1,left=d;while(i<p.length){const dx=p[i][0]-ax,dy=p[i][1]-ay,l=hyp(dx,dy);if(l<left){left-=l;ax=p[i][0];ay=p[i][1];i++}else{ax+=dx/l*left;ay+=dy/l*left;o.push([ax,ay]);left=d}}return o}
function smooth(p,n,a=1,b=p.length-1){for(let k=0;k<n;k++){let px=p[a-1][0],py=p[a-1][1];for(let i=a;i<b;i++){const cx=p[i][0],cy=p[i][1];p[i]=[(px+2*cx+p[i+1][0])/4,(py+2*cy+p[i+1][1])/4];px=cx;py=cy}}return p}
/* 그린 점(칸) → 매끈한 레일(미터) */
function build(raw,S){
  const pre=[];for(let i=0;i<=12;i++){const q=i/12;pre.push([-82+q*98,S-64+q*61])}pre.push([22,S]);
  const pts=pre.concat(raw.map(q=>[q[0],q[1]]),[[EX+8,EY],[EX+30,EY],[EX+60,EY],[EX+100,EY]]).map(q=>[q[0]*U,Math.max(YMIN*U*.6,q[1]*U)]);
  let p=smooth(resample(pts,1),12);
  for(let it=0;it<40;it++){let bad=0;for(let i=1;i<p.length-1;i++){const a=Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]),b=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0]);let d=Math.abs(b-a);if(d>Math.PI)d=2*Math.PI-d;if(d>.24){bad=1;smooth(p,2,Math.max(1,i-5),Math.min(p.length-1,i+6))}}if(!bad)break}
  p=resample(p,DS);const n=p.length,X=new Float64Array(n),Y=new Float64Array(n),TX=new Float64Array(n),TY=new Float64Array(n),K=new Float64Array(n),AN=new Float64Array(n);
  for(let i=0;i<n;i++){X[i]=p[i][0];Y[i]=p[i][1]}
  let ang=0,prev=null;for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=X[b]-X[a],dy=Y[b]-Y[a],l=hyp(dx,dy)||1;TX[i]=dx/l;TY[i]=dy/l;let t=Math.atan2(dy,dx);if(prev!==null){let d=t-prev;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;ang+=d}else ang=t;prev=t;AN[i]=ang}
  for(let i=1;i<n-1;i++)K[i]=(AN[i+1]-AN[i-1])/(2*DS);
  let lift=0;while(lift<n-1&&X[lift]<(SX-3)*U)lift++;
  let fin=n-1;while(fin>1&&X[fin]>(EX+4)*U)fin--;
  return{n,X,Y,TX,TY,K,AN,len:(n-1)*DS,lift:lift*DS,fin:fin*DS,S:S*U}}
const at=(A,s)=>{const f=Math.max(0,Math.min(A.length-1.001,s/DS)),i=f|0;return A[i]+(A[i+1]-A[i])*(f-i)};
/* 한 걸음 움직이기: 미리 계산과 진짜 타기가 똑같은 식을 써요 */
function start(tr,lv){const near=(o,r)=>{const L=[];if(o)for(let i=(tr.lift/DS)|0;i<=tr.fin/DS;i++)if(hyp(tr.X[i]-o.x*U,tr.Y[i]-o.y*U)<r)L.push(i);return L};
  const bal=(lv.bal||[]).map(b=>{const L=near(b,5.2);let m=1e9,bi=-1;for(const i of L){const d=hyp(tr.X[i]-b.x*U,tr.Y[i]-b.y*U);if(d<m){m=d;bi=i}}return{s:bi<0?-1:bi*DS,got:0}}),
   bst=(lv.bst||[]).map(b=>{const L=near(b,5);return L.length?[L[0]*DS,L[0]*DS+13]:null});
  return{s:0,v:8.5,t:0,bal,bst,got:0,vmax:0,drop:0,air:0,loops:0,base:null,sick:0,top:tr.S,end:'',thrill:0,isAir:0,on:0,g:1}}
function step(o,tr,dt){if(o.end)return;o.t+=dt;const s=o.s,ty=at(tr.TY,s),tx=at(tr.TX,s);
  if(s<tr.lift){o.v=8.5;o.s+=o.v*dt;return}
  let a=-G*ty-MU*G*Math.sign(o.v)-KD*o.v*Math.abs(o.v);o.on=0;for(const b of o.bst)if(b&&s>=b[0]&&s<=b[1]){a+=26;o.on=1}
  o.v+=a*dt;o.s+=o.v*dt;if(o.v>o.vmax)o.vmax=o.v;
  const y=at(tr.Y,o.s),k=at(tr.K,o.s);if(o.top0==null){o.top0=o.low=y}if(y<o.low)o.low=y;else if(y-o.low>2||(o.top0===o.low&&y>o.top0)){if(o.top0-o.low>6)o.drop+=o.top0-o.low;o.top0=o.low=y}
  o.g=(o.v*o.v*k+G*tx)/G;o.isAir=o.g<.18&&tx>0&&o.v>5?1:0;if(o.isAir)o.air+=dt;if(o.g>12||o.g<-5)o.sick+=dt;
  const an=at(tr.AN,o.s);if(o.base==null)o.base=0;if(an-o.base>5.9){o.loops++;o.base+=2*Math.PI}else if(an-o.base<-5.9){o.loops++;o.base-=2*Math.PI}
  for(const b of o.bal)if(!b.got&&b.s>=0&&o.s>=b.s){b.got=1;o.got++}
  o.thrill=score(o);if(o.s>=tr.fin)o.end='ok';else if(o.v<=0.05)o.end='stall'}
function score(o){const d=o.drop+(o.top0!=null&&o.top0-o.low>6?o.top0-o.low:0);return Math.max(0,Math.round(o.vmax*3.6*.3+d*1.25+Math.min(o.air,6)*22+Math.min(o.loops,6)*55-Math.min(60,o.sick*45)))}
function simulate(tr,lv){const o=start(tr,lv),dt=1/120,V=new Float32Array(tr.n);let i=0;while(!o.end&&o.t<150){step(o,tr,dt);const j=Math.min(tr.n-1,(o.s/DS)|0);while(i<=j)V[i++]=o.v}o.V=V;o.reach=i;return o}
/* 막는 것에 부딪히는지 */
function blocked(raw,lv){for(const b of lv.blk||[])for(let i=0;i<raw.length;i++){const a=raw[i],c=raw[Math.min(i+1,raw.length-1)];for(let q=0;q<1;q+=.34)if(hyp(a[0]+(c[0]-a[0])*q-b.x,a[1]+(c[1]-a[1])*q-b.y)<b.r||(b.k==='rock'&&Math.abs(a[0]+(c[0]-a[0])*q-b.x)<b.r&&a[1]<b.y))return b}return null}
/* 본보기 길: 점들을 둥글게 이어요. ['L',가운데x,바닥y,반지름] = 한 바퀴 */
function path(P){const o=[];for(const p of P){if(p[0]==='L'){const[,cx,by,r]=p;for(let a=0;a<=360;a+=24){const t=a*Math.PI/180;o.push([cx-5+a/36+r*Math.sin(t),by+r*1.06*(1-Math.cos(t))])}}else o.push(p)}
  const R=[];for(let i=0;i<o.length-1;i++){const a=o[Math.max(0,i-1)],b=o[i],c=o[i+1],d=o[Math.min(o.length-1,i+2)],n=Math.max(2,Math.ceil(hyp(c[0]-b[0],c[1]-b[1])/5));
    const l1=Math.pow(hyp(b[0]-a[0],b[1]-a[1]),.5)||1e-3,l2=Math.pow(hyp(c[0]-b[0],c[1]-b[1]),.5)||1e-3,l3=Math.pow(hyp(d[0]-c[0],d[1]-c[1]),.5)||1e-3;
    const m=k=>[l2*((b[k]-a[k])/l1-(c[k]-a[k])/(l1+l2)+(c[k]-b[k])/l2),l2*((c[k]-b[k])/l2-(d[k]-b[k])/(l2+l3)+(d[k]-c[k])/l3)];const mx=m(0),my=m(1);
    for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t,h1=2*t3-3*t2+1,h2=t3-2*t2+t,h3=-2*t3+3*t2,h4=t3-t2;R.push([h1*b[0]+h2*mx[0]+h3*c[0]+h4*mx[1],Math.max(YMIN,h1*b[1]+h2*my[0]+h3*c[1]+h4*my[1])])}}
  R.push(o[o.length-1]);return R}
/* t:놀이터, S:출발 높이, p:본보기 길, b:풍선 자리(길의 몇 %), z:로켓 자리, k:막는 것 [x,y,반지름,종류] */
const RAW=[
{n:'첫 출발',t:0,S:170,p:[[28,170],[95,50],[165,105],[240,45],[305,75],[372,16]],b:[.22,.47,.8]},
{n:'오르락내리락',t:0,S:200,p:[[28,200],[80,50],[135,135],[190,45],[245,100],[300,40],[372,16]],b:[.36,.6,.82]},
{n:'한 바퀴 빙글',t:0,S:230,p:[[28,230],[95,45],['L',190,30,42],[285,75],[372,16]],b:[.42,.52,.85]},
{n:'바위산 넘기',t:0,S:240,p:[[28,240],[85,60],[195,185],[290,45],[372,16]],b:[.2,.5,.82],k:[[195,60,72,'rock']]},
{n:'파도타기',t:1,S:220,p:[[28,220],[75,60],[120,150],[165,50],[212,125],[258,42],[305,85],[372,16]],b:[.3,.52,.76]},
{n:'물보라 바퀴',t:1,S:250,p:[[28,250],[80,60],[128,120],['L',220,24,44],[310,80],[372,16]],b:[.32,.56,.68]},
{n:'먹구름 아래로',t:1,S:260,p:[[28,260],[70,100],[116,36],[182,128],[240,32],[304,100],[372,16]],b:[.36,.55,.82],k:[[180,190,62,'storm'],[290,170,48,'storm']]},
{n:'등대 꼭대기',t:1,S:190,p:[[28,190],[90,36],[150,36],[235,215],[310,50],[372,16]],b:[.2,.6,.84],z:[.3],k:[[235,80,62,'rock']]},
{n:'모래 언덕',t:2,S:260,p:[[28,260],[70,70],[122,205],[178,50],[232,150],[285,42],[330,75],[372,16]],b:[.31,.6,.8]},
{n:'쌍둥이 바퀴',t:2,S:290,p:[[28,290],[72,60],['L',138,30,42],['L',252,24,36],[330,60],[372,16]],b:[.32,.58,.7]},
{n:'피라미드 틈새',t:2,S:300,p:[[28,300],[66,120],[118,40],[178,196],[236,40],[290,110],[372,16]],b:[.26,.52,.76],k:[[178,72,66,'rock'],[262,235,52,'storm']]},
{n:'신기루 로켓',t:2,S:200,p:[[28,200],[78,40],[118,36],[190,260],[262,46],[318,120],[372,16]],b:[.4,.55,.86],z:[.24]},
{n:'눈꽃 미끄럼',t:3,S:300,p:[[28,300],[66,170],[100,190],[142,60],[200,165],[252,44],[312,96],[372,16]],b:[.17,.5,.82]},
{n:'얼음 바퀴',t:3,S:310,p:[[28,310],[76,60],[120,150],['L',205,28,50],[288,130],[330,50],[372,16]],b:[.3,.57,.86]},
{n:'눈사태 조심',t:3,S:320,p:[[28,320],[60,150],[112,40],[170,150],[222,60],[276,175],[330,50],[372,16]],b:[.46,.6,.76],k:[[170,60,48,'rock'],[190,270,58,'storm'],[276,72,46,'rock']]},
{n:'하늘 썰매',t:3,S:220,p:[[28,220],[74,40],[112,36],['L',186,60,46],[256,40],[312,160],[372,16]],b:[.28,.5,.86],z:[.23]},
{n:'별빛 급강하',t:4,S:360,p:[[28,360],[64,60],[122,225],[176,50],[230,165],[284,40],[328,90],[372,16]],b:[.33,.58,.8]},
{n:'달님 세 바퀴',t:4,S:370,p:[[28,370],[64,60],['L',116,30,38],['L',206,26,36],['L',294,22,32],[372,16]],b:[.3,.52,.74]},
{n:'은하수 골짜기',t:4,S:350,p:[[28,350],[58,190],[104,50],['L',186,44,40],[262,170],[320,44],[372,16]],b:[.25,.5,.8],k:[[92,262,40,'storm'],[262,72,56,'rock'],[210,250,46,'storm']]},
{n:'꿈의 롤러코스터',t:4,S:330,p:[[28,330],[66,60],[116,190],['L',192,36,42],[250,40],[306,300],[352,60],[372,16]],b:[.26,.52,.8],z:[.68]}
];
const cum=p=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c};
const LV=RAW.map(r=>{const sol=path(r.p),c=cum(sol),L=c[c.length-1],q=f=>{let i=c.findIndex(v=>v>=f*L);const p=sol[Math.max(0,i)];return{x:p[0],y:p[1]}};
  const lv={n:r.n,t:r.t,S:r.S,sol,bal:r.b.map(q),bst:(r.z||[]).map(q),blk:(r.k||[]).map(k=>({x:k[0],y:k[1],r:k[2],k:k[3]}))};for(const b of lv.blk){let m=1e9;for(const p of sol)m=Math.min(m,hyp(p[0]-b.x,p[1]-b.y));b.r=Math.min(b.r,Math.round(m-13))}lv.best=simulate(build(sol,lv.S),lv);{const f=simulate(build([[SX,r.S],[200,(r.S+EY)/2],[EX,EY]],r.S),lv);lv.goal=Math.round(Math.max(lv.best.thrill*.72,f.thrill*1.12)/5)*5};return lv});
root.RC={U,DS,G,SX,EX,EY,YMIN,YMAX,LV,build,simulate,start,step,at,blocked,path,resample,smooth};
if(typeof module!=='undefined')module.exports=root.RC;
})(typeof window!=='undefined'?window:globalThis);

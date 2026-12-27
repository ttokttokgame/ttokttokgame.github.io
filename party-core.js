/* 똑똑 한판 붙자: 시간표, 미니게임 결과, 점수 계산 (화면과 상관없는 부분) */
(function(R){
const INTRO=3800,RES=4600,ROUNDS=5;
function rng(s){s=s>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const f1=v=>(Math.round(v*10)/10).toFixed(1);
/* v는 클수록 잘한 것. fmt는 사람이 읽는 말 */
const G=[
 {k:'red',n:'무궁화 꽃이 피었습니다',how:'꾹 누르면 달려요. 인형이 돌아보면 손을 떼요!',dur:20,max:1201,fmt:v=>v>=1000?f1(20-(v-1000)/10)+'초 도착':Math.floor(v)+'m',col:['#ffd98a','#f7a75c']},
 {k:'tug',n:'줄다리기',how:'우리 편 줄을 당겨요. 마구 두드려요!',dur:10,team:1,max:150,fmt:v=>v+'번',col:['#a5e7ff','#5fb8ee']},
 {k:'bal',n:'풍선 불기',how:'꾹 누르면 커져요. 터지기 전에 손을 떼요!',dur:9,max:120,fmt:v=>v>0?Math.round(v)+'cm':'펑! 터짐',col:['#ffd0e6','#ff94c2']},
 {k:'ref',n:'번개 손가락',how:'초록 불이 켜지는 순간 눌러요. 세 번 해요!',dur:13,max:3000,fmt:v=>v>0?Math.round((3000-v)/3)+'ms 평균':'못 누름',col:['#c9c2ff','#8b7df0']},
 {k:'snow',n:'눈덩이 피하기',how:'손가락을 옆으로 끌어 피해요. 하트는 세 개!',dur:15,max:181,fmt:v=>v>=150?'하트 '+Math.round((v-150)/10)+'개 남음':f1(v/10)+'초 버팀',col:['#d8f1ff','#8fc6f0']},
 {k:'ord',n:'1부터 16까지',how:'1부터 차례대로 빨리 눌러요!',dur:17,max:1171,fmt:v=>v>=1000?f1(17-(v-1000)/10)+'초':v+'개',col:['#c8f5d0','#6fd08c']},
 {k:'five',n:'딱 5초',how:'속으로 세다가 5초가 됐을 때 눌러요!',dur:9,max:10000,fmt:v=>v>0?((10000-v)/1000).toFixed(2)+'초 차이':'못 누름',col:['#ffe9a0','#ffc93d']},
 {k:'coin',n:'동전 줍기',how:'동전만 콕콕! 폭탄을 누르면 2점이 깎여요.',dur:11,max:99,fmt:v=>v+'점',col:['#ffe0b8','#f0a860']}];
const IDX={};G.forEach((g,i)=>IDX[g.k]=i);
function pick(seed){const r=rng(seed),a=G.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,ROUNDS)}
/* 모두가 같은 서버 시각을 보고 움직이는 시간표 */
function phase(m,now){let t=now-m.at;if(t<0)return{ph:'wait',i:0,t,left:-t};for(let i=0;i<m.g.length;i++){const d=G[m.g[i]].dur*1000;if(t<INTRO)return{ph:'intro',i,t,left:INTRO-t};t-=INTRO;if(t<d)return{ph:'play',i,t,left:d-t};t-=d;if(t<RES)return{ph:'res',i,t,left:RES-t};t-=RES}return{ph:'end',i:m.g.length,t,left:0}}
function total(m){return m.g.reduce((s,x)=>s+INTRO+RES+G[x].dur*1000,0)}
function rseed(m,i){return(m.seed*31+i*7919+17)>>>0}
/* 무궁화: 인형이 돌아보는 때 */
function redPlan(seed){const r=rng(seed),o=[];let t=0;while(t<21){const g=1.3+r()*1.9;o.push({a:t,b:t+g,c:t+g+.95+r()*.85});t=o[o.length-1].c}return o}
function redAt(P,t){for(const p of P){if(t<p.a)break;if(t<p.b-.5)return'go';if(t<p.b)return'warn';if(t<p.c)return'stop'}return'go'}
function burst(seed){return 52+rng(seed+5)()*48}
function refPlan(seed){const r=rng(seed+9);return[0,1,2].map(i=>({a:i*4.2,s:i*4.2+1.1+r()*2.1,fake:r()<.55?i*4.2+.55:0}))}
function snowPlan(seed){const r=rng(seed+3),o=[];let t=.6;while(t<14.4){o.push({t,x:.07+r()*.86,r:.045+r()*.035,v:.42+t*.022+r()*.12});if(r()<.25+t*.02)o.push({t:t+.05,x:.07+r()*.86,r:.05,v:.5+t*.02});t+=.52-Math.min(.27,t*.021)}return o}
function ordPlan(seed){const r=rng(seed+4),a=Array.from({length:16},(_,i)=>i+1);for(let i=15;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function coinPlan(seed){const r=rng(seed+6),o=[],busy={};let t=.25;while(t<10.2){let c,n=0;do{c=Math.floor(r()*12)}while((busy[c]||0)>t&&++n<20);const q=r(),k=q<.24?'bomb':q>.88?'big':'coin',life=k==='big'?.85:1.15-Math.min(.3,t*.03);o.push({t,c,k,life});busy[c]=t+life+.15;t+=.34-Math.min(.1,t*.01)}return o}
/* 로봇: 사람과 비슷하게, 가끔 실수도 해요. 모든 기기에서 똑같이 계산돼요 */
function bot(m,i,bi){const g=G[m.g[i]],r=rng(rseed(m,i)+bi*104729+1),q=r(),z=r();let v;
 switch(g.k){case'red':v=q<.62?1000+Math.round((1+z*6)*10):45+z*50;break;case'tug':v=Math.round(40+q*24);break;case'bal':{const b=burst(rseed(m,i));v=q<.27?0:Math.min(b-1,34+z*42);break}
  case'ref':v=3000-Math.round(930+q*620);break;case'snow':v=q<.35?150+Math.floor(1+z*2)*10:50+z*95;break;case'ord':v=q<.75?1000+Math.round((.5+z*5)*10):11+Math.floor(z*5);break;case'five':v=10000-Math.round(70+q*q*900);break;default:v=Math.round(7+q*9)}
 const e=.8+z*.5;return{v,live:t=>{const p=Math.min(1,t/g.dur);return g.k==='tug'?Math.floor(v*Math.pow(p,1)):g.k==='red'||g.k==='ord'?Math.min(100,(v>=1000?100*t/(g.dur-(v-1000)/10):(g.k==='ord'?v/16*100:v)*p)):g.k==='bal'?(v?Math.min(v,v*p*2.2):0):100*Math.pow(p,e)}}}
/* 순위 점수: 1등 5, 2등 3, 3등 2, 4등 1. 마지막 판은 두 배. 편 게임은 이긴 편 4, 진 편 1 */
const PT=[5,3,2,1,0,0];
function clean(g,v){return typeof v==='number'&&isFinite(v)&&v>=0?Math.min(v,g.max):null}
function team(vals){const s=[0,0],n=[0,0];vals.forEach((v,j)=>{s[j%2]+=v||0;n[j%2]++});return[n[0]?s[0]/n[0]:0,n[1]?s[1]/n[1]:0]}
function points(m,i,vals){const g=G[m.g[i]],x=i===m.g.length-1?2:1;
 if(g.team){const[a,b]=team(vals);return vals.map((v,j)=>v==null?0:(Math.abs(a-b)<.01?2:(a>b)===(j%2===0)?4:1)*x)}
 return vals.map(v=>v==null?0:PT[vals.filter(w=>w!=null&&w>v+1e-9).length]*x)}
function places(t){return t.map(v=>1+t.filter(w=>w>v).length)}
R.PartyCore={G,IDX,INTRO,RES,ROUNDS,rng,pick,phase,total,rseed,redPlan,redAt,burst,refPlan,snowPlan,ordPlan,coinPlan,bot,clean,team,points,places};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.PartyCore;

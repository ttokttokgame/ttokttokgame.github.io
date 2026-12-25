/* 똑똑 인형뽑기: 조작, 진행, 화면 글자 */
{
const $=i=>document.getElementById(i),C=window.TC,D=C.D,LV=C.LV,TH=C.TH,W=400,H=560,TAU=Math.PI*2,cv=$('board'),ctx=cv.getContext('2d');ctx.scale(2,2);
const D3=window.TC3?window.TC3($('gl')):null;
/* ---------- 소리 ---------- */
let ac=null,mute=false,mot=null;const au=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}};
document.addEventListener('pointerdown',au,true);document.addEventListener('keydown',au,true);
function snd(f,d,type='triangle',v=.05,slide=0,delay=0){if(!ac||mute)return;try{const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const tune=(a,st=.11,v=.07)=>a.forEach((f,i)=>snd(f,.24,'triangle',v,0,i*st));
function motor(v){if(!ac)return;try{if(!mot){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=70;f.type='lowpass';f.frequency.value=320;g.gain.value=0;o.connect(f).connect(g).connect(ac.destination);o.start();mot={o,g}}mot.g.gain.setTargetAtTime(mute?0:v*.022,ac.currentTime,.05);mot.o.frequency.setTargetAtTime(62+v*46,ac.currentTime,.05)}catch(e){}}
/* 오락실 느낌의 잔잔한 배경 음악 */
const BM=[72,76,79,76,74,77,81,77,71,74,79,74,72,76,79,84],BB=[48,53,55,48];let bI=0,bT=0;function bgm(){if(!ac||mute||paused||document.hidden||state!=='play'){bT=0;return}const t=ac.currentTime;if(!bT||bT<t-.5)bT=t+.05;while(bT<t+.25){const f=n=>440*Math.pow(2,(n-69)/12),k=bI%16;if(k%2===0||bI%32>15)snd(f(BM[k]),.16,'triangle',.013,0,bT-t);if(k%4===0)snd(f(BB[k/4]),.3,'sine',.03,0,bT-t);bT+=.21;bI++}}
/* ---------- 저장 ---------- */
const KEY='ttok-claw';let sv={st:{},d:{},see:0};try{sv=Object.assign(sv,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sv))}catch(e){}};
const stars=()=>Object.values(sv.st).reduce((a,x)=>a+x,0),kinds=()=>Object.keys(sv.d).length,total=()=>Object.values(sv.d).reduce((a,x)=>a+x,0),open=i=>i===0||sv.st[i-1]>0||sv.st[i]>0;
/* ---------- 상태 ---------- */
let state='title',cur=0,free=-1,M=null,tries=0,paused=false,view=0,tA=0,acc=0,toastS='',toastT=0,joy=null,key={},hero=null,heroT=0,res=null,q=[],endT=0,man=false,photo=null,why='',jx=0,jz=0,lastG=0,fact=0,demo={t:0,p:0,x:0,z:0},pc=null;
const lv=()=>free>=0?{n:'자유 뽑기',th:free,i:40+free,g:{n:99},t:99,c:[3,3,3,2,2,2]}:LV[cur];
const say=h=>{$('msg').innerHTML=h},toast=(s,t)=>{toastS=s;toastT=t||2.2};
const goal=l=>{const g=l.g;return g.w?`무게 모두 ${g.w}g 모으기`:g.k!=null?`${D[g.k].k} ${g.n}개 뽑기`:`아무 인형 ${g.n}개 뽑기`};
const eul=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c%28?'을':'를'},i_=w=>(w.charCodeAt(w.length-1)-0xAC00)%28?'이':'가';
function load(i,fr){free=fr==null?-1:fr;if(free<0)cur=i;['ov2','mapOv','roomOv'].forEach(x=>$(x).classList.remove('on'));if(!D3)return;M=C.make(lv(),1+Math.floor(Math.random()*9999));D3.hero(null);hero=null;q=[];tries=lv().t;state='play';view=0;endT=0;acc=0;joy=null;res=null;toastT=0;why='';paused=false;$('pauseBtn').textContent='⏸ 잠깐 멈춤';motor(0);
 const l=lv(),e=TH[l.th].e;say(free>=0?`<strong>${e} 자유 뽑기</strong><br>기회가 끝나지 않아요. 마음껏 뽑아서 진열장을 채워요!`:`<strong>${e} ${cur+1}. ${l.n}</strong><br>${goal(l)}! 기회는 ${l.t}번이에요. ${cur===0?'화면을 누른 채 끌면 집게가 움직여요. 인형 위에서 <b>내리기</b>!':l.th===3&&cur===12?'바닥 접시가 돌아요. 인형이 오는 때를 맞춰 봐요.':l.th===4&&cur===16?'중력이 약해서 천천히 떨어지고 크게 흔들려요.':l.g.k!=null?'어디 있는지 옆과 위에서도 찾아봐요.':'한가운데를 집을수록 꽉 잡혀요.'}`);toast(free>=0?'마음껏 뽑아요!':goal(l),2.8);tune([523,659,784],.08);grid();stat()}
/* ---------- 그리기 도구 ---------- */
const rr=(x,y,w,h,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill()};
const T=(s,x,y,z,c='#fff',al='center',st,sw=5,mw)=>{ctx.font=`${z}px Jua,"Noto Sans KR",sans-serif`;ctx.textAlign=al;ctx.textBaseline='alphabetic';if(st){ctx.lineWidth=sw;ctx.lineJoin='round';ctx.strokeStyle=st;ctx.strokeText(s,x,y,mw)}ctx.fillStyle=c;ctx.fillText(s,x,y,mw)};
const circ=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
const B={snd:{x:264,y:8,w:36,h:36},map:{x:306,y:8,w:36,h:36},cam:{x:178,y:452,w:66,h:38},shk:{x:178,y:498,w:66,h:38},go:{x:326,y:488,r:52},joy:{x:82,y:488,r:52},s:{x:75,y:378,w:250,h:58},m:{x:75,y:446,w:120,h:44},r:{x:205,y:446,w:120,h:44},f:{x:75,y:498,w:250,h:40}},inR=(p,b)=>b.r?Math.hypot(p.x-b.x,p.y-b.y)<b.r+8:p.x>=b.x-3&&p.x<=b.x+b.w+3&&p.y>=b.y-3&&p.y<=b.y+b.h+3;
const ix=()=>M&&M.ph==='carry'||M&&M.ph==='let'?299:9;
const btn=(b,t,z,c='#ffffff',tc='#4a2178',sh='#c9b6de')=>{rr(b.x,b.y+4,b.w,b.h,13,sh);rr(b.x,b.y,b.w,b.h,13,c);T(t,b.x+b.w/2,b.y+b.h/2+z*.36,z,tc)};
function hud(){const l=lv(),p=C.prog(l,M.won);ctx.clearRect(0,0,W,H);
 rr(8,8,164,28,10,'rgba(36,16,66,.82)');T(free>=0?`${TH[free].e} 자유 뽑기`:`${TH[l.th].e} ${cur+1}. ${l.n}`,18,28,16,'#fff','left',0,0,146);
 if(free<0){const ok=p[0]>=p[1];rr(8,40,164,30,10,'rgba(36,16,66,.82)');if(l.g.k!=null)ctx.drawImage(D3.thumb(l.g.k),11,42,26,26);else T(l.g.w?'⚖️':'🧸',24,61,17);T(`${p[0]} / ${p[1]}${p[2]}`,44,61,17,ok?'#7dffa0':'#ffe14d','left');T(l.g.k!=null?D[l.g.k].k:'',164,60,13,'#ffd9ec','right',0,0,64);
  rr(178,8,80,36,10,'rgba(36,16,66,.82)');T('기회',194,31,13,'#ffd9ec');T(tries,234,34,25,tries<2?'#ff8fa5':'#fff')}
 else{rr(8,40,164,30,10,'rgba(36,16,66,.82)');T(`🧸 이번에 ${M.won.length}개`,18,61,16,'#ffe14d','left')}
 for(const[b,t]of[[B.snd,mute?'🔇':'🔊'],[B.map,'🗺️']]){rr(b.x,b.y,b.w,b.h,10,'rgba(36,16,66,.82)');T(t,b.x+18,b.y+25,18)}
 ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.strokeRect(ix(),78,92,92);rr(ix(),170,92,17,4,'rgba(36,16,66,.86)');T(view===1?'앞에서 보면':'옆에서 보면',ix()+46,183,12);
 /* 잡는 힘 */
 if(M.held&&(M.ph==='up'||M.ph==='carry')){const g=Math.max(0,(M.grip-.1)/.9),c=g>.5?'#4dff88':g>.22?'#ffe14d':'#ff5d73';rr(110,398,180,40,12,'rgba(36,16,66,.86)');T(g>.6?'꽉 잡았어요!':g>.3?'잡고 있어요':'아슬아슬!',200,415,14,c);rr(120,421,160,10,5,'#ffffff33');if(g>.02)rr(120,421,Math.max(10,160*g),10,5,c);if(M.slow>0)T('눌려 있어요',330,424,13,'#ffd9ec','center','rgba(36,16,66,.9)',4)}
 /* 조종간 */
 const J=B.joy;circ(J.x,J.y,J.r,'rgba(20,8,42,.62)');ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(J.x,J.y,J.r-1,0,TAU);ctx.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2;ctx.save();ctx.translate(J.x+Math.cos(a)*41,J.y+Math.sin(a)*41);ctx.rotate(a);ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-4,-6);ctx.lineTo(-4,6);ctx.fill();ctx.restore()}
 const jj=joyV();ctx.strokeStyle='#d8dcec';ctx.lineWidth=11;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(J.x,J.y);ctx.lineTo(J.x+jj[0]*24,J.y+jj[1]*24);ctx.stroke();circ(J.x+jj[0]*28,J.y+jj[1]*28,23,'#b01f3d');circ(J.x+jj[0]*28,J.y+jj[1]*28-3,22,'#ff4d6d');circ(J.x+jj[0]*28-7,J.y+jj[1]*28-11,6,'#ffffff99');
 const G=B.go,on=M.ph==='move'&&tries>0||M.ph==='carry',car=M.ph==='carry';circ(G.x,G.y+6,G.r-3,on?(car?'#a87a00':'#8f1530'):'#4b4560');circ(G.x,G.y,G.r-3,on?(car?'#ffc928':'#ff3f5f'):'#8d88a3');ctx.globalAlpha=.35;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(G.x,G.y-23,30,14,0,0,TAU);ctx.fill();ctx.globalAlpha=1;if(on){ctx.strokeStyle=`rgba(255,255,255,${.35+.3*Math.sin(tA*6)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(G.x,G.y,G.r,0,TAU);ctx.stroke()}T(car?'놓기':'내리기',G.x,G.y+10,car?29:25,car?'#4a2178':'#fff');
 rr(B.cam.x-.1,B.cam.y,66,38,12,'rgba(36,16,66,.86)');T('🎥 '+['앞','옆','위'][view],211,477,16);rr(B.shk.x,B.shk.y,66,38,12,M.shook?'rgba(60,56,76,.7)':'rgba(36,16,66,.86)');T('👊 툭!',211,523,15,M.shook?'#a9a4bd':'#fff');
 if(state==='play'&&!hero){if(M.ph==='carry'&&!C.inCh(C.hub(M)[0],C.hub(M)[2]))T('노란 구멍 위로 옮겨요!',200,390,18,'#ffe14d','center','rgba(36,16,66,.9)');else if(M.ph==='carry')T('지금이에요! 놓기!',200,390,20,'#7dffa0','center','rgba(36,16,66,.9)')}
 if(toastT>0&&!hero){ctx.globalAlpha=Math.min(1,toastT*2);ctx.font='20px Jua,sans-serif';const w=Math.min(360,ctx.measureText(toastS).width+36);rr(200-w/2,208,w,40,14,'rgba(36,16,66,.92)');T(toastS,200,235,20,'#fff','center',0,0,340);ctx.globalAlpha=1}
 if(hero!=null){const d=D[hero],n=sv.d[hero]||1,a=Math.min(1,heroT*3);ctx.globalAlpha=a;T(d.rare?'✨ 황금 인형! ✨':n===1?'새 인형이다!':'또 뽑았다!',200,104,30,'#ffe14d','center','#4a2178',8);rr(40,384,320,88,18,'#ffffff');T(`${d.k}  ${d.w}g`,200,414,25,'#d92f6c');ctx.font='15px "Noto Sans KR",sans-serif';ctx.fillStyle='#333';const f=wrap(d.f,292);f.forEach((s,i)=>{ctx.fillText(s,200,(f.length>1?435:444)+i*20)});ctx.globalAlpha=1}
 if(paused){ctx.fillStyle='rgba(20,8,42,.5)';ctx.fillRect(0,0,W,H);T('잠깐 멈춤',200,280,40,'#fff','center','#4a2178',8)}}
function wrap(s,w){const o=[];let l='';for(const k of s.split(' ')){const n=l?l+' '+k:k;if(ctx.measureText(n).width>w&&l){o.push(l);l=k}else l=n}o.push(l);return o}
/* ---------- 진행 ---------- */
function joyV(){let x=0,y=0;if(joy){x=(joy.x-joy.ox)/34;y=(joy.y-joy.oy)/34}if(key.l)x-=1;if(key.r)x+=1;if(key.u)y-=1;if(key.d)y+=1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}return l<.12?[0,0]:[x,y]}
function press(){if(state!=='play'||paused||hero!=null)return;if(M.ph==='move'){if(tries<=0)return;const r=C.act(M);if(r){if(free<0)tries--;snd(880,.08,'square',.03);snd(300,.7,'sawtooth',.02,-160,.05);toastT=0}}else if(M.ph==='carry'){C.act(M);snd(500,.12,'triangle',.06,-200)}}
function events(){for(const e of M.ev){const d=e[1]!=null?D[e[1]]:null;if(e[0]==='stop')snd(150,.1,'square',.03);
 if(e[0]==='grab'){lastG=e[2];const k=d.k;if(e[2]>.62){tune([660,880],.07);toast(`${k}${eul(k)} 꽉 잡았다!`)}else if(e[2]>.3){snd(560,.12);toast(`${k}${eul(k)} 잡았어요!`)}else{snd(330,.15,'triangle',.05,-60);toast('끝만 잡혔어요…')}}
 if(e[0]==='miss'){snd(220,.25,'triangle',.05,-80);toast(e[1]||'빈집게! 고리를 인형 위에 맞춰요');why='집게가 빈 곳에 내려갔어요. <b>옆에서 본 작은 화면</b>으로 앞뒤 거리도 맞춰 봐요.'}
 if(e[0]==='slip'&&!e[2]){snd(400,.4,'triangle',.06,-250);D3.shake();toast('앗, 미끄러졌어요!');why=lastG<.45?'인형 끝을 잡아서 미끄러졌어요. <b>한가운데</b>를 집으면 꽉 잡혀요.':'옮기는 동안 힘이 다 빠졌어요. <b>흔들리지 않게</b> 곧장 구멍으로 옮겨 봐요.'}
 if(e[0]==='let'&&!e[2]){toast('구멍 밖에 떨어졌어요');why='구멍 바로 위에서 놓아야 해요. 집게가 <b>흔들림을 멈춘 다음</b> 놓아 봐요.'}
 if(e[0]==='win')q.push(e[1])}M.ev.length=0}
function showHero(i){hero=i;heroT=0;sv.d[i]=(sv.d[i]||0)+1;save();D3.hero(i);const g=D[i].rare;tune(g?[523,659,784,1047,1319,1568]:[523,659,784,1047],.1);joy=null;stat()}
function hideHero(){hero=null;D3.hero(null);const l=lv(),p=C.prog(l,M.won);if(free>=0&&M.b.length<7){const n=C.make(l,Math.floor(Math.random()*9999));n.won=M.won;M=n;toast('새 인형이 가득 찼어요!')}else if(free<0&&p[0]<p[1]&&!q.length)toast(l.g.w?`앞으로 ${p[1]-p[0]}g!`:l.g.k!=null?`${D[l.g.k].k} ${p[1]-p[0]}개 남았어요`:`${p[1]-p[0]}개 더!`)}
function finish(ok){state='result';motor(0);const l=lv(),s=ok?Math.min(3,1+tries):0,nw=s>(sv.st[cur]||0);if(nw){sv.st[cur]=s}if(ok)sv.st[cur]=Math.max(1,sv.st[cur]||0);save();res={ok,s};if(ok)tune([523,659,784,1047,784,1047,1319],.12);else tune([440,392,349,294],.16);
 $('rT').textContent=ok?(s===3?'완벽해요!':s===2?'잘했어요!':'성공!'):'아깝다!';$('rStar').innerHTML=[1,2,3].map(i=>`<span class="${i<=s?'on':''}"><i style="${i<=s?'':'filter:grayscale(1);opacity:.35'}">⭐</i>${['목표','기회 1번 남기기','기회 2번 남기기'][i-1]}</span>`).join('');
 $('rPhoto').innerHTML='';photo=card();$('rPhoto').appendChild(photo);$('rPhoto').style.display=M.won.length?'':'none';
 const p=C.prog(l,M.won);$('rS').innerHTML=ok?`${goal(l)} 해냈어요! 남은 기회 <b>${tries}번</b>`:`${p[1]-p[0]}${p[2]} 모자랐어요. ${why||'맨 위에 있는 인형부터 노려 봐요.'}`;
 $('rNext').textContent=ok?(cur<LV.length-1?'다음 판 ▶':'처음 판으로 ▶'):'다시 도전 ▶';$('rNext').dataset.go=ok?'n':'a';$('rAgain').style.display=ok?'':'none';$('share').style.display=M.won.length?'':'none';
 const TP=['무게중심에서 먼 곳을 들면 물건이 기우뚱 돌아가요.','줄이 길수록 그네는 천천히 흔들려요. 집게도 똑같아요.','미끄러지지 않게 붙잡아 주는 힘을 마찰력이라고 해요.','같은 크기라도 속이 꽉 찬 것이 더 무거워요.','중력이 약한 곳에서는 물건이 천천히 떨어져요.','자의 무게중심은 두 손가락을 양 끝에서 가운데로 모으면 저절로 찾아져요.'];$('rTip').innerHTML='🔬 '+TP[fact++%TP.length];
 $('ov2').classList.add('on');$('ov2').querySelector('.card').scrollTop=0;adFrame($('endAd'));grid();stat();say(ok?`<strong>🎉 ${l.n}</strong><br>별 ${s}개! 뽑은 인형은 진열장에 모였어요.`:`<strong>${l.n}</strong><br>${why||'다시 하면 할 수 있어요!'}`)}
/* 자랑할 사진: 이번 판에 뽑은 인형 */
function card(){const c=document.createElement('canvas');c.width=540;c.height=330;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,330);g.addColorStop(0,'#ffd9ec');g.addColorStop(1,'#d9c8ff');x.fillStyle=g;x.fillRect(0,0,540,330);x.fillStyle='#b5763a';x.fillRect(0,262,540,20);x.fillStyle='#8a5426';x.fillRect(0,280,540,8);const n=Math.min(6,M.won.length),s=n<4?166:n<5?130:n<6?104:88;M.won.slice(-6).forEach((i,k)=>{const t=D3.thumb(i),w=s-8,X=270-n*s/2+k*s+4,Y=258-w;x.save();x.beginPath();x.rect(X,Y,w,w);x.clip();x.drawImage(t,X,Y,w,w);x.restore();x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(X,Y,w,w)});x.fillStyle='#4a2178';x.font='38px Jua,sans-serif';x.textAlign='center';x.fillText(`오늘 뽑은 인형 ${M.won.length}개!`,270,54);x.font='22px Jua,sans-serif';x.fillStyle='#4a2178';x.fillText('똑똑 인형뽑기 · ttokttokgame.com',270,317);return c}
function play(dt){if(hero!=null){heroT+=dt;motor(0);if(heroT>3.4&&!paused)hideHero()}else{const j=joyV();let x=j[0],z=j[1];if(view===1){x=j[1];z=-j[0]}const mv=M.ph==='move'||M.ph==='carry';motor(mv?Math.hypot(x,z)*.8:M.ph==='down'||M.ph==='up'?1:0);acc=Math.min(.1,acc+dt);while(acc>=1/60){C.step(M,1/60,x,z);acc-=1/60}events();if(q.length)showHero(q.shift());
  else if(free<0&&C.calm(M)){const p=C.prog(lv(),M.won),ok=p[0]>=p[1];if(ok||tries<=0){endT+=dt;if(endT>(ok?.35:1.1))finish(ok)}else endT=0}else endT=0}bgm()}
function draw3(dt,o){D3.size();D3.draw(M,dt,Object.assign({view,help:lv().th<2,inset:[ix(),78,92,92],party:hero!=null},o))}
/* ---------- 첫 화면: 집게가 혼자 노는 모습 ---------- */
function title(dt){demo.t-=dt;if(!M||M.b.length<8)M=C.make({n:'',th:demo.k||0,i:60,g:{n:99},t:99,c:[3,3,3,2,2,2]},Math.floor(Math.random()*999));let x=0,z=0;if(M.ph==='move'){if(demo.t<=0){const b=M.b.filter(b=>b.p[1]>.6&&Math.abs(b.p[0])<3.5&&Math.abs(b.p[2])<2.5).sort((a,b)=>b.p[1]-a.p[1])[Math.floor(Math.random()*3)]||M.b[0];demo.x=b.p[0];demo.z=b.p[2];demo.t=4}const a=demo.x-M.x,c=demo.z-M.z,l=Math.hypot(a,c);if(l<.08||demo.t<1.2){if(Math.hypot(M.vx,M.vz)<.3)C.act(M)}else{x=a/Math.max(1,l);z=c/Math.max(1,l)}}else if(M.ph==='carry'){const a=-3.05-M.x,c=2.05-M.z,l=Math.hypot(a,c);if(l<.12)C.act(M);else{x=a/Math.max(1,l);z=c/Math.max(1,l)}demo.t=0}
 acc=Math.min(.1,acc+dt);while(acc>=1/60){C.step(M,1/60,x,z);acc-=1/60}M.ev.length=0;D3.size();D3.draw(M,dt,{view:0,party:1});ctx.clearRect(0,0,W,H);const g=ctx.createLinearGradient(0,330,0,560);g.addColorStop(0,'rgba(36,16,66,0)');g.addColorStop(.4,'rgba(36,16,66,.72)');ctx.fillStyle=g;ctx.fillRect(0,330,W,230);T('똑똑 인형뽑기',200,96,50,'#fff','center','#d92f6c',12);T('한가운데를 콕! 내 인형으로!',200,128,18,'#fff','center','#4a2178',6);
 rr(B.s.x,B.s.y+6,B.s.w,B.s.h,20,'#a01f38');rr(B.s.x,B.s.y,B.s.w,B.s.h,20,'#ff4d6d');T(sv.st[0]?'이어서 뽑기 ▶':'뽑으러 가기 ▶',200,B.s.y+38,26);btn(B.m,'🗺️ 판 고르기',16);btn(B.r,'🧸 진열장',16);btn(B.f,'🎈 자유 뽑기 (기회 끝없이)',16,'#ffe14d','#4a2178','#c9a100')}
const nextLv=()=>{for(let i=0;i<LV.length;i++)if(!sv.st[i])return i;return 0};
/* ---------- 손가락과 글쇠 ---------- */
const loc=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
const turn=()=>{view=(view+1)%3;snd(500,.06)};
function shake(){if(M.ph!=='move'){toast('집게가 쉬고 있을 때 쳐 봐요');return}if(C.shake(M)){D3.shake();snd(90,.25,'square',.08,-40);toast('쿵! 인형들이 들썩!')}else toast('툭 치기는 한 판에 한 번이에요')}
cv.addEventListener('pointerdown',e=>{if(!D3)return;const p=loc(e);
 if(state==='title'){if(inR(p,B.s))load(nextLv());else if(inR(p,B.m))map(true);else if(inR(p,B.r))room(true);else if(inR(p,B.f))load(0,0);return}
 if(state!=='play')return;if(inR(p,B.snd)){mute=!mute;if(mute)motor(0);return}if(inR(p,B.map)){map(true);return}if(paused)return;if(hero!=null){if(heroT>.7)hideHero();return}
 if(inR(p,B.go)){press();return}if(inR(p,B.cam)){turn();return}if(inR(p,B.shk)){shake();return}if(p.x>ix()-3&&p.x<ix()+95&&p.y>74&&p.y<190){turn();return}
 if(!joy){const s=inR(p,B.joy);joy={id:e.pointerId,ox:s?B.joy.x:p.x,oy:s?B.joy.y:p.y,x:p.x,y:p.y};try{cv.setPointerCapture(e.pointerId)}catch(x){}}});
cv.addEventListener('pointermove',e=>{if(joy&&joy.id===e.pointerId){const p=loc(e);joy.x=p.x;joy.y=p.y;const dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>50&&!(joy.ox===B.joy.x&&joy.oy===B.joy.y)){joy.ox=joy.x-dx/l*50;joy.oy=joy.y-dy/l*50}}});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>cv.addEventListener(t,e=>{if(joy&&joy.id===e.pointerId)joy=null}));
const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d',A:'l',D:'r',W:'u',S:'d','ㅁ':'l','ㅇ':'r','ㅈ':'u','ㄴ':'d'};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|BUTTON|SUMMARY/.test((e.target||{}).tagName||'')&&e.key===' ')return;if(state!=='play')return;const k=KM[e.key];if(k){key[k]=1;if(e.key.startsWith('Arrow'))e.preventDefault()}if(e.key===' '){e.preventDefault();if(!e.repeat){if(hero!=null){if(heroT>.7)hideHero()}else press()}}if(e.key==='c'||e.key==='C'||e.key==='ㅊ')turn();if(e.key==='p'||e.key==='Escape')$('pauseBtn').click()});
document.addEventListener('keyup',e=>{const k=KM[e.key];if(k)key[k]=0});window.addEventListener('blur',()=>{key={};joy=null});
/* ---------- 판 고르기와 진열장 ---------- */
function cells(){return TH.map((t,k)=>`<p class="th">${t.e} ${t.n}</p><div class="lg">${LV.map((l,i)=>l.th!==k?'':`<button type="button" data-i="${i}" class="${i===cur&&free<0?'cur':''} ${open(i)?'':'lock'}" ${open(i)?'':'disabled'} aria-label="${i+1}번 ${l.n}">${open(i)?i+1:'🔒'}<small>${sv.st[i]?'★'.repeat(sv.st[i]):'·'}</small></button>`).join('')}</div>`).join('')}
function grid(){$('lvGrid').innerHTML=cells();$('mapIn').innerHTML=cells();$('freeIn').innerHTML=TH.map((t,k)=>`<button type="button" data-f="${k}" aria-label="${t.n} 자유 뽑기">${t.e}</button>`).join('')}
function stat(){$('best').textContent=stars();$('kinds').textContent=kinds();$('total').textContent=total()}
const pick=e=>{const b=e.target.closest('button');if(!b)return;au();if(b.dataset.i)load(+b.dataset.i);else if(b.dataset.f)load(0,+b.dataset.f)};['lvGrid','mapIn','freeIn'].forEach(i=>$(i).onclick=pick);
function map(on){grid();$('mapOv').classList.toggle('on',on);joy=null}
function room(on){$('roomOv').classList.toggle('on',on);joy=null;if(!on||!D3)return;$('roomN').textContent=`${kinds()}/30`;$('roomTxt').innerHTML=kinds()?'인형을 누르면 이야기를 볼 수 있어요.':'아직 비어 있어요. 첫 인형을 뽑아 채워 봐요!';const r=$('roomIn');r.innerHTML='';TH.forEach((t,k)=>{const h=document.createElement('p');h.className='th';h.textContent=`${t.e} ${t.n}`;const s=document.createElement('div');s.className='shelf';for(let i=k*6;i<k*6+6;i++){const n=sv.d[i]||0,b=document.createElement('button'),c=document.createElement('canvas');b.type='button';b.dataset.d=i;b.setAttribute('aria-label',n?`${D[i].k} ${n}개`:'아직 못 뽑은 인형');c.width=c.height=132;c.getContext('2d').drawImage(D3.thumb(i,!n),0,0,132,132);b.appendChild(c);if(n>1){const m=document.createElement('i');m.textContent=n;b.appendChild(m)}s.appendChild(b)}r.append(h,s)})}
$('roomIn').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.d,d=D[i],n=sv.d[i];snd(600,.07);$('roomTxt').innerHTML=n?`<b>${d.k}</b> ${d.w}g · ${n}개<br>${d.f}`:`<b>???</b><br>${TH[d.t].n} 기계에 숨어 있어요.${d.rare?' 크고 무거운 황금 인형!':''}`;$('roomOv').querySelector('.card').scrollTop=0};
$('mapX').onclick=()=>map(false);$('roomX').onclick=()=>room(false);$('roomBtn').onclick=()=>room(true);$('rRoom').onclick=()=>room(true);
$('pauseBtn').onclick=()=>{if(state!=='play')return;paused=!paused;motor(0);$('pauseBtn').textContent=paused?'▶ 계속하기':'⏸ 잠깐 멈춤'};$('restart').onclick=()=>{if(state!=='title')load(cur,free>=0?free:null)};
$('rAgain').onclick=()=>load(cur);$('rNext').onclick=()=>load($('rNext').dataset.go==='n'?(cur+1)%LV.length:cur);
function adFrame(box){if(!box)return;const w=Math.max(260,Math.min(360,Math.round(box.clientWidth||300))),h=150;box.innerHTML=`<iframe src="cp-banner.html?w=${w}&h=${h}&r=${Date.now()}" width="${w}" height="${h}" frameborder="0" scrolling="no" title="쿠팡 추천 상품" style="display:block;margin:0 auto;width:${w}px;max-width:100%"></iframe>`}
$('share').onclick=async()=>{const url='https://ttokttokgame.com/claw.html',l=[...new Set(M.won)].map(i=>D[i].k).slice(0,3).join(', '),text=`인형뽑기에서 ${l} 뽑았어요! 돈 안 드는 인형뽑기, 너도 해 볼래?`;
 try{if(navigator.share){const d={title:'똑똑 인형뽑기',text,url};if(photo&&photo.toBlob&&navigator.canShare){const b=await new Promise(r=>photo.toBlob(r,'image/jpeg',.9)),f=new File([b],'claw.jpg',{type:'image/jpeg'});if(navigator.canShare({files:[f]})){d.files=[f];d.text=text+'\n'+url}}await navigator.share(d);return}}catch(e){return}
 try{await navigator.clipboard.writeText(text+'\n'+url);$('share').textContent='복사됐어요! 카톡에 붙여넣기'}catch(e){$('share').textContent='주소창의 링크를 복사해서 보내 주세요'}};
/* ---------- 전체 화면 ---------- */
$('fsBtn').onclick=()=>{const bx=$('boardBox'),on=!bx.classList.contains('fs');bx.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';
 try{if(on){const r=bx.requestFullscreen?bx.requestFullscreen():bx.webkitRequestFullscreen&&bx.webkitRequestFullscreen();if(r&&r.then)r.then(()=>{try{screen.orientation.lock('portrait').catch(()=>{})}catch(e){}}).catch(()=>{})}else if(document.fullscreenElement)document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)motor(0)});
const busy=()=>$('mapOv').classList.contains('on')||$('roomOv').classList.contains('on');
function frame(dt){tA+=dt;toastT=Math.max(0,toastT-dt);if(!D3)return;if(state==='title')title(dt);else{const st=paused||busy();if(state==='play'&&!st)play(dt);if(st)motor(0);if(state==='result'&&!man)return;draw3(st?0:dt);hud()}}
let last=performance.now(),slow=0,cnt=0;function loop(t){const raw=t-last,dt=Math.min(.05,raw/1000);last=t;if(D3&&!man&&raw<400&&!document.hidden){slow+=raw;if(++cnt>=70){if(slow/cnt>30)D3.low();slow=cnt=0}}if(!man)try{frame(dt)}catch(e){console.error(e)}requestAnimationFrame(loop)}
grid();stat();if(D3){say('<strong>🧸 똑똑 인형뽑기</strong><br>집게를 옮겨 인형 한가운데를 콕! 구멍까지 옮기면 내 인형이에요.');requestAnimationFrame(loop)}
else{ctx.fillStyle='#4a2178';ctx.fillRect(0,0,W,H);T('똑똑 인형뽑기',200,220,46,'#fff','center','#d92f6c',10);T('이 기기에서는 입체 화면이 열리지 않아요.',200,280,18);T('크롬이나 사파리에서 다시 열어 주세요.',200,308,18);say('<strong>입체 화면이 필요해요</strong><br>인터넷 앱을 새로 고치거나 크롬·사파리에서 열어 주세요. <a href="./">다른 게임 하러 가기</a>')}
window.__tc={get state(){return state},get M(){return M},get tries(){return tries},load,press,frame,turn,shake,D3,sv,room,map,finish,hud,get hero(){return hero},hideHero,set man(v){man=v},set view(v){view=v},set joy(v){joy=v},set demo(v){demo.k=v;M=null},get cur(){return cur}};
}

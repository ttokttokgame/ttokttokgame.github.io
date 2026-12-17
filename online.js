/* 똑똑게임 온라인 기능: 실시간 접속자 수 + 순위표 (Firebase)
   - 가입 없이 익명 로그인
   - 순위표 이름은 자동 별명만 사용 (직접 입력 없음) */
(function(){
const CONFIG={
  apiKey:"AIzaSyABMdgnx31NUMxVvSZx_JbkyDUY7Dg86VM",
  authDomain:"ttokttokgame.firebaseapp.com",
  databaseURL:"https://ttokttokgame-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:"ttokttokgame",
  storageBucket:"ttokttokgame.firebasestorage.app",
  messagingSenderId:"839705052292",
  appId:"1:839705052292:web:e9abf669b9635b1b72aed1"
};
const V='10.12.2',B='https://www.gstatic.com/firebasejs/'+V+'/';
const ADJ=['용감한','빠른','똑똑한','신나는','반짝이는','씩씩한','행복한','멋진','튼튼한','상냥한','재빠른','즐거운','든든한','귀여운','부지런한','차분한','힘센','날쌘','밝은','따뜻한'];
const NOUN=['사과','호랑이','고래','토끼','다람쥐','펭귄','여우','부엉이','판다','수달','돌고래','참새','거북이','코알라','사자','곰','기린','오리','고양이','강아지'];
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
function newNick(){return rnd(ADJ)+' '+rnd(NOUN)+' '+(1+Math.floor(Math.random()*99));}
function getNick(){let n=null;try{n=localStorage.getItem('ttkNick');}catch(e){}if(!n){n=newNick();try{localStorage.setItem('ttkNick',n);}catch(e){}}return n;}
const api={nick:getNick(),ready:false,uid:null};
api.reroll=function(){api.nick=newNick();try{localStorage.setItem('ttkNick',api.nick);}catch(e){}return api.nick;};
window.TTK=api;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page=document.currentScript&&document.currentScript.dataset.page||'home';
/* 최근에 한 게임: 이 기기에만 저장 (최대 4개, 최근 순) */
if(['home','about','privacy'].indexOf(page)<0){
  try{let r=JSON.parse(localStorage.getItem('ttkRecent')||'[]');if(!Array.isArray(r))r=[];
    r=[page].concat(r.filter(x=>x!==page)).slice(0,4);localStorage.setItem('ttkRecent',JSON.stringify(r));}catch(e){}
}


/* ---------- 지금 접속한 사람 창: 모든 페이지 한쪽에 늘 떠 있어요 (별명과 하고 있는 게임만, 채팅 없음) ---------- */
const TITLES={"marble": "구슬 블록", "physics-drive": "물리 드라이빙 3D", "word": "다국어 단어 벽돌깨기", "starswarm-history": "스타 스웜 한국사", "human-vs-robot": "인간 vs 로봇 전쟁", "sling": "행성 새총 대작전", "element": "별빛 원소 합치기", "arrow": "화살표 탈출 좌표 퍼즐", "farm": "햇살 과학 농장", "territory": "넓이 대작전 땅따먹기", "cell": "세포 진화 대작전", "runner": "맞춤법 달리기", "rhythm": "구구단 리듬 톡톡", "rhythm3d": "구구단 리듬 톡톡 3D", "tower": "셈셈 타워 디펜스", "immune": "백혈구 서바이벌", "stack": "하늘까지 탑 쌓기", "bubble": "10 만들기 버블팡", "wordsnake": "영어 단어 꼬리잡기", "flag": "세계 국기 비행", "otter": "거품 수달 대모험", "sky": "번개 비행대", "mole": "충치균 뿅망치", "bee": "꿀벌 미로 대작전", "pool": "물리 포켓볼", "carom": "물리 사구 당구", "golf": "물리 미니골프 3D", "bowling": "물리 볼링 3D", "fishing": "바다 낚시 도감", "lander": "우주 착륙선", "volcano": "화산 탐험 레이싱", "dino": "공룡 발굴 도감", "archery": "물리 양궁", "penalty": "물리 승부차기", "mines": "논리 지뢰찾기", "pingpong": "물리 탁구", "darts": "다트 501", "curling": "물리 컬링", "basketball": "물리 농구 슛", "skijump": "물리 스키 점프", "army": "수학 군대 방어전", "baseball": "물리 야구 홈런 더비", "domino": "도미노 연쇄 반응", "tennis": "물리 테니스", "shorttrack": "물리 쇼트트랙", "volleyball": "물리 배구", "swim": "물리 수영", "planetpang": "행성 팡", "kart": "물리 카트 레이싱", "jetpack": "톡톡 우주 날기", "crossing": "고슴이 길 건너기", "dash": "다람이 점프 대시", "frog": "개굴이 점프 모험", "soccer": "물리 미니 축구", "weather": "구름 마법사 날씨 게임", "quake": "지진 버티기 건축가", "airhockey": "물리 에어하키", "dodgeball": "물리 피구", "basewar": "물리 기지 전쟁", "slice": "물리 과일 썰기"};
const PW={open:null,data:{}};
function pwInit(){if(page==='home'||document.getElementById('ttkPeople'))return;
  const st=document.createElement('style');st.textContent=`
#ttkPeople{position:fixed;right:0;top:34%;z-index:40;font-family:"Noto Sans KR",system-ui,sans-serif}
#ttkPeople .tab{display:flex;flex-direction:column;align-items:center;gap:2px;background:#16203a;color:#fff;border:0;border-radius:12px 0 0 12px;padding:8px 6px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);font:700 13px "Noto Sans KR",sans-serif}
#ttkPeople .tab b{font:400 17px Jua,sans-serif;color:#7fe0a0}
#ttkPeople .pan{position:absolute;right:0;top:0;width:min(250px,78vw);max-height:60vh;overflow:auto;background:#fff;color:#16203a;border-radius:14px 0 0 14px;box-shadow:0 10px 30px rgba(0,0,0,.3);padding:10px 10px 8px}
#ttkPeople .pan h4{margin:0 0 6px;font:400 17px Jua,sans-serif;display:flex;align-items:center;gap:6px}
#ttkPeople .pan h4 button{margin-left:auto;border:0;background:#eef2fa;border-radius:8px;cursor:pointer;font-size:13px;padding:2px 8px}
#ttkPeople ul{list-style:none;margin:0;padding:0}
#ttkPeople li{display:flex;flex-direction:column;padding:5px 6px;border-radius:8px;font-size:13px;line-height:1.35}
#ttkPeople li+li{border-top:1px solid #eef2fa}
#ttkPeople li.me{background:#eaf3ff}
#ttkPeople li a{color:#2f7fe0;text-decoration:none;font-size:12px}
#ttkPeople .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#2fbf71;margin-right:5px;vertical-align:middle}
#ttkPeople small{display:block;color:#7a8499;font-size:11px;margin-top:6px}
body.fsOn #ttkPeople,body.fs #ttkPeople{display:none}
@media (min-width:1180px){#ttkPeople{top:90px}}`;document.head.appendChild(st);
  const box=document.createElement('div');box.id='ttkPeople';document.body.appendChild(box);
  let o=null;try{o=localStorage.getItem('ttkPeopleOpen');}catch(e){}
  PW.open=o===null?window.innerWidth>=1180:o==='1';pwDraw();}
function heroNow(){const el=document.querySelector('[data-people-now]');if(!el)return;
  const list=Object.entries(PW.data||{}).map(([u,v])=>({u,n:(v&&v.n)||'손님',g:(v&&v.g)||'home'}));list.sort((a,b)=>(b.u===api.uid)-(a.u===api.uid));
  el.innerHTML=list.length?list.slice(0,60).map(p=>{const t=p.g==='home'?'첫 화면':(TITLES[p.g]||'둘러보는 중');return`<span class="pc${p.u===api.uid?' me':''}">${esc(p.n)}${p.u===api.uid?' (나)':''} <i>${esc(t)}</i></span>`}).join(''):'<span class="pc">나 혼자 있어요</span>'}
function todayDraw(all){const el=document.querySelector('[data-people-today]');if(!el)return;
  const d0=new Date(Date.now()+9*36e5);d0.setUTCHours(0,0,0,0);const start=d0.getTime()-9*36e5;
  const rows=Object.entries(all).map(([u,v])=>({u,n:(v&&v.n)||'손님',t:(v&&(v.off||v.t))||0,on:v&&!v.off})).filter(r=>r.t>=start&&r.n!=='손님');rows.sort((a,b)=>(b.on-a.on)||(b.t-a.t));
  el.innerHTML=rows.length?rows.slice(0,80).map(r=>{const d=new Date(r.t+9*36e5);const hm=r.on?'접속 중':String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');return`<span class="pc${r.u===api.uid?' me':''}">${esc(r.n)}${r.u===api.uid?' (나)':''} <i>${hm}</i></span>`}).join(''):'<span class="pc">아직 없어요</span>'}
function pwDraw(){heroNow();if(page==='home')return;const box=document.getElementById('ttkPeople');if(!box)return;const now=Date.now();
  const list=Object.entries(PW.data||{}).map(([u,v])=>({u,n:(v&&v.n)||'손님',g:(v&&v.g)||'home'}));
  list.sort((a,b)=>(b.u===api.uid)-(a.u===api.uid));
  const n=Math.max(list.length,1);
  if(!PW.open){box.innerHTML=`<button class="tab" title="지금 접속한 사람"><span>👥</span><b>${n}</b><span>접속</span></button>`;box.firstChild.onclick=()=>{PW.open=true;try{localStorage.setItem('ttkPeopleOpen','1')}catch(e){}pwDraw()};return}
  const row=p=>{const t=p.g==='home'?'첫 화면':p.g==='about'||p.g==='privacy'?'둘러보는 중':(TITLES[p.g]||p.g);const link=TITLES[p.g]&&p.g!==page?`<a href="${p.g==='word'?'word':p.g}.html">▶ ${esc(t)} 하러 가기</a>`:'';
    return`<li class="${p.u===api.uid?'me':''}"><span><span class="dot"></span><b>${esc(p.n)}</b>${p.u===api.uid?' (나)':''}</span><span style="color:#56627a">${esc(t)}${p.g!=='home'&&TITLES[p.g]?' 하는 중':''}</span>${link}</li>`};
  box.innerHTML=`<div class="pan"><h4>👥 지금 접속 ${n}명<button aria-label="접기">접기</button></h4><ul>${list.slice(0,40).map(row).join('')||'<li>나 혼자 있어요</li>'}</ul><small>별명과 하고 있는 게임만 보여요. 채팅은 없어요.</small></div>`;
  box.querySelector('h4 button').onclick=()=>{PW.open=false;try{localStorage.setItem('ttkPeopleOpen','0')}catch(e){}pwDraw()};}
api._pw=d=>{PW.data=d;pwDraw()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pwInit);else pwInit();

function stayStart(D,db){
  let acc=0,tot=0,counted=false,lastAct=Date.now();
  const kday=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
  ['pointerdown','keydown','touchstart','mousemove','wheel','deviceorientation'].forEach(e=>addEventListener(e,()=>{lastAct=Date.now();},{passive:true}));
  setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-lastAct<120000){acc++;tot++;}},1000);
  const flush=()=>{if(acc<1)return;const add=Math.min(acc,120);acc=0;
    const upd={s:D.increment(add)};
    if(!counted&&tot>=10){counted=true;upd.n=D.increment(1);} /* 10초 넘게 한 판만 1판으로 셈 */
    D.update(D.ref(db,'stay/'+kday()+'/'+page),upd).catch(()=>{});};
  setInterval(flush,30000);
  addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();});
}
function setCount(n){document.querySelectorAll('[data-online-count]').forEach(el=>{el.textContent=n;});document.querySelectorAll('[data-online]').forEach(el=>{el.hidden=false;});}

Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-database.js')]).then(([A,U,D])=>{
  const app=A.initializeApp(CONFIG),auth=U.getAuth(app),db=D.getDatabase(app);
  U.onAuthStateChanged(auth,user=>{
    if(!user)return;
    api.uid=user.uid;api.ready=true;
    /* 접속자 수 */
    const me=D.ref(db,'presence/'+user.uid);
    D.onValue(D.ref(db,'.info/connected'),s=>{
      if(s.val()!==true)return;
      /* 나가도 지우지 않고 '나간 시각'만 남겨요 → 오늘 다녀간 사람 목록에 써요 */const put=()=>D.set(me,{g:page,t:Date.now(),n:api.nick}).catch(()=>D.set(me,{g:page,t:Date.now()}).catch(()=>{}));
      D.onDisconnect(me).update({off:D.serverTimestamp()}).then(put).catch(()=>D.onDisconnect(me).remove().then(put).catch(()=>{}));
    });
    D.onValue(D.ref(db,'presence'),s=>{const all=s.val()||{},on={};for(const k in all){const v=all[k];if(v&&!v.off)on[k]=v;}
      setCount(Math.max(1,Object.keys(on).length));PW.data=on;pwDraw();todayDraw(all);});
    const day=new Date(Date.now()+9*36e5).toISOString().slice(0,10); /* 한국 날짜 */
    /* 오늘 방문자: 어느 페이지든 기기당 하루 1번만 +1 */
    let lv=null;try{lv=localStorage.getItem('ttkVisit');}catch(e){}
    if(lv!==day){
      D.runTransaction(D.ref(db,'visits/'+day),v=>(v||0)+1)
        .then(r=>{if(r.committed){try{localStorage.setItem('ttkVisit',day);}catch(e){}}}).catch(()=>{});
    }
    D.onValue(D.ref(db,'visits/'+day),s=>{
      const n=Number(s.val())||0;if(n<1)return;
      document.querySelectorAll('[data-visit-count]').forEach(el=>{el.textContent=n.toLocaleString();});
      document.querySelectorAll('[data-visit]').forEach(el=>{el.hidden=false;});
    },()=>{});
    /* 인기 순위용: 게임 페이지를 열면 기기당 하루 1번만 +1 */
    if(['home','about','privacy'].indexOf(page)<0){
      const k='ttkPlay-'+page;
      let last=null;try{last=localStorage.getItem(k);}catch(e){}
      if(last!==day){
        D.runTransaction(D.ref(db,'plays/'+page),v=>(v||0)+1)
          .then(r=>{if(r.committed){try{localStorage.setItem(k,day);}catch(e){}}}).catch(()=>{});
      }
    }
    /* 체류 시간: 게임 화면을 보고 있는 동안만 초를 모아 30초마다 올려요 (2분 동안 손대지 않으면 멈춤) */
    if(['home','about','privacy'].indexOf(page)<0)stayStart(D,db);
    document.dispatchEvent(new CustomEvent('ttk-ready'));
  });
  U.signInAnonymously(auth).catch(()=>{});

  /* 점수 올리기: 내 최고 점수보다 높을 때만 저장됨 */
  api.submit=function(board,score){
    if(!api.ready||!(score>0))return Promise.resolve(false);
    const r=D.ref(db,'scores/'+board+'/'+api.uid);
    return D.get(r).then(s=>{
      const old=s.exists()?s.val().s:-1;
      if(score<old)return false;
      return D.set(r,{n:api.nick,s:Math.floor(score),t:Date.now()}).then(()=>true);
    }).catch(()=>false);
  };
  /* 순위표 보기 */
  let off=null;
  api.watch=function(board,el){
    if(off){off();off=null;}
    el.innerHTML='<li class="empty">불러오는 중…</li>';
    const q=D.query(D.ref(db,'scores/'+board),D.orderByChild('s'),D.limitToLast(10));
    off=D.onValue(q,s=>{
      const rows=[];s.forEach(c=>{rows.push({id:c.key,...c.val()});});
      rows.sort((a,b)=>b.s-a.s);
      el.innerHTML=rows.length?rows.map((r,i)=>`<li class="${r.id===api.uid?'me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="nm">${esc(r.n)}${r.id===api.uid?' (나)':''}</span><b>${Number(r.s).toLocaleString()}</b></li>`).join(''):'<li class="empty">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!</li>';
    },()=>{el.innerHTML='<li class="empty">순위표를 불러오지 못했어요.</li>';});
  };
  /* 일일 마감 인기 순위: stay/날짜/게임 = {s: 모은 초, n: 판 수} 최근 31일 */
  api.watchStay=function(cb){
    return D.onValue(D.query(D.ref(db,'stay'),D.orderByKey(),D.limitToLast(31)),s=>cb(s.val()||{}),()=>cb({}));
  };
  /* 인기 순위 보기: {게임이름: 횟수} */
  api.watchPlays=function(cb){
    return D.onValue(D.ref(db,'plays'),s=>cb(s.val()||{}),()=>{});
  };
  document.dispatchEvent(new CustomEvent('ttk-api'));
}).catch(()=>{/* 인터넷이 막혀도 게임은 그대로 됨 */});
})();

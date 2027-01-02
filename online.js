/* 휴대폰에 남은 옛 페이지면 한 번만 새것으로 바꾼다 (이미 만지기 시작했으면 그대로 둔다) */
(function(){try{if(!/^http/.test(location.protocol)||!window.fetch)return;var mine=Date.parse(document.lastModified),k='ttok-fresh:'+location.pathname,touched=false,t0=Date.now();if(!mine||Date.now()-mine<5000)return;
['pointerdown','keydown'].forEach(function(e){addEventListener(e,function(){touched=true},{once:true,capture:true})});
fetch(location.pathname,{method:'HEAD',cache:'no-store'}).then(function(r){var m=r.headers.get('last-modified'),n=m&&Date.parse(m);if(!r.ok||!n||n<=mine+2000||touched||Date.now()-t0>5000||sessionStorage.getItem(k)===m)return;sessionStorage.setItem(k,m);return fetch(location.href,{cache:'reload'}).then(function(){if(!touched)location.reload()})}).catch(function(){})}catch(e){}})();
/* ---------- 똑똑 도감 + 오늘의 도전: 게임 화면에서 실제로 한 시간을 이 기기에만 저장 ---------- */
(function(){
  var me=document.currentScript,pg=me&&me.dataset.page;
  /* 게임 중에는 아무것도 띄우지 않는다. 모아 두었다가 첫 화면에 돌아왔을 때 알린다 */
  var tq=[],tbusy=false;var PK='ttok-study-new';function pend(){try{return JSON.parse(localStorage.getItem(PK)||'{}')||{}}catch(e){return{}}}function keepN(o){try{localStorage.setItem(PK,JSON.stringify(o))}catch(e){}}
  if(pg==='dogam'){try{localStorage.removeItem(PK)}catch(e){}}
  if(pg==='home'){var showN=function(){var q=pend();if(!q.n&&!q.s)return;try{localStorage.removeItem(PK)}catch(e){}if(q.n)toast('📘 도감에 새 상식 '+q.n+'개!',q.n>1?'게임하면서 모은 상식이 들어왔어요.':'“'+q.f+'”','도감 보기','dogam.html');if(q.s)toast('🎯 오늘의 도전 성공! 도장 쾅!',q.s>1?q.s+'일 연속 도전 성공이에요. 내일 또 만나요!':'내일 또 새 도전이 기다려요.','도장판 보기','dogam.html#stamps')};setTimeout(showN,900);addEventListener('pageshow',function(e){if(e.persisted)setTimeout(showN,900)})}
  if(!pg||['home','about','privacy','dogam'].indexOf(pg)>=0)return;
  var src=(me.src||'').replace(/online\.js.*$/,'dogam-data.js');
  function go(){if(!window.DOGAM||!window.DOGAM[pg])return;
    var S=window.TTKStudy,o=S.load(),last=Date.now(),tick=0;
    ['pointerdown','keydown','touchstart','wheel'].forEach(function(t){addEventListener(t,function(){last=Date.now()},{passive:true,capture:true})});
    var keys=Object.keys(window.DOGAM);
    setInterval(function(){
      if(document.visibilityState!=='visible'||Date.now()-last>25000)return;
      var d=S.today();o.sec[pg]=(o.sec[pg]||0)+1;o.day[d]=o.day[d]||{};o.day[d][pg]=(o.day[d][pg]||0)+1;
      var n=Math.min(window.DOGAM[pg].f.length,Math.floor(o.sec[pg]/60));
      if(n>(o.got[pg]||0)){o.got[pg]=n;S.save(o);var f=window.DOGAM[pg].f[n-1];
        var q=pend();q.n=(q.n||0)+1;q.f=f;keepN(q)}
      if(S.pick(keys,d)===pg&&!o.stamps[d]&&o.day[d][pg]>=S.NEED){o.stamps[d]=pg;S.save(o);
        var st=0;for(var k=0;k<400;k++){var x=new Date();x.setDate(x.getDate()-k);if(o.stamps[S.today(x)])st++;else break}
        var q2=pend();q2.s=st;keepN(q2)}
      if(++tick%5===0){var keep={};Object.keys(o.day).sort().slice(-40).forEach(function(k){keep[k]=o.day[k]});o.day=keep;S.save(o)}
    },1000);
  }
  function toast(h,t,btn,href){tq.push([h,t,btn,href]);if(!tbusy)nextT()}
  function nextT(){var a=tq.shift();if(!a){tbusy=false;return}tbusy=true;showT(a[0],a[1],a[2],a[3]);setTimeout(nextT,7600)}
  function showT(h,t,btn,href){var el=document.getElementById('ttkStudyToast');
    if(!el){el=document.createElement('a');el.id='ttkStudyToast';
      el.style.cssText='position:fixed;left:50%;bottom:18px;transform:translate(-50%,30px);z-index:60;display:block;width:min(420px,92vw);background:#16203a;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);text-decoration:none;font:14px/1.5 "Noto Sans KR",system-ui,sans-serif;opacity:0;transition:opacity .3s,transform .3s';
      document.body.appendChild(el)}
    el.href=href;el.innerHTML='';var b=document.createElement('b');b.style.cssText='display:block;font:400 18px Jua,sans-serif;color:#ffd24a';b.textContent=h;var p=document.createElement('span');p.textContent=t;var g=document.createElement('span');g.style.cssText='display:inline-block;margin-top:6px;background:#ffd24a;color:#16203a;border-radius:999px;padding:2px 12px;font-weight:700';g.textContent=btn+' →';
    el.appendChild(b);el.appendChild(p);el.appendChild(document.createElement('br'));el.appendChild(g);
    requestAnimationFrame(function(){el.style.opacity='1';el.style.transform='translate(-50%,0)'});
    clearTimeout(el._t);el._t=setTimeout(function(){el.style.opacity='0';el.style.transform='translate(-50%,30px)'},7000)}
  if(window.DOGAM)go();else{var sc=document.createElement('script');sc.src=src;sc.onload=go;document.head.appendChild(sc)}
})();
/* 모든 게임 화면 아래: 유튜브·블로그·첫 화면으로 이어지는 줄 */
(function(){
  function add(){
    if(document.getElementById('freshlist')||document.getElementById('ttkFam'))return;
    var host=document.querySelector('.page')||document.body;
    var d=document.createElement('div');d.id='ttkFam';
    d.style.cssText='max-width:760px;margin:22px auto 0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;font:15px/1.4 "Noto Sans KR",system-ui,sans-serif';
    var L=[['https://www.youtube.com/channel/UCBzDguETnaeCxJxX_Mo8qFQ?sub_confirmation=1','▶ 유튜브에서 플레이 영상 보기','#ff0033'],['https://ttokttokgameblog.blogspot.com/','✎ 블로그에서 하는 법 보기','#f57c00'],['./','🏠 다른 게임 더 보기','#1d2340']];
    L.forEach(function(x){var a=document.createElement('a');a.href=x[0];if(x[0].indexOf('http')===0){a.target='_blank';a.rel='noopener'}a.textContent=x[1];
      a.style.cssText='display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border-radius:999px;background:#fff;color:'+x[2]+';border:2px solid '+x[2]+'33;text-decoration:none;font-weight:700';d.appendChild(a)});
    host.appendChild(d);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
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
/* 이름: 준비된 낱말만 골라 조합해요. 글자나 숫자를 직접 넣을 수 없어서 연락처·나이·나쁜 말이 들어갈 수 없어요 */
const ADJ=['용감한','빠른','똑똑한','신나는','반짝이는','씩씩한','행복한','멋진','튼튼한','상냥한','재빠른','즐거운','든든한','귀여운','부지런한','차분한','힘센','날쌘','밝은','따뜻한','느긋한','엉뚱한','졸린','배고픈','춤추는','노래하는','웃는','달리는','꿈꾸는','수줍은','당당한','호기심 많은','포근한','시원한','동글동글','폭신한','씽씽','살금살금','우당탕','말랑한'];
const HUE=['빨간','주황','노란','초록','파란','하늘색','보라','분홍','하얀','까만','금빛','은빛','무지개','민트','갈색','별빛'];
const NOUN=['사과','호랑이','고래','토끼','다람쥐','펭귄','여우','부엉이','판다','수달','돌고래','참새','거북이','코알라','사자','곰','기린','오리','고양이','강아지','햄스터','고슴도치','너구리','알파카','하마','코끼리','치타','늑대','공룡','용','문어','상어','꽃게','해달','나비','꿀벌','무당벌레','로봇','우주선','로켓','별똥별','구름','번개','눈사람','도토리','딸기','수박','감자','고구마','호떡','붕어빵','김밥','떡볶이','만두','찐빵','단추','안경','모자','양말','우산'];
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
function newNick(){return rnd(ADJ)+' '+rnd(HUE)+' '+rnd(NOUN);}
/* 준비된 낱말로 된 이름만 보여 줘요. 예전 이름(끝에 숫자)은 숫자를 색으로 바꿔 보여요 */
function okName(n){n=String(n==null?'':n);const a=ADJ.find(q=>n.indexOf(q+' ')===0);if(!a)return null;const w=n.slice(a.length+1).split(' ');
  if(w.length===2&&HUE.indexOf(w[0])>=0&&NOUN.indexOf(w[1])>=0)return n;
  if(w.length===2&&NOUN.indexOf(w[0])>=0&&/^[0-9]{1,2}$/.test(w[1]))return a+' '+HUE[(+w[1]*7+NOUN.indexOf(w[0]))%HUE.length]+' '+w[0];return null}
function getNick(){let n=null;try{n=okName(localStorage.getItem('ttkNick'));}catch(e){}if(!n)n=newNick();try{localStorage.setItem('ttkNick',n);}catch(e){}return n;}
const api={nick:getNick(),ready:false,uid:null};
api.okName=okName;
/* 이름은 자꾸 바뀌지 않아요: 정하면 30일 동안 그대로 */
const NK_DAYS=30;
function nkLeft(){let t=0;try{t=+localStorage.getItem('ttkNickAt')||0}catch(e){}return Math.max(0,Math.ceil((t+NK_DAYS*864e5-Date.now())/864e5))}
function nkApply(n){api.nick=n;try{localStorage.setItem('ttkNick',n);localStorage.setItem('ttkNickAt',String(Date.now()))}catch(e){}if(api._rename)api._rename()}
api.nickUI=function(done){if(document.getElementById('ttkNk'))return;const w=document.createElement('div');w.id='ttkNk';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','내 이름 정하기');
  const cur=api.nick,A=ADJ.find(q=>cur.indexOf(q+' ')===0),rest=cur.slice(A.length+1).split(' '),L=nkLeft(),op=(l,v)=>l.map(q=>`<option${q===v?' selected':''}>${q}</option>`).join('');
  w.innerHTML=`<style>#ttkNk{position:fixed;inset:0;z-index:10030;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,14,40,.62);font:16px/1.5 "Noto Sans KR",system-ui,sans-serif}#ttkNk .c{width:min(400px,100%);max-height:100%;overflow:auto;background:#fff;color:#16203a;border-radius:18px;padding:18px 16px;text-align:center;word-break:keep-all}#ttkNk h2{margin:0 0 6px;font:400 26px Jua,sans-serif;color:#16203a}#ttkNk p{margin:6px 0;font-size:15px;color:#56627a}#ttkNk .p{font:400 25px/1.3 Jua,sans-serif;color:#1f6fd0;background:#eaf3ff;border-radius:12px;padding:12px 8px;margin:10px 0}#ttkNk select{width:100%;min-height:48px;margin:4px 0;font:inherit;border:2px solid #c9d4ea;border-radius:10px;padding:6px 10px;background:#fff;color:#16203a}#ttkNk button{display:block;width:100%;min-height:50px;margin:8px 0 0;border:0;border-radius:12px;font:400 19px Jua,sans-serif;cursor:pointer;background:#e9eef8;color:#33405e}#ttkNk .go{background:#1f9a56;color:#fff}#ttkNk .go:disabled{background:#c3ccd9}#ttkNk .m{min-height:24px;color:#c22b3a;font-weight:700}#ttkNk button:focus-visible,#ttkNk select:focus-visible{outline:3px solid #ffb02e}</style><div class="c"><h2>✏️ 내 이름 정하기</h2>${L?`<div class="p">${esc(cur)}</div><p>친구가 알아볼 수 있게, 정한 이름은 ${NK_DAYS}일 동안 그대로 써요.<br><b>${L}일 뒤</b>에 다시 바꿀 수 있어요.</p>`:`<p>낱말을 골라 나만의 이름을 만들어요.</p><div class="p" aria-live="polite"></div><select aria-label="꾸밈말">${op(ADJ,A)}</select><select aria-label="색">${op(HUE,rest[0])}</select><select aria-label="이름">${op(NOUN,rest[1])}</select><button type="button" class="rn">🎲 아무거나</button><p class="m" role="status"></p><button type="button" class="go">이 이름으로 정하기</button><p>정하면 ${NK_DAYS}일 동안 바꿀 수 없어요. 전화번호나 나이가 드러나지 않게 준비된 낱말만 쓸 수 있어요.</p>`}<button type="button" class="x">닫기</button></div>`;
  const close=()=>w.remove();w.querySelector('.x').onclick=close;w.onclick=e=>{if(e.target===w)close()};w.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close()});
  if(!L){const S=[].slice.call(w.querySelectorAll('select')),pv=w.querySelector('.p'),ms=w.querySelector('.m'),go=w.querySelector('.go'),nm=()=>S.map(q=>q.value).join(' '),dr=()=>{pv.textContent=nm();ms.textContent=''};S.forEach(q=>q.onchange=dr);dr();
    w.querySelector('.rn').onclick=()=>{S[0].value=rnd(ADJ);S[1].value=rnd(HUE);S[2].value=rnd(NOUN);dr()};
    go.onclick=()=>{const n=nm();go.disabled=true;ms.textContent='같은 이름이 있는지 보는 중…';if(!api._claim){ms.textContent='아직 연결 중이에요. 잠깐 뒤에 다시 눌러 주세요.';go.disabled=false;return}
      api._claim(n).then(ok=>{if(!ok){ms.textContent='이미 다른 사람이 쓰는 이름이에요. 다른 이름으로 바꿔 주세요.';go.disabled=false;return}nkApply(n);close();msgShow(`이제 내 이름은 <b>${esc(n)}</b>이에요!`);if(done)done(n)}).catch(()=>{ms.textContent='확인하지 못했어요. 잠시 뒤 다시 눌러 주세요.';go.disabled=false})}}
  document.body.appendChild(w);const f=w.querySelector('select')||w.querySelector('.x');f.focus()};
/* 예전 화면의 '이름 바꾸기' 단추: 30일 동안 안 바꿨을 때만 새 이름 */
api.reroll=function(){if(!nkLeft())nkApply(newNick());return api.nick;};
window.TTK=api;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page=document.currentScript&&document.currentScript.dataset.page||'home';
/* 최근에 한 게임: 이 기기에만 저장 (최대 4개, 최근 순) */
if(['home','about','privacy'].indexOf(page)<0){
  try{let r=JSON.parse(localStorage.getItem('ttkRecent')||'[]');if(!Array.isArray(r))r=[];
    r=[page].concat(r.filter(x=>x!==page)).slice(0,4);localStorage.setItem('ttkRecent',JSON.stringify(r));}catch(e){}
}


/* ---------- 지금 접속한 사람 창: 모든 페이지 한쪽에 늘 떠 있어요 (별명과 하고 있는 게임만, 채팅 없음) ---------- */
const RKG={"findit":"🔍","fakeword":"🤫","thiefcard":"🦝","snowroll":"⛄","jelly":"🍮","secret":"🕵️","paint":"🎨","wiggle":"🪱","carball":"🚗","summon":"🃏","bell":"🔔","tiles":"🔢","kitchen":"🍳","bridge":"🌈","island":"🪂",};/* 공용 방을 쓰는 게임과 그림 */
const TITLES={"sauna": "찜질방 사장님 3D", "findit": "북적북적 물건 찾기", "fakeword": "쉿! 나만 몰라", "thiefcard": "도둑잡기 카드", "snowroll": "데굴데굴 눈덩이 3D", "paperplane": "종이비행기 멀리멀리", "trains": "칙칙폭폭 기찻길 3D", "busline": "버스 타세요! 3D", "yarn": "색깔 털실 잇기", "mydog": "우리 강아지 키우기", "beads": "구슬 줄 쏘기", "hangul": "오늘의 낱말", "escape": "방탈출 3D", "garden": "텃밭 지키기", "jelly": "젤리 연쇄 대결", "secret": "쉿! 비밀 숫자 추리", "paint": "물감 총 칠하기 3D", "wiggle": "꿈틀 지렁이 대작전", "carball": "부릉 자동차 축구 3D", "summon": "동물 카드 소환 대전 3D", "triple": "층층이 셋 모으기", "puppy": "강아지를 지켜라", "helix": "빙글빙글 탑 내려가기 3D", "blocks": "블록 팡팡", "rush": "골목길 질주 3D", "bell": "땡! 과일 종치기", "tiles": "똑똑 숫자 타일", "kitchen": "우당탕 주방 3D", "bridge": "알록달록 다리 놓기 3D", "island": "하늘섬 최후의 1인 3D", "wobble": "뒤뚱뒤뚱 장애물 달리기", "squad": "합체 용사단", "spy": "우주선 범인 찾기", "draw": "내 그림 맞혀 봐", "splash": "물풍선 대작전", "crystal": "수정탑 대작전 3대3", "hide": "변신 숨바꼭질 3D", "party": "똑똑 한판 붙자", "blackhole": "꿀꺽 블랙홀 3D", "wash": "반짝반짝 세차장 3D", "screw": "나사 풀기 3D", "bottle": "색깔 물병 정리", "parcel": "똑똑 택배 센터 3D", "monkey": "원숭이 밧줄 타기", "parking": "똑똑 주차왕 3D", "waterdig": "물길 파기 대작전", "claw": "똑똑 인형뽑기", "coaster": "똑똑 롤러코스터", "acorn": "싹둑! 도토리", "subway": "똑똑 지하철", "atc": "똑똑 관제탑", "er": "응급실 대작전", "firefighter": "똑똑 소방관 출동", "hero": "똑똑맨 하늘 영웅", "digger": "땅속 광부 대작전", "fighter": "무술왕 대격돌", "optshop": "똑똑 안경원 키우기", "pipes": "똑똑 물길 잇기", "simon": "똑똑 따라 하기", "sokoban": "똑똑 창고지기", "onecard": "똑똑 원카드", "battleship": "똑똑 해전 놀이", "checkers": "똑똑 체커", "baduk": "똑똑 바둑", "worldtour": "똑똑 세계 일주", "knifehit": "똑똑 칼 던지기", "dungeon": "똑똑 던전 탐험", "artillery": "똑똑 포격전", "monbattle": "똑똑 몬스터 배틀", "tankwar": "똑똑 탱크 대전", "nonogram": "똑똑 네모로직", "numbaseball": "똑똑 숫자 야구", "reversi": "똑똑 리버시", "stairs": "똑똑 무한의 계단", "chess": "똑똑 체스", "eyematch": "눈 건강 카드 짝맞추기", "eyediff": "눈 건강 틀린 그림 찾기", "omok": "똑똑 오목", "acidrain": "똑똑 산성비 타자", "yut": "똑똑 윷놀이", "shisen": "똑똑 사천성", "fruitmerge": "과일 합치기", "solitaire": "똑똑 솔리테어", "sudoku": "똑똑 스도쿠", "hanoi": "하노이의 탑", "slide15": "숫자 밀기 퍼즐", "janggi": "똑똑 장기", "dogam": "똑똑 도감", "marble": "구슬 블록", "physics-drive": "물리 드라이빙 3D", "word": "다국어 단어 벽돌깨기", "starswarm-history": "스타 스웜 한국사", "human-vs-robot": "인간 vs 로봇 전쟁", "sling": "행성 새총 대작전", "element": "별빛 원소 합치기", "arrow": "화살표 탈출 좌표 퍼즐", "farm": "햇살 과학 농장", "territory": "넓이 대작전 땅따먹기", "cell": "세포 진화 대작전", "runner": "맞춤법 달리기", "rhythm": "구구단 리듬 톡톡", "rhythm3d": "구구단 리듬 톡톡 3D", "tower": "셈셈 타워 디펜스", "immune": "백혈구 서바이벌", "stack": "하늘까지 탑 쌓기", "bubble": "10 만들기 버블팡", "wordsnake": "영어 단어 꼬리잡기", "flag": "세계 국기 비행", "otter": "거품 수달 대모험", "sky": "번개 비행대", "mole": "충치균 뿅망치", "bee": "꿀벌 미로 대작전", "pool": "물리 포켓볼", "carom": "물리 사구 당구", "golf": "물리 미니골프 3D", "bowling": "물리 볼링 3D", "fishing": "바다 낚시 도감", "lander": "우주 착륙선", "volcano": "화산 탐험 레이싱", "dino": "공룡 발굴 도감", "archery": "물리 양궁", "penalty": "물리 승부차기", "mines": "논리 지뢰찾기", "pingpong": "물리 탁구", "darts": "다트 501", "curling": "물리 컬링", "basketball": "물리 농구 슛", "skijump": "물리 스키 점프", "army": "수학 군대 방어전", "baseball": "물리 야구 홈런 더비", "domino": "도미노 연쇄 반응", "tennis": "물리 테니스", "shorttrack": "물리 쇼트트랙", "volleyball": "물리 배구", "swim": "물리 수영", "planetpang": "행성 팡", "kart": "물리 카트 레이싱", "jetpack": "톡톡 우주 날기", "crossing": "고슴이 길 건너기", "dash": "다람이 점프 대시", "frog": "개굴이 점프 모험", "soccer": "물리 미니 축구", "weather": "구름 마법사 날씨 게임", "quake": "지진 버티기 건축가", "airhockey": "물리 에어하키", "dodgeball": "물리 피구", "basewar": "물리 기지 전쟁", "slice": "물리 과일 썰기", "double": "두 배 합치기 2048", "pinball": "물리 핀볼", "brick3d": "물리 벽돌 부수기 3D", "jenga": "물리 젠가 3D", "bowsword": "활과 칼 보물 원정대", "ninja": "달빛 닌자 두루마리 대모험", "pirate": "해적선 대포 대모험", "cook": "꼬마 셰프 버거 러시"};window.TTK_TITLES=TITLES;
const PW={open:null,data:{}};
function pwInit(){if(document.getElementById('ttkPeople'))return;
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
#ttkPeople .inv{align-self:flex-start;margin-top:3px;border:0;border-radius:8px;background:#ffe3f1;color:#b0105e;font:700 12px "Noto Sans KR",sans-serif;padding:3px 8px;cursor:pointer}
#ttkPeople .fr{align-self:flex-start;margin-top:3px;border:0;border-radius:8px;background:#fff4cc;color:#8a5a00;font:700 12px "Noto Sans KR",sans-serif;padding:3px 8px;cursor:pointer}
#ttkPeople .qm{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
#ttkPeople .qm button{border:0;border-radius:8px;background:#e8f5ff;color:#1a5aa8;font:700 12px "Noto Sans KR",sans-serif;padding:3px 7px;cursor:pointer}
#ttkPeople .blk{align-self:flex-end;margin-top:3px;border:0;border-radius:8px;background:#f4f4f6;color:#8a93a6;font:700 11px "Noto Sans KR",sans-serif;padding:2px 7px;cursor:pointer}
#ttkPeople .star{color:#e0a800;font-size:12px;margin-left:4px}
#ttkPeople .sec{margin:8px 0 4px;font:400 15px Jua,sans-serif;color:#16203a}
#ttkPeople .off{color:#9aa3b5}
#ttkMsg{position:fixed;left:12px;bottom:12px;z-index:10005;width:min(320px,calc(100vw - 24px));background:#16203a;color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:14px/1.45 "Noto Sans KR",sans-serif;transform:translateY(20px);opacity:0;transition:.3s;pointer-events:none}
#ttkMsg.on{opacity:1;transform:none;pointer-events:auto}
#ttkMsg b{color:#ffd76a}#ttkMsg .r{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#ttkMsg button,#ttkMsg a{border:0;border-radius:9px;background:#2f7fe0;color:#fff;font:700 13px "Noto Sans KR",sans-serif;padding:6px 10px;cursor:pointer;text-decoration:none}
#ttkMsg .x{background:#3a4566}
body.fsOn #ttkPeople,body.fs #ttkPeople{display:none}
@media (min-width:1180px){#ttkPeople{top:90px}}`;document.head.appendChild(st);if(page==='home')return;
  const box=document.createElement('div');box.id='ttkPeople';document.body.appendChild(box);
  let o=null;try{o=localStorage.getItem('ttkPeopleOpen');}catch(e){}
  PW.open=o===null?window.innerWidth>=1180:o==='1';pwDraw();}
function heroNow(){const el=document.querySelector('[data-people-now]');if(!el)return;
  const list=Object.entries(PW.data||{}).map(([u,v])=>({u,n:okName(v&&v.n)||'손님',g:(v&&v.g)||'home'})).filter(p=>!isBlocked(p.u));list.sort((a,b)=>(b.u===api.uid)-(a.u===api.uid));
  el.innerHTML=list.length?list.slice(0,60).map(p=>{const t=p.g==='home'?'첫 화면':(TITLES[p.g]||'둘러보는 중');return p.u===api.uid?`<button class="pc me" style="border:0;cursor:pointer;font:inherit" data-nk="1" title="내 이름 정하기">${esc(p.n)} (나) <b>✏️ 이름</b></button>`:`<button class="pc" style="border:0;cursor:pointer;font:inherit" data-who="${esc(p.u)}" data-n="${esc(p.n)}" title="친구 신청 · 같이 하기">${isFriend(p.u)?'⭐ ':''}${esc(p.n)} <i>${esc(t)}</i> <b style="color:#b0105e">👋</b></button>`}).join(''):'<span class="pc">나 혼자 있어요</span>';
  const off=friends().filter(f=>!(PW.data||{})[f.u]).slice(0,20);if(off.length)el.innerHTML+=off.map(f=>`<button class="pc" style="border:0;cursor:pointer;font:inherit;opacity:.72" data-off="${esc(f.u)}" data-n="${esc(f.n)}" title="들어오라고 조르기">⭐ ${esc(f.n)} <i>지금 없음</i> <b>📣</b></button>`).join('');
  invBind(el);el.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>whoMenu(b.dataset.who,b.dataset.n));el.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>msgSend(b.dataset.off,'come',b.dataset.n))}
/* 첫 화면에서 사람을 누르면: 친구 신청, 정해진 말, 같이 하기, 차단 */
function whoMenu(u,n){const f=isFriend(u),el=msgShow(`<b>${esc(n)}</b>님과 무엇을 할까요?`,`${f?['hi','play','come'].map(k=>`<button data-qm="${k}" data-to="${esc(u)}" data-n="${esc(n)}">${QM[k].replace(/ [^ ]+$/,'')}</button>`).join('')+`<button data-dinv="${esc(u)}" data-n="${esc(n)}" style="background:#ef6a2c">🎨 그림 맞히기</button><button data-yinv="${esc(u)}" data-n="${esc(n)}" style="background:#e23a55">🚀 범인 찾기</button><button data-sqinv="${esc(u)}" data-n="${esc(n)}" style="background:#2f9e60">⚔️ 합체 용사단</button><button data-wbinv="${esc(u)}" data-n="${esc(n)}" style="background:#ff5d6c">🏃 장애물 달리기</button>`:`<button data-freq="${esc(u)}" data-n="${esc(n)}">⭐ 친구 신청</button>`}<button data-pinv="${esc(u)}" data-n="${esc(n)}" style="background:#c77700">⚡ 한판 붙자</button><button data-winv="${esc(u)}" data-n="${esc(n)}" style="background:#1592c9">🎈 물풍선</button><button data-kinv="${esc(u)}" data-n="${esc(n)}" style="background:#2f6fe0">💎 수정탑</button><button data-hinv="${esc(u)}" data-n="${esc(n)}" style="background:#6a35d6">🫥 숨바꼭질</button><button data-inv="${esc(u)}" data-n="${esc(n)}" style="background:#c22b7a">🏒 에어하키</button><button class="x">닫기</button><button data-blk="${esc(u)}" data-n="${esc(n)}" style="background:#5a2a3a">🚫 차단</button>`);invBind(el);msgBind(el)}
function todayDraw(all){const el=document.querySelector('[data-people-today]');if(!el)return;
  const d0=new Date(Date.now()+9*36e5);d0.setUTCHours(0,0,0,0);const start=d0.getTime()-9*36e5;
  const rows=Object.entries(all).map(([u,v])=>({u,n:okName(v&&v.n)||'손님',t:(v&&(v.off||v.t))||0,on:v&&!v.off})).filter(r=>r.t>=start&&r.n!=='손님');rows.sort((a,b)=>(b.on-a.on)||(b.t-a.t));
  el.innerHTML=rows.length?rows.slice(0,80).map(r=>{const d=new Date(r.t+9*36e5);const hm=r.on?'접속 중':String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');return`<span class="pc${r.u===api.uid?' me':''}">${esc(r.n)}${r.u===api.uid?' (나)':''} <i>${hm}</i></span>`}).join(''):'<span class="pc">아직 없어요</span>'}
function pwDraw(){heroNow();if(page==='home')return;const box=document.getElementById('ttkPeople');if(!box)return;const now=Date.now();
  const list=Object.entries(PW.data||{}).map(([u,v])=>({u,n:okName(v&&v.n)||'손님',g:(v&&v.g)||'home'})).filter(p=>!isBlocked(p.u));
  list.sort((a,b)=>(b.u===api.uid)-(a.u===api.uid));
  const n=Math.max(list.length,1);
  if(!PW.open){box.innerHTML=`<button class="tab" title="지금 접속한 사람"><span>👥</span><b>${n}</b><span>접속</span></button>`;box.firstChild.onclick=()=>{PW.open=true;try{localStorage.setItem('ttkPeopleOpen','1')}catch(e){}pwDraw()};return}
  const row=p=>{const t=p.g==='home'?'첫 화면':p.g==='about'||p.g==='privacy'?'둘러보는 중':(TITLES[p.g]||p.g);const link=TITLES[p.g]&&p.g!==page?`<a href="${p.g==='word'?'word':p.g}.html">▶ ${esc(t)} 하러 가기</a>`:'';const inv=p.u!==api.uid?`<button class="inv" data-inv="${esc(p.u)}" data-n="${esc(p.n)}">🏒 에어하키 같이 하자</button><button class="inv" style="background:#fff0c2;color:#7a4b00" data-pinv="${esc(p.u)}" data-n="${esc(p.n)}">⚡ 한판 붙자</button><button class="inv" style="background:#d3f5ff;color:#0b5f8a" data-winv="${esc(p.u)}" data-n="${esc(p.n)}">🎈 물풍선 하자</button><button class="inv" style="background:#dcebff;color:#1f4fa8" data-kinv="${esc(p.u)}" data-n="${esc(p.n)}">💎 수정탑 하자</button><button class="inv" style="background:#e9defc;color:#4a1fa8" data-hinv="${esc(p.u)}" data-n="${esc(p.n)}">🫥 숨바꼭질 하자</button>`:'';
    const fr=p.u===api.uid?'':isFriend(p.u)?qmBtns(p.u,p.n):`<button class="fr" data-freq="${esc(p.u)}" data-n="${esc(p.n)}">⭐ 친구 신청</button>`;
    return`<li class="${p.u===api.uid?'me':''}"><span><span class="dot"></span><b>${esc(p.n)}</b>${p.u===api.uid?' (나) <button class="blk" data-nk="1">✏️ 이름</button>':''}${p.u!==api.uid&&isFriend(p.u)?'<span class="star">⭐친구</span>':''}</span><span style="color:#56627a">${esc(t)}${p.g!=='home'&&TITLES[p.g]?' 하는 중':''}</span>${link}${fr}${inv}${p.u!==api.uid?`<button class="blk" data-blk="${esc(p.u)}" data-n="${esc(p.n)}">🚫 차단</button>`:''}</li>`};
  const offF=friends().filter(f=>!(PW.data||{})[f.u]);
  const frSec=offF.length?`<div class="sec">⭐ 내 게임 친구 (지금 없음)</div><ul>${offF.slice(0,30).map(f=>`<li><span class="off"><b>${esc(f.n)}</b> · 접속 안 함</span><div class="qm"><button data-qm="come" data-to="${esc(f.u)}" data-n="${esc(f.n)}">📣 들어와! 조르기</button><button data-fdel="${esc(f.u)}" style="background:#f1f1f4;color:#7a8499">친구 끊기</button></div></li>`).join('')}</ul>`:'';
  const bl=blocked();const blSec=bl.length?`<div class="sec">🚫 차단한 사람 ${bl.length}명</div><ul>${bl.slice(0,30).map(f=>`<li><span class="off"><b>${esc(f.n)}</b></span><div class="qm"><button data-unblk="${esc(f.u)}" style="background:#f1f1f4;color:#7a8499">차단 풀기</button></div></li>`).join('')}</ul>`:'';
  box.innerHTML=`<div class="pan"><h4>👥 지금 접속 ${n}명<button aria-label="접기">접기</button></h4><ul>${list.slice(0,40).map(row).join('')||'<li>나 혼자 있어요</li>'}</ul>${frSec}${blSec}<small>별명과 하고 있는 게임만 보여요. 채팅 없이 정해진 말만 보낼 수 있어요. 귀찮게 하는 사람은 🚫 차단하면 말과 신청이 더 이상 오지 않아요.</small></div>`;
  invBind(box);msgBind(box);box.querySelector('h4 button').onclick=()=>{PW.open=false;try{localStorage.setItem('ttkPeopleOpen','0')}catch(e){}pwDraw()};}
api.people=()=>Object.entries(PW.data||{}).filter(([u])=>u!==api.uid&&!isBlocked(u)).map(([u,v])=>({u,n:okName(v&&v.n)||'손님'}));
api._pw=d=>{PW.data=d;pwDraw()};
/* ---------- 어디서든 '에어하키 같이 하자' 신청 ----------
   신청: 신청하는 사람은 에어하키 화면으로 가서 방을 만들고 기다려요(hockey/lobby에 inv를 적어요).
   받기: 어느 페이지에 있든 hockey/lobby를 보고 있다가, 나에게 온 신청이면 수락/거절 창을 띄워요.
   수락하면 airhockey.html?room=코드 로 넘어가서 바로 대전이 시작돼요. 채팅은 없어요. */
function invBind(root){root.querySelectorAll('[data-inv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const u=b.dataset.inv,n=b.dataset.n||'친구';
  if(page==='airhockey'&&window.__hkInvite){window.__hkInvite(u,n);return}
  location.href='airhockey.html?inv='+encodeURIComponent(u)+'&n='+encodeURIComponent(n)});
  root.querySelectorAll('[data-pinv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='party'&&window.__partyInvite&&window.__partyInvite(b.dataset.pinv,b.dataset.n))return;location.href='party.html?inv='+encodeURIComponent(b.dataset.pinv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-sqinv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='squad'&&window.__squadInvite&&window.__squadInvite(b.dataset.sqinv,b.dataset.n))return;location.href='squad.html?inv='+encodeURIComponent(b.dataset.sqinv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-wbinv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='wobble'&&window.__wobbleInvite&&window.__wobbleInvite(b.dataset.wbinv,b.dataset.n))return;location.href='wobble.html?inv='+encodeURIComponent(b.dataset.wbinv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-yinv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='spy'&&window.__spyInvite&&window.__spyInvite(b.dataset.yinv,b.dataset.n))return;location.href='spy.html?inv='+encodeURIComponent(b.dataset.yinv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-dinv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='draw'&&window.__drawInvite&&window.__drawInvite(b.dataset.dinv,b.dataset.n))return;location.href='draw.html?inv='+encodeURIComponent(b.dataset.dinv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-winv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='splash'&&window.__splashInvite&&window.__splashInvite(b.dataset.winv,b.dataset.n))return;location.href='splash.html?inv='+encodeURIComponent(b.dataset.winv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-kinv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='crystal'&&window.__crystalInvite&&window.__crystalInvite(b.dataset.kinv,b.dataset.n))return;location.href='crystal.html?inv='+encodeURIComponent(b.dataset.kinv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-hinv]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(page==='hide'&&window.__hideInvite&&window.__hideInvite(b.dataset.hinv,b.dataset.n))return;location.href='hide.html?inv='+encodeURIComponent(b.dataset.hinv)+'&n='+encodeURIComponent(b.dataset.n||'친구')});
  root.querySelectorAll('[data-nk]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();api.nickUI(()=>pwDraw())})}
const INV={box:null,t:0};
function invAsk(n,left,onYes,onNo,gt){gt=gt||['🏒','물리 에어하키','에어하키'];invClose();const st=document.createElement('style');st.id='ttkInvSt';st.textContent=`#ttkInv{position:fixed;inset:0;z-index:10010;display:flex;align-items:center;justify-content:center;background:rgba(10,14,40,.55);font-family:"Noto Sans KR",system-ui,sans-serif}
#ttkInv .c{width:min(340px,90vw);background:#fff;border-radius:18px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.4);text-align:center;color:#16203a}
#ttkInv h3{margin:0 0 6px;font:400 24px Jua,sans-serif}#ttkInv p{margin:0 0 10px;font-size:15px;line-height:1.5}#ttkInv small{color:#7a8499}
#ttkInv .r{display:flex;gap:8px}#ttkInv button{flex:1;min-height:46px;border:0;border-radius:12px;font:400 19px Jua,sans-serif;cursor:pointer}
#ttkInv .y{background:linear-gradient(180deg,#ff6fbb,#e5348c);color:#fff}#ttkInv .n{background:#eef2fa;color:#16203a}`;
  if(!document.getElementById('ttkInvSt'))document.head.appendChild(st);
  const box=document.createElement('div');box.id='ttkInv';box.innerHTML=`<div class="c"><h3>${gt[0]} 같이 하자!</h3><p><b>${esc(n)}</b>님이 <b>${gt[1]}</b> 같이 하자고 해요.<br>수락하면 바로 넘어가요.</p><p><small id="ttkInvT">${left}초 안에 골라 주세요</small></p><div class="r"><button class="y">수락</button><button class="n">거절</button></div></div>`;
  document.body.appendChild(box);INV.box=box;
  try{const C=new(window.AudioContext||window.webkitAudioContext)();[660,880].forEach((f,i)=>{const o=C.createOscillator(),g=C.createGain();o.frequency.value=f;g.gain.setValueAtTime(.08,C.currentTime+i*.12);g.gain.exponentialRampToValueAtTime(.0001,C.currentTime+i*.12+.15);o.connect(g);g.connect(C.destination);o.start(C.currentTime+i*.12);o.stop(C.currentTime+i*.12+.16)})}catch(e){}
  try{navigator.vibrate&&navigator.vibrate([60,60,60])}catch(e){}
  box.querySelector('.y').onclick=()=>{invClose();onYes()};box.querySelector('.n').onclick=()=>{invClose();onNo()};
  INV.t=setInterval(()=>{left--;const e=document.getElementById('ttkInvT');if(e)e.textContent=left+'초 안에 골라 주세요';if(left<=0){invClose();onNo()}},1000)}
api._invTest=(D,db,uid)=>invListen(D,db,uid);
function invClose(){clearInterval(INV.t);if(INV.box){INV.box.remove();INV.box=null}}
function invListen(D,db,uid){let tOff=0;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{tOff=s.val()||0});const now=()=>Date.now()+tOff;const seen={};
  const mine=D.ref(db,'hockey/lobby/p/'+uid);
  D.onValue(D.ref(db,'hockey/lobby/p'),s=>{const all=s.val()||{};
    for(const u in all){const v=all[u];if(u===uid||!v||isBlocked(u))continue;const pv=v.pinv;
      /* 똑똑 한판 붙자 초대: 대결하는 중에는 띄우지 않아요 */
      if(pv&&pv.to===uid&&/^[0-9]{5}$/.test(String(pv.code))&&!api.busy&&!seen['p'+pv.ts]&&now()-pv.ts<35000){seen['p'+pv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-pv.ts)/1000)),()=>{location.href='party.html?room='+pv.code},()=>{},['⚡','똑똑 한판 붙자'])}
      /* 범인 찾기와 그림 맞히기는 게임 친구가 부를 때만 */const yv=v.yinv;
      if(yv&&yv.to===uid&&isFriend(u)&&/^[0-9]{5}$/.test(String(yv.code))&&!api.busy&&!seen['y'+yv.ts]&&now()-yv.ts<35000){seen['y'+yv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-yv.ts)/1000)),()=>{location.href='spy.html?room='+yv.code},()=>{},['🚀','우주선 범인 찾기'])}
      const qv=v.sqinv;
      if(qv&&qv.to===uid&&/^[0-9]{5}$/.test(String(qv.code))&&!api.busy&&!seen['q'+qv.ts]&&now()-qv.ts<35000){seen['q'+qv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-qv.ts)/1000)),()=>{location.href='squad.html?room='+qv.code},()=>{},['⚔️','합체 용사단'])}
      /* 공용 방 부품(kit-room.js)을 쓰는 게임들: 게임 친구가 부를 때만 */const gv=v.rkinv;
      if(gv&&gv.to===uid&&isFriend(u)&&RKG[gv.g]&&/^[0-9]{5}$/.test(String(gv.code))&&!api.busy&&!seen['rk'+gv.ts]&&now()-gv.ts<35000){seen['rk'+gv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-gv.ts)/1000)),()=>{location.href=gv.g+'.html?room='+gv.code},()=>{},[RKG[gv.g],TITLES[gv.g]||''])}
      const bv=v.wbinv;
      if(bv&&bv.to===uid&&isFriend(u)&&/^[0-9]{5}$/.test(String(bv.code))&&!api.busy&&!seen['b'+bv.ts]&&now()-bv.ts<35000){seen['b'+bv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-bv.ts)/1000)),()=>{location.href='wobble.html?room='+bv.code},()=>{},['🏃','뒤뚱뒤뚱 장애물 달리기'])}
      const dv=v.dinv;
      if(dv&&dv.to===uid&&isFriend(u)&&/^[0-9]{5}$/.test(String(dv.code))&&!api.busy&&!seen['d'+dv.ts]&&now()-dv.ts<35000){seen['d'+dv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-dv.ts)/1000)),()=>{location.href='draw.html?room='+dv.code},()=>{},['🎨','내 그림 맞혀 봐'])}
      const wv=v.winv;
      if(wv&&wv.to===uid&&/^[0-9]{5}$/.test(String(wv.code))&&!api.busy&&!seen['w'+wv.ts]&&now()-wv.ts<35000){seen['w'+wv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-wv.ts)/1000)),()=>{location.href='splash.html?room='+wv.code},()=>{},['🎈','물풍선 대작전'])}
      const kv=v.kinv;
      if(kv&&kv.to===uid&&/^[0-9]{5}$/.test(String(kv.code))&&!api.busy&&!seen['k'+kv.ts]&&now()-kv.ts<35000){seen['k'+kv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-kv.ts)/1000)),()=>{location.href='crystal.html?room='+kv.code},()=>{},['💎','수정탑 대작전'])}
      const hv=v.hinv;
      if(hv&&hv.to===uid&&/^[0-9]{5}$/.test(String(hv.code))&&!api.busy&&!seen['h'+hv.ts]&&now()-hv.ts<35000){seen['h'+hv.ts]=1;invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-(now()-hv.ts)/1000)),()=>{location.href='hide.html?room='+hv.code},()=>{},['🫥','변신 숨바꼭질'])}
      if(page==='airhockey'||!v.inv||v.inv.to!==uid)continue;const iv=v.inv,age=now()-iv.ts;
      if(age>35000||seen[iv.ts])continue;seen[iv.ts]=1;
      invAsk(okName(v.n)||'친구',Math.max(3,Math.round(35-age/1000)),
        ()=>{location.href='airhockey.html?room='+encodeURIComponent(iv.code)},
        ()=>{D.update(mine,{n:api.nick,ts:now(),busy:1,rej:{to:u,code:iv.code,ts:now()}}).then(()=>D.onDisconnect(mine).remove()).catch(()=>{})});}
  },()=>{});}

/* ---------- 게임 친구 · 정해진 말 보내기 (자유 채팅 없음, 개인정보 없음) ----------
   친구 목록은 이 기기에만 저장해요(별명과 접속 번호만).
   보내는 말은 내 hockey/lobby/p/<내번호>.msg 한 칸에 적고, 받는 사람이 어느 페이지에 있든 보고 있다가 띄워요.
   '들어와! 조르기'는 친구가 지금 없어도 하루 동안 남아 있다가, 친구가 들어오면 보여요. */
const QM={hi:'안녕! 반가워 👋',play:'같이 하자! 🎮',beat:'내 점수 깨 봐! 🏆',gg:'잘했어! 👍',wow:'와, 대단해! 😮',ty:'고마워! 🙏',bye:'먼저 갈게, 다음에 또 하자! 👋',come:'어디야? 똑똑게임 들어와! 📣',req:'친구 하자! ⭐',ok:'친구 신청을 받아 줬어요! ⭐'};
function friends(){try{const f=JSON.parse(localStorage.getItem('ttkFriends')||'[]');return Array.isArray(f)?f:[]}catch(e){return[]}}
function saveFriends(f){try{localStorage.setItem('ttkFriends',JSON.stringify(f.slice(0,50)))}catch(e){}}
function isFriend(u){return friends().some(f=>f.u===u)}
function addFriend(u,n){const f=friends().filter(x=>x.u!==u);f.unshift({u,n});saveFriends(f);pwDraw()}
function delFriend(u){saveFriends(friends().filter(x=>x.u!==u));pwDraw()}
api.friends=friends;api.isFriend=isFriend;api.sendMsg=(to,k,n)=>{if(QM[k])msgSend(to,k,n)};
/* 차단: 이 기기에만 저장. 차단한 사람은 목록에서 안 보이고, 그 사람이 보내는 말·친구 신청·같이 하자 신청을 받지 않아요 */
function blocked(){try{const f=JSON.parse(localStorage.getItem('ttkBlocked')||'[]');return Array.isArray(f)?f:[]}catch(e){return[]}}
function isBlocked(u){return blocked().some(f=>f.u===u)}
function addBlock(u,n){const f=blocked().filter(x=>x.u!==u);f.unshift({u,n});try{localStorage.setItem('ttkBlocked',JSON.stringify(f.slice(0,200)))}catch(e){}delFriend(u);msgShow(`<b>${esc(n||'그 사람')}</b>님을 차단했어요. 이제 이 사람의 말과 신청은 오지 않아요.`)}
function unBlock(u){try{localStorage.setItem('ttkBlocked',JSON.stringify(blocked().filter(x=>x.u!==u)))}catch(e){}pwDraw()}
api.isBlocked=isBlocked;api.block=addBlock;
function qmBtns(u,n){return`<div class="qm">${['hi','play','beat','gg','wow','ty','bye'].map(k=>`<button data-qm="${k}" data-to="${esc(u)}" data-n="${esc(n)}">${QM[k].replace(/ [^ ]+$/,'')}</button>`).join('')}</div>`}
const MSG={D:null,db:null,off:0,last:0};
function msgSend(to,k,n){if(!MSG.D||!api.uid){msgShow('아직 연결 중이에요. 잠깐 뒤에 다시 눌러 주세요.');return}
  const now=Date.now()+MSG.off;if(now-MSG.last<2500){msgShow('조금 천천히 보내 주세요.');return}MSG.last=now;
  const ref=MSG.D.ref(MSG.db,'hockey/lobby/p/'+api.uid);
  MSG.D.update(ref,{n:api.nick,msg:{to,k,g:page,ts:now}}).then(()=>{if(k!=='ok')msgShow(`<b>${esc(n||'친구')}</b>님에게 보냈어요: ${esc(QM[k])}`)}).catch(()=>msgShow('보내지 못했어요. 잠시 뒤 다시 해 주세요.'))}
function msgBind(root){root.querySelectorAll('[data-freq]').forEach(b=>b.onclick=e=>{e.stopPropagation();msgSend(b.dataset.freq,'req',b.dataset.n);b.textContent='⭐ 신청 보냄';b.disabled=true});
  root.querySelectorAll('[data-qm]').forEach(b=>b.onclick=e=>{e.stopPropagation();msgSend(b.dataset.to,b.dataset.qm,b.dataset.n)});
  root.querySelectorAll('[data-fdel]').forEach(b=>b.onclick=e=>{e.stopPropagation();delFriend(b.dataset.fdel)});
  root.querySelectorAll('[data-blk]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!confirmBlk(b))return;addBlock(b.dataset.blk,b.dataset.n);const m=document.getElementById('ttkMsg');if(m&&m.contains(b))setTimeout(()=>m.classList.remove('on'),2500)});
  root.querySelectorAll('[data-unblk]').forEach(b=>b.onclick=e=>{e.stopPropagation();unBlock(b.dataset.unblk)})}
function confirmBlk(b){if(b.dataset.sure)return true;b.dataset.sure='1';b.textContent='🚫 한 번 더 누르면 차단';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='🚫 차단'}},4000);return false}
let msgT=0;
function msgShow(html,btns){let el=document.getElementById('ttkMsg');if(!el){el=document.createElement('div');el.id='ttkMsg';document.body.appendChild(el)}
  el.innerHTML=html+(btns?`<div class="r">${btns}</div>`:'');el.classList.add('on');clearTimeout(msgT);msgT=setTimeout(()=>el.classList.remove('on'),btns?9000:3500);
  const x=el.querySelector('.x');if(x)x.onclick=()=>el.classList.remove('on');return el}
function ding(){try{const C=new(window.AudioContext||window.webkitAudioContext)();[880,1175].forEach((f,i)=>{const o=C.createOscillator(),g=C.createGain();o.frequency.value=f;g.gain.setValueAtTime(.06,C.currentTime+i*.1);g.gain.exponentialRampToValueAtTime(.0001,C.currentTime+i*.1+.14);o.connect(g);g.connect(C.destination);o.start(C.currentTime+i*.1);o.stop(C.currentTime+i*.1+.15)})}catch(e){}}
function msgListen(D,db,uid){MSG.D=D;MSG.db=db;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{MSG.off=s.val()||0});
  let seen={};try{seen=JSON.parse(localStorage.getItem('ttkMsgSeen')||'{}')||{}}catch(e){}
  D.onValue(D.ref(db,'hockey/lobby/p'),s=>{const all=s.val()||{},now=Date.now()+MSG.off;
    for(const u in all){const v=all[u];if(u===uid||!v||!v.msg||v.msg.to!==uid||isBlocked(u))continue;const m=v.msg;if(seen[u]>=m.ts)continue;
      const age=now-m.ts,limit=m.k==='come'?864e5:m.k==='req'?3e5:12e4;seen[u]=m.ts;try{localStorage.setItem('ttkMsgSeen',JSON.stringify(seen))}catch(e){}
      if(age>limit||!QM[m.k])continue;v.n=okName(v.n);const n=esc(v.n||'친구');
      if(m.k!=='req'&&m.k!=='ok'&&!isFriend(u))continue; /* 친구가 아닌 사람의 말은 받지 않아요 */
      ding();try{navigator.vibrate&&navigator.vibrate([50,40,50])}catch(e){}
      if(m.k==='req'){if(isFriend(u)){continue}
        const el=msgShow(`⭐ <b>${n}</b>님이 친구 신청을 했어요.`,`<button class="y">수락</button><button class="x">거절</button><button data-blk="${esc(u)}" data-n="${n}" style="background:#5a2a3a">🚫 차단</button>`);msgBind(el);
        el.querySelector('.y').onclick=()=>{addFriend(u,v.n||'친구');msgSend(u,'ok',v.n);el.classList.remove('on');msgShow(`<b>${n}</b>님과 게임 친구가 됐어요! ⭐`)}}
      else if(m.k==='ok'){addFriend(u,v.n||'친구');msgShow(`⭐ <b>${n}</b>님과 게임 친구가 됐어요!`)}
      else{const g=m.g&&TITLES[m.g]?m.g:null;const go=g&&g!==page&&(m.k==='play'||m.k==='beat')?`<a href="${g}.html">▶ ${esc(TITLES[g])} 하러 가기</a>`:'';
        msgShow(`<b>${n}</b>: ${esc(QM[m.k])}${g&&(m.k==='play'||m.k==='beat')?`<br><small style="color:#b9c4dc">${esc(TITLES[g])}</small>`:''}`,`${go}${isFriend(u)?['hi','gg','play'].map(k=>`<button data-qm="${k}" data-to="${esc(u)}" data-n="${n}">${QM[k].replace(/ [^ ]+$/,'')}</button>`).join(''):''}<button class="x">닫기</button><button data-blk="${esc(u)}" data-n="${n}" style="background:#5a2a3a">🚫 차단</button>`);
        msgBind(document.getElementById('ttkMsg'))}}
    /* 친구 별명이 바뀌었으면 따라 바꿔요 */
    const fl=friends();let ch=false;for(const f of fl){const p=(PW.data||{})[f.u];const pn=p&&okName(p.n);if(pn&&pn!==f.n){f.n=pn;ch=true}}if(ch)saveFriends(fl);
  },()=>{})}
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
    api._rename=()=>{D.update(me,{n:api.nick}).catch(()=>{});D.update(D.ref(db,'hockey/lobby/p/'+user.uid),{n:api.nick}).catch(()=>{})};
    /* 정한 이름은 한 사람만: 이름 목록(hockey/names)에서 겹치는지 보고 내 칸에 적어요 */
    api._claim=n=>D.get(D.ref(db,'hockey/names/p')).then(s=>{const all=s.val()||{};for(const u in all)if(u!==user.uid&&all[u]&&all[u].n===n)return false;for(const u in PW.data)if(u!==user.uid&&okName(PW.data[u]&&PW.data[u].n)===n)return false;return D.set(D.ref(db,'hockey/names/p/'+user.uid),{n,t:Date.now()}).then(()=>true)});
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
    invListen(D,db,user.uid);
    msgListen(D,db,user.uid);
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
/* ---------- 고객 개선 요구 창: 고른 항목만 이름 없이 센다. 긴 글은 문의 페이지로 안내한다. 게임 중에는 절대 저절로 뜨지 않는다 ---------- */
(function(){
  var pg=(document.currentScript||{dataset:{}}).dataset.page||'',KEY='ttok-fb';
  var OPT=[['open','🚫 안 열리거나 멈춰요'],['slow','🐢 느리고 버벅거려요'],['ctrl','🕹️ 조작이 불편해요'],['rev','🔄 방향이 거꾸로예요'],['hard','😵 너무 어려워요'],['easy','🥱 너무 쉬워요'],['hide','🙈 화면이나 글자가 가려요'],['sound','🔇 소리가 이상해요'],['wrong','❌ 내용이 틀렸어요'],['bore','😐 재미가 없어요']];
  function gc(cb){if(window.goatcounter&&window.goatcounter.count)return cb(true);if(document.querySelector('script[src*="gc.zgo.at"]')){var n=0,i=setInterval(function(){if(window.goatcounter&&window.goatcounter.count){clearInterval(i);cb(true)}else if(++n>16){clearInterval(i);cb(false)}},150);return}
    window.goatcounter={no_onload:true};var s=document.createElement('script');s.async=true;s.dataset.goatcounter='https://ttokttokgame.goatcounter.com/count';s.src='https://gc.zgo.at/count.js';s.onload=function(){cb(!!(window.goatcounter&&window.goatcounter.count))};s.onerror=function(){cb(false)};document.head.appendChild(s)}
  function mk(t,cl,x){var e=document.createElement(t);if(cl)e.className=cl;if(x!=null)e.textContent=x;return e}
  function open(){if(document.getElementById('ttkFb'))return;var tt=window.TTK_TITLES||{},cur=tt[pg]?pg:'',back=document.activeElement,on={},sel=null;
    var st=mk('style');st.textContent='#ttkFb{position:fixed;inset:0;z-index:10020;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(10,14,40,.6);font:16px/1.5 "Noto Sans KR",system-ui,sans-serif}#ttkFb *{box-sizing:border-box;word-break:keep-all}#ttkFb .c{width:min(440px,100%);max-height:100%;overflow:auto;background:#fff;color:#16203a;border-radius:18px;padding:18px 16px}#ttkFb h2{margin:0 0 4px;font:400 25px Jua,sans-serif;color:#16203a}#ttkFb p{margin:0 0 10px;font-size:15px;color:#56627a}#ttkFb select{width:100%;min-height:46px;font:inherit;border:2px solid #c9d4ea;border-radius:10px;padding:6px 10px;margin:0 0 10px;background:#fff;color:#16203a}#ttkFb .o{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px}#ttkFb .o button{min-height:48px;border:2px solid #dbe3f2;background:#f6f9ff;color:#16203a;border-radius:12px;font:700 14px/1.35 "Noto Sans KR",sans-serif;padding:6px 8px;text-align:left;cursor:pointer;margin:0;box-shadow:none}#ttkFb .o button[aria-pressed=true]{background:#1f6fd0;border-color:#1f6fd0;color:#fff}#ttkFb .go,#ttkFb .ml,#ttkFb .x{display:block;width:100%;min-height:50px;border:0;border-radius:12px;font:400 18px/1.3 Jua,sans-serif;cursor:pointer;margin:8px 0 0;text-align:center;text-decoration:none;padding:12px;box-shadow:none}#ttkFb .go{background:#1f9a56;color:#fff}#ttkFb .go:disabled{background:#c3ccd9;cursor:default}#ttkFb .ml{background:#ffe9a8;color:#5a3f00}#ttkFb .x{background:#e9eef8;color:#33405e}#ttkFb button:focus-visible,#ttkFb a:focus-visible,#ttkFb select:focus-visible{outline:3px solid #ffb02e;outline-offset:2px}#ttkFb small{display:block;margin-top:10px;color:#6b7589;font-size:13px}';document.head.appendChild(st);
    var w=mk('div'),c=mk('div','c');w.id='ttkFb';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','고객 개선 요구');w.appendChild(c);
    function key(e){if(e.key==='Escape')close();e.stopPropagation()}function close(){w.remove();st.remove();if(back&&back.focus)back.focus()}w.addEventListener('keydown',key);
    function game(){return sel?sel.value:cur}function name(){return tt[game()]||'똑똑게임 전체'}function btn(cl,t,f){var b=mk('button',cl,t);b.type='button';b.onclick=f;return b}
    function ask(){var a=mk('a','ml','✉️ 글로 자세히 쓰기');a.href='about.html#contact';return a}
    c.appendChild(mk('h2','','📮 고객 개선 요구'));c.appendChild(mk('p','',(cur?'‘'+tt[cur]+'’에서 불편했던 점을 눌러 주세요.':'게임을 고르고 불편했던 점을 눌러 주세요.')+' 여러 개 골라도 돼요.'));
    if(!cur){sel=mk('select');sel.setAttribute('aria-label','게임 고르기');sel.appendChild(new Option('똑똑게임 전체 (첫 화면, 사이트)',''));Object.keys(tt).sort(function(a,b){return tt[a].localeCompare(tt[b],'ko')}).forEach(function(k){sel.appendChild(new Option(tt[k],k))});c.appendChild(sel)}
    var o=mk('div','o'),go=btn('go','보내기',send);go.disabled=true;OPT.forEach(function(q){var b=btn('',q[1],function(){on[q[0]]=!on[q[0]];b.setAttribute('aria-pressed',on[q[0]]?'true':'false');go.disabled=!OPT.some(function(z){return on[z[0]]})});b.setAttribute('aria-pressed','false');o.appendChild(b)});c.appendChild(o);
    function send(){go.disabled=true;go.textContent='보내는 중…';var g=game()||'home',n=name(),L=OPT.filter(function(q){return on[q[0]]}),day=new Date().toISOString().slice(0,10),s={};try{s=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}if(s.d!==day)s={d:day,k:{}};
      gc(function(ok){if(ok){L.forEach(function(q){var k=g+'/'+q[0];if(s.k[k])return;s.k[k]=1;window.goatcounter.count({path:'고객요구/'+g+'/'+q[0],title:'[고객요구] '+n+' - '+q[1].replace(/^\S+\s/,''),event:true})});try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
        c.innerHTML='';c.appendChild(mk('h2','',ok?'고맙습니다! 🙏':'보내지 못했어요'));c.appendChild(mk('p','',ok?'‘'+n+'’에 대한 의견을 보냈어요. 운영자가 보고 게임을 고칠 때 참고할게요.':'광고 차단 기능이 막았을 수 있어요. 문의 페이지로 알려 주세요.'));c.appendChild(ask());var x=btn('x','닫기',close);c.appendChild(x);x.focus()})}
    c.appendChild(go);c.appendChild(ask());c.appendChild(btn('x','닫기',close));c.appendChild(mk('small','','고른 항목은 이름 없이 개수만 모여요. 개인정보는 받지 않아요.'));w.onclick=function(e){if(e.target===w)close()};document.body.appendChild(w);(sel||o.firstChild).focus()}
  window.TTKfeedback=open;
  function add(){if(document.getElementById('ttkFbBtn'))return;var b=mk('button','','📮 고객 개선 요구');b.id='ttkFbBtn';b.type='button';b.style.cssText='display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px 20px;margin:14px auto 18px;border-radius:999px;border:2px solid #1f6fd0;background:#fff;color:#1f5aa8;font:700 16px "Noto Sans KR",system-ui,sans-serif;cursor:pointer;position:relative';b.onclick=open;var f=document.getElementById('ttkFam');if(f)f.after(b);else(document.querySelector('[data-fb]')||document.querySelector('footer')||document.querySelector('.page')||document.body).appendChild(b)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(add,0)});else setTimeout(add,0);
})();

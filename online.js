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
      D.onDisconnect(me).remove().then(()=>D.set(me,{g:page,t:Date.now()}));
    });
    D.onValue(D.ref(db,'presence'),s=>{setCount(s.exists()?Object.keys(s.val()).length:1);});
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
  /* 인기 순위 보기: {게임이름: 횟수} */
  api.watchPlays=function(cb){
    return D.onValue(D.ref(db,'plays'),s=>cb(s.val()||{}),()=>{});
  };
  document.dispatchEvent(new CustomEvent('ttk-api'));
}).catch(()=>{/* 인터넷이 막혀도 게임은 그대로 됨 */});
})();

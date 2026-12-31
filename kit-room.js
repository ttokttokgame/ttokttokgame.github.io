/* 각자 폰으로 같이 하기: 방 만들기, 부르기, 자동으로 만나기. 방 정보는 서버에 잠깐만 있고 나가면 지워져요
   Room(K,{pre,max,min,bots,emoji,call,hero,tips,begin(M),leave(),fresh}) */
window.Room=function(K,o){
const {$,esc,store,ov=$('ov'),S,au}=K,MAX=o.max,id=K.o.id;const EMO=o.emo||{hi:'안녕! 👋',more:'한판 더! 🎮',gg:'잘했어! 👍',wow:'와! 😮',ha:'으하하! 😆',ty:'고마워! 🙏'};
let be=null,room=null,pub=false,all={},my=null,M=null,solo=false,busy=false,on=false,fill=store.get('fill',true);const fin={},bub={},asked={};
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20),uid=()=>be&&!solo?be.uid:'me',now=()=>be&&!solo?be.now():Date.now()+(window.__skew||0),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const base=c=>'hockey/'+o.pre+c+'/p',mine=c=>D.ref(db,base(c)+'/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,base(c)))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const v=get();if(v)D.set(mine(c),v).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,base(c)),s=>cb(s.val()||{}))},
  update:(c,v)=>D.update(mine(c),v).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:v=>{if(v.rkq)D.onDisconnect(D.ref(db,'hockey/lobby/p/'+u+'/rkq')).remove();return D.update(lob,{n:nick(),...v}).catch(()=>{})}}}
const fresh=v=>v&&now()-(v.ts||0)<14000;
/* 들어온 차례대로. 맨 앞사람이 방장 */
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
async function enter(code,isPub){solo=false;pub=!!isPub;const f=Object.values(await be.read(code)).filter(v=>now()-(v.ts||0)<14000);if(f.length>=MAX)throw'full';room=code;all={};my={n:nick(),ts:now(),j:now(),pub:pub?1:0};if(f.some(v=>v.pub))pub=true;await be.join(code,()=>my,recv);try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function drop(){if(room&&be){be.leave(room);be.lob({rkq:null,rkinv:null})}room=null;all={};M=null;on=false;solo=false;o.leave&&o.leave();try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
const okM=m=>m&&typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&/^[a-z0-9]{3,16}$/.test(m.id)&&Array.isArray(m.p)&&m.p.length>=1&&m.p.length<=Math.max(MAX,o.full||0)&&m.p.every(p=>p&&typeof p.u==='string');
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){drop();K.note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(okM(m)&&!fin[m.id]&&(!M||m.at>M.at)&&now()<m.at+20000&&m.p.some(q=>q.u===uid()))begin({id:m.id,seed:m.seed,at:m.at,p:m.p.map((q,i)=>{const b=/^bot[0-9]$/.test(q.u);return{u:q.u,b:b?1:0,n:b?o.bots[i%o.bots.length]:nm0(q.n)}})});
  const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u)))bub[p.u]={k:q.k,t:q.t}}
 if(M&&on&&o.recv)o.recv();if(K.V==='room')drawRoom()}
setInterval(()=>{if(!room||!be||!my)return;my.ts=now();my.n=nick();be.update(room,{ts:my.ts,n:my.n});const ad=pub&&isHost()&&!on;if(ad)be.lob({rkq:{g:id,code:room,ts:my.ts,n:folks().length}});else if(my.ad)be.lob({rkq:null});my.ad=ad;if(K.V==='room')drawRoom()},4000);
function start(){const f=solo?[{u:'me',n:nick()}]:folks().slice(0,MAX),p=f.map(q=>({u:q.u,n:q.n}));const full=o.full||MAX;if(fill||solo||p.length<(o.min||2))while(p.length<(fill||solo?full:o.min||2))p.push({u:'bot'+p.length,n:o.bots[p.length%o.bots.length],b:1});
 const seed=Math.floor(Math.random()*4294967295),m={id:'w'+seed.toString(36)+p.length,seed,p,at:now()+(o.lead||1200)};if(solo)begin(m);else{my.m=m;be.update(room,{m});be.lob({rkq:null});begin(m)}}
function begin(m){if(M&&M.id===m.id)return;M=m;on=true;if(my){my.x={id:m.id};if(!solo&&room){my.pe=now()+280000;const u={pe:my.pe,x:my.x};if(!(my.m&&my.m.id===m.id)){my.m=null;u.m=null}be.update(room,u)}}else my=null;if(solo)my={x:{id:m.id}};view('play');o.begin(m)}
const me=()=>M?M.p.findIndex(p=>p.u===uid()):-1,here=k=>!!M.p[k]&&(!!M.p[k].b||solo||M.p[k].u===uid()||!!fresh(all[M.p[k].u]));
/* 로봇을 움직이고 판정을 맡는 사람: 표에서 맨 앞에 남아 있는 사람 */
const host=()=>{if(solo)return true;for(const p of M.p)if(!p.b&&(p.u===uid()||fresh(all[p.u])))return p.u===uid();return false},hostK=()=>{if(solo)return 0;for(let k=0;k<M.p.length;k++)if(!M.p[k].b&&(M.p[k].u===uid()||fresh(all[M.p[k].u])))return k;return-1};
/* k번 사람이 이번 판에 적어 둔 것. set은 내 칸에만 적어요 */
const data=k=>{if(!M||!M.p[k])return null;if(k===me())return my.x;const v=all[M.p[k].u];return v&&v.x&&v.x.id===M.id?v.x:null};
function set(v){if(!M||!my)return;const u={};for(const q in v){u['x/'+q]=v[q];let c=my.x;const a=q.split('/');for(let i=0;i<a.length-1;i++)c=c[a[i]]=c[a[i]]||{};if(v[q]==null)delete c[a[a.length-1]];else c[a[a.length-1]]=v[q]}if(!solo&&room&&be)be.update(room,u)}
/* ---------- 화면 ---------- */
function view(v){K.view(v);$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function drawMenu(){K.card(`<img class="hero" src="thumbs/${id}.webp" alt="${esc(K.o.title)}"><p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b red" id="mQuick" type="button">${o.quick||'⚡ 아무나 바로 하기'}</button><button class="b grn" id="mSolo" type="button">🤖 로봇이랑 하기</button><p class="st" id="nst"></p><div class="tipbox">${o.tips}</div>${o.menu?o.menu():''}`);
 $('mFriend').onclick=()=>make(false);$('mQuick').onclick=quick;$('mSolo').onclick=playSolo;bindNick();o.bindMenu&&o.bindMenu()}
function playSolo(){au();solo=true;room=null;M=null;start()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room&&my){my.n=n;be.update(room,{n})}}):K.note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();K.note('연결하는 중…');try{await net();await f()}catch(e){room=null;K.note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑 하기는 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(isPub){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),q=await be.read(c);if(!Object.values(q).some(fresh)){await enter(c,isPub);return}}throw 0})}
function quick(){return guard(async()=>{const L=await be.lobby(),a=[];for(const u in L){const v=L[u],q=v&&v.rkq;if(u!==be.uid&&q&&q.g===id&&/^[0-9]{5}$/.test(String(q.code))&&be.now()-q.ts<13000&&q.n<MAX&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(u)))a.push(q)}a.sort((p,q)=>q.n-p.n);for(const q of a){try{await enter(String(q.code),true);return}catch(e){}}await enter(code5(),true)})}
let sig='';
function drawRoom(force){const f=folks(),h=isHost(),n=f.length,others=f.filter(p=>p.u!==uid());let m2=null;for(const p of f)if(okM(p.v.m)&&!fin[p.v.m.id]&&now()<p.v.m.at+300000)m2=p.v.m;
 const wait=m2?!m2.p.some(p=>p.u===uid()):others.some(p=>typeof p.v.pe==='number'&&p.v.pe>now()+500),T=window.TTK||{},people=(T.people?T.people():[]).filter(p=>!f.some(q=>q.u===p.u)),fr=(T.friends?T.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map(p=>[p.u,p.n]),h,wait,people.map(p=>p.u+p.n),fr,fill,pub,Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const c0=ov.querySelector('.card'),top=c0?c0.scrollTop:0;
 const slot=k=>{const p=f[k];if(!p)return`<li class="em"><span>${fill&&k<(o.full||MAX)?'🤖 로봇':'빈자리'}</span></li>`;const nf=p.u!==uid()&&T.isFriend&&!T.isFriend(p.u);return`<li><img src="${K.av(k)}" alt=""><span>${k===0?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐ 친구 신청'}</button>`:p.u!==uid()?'<em>⭐ 친구</em>':''}</li>`};
 const onl=new Set(people.map(p=>p.u)),row=p=>`<li><span>${onl.has(p.u)?'🟢':'⚪'} ⭐ ${esc(p.n)}</span>${onl.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 K.card(`<h2>${pub?'⚡ 바로 하기 방':'👫 친구 방'} <small>${n}/${MAX}명</small></h2><ul class="slots">${Array.from({length:MAX},(_,k)=>slot(k)).join('')}</ul>
 ${wait?'<p class="st">지금 한 판 하는 중이에요. 끝나면 같이 시작해요!</p>':h?`<button class="b" id="go" type="button">▶ 시작!${n<2?' (로봇이랑)':''}</button><label class="ck"><input type="checkbox" id="fill" ${fill?'checked':''}> 빈자리는 로봇이 채우기</label>`:`<p class="st">👑 ${esc(f[0]?f[0].n:'')}님이 시작하면 바로 해요</p>`}
 <button class="b kk" id="kk" type="button">💬 카톡으로 친구 부르기</button><p class="st" id="nst"></p><h3>⭐ 내 게임 친구</h3><ul class="inv">${fr.sort((a,b)=>onl.has(b.u)-onl.has(a.u)).map(row).join('')||'<li class="none">아직 없어요. 카톡으로 불러 보세요. 같이 한 사람에게 친구 신청을 하면 여기에 남아요.</li>'}</ul>
 <p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p><button class="b gray" id="out" type="button">나가기</button>`);ov.querySelector('.card').scrollTop=top;
 if($('go'))$('go').onclick=()=>{au();start()};if($('fill'))$('fill').onchange=e=>{fill=e.target.checked;store.set('fill',fill);drawRoom()};$('out').onclick=drop;$('kk').onclick=kakao;bindNick();bindF()}
function ask1(k,ms){asked[k]=1;setTimeout(()=>{delete asked[k];if(K.V==='room')drawRoom()},ms)}
function bindF(){ov.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.fr,'req',b.dataset.n);b.disabled=true;b.textContent='신청함';ask1('f'+b.dataset.fr,60000)});
 ov.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ask1('i'+b.dataset.iv,15000);b.disabled=true;b.textContent='부르는 중…';be.lob({rkinv:{g:id,to:b.dataset.iv,code:room,ts:now()}})});
 ov.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.cm,'come',b.dataset.n);ask1('c'+b.dataset.cm,60000);b.disabled=true;b.textContent='보냈어요'})}
const kakao=()=>K.share(o.call,'https://ttokttokgame.com/'+id+'.html?room='+room);
/* 끝: rows=[{k,t}] 등수대로, title, tip */
function finish(q){if(!M||!on)return;const m=M,mk=me();on=false;fin[m.id]=1;if(!solo&&room&&my){my.m=null;my.pe=0;be.update(room,{m:null,pe:0})}const T=window.TTK||{};
 setTimeout(()=>{if(M!==m||on)return;const rows=(q.rows||[]).map((r,i)=>{const p=m.p[r.k],nf=!p.b&&r.k!==mk&&T.isFriend&&!T.isFriend(p.u);return`<li class="${r.k===mk?'me':''}"><b>${r.m!=null?r.m:['🥇','🥈','🥉'][i]||i+1}</b><img src="${K.av(r.k)}" alt=""><span>${esc(p.n)}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}">⭐ 친구</button>`:''}<i>${r.t||''}</i></li>`}).join('');
  const again=()=>{M=null;if(solo)start();else view('room')};K.end({title:q.title,html:(q.html||'')+(rows?`<ul class="fin">${rows}</ul>`:''),tip:q.tip,btns:solo?[['↻ 한 판 더',again],['👫 친구랑 하기',()=>{solo=false;M=null;my=null;view('menu');make(false)},'red'],['나가기',()=>{solo=false;M=null;my=null;view('menu')},'gray']]:[['🎮 한 판 더 (방으로)',again],['💬 친구 더 부르기',kakao,'kk'],['나가기',drop,'gray']],share:solo?q.share:null});$('emoBar').hidden=solo;bindF()},q.wait==null?1200:q.wait)}
/* 정해진 말 */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]=q;be.update(room,{q});S.tap()};
function bubble(k,X,Y){const q=bub[M.p[k].u];if(!q||now()-q.t>3000)return;const x=K.x;x.font='400 28px Jua,sans-serif';const w=x.measureText(EMO[q.k]).width+26,L=K.cl(X-w/2,4,K.W-w-4);K.rr(L,Y-26,w,48,18,'#fff');K.txt(EMO[q.k],L+w/2,Y-1,28,'#2b2350')}
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room&&be&&my){my.ts=now();be.update(room,{ts:my.ts})}});
const boot=()=>{view('menu');const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');if(rq.length===5)guard(()=>enter(rq,false));else if(iu)make(false).then(()=>{if(room){be.lob({rkinv:{g:id,to:iu,code:room,ts:now()}});K.note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}})};
return{get M(){return M},get solo(){return solo},get room(){return room},get on(){return on},now,me,here,host,hostK,data,set,finish,bubble,boot,start,playSolo,drop,name:k=>M.p[k].n,folks}};

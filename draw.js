/* 내 그림 맞혀 봐: 각자 폰으로 최대 6명. 방과 그림은 서버에 잠깐만 있고 나가면 지워져요 */
(function(){
const C=DrawCore,$=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAX=6,EMO={wow:'우와! 😍',lol:'이게 뭐야 ㅋㅋ',go:'빨리 그려! ⏰',hint:'힌트 줘! 🙏',gg:'잘 그렸다! 👍',ty:'고마워! 💛'};
const store={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem('draw-'+k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('draw-'+k,JSON.stringify(v))}catch(e){}}};
/* ---------- 소리 ---------- */
let AC=null,mute=store.get('mute',false),bgT=0,bgN=0;
function au(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume()}
function beep(f,d=.12,v=.1,type='triangle',w=0,to){if(!AC||mute)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const seq=(a,d,v,g)=>a.forEach((f,i)=>beep(f,d,v,'triangle',i*g));
const S={tap:()=>beep(620+Math.random()*80,.05,.07),key:()=>beep(520+Math.random()*160,.06,.08),no:()=>{beep(220,.12,.07,'square');beep(170,.16,.07,'square',.1)},ok:()=>seq([784,988,1175,1568],.18,.13,.07),oth:()=>seq([660,880],.1,.07,.08),cnt:()=>beep(880,.08,.08),turn:()=>seq([523,659,784],.14,.1,.09),show:()=>seq([392,523,659,784],.2,.1,.08),ht:()=>beep(900,.16,.09,'sine',0,1500),win:()=>seq([523,659,784,1047,784,1047,1319],.26,.13,.13)};
const MEL=[67,0,0,71,0,0,74,0,72,0,71,0,69,0,0,0,66,0,0,69,0,0,72,0,71,0,69,0,67,0,0,0],BAS=[43,50,43,50,42,50,42,50],hz=n=>440*2**((n-69)/12);
setInterval(()=>{if(!AC||mute||document.hidden||!M||!G||V!=='play'||G.ph!=='d')return;if(AC.currentTime<bgT-.1)return;if(bgT<AC.currentTime-.3)bgT=AC.currentTime+.05;const n=bgN++,w=bgT-AC.currentTime,f=G.at+C.DRAW-now()<12000;if(MEL[n%32])beep(hz(MEL[n%32]),.16,.018,'triangle',w);if(n%4===0)beep(hz(BAS[(n>>2)%8]),.2,.035,'sine',w);bgT+=f?.12:.17},60);
/* ---------- 그림쟁이 얼굴 여섯 ---------- */
const AN=['토끼','여우','곰','개구리','펭귄','병아리'],BR=['#ef4a5f','#2f6fe8','#38a85a','#ff8f2b','#8d56dd','#1aa7a0'];
function av(i,b){i=[0,1,2,3,4,5].includes(i)?i:0;const L='stroke="#2a2233" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"',c=['#fff','#ff9b45','#b57a48','#7ccc55','#3b4a6e','#ffd94a'][i];
 const ear=[`<ellipse cx="34" cy="22" rx="9" ry="21" fill="#fff" ${L}/><ellipse cx="66" cy="22" rx="9" ry="21" fill="#fff" ${L}/>`,`<path d="M20 46 20 14 44 32ZM80 46 80 14 56 32Z" fill="${c}" ${L}/>`,`<circle cx="24" cy="34" r="12" fill="${c}" ${L}/><circle cx="76" cy="34" r="12" fill="${c}" ${L}/>`,`<circle cx="33" cy="36" r="13" fill="${c}" ${L}/><circle cx="67" cy="36" r="13" fill="${c}" ${L}/>`,'',''][i];
 const eye=i===3?'<circle cx="33" cy="37" r="5" fill="#2a2233"/><circle cx="67" cy="37" r="5" fill="#2a2233"/>':'<circle cx="37" cy="59" r="5" fill="#2a2233"/><circle cx="63" cy="59" r="5" fill="#2a2233"/><circle cx="38.6" cy="57.4" r="1.6" fill="#fff"/><circle cx="64.6" cy="57.4" r="1.6" fill="#fff"/>';
 const mid=['<path d="M46 67h8l-4 4z" fill="#ff86b3"/><path d="M50 71q-4 6-9 3M50 71q4 6 9 3" fill="none" stroke="#2a2233" stroke-width="3" stroke-linecap="round"/>','<path d="M20 62q14 26 30 26t30-26q-16 0-30 10-14-10-30-10z" fill="#fff"/><circle cx="50" cy="71" r="5" fill="#2a2233"/>','<ellipse cx="50" cy="71" rx="13" ry="10" fill="#f0d2ae"/><circle cx="50" cy="67" r="4.5" fill="#2a2233"/><path d="M44 75q6 5 12 0" fill="none" stroke="#2a2233" stroke-width="3" stroke-linecap="round"/>','<path d="M34 68q16 14 32 0" fill="none" stroke="#2a2233" stroke-width="4" stroke-linecap="round"/>','<path d="M50 48q-24-4-24 16 2 24 24 24t24-24q0-20-24-16z" fill="#fff"/><circle cx="38" cy="60" r="4.6" fill="#2a2233"/><circle cx="62" cy="60" r="4.6" fill="#2a2233"/><path d="M43 67h14l-7 8z" fill="#ff8f2b"/>','<path d="M42 65h16l-8 9z" fill="#ff8f2b" stroke="#2a2233" stroke-width="3" stroke-linejoin="round"/>'][i];
 return`<svg viewBox="-2 -3 104 104" aria-hidden="true">${ear}<ellipse cx="50" cy="62" rx="35" ry="31" fill="${c}" ${L}/>${eye}${mid}<ellipse cx="27" cy="70" rx="5" ry="3.4" fill="#ff9aa9" opacity=".75"/><ellipse cx="73" cy="70" rx="5" ry="3.4" fill="#ff9aa9" opacity=".75"/><g ${i===3?'transform="translate(24 3) scale(.5 .62)"':''}><path d="M22 38Q24 16 54 15q28 2 27 17-1 7-13 6-20-4-46 0z" fill="${b||BR[i]}" ${L}/><path d="M54 15l3-8" ${L}/></g></svg>`}
const RB=`<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2a2233" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M50 26V12" /><circle cx="50" cy="10" r="5" fill="#ff5d6c"/><rect x="16" y="28" width="68" height="58" rx="16" fill="#a9c6e8"/><rect x="26" y="40" width="48" height="24" rx="10" fill="#233057"/><path d="M40 75h20"/></g><circle cx="39" cy="52" r="5" fill="#7dffe0"/><circle cx="61" cy="52" r="5" fill="#7dffe0"/></svg>`;
/* ---------- 접속 ---------- */
let be=null,room=null,all={},my=null,M=null,solo=false,busy=false;
const nm0=n=>window.TTK&&TTK.okName?TTK.okName(n)||'손님':String(n||'친구').slice(0,20);
const uid=()=>be&&!solo?be.uid:'me',now=()=>be&&!solo?be.now():Date.now(),nick=()=>window.TTK&&TTK.nick||'나';
async function net(){if(be)return be;if(window.__mockNet)return be=window.__mockNet;
 if(!window.TTK||!TTK.ready)await new Promise((ok,no)=>{const t=setTimeout(()=>no('timeout'),9000);document.addEventListener('ttk-ready',()=>{clearTimeout(t);ok()},{once:true})});
 const B='https://www.gstatic.com/firebasejs/10.12.2/',[A,D]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-database.js')]),db=D.getDatabase(A.getApp()),u=TTK.uid;let off=0,un=null,ucon=null;D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{off=s.val()||0});
 const mine=c=>D.ref(db,'hockey/dr'+c+'/p/'+u),lob=D.ref(db,'hockey/lobby/p/'+u);
 return be={uid:u,now:()=>Date.now()+off,read:async c=>(await D.get(D.ref(db,'hockey/dr'+c+'/p'))).val()||{},
  join:async(c,get,cb)=>{let first=true;ucon&&ucon();ucon=D.onValue(D.ref(db,'.info/connected'),s=>{if(s.val()!==true)return;if(first){first=false;return}const o=get();if(o)D.set(mine(c),o).catch(()=>{});D.onDisconnect(mine(c)).remove()});
   await D.set(mine(c),get());D.onDisconnect(mine(c)).remove();un&&un();un=D.onValue(D.ref(db,'hockey/dr'+c+'/p'),s=>cb(s.val()||{}))},
  update:(c,o)=>D.update(mine(c),o).catch(()=>{}),leave:c=>{un&&un();ucon&&ucon();un=ucon=null;D.remove(mine(c)).catch(()=>{})},
  lobby:async()=>(await D.get(D.ref(db,'hockey/lobby/p'))).val()||{},
  lob:o=>{return D.update(lob,{n:nick(),...o}).catch(()=>{})}}}

const fresh=v=>v&&now()-(v.ts||0)<14000;
function folks(){return Object.entries(all).filter(([u,v])=>u===uid()||fresh(v)).map(([u,v])=>({u,n:nm0(v.n),j:v.j||0,v})).sort((a,b)=>a.j-b.j||(a.u<b.u?-1:1))}
const isHost=()=>{const f=folks();return!!f.length&&f[0].u===uid()};
async function enter(code){solo=false;const old=await be.read(code);if(Object.values(old).filter(v=>now()-(v.ts||0)<14000).length>=MAX)throw'full';room=code;all={};my={n:nick(),ts:now(),j:now(),hr:myH};await be.join(code,()=>my,recv);try{history.replaceState(null,'','?room='+code)}catch(e){}view('room')}
function leave(){if(room&&be){be.leave(room);be.lob({dinv:null})}room=null;all={};stop();try{history.replaceState(null,'',location.pathname)}catch(e){}view('menu')}
function stop(){M=null;G=null;ended=false;setBusy(false)}
function put(o){if(solo||!room||!my)return;for(const k in o){if(k.startsWith('dw/')){my.dw=my.dw||{};if(o[k]==null)delete my.dw[k.slice(3)];else my.dw[k.slice(3)]=o[k]}else if(o[k]==null)delete my[k];else my[k]=o[k]}be.update(room,o)}
function okM(m){return m&&typeof m.at==='number'&&typeof m.seed==='number'&&typeof m.id==='string'&&Array.isArray(m.p)&&m.p.length>1&&m.p.length<=MAX&&m.p.every(p=>p&&typeof p.u==='string')&&[0,1].includes(m.bot)}
const bub={};
function recv(a){all=a;const f=folks();if(f.length>MAX&&f.findIndex(p=>p.u===uid())>=MAX){leave();note('방이 꽉 찼어요. 다른 방으로 들어가 주세요.');return}
 for(const p of f){const m=p.v.m;if(okM(m)&&(!M||m.at>M.at)&&now()<m.at+9000)begin({id:m.id,seed:m.seed,at:m.at,bot:m.bot,p:m.p.map(q=>({u:q.u,h:q.h,n:nm0(q.n)}))})}
 if(M&&!solo&&!ended){for(const p of f)if(p.u!==uid()&&p.v.id===M.id&&typeof p.v.gs==='string'){try{const g=JSON.parse(p.v.gs);if(okG(g)&&g[0]>G.q)take(g)}catch(e){}}ear()}
 for(const p of f){const q=p.v.q;if(q&&EMO[q.k]&&now()-q.t<4000&&!(window.TTK&&TTK.isBlocked&&TTK.isBlocked(p.u))&&(!bub[p.u]||bub[p.u].t!==q.t)){bub[p.u]={t:q.t};bubble(p.u,EMO[q.k])}}
 if(V==='room')drawRoom()}
const okG=g=>Array.isArray(g)&&g.length===8&&Number.isInteger(g[0])&&Number.isInteger(g[1])&&g[1]>=0&&g[1]<=T.length&&'pdre'.includes(g[2])&&g[3]>=-1&&g[3]<C.WORDS.length&&typeof g[4]==='number'&&[5,7].every(k=>Array.isArray(g[k])&&g[k].length===M.p.length&&g[k].every(Number.isFinite))&&Array.isArray(g[6]);
setInterval(()=>{if(!room||!be||!my)return;const o={ts:now(),n:nick()};if(M&&!ended)o.pe=now()+20000;put(o);if(V==='room')drawRoom()},4000);
/* ---------- 한 판 ---------- */
let myH=store.get('hero',0);if(![0,1,2,3,4,5].includes(myH))myH=0;
let G=null,T=[],mi=-1,ended=false,hostWas=false,ink=[],shown=0,dirty=true,inkRaw='',cur=null,col=0,wid=0,lastTx=0,comp=[],til=[],done=false,gal=[],lastS=-1,botSaid=[],botT=0,skipped=-1,okSeen=0,hinted=0;
const me=()=>M?M.p.findIndex(p=>p.u===uid()):-1,setBusy=b=>{if(window.TTK)TTK.busy=b},who=()=>G&&G.k<T.length?T[G.k]:-2,mine=()=>mi>=0&&who()===mi,away=u=>{const v=all[u];return u!==uid()&&(!fresh(v)||v.aw===1)};
function start(){const seed=Math.floor(Math.random()*4294967295),p=solo?[{u:'me',n:nick(),h:myH}]:folks().slice(0,MAX).map(q=>({u:q.u,n:q.n,h:q.v.hr||0}));if(!solo&&p.length<2)return;const m={id:seed.toString(36)+'d',seed,p,bot:solo||p.length<=3?1:0,at:now()+(solo?500:1500)};if(!solo)put({m,id:m.id,gs:null,pk:null,ok:null,ht:null,dw:null,dk:null,aw:null,pe:now()+60000});begin(m)}
function begin(m){if(M&&M.id===m.id)return;M=m;mi=me();T=C.turns(m.p.length,!!m.bot,solo);G={q:0,k:0,ph:'p',w:-1,at:m.at,sc:m.p.map(()=>0),ok:[],ga:m.p.map(()=>0)};ended=false;hostWas=false;gal=[];skipped=-1;setBusy(true);if(!solo)put({id:m.id,gs:null,pk:null,ok:null,ht:null,dw:null,dk:null,pe:now()+60000});view('play');phase('')}
const pack=()=>JSON.stringify([G.q,G.k,G.ph,G.w,G.at,G.sc,G.ok,G.ga]);
function take(g){const o=G.ph+G.k;G={q:g[0],k:g[1],ph:g[2],w:g[3],at:g[4],sc:g[5],ok:g[6].filter(a=>Array.isArray(a)&&a.length===2),ga:g[7]};if(G.ph+G.k!==o)phase(o);else strip()}
function post(ch,at){const o=G.ph+G.k;Object.assign(G,ch);G.q++;if(at!==false)G.at=now();if(!solo)put({gs:pack()});if(G.ph+G.k!==o)phase(o);else strip()}
/* 방에서 맨 앞사람이 차례를 넘겨요. 나가거나 화면을 끄면 다음 사람이 이어받아요 */
const simHost=()=>{if(solo)return true;if(document.hidden)return false;const f=folks().filter(p=>M.p.some(q=>q.u===p.u)&&!(p.u!==uid()&&p.v.aw===1));return!!f.length&&f[0].u===uid()};
function words(k){return C.choices(M.seed,k,T[k],solo)}
function next(){const k=G.k+1;if(k>=T.length)post({ph:'e',k});else post({ph:'p',k,w:-1,ok:[],ga:M.p.map(()=>0)})}
function host(){const t=now(),d=who(),e=t-G.at;if(G.ph==='p'){if(t<M.at)return;const cs=words(G.k);if(d<0){if(e>1700)post({ph:'d',w:C.ID[cs[0]]});return}if(!solo&&away(M.p[d].u)){if(e>4000)next();return}
  let c=-1;const v=solo||d===mi?(my&&my.pk):(all[M.p[d].u]||{}).pk;if(typeof v==='string'){const a=v.split(',').map(Number);if(a[0]===G.k&&[0,1,2].includes(a[1]))c=a[1]}if(c<0&&e>C.PICK+1200)c=0;if(c>=0)post({ph:'d',w:C.ID[cs[c]]})}
 else if(G.ph==='d'){let ch=false;if(!solo)M.p.forEach((p,i)=>{if(i===d||G.ok.some(o=>o[0]===i))return;const v=i===mi?my&&my.ok:(all[p.u]||{}).ok;if(typeof v!=='string')return;const a=v.split(',').map(Number);if(a[0]===G.k&&a[1]>=0&&a[1]<=C.DRAW+3000){G.ok.push([i,a[1]]);ch=true}});
  if(ch){okT=t;post({},false)}const g=solo?[d<0?0:-1]:M.p.map((p,i)=>i).filter(i=>i!==d&&!away(M.p[i].u)),full=g.length&&g.every(i=>G.ok.some(o=>o[0]===i));
  if(full&&t-okT>1000||e>C.DRAW+(solo?0:700)||skipped===G.k||!solo&&d>=0&&away(M.p[d].u)&&e>6000){const ga=M.p.map(()=>0);G.ok.slice().sort((a,b)=>a[1]-b[1]).forEach((o,r)=>{if(o[0]>=0)ga[o[0]]+=C.pts(o[1],r);if(d>=0)ga[d]+=solo?C.pts(o[1],0):25});post({ph:'r',ga,sc:G.sc.map((s,i)=>s+ga[i])})}}
 else if(G.ph==='r'&&e>C.SHOW){if(d>=0&&!solo){let n=0;M.p.forEach((p,i)=>{if(i!==d&&(i===mi?my.ht:(all[p.u]||{}).ht)===G.k+1)n++});if(n){G.sc=G.sc.slice();G.sc[d]+=n*5}}next()}}
let okT=0;
/* 친구가 그리는 선 받아 오기 */
function ear(){const d=who();if(!G||G.ph==='p'||d<0||d===mi||!M.p[d])return;const v=all[M.p[d].u];if(!v||v.dk!==G.k||!v.dw){if(v&&v.dk===G.k&&ink.length){ink=[];inkRaw='';shown=0;dirty=true}return}const K=Object.keys(v.dw).filter(k=>/^s\d{1,3}$/.test(k)).sort((a,b)=>a.slice(1)-b.slice(1)),r=K.map(k=>v.dw[k]).join('|');if(r===inkRaw)return;inkRaw=r;ink=K.slice(0,500).map(k=>C.unpack(v.dw[k])).filter(Boolean);shown=Math.min(shown,ink.reduce((s,a)=>s+a.p.length,0));dirty=true}
/* ---------- 종이 ---------- */
const pc=$('pp'),x=pc.getContext('2d'),Z=960/C.GR;
function draw(g,z,I,n){g.lineCap=g.lineJoin='round';for(const s of I){if(n<=0)break;const p=s.p,m=Math.min(p.length,Math.floor(n));n-=p.length;g.strokeStyle=g.fillStyle=C.COL[s.c];g.lineWidth=C.WID[s.w]*z;if(m<3){g.beginPath();g.arc(p[0][0]*z,p[0][1]*z,C.WID[s.w]*z/2,0,7);g.fill();if(m<2)continue}g.beginPath();g.moveTo(p[0][0]*z,p[0][1]*z);for(let i=1;i<m-1;i++)g.quadraticCurveTo(p[i][0]*z,p[i][1]*z,(p[i][0]+p[i+1][0])/2*z,(p[i][1]+p[i+1][1])/2*z);g.lineTo(p[m-1][0]*z,p[m-1][1]*z);g.stroke()}}
function paint(){dirty=false;x.fillStyle='#fff';x.fillRect(0,0,960,960);draw(x,Z,ink,mine()?1e9:shown)}
function snap(){const c=document.createElement('canvas');c.width=c.height=480;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,480,480);draw(g,480/C.GR,ink,1e9);return c.toDataURL('image/png')}
let pid=null,seen=0;
const pos=e=>{const r=pc.getBoundingClientRect(),f=v=>Math.max(0,Math.min(C.GR,Math.round(v*C.GR)));return[f((e.clientX-r.left)/r.width),f((e.clientY-r.top)/r.height)]};
const canDraw=()=>V==='play'&&G&&G.ph==='d'&&mine();
pc.addEventListener('pointerdown',e=>{e.preventDefault();au();if(!canDraw()||pid!=null||ink.length>=400)return;pid=e.pointerId;try{pc.setPointerCapture(pid)}catch(_){}cur={c:col,w:col===1?Math.min(2,wid+1):wid,p:[pos(e)]};ink.push(cur);dirty=true});
pc.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!cur)return;const L=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const q of L.length?L:[e]){const p=pos(q),a=cur.p[cur.p.length-1];if(Math.hypot(p[0]-a[0],p[1]-a[1])<5)continue;cur.p.push(p);if(cur.p.length>800){send(true);cur={c:cur.c,w:cur.w,p:[p]};ink.push(cur)}}dirty=true;send()});
const up=e=>{if(e.pointerId!==pid)return;pid=null;if(cur){send(true);cur=null}};pc.addEventListener('pointerup',up);pc.addEventListener('pointercancel',up);pc.addEventListener('contextmenu',e=>e.preventDefault());
function send(f){if(solo||!cur)return;const q=performance.now();if(!f&&q-lastTx<120)return;lastTx=q;const s=C.pack(cur);if(s.length<=4200)put({['dw/s'+(ink.length-1)]:s});else{/* 아주 긴 선은 둘로 */const h=cur.p.length>>1,b={c:cur.c,w:cur.w,p:cur.p.slice(h)};cur.p=cur.p.slice(0,h+1);put({['dw/s'+(ink.length-1)]:C.pack(cur)});ink.push(b);put({['dw/s'+(ink.length-1)]:C.pack(b)});if(!f)cur=b}}
function undo(){if(!canDraw()||!ink.length||cur)return;ink.pop();dirty=true;S.tap();put({['dw/s'+ink.length]:null})}
function wipe(){if(!canDraw()||cur)return;ink=[];dirty=true;S.tap();put({dw:null})}
/* ---------- 화면 조각 ---------- */
const nm=s=>{const a=String(s).trim().split(' ').pop();return a.length>5?a.slice(0,4)+'…':a},wd=()=>C.WORDS[G.w]||'',U=()=>{const w=$('stage')&&$('stage').clientWidth;if(w)$('stage').style.setProperty('--u',w/100+'px')};
new ResizeObserver(U).observe($('stage'));U();
function strip(){if(!M||!G)return;const d=who(),bot=M.bot||solo;const one=(i,sv,n,c,sc,ga)=>`<div class="pp ${c}" data-i="${i}">${ga?`<u>+${ga}</u>`:''}${sv}<b>${esc(n)}</b>${sc==null?'':sc+'점'}</div>`;
 $('pl').innerHTML=M.p.map((p,i)=>one(i,av(p.h,BR[i]),i===mi?'나':nm(p.n),(i===d?'dr ':'')+(G.ok.some(o=>o[0]===i)?'ok ':'')+(i===mi?'me ':'')+(!solo&&away(p.u)?'aw':''),G.sc[i],G.ph==='r'?G.ga[i]:0)).join('')+(bot?one(-1,RB,'로봇',(d<0&&G.ph!=='e'?'dr ':'')+(G.ok.some(o=>o[0]===-1)?'ok':''),null,0):'')}
function bubble(u,s){if(V!=='play'||!M)return;const i=u===-1?-1:M.p.findIndex(p=>p.u===u),e=$('pl').querySelector(`[data-i="${i}"]`);if(!e)return;e.querySelectorAll('s').forEach(q=>q.remove());const b=document.createElement('s');b.textContent=s;e.appendChild(b);/* 화면 밖으로 나가지 않게 */const r=b.getBoundingClientRect(),q=$('stage').getBoundingClientRect(),dx=Math.max(q.left+4-r.left,0)||Math.min(q.right-4-r.right,0);if(dx)b.style.marginLeft=dx+'px';setTimeout(()=>b.remove(),2600)}
function say(s,c){const e=$('say');e.textContent=s;e.style.color=c||'#ffcf2e';e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function slots(){const e=$('sl');if(!G||G.ph==='p'){e.className='';e.innerHTML='';return}const w=[...wd()],show=mine()||mi<0||done||G.ph==='r';e.className=(w.length>5?'sm ':'')+(show&&!mine()?'ok':'');
 if(mine()&&G.ph==='d'){e.innerHTML=`<span><em>${esc(wd())}</em> 그리기</span>`;return}const t=now()-G.at;e.innerHTML=w.map((c,i)=>{if(show)return`<i class="on">${c}</i>`;if(comp[i]!=null)return`<i class="on">${til[comp[i]]}</i>`;if(i===0&&w.length>1&&t>45000)return`<i class="ht">${c}</i>`;if(i===0&&t>30000||w.length>2&&i===w.length-1&&t>45000)return`<i class="ht">${C.cho(c)}</i>`;return'<i></i>'}).join('')}
function tiles(){const e=$('bt');e.innerHTML=`<div class="tl ${til.length>10?'six':''}">${til.map((c,i)=>`<button type="button" data-t="${i}" class="${comp.includes(i)?'u':''}">${c}</button>`).join('')}</div>`}
function tools(){$('bt').innerHTML=`<div class="dw">${C.COL.map((c,i)=>`<button type="button" data-c="${i}" class="${i===col?'on':''}" style="background:${c}" aria-label="${i===1?'지우개':'색 '+(i+1)}">${i===1?'지우개':''}</button>${i===5?`<button type="button" class="wd" data-w="1" aria-label="굵기 바꾸기">${C.WID.map((w,k)=>`<i style="width:calc(var(--u)*${[2,3.6,5.6][k]});height:calc(var(--u)*${[2,3.6,5.6][k]});opacity:${k===wid?1:.18}"></i>`).join('')}</button><button type="button" data-un="1"><span>↶</span>되돌리기</button>`:''}`).join('')}<button type="button" data-cl="1" style="grid-column:span 2">🗑️ 모두 지우기</button></div>`}
$('bt').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||V!=='play'||!G)return;e.preventDefault();au();const D=b.dataset;
 if(D.t!=null)tap(+D.t);else if(D.c!=null){col=+D.c;S.tap();tools()}else if(D.w){wid=(wid+1)%3;S.tap();tools()}else if(D.un)undo();else if(D.cl)wipe();else if(D.ht&&!b.disabled){b.disabled=true;b.innerHTML='<span>❤️</span>하트 줬어요';S.ht();put({ht:G.k+1});hearts(3)}});
$('sl').addEventListener('pointerdown',()=>{if(comp.length&&!done&&!lock){comp.pop();S.tap();slots();tiles()}});
let lock=false,miss=0;
function tap(i){if(done||lock||!G||G.ph!=='d'||mine()||mi<0)return;const w=[...wd()],k=comp.indexOf(i);if(k>=0)comp.splice(k,1);else if(comp.length<w.length)comp.push(i);S.key();slots();tiles();if(comp.length<w.length)return;
 if(comp.map(j=>til[j]).join('')===wd()){const ms=Math.max(0,Math.round(now()-G.at));done=true;S.ok();try{navigator.vibrate&&navigator.vibrate([30,40,60])}catch(e){}say('정답!','#7dffab');if(solo){G.ok.push([0,ms]);okT=now();strip()}else{put({ok:G.k+','+ms});if(simHost())host();const e=$('pl').querySelector(`[data-i="${mi}"]`);if(e)e.classList.add('ok')}slots();bottom();return}
 lock=true;miss++;S.no();$('sl').classList.add('no');const id=M.id,g=G.k;setTimeout(()=>{lock=false;if(!M||M.id!==id||G.k!==g||done)return;comp=[];$('sl').classList.remove('no');slots();tiles()},Math.min(4000,450*2**Math.max(0,miss-1)))}
function bottom(){const e=$('bt');if(G.ph==='p')e.innerHTML='';else if(G.ph==='d'){if(mine())tools();else if(mi<0)e.innerHTML='<div class="wt">구경하는 중이에요</div>';else if(done){const o=!solo&&M.p.length>2;e.innerHTML=`<div class="wt">🎉 맞혔어요!${o?'<br>다른 친구를 기다려요':''}</div>`}else tiles()}
 else if(G.ph==='r'){const d=who(),n=G.ok.length,ht=!solo&&d>=0&&d!==mi&&mi>=0;e.innerHTML=`<div class="rv"><div>정답은<big>${esc(wd())}</big>${n?(solo?(d<0?'잘 맞혔어요!':'로봇이 알아봤어요!'):n+'명이 맞혔어요'):skipped===G.k?'그림을 넘겼어요':(solo&&d>=0?'로봇이 못 알아봤어요':'아무도 못 맞혔어요')}</div>${ht?'<button type="button" data-ht="1"><span>🤍</span>그림이 좋으면<br>하트!</button>':''}</div>`}}
function hearts(n){for(let i=0;i<n;i++){const s=document.createElement('span');s.textContent='❤️';s.style.left=15+Math.random()*70+'%';s.style.animationDelay=i*.12+'s';$('hts').appendChild(s);setTimeout(()=>s.remove(),2300)}}
/* 단계가 바뀔 때 */
function phase(old){const d=who(),mid=$('mid');comp=[];lock=false;miss=0;lastS=-1;mid.classList.remove('on');$('skip').hidden=true;const nd=d<0?'로봇':d===mi?'나':esc(M.p[d]?M.p[d].n:'');
 $('rd').innerHTML=`${Math.min(G.k+1,T.length)}/${T.length}<br>장`;
 if(G.ph==='p'){ink=[];inkRaw='';shown=0;cur=null;pid=null;dirty=true;done=false;okSeen=0;htSeen=0;botSaid=[];botT=0;col=0;wid=0;hinted=0;$('hts').innerHTML='';mid.classList.add('on');if(d===mi&&mi>=0){my=my||{};delete my.pk;put({dw:null,dk:G.k,pk:null,ok:null});S.turn();mid.innerHTML=`<div>내가 그릴 차례!</div>${words(G.k).map((w,i)=>`<button type="button" data-p="${i}">${esc(w)}</button>`).join('')}<small>하나를 골라요. 친구에게 말하면 안 돼요!</small>`.replace('친구에게 말하면 안 돼요!',solo?'로봇이 맞혀 줄 거예요!':'친구에게 말하면 안 돼요!')}
  else{put({ok:null});mid.innerHTML=`${d<0?RB:av(M.p[d].h,BR[d])}<div>${nd}${d<0?'이':'님이'}<br>${d<0?'그릴 준비를 해요':'낱말을 고르고 있어요'}</div><small>글자판을 눌러 맞혀요</small>`}}
 else if(G.ph==='d'){if(old[0]!=='p'){ink=[];inkRaw='';shown=0;done=false}til=C.tiles(wd(),M.seed%100000+G.k);if(d<0)ink=C.strokes(wd());S.turn();say(mine()?'그려요!':'뭘까요?','#ffcf2e');$('skip').hidden=!(d>=0&&(solo?true:isHost()));$('skip').textContent=d===mi?'그만 그리기':'이 그림 넘기기';if(!solo)ear()}
 else if(G.ph==='r'){done=true;cur=null;pid=null;shown=1e9;dirty=true;if(ink.length||d<0)gal.push({w:wd(),n:d<0?'로봇':M.p[d].n,me:d===mi,im:snap(),ok:G.ok.length});S.show();if(!solo&&mi>=0)put({ht:null})}
 else if(G.ph==='e'){finish();return}
 strip();slots();bottom()}
$('mid').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!G||G.ph!=='p'||!mine())return;au();S.tap();const v=G.k+','+b.dataset.p;my=my||{};my.pk=v;put({pk:v});$('mid').innerHTML='<div>좋아요!</div>'});
$('skip').onclick=()=>{if(!G||G.ph!=='d')return;au();skipped=G.k;if(simHost())host()};
let htSeen=0;
/* 로봇이 내 그림을 보고 말하기 */
function botLook(t){if(!solo||!mine()||G.ph!=='d'||G.ok.length||cur&&cur.p.length<4||!ink.length)return;if(t<botT)return;const n=ink.reduce((s,a)=>s+a.p.length,0);if(n<8)return;botT=t+2300+Math.random()*900;const L=C.guess(ink).filter(w=>!botSaid.includes(w)).slice(0,1);if(!L.length)return;const w=L[0];botSaid.push(w);if(w===wd()){bubble(-1,w+'!');S.ok();say('맞혔다!','#7dffab');G.ok.push([-1,Math.round(now()-G.at)]);okT=now();strip();setTimeout(()=>bubble(-1,w+'!'),30)}else{bubble(-1,['혹시… ','음, ','아하! ','이거 '][botSaid.length%4]+w+'?');beep(360,.09,.05,'square');beep(460,.09,.04,'square',.09)}}
/* ---------- 매 순간 ---------- */
let lt=performance.now();
function frame(q){requestAnimationFrame(frame);const dt=Math.min(.1,(q-lt)/1000);lt=q;if(V!=='play'||!M||!G||document.hidden)return;tick(dt)}
function tick(dt){const t=now(),d=who();if(simHost()&&G.ph!=='e'){if(!hostWas){hostWas=true;if(!solo)put({gs:pack()})}host()}else hostWas=false;if(!G||!M||G.ph==='e')return;
 if(G.ph!=='p'&&!mine()){const P=ink.reduce((s,a)=>s+a.p.length,0),o=shown;if(G.ph==='r')shown=1e9;else if(d<0)shown=P*Math.min(1,(t-G.at-600)/Math.min(20000,7000+P*45));else shown=Math.min(P,shown+dt*Math.max(50,(P-shown)*5));if(shown!==o)dirty=true}
 if(dirty)paint();botLook(t);
 const len={p:C.PICK,d:C.DRAW,r:C.SHOW}[G.ph],l=Math.max(0,len-(t-G.at)),s=Math.ceil(l/1000);if(s!==lastS){lastS=s;const e=$('tm');e.textContent=t<M.at?'…':s;e.style.setProperty('--tp',l/len*100+'%');e.style.setProperty('--tc',l<10000&&G.ph==='d'?'#ee3b3b':'#38a85a');e.classList.toggle('hot',G.ph==='d'&&s<=10&&s>0);if(G.ph==='d'&&s<=5&&s>0)S.cnt();if(G.ph==='d'&&!done&&!mine()&&(s===30||s===15)){slots();beep(700,.12,.06)}}
 if(!solo&&G.ph==='d'&&G.ok.length>okSeen){for(const o of G.ok.slice(okSeen))if(o[0]!==mi&&M.p[o[0]]){S.oth();bubble(M.p[o[0]].u,'맞혔다!')}okSeen=G.ok.length}
 if(!solo&&G.ph==='r'){let n=0;for(const p of M.p)if(p.u!==uid()&&(all[p.u]||{}).ht===G.k+1)n++;if(n>htSeen){hearts((n-htSeen)*3);S.ht();htSeen=n}}}
document.addEventListener('visibilitychange',()=>{if(!room||!be||!my)return;if(document.hidden){put(hostWas&&G?{gs:pack(),aw:1}:{aw:1});hostWas=false}else{lt=performance.now();setTimeout(()=>put({aw:null,ts:now()}),350)}});
/* ---------- 첫 화면 · 방 · 결과 ---------- */
let V='menu';const ov=$('ov');
function view(v){V=v;ov.classList.toggle('on',v!=='play');$('play').style.visibility=v==='play'?'visible':'hidden';document.body.classList.toggle('ptPlay',v==='play');$('emoBar').hidden=v!=='play'||solo;if(v==='menu')drawMenu();if(v==='room')drawRoom(true)}
function note(s){const e=$('nst');if(e)e.textContent=s||''}
const heroes=()=>`<div class="hs">${AN.map((n,i)=>`<button type="button" data-h="${i}" class="${i===myH?'on':''}">${av(i)}<b>${n}</b></button>`).join('')}</div>`;
function bindH(re){ov.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{au();S.tap();myH=+b.dataset.h;store.set('hero',myH);if(room)put({hr:myH});re()})}
function drawMenu(){ov.innerHTML=`<div class="card"><h2>🎨 내 그림 맞혀 봐</h2><p>한 명이 쓱쓱 그리면<br>친구들이 각자 폰으로 맞혀요.</p>${heroes()}
<button class="b" id="mFriend" type="button">👫 친구랑 하기</button><button class="b gray" id="mSolo" type="button">🤖 로봇이랑 하기</button><p class="st" id="nst"></p>
<p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p>
<div class="tipbox">✏️ 내 차례에는 낱말을 골라 <b>60초</b> 동안 그려요.<br>🔤 맞힐 때는 아래 <b>글자판</b>을 눌러요.<br>🖼️ 끝나면 그림 <b>전시회</b>가 열려요.${best?`<br>🏆 로봇이랑 최고 점수 <b>${best}점</b>`:''}</div></div>`;
 bindH(()=>{const t=ov.querySelector('.card').scrollTop;drawMenu();ov.querySelector('.card').scrollTop=t});$('mFriend').onclick=make;$('mSolo').onclick=()=>{au();solo=true;room=null;my={};start()};bindNick()}
function bindNick(){const b=$('nkB');if(b)b.onclick=()=>window.TTK&&TTK.nickUI?TTK.nickUI(n=>{const e=$('nkN');if(e)e.textContent=n;if(room)put({n})}):note('아직 연결 중이에요.')}
async function guard(f){if(busy)return;busy=true;au();note('연결하는 중…');try{solo=false;await net();await f()}catch(e){room=null;note(e==='full'?'방이 꽉 찼어요. 다른 방으로 들어가 주세요.':'연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 로봇이랑은 바로 할 수 있어요.')}busy=false}
const code5=()=>String(10000+Math.floor(Math.random()*90000));
function make(){return guard(async()=>{for(let k=0;k<5;k++){const c=code5(),o=await be.read(c);if(!Object.values(o).some(fresh)){await enter(c);return}}throw 0})}
let sig='';const asked={};
function drawRoom(force){const f=folks(),h=isHost(),n=f.length;let m2=null;for(const p of f)if(okM(p.v.m)&&typeof p.v.pe==='number'&&p.v.pe>now())m2=p.v.m;const wait=f.some(p=>p.u!==uid()&&typeof p.v.pe==='number'&&p.v.pe>now()+500)&&m2;
 const people=window.TTK&&TTK.people?TTK.people():[],on=new Set(people.map(p=>p.u)),fr=(window.TTK&&TTK.friends?TTK.friends():[]).filter(p=>!f.some(q=>q.u===p.u));
 const s=JSON.stringify([f.map(p=>[p.u,p.n,p.v.hr]),myH,h,!!wait,fr.map(p=>[p.u,p.n,on.has(p.u)]),Object.keys(asked)]);if(!force&&s===sig)return;sig=s;const top=ov.querySelector('.card')?ov.querySelector('.card').scrollTop:0;
 const li=(p,i)=>{if(!p)return'<li class="em"><span>빈자리</span></li>';const nf=p.u!==uid()&&window.TTK&&TTK.isFriend&&!TTK.isFriend(p.u);return`<li>${av(p.v.hr,BR[i])}<span>${i===0?'👑 ':''}${esc(p.n)}${p.u===uid()?' (나)':''}</span>${nf?`<button type="button" data-fr="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['f'+p.u]?'disabled':''}>${asked['f'+p.u]?'신청함':'⭐ 친구 신청'}</button>`:''}</li>`};
 const row=p=>`<li><span>${on.has(p.u)?'🟢':'⚪'} ⭐ ${esc(p.n)}</span>${on.has(p.u)?`<button type="button" data-iv="${esc(p.u)}" ${asked['i'+p.u]?'disabled':''}>${asked['i'+p.u]?'부르는 중…':'👋 부르기'}</button>`:`<button type="button" data-cm="${esc(p.u)}" data-n="${esc(p.n)}" ${asked['c'+p.u]?'disabled':''}>${asked['c'+p.u]?'보냈어요':'📣 들어와! 조르기'}</button>`}</li>`;
 ov.innerHTML=`<div class="card room"><h2>👫 친구 방 <small>${n}/${MAX}명</small></h2><ul class="slots">${Array.from({length:Math.max(2,Math.min(MAX,n+1))},(_,i)=>li(f[i],i)).join('')}</ul>
 ${wait?'<p class="st">지금 한 판 하는 중이에요. 끝나면 같이 시작해요!</p>':h?`<button class="b" id="go" type="button" ${n<2?'disabled style="opacity:.45"':''}>${n<2?'친구가 오면 시작해요':'▶ 시작!'}</button>${n>1&&n<4?'<p class="mini">셋보다 적어서 로봇도 끼어 그려 줘요</p>'.replace('셋보다 적어서','사람이 적어서'):''}`:`<p class="st">👑 ${esc(f[0]?f[0].n:'')}님이 시작하면 바로 해요</p>`}
 <button class="b kk" id="kk" type="button">💬 카톡으로 친구 부르기</button><p class="st" id="nst"></p>${heroes()}
 <h3>⭐ 게임 친구</h3><ul class="inv">${fr.sort((a,b)=>on.has(b.u)-on.has(a.u)).map(row).join('')||'<li class="none">그림을 같이 보는 놀이라서 아는 사람만 부를 수 있어요. 카톡으로 불러 보세요.</li>'}</ul>
 <p class="nk">내 이름 <b id="nkN">${esc(nick())}</b> <button type="button" id="nkB">✏️ 이름 정하기</button></p><button class="b gray" id="out" type="button">나가기</button></div>`;ov.querySelector('.card').scrollTop=top;
 if($('go'))$('go').onclick=()=>{au();start()};bindH(()=>{all={...all,[uid()]:{...(all[uid()]||{}),...my}};drawRoom(true)});$('out').onclick=leave;$('kk').onclick=kakao;bindNick();bindF(ov)}
function ask1(k,ms){asked[k]=1;setTimeout(()=>{delete asked[k];if(V==='room')drawRoom()},ms)}
function bindF(r){r.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.fr,'req',b.dataset.n);b.disabled=true;b.textContent='신청함';ask1('f'+b.dataset.fr,60000)});r.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{ask1('i'+b.dataset.iv,15000);b.disabled=true;b.textContent='부르는 중…';invite(b.dataset.iv)});r.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{TTK.sendMsg(b.dataset.cm,'come',b.dataset.n);ask1('c'+b.dataset.cm,60000);b.disabled=true;b.textContent='보냈어요'})}
const invite=u=>be.lob({dinv:{to:u,code:room,ts:now()}});
async function kakao(){const url='https://ttokttokgame.com/draw.html?room='+room,t='내 그림 맞혀 봐! 🎨 누르면 바로 내 방으로 들어와요';try{if(navigator.share){await navigator.share({title:'내 그림 맞혀 봐',text:t,url});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+url);note('주소를 복사했어요. 카톡에 붙여넣어 보내 주세요.')}catch(e){note('주소창의 주소를 복사해서 보내 주세요.')}}
/* 그림 저장: 정답을 적은 액자로 */
async function save(g){const im=new Image();im.src=g.im;await im.decode().catch(()=>{});const c=document.createElement('canvas');c.width=720;c.height=860;const q=c.getContext('2d');q.fillStyle='#ffd9a0';q.fillRect(0,0,720,860);q.fillStyle='#c98a52';q.fillRect(30,30,660,660);q.drawImage(im,48,48,624,624);q.textAlign='center';q.fillStyle='#2a2233';q.font='400 64px Jua,sans-serif';q.fillText(g.w,360,768);q.font='400 28px Jua,sans-serif';q.fillStyle='#8a5a34';q.fillText((g.me?'내가':g.n+(g.n==='로봇'?'이':'님이'))+' 그린 그림 · ttokttokgame.com',360,822);
 const b=await new Promise(r=>c.toBlob(r,'image/png')),fn='내그림_'+g.w+'.png';try{const F=new File([b],fn,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[F]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[F]});return}}catch(e){if(e&&e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);note('그림을 저장했어요.')}
let best=store.get('best',0);
const FACT=['우리 뇌는 그림을 볼 때 가장 두드러진 특징부터 찾아요. 그래서 귀와 수염만 있어도 고양이로 보여요.','빨강, 노랑, 파랑 물감을 섞으면 여러 가지 색을 만들 수 있어요.','가장 오래된 동굴 그림은 사만 년도 더 전에 그려졌어요.','연필심은 흑연과 진흙을 섞어서 구워 만들어요.','지우개는 흑연 가루를 종이에서 떼어 내서 돌돌 말아 없애요.','로봇은 선의 모양을 작은 칸으로 바꿔서 아는 그림과 닮은 정도를 재요.'];
function finish(){if(ended)return;ended=true;setBusy(false);if(!solo)put({pe:0});const id=M.id,sc=G.sc.slice(),nw=solo&&sc[0]>best;if(nw){best=sc[0];store.set('best',best)}S.win();setTimeout(()=>{if(!M||M.id!==id)return;V='end';$('play').style.visibility='hidden';document.body.classList.remove('ptPlay');$('emoBar').hidden=solo;ov.classList.add('on');
 const od=M.p.map((p,i)=>({p,i,s:sc[i]})).sort((a,b)=>b.s-a.s),w=od[0].i===mi;
 ov.innerHTML=`<div class="card"><h2>${solo?`🎨 ${sc[0]}점!`:w?'🏆 내가 1등!':`👑 ${esc(od[0].p.n)}님 1등!`}</h2>${solo?`<p class="mini">${nw?'🎉 최고 점수예요!':'최고 점수 '+best+'점'}</p>`:`<ul class="fin">${od.map((o,k)=>{const nf=o.i!==mi&&window.TTK&&TTK.isFriend&&!TTK.isFriend(o.p.u);return`<li class="${o.i===mi?'me':''}"><b>${k+1}</b>${av(o.p.h,BR[o.i])}<span>${esc(o.p.n)}</span>${nf?`<button type="button" data-fr="${esc(o.p.u)}" data-n="${esc(o.p.n)}">⭐</button>`:''}<i>${o.s}점</i></li>`}).join('')}</ul>`}
 <h3>🖼️ 오늘의 전시회</h3><p class="mini" style="text-align:left">그림을 누르면 저장해요</p><div class="gal">${gal.map((g,k)=>`<button type="button" data-g="${k}"><img src="${g.im}" alt="${esc(g.w)}">${esc(g.w)}<small>${g.me?'내 그림':esc(nm(g.n))}</small></button>`).join('')}</div>
 ${solo?'<button class="b" id="again" type="button">↻ 한 판 더</button><button class="b" id="toF" type="button" style="background:#2f6fe8;box-shadow:0 5px 0 #1c469a">👫 친구랑 하기</button><button class="b gray" id="out" type="button">처음으로</button>':'<button class="b" id="again" type="button">🎮 한 판 더 (방으로)</button><button class="b kk" id="kk" type="button">💬 친구 더 부르기</button><button class="b gray" id="out" type="button">나가기</button>'}<p class="st" id="nst"></p>
 <div class="tipbox">💡 ${FACT[Math.floor(Math.random()*FACT.length)]}</div><div class="endad"><p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="endAd"></div></div></div>`;
 bindF(ov);ov.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>save(gal[+b.dataset.g]));$('again').onclick=()=>{au();if(solo){stop();my={};start()}else{stop();put({pe:0,gs:null,dw:null,ok:null,pk:null});view('room')}};if($('toF'))$('toF').onclick=()=>{solo=false;stop();view('menu');make()};if($('kk'))$('kk').onclick=kakao;$('out').onclick=()=>{if(solo){solo=false;stop();view('menu')}else leave()};
 const q=$('endAd');if(q)q.innerHTML='<iframe title="쿠팡 추천 상품" src="cp-banner.html?w=300&h=150" width="300" height="150" frameborder="0" scrolling="no" style="border:0;max-width:100%"></iframe>'},900)}
/* ---------- 정해진 말 · 나머지 ---------- */
let lastE=0;$('emoBar').innerHTML=Object.keys(EMO).map(k=>`<button type="button" data-e="${k}">${EMO[k]}</button>`).join('');
$('emoBar').onclick=e=>{const k=e.target.dataset&&e.target.dataset.e;if(!k||!room||now()-lastE<1200)return;lastE=now();const q={k,t:now()};bub[uid()]={t:q.t};bubble(uid(),EMO[k]);put({q});S.tap()};
$('snd').onclick=()=>{au();mute=!mute;store.set('mute',mute);$('snd').textContent=mute?'🔇':'🔊'};$('snd').textContent=mute?'🔇':'🔊';
$('fsBtn').onclick=()=>{const b=$('boardBox'),on=!b.classList.contains('fs');b.classList.toggle('fs',on);document.body.classList.toggle('fsOn',on);$('fsBtn').textContent=on?'✕':'⛶';try{on?b.requestFullscreen&&b.requestFullscreen().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('boardBox').classList.contains('fs')){$('boardBox').classList.remove('fs');document.body.classList.remove('fsOn');$('fsBtn').textContent='⛶'}});
addEventListener('pagehide',()=>{if(room&&be)be.leave(room)});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.__dr={C,av,RB,BR,get M(){return M},get G(){return G},get T(){return T},get V(){return V},get mi(){return mi},get room(){return room},get ink(){return ink},set ink(v){ink=v;dirty=true},get gal(){return gal},folks,simHost,tick,tap,get til(){return til},wd,mine,setCol(c,w){col=c;wid=w;tools()}};
view('menu');requestAnimationFrame(frame);
window.__drawInvite=(u,n)=>{if(!room||V!=='room')return false;invite(u);ask1('i'+u,15000);note((n||'친구')+'님을 불렀어요.');return true};
const qs=new URLSearchParams(location.search),rq=(qs.get('room')||'').replace(/\D/g,'').slice(0,5),iu=qs.get('inv');
if(rq.length===5)guard(()=>enter(rq));else if(iu)make().then(()=>{if(room){invite(iu);ask1('i'+iu,20000);note((qs.get('n')||'친구').slice(0,20)+'님을 불렀어요. 수락하면 여기로 들어와요.')}});
})();

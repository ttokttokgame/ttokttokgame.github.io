/* 똑똑 숫자 타일: 규칙과 로봇의 머리 (화면과 상관없는 부분)
   타일 번호 0~103: 색 4가지 × 1~13 × 두 벌, 104·105는 별(무엇이든 되는 타일) */
(function(R){
const J=i=>i>=104,col=i=>J(i)?4:Math.floor(i%52/13),num=i=>J(i)?0:i%13+1;
/* 묶음이 맞는지 보고, 맞으면 순서대로 늘어놓아 돌려줘요. 틀리면 null */
function fix(a){if(a.length<3||a.length>13)return null;const js=a.filter(J),n=a.filter(i=>!J(i));if(!n.length)return null;
 if(a.length<=4&&n.every(i=>num(i)===num(n[0]))&&new Set(n.map(col)).size===n.length)return n.slice().sort((p,q)=>col(p)-col(q)).concat(js);
 if(!n.every(i=>col(i)===col(n[0])))return null;n.sort((p,q)=>num(p)-num(q));const out=[n[0]],w=js.slice();for(let k=1;k<n.length;k++){let g=num(n[k])-num(n[k-1])-1;if(g<0)return null;while(g-->0){if(!w.length)return null;out.push(w.pop())}out.push(n[k])}
 let hi=num(n[n.length-1]),lo=num(n[0]);while(w.length){if(hi<13){hi++;out.push(w.pop())}else if(lo>1){lo--;out.unshift(w.pop())}else return null}return out}
const pts=a=>a.reduce((s,i)=>s+(J(i)?20:num(i)),0);
function deck(rng){const d=Array.from({length:106},(_,i)=>i);for(let k=105;k>0;k--){const j=Math.floor(rng()*(k+1));[d[k],d[j]]=[d[j],d[k]]}return d}
/* 손패와 빌릴 수 있는 타일로 새 묶음 만들기 */
function sets(hand,free){const all=hand.map(i=>({i,h:1})).concat(free.map(f=>({i:f.i,h:0,g:f.g}))),js=hand.filter(J),best=[];const put=(s)=>{const h=s.filter(q=>q.h).length;if(!h)return;const b=s.filter(q=>!q.h),gs=b.map(q=>q.g);if(new Set(gs).size!==gs.length)return;best.push({s:s.map(q=>q.i),h:s.filter(q=>q.h).map(q=>q.i),b,v:h*10-b.length*3-s.filter(q=>J(q.i)).length*6})};
 for(let n=1;n<=13;n++){const c=[0,1,2,3].map(k=>all.filter(q=>!J(q.i)&&num(q.i)===n&&col(q.i)===k).sort((a,b)=>b.h-a.h)[0]).filter(Boolean);if(c.length>=3){put(c);if(c.length===4)for(let k=0;k<4;k++)put(c.filter((_,i)=>i!==k))}else if(c.length===2&&js.length)put(c.concat({i:js[0],h:1}))}
 for(let k=0;k<4;k++){const at=[];for(let n=1;n<=13;n++)at[n]=all.filter(q=>!J(q.i)&&num(q.i)===n&&col(q.i)===k).sort((a,b)=>b.h-a.h)[0];for(let a=1;a<=11;a++){const s=[];let u=0;for(let n=a;n<=13;n++){if(at[n])s.push(at[n]);else if(js.length&&!u&&s.length){u=1;s.push({i:js[0],h:1})}else break;if(s.length>=3&&!(J(s[s.length-1].i)&&s.length>3))put(s.slice())}}}
 return best.sort((a,b)=>b.v-a.v)}
/* 한 번에 할 수 있는 좋은 수 하나. lv: 0 쉬움(빌리지 않음) 1 보통 2 잘함. 돌려주는 값 {T,H,used} */
function one(T,H,lv){const S=sets(H,[]);if(S.length)return{T:T.concat([fix(S[0].s)]),H:H.filter(i=>!S[0].h.includes(i)),used:S[0].h};
 for(const h of H)if(!J(h)||H.length<4)for(let g=0;g<T.length;g++){const f=fix(T[g].concat(h));if(f)return{T:T.map((t,i)=>i===g?f:t),H:H.filter(i=>i!==h),used:[h]}}
 if(lv<1)return null;
 for(const h of H)if(!J(h))for(let g=0;g<T.length;g++)for(let c=2;c<=T[g].length-2;c++){const a=fix(T[g].slice(0,c).concat(h)),b=fix(T[g].slice(c)),a2=fix(T[g].slice(0,c)),b2=fix(T[g].slice(c).concat(h));if(a&&b)return{T:T.filter((_,i)=>i!==g).concat([a,b]),H:H.filter(i=>i!==h),used:[h]};if(a2&&b2)return{T:T.filter((_,i)=>i!==g).concat([a2,b2]),H:H.filter(i=>i!==h),used:[h]}}
 if(lv<2)return null;
 const free=[];T.forEach((t,g)=>{if(t.length>3)t.forEach(i=>{if(!J(i)&&fix(t.filter(q=>q!==i)))free.push({i,g})})});const Q=sets(H,free).filter(s=>s.b.length);if(Q.length){const s=Q[0],b=s.b.map(q=>q.i);return{T:T.map(t=>{const r=t.filter(i=>!b.includes(i));return r.length===t.length?t:fix(r)}).concat([fix(s.s)]),H:H.filter(i=>!s.h.includes(i)),used:s.h}}
 return null}
function play(T,H,lv,max=99){let used=[],n=0,q;while(n++<max&&H.length&&(q=one(T,H,lv))){T=q.T;H=q.H;used=used.concat(q.used)}return{T,H,used}}
R.TilesCore={J,col,num,fix,pts,deck,one,play,sets};
})(typeof window!=='undefined'?window:globalThis);if(typeof module!=='undefined')module.exports=globalThis.TilesCore;

/* 똑똑 안경원 — 대표 모드 "내 안경원 키우기"
   한 턴 = 한 달. 매입 질문 → 경영 질문 → 영업(손님 상담) → 월말 결산.
   돈 단위는 모두 '만 원'. 새 사건은 아래 EV 배열에 한 덩어리만 추가하면 게임에 들어간다. */
{
const $=i=>document.getElementById(i),R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const won=n=>{const a=Math.round(Math.abs(n)),s=n<0&&a?'-':'';if(!a)return '0원';if(a<10000)return s+a.toLocaleString()+'만';const e=Math.floor(a/10000),r=a%10000;return s+e+'억'+(r?' '+r.toLocaleString()+'만':'')};
const KEY='optshop-boss',KBEST='optshop-bossbest';
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let S=null,res=null,phase='home',tab='shop',show=null,cust=[],queue=[];

/* ---------- 기본 표 ---------- */
const PRICE=[{n:'실속',d:()=>1.3,t:9,c:.46,x:'손님은 많고 남는 건 적어요'},{n:'보통',d:()=>1,t:13,c:.36,x:'무난해요'},{n:'고급',d:()=>.44+.08*S.lv,t:19.5,c:.3,x:'인테리어가 좋아야 손님이 와요'}];
const ADS={flyer:{n:'전단지',e:'📄',c:40,m:1,v:.12},map:{n:'지도·검색 광고',e:'🗺️',c:90,m:3,v:.13},sns:{n:'SNS 광고',e:'📱',c:150,m:3,v:.2},bus:{n:'버스 광고',e:'🚌',c:400,m:6,v:.22}};
const LV=[0,'동네 작은 안경원','새로 칠한 안경원','넓어진 안경원','번쩍이는 대형 매장','동네 명소'],LVC=[0,1500,3500,7000,12000];
const EQ={auto:{n:'자동 검안기',e:'🔬',c:900,x:'같은 사람으로 손님을 12% 더 받아요'},edger:{n:'자동 옥습기',e:'⚙️',c:1200,x:'가공이 빨라져 12% 더 받아요'},hear:{n:'보청기 상담실',e:'👂',c:2500,x:'손님 한 분당 매출이 8% 올라요'}};
const RANK=[[1,'동네 안경원 사장님'],[2,'두 매장 사장님'],[3,'지역 강자'],[5,'중견 체인 대표'],[7,'잘나가는 체인 대표'],[10,'전국 체인 회장님']];
const NM=['민지','서준','지우','하은','도윤','서연','현우','예린','태민','수아','지호','나연','유진','동혁','하린','준서','소율','재민','지안','시우','보라','승호','다은','건우'];
const EM=['👩‍⚕️','👨‍⚕️','👩‍💼','👨‍💼'];
const cal=()=>(S.m+1)%12+1;            /* 3월에 시작 */
const season=()=>({12:.86,1:.84,2:.92,3:1.18,4:1.06,6:1.05,7:1.12,8:1.1}[cal()]||1);
const seaTxt=()=>({12:'❄️ 비수기',1:'❄️ 비수기',2:'❄️ 비수기 끝자락',3:'🌸 신학기 성수기',4:'🌸 봄 성수기',6:'☀️ 초여름',7:'🕶️ 선글라스 철',8:'🕶️ 선글라스 철'}[cal()]||'🍂 평달');
const buff=k=>S.buff.filter(b=>b.k===k&&b.u>=S.m).reduce((a,b)=>a*b.v,1),addB=(k,v,n)=>S.buff.push({k,v,u:S.m+n-1});
const later=(n,id)=>S.later.push({m:S.m+n,id});
const stock=()=>S.lots.reduce((a,l)=>a+l.a,0),oldS=()=>S.lots.filter(l=>l.age>=4).reduce((a,l)=>a+l.a,0);
const debt=()=>S.pay.reduce((a,p)=>a+p.a,0),dueNow=(d=0)=>S.pay.filter(p=>p.m<=S.m+d).reduce((a,p)=>a+p.a,0);
const avg=(k,d)=>S.staff.length?S.staff.reduce((a,s)=>a+s[k],0)/S.staff.length:d;
const mood=(d,f)=>S.staff.forEach(s=>{if(!f||f(s))s.mood=cl(s.mood+d,0,100)});
const rep=d=>{S.rep=cl(S.rep+d,.5,5)},trade=d=>{S.trade=cl(S.trade+d,0,100)},sup=d=>{S.sup=cl(S.sup+d,0,100)};
const log=t=>{S.log.unshift([S.m,t]);S.log.length=Math.min(80,S.log.length)};
const bigK=()=>1+.45*(S.stores-1);     /* 매장이 많을수록 사건 규모도 커진다 */
const k$=n=>Math.round(n*bigK()/5)*5;
function demand(){const ad=1+Object.keys(S.ads).reduce((a,k)=>a+(S.ads[k]>0?ADS[k].v:0),0);const o=stock()>0&&oldS()/stock()>.6?.88:1;
 return S.stores*170*(.28+.24*S.rep)*PRICE[S.price].d()*season()*ad*(1+.1*(S.lv-1))*buff('d')*o*(1+Math.min(.25,S.reg/(S.stores*1600)))}
function capOf(s){return(55+s.sk*13)*(s.mo<2?.55:1)*(.55+s.mood/165)*(S.stance===0?1.1:1)}
function cap(){return((S.sick>0?0:S.staff.length?110:88)+S.staff.reduce((a,s)=>a+capOf(s),0))*(1+(S.eq.auto?.12:0)+(S.eq.edger?.12:0))*buff('c')}
const ticket=()=>PRICE[S.price].t*(S.eq.hear?1.08:1)*buff('t');
const expRev=()=>Math.min(demand(),cap())*ticket();
const fixed=()=>({rent:S.rent*S.stores,wage:S.staff.reduce((a,s)=>a+s.pay,0),misc:80*S.stores,life:250,int:S.loan*.006});
const loanMax=()=>3000+S.stores*2000;
const openCost=()=>3700+S.stores*700;
const heads=()=>S.staff.filter(s=>s.lic&&s.sk>=3).length;   /* 가맹점을 자기 이름으로 열 수 있는 안경사 */
const mk=(o={})=>{const lic=R()<.7,sk=ri(1,4);return{id:++S.nid,n:pick(NM),em:lic?pick(EM.slice(0,2)):pick(EM.slice(2)),lic,sk,pay:Math.round((lic?265:228)+sk*14),mood:72,mo:0,...o}};

/* ---------- 경영 질문(사건) ----------
   w: 나올 확률 무게, c: [버튼 글, 결과 함수(결과 글 반환)] */
const one=()=>S.staff.length?S.staff.slice().sort((a,b)=>a.mood-b.mood)[0]:null,ace=()=>S.staff.slice().sort((a,b)=>b.sk-a.sk)[0];
const EV=[
{id:'rent',e:'🏠',t:'건물주의 전화',w:()=>S.m>=6?1:0,q:()=>`"사장님, 요즘 장사 잘되시던데. 다음 달부터 월세 좀 올립시다."`,c:[
 ['달라는 대로 올려 준다',()=>{S.rent=Math.round(S.rent*1.08);return `월세가 매장당 ${won(S.rent)}이 됐어요. 고정비는 손님이 없어도 매달 나가요.`}],
 ['법대로 5%까지만 된다고 한다',()=>{S.rent=Math.round(S.rent*1.05);S.hp-=3;return `상가 임대차 계약을 갱신할 때 인상은 보통 5%까지예요. 매장당 ${won(S.rent)}으로 막았어요.`}],
 ['못 올려 준다고 버틴다',()=>{S.hp-=8;if(R()<.5){return '건물주가 한숨 쉬고 물러났어요. 신경전에 체력이 빠졌어요.'}rep(-.1);S.rent=Math.round(S.rent*1.05);return '건물주가 간판 자리까지 문제 삼아요. 결국 5% 올려 주고 사이만 틀어졌어요.'}]]},
{id:'rival',e:'🏪',t:'길 건너 저가 안경원',w:()=>S.m>=4?1.3:0,q:()=>`길 건너에 "안경 만 원부터!" 현수막이 걸렸어요. 단골 몇 분이 벌써 구경하고 오셨대요.`,c:[
 ['우리도 똑같이 내린다',()=>{addB('t',.84,3);addB('d',1.1,3);return '손님은 지켰는데 석 달 동안 한 분당 남는 돈이 확 줄어요. 가격 싸움은 오래 못 가요.'}],
 ['검안과 피팅으로 승부한다',()=>{addB('d',.9,2);later(3,'rivalWin');S.hp-=4;return '당장은 손님이 빠져요. 그래도 꼼꼼함을 알아주는 분이 있을 거예요…'}],
 ['저가 코너만 따로 만든다',()=>{addB('t',.94,3);S.cash-=k$(60);return `입구에 실속 코너를 만들었어요(${won(k$(60))}). 싼 걸 찾는 손님도, 좋은 걸 찾는 손님도 들어와요.`}],
 ['신경 안 쓴다',()=>{addB('d',.82,3);return '석 달 동안 손님이 꽤 빠져요. 가만히 있는 것도 선택이었어요.'}]]},
{id:'refund',e:'😠',t:'"어지러워서 못 쓰겠어요"',w:()=>1.4,q:()=>'지난주 다초점 안경을 맞춘 손님이 카운터에 안경을 내려놨어요. "환불해 줘요!" 뒤에 손님 네 분이 보고 있어요.',c:[
 ['다시 검안하고 피팅부터 본다',()=>{S.hp-=2;rep(.1);S.reg+=8;return '안경이 흘러내려 보는 위치가 어긋나 있었어요. 잡아 드리니 "어, 되네?" 뒤에서 보던 손님도 고개를 끄덕여요.'}],
 ['바로 환불해 준다',()=>{S.cash-=k$(35);rep(.02);return `${won(k$(35))}이 나갔어요. 다초점 렌즈는 맞춤이라 다른 분께 못 팔아요. 왜 어지러웠는지는 끝내 몰라요.`}],
 ['"원래 적응하셔야 돼요"',()=>{rep(-.22);later(1,'badreview');return '손님이 말없이 사진을 찍고 나갔어요. 느낌이 안 좋아요…'}]]},
{id:'mistake',e:'🔧',t:'렌즈를 깎다가 깨먹었어요',w:()=>S.staff.length?1.2:0,q:()=>{const s=one();return `${s.n} 선생님이 주문 렌즈를 잘못 깎았어요. 얼굴이 하얘졌어요. "대표님… 죄송해요."`},c:[
 ['"다친 데 없지?" 내가 책임진다',()=>{S.cash-=k$(25);mood(6);trade(2);return `렌즈값 ${won(k$(25))}은 가게가 냈어요. 그날 다들 더 조심해서 일했어요.`}],
 ['직원 월급에서 빼겠다고 한다',()=>{mood(-14);trade(-9);later(1,'gossip');return '월급에서 마음대로 빼는 건 법에도 걸려요. 결국 못 뺐는데 소문은 벌써 났어요.'}],
 ['손님들 앞에서 크게 혼낸다',()=>{S.cash-=k$(25);const s=one();s.mood=cl(s.mood-30,0,100);mood(-7);trade(-4);return `${s.n} 선생님 손이 떨려요. 손님들도 눈치를 봐요.`}]]},
{id:'squeeze',e:'💸',t:'통장을 보니 숨이 막혀요',w:()=>S.cash<fixed().wage*1.2+dueNow(1)?4:0,q:()=>`통장에 ${won(S.cash)}. 월급날과 거래처 결제가 같이 다가와요. 매장에선 직원들이 웃으며 커피를 마시고 있어요.`,c:[
 ['"지금 웃음이 나와? 다들 실적 내!"',()=>{mood(-20);trade(-7);addB('c',1.12,1);later(1,'gossip');return '이번 달은 다들 이 악물고 뛰어요. 그런데 매장에서 웃음소리가 사라졌어요.'}],
 ['솔직하게 사정을 말하고 도와 달라 한다',()=>{if(avg('mood',60)>50){mood(5);addB('c',1.07,1);return '"저희도 알고 있었어요. 단골분들께 전화 돌려 볼게요." 울컥했어요.'}mood(-8);return '다들 말이 없어요. 퇴근 뒤 구인 글을 보는 것 같아요. 평소에 쌓아 둔 믿음이 부족했어요.'}],
 ['티 안 내고 혼자 삼킨다',()=>{S.hp-=13;return '밤새 뒤척였어요. 새벽 네 시에 계산기를 또 두드려요.'}]]},
{id:'raise',e:'🙋',t:'"월급 좀 올려 주세요"',w:()=>S.staff.some(s=>s.mo>=5)?1.3:0,q:()=>{const s=ace();return `실력 좋은 ${s.n} 선생님이 조용히 찾아왔어요. "옆 동네는 30만 원 더 준대요. 저는 여기가 좋은데요…"`},c:[
 ['30만 원 올려 준다',()=>{const s=ace();s.pay+=30;s.mood=cl(s.mood+22,0,100);trade(3);mood(-3,o=>o!==s);return `${s.n} 선생님 표정이 환해졌어요. 다른 직원들도 알게 됐지만요.`}],
 ['매출 넘으면 성과급을 주기로 한다',()=>{S.bonus=1;mood(6);return '이제 흑자가 나면 이익의 10%를 직원들과 나눠요. 다들 매출표를 보기 시작했어요.'}],
 ['"다들 힘들어. 조금만 참자"',()=>{const s=ace();s.mood=cl(s.mood-24,0,100);later(2,'aceLeave');return `"…네, 알겠습니다." 그 '네'가 자꾸 마음에 걸려요.`}]]},
{id:'fight',e:'💢',t:'직원 둘이 말을 안 해요',w:()=>S.staff.length>=2?1:0,q:()=>'휴무표 때문에 두 사람이 틀어졌어요. 손님 앞에서도 서로 "저기요"라고 불러요.',c:[
 ['둘을 따로 불러 이야기를 듣는다',()=>{S.hp-=5;mood(7);trade(1);return '들어 보니 둘 다 할 말이 있었어요. 휴무표를 돌아가며 짜기로 했어요.'}],
 ['회식으로 풀자고 한다',()=>{const c=S.staff.length*6;S.cash-=c;mood(R()<.55?5:-6);return `고깃값 ${won(c)}. 둘은 양쪽 끝에 앉았어요. 술자리가 늘 답은 아니더라고요.`}],
 ['"알아서 풀어라"',()=>{mood(-9);rep(-.06);later(1,'gossip');return '편이 갈렸어요. 이제 단톡방이 세 개래요.'}]]},
{id:'dayoff',e:'📅',t:'휴무가 겹쳤어요',w:()=>S.staff.length>=2?1:0,q:()=>'성수기 토요일에 셋이나 쉬고 싶대요. 한 명은 결혼식, 한 명은 부모님 병원, 한 명은 그냥 쉬고 싶대요.',c:[
 ['다 쉬게 하고 내가 뛴다',()=>{S.hp-=11;mood(10);trade(3);return '하루 종일 물 한 모금 못 마셨어요. 월요일에 책상에 음료수가 세 개 놓여 있었어요.'}],
 ['급한 두 명만 쉬게 한다',()=>{mood(2);S.hp-=3;return '남은 한 명은 조금 서운해했지만 다음 주 토요일을 주기로 했어요.'}],
 ['성수기엔 아무도 못 쉰다',()=>{mood(-15);trade(-5);addB('c',1.05,1);return '토요일 매출은 지켰어요. 결혼식에 못 간 직원은 말이 없어졌어요.'}]]},
{id:'poach',e:'📞',t:'경쟁 매장이 우리 에이스를 노려요',w:()=>S.staff.some(s=>s.sk>=4)?1:0,q:()=>`단골손님이 귀띔해요. "저쪽 사장이 ${ace().n} 선생님한테 명함 주고 가던데요?"`,c:[
 ['먼저 다가가 월급과 직책을 올려 준다',()=>{const s=ace();s.pay+=40;s.mood=cl(s.mood+18,0,100);return `"말 안 했는데 먼저 챙겨 주시네요." ${s.n} 선생님이 남기로 했어요.`}],
 ['모른 척 지켜본다',()=>{const s=ace();if(s.mood>62)return `${s.n} 선생님이 명함을 버렸대요. 평소 사이가 좋았던 덕이에요.`;S.staff=S.staff.filter(x=>x!==s);S.quits++;return `${s.n} 선생님이 떠났어요. 단골 몇 분도 따라갔어요. 마음이 이미 떠나 있었어요.`}],
 ['"나갈 생각 하지 마" 못 박는다',()=>{const s=ace();s.mood=cl(s.mood-22,0,100);trade(-6);return '붙잡은 게 아니라 등을 떠민 것 같아요.'}]]},
{id:'review',e:'⭐',t:'별점 하나짜리 후기',w:()=>1,q:()=>'"불친절해요. 다신 안 가요." 누군지도, 언제 온 손님인지도 모르겠어요.',c:[
 ['정중하게 사과 답글을 단다',()=>{rep(.05);return '며칠 뒤 다른 손님이 그러시네요. "답글 보고 왔어요."'}],
 ['사실이 아니라고 조목조목 따진다',()=>{rep(-.16);return '댓글이 길어질수록 구경꾼이 늘어요. 맞는 말인데 진 기분이에요.'}],
 ['단골에게 좋은 후기를 돈 주고 부탁한다',()=>{S.cash-=k$(20);rep(.12);later(2,'fakeReview');return '별점이 금방 올랐어요. 그런데 대가를 숨긴 후기는 걸리면 큰일이에요.'}]]},
{id:'consignLoss',e:'📦',t:'위탁 재고가 안 맞아요',w:()=>S.lots.some(l=>l.k==='consign')?1.6:0,q:()=>'위탁 업체가 재고를 세러 왔는데 안경테 몇 장이 비어요. 팔고 안 적었는지, 없어졌는지 아무도 몰라요.',c:[
 ['빈 만큼 물어낸다',()=>{S.cash-=k$(45);sup(4);return `${won(k$(45))}을 냈어요. 위탁은 내 물건이 아니라서 없어지면 내 책임이에요.`}],
 ['CCTV를 밤새 돌려 본다',()=>{S.hp-=9;if(R()<.5)return '찾았어요! 진열대 뒤로 떨어져 있었어요. 눈은 충혈됐지만 돈은 지켰어요.';S.cash-=k$(45);return '못 찾았어요. 결국 물어내고 잠도 못 잤어요.'}],
 ['직원들 가방을 보자고 한다',()=>{mood(-22);trade(-10);S.cash-=k$(45);later(1,'gossip');return '나온 건 없었어요. 잃은 건 테 몇 장이 아니라 사람 마음이에요.'}]]},
{id:'dump',e:'🚚',t:'총판 부장의 달콤한 제안',w:()=>S.sup>35?1.4:0,q:()=>`"대표님, 이번에 신상 통으로 받으시면 단가 25% 빼 드릴게. 결제는 석 달 뒤에 하셔도 돼. 이런 거 다신 안 나와."`,c:[
 ['통으로 받는다',()=>{const need=Math.max(400,expRev()*PRICE[S.price].c);S.lots.push({k:'credit',a:need*1.8,age:0});S.pay.push({m:S.m+3,a:Math.round(need*1.35),n:'총판 대량 매입'});return `${won(need*1.8)}어치가 들어왔어요. 창고가 꽉 찼네요. 석 달 뒤 ${won(need*1.35)}을 갚아야 해요.`}],
 ['반만 받는다',()=>{const need=Math.max(400,expRev()*PRICE[S.price].c);S.lots.push({k:'credit',a:need*.8,age:0});S.pay.push({m:S.m+3,a:Math.round(need*.66),n:'총판 매입'});return `${won(need*.8)}어치만 받았어요. "에이, 대표님 손이 작으시네." 그래도 잠은 잘 와요.`}],
 ['필요 없다고 한다',()=>{sup(-3);return '부장이 입맛을 다시며 돌아갔어요. 싸다고 다 남는 장사는 아니니까요.'}]]},
{id:'supcall',e:'☎️',t:'거래처 결제 전화',w:()=>dueNow()>S.cash*.7&&dueNow()>0?5:0,q:()=>`"대표님, 이번 달 ${won(dueNow())} 결제 잊지 않으셨죠? 저희도 위에서 난리예요."`,c:[
 ['"제날짜에 넣겠습니다"',()=>{sup(5);return '약속했어요. 이제 이번 달에 어떻게든 벌어야 해요.'}],
 ['한 달만 미뤄 달라고 한다',()=>{roll();return `이자를 붙여 다음 달로 넘겼어요. 숨은 돌렸지만 빚은 줄지 않고 커졌어요.`}],
 ['전화를 안 받는다',()=>{sup(-24);S.hp-=6;return '부재중 전화 열한 통. 거래처끼리도 소문이 나요. 이제 외상이 잘 안 될 거예요.'}]]},
{id:'machine',e:'🔬',t:'검안기가 멈췄어요',w:()=>S.m>=5?1:0,q:()=>'토요일 오후 두 시, 검안기 화면이 까매졌어요. 대기 손님이 여섯 분이에요.',c:[
 ['긴급 수리를 부른다',()=>{S.cash-=k$(110);return `출장비까지 ${won(k$(110))}. 한 시간 만에 살아났어요.`}],
 ['중고 검안기로 바꾼다',()=>{S.cash-=k$(60);if(R()<.4){addB('c',.88,2);return '싸게 샀는데 자꾸 말썽이에요. 두 달은 답답하게 일해야 해요.'}return `${won(k$(60))}에 쓸 만한 걸 구했어요. 운이 좋았어요.`}],
 ['손으로 직접 검안한다',()=>{S.hp-=8;rep(.05);addB('c',.94,1);return '시험테와 렌즈로 한 분씩. 느렸지만 "이런 검안은 처음"이라는 분도 계셨어요.'}]]},
{id:'school',e:'🎒',t:'중학교에서 단체 안경을 문의해요',w:()=>[2,3,4,9].includes(cal())?1.6:.2,q:()=>'"저희 학교 학생 마흔 명인데요, 조금 싸게 해 주실 수 있나요?"',c:[
 ['30% 할인해서 받는다',()=>{const g=k$(180);S.cash+=g;S.reg+=30;mood(-4);return `남은 돈은 ${won(g)}. 대신 학생들이 부모님을 모시고 다시 와요. 단골이 늘었어요.`}],
 ['정가로만 가능하다고 한다',()=>{if(R()<.25){S.cash+=k$(330);return `의외로 좋다고 하네요! ${won(k$(330))}이 남았어요.`}return '"다른 데 알아볼게요." 길 건너 가게로 갔대요.'}],
 ['형편이 어려운 학생은 무료로 한다',()=>{S.cash+=k$(60);rep(.2);S.reg+=22;trade(4);return '많이 남진 않았어요. 며칠 뒤 학교에서 감사 편지가 왔고, 동네에 이야기가 퍼졌어요.'}]]},
{id:'volunteer',e:'🤝',t:'경로당에서 전화가 왔어요',w:()=>.8,q:()=>'"안경다리가 부러진 분도 많고, 눈이 침침한 분도 많아요. 한번 와 주실 수 있을까요?"',c:[
 ['쉬는 날 직접 간다',()=>{S.hp-=7;S.cash-=k$(15);rep(.2);S.reg+=12;return '코받침 갈고, 나사 조이고, 돋보기 스무 개. 돌아오는 길에 옥수수를 한 봉지 받았어요.'}],
 ['돋보기만 보내 드린다',()=>{S.cash-=k$(20);rep(.08);return '고맙다는 전화가 왔어요.'}],
 ['바빠서 어렵다고 한다',()=>'어쩔 수 없죠. 이번 달은 나부터 버텨야 하니까요.']]},
{id:'tax',e:'🧾',t:'세무사 사무실에서 온 문자',w:()=>[5,12].includes(cal())&&S.vat>100?6:0,q:()=>`"대표님, 다음 신고 때 부가세 지금까지 ${won(S.vat)} 쌓였어요. 준비해 두셨죠?" …통장에 있는 돈이 다 내 돈이 아니었어요.`,c:[
 ['지금 절반을 떼어 먼저 내 둔다',()=>{const a=Math.round(S.vat/2);S.cash-=a;S.vat-=a;return `${won(a)}을 먼저 냈어요. 통장은 홀쭉해졌는데 마음은 편해요.`}],
 ['그때 가서 생각한다',()=>{S.hp-=2;return '1월과 7월에 한꺼번에 나가요. 달력에 빨간 동그라미를 쳤어요.'}],
 ['현금 손님 매출을 빼고 신고하자고 한다',()=>{S.vat=Math.round(S.vat*.8);later(3,'taxHit');return '세무사가 한참 말이 없어요. "대표님, 그건 탈세예요."'}]]},
{id:'slump',e:'📉',t:'불경기 뉴스',w:()=>S.m>=8?.9:0,q:()=>'"소비가 얼어붙었습니다." 뉴스가 나온 뒤로 문 종소리가 뜸해졌어요. 몇 달은 갈 것 같아요.',c:[
 ['행사로 손님을 부른다',()=>{addB('d',.92,3);addB('t',.9,3);return '사람은 오는데 남는 게 적어요. 그래도 불은 켜 둬요.'}],
 ['근무 시간을 줄여 버틴다',()=>{addB('d',.8,3);S.cash+=Math.round(fixed().wage*.3);mood(-10);return '인건비는 아꼈어요. 월급이 줄어든 직원들 어깨가 처졌어요.'}],
 ['이 틈에 직원 교육을 한다',()=>{addB('d',.8,3);S.cash-=k$(50);S.staff.forEach(s=>{if(R()<.6)s.sk=Math.min(5,s.sk+1)});mood(6);trade(5);return '손님 없는 오후마다 검안 연습. 불경기가 끝나면 우리가 제일 잘할 거예요.'}]]},
{id:'edu',e:'📚',t:'주말 누진 렌즈 교육',w:()=>S.staff.length?1:0,q:()=>'렌즈 회사에서 교육을 연대요. 유료인데 배우면 실력이 는다고 해요.',c:[
 ['교육비 내 주고 휴일도 따로 준다',()=>{S.cash-=k$(40);S.staff.forEach(s=>{if(R()<.65)s.sk=Math.min(5,s.sk+1)});mood(7);trade(7);return '"여기는 사람 키우는 데네요." 안경사들 사이에 좋은 소문이 나요.'}],
 ['쉬는 날 각자 돈으로 가라고 한다',()=>{mood(-12);trade(-6);return '아무도 안 갔어요. 대신 단톡방이 시끄러웠대요.'}],
 ['내가 배워 와서 알려 준다',()=>{S.hp-=6;S.cash-=10;const s=one();if(s)s.sk=Math.min(5,s.sk+1);mood(3);return '배운 걸 정리해 아침마다 10분씩. 한 명은 확실히 늘었어요.'}]]},
{id:'theft',e:'🕶️',t:'선글라스가 사라졌어요',w:()=>[6,7,8].includes(cal())?1.2:.3,q:()=>'진열대에 빈자리가 있어요. 손님이 많던 토요일에 없어진 것 같아요.',c:[
 ['잠금 진열장을 들인다',()=>{S.cash-=k$(70);return `${won(k$(70))}. 이제 비싼 건 열쇠로 열어 보여 드려요.`}],
 ['그날 근무한 직원에게 물어내라 한다',()=>{mood(-20);trade(-10);later(1,'gossip');return '그럴 순 없는 일이었어요. 다들 가방을 챙겨 칼같이 퇴근해요.'}],
 ['액땜했다 친다',()=>{S.lots.length&&(S.lots[0].a*=.8);return '속이 쓰리지만 넘어가요. 재고가 조금 줄었어요.'}]]},
{id:'hearing',e:'👂',t:'TV 소리가 너무 크대요',w:()=>S.eq.hear?1.3:.3,q:()=>'돋보기 맞추러 오신 어르신, 따님이 말해요. "아버지가 자꾸 못 들으세요."',c:[
 ['청력 검사부터 권해 드린다',()=>{if(S.eq.hear){S.cash+=k$(140);S.reg+=6;rep(.06);return `검사하고 여러 번 조절해 드렸어요. "손주 목소리가 들리네." ${won(k$(140))}이 남았어요.`}rep(.08);return '우리 매장엔 상담실이 없어 전문점을 알려 드렸어요. 정직하다고 고마워하셨어요.'}],
 ['제일 비싼 걸로 권한다',()=>{if(S.eq.hear&&R()<.45){S.cash+=k$(260);later(2,'badreview');return `${won(k$(260))}이 남았어요. 그런데 서랍에 넣어 두신다는 얘기가 들려요.`}rep(-.15);return '따님 표정이 굳었어요. 두 분이 그냥 나가셨어요.'}],
 ['안경 이야기만 한다',()=>'돋보기만 맞춰 드렸어요. 따님이 뭔가 더 묻고 싶은 얼굴이었어요.']]},
{id:'holiday',e:'🎁',t:'명절이 다가와요',w:()=>[1,8].includes(cal())&&S.staff.length?3:0,q:()=>`직원들이 은근히 달력을 봐요. 명절 상여, 어떻게 할까요? (직원 ${S.staff.length}명)`,c:[
 ['30만 원씩 준다',()=>{const c=S.staff.length*30;S.cash-=c;mood(14);trade(5);return `${won(c)}. "대표님도 힘드실 텐데…" 눈을 못 마주치더라고요.`}],
 ['선물 세트로 한다',()=>{const c=S.staff.length*4;S.cash-=c;mood(1);return `햄 세트 ${won(c)}어치. 다들 "감사합니다" 했어요.`}],
 ['올해는 없다고 한다',()=>{mood(-12);trade(-3);return '이해한다고는 했어요. 이해와 서운함은 따로예요.'}]]},
{id:'dust',e:'🧹',t:'매장 상태 점검',w:()=>.9,q:()=>'손님이 안경테를 집었다가 손끝을 쓱 보고 내려놔요. 진열대에 먼지가 앉았어요.',c:[
 ['영업 끝나고 다 같이 대청소',()=>{mood(-3);rep(.08);S.cash-=S.staff.length*2;return '야식까지 시켜 놓고 싹 닦았어요. 테가 다시 반짝여요.'}],
 ['내가 새벽에 나와 닦는다',()=>{S.hp-=6;rep(.09);mood(2);return '직원들이 출근해서 멈칫했어요. 다음 날부턴 먼저 걸레를 들더라고요.'}],
 ['바쁜데 뭘',()=>{rep(-.1);return '손님은 말하지 않아요. 그냥 다음에 안 오실 뿐.'}]]},
{id:'independent',e:'🚪',t:'키운 직원이 독립한대요',w:()=>S.staff.some(s=>s.sk>=4&&s.mo>=8)?1.1:0,q:()=>{const s=S.staff.find(s=>s.sk>=4&&s.mo>=8);return `${s.n} 선생님이 고개를 숙여요. "저도 제 가게를 해 보려고요. 두 정거장 옆이에요."`},c:[
 ['축하하고 거래처를 소개해 준다',()=>{const s=S.staff.find(s=>s.sk>=4&&s.mo>=8);S.staff=S.staff.filter(x=>x!==s);trade(14);sup(4);return '아깝지만 보내 줬어요. "그 대표님 밑에서 배우면 사장이 된다"는 말이 돌아요. 업계 평판이 크게 올랐어요.'}],
 ['우리 간판의 가맹점주를 제안한다',()=>{const s=S.staff.find(s=>s.sk>=4&&s.mo>=8);s.pay+=60;s.mood=95;return `${s.n} 선생님이 눈을 반짝여요. 이제 정말 다음 가맹점을 내야 해요.`}],
 ['"배신이야" 연을 끊는다',()=>{const s=S.staff.find(s=>s.sk>=4&&s.mo>=8);S.staff=S.staff.filter(x=>x!==s);trade(-14);addB('d',.92,4);S.quits++;return '손님들이 그쪽으로 따라갔어요. 업계에는 다른 소문이 돌아요.'}]]},
{id:'far',e:'🏬',t:'다른 매장이 안 돌아가요',w:()=>S.stores>=2?1.5:0,q:()=>`${ri(2,S.stores)}호점 매출이 뚝 떨어졌어요. 가 보니 직원이 휴대폰만 보고 있어요.`,c:[
 ['내가 한 주 동안 그 매장에 선다',()=>{S.hp-=9;rep(.08);addB('d',1.04,2);return '손님이 없는 이유를 알겠어요. 간판 불이 나가 있었어요. 가 봐야 보여요.'}],
 ['점주에게 맡긴다',()=>{if(avg('mood',50)>55){addB('d',1.06,3);mood(5);return '"제가 해 볼게요." 진열을 바꾸더니 매출이 올라와요. 맡기니 크네요.'}addB('d',.93,2);return '맡겼는데 아무도 안 움직여요. 사기가 떨어진 곳엔 권한도 짐이에요.'}],
 ['매일 매출 보고를 올리라고 한다',()=>{mood(-10);trade(-3);addB('c',1.05,2);return '보고서는 꼬박꼬박 와요. 손님보다 보고서를 더 보게 됐지만요.'}]]},
{id:'letter',e:'💌',t:'손편지 한 장',w:()=>S.rep>3.2?.8:0,q:()=>'"20년 두통이 새 안경 쓰고 사라졌어요. 사장님, 정말 고맙습니다."',c:[
 ['직원들과 같이 읽는다',()=>{mood(9);S.hp+=6;return '검안한 직원이 귀까지 빨개졌어요. 이 맛에 안경사 하죠.'}],
 ['액자에 넣어 카운터에 둔다',()=>{rep(.08);S.hp+=5;return '기다리던 손님들이 한 번씩 읽고 가요.'}]]},
/* 법 문제: 현실에서 안경원이 자주 부딪히는 일 */
{id:'lic',e:'🪪',t:'면허 없는 직원에게 가공을?',w:()=>S.staff.some(s=>!s.lic)&&S.m>=3?1.5:0,q:()=>'손님이 밀렸는데 안경사는 검안 중이에요. 판매 담당 직원이 말해요. "제가 렌즈 깎아 볼까요? 많이 봐서 할 수 있어요."',c:[
 ['안 된다고 하고 내가 깎는다',()=>{S.hp-=5;trade(3);return '안경 조제는 안경사 면허가 있어야 해요. 손님을 조금 기다리게 했지만 지킬 건 지켰어요.'}],
 ['이번 한 번만 시킨다',()=>{addB('c',1.08,1);later(2,'fineLic');return '빨리 끝나긴 했어요. 그런데 안경사가 아니면 안경을 조제할 수 없어요.'}],
 ['학비를 보태 면허를 따게 돕는다',()=>{S.cash-=60;const s=S.staff.find(s=>!s.lic);s.mood=cl(s.mood+25,0,100);trade(5);return `${s.n} 선생님이 안경광학과 야간반을 알아보기 시작했어요. "정말요, 대표님?"`}]]},
{id:'contract',e:'📝',t:'근로계약서를 깜빡했어요',w:()=>S.staff.some(s=>s.mo<=2)?1.4:0,q:()=>'새 직원이 온 지 한참인데 계약서가 서랍에 빈칸으로 있어요. 요즘 너무 바빴어요.',c:[
 ['오늘 바로 쓰고 한 부 준다',()=>{mood(3);trade(2);return '월급, 쉬는 날, 일하는 시간을 적어 나눠 가졌어요. 서로 마음이 편해졌어요.'}],
 ['"우리 사이에 뭘 그런 걸"',()=>{later(2,'fineCon');return '근로계약서는 직원이 한 명이어도 꼭 써서 줘야 해요. 안 주면 500만 원 이하 벌금이에요.'}]]},
{id:'online',e:'📮',t:'"콘택트렌즈 택배로 보내 주세요"',w:()=>1.1,q:()=>'이사 간 단골이 메시지를 보냈어요. "돈 먼저 보낼게요. 늘 쓰던 걸로 부쳐 주세요."',c:[
 ['법 때문에 안 된다고 설명한다',()=>{rep(.04);return '도수 안경과 콘택트렌즈는 인터넷이나 택배로 팔 수 없어요. 새 동네에서 검안받을 곳을 알려 드리니 고마워하셨어요.'}],
 ['단골이니까 몰래 보낸다',()=>{S.cash+=k$(8);later(2,'fineOnline');return `${won(k$(8))} 벌었어요. 그런데 이건 500만 원 이하 벌금을 물 수 있는 일이에요.`}]]},
{id:'claim',e:'📢',t:'솔깃한 광고 문구',w:()=>S.m>=4?1.1:0,q:()=>'광고 업체가 문구를 보내왔어요. "쓰기만 해도 시력이 좋아지는 안경! 효과 100% 보장!" 이걸로 하면 손님이 몰릴 거래요.',c:[
 ['사실대로 "꼼꼼한 검안"으로 바꾼다',()=>{addB('d',1.05,2);rep(.05);return '덜 자극적이지만 거짓이 없어요. 와서 실망하는 손님도 없고요.'}],
 ['그대로 내보낸다',()=>{addB('d',1.25,2);later(2,'fineAd');return '전화가 불티나요! 그런데 안경원의 거짓·과장 광고는 영업정지까지 받을 수 있어요…'}]]},
{id:'fakebrand',e:'🕶️',t:'명품인데 너무 싼 선글라스',w:()=>S.m>=5?.9:0,q:()=>'처음 보는 상인이 가방을 열어요. "백화점에서 40만 원 하는 거, 5만 원에 드릴게. 어디 가서 말만 마세요."',c:[
 ['정품 서류가 없으면 안 산다',()=>{sup(5);return '상인이 가방을 닫고 나갔어요. 정식 거래처 부장이 "역시 대표님" 하네요.'}],
 ['몇 개만 사서 팔아 본다',()=>{S.cash+=k$(120);later(2,'fineFake');return `순식간에 ${won(k$(120))}이 남았어요. 가짜 상표가 붙은 물건을 파는 건 상표권 침해, 범죄예요.`}]]},
{id:'referral',e:'🎫',t:'"손님 보내 줄 테니 소개비 좀"',w:()=>S.m>=4?.9:0,q:()=>'근처 가게 사장이 슬쩍 말해요. "우리 손님들한테 여기 가라고 할게. 한 명당 2만 원씩만 줘."',c:[
 ['정중히 거절한다',()=>{S.hp+=2;return '돈을 주고 손님을 끌어오는 건 의료기사법에서 막고 있어요. 대신 커피 한 잔 사고 웃으며 헤어졌어요.'}],
 ['좋다고 한다',()=>{addB('d',1.12,3);S.cash-=k$(30);later(3,'fineRef');return `손님은 늘었어요. 소개비로 ${won(k$(30))}. 영리로 손님을 알선·유인하면 500만 원 이하 벌금이에요.`}]]},
{id:'sms',e:'📲',t:'단골 5천 명에게 문자 보내기',w:()=>S.m>=3?1:0,q:()=>'행사 문자를 보내려고 해요. 고객 명단에는 광고 문자에 동의하지 않은 분도 섞여 있어요.',c:[
 ['동의한 분께만 "(광고)"를 붙여 보낸다',()=>{S.cash-=k$(8);addB('d',1.05,1);return '보낸 수는 적지만 항의가 하나도 없어요. 거부 번호도 같이 적었어요.'}],
 ['명단 전체에 보낸다',()=>{S.cash-=k$(15);addB('d',1.12,1);later(1,'fineSms');return '반응이 바로 와요. 항의 전화도 같이요. "제 번호 어떻게 아셨어요?"'}]]},
{id:'cctv',e:'📹',t:'직원 휴게실에 카메라를?',w:()=>S.staff.length>=2?.8:0,q:()=>'재고가 자꾸 비니 보안 업체가 권해요. "휴게실에도 하나 다시죠. 몰래 다는 분들 많아요."',c:[
 ['매장에만 달고 안내판을 붙인다',()=>{S.cash-=k$(35);mood(1);return `${won(k$(35))}. 직원들에게도 어디를 찍는지 미리 알렸어요.`}],
 ['휴게실에도 몰래 단다',()=>{S.cash-=k$(35);mood(-24);trade(-13);later(1,'gossip');return '하루 만에 들켰어요. 옷 갈아입는 곳을 찍는 건 큰 범죄가 될 수 있어요. 바로 떼고 사과했지만 믿음이 무너졌어요.'}],
 ['안 단다. 재고 장부부터 고친다',()=>{S.hp-=4;return '알고 보니 판매 입력을 빼먹은 거였어요. 사람이 아니라 장부가 문제였어요.'}]]},
{id:'burn',e:'🫠',t:'몸이 말을 안 들어요',w:()=>S.hp<35?6:0,q:()=>'계단을 오르다 멈췄어요. 마지막으로 쉰 날이 언제였는지 기억이 안 나요.',c:[
 ['일주일 쉰다',()=>{S.hp+=38;addB('c',.88,1);return '강아지와 바닷가를 걸었어요. 가게는 생각보다 잘 돌아갔어요.'}],
 ['반차만 쓴다',()=>{S.hp+=12;return '병원 들러 수액 맞고 다시 출근했어요.'}],
 ['내가 빠지면 안 돼',()=>{S.hp-=8;return '거울 속 얼굴이 낯설어요.'}]]}
];
/* 나중에 터지는 결과 */
const fine=(p,a,t)=>()=>{if(R()>p)return null;const c=k$(a);S.cash-=c;rep(-.12);return '🚨 '+t+` ${won(c)}이 나갔어요.`};
const LATE={
fineLic:fine(.65,250,'무면허 가공이 보건소 점검에 걸렸어요. 벌금과 수습 비용으로'),fineCon:fine(.7,180,'그만둔 직원이 노동청에 신고했어요. 근로계약서를 안 준 벌금으로'),fineOnline:fine(.6,220,'콘택트렌즈 택배 판매가 신고됐어요. 벌금으로'),
fineAd:()=>{if(R()>.7)return null;addB('c',.6,1);rep(-.25);return '🚨 과장 광고로 영업정지를 받았어요. 이번 달은 문을 반쯤 닫아야 해요.'},
fineFake:fine(.75,420,'가짜 선글라스가 단속에 걸렸어요. 물건은 다 뺏기고 벌금으로'),fineRef:fine(.6,240,'소개비를 준 일이 알려졌어요. 벌금으로'),fineSms:fine(.65,130,'동의 없는 광고 문자로 신고당했어요. 과태료로'),
rivalWin:()=>{rep(.15);addB('d',1.12,3);return '🏪 길 건너 저가 매장에 갔던 손님들이 돌아와요. "역시 여기가 편해."'},
badreview:()=>{rep(-.2);return '⭐ 얼마 전 그 손님이 사진과 함께 긴 후기를 올렸어요. 평판이 떨어졌어요.'},
gossip:()=>{mood(-7);trade(-4);return pick(['💬 직원 단톡방에서 내 얘기가 돌고 있대요. 사기가 또 떨어졌어요.','💬 "대표 요즘 왜 저래?" 탈의실 앞에서 들어 버렸어요.','💬 다른 안경원 직원이 우리 가게 소문을 알고 있어요.'])},
aceLeave:()=>{const s=ace();if(s&&s.mood<62){S.staff=S.staff.filter(x=>x!==s);S.quits++;return `🚪 참으라고 했던 ${s.n} 선생님이 옆 동네로 옮겼어요.`}return null},
fakeReview:()=>{if(R()<.6){rep(-.35);S.cash-=k$(80);return `🚨 돈 준 후기가 들통났어요. 제재와 정리 비용 ${won(k$(80))}, 평판도 뚝.`}return null},
taxHit:()=>{const a=k$(420);S.cash-=a;return `🚨 세무 조사 안내문이 왔어요. 가산세까지 ${won(a)}. 숨긴 돈보다 훨씬 커요.`}};

/* ---------- 손님 상담 ---------- 첫 번째가 가장 알맞은 답 */
const CS=[
['👨‍🦳','책을 자꾸 멀리 떼야 보여요. 멀리는 잘 보이는데.',['노안 검사하고 돋보기·누진을 비교해 드린다','멀리 보는 도수를 더 올려 드린다','색 있는 렌즈를 권한다'],'40대 중반부터는 가까운 데 초점 맞추는 힘이 줄어요. 이걸 노안이라고 해요.'],
['👦','칠판 글씨가 흐려서 친구 공책을 봐요.',['시력검사 후 근시면 오목렌즈로 맞춘다','눈 나빠지니 안경은 미루자고 한다','볼록렌즈 돋보기를 드린다'],'근시는 먼 곳이 흐린 눈이에요. 가운데가 얇은 오목렌즈로 바로잡아요.'],
['🧑','도수가 아주 높아서 안경이 돌처럼 두꺼워요.',['굴절률 높은 렌즈에 작은 테를 권한다','큰 테에 넣어 드린다','가장 싼 기본 렌즈로 한다'],'굴절률이 높으면 같은 도수도 얇아져요. 근시 렌즈는 테가 작을수록 가장자리 두께도 줄어요.'],
['🎣','낚시할 때 물이 번쩍여서 아무것도 안 보여요.',['편광 렌즈를 보여 드린다','제일 까만 렌즈를 드린다','투명 렌즈면 된다고 한다'],'편광 렌즈는 물이나 도로에서 튕겨 온 눈부신 빛을 걸러 줘요.'],
['🚗','밤 운전이 눈부셔요. 선글라스를 끼면 될까요?',['밤엔 위험하니 도수 확인과 반사 방지 코팅을 권한다','옅은 선글라스를 판다','노란 렌즈면 다 해결된다고 한다'],'밤에 색 있는 렌즈를 쓰면 들어오는 빛이 줄어 더 안 보여요.'],
['⚽','축구할 때 쓸 아이 안경을 찾아요.',['잘 안 깨지는 스포츠용 렌즈와 고글을 권한다','유리 렌즈가 선명하다고 한다','평소 안경에 끈만 묶어 드린다'],'폴리카보네이트처럼 충격에 강한 렌즈가 눈을 지켜 줘요.'],
['👩','갑자기 한쪽 눈에 커튼을 친 것처럼 가려져요.',['지금 바로 안과로 가시라고 한다','도수를 다시 재 본다','안약을 권한다'],'망막에 급한 문제가 생긴 신호일 수 있어요. 안경보다 안과가 먼저예요.'],
['👩‍🦰','렌즈 끼고 잤더니 눈이 빨갛고 아파요.',['렌즈를 빼고 안과 진료를 권한다','새 렌즈로 바꿔 드린다','조금 참아 보라고 한다'],'콘택트렌즈를 끼고 자면 산소가 모자라고 감염 위험이 커져요.'],
['🧒','콘택트렌즈를 수돗물에 헹궈도 돼요?',['안 돼요, 전용 용액만 쓰라고 한다','급하면 괜찮다고 한다','정수기 물은 된다고 한다'],'물속 미생물이 눈에 심한 감염을 일으킬 수 있어요.'],
['👨‍💻','모니터와 서류를 번갈아 보면 목이 아파요.',['책상 거리에 맞춘 사무용 렌즈를 상담한다','먼 거리 안경 도수를 올린다','선글라스를 권한다'],'일하는 거리에 맞춘 렌즈를 쓰면 고개를 덜 들게 돼요.'],
['👵','다초점을 처음 썼더니 바닥이 울렁여요.',['피팅을 확인하고 보는 법과 적응 기간을 알려 드린다','바로 버리라고 한다','도수를 두 배로 올린다'],'아래쪽은 가까운 데를 보는 자리예요. 계단에선 턱을 당겨 위쪽으로 봐요. 계속 불편하면 다시 검안해요.'],
['🧑‍🎤','안경 닿는 데가 빨갛게 가려워요.',['티타늄 같은 소재로 바꿔 보자고 한다','더 꽉 조인다','향수를 뿌리라고 한다'],'니켈 같은 금속에 예민한 분이 있어요. 심하면 피부과도 권해요.'],
['👨','시력은 나오는데 글자가 겹쳐 번져 보여요.',['난시를 검사해 축에 맞춰 드린다','도수 없는 안경을 드린다','눈 운동만 권한다'],'난시는 빛이 한 점에 안 모이는 눈이에요. 렌즈 방향(축)이 중요해요.'],
['🏖️','까만 선글라스일수록 눈에 좋죠?',['자외선 차단 표시를 먼저 보시라고 한다','맞다며 제일 까만 걸 드린다','색만 예쁘면 된다고 한다'],'색만 진하고 자외선을 못 막으면 동공이 커져서 오히려 해로울 수 있어요.'],
['🚙','변색 렌즈가 차 안에선 왜 안 까매져요?',['앞유리가 자외선을 막아서라고 설명한다','불량이라고 한다','물에 담그라고 한다'],'변색 렌즈는 자외선을 받아야 색이 변해요. 차 앞유리가 그 빛을 많이 막아요.'],
['🧖','안경 쓰고 사우나 갔더니 렌즈가 갈라졌어요.',['열 때문에 코팅이 상했다고 알려 드린다','원래 그런 무늬라고 한다','햇볕에 말리라고 한다'],'렌즈와 코팅은 열에 늘어나는 정도가 달라서 뜨거우면 코팅이 갈라져요.'],
['👔','안경은 셔츠로 닦으면 되죠?',['먼지를 물로 헹군 뒤 전용 천으로 닦으라고 한다','셔츠가 제일이라고 한다','휴지로 세게 문지르라고 한다'],'마른 먼지째 문지르면 흠집이 나요.'],
['👶','다섯 살인데 TV 앞에 딱 붙어서 봐요.',['안과 검사를 먼저 받으시라고 한다','바로 안경을 맞춰 드린다','크면 낫는다고 한다'],'어린아이는 조절력이 강해서 안과에서 정확히 검사해야 해요. 여섯 살 이하는 안과가 먼저예요.'],
['💻','블루라이트 렌즈 쓰면 눈이 좋아져요?',['시력이 좋아지진 않는다고 솔직히 말한다','두 달이면 1.0이 된다고 한다','안 쓰면 큰일 난다고 한다'],'시력을 올려 주는 렌즈는 아니에요. 화면을 볼 땐 자주 쉬는 게 더 중요해요.'],
['🙍','새 안경인데 자꾸 코로 흘러내려요.',['코받침과 다리를 얼굴에 맞게 조절한다','원래 그렇다고 한다','도수를 바꾼다'],'흘러내리면 렌즈 중심이 어긋나 불편해져요. 피팅은 공짜지만 단골을 만들어요.'],
['👓','이 안경 6년 썼는데 도수 그대로 해 주세요.',['그사이 눈이 변했을 수 있으니 검안을 권한다','묻지 않고 그대로 만든다','무조건 한 단계 올린다'],'눈은 천천히 변해요. 그대로 만들면 새 안경이 처음부터 안 맞을 수 있어요.']
];

/* ---------- 저장 ---------- */
function fresh(name,color){S={v:1,nid:0,name,color,m:1,cash:2200,loan:2000,rep:3,trade:55,sup:60,hp:90,price:1,stores:1,lv:1,rent:190,eq:{},ads:{},staff:[],lots:[],pay:[],later:[],buff:[],seen:{},stance:1,vat:0,reg:0,sick:0,late:0,quits:0,right:0,asked:0,streak:0,hist:[],log:[],over:0,crown:0,acts:{}};
 S.staff.push(mk({n:'하늘',lic:true,em:'👩‍⚕️',sk:3,pay:285,mood:78,mo:3}));S.lots.push({k:'cash',a:700,age:0});log('문을 열었어요. 대출 2,000만 원과 직원 한 명, 진열장 하나로 시작!');save()}
function save(){if(S)put(KEY,S)}
function roll(){let n=0;S.pay.forEach(p=>{if(p.m<=S.m){p.m=S.m+1;p.a=Math.round(p.a*1.05);p.r=(p.r||0)+1;n+=p.a}});sup(-12);return n}

/* ---------- 한 달 흐름 ---------- */
function startMonth(){if(phase!=='home'||S.over)return;phase='buy';askBuy()}
function askBuy(){const er=expRev(),need=er*PRICE[S.price].c,st=stock(),mon=need?st/need:0;let pct=30,how='credit';
 const cons=S.sup>=25,cred=S.sup>=40;if(!cred)how='cash';
 card(`<div class="bq"><span class="be">📦</span><div><h3>이번 달, 얼마나 들여올까요?</h3><p>예상 매출은 <b>${won(er)}</b>쯤. 지금 재고는 <b>${won(st)}</b>, 약 <b>${mon.toFixed(1)}달치</b>예요.${oldS()>50?` 그중 ${won(oldS())}은 <b class="r">유행 지난 재고</b>예요.`:''}</p></div></div>
 <div class="bslide"><button type="button" data-s="-5" aria-label="줄이기">−</button><div><output id="bPct"></output><input id="bRng" type="range" min="0" max="90" step="5" value="30" aria-label="매출 대비 매입 비율"></div><button type="button" data-s="5" aria-label="늘리기">＋</button></div>
 <div class="bhow">${[['cash','💵 현금','6% 싸게, 돈은 지금 나가요',1],['consign','🤝 위탁',cons?'팔린 만큼만 내요. 대신 20% 비싸요':'업체가 거절했어요',cons],['credit','🗓️ 외상 이월',cred?'두 달 뒤에 갚아요':'거래처가 외상을 안 줘요',cred]].map(x=>`<button type="button" data-h="${x[0]}" ${x[3]?'':'disabled'}><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div>
 <p id="bSum" class="bsum"></p><button type="button" class="bgo" id="bBuy">이렇게 매입한다</button>`);
 const up=()=>{const a=Math.round(er*pct/100);$('bPct').textContent=`매출의 ${pct}% · ${won(a)}어치`;$('bRng').value=pct;document.querySelectorAll('#bCard [data-h]').forEach(b=>b.classList.toggle('on',b.dataset.h===how));
  $('bSum').innerHTML=!a?'이번 달은 있는 물건으로만 버텨요.':how==='cash'?`지금 <b>${won(a*.94)}</b>이 나가요. 통장에 ${won(S.cash-a*.94)} 남아요.`:how==='consign'?'안 팔린 물건은 석 달 뒤 돌려보내요. 위탁은 예상 매출의 25%까지만 받아 줘요.':`${(S.m+3)%12+1}월에 <b>${won(a)}</b>을 갚아야 해요. 지금까지 밀린 결제는 ${won(debt())}이에요.`;$('bBuy').disabled=how==='cash'&&a*.94>S.cash};
 $('bCard').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)pct=cl(pct+ +b.dataset.s,0,90);if(b.dataset.h)how=b.dataset.h;if(b.id==='bBuy')return buy(Math.round(er*pct/100),how,er);up()};
 $('bRng').oninput=e=>{pct=+e.target.value;up()};up()}
function buy(a,how,er){$('bCard').onclick=null;if(how==='consign')a=Math.min(a,Math.round(er*.25));if(a>0){S.lots.push({k:how,a,age:0});if(how==='cash'){S.cash-=Math.round(a*.94);sup(3)}if(how==='credit')S.pay.push({m:S.m+2,a,n:'물건값'});log(`매입 ${won(a)} (${{cash:'현금',consign:'위탁',credit:'외상 이월'}[how]})`)}
 snd('box');queue=[];for(const l of S.later.filter(x=>x.m<=S.m)){const t=LATE[l.id]();if(t){queue.push({note:t});log(t)}}S.later=S.later.filter(x=>x.m>S.m);
 const used=new Set();for(let i=0;i<(S.m<3?1:2);i++){const L=EV.filter(e=>!used.has(e.id)&&!(S.seen[e.id]&&S.m-S.seen[e.id]<(e.id==='squeeze'||e.id==='supcall'||e.id==='burn'?2:9))).map(e=>[e,e.w()]).filter(x=>x[1]>0);let r=R()*L.reduce((s,x)=>s+x[1],0);const p=L.find(x=>(r-=x[1])<0)||L[0];if(p){used.add(p[0].id);queue.push({ev:p[0]})}}
 phase='ask';hud();next()}
function next(){const q=queue.shift();if(!q)return trade0();if(q.note){card(`<div class="bq"><span class="be">⏰</span><div><h3>예전 선택이 돌아왔어요</h3><p>${esc(q.note)}</p></div></div><button type="button" class="bgo" id="bN">확인</button>`);$('bN').onclick=()=>{hud();next()};return}
 const e=q.ev;if(e.w()<=0)return next();S.seen[e.id]=S.m;card(`<div class="bq"><span class="be">${e.e}</span><div><h3>${e.t}</h3><p>${esc(e.q())}</p></div></div><div class="bch">${e.c.map((c,i)=>`<button type="button" data-i="${i}">${esc(c[0])}</button>`).join('')}</div>`);
 $('bCard').onclick=v=>{const b=v.target.closest('[data-i]');if(!b)return;$('bCard').onclick=null;const c=e.c[+b.dataset.i],o=snap(),t=c[1]();fix();log(`${e.t} → ${c[0]}`);snd('pick');hud();
  card(`<div class="bq"><span class="be">${e.e}</span><div><h3>${esc(c[0])}</h3><p>${esc(t)}</p></div></div>${diff(o)}<button type="button" class="bgo" id="bN">다음</button>`);$('bN').onclick=next}}
const snap=()=>({cash:S.cash,rep:S.rep,trade:S.trade,mood:avg('mood',0),hp:S.hp,sup:S.sup,n:S.staff.length});
function fix(){S.hp=cl(S.hp,0,100);S.cash=Math.round(S.cash)}
function diff(o){const n=snap(),L=[];const p=(t,d,f)=>{if(Math.abs(d)>=.5||f&&Math.abs(d)>.005)L.push(`<span class="${d>0?'up':'dn'}">${t} ${d>0?'▲':'▼'}${f?f(Math.abs(d)):Math.round(Math.abs(d))}</span>`)};p('💰',n.cash-o.cash,won);p('⭐ 평판',n.rep-o.rep,x=>x.toFixed(2));if(n.n&&n.n===o.n)p('🙂 사기',n.mood-o.mood);p('🗣️ 업계 평판',n.trade-o.trade);p('🚚 거래처',n.sup-o.sup);p('❤️ 체력',n.hp-o.hp);return L.length?`<div class="bdf">${L.join('')}</div>`:''}

/* 영업: 결과를 먼저 계산하고 화면에서는 흘러가게 보여 준다 */
function calc(){const d=demand()*(.93+R()*.14),c=cap(),sv0=Math.min(d,c),tk=ticket(),cg=PRICE[S.price].c;let need=sv0*tk*cg;const st=stock();const sv=need>st?sv0*st/Math.max(1,need):sv0;need=Math.min(need,st);
 let left=need,cons=0;S.lots.sort((a,b)=>b.age-a.age);for(const l of S.lots){const u=Math.min(l.a,left);l.a-=u;left-=u;if(l.k==='consign')cons+=u*1.2}S.lots=S.lots.filter(l=>l.a>1);
 return{d:Math.round(d),c:Math.round(c),sv:Math.round(sv),noStaff:Math.round(d-sv0),noStock:Math.round(sv0-sv),rev:Math.round(sv*tk),cogs:Math.round(need),cons:Math.round(cons),load:d/Math.max(1,c),bonus:0}}
let T0=0,DUR=13,asks=[],curC=null;
function trade0(){phase='trade';res=calc();res.o=snap();const pool=CS.map((_,i)=>i).filter(i=>!(S.lastCs||[]).includes(i));asks=[];for(let i=0;i<3&&pool.length;i++)asks.push(pool.splice(Math.floor(R()*pool.length),1)[0]);S.lastCs=(S.lastCs||[]).concat(asks).slice(-15);T0=0;res.p=0;cust=[];
 card(`<div class="blive"><div><small>${cal()}월 매출</small><b id="bRev">0</b></div><div><small>다녀간 손님</small><b id="bSv">0명</b></div><div><small>상담 연속 성공</small><b id="bSt">${S.streak}</b></div></div><p class="bmu" id="bMu">문을 열었어요. 손님이 말을 걸면 직접 상담해 주세요!</p>`);snd('bell')}
function consult(i){curC=i;const c=CS[i],o=[0,1,2].sort(()=>R()-.5);card(`<div class="bq"><span class="be">${c[0]}</span><div><h3>"${esc(c[1])}"</h3><p>대표님이라면 어떻게 하시겠어요?</p></div></div><div class="bch">${o.map(k=>`<button type="button" data-i="${k}">${esc(c[2][k])}</button>`).join('')}</div>`);snd('door');
 $('bCard').onclick=v=>{const b=v.target.closest('[data-i]');if(!b)return;$('bCard').onclick=null;const ok=b.dataset.i==='0';S.asked++;let x;if(ok){S.right++;S.streak++;S.reg+=5+Math.min(5,S.streak);rep(.035);x=Math.round(ticket()*(1.5+Math.min(6,S.streak)*.5)*Math.sqrt(S.stores));res.bonus+=x;snd('coin')}else{S.streak=0;rep(-.05);snd('bad')}hud();
  card(`<div class="bq"><span class="be">${ok?'😊':'😕'}</span><div><h3>${ok?`손님이 웃으며 나가요! +${won(x)}`:'손님이 고개를 갸웃하며 나가요'}</h3><p>${ok?'':`알맞은 답은 <b>${esc(c[2][0])}</b>. `}${esc(c[3])}</p></div></div><button type="button" class="bgo" id="bN">다음 손님</button>`);
  $('bN').onclick=()=>{curC=null;card(`<div class="blive"><div><small>${cal()}월 매출</small><b id="bRev"></b></div><div><small>다녀간 손님</small><b id="bSv"></b></div><div><small>상담 연속 성공</small><b id="bSt">${S.streak}</b></div></div><p class="bmu" id="bMu">${esc(pick(live()))}</p>`);live2()}}}
function live(){const L=['문 종소리가 울려요.','가공실에서 렌즈 깎는 소리가 나요.'];if(res.load>1.15)L.push('대기 의자가 꽉 찼어요. 그냥 나가는 손님이 보여요…','직원들이 점심을 못 먹고 있어요.');if(res.load<.7)L.push('조용하네요. 시계 소리가 들려요.','직원이 테를 세 번째 닦고 있어요.');if(res.noStock>5)L.push('"찾으시는 테가 다 나갔어요…" 물건이 모자라요!');if(avg('mood',60)<40)L.push('직원들이 나를 보더니 말을 멈춰요.');if(avg('mood',60)>75)L.push('안쪽에서 웃음소리가 들려요.');return L}
function live2(){if($('bRev')){$('bRev').textContent=won((res.rev)*res.p+res.bonus);$('bSv').textContent=Math.round(res.sv*res.p)+'명'}}
function tick(dt){if(phase!=='trade'||curC!=null)return;T0+=dt;res.p=Math.min(1,T0/DUR);live2();const k=[.18,.48,.78][3-asks.length];if(asks.length&&res.p>=k)return consult(asks.shift());if(res.p>=1)close()}

/* 월말 결산 */
function close(){phase='close';const f=fixed(),r=res,rev=r.rev+r.bonus,L=[];r.tot=rev;r.f=f;const ins=Math.round(f.wage*.1),cardFee=Math.round(rev*.015),vat=Math.round(rev*.045);S.vat+=vat;const care=S.stance===2?S.staff.length*8:0;
 let due=dueNow();S.pay=S.pay.filter(p=>p.m>S.m);if(due)sup(3);
 r.profit=Math.round(rev-r.cogs-r.cons*.17-f.rent-f.wage-ins-f.misc-f.int-cardFee-vat-care-f.life);
 let bn=0;if(S.bonus&&r.profit>100){bn=Math.round(r.profit*.1);mood(3)}
 let vp=0;if([1,7].includes(cal())){vp=S.vat;S.vat=0}
 let arrears=S.late;S.late=0;
 S.cash=Math.round(S.cash+rev-r.cons-f.rent-f.wage-ins-f.misc-f.int-cardFee-care-f.life-due-vp-bn-arrears);
 r.rows=[['매출',rev,'u'],['팔린 물건값 (이미 매입)',null,won(r.cogs)],r.cons?['위탁 판매분 정산',-r.cons]:0,['월급 '+S.staff.length+'명',-f.wage],['4대보험 회사 몫',-ins],['임대료 '+S.stores+'곳',-f.rent],['관리비·카드 수수료',-f.misc-cardFee],['대출 이자',-f.int],['내 생활비',-f.life],due?['거래처 결제',-due]:0,vp?['부가세 반년 치',-vp]:0,care?['직원 간식·밥값',-care]:0,bn?['성과급',-bn]:0,arrears?['밀린 월급',-arrears]:0].filter(Boolean);
 /* 사람 */
 const ld=r.load;S.staff.forEach(s=>{s.mo++;let d=ld>1.35?-13:ld>1.12?-7:ld<.55?-3:3;d+=[-14,0,6][S.stance]+(68-s.mood)*.08;s.mood=cl(s.mood+d+ri(-2,2),0,100);if(s.mo%7===0&&s.sk<5)s.sk++});
 trade([-5,.6,2][S.stance]);S.hp=cl(S.hp+(ld>1.12?-9:ld>.95?-3:4),0,100);
 const notes=[];const low=S.staff.filter(s=>s.mood<40);if(low.length){mood(-3,s=>s.mood>=40);trade(-1.5);notes.push(pick([`💬 ${low[0].n} 선생님이 탈의실에서 대표 뒷담화를 했대요.`,`💬 직원들만 있는 단톡방이 새로 생겼어요.`,`💬 ${low[0].n} 선생님 휴대폰에 구인 앱이 깔렸어요.`]))}
 for(const s of S.staff.slice()){if(R()<(s.mood<22?.6:s.mood<36?.2:.006)){S.staff=S.staff.filter(x=>x!==s);S.quits++;trade(-3);const sv=s.mo>=12?Math.round(s.pay*s.mo/12):0;S.cash-=sv;notes.push(`🚪 ${s.n} 선생님이 사표를 냈어요.${sv?` 퇴직금 ${won(sv)}.`:''} ${s.mood<36?'"더는 못 하겠어요."':'"이사를 가게 돼서요."'}`)}}
 if(S.sick>0){S.sick--;if(!S.sick){S.hp=45;notes.push('🏥 퇴원했어요. 다시 매장에 서요.')}}else if(S.hp<=0){S.sick=1;S.hp=5;notes.push('🏥 매장에서 쓰러졌어요. 다음 달은 나 없이 돌아가야 해요.')}
 /* 평판·재고 */
 const lost=(r.noStaff+r.noStock)/Math.max(1,r.d),sat=(avg('mood',55)-60)/260+(avg('sk',3)-3)*.05-lost*.75+S.lv*.022;rep(cl(sat,-.3,.2)-(S.rep-3)*.03);
 S.lots.forEach(l=>{l.age++;if(l.age>=5&&l.k!=='consign')l.a*=.88});const back=S.lots.filter(l=>l.k==='consign'&&l.age>=3).reduce((a,l)=>a+l.a,0);S.lots=S.lots.filter(l=>!(l.k==='consign'&&l.age>=3)&&l.a>5);if(back>30)notes.push(`🤝 안 팔린 위탁 물건 ${won(back)}어치를 돌려보냈어요.`);
 for(const k in S.ads)S.ads[k]=Math.max(0,S.ads[k]-1);S.acts={};
 if(cal()===12){S.staff.forEach(s=>s.pay=Math.round(s.pay*1.035));if(S.staff.length)notes.push('📈 새해 최저임금이 올라 직원 월급도 조금씩 올랐어요.')}
 if(!S.staff.length)notes.push('😮‍💨 직원이 한 명도 없어요. 검안도, 가공도, 청소도 나 혼자예요.');
 S.hist.push([S.m,rev,r.profit,S.cash]);if(S.hist.length>24)S.hist.shift();r.notes=notes;r.why=why(r);notes.forEach(log);log(`${cal()}월 매출 ${won(rev)}, 이익 ${won(r.profit)}`);
 snd(r.profit>=0?'win':'bad');hud();save();S.cash<0?crisis():report()}
function why(r){const L=[],t=ticket();if(r.noStaff>r.d*.06)L.push([r.noStaff*t,`손이 모자라 손님 <b>${r.noStaff}명</b>을 그냥 보냈어요. 약 ${won(r.noStaff*t)}어치예요.`]);if(r.noStock>r.d*.04)L.push([r.noStock*t*1.2,`찾는 물건이 없어 <b>${r.noStock}명</b>이 빈손으로 나갔어요. 매입이 적었어요.`]);
 const old=oldS();if(old>150)L.push([old,`유행 지난 재고가 <b>${won(old)}</b> 쌓였어요. 매달 값이 떨어져요.`]);if(r.load<.62&&S.staff.length)L.push([r.f.wage*.4,'손님보다 직원이 많아요. 월급이 매출을 먹고 있어요.']);if((r.f.wage*1.1)/r.tot>.36&&r.load>=.62)L.push([r.f.wage*.2,`월급이 매출의 <b>${Math.round(r.f.wage*110/r.tot)}%</b>예요. 보통 30% 아래로 맞춰요.`]);
 const nx=dueNow(1);if(nx>S.cash*.8&&nx>0)L.push([nx,`다음 달 거래처 결제가 <b>${won(nx)}</b>이에요. 통장엔 ${won(S.cash)}.`]);if([12,6].includes(cal())&&S.vat>100)L.push([S.vat,`다음 달에 부가세 <b>${won(S.vat)}</b>이 나가요.`]);
 if(debt()>S.cash*.3&&debt()>200)L.push([debt()*.5,`아직 안 갚은 물건값이 <b>${won(debt())}</b> 있어요. 통장에 있다고 다 내 돈이 아니에요.`]);
 L.sort((a,b)=>b[0]-a[0]);return L.length?L.slice(0,2).map(x=>x[1]):[r.profit>0?'손님, 사람, 물건이 잘 맞아떨어진 달이었어요.':'매출이 고정비를 못 넘었어요. 광고나 가격, 평판을 살펴볼 때예요.']}
function report(){const r=res,rank=RANK.filter(x=>x[0]<=S.stores).pop()[1];card(`<div class="brp"><h3>${cal()}월 결산 <span class="${r.profit>=0?'up':'dn'}">${r.profit>=0?'흑자':'적자'} ${won(Math.abs(r.profit))}</span></h3>
 <ul class="bwhy">${r.why.map(x=>`<li>${x}</li>`).join('')}${r.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${diff(r.o)}
 <details><summary>돈이 어디로 갔나 보기</summary><table>${r.rows.map(x=>`<tr><td>${x[0]}</td><td class="${x[1]==null?'':x[1]>=0?'up':'dn'}">${x[1]==null?x[2]:won(x[1])}</td></tr>`).join('')}<tr><td><b>통장에 남은 돈</b></td><td><b>${won(S.cash)}</b></td></tr></table><p class="bmu">가맹점 살림도 알기 쉽게 한 통장으로 합쳐 보여 줘요. 이익은 팔린 물건값과 쌓이는 부가세까지 뺀 진짜 남은 돈이에요. 결제가 몰리면 이익이 나도 통장은 줄 수 있어요.</p></details></div><button type="button" class="bgo" id="bN">${cal()===12?'새해로':'다음 달 준비하기'}</button>`);
 $('bN').onclick=()=>{S.m++;phase='home';const b=get(KBEST,{s:0,m:0});if(S.stores>b.s||S.stores===b.s&&S.m-1>b.m)put(KBEST,{s:S.stores,m:S.m-1});save();if(S.stores>=10&&!S.crown){S.crown=1;save();return crown()}home()}}
function crisis(){phase='crisis';const lack=-S.cash,room=Math.max(0,loanMax()-S.loan),pend=S.staff.length&&!S.late?Math.round(res.f.wage):0,st=stock();snd('bad');
 const o=[];if(room>=300)o.push(['bank',`🏦 은행에서 ${won(Math.min(room,Math.max(500,Math.ceil((lack+300)/100)*100)))} 빌린다`,'이자는 매달 나가요']);if(st>120)o.push(['dump',`🏷️ 재고를 땡처리한다 (+${won(st*.4)})`,'원가의 40%만 건져요. 다음 달 팔 물건이 사라져요']);if(pend)o.push(['late',`😣 월급을 다음 달로 미룬다 (+${won(pend)})`,'임금 체불은 법을 어기는 일이에요. 소문이 빨라요']);if(S.stores>1)o.push(['shut',`🔻 매장 하나를 정리한다 (+${won(1600)})`,'가맹점에 넣은 지원금 일부를 돌려받아요']);if(res.dueRoll==null&&res.rows.some(x=>x[0]==='거래처 결제')&&S.sup>=20)o.push(['roll','🙏 거래처에 결제를 한 달 미뤄 달라고 한다','이자가 붙고 신용이 떨어져요']);o.push(['end','🔒 가게 문을 닫는다','여기까지예요']);
 card(`<div class="bq cr"><span class="be">🚨</span><div><h3>${won(lack)}이 모자라요</h3><p>월급날인데 통장이 비었어요. 오늘 안에 막아야 해요.</p></div></div><div class="bch">${o.map(x=>`<button type="button" data-k="${x[0]}"><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div>`);
 $('bCard').onclick=v=>{const b=v.target.closest('[data-k]');if(!b)return;$('bCard').onclick=null;const k=b.dataset.k;if(k==='bank'){const a=Math.min(room,Math.max(500,Math.ceil((lack+300)/100)*100));S.loan+=a;S.cash+=a;log(`급하게 ${won(a)} 대출`)}if(k==='dump'){S.cash+=Math.round(st*.4);S.lots=[];log('재고 땡처리')}if(k==='late'){S.late=pend;S.cash+=pend;mood(-26);trade(-18);log('월급을 밀렸어요');res.notes.push('😣 월급을 못 줬어요. 직원들 눈을 못 보겠어요.')}if(k==='shut'){S.stores--;S.cash+=1600;mood(-8);log('매장 하나를 정리했어요')}if(k==='roll'){const x=-res.rows.find(x=>x[0]==='거래처 결제')[1],a=x;res.dueRoll=1;S.pay.push({m:S.m+1,a:Math.round(a*1.05),n:'미룬 결제',r:1});S.cash+=a;sup(-15);log('거래처 결제를 미뤘어요')}if(k==='end')return bust();fix();hud();save();S.cash<0?crisis():(phase='close',report())}}
function bust(){phase='over';S.over=1;const b=get(KBEST,{s:0,m:0});if(S.stores>b.s||S.stores===b.s&&S.m>b.m)put(KBEST,{s:S.stores,m:S.m});const y=Math.floor(S.m/12),mm=S.m%12;log('가게 문을 닫았어요');const cause=S.trade<25?'안경사들 사이에 소문이 나서 사람을 못 구한 게 컸어요.':stock()+debt()>fixed().wage*4?'팔 수 있는 것보다 많이 들여온 물건값이 발목을 잡았어요.':S.loan>4000?'빌린 돈의 이자와 고정비가 매출보다 빨리 자랐어요.':'손님이 줄어도 월세와 월급은 그대로였어요.';
 card(`<div class="bend"><span class="be">🔒</span><h3>${esc(S.name)}, 불을 껐어요</h3><p>${y?y+'년 ':''}${mm?mm+'개월 ':''}동안 매장 ${S.stores}곳. 손님 ${S.right}분을 제대로 도와드렸어요.</p><p><b>${cause}</b></p><p class="bmu">이번에 배운 게 다음 가게의 밑천이에요.</p></div><button type="button" class="bgo" id="bN">다시 창업하기</button><button type="button" class="bsub" id="bSh">친구한테 자랑하기</button><p class="bmu">이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><div id="bAd"></div>`);
 put(KEY,null);$('bN').onclick=()=>intro();$('bSh').onclick=()=>share();ad();hud()}
function crown(){card(`<div class="bend"><span class="be">👑</span><h3>${esc(S.name)} 10호점!</h3><p>진열장 하나로 시작해 ${Math.floor(S.m/12)}년 ${S.m%12}개월. 이제 전국 어디서나 이 간판이 보여요.</p><p><b>${S.trade>65?'직원들이 "대표님 밑에서 배웠다"고 자랑해요.':S.trade<35?'매장은 열 곳인데, 같이 밥 먹을 직원은 없네요.':'돌아보니 버틴 게 실력이었어요.'}</b></p></div><button type="button" class="bgo" id="bN">회장님으로 계속하기</button><button type="button" class="bsub" id="bSh">친구한테 자랑하기</button>`);snd('win');burst=140;$('bN').onclick=()=>home();$('bSh').onclick=()=>share()}
async function share(){const u='https://ttokttokgame.com/optshop.html',t=`내 안경원 "${S.name}" ${S.stores}호점까지 ${S.m}개월 버텼어요! 너는 몇 호점까지 갈 수 있어?`;try{if(navigator.share){await navigator.share({title:'똑똑 안경원 키우기',text:t,url:u});return}}catch(e){return}try{await navigator.clipboard.writeText(t+'\n'+u);$('bSh').textContent='복사됐어요! 카톡에 붙여넣기'}catch(e){$('bSh').textContent='주소창의 링크를 복사해 주세요'}}
function ad(){const b=$('bAd');if(!b)return;const w=cl(Math.round(b.clientWidth||300),260,360);b.innerHTML=`<iframe src="cp-banner.html?w=${w}&h=150&r=${Date.now()}" width="${w}" height="150" frameborder="0" scrolling="no" title="쿠팡 추천 상품" style="display:block;margin:0 auto;max-width:100%"></iframe>`}

/* ---------- 준비 화면(내가 직접 만지는 곳) ---------- */
let say='';
function home(m){phase='home';if(m!=null)say=m;hud();const er=expRev(),d=demand(),c=cap(),oc=openCost();
 const goal=S.stores>=10?'10호점 달성! 어디까지 갈까요?':`${S.stores+1}호점까지 ${S.cash>=oc?'지금 낼 수 있어요!':won(oc-S.cash)+' 더'}`;
 const P={shop:()=>`<div class="bgoal"><b>${goal}</b><div class="bbar"><i style="width:${S.stores>=10?100:cl(S.cash/oc*100,2,100)}%"></i></div></div>
  <div class="bl">${it('open','🏬',`${S.stores+1}호점 내기`,`안경사 한 사람은 안경원 한 곳만 열 수 있어요. 그래서 실력 ★3 이상 안경사가 점주가 되는 가맹점이에요. 개점 지원금 ${won(oc)} · 점주 후보 ${heads()}/${S.stores}명`,S.cash>=oc&&S.stores<10&&heads()>=S.stores,S.stores>=10?'완료':'출점')}
  ${S.lv<5?it('lv','🎨',LV[S.lv+1]+'로 키우기',`공사비 ${won(LVC[S.lv]*(1+.25*(S.stores-1)))}. 손님이 늘고 평판이 좋아져요`,S.cash>=LVC[S.lv]*(1+.25*(S.stores-1)),'공사'):''}
  ${Object.entries(EQ).map(([k,q])=>S.eq[k]?'':it('eq:'+k,q.e,q.n,`${won(q.c*(1+.3*(S.stores-1)))}. ${q.x}`,S.cash>=q.c*(1+.3*(S.stores-1)),'구입')).join('')}</div>
  <h4>가격대</h4><div class="bseg">${PRICE.map((p,i)=>`<button type="button" data-a="price:${i}" class="${S.price===i?'on':''}">${p.n}<small>${p.x}</small></button>`).join('')}</div>`,
 staff:()=>`<p class="bmu">손님 약 <b>${Math.round(d)}명</b>이 올 것 같고, 지금 인원으로 <b>${Math.round(c)}명</b>을 받을 수 있어요. ${d>c*1.08?'<b class="r">손이 모자라요.</b>':d<c*.62?'<b class="r">사람이 남아요.</b>':'딱 좋아요.'}</p>
  <h4>직원 대하는 방식</h4><div class="bseg">${[['다그치기','당장은 빨라져요'],['평소대로','있는 그대로'],['챙기기','밥값이 들어요']].map((x,i)=>`<button type="button" data-a="st:${i}" class="${S.stance===i?'on':''}">${x[0]}<small>${x[1]}</small></button>`).join('')}</div>
  <h4>사람 구하기 <small>업계 평판 ${Math.round(S.trade)}</small></h4><div class="bl">${it('hire:board','📋','무료 게시판','0원. 연락이 뜸해요',!S.acts.board,'올리기')}${it('hire:site','💻','구인 사이트 광고','40만. 가장 많이 써요',!S.acts.site&&S.cash>=40,'광고')}${it('hire:head','🤝','지인 소개','사례비 150만. 경력자가 와요',!S.acts.head&&S.cash>=150,'부탁')}</div>
  <h4>함께 일하는 사람 ${S.staff.length}명</h4><div class="bl">${S.staff.map(s=>`<div class="bi"><span class="e">${s.em}</span><div><b>${s.n} ${s.lic?'안경사':'판매'}</b><small>실력 ${'★'.repeat(s.sk)} · 월 ${won(s.pay)} · ${s.mo}개월${s.mo<2?' · 배우는 중':''}</small><div class="bbar m"><i style="width:${s.mood}%;background:${s.mood<36?'#e63946':s.mood<60?'#f4a261':'#2a9d8f'}"></i></div></div><div class="ba"><button type="button" data-a="meal:${s.id}" ${S.acts['m'+s.id]?'disabled':''} title="6만 원">밥 사기</button><button type="button" data-a="fire:${s.id}">${S.acts.f===s.id?'정말요?':'내보내기'}</button></div></div>`).join('')||'<p>아무도 없어요. 내가 다 해야 해요.</p>'}${S.staff.length>1?it('party','🔥','옥상 장어 회식',`${won(S.staff.length*6+15)}. 가끔 하면 사기가 올라요`,!S.acts.party&&S.cash>=S.staff.length*6+15,'굽기'):''}</div>`,
 ad:()=>`<p class="bmu">광고는 손님을 데려올 뿐이에요. 받을 사람과 물건이 없으면 그냥 돌아가요.</p><div class="bl">${Object.entries(ADS).map(([k,a])=>{const c=k$(a.c);return it('ad:'+k,a.e,a.n,S.ads[k]>0?`${S.ads[k]}달 남았어요`:`${won(c)} · ${a.m}달 동안`,!(S.ads[k]>0)&&S.cash>=c,'광고')}).join('')}</div>`,
 money:()=>`<div class="bl money"><div><span>통장</span><b>${won(S.cash)}</b></div><div><span>은행 빚 <small>한도 ${won(loanMax())}</small></span><b class="r">${won(S.loan)}</b></div><div><span>쌓이는 부가세 <small>1월·7월 납부</small></span><b class="r">${won(S.vat)}</b></div>${S.late?`<div><span>밀린 월급</span><b class="r">${won(S.late)}</b></div>`:''}<div><span>재고</span><b>${won(stock())}</b></div><div><span>매달 나가는 고정비</span><b>${won(Object.values(fixed()).reduce((a,b)=>a+b,0))}</b></div></div>
  <h4>거래처에 갚을 날</h4>${S.pay.length?`<div class="bl money">${Object.entries(S.pay.reduce((o,p)=>(o[p.m]=(o[p.m]||0)+p.a,o),{})).sort((a,b)=>a[0]-b[0]).map(([m,a])=>`<div><span>${+m<=S.m?'<b class="r">이번 달</b>':(+m+1)%12+1+'월'}</span><b>${won(a)}</b></div>`).join('')}</div>`:'<p class="bmu">밀린 결제가 없어요.</p>'}
  <div class="bseg"><button type="button" data-a="loan" ${loanMax()-S.loan>=500?'':'disabled'}>500만 빌리기<small>이자 매달 0.6%</small></button><button type="button" data-a="repay" ${S.loan>0&&S.cash>=500?'':'disabled'}>500만 갚기<small>이자가 줄어요</small></button></div>${S.hist.length>1?chart():''}`,
 log:()=>`<div class="blog">${S.log.map(l=>`<p><b>${l[0]}달째</b> ${esc(l[1])}</p>`).join('')}</div><button type="button" class="bsub" data-a="reset">${S.acts.reset?'정말 처음부터 할까요?':'처음부터 다시 창업하기'}</button>`};
 card(`${say?`<p class="bsay" role="status">${say}</p>`:''}<button type="button" class="bgo big" id="bN">${cal()}월 장사 시작 <small>${seaTxt()}</small></button><div class="btab" role="tablist">${[['shop','🏬 키우기'],['staff','👥 사람'],['ad','📣 광고'],['money','💰 돈'],['log','📒 기록']].map(t=>`<button type="button" role="tab" aria-selected="${tab===t[0]}" data-t="${t[0]}" class="${tab===t[0]?'on':''}">${t[1]}</button>`).join('')}</div><div class="bpan">${P[tab]()}</div>`,1);
 $('bN').onclick=startMonth;$('bCard').onclick=e=>{const t=e.target.closest('[data-t]');if(t){tab=t.dataset.t;return home('')}const a=e.target.closest('[data-a]');if(a&&!a.disabled)act(a.dataset.a)}}
const it=(a,e,n,x,ok,b)=>`<div class="bi"><span class="e">${e}</span><div><b>${n}</b><small>${x}</small></div><div class="ba"><button type="button" class="y" data-a="${a}" ${ok?'':'disabled'}>${b}</button></div></div>`;
function chart(){const H=S.hist.slice(-12),mx=Math.max(...H.map(h=>Math.abs(h[2])),1);return `<h4>최근 이익</h4><div class="bch2">${H.map(h=>`<div title="${h[0]}달째 ${won(h[2])}"><i class="${h[2]>=0?'p':'n'}" style="height:${Math.max(3,Math.abs(h[2])/mx*46)}px"></i></div>`).join('')}</div>`}
function act(a){const[k,v]=a.split(':');let m='';
 if(k==='price'){S.price=+v;m=`가격대를 '${PRICE[v].n}'으로 바꿨어요.`}
 if(k==='st'){S.stance=+v;m=['"다들 정신 차려!" 이번 달은 빨라지겠지만, 마음은 멀어져요.','평소대로 대하기로 했어요.','간식 냉장고를 채우고 퇴근 시간을 지키기로 했어요.'][v]}
 if(k==='open'){const c=openCost();if(S.cash<c||S.stores>=10||heads()<S.stores)return;S.cash-=c;S.stores++;m=`🎉 ${S.stores}호점이 문을 열었어요! 이제 ${RANK.filter(x=>x[0]<=S.stores).pop()[1]}이에요. 일할 사람과 물건을 챙겨 주세요.`;rep(-.04);burst=90;snd('win');log(`${S.stores}호점 개업!`)}
 if(k==='lv'){const c=Math.round(LVC[S.lv]*(1+.25*(S.stores-1)));if(S.cash<c)return;S.cash-=c;S.lv++;rep(.15);m=`🎨 공사가 끝났어요. 이제 '${LV[S.lv]}'예요!`;burst=70;snd('win');log(`매장 공사: ${LV[S.lv]}`)}
 if(k==='eq'){const c=Math.round(EQ[v].c*(1+.3*(S.stores-1)));if(S.cash<c)return;S.cash-=c;S.eq[v]=1;m=`${EQ[v].e} ${EQ[v].n}, 들였어요!`;snd('coin');log(`${EQ[v].n} 구입`)}
 if(k==='ad'){const c=k$(ADS[v].c);if(S.cash<c)return;S.cash-=c;S.ads[v]=ADS[v].m;m=`${ADS[v].e} ${ADS[v].n}를 시작했어요.`;log(`${ADS[v].n} ${won(c)}`)}
 if(k==='loan'){S.cash+=500;S.loan+=500;m='500만 원을 빌렸어요. 통장이 두둑해 보여도 내 돈은 아니에요.'}
 if(k==='repay'){const p=Math.min(500,S.loan);S.cash-=p;S.loan-=p;m=S.loan?'500만 원을 갚았어요.':'🎉 은행 빚을 다 갚았어요!'}
 if(k==='meal'){const s=S.staff.find(x=>x.id==v);S.cash-=6;S.acts['m'+v]=1;s.mood=cl(s.mood+9,0,100);m=`🍲 ${s.n} 선생님과 밥을 먹었어요. "${s.mood<45?'…솔직히 요즘 좀 힘들었어요.':'대표님도 많이 드세요!'}"`}
 if(k==='party'){const c=S.staff.length*6+15;S.cash-=c;S.acts.party=1;const again=S.lastParty&&S.m-S.lastParty<3;S.lastParty=S.m;mood(again?2:12);m=again?'🔥 또 장어예요. "대표님… 저 약속이 있는데요."':'🔥 옥상에서 장어를 구웠어요. 오랜만에 다 같이 웃었어요.'}
 if(k==='fire'){const s=S.staff.find(x=>x.id==v);if(S.acts.f!==s.id){S.acts.f=s.id;const p=s.mo>=3?s.pay:0;m=`${s.n} 선생님을 내보낼까요? ${p?`갑자기 내보내면 해고예고수당 ${won(p)}을 줘야 해요.`:'석 달이 안 돼 해고예고수당은 없어요.'} 한 번 더 누르면 결정돼요.`}else{const p=s.mo>=3?s.pay:0,sv=s.mo>=12?Math.round(s.pay*s.mo/12):0;S.cash-=p+sv;S.staff=S.staff.filter(x=>x!==s);mood(-9);trade(-6);S.acts.f=0;m=`${s.n} 선생님이 짐을 쌌어요. ${p+sv?won(p+sv)+'이 나갔어요. ':''}남은 직원들이 말이 없어요.`;log(`${s.n} 선생님을 내보냈어요`)}}
 if(k==='hire')return hire(v);
 if(k==='reset'){if(S.acts.reset){put(KEY,null);return intro()}S.acts.reset=1}
 fix();save();home(m)}
function hire(v){S.acts[v]=1;const c={board:0,site:40,head:150}[v];S.cash-=c;const T=S.trade;let n=Math.round({board:.5,site:1.5,head:1.1}[v]*T/50+R()*.9-.15);if(T<25&&v!=='head'||T<10)n=0;n=cl(n,0,3);save();
 if(!n){S.hp=cl(S.hp-2,0,100);hud();card(`<div class="bq"><span class="be">📵</span><div><h3>${T<25?'전화 한 통 없어요':'이번엔 연락이 없네요'}</h3><p>${T<25?'안경사들 사이에 "거긴 가지 마라"는 말이 돈대요. 직원을 챙기고, 약속을 지키면서 시간을 들여야 소문이 바뀌어요.':'안경사는 늘 귀해요. 업계 평판이 좋을수록 지원자가 많아져요.'}</p></div></div><button type="button" class="bgo" id="bN">돌아가기</button>`);$('bN').onclick=()=>home('');return}
 const L=[...Array(n)].map(()=>{const s=mk(v==='head'?{sk:ri(3,5),lic:true,em:pick(EM.slice(0,2))}:{});s.pay=Math.round((s.lic?265:228)+s.sk*14)+(v==='head'?20:0)+(T<40?20:0);s.w=pick(s.sk>=4?['"검안은 자신 있습니다."','"전 매장에서 단골이 꽤 있었어요."']:s.sk<=1?['"처음이지만 빨리 배울게요!"','"학교를 막 졸업했어요."']:['"오래 다닐 곳을 찾고 있어요."','"전 매장이 너무 바빠서 나왔어요."','"주말 하루는 꼭 쉬고 싶어요."']);return s});
 const rd=()=>{hud();card(`<div class="bq"><span class="be">📞</span><div><h3>${L.length?`${L.length}명이 면접을 보러 왔어요`:'면접이 끝났어요'}</h3><p>처음 두 달은 일을 배우느라 손이 느려요.${T<40?' 소문 탓인지 다들 월급을 조금 더 불러요.':''}</p></div></div><div class="bl">${L.map((s,i)=>`<div class="bi"><span class="e">${s.em}</span><div><b>${s.n} ${s.lic?'안경사':'판매'}</b><small>실력 ${'★'.repeat(s.sk)} · 희망 월급 ${won(s.pay)}</small><small>${s.w}</small></div><div class="ba"><button type="button" class="y" data-i="${i}">함께해요</button></div></div>`).join('')}</div><button type="button" class="bsub" id="bN">그만 보기</button>`);$('bN').onclick=()=>{$('bCard').onclick=null;home('')};$('bCard').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const s=L.splice(+b.dataset.i,1)[0];delete s.w;S.staff.push(s);log(`${s.n} 선생님이 들어왔어요`);snd('coin');save();if(L.length)rd();else{$('bCard').onclick=null;home(`🤝 ${s.n} 선생님이 합류했어요!`)}}};rd()}
function intro(){phase='intro';S=null;let col='#e63946';const C=['#e63946','#1d6fb8','#2a9d8f','#f08a24','#7b4fc9','#2b2d42'];hud();card(`<div class="bin"><h3>내 이름으로 안경원을 열어요</h3><p>대출 2,000만 원, 직원 한 명, 진열장 하나. 매달 매입과 사람과 돈을 직접 결정해요. 잘하면 10호점, 잘못하면 폐업이에요.</p><label for="bNm">간판에 쓸 이름</label><input id="bNm" maxlength="9" value="우리동네안경" autocomplete="off"><div class="bco" role="group" aria-label="간판 색">${C.map((c,i)=>`<button type="button" data-c="${c}" style="background:${c}" class="${i?'':'on'}" aria-label="간판 색 ${i+1}"></button>`).join('')}</div></div><button type="button" class="bgo" id="bN">문 열기</button>`);
 pre={name:'우리동네안경',color:col};$('bNm').oninput=e=>pre.name=e.target.value||'내 안경원';$('bCard').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;pre.color=b.dataset.c;document.querySelectorAll('.bco button').forEach(x=>x.classList.toggle('on',x===b))};
 $('bN').onclick=()=>{$('bCard').onclick=null;fresh((pre.name.trim()||'내 안경원').slice(0,9),pre.color);tab='shop';snd('bell');home('간판에 불이 켜졌어요. 준비가 되면 장사를 시작하세요!')}}
let pre={name:'우리동네안경',color:'#e63946'};
function card(h,keep){const c=$('bCard');c.onclick=null;c.innerHTML=h;if(!keep){const r=c.getBoundingClientRect();if(r.top>innerHeight*.7||r.top<innerHeight*.12&&innerWidth<900)$('bCv').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
function hud(){const h=$('bHud');if(!S){h.innerHTML='';h.hidden=true;return}h.hidden=false;const m=avg('mood',0);const B=(e,n,v,p,c)=>`<div><span>${e} ${n}</span><b class="${c||''}">${v}</b>${p!=null?`<i><u style="width:${cl(p,0,100)}%;background:${p<30?'#e63946':p<55?'#f4a261':'#2a9d8f'}"></u></i>`:''}</div>`;const dn=dueNow(1);
 h.innerHTML=B('💰','통장',won(S.cash),null,S.cash<0?'r':'')+B('🗓️','갚을 돈',won(debt()),null,dn>S.cash?'r':'')+B('⭐','손님 평판',S.rep.toFixed(1),S.rep*20)+B('🙂','직원 사기',S.staff.length?Math.round(m):'-',S.staff.length?m:0)+B('🗣️','업계 평판',Math.round(S.trade),S.trade)+B('❤️','내 체력',S.sick?'입원':Math.round(S.hp),S.hp)}

/* ---------- 소리 ---------- */
let ac=null;const au=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}};
function snd(k){if(!ac||!on)return;const F={coin:[[1318,0],[1568,.06]],bell:[[523,0],[659,.1],[784,.2]],door:[[660,0],[880,.08]],pick:[[520,0]],box:[[200,0],[160,.08]],win:[[523,0],[659,.09],[784,.18],[1046,.27]],bad:[[260,0],[196,.14]]}[k]||[];try{for(const[f,d]of F){const t=ac.currentTime+d,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.18)}}catch(e){}}

/* ---------- 그림: 거리와 내 매장 ---------- */
const cv=$('bCv'),x=cv.getContext('2d'),W=720,H=476;let burst=0,conf=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rr=(a,b,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
const dk=(c,f)=>{const n=parseInt(c.slice(1),16),g=v=>cl(Math.round(v*f),0,255);return`rgb(${g(n>>16)},${g(n>>8&255)},${g(n&255)})`};
const hs=i=>{const v=Math.sin(i*127.1)*43758.5;return v-Math.floor(v)};
function man(px,py,s,c,hr,t,face,gl){const b=t==null?0:Math.abs(Math.sin(t*9))*2*s,l=t==null?0:Math.sin(t*9)*4*s;x.fillStyle='#0002';x.beginPath();x.ellipse(px,py,11*s,3*s,0,0,7);x.fill();x.strokeStyle='#33384a';x.lineWidth=4*s;x.lineCap='round';x.beginPath();x.moveTo(px-3*s,py-14*s-b);x.lineTo(px-3*s+l,py-1);x.moveTo(px+3*s,py-14*s-b);x.lineTo(px+3*s-l,py-1);x.stroke();rr(px-8*s,py-33*s-b,16*s,21*s,6*s,c);x.fillStyle='#f6d3b3';x.beginPath();x.arc(px,py-41*s-b,8*s,0,7);x.fill();x.fillStyle=hr;x.beginPath();x.arc(px,py-43*s-b,8.4*s,Math.PI,0);x.fill();if(gl){x.strokeStyle='#222';x.lineWidth=1.1*s;x.beginPath();x.arc(px-3*s,py-40*s-b,2.4*s,0,7);x.moveTo(px+5.4*s,py-40*s-b);x.arc(px+3*s,py-40*s-b,2.4*s,0,7);x.stroke()}x.strokeStyle='#7a3b2e';x.lineWidth=1.1*s;x.beginPath();if(face>0)x.arc(px,py-37.5*s-b,2.6*s,.2,2.9);else if(face<0)x.arc(px,py-34*s-b,2.6*s,3.5,5.9);else{x.moveTo(px-2*s,py-36*s-b);x.lineTo(px+2*s,py-36*s-b)}x.stroke()}
const SH=['#5b8def','#ef7d5b','#59b28c','#c77dd6','#e2b33c','#6d7a94','#d85f7e'],HR=['#2b2220','#5a3a22','#1d1d22','#8a5a33','#9b9b9b'];
let tm=0,lt=0,on=false;
function draw(){const s=S||{m:1,stores:1,lv:1,staff:[{mood:80,em:''}],lots:[{a:600,age:0}],name:pre.name,color:pre.color,eq:{},ads:{},rep:3},mo=S?cal():3,w=[12,1,2].includes(mo),su=[6,7,8].includes(mo),au2=[9,10,11].includes(mo);
 const pr=phase==='trade'&&res?res.p:.35,eve=phase==='close'||phase==='crisis'||phase==='over';x.setTransform(cv.width/W,0,0,cv.width/W,0,0);
 let g=x.createLinearGradient(0,0,0,250);const sk=eve?['#26335e','#d9826b']:w?['#a9c3da','#eaf1f6']:su?['#4fb0ea','#d6f1fb']:au2?['#7fb4d6','#fbe6cb']:['#86c8ee','#fdeef0'];g.addColorStop(0,sk[0]);g.addColorStop(1,sk[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle=eve?'#ffe9b0':'#fff6cf';x.beginPath();x.arc(eve?600:80+pr*540,eve?60:88-Math.sin(pr*3.14)*46,19,0,7);x.fill();
 for(let i=0;i<4;i++){const cx=((i*210+tm*5)%(W+160))-80,cy=36+i%3*22;x.fillStyle=eve?'#ffffff30':'#ffffffcc';x.beginPath();x.ellipse(cx,cy,34,10,0,0,7);x.ellipse(cx+18,cy-7,20,11,0,0,7);x.fill()}
 for(let i=0;i<12;i++){const h=50+hs(i)*70;x.fillStyle=eve?'#3b456c':w?'#c3d0dc':'#b4cfdd';x.fillRect(i*62-8,212-h,54,h+20);x.fillStyle=eve?'#ffd98a':'#ffffff70';for(let a=0;a<3;a++)for(let b=0;b<h/18-1;b++)if(hs(i*9+a*5+b)>.35)x.fillRect(i*62+2+a*14,220-h+b*18,7,9)}
 x.fillStyle=w?'#e8eef2':su?'#8cc06d':au2?'#cfa961':'#a5cf7f';x.fillRect(0,226,W,82);
 /* 본점 */
 const L=s.lv,sw=250+L*52,sh=112+L*13,sx=(W-sw)/2,gy=306,sy=gy-sh;
 x.fillStyle='#0002';x.fillRect(sx+8,sy+10,sw+6,sh-6);if(L>=4){rr(sx+20,sy-46,sw-40,52,5,L>=5?'#f4efe6':'#ece7dc');for(let i=0;i<Math.floor((sw-70)/44);i++)rr(sx+38+i*44,sy-36,28,24,3,eve?'#ffe3a0':'#bfe0ee')}
 rr(sx,sy,sw,sh,[7,7,0,0],L===1?'#eadfce':L===2?'#fbf6ec':L===3?'#ffffff':L===4?'#f4f8fb':'#fffdf6');if(L===1){x.strokeStyle='#cdbda5';x.lineWidth=1;for(let i=1;i<6;i++){x.beginPath();x.moveTo(sx,sy+i*20);x.lineTo(sx+sw,sy+i*20);x.stroke()}}
 /* 유리 안쪽 */
 const wx=sx+14,wy=sy+40,ww=sw-92,wh=sh-54;g=x.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,'#fff3cf');g.addColorStop(1,'#f3dcae');x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
 const st=s.lots.reduce((a,l)=>a+l.a,0)/s.stores,od=s.lots.filter(l=>l.age>=4).reduce((a,l)=>a+l.a,0)/s.stores,cols=Math.floor(ww/19),rows=2+(L>2?1:0),full=cl(st/1500,.04,1),odp=st?od/st:0;for(let r=0;r<rows;r++){const y=wy+13+r*15;x.fillStyle='#b98a55';x.fillRect(wx+3,y+6,ww-6,2);for(let c=0;c<cols;c++){const id=r*cols+c;if(hs(id+3)>full)continue;x.strokeStyle=hs(id+70)<odp?'#b8b0a0':['#1d3557','#a4361f','#222','#7b4a2a','#2a7f8f','#b58a2b'][Math.floor(hs(id+20)*6)];x.lineWidth=1.5;const gx=wx+12+c*19;x.beginPath();x.ellipse(gx-3.6,y,3.3,2.7,0,0,7);x.moveTo(gx+6.9,y);x.ellipse(gx+3.6,y,3.3,2.7,0,0,7);x.stroke()}}
 /* 안에서 일하는 사람 */
 x.save();x.beginPath();x.rect(wx,wy,ww,wh);x.clip();const ins=s.staff.slice(0,Math.min(2+L,6)),fl=wy+wh+1;if(!(S&&S.sick))man(wx+24,fl,.92,'#1d3557','#2b2220',phase==='trade'?tm*.35:null,S?(S.hp<30?-1:1):1,1);ins.forEach((p,i)=>{const px=wx+58+i*(ww-76)/Math.max(1,ins.length);man(px+(phase==='trade'?Math.sin(tm*.8+i*2)*7:0),fl,.86,'#f7f7fa',HR[(p.id||i)%5],phase==='trade'?tm*.5+i:null,p.mood<36?-1:p.mood<60?0:1,i%2)});rr(wx,wy+wh-15,ww,17,0,'#8a5f3c');x.fillStyle='#a97a4f';x.fillRect(wx,wy+wh-17,ww,4);x.restore();
 x.fillStyle='#ffffff2e';x.beginPath();x.moveTo(wx+ww*.55,wy);x.lineTo(wx+ww*.7,wy);x.lineTo(wx+ww*.5,wy+wh);x.lineTo(wx+ww*.35,wy+wh);x.fill();x.strokeStyle=L>=3?'#2b2d42':'#7c5a48';x.lineWidth=4;x.strokeRect(wx,wy,ww,wh);
 const dx=sx+sw-66;rr(dx,wy,50,sh-40,3,'#7c5a48');rr(dx+6,wy+6,38,sh-56,2,eve?'#ffe3a0':'#cfeaf4');x.fillStyle='#ffd24a';x.fillRect(dx+38,wy+(sh-40)/2,4,12);
 /* 간판 */
 rr(sx-8,sy-2,sw+16,35,6,s.color);x.fillStyle='#ffffff30';x.fillRect(sx-8,sy+2,sw+16,5);if(L>=2)for(let i=0;i<Math.floor((sw+16)/24);i++){x.fillStyle=i%2?'#fff':s.color;x.beginPath();x.moveTo(sx-8+i*24,sy+33);x.lineTo(sx+16+i*24,sy+33);x.lineTo(sx+16+i*24,sy+40);x.arc(sx+4+i*24,sy+40,12,0,Math.PI);x.fill()}
 if(L>=3||eve){x.shadowColor='#fff3b0';x.shadowBlur=eve?14:6}x.fillStyle='#fff';x.font='23px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s.name,W/2+13,sy+17);const tw=x.measureText(s.name).width;x.strokeStyle='#fff';x.lineWidth=2.6;const lx=W/2-tw/2-14;x.beginPath();x.arc(lx-9,sy+17,6,0,7);x.moveTo(lx+11,sy+17);x.arc(lx+5,sy+17,6,0,7);x.stroke();x.shadowBlur=0;
 if(s.ads.bus>0||s.ads.sns>0||s.ads.flyer>0||s.ads.map>0){rr(sx-46,gy-46,30,42,3,'#fff');rr(sx-46,gy-46,30,13,3,s.color);x.fillStyle='#1d3557';x.font='10px Jua,sans-serif';x.fillText('행사',sx-31,gy-24);x.fillText('중!',sx-31,gy-12)}
 if(L>=2){rr(sx+sw+8,gy-17,17,15,3,'#b5653a');x.fillStyle=w?'#6f8f72':'#4f9a58';x.beginPath();x.arc(sx+sw+16,gy-25,12,0,7);x.fill()}
 if(phase==='over'){x.fillStyle='#4a4f5eee';x.fillRect(wx-2,wy-2,sw-20,sh-38);x.strokeStyle='#5d6374';x.lineWidth=2;for(let i=1;i<9;i++){x.beginPath();x.moveTo(wx-2,wy+i*(sh-38)/9);x.lineTo(wx+sw-22,wy+i*(sh-38)/9);x.stroke()}rr(W/2-46,wy+18,92,32,4,'#fff');x.fillStyle='#c0392b';x.font='20px Jua,sans-serif';x.fillText('임대 문의',W/2,wy+35)}
 /* 길과 사람들 */
 x.fillStyle=w?'#d8dfe5':'#d9cfbf';x.fillRect(0,gy,W,30);x.fillStyle='#4c5262';x.fillRect(0,gy+30,W,50);x.fillStyle='#ffffffb0';for(let i=0;i<9;i++)x.fillRect(i*90+10,gy+51,46,4);
 if(s.ads.bus>0){const bx=(tm*70)%(W+220)-200;rr(bx,gy+18,150,42,8,'#2f7fc4');rr(bx+8,gy+24,112,13,2,'#d8f0fb');rr(bx+8,gy+40,100,14,2,s.color);x.fillStyle='#fff';x.font='11px Jua,sans-serif';x.fillText(s.name,bx+58,gy+47);x.fillStyle='#222';for(const q of[28,118]){x.beginPath();x.arc(bx+q,gy+60,8,0,7);x.fill()}}
 branches(s,gy+80,eve,w,su,au2);
 for(const c of cust){const inn=c.d&&c.t>1;if(inn)continue;const f=c.d?c.t:0;man(c.x,gy+16-(c.d?f*12:0),.98-(c.d?f*.12:0),c.c,c.h,still?null:tm+c.x*.01,c.f,c.g)}
 if(phase==='trade'&&res&&res.load>1.12)for(let i=0;i<Math.min(6,Math.round((res.load-1)*9));i++)man(dx-14-i*21,gy+15,.95,SH[i%7],HR[i%5],null,-1,0);
 if(curC!=null){rr(dx-22,gy-86,92,28,12,'#fff');x.fillStyle='#1d3557';x.font='15px Jua,sans-serif';x.fillText('저기요!',dx+24,gy-71)}
 if(w){x.fillStyle='#fff';for(let i=0;i<46;i++){x.beginPath();x.arc((hs(i)*W+Math.sin(tm+i)*12)%W,(hs(i+99)*H+tm*(18+hs(i)*20))%H,1.7,0,7);x.fill()}}
 if([3,4].includes(mo)){x.fillStyle='#ffc1d3';for(let i=0;i<18;i++){x.beginPath();x.ellipse((hs(i)*W+tm*14)%W,(hs(i+50)*H+tm*16)%H,3,1.8,tm+i,0,7);x.fill()}}
 while(burst>0){burst--;conf.push({x:W/2,y:sy,vx:(R()-.5)*420,vy:-R()*320-60,c:pick(['#ffd24a','#e63946','#4fb3e8','#2a9d8f','#fff']),l:2.4})}for(const c of conf){x.fillStyle=c.c;x.fillRect(c.x,c.y,6,4)}
 if(S){const t=`${Math.floor((S.m-1)/12)+1}년 차 ${cal()}월`;x.font='21px Jua,sans-serif';const a=x.measureText(t).width+26;rr(10,10,a,34,17,'#1d3557e0');x.fillStyle='#fff';x.textAlign='left';x.fillText(t,23,28);const u=`매장 ${S.stores}곳`,b=x.measureText(u).width+26;rr(W-b-10,10,b,34,17,'#ffd24a');x.fillStyle='#1d3557';x.fillText(u,W-b+3,28)}}
/* 길 건너: 2호점부터 10호점까지 채워지는 거리 */
function branches(s,y0,eve,w,su,au2){x.fillStyle=w?'#d8dfe5':'#d9cfbf';x.fillRect(0,y0,W,H-y0);x.textAlign='center';x.textBaseline='middle';for(let i=0;i<9;i++){const bx=6+i*79,by=H-10,open=i+2<=s.stores;if(!open){x.setLineDash([5,5]);x.strokeStyle='#a39885';x.lineWidth=2;x.strokeRect(bx+3,by-58,68,58);x.setLineDash([]);x.fillStyle='#857a68';x.font='17px Jua,sans-serif';x.fillText(`${i+2}호`,bx+37,by-29);continue}
 x.fillStyle='#0002';x.fillRect(bx+5,by-50,74,50);rr(bx,by-56,74,56,3,['#fff8ea','#f7fbff','#fdf1ee'][i%3]);rr(bx+7,by-36,36,24,2,eve?'#ffe3a0':'#bfe3f2');x.strokeStyle='#7c5a48';x.lineWidth=2;x.strokeRect(bx+7,by-36,36,24);x.strokeStyle='#1d3557';x.lineWidth=1.4;for(let k=0;k<3;k++){const gx=bx+15+k*10;x.beginPath();x.arc(gx-2,by-28,2,0,7);x.moveTo(gx+4,by-28);x.arc(gx+2,by-28,2,0,7);x.stroke()}man(bx+25,by-3,.5,'#f7f7fa',HR[i%5],null,1,i%2);x.fillStyle='#8a5f3c';x.fillRect(bx+7,by-14,36,4);rr(bx+51,by-38,15,38,2,'#7c5a48');rr(bx-3,by-64,80,21,4,s.color);x.fillStyle='#fff';x.font='15px Jua,sans-serif';x.fillText(`${i+2}호점`,bx+37,by-53)}}
function step(dt){tm+=dt;for(const c of conf){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=420*dt;c.l-=dt}conf=conf.filter(c=>c.l>0);
 const L=S?S.lv:1,dx=(W+250+L*52)/2-41,rate=phase==='trade'&&curC==null?2.3:.45;if(R()<rate*dt&&cust.length<14){const l=R()<.5;cust.push({x:l?-20:W+20,v:(l?1:-1)*(42+R()*26),c:pick(SH),h:pick(HR),g:R()<.45,f:R()<.7?1:0,go:phase==='trade'&&R()<.72,t:0})}
 for(const c of cust){if(c.go&&Math.abs(c.x-dx)<4)c.d=1;if(c.d)c.t+=dt*1.6;else c.x+=c.v*dt}cust=cust.filter(c=>c.x>-40&&c.x<W+40&&c.t<1.2);tick(dt)}
function loop(t){if(!on)return;const dt=Math.min(.05,(t-lt)/1000);lt=t;step(dt);draw();requestAnimationFrame(loop)}

/* ---------- 모드 전환 ---------- */
function setMode(b,first){on=b;window.__opHold=b;put('optshop-mode',b?'boss':'crew');document.body.classList.toggle('bossOn',b);$('boss').hidden=!b;$('wrap').style.display=b?'none':'';document.querySelector('.hintp').style.display=b?'none':'';$('mBoss').setAttribute('aria-pressed',b);$('mCrew').setAttribute('aria-pressed',!b);
 if(b){if(!S){const s=get(KEY,null);if(s&&s.v===1&&!s.over){S=s;home('어서 오세요, 대표님. 이어서 해요.')}else intro()}lt=performance.now();requestAnimationFrame(loop)}else if(!first&&window.__op&&window.__op.wake)window.__op.wake()}
$('mBoss').onclick=()=>{if(!on)setMode(true)};$('mCrew').onclick=()=>{if(on)setMode(false)};
document.addEventListener('pointerdown',au,true);
cv.width=W*2;cv.height=H*2;
window.__boss={get S(){return S},set S(v){S=v},get phase(){return phase},get res(){return res},EV,CS,demand,cap,home,intro,skip(){T0=DUR},step,draw};
setMode(get('optshop-mode','boss')!=='crew',true);
}

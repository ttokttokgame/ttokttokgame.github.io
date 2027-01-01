/* 입체 동물 친구 꾸미기: 종류마다 몸, 귀, 도구를 다르게. 카드 그림도 입체 모습을 찍어서 써요 */
window.KitPet=function(V){const k='#2b2350',mix=V.mix;
/* o:{c몸색,w배색,e귀(cat,bunny,bear,bird,fox,pig,dog,none),t편색,s:[가로,높이],x:추가 부품} 앞은 +z */
function pet(o){const c=o.c,w=o.w||mix(c,'#ffffff',.7),d=mix(c,'#000000',.22),P=[['s',c,0,.62,0,.5,.56,.45],['s',w,0,.52,.17,.36,.38,.32],['s',d,-.2,.1,.08,.16,.11,.22],['s',d,.2,.1,.08,.16,.11,.22],['s','#fff',-.18,.83,.35,.11,.13,.07],['s','#fff',.18,.83,.35,.11,.13,.07],['s',k,-.17,.82,.405,.065,.085,.04],['s',k,.17,.82,.405,.065,.085,.04],['s','#fff',-.15,.855,.44,.025,.03,.02],['s','#fff',.19,.855,.44,.025,.03,.02],['s','#ff9bb0',-.33,.68,.33,.07,.045,.04],['s','#ff9bb0',.33,.68,.33,.07,.045,.04],['s',c,-.5,.5,.1,.12,.2,.13,.5,0,-.4],['s',c,.5,.5,.1,.12,.2,.13,.5,0,.4]];
 if(o.t)P.push(['y',o.t,0,.44,0,.475,.13,.5],['s',o.t,.14,.34,.44,.08,.14,.05,0,0,.3],['s',o.t,.0,.33,.46,.07,.12,.05,0,0,-.2]);
 const e=o.e;for(const s of[-1,1]){if(e==='cat'||e==='fox')P.push(['c',c,s*.28,1.2,0,.17,e==='fox'?.48:.38,0,0,0,-s*.2],['c',e==='fox'?'#3a2a2a':'#ffc3d0',s*.28,1.2,.07,.09,.26,0,0,0,-s*.2]);
  if(e==='bunny')P.push(['s',c,s*.17,1.42,0,.11,.4,.08,0,0,-s*.14],['s','#ffc3d0',s*.17,1.42,.05,.055,.29,.05,0,0,-s*.14]);
  if(e==='bear')P.push(['s',c,s*.35,1.08,0,.18,.18,.12],['s',w,s*.35,1.08,.07,.1,.1,.07]);
  if(e==='dog')P.push(['s',d,s*.45,.95,.02,.12,.28,.14,0,0,s*.25]);
  if(e==='pig')P.push(['c',d,s*.3,1.12,.02,.13,.26,0,.5,0,-s*.5],['s','#fff',s*.15,.56,.46,.045,.13,.05,0,0,s*.3]);
  if(e==='bird')P.push(['s',d,s*.5,.58,-.05,.1,.3,.26,0,0,s*.35])}
 if(e==='bird')P.push(['c','#ffb21e',0,.69,.5,.1,.22,0,PI/2,0,0],['s',c,0,1.2,0,.07,.13,.07]);else if(e==='pig')P.push(['y','#ffb3bd',0,.66,.46,.13,.12,.13,PI/2,0,0],['s',k,-.045,.67,.53,.022,.03,.02],['s',k,.045,.67,.53,.022,.03,.02]);else P.push(['s',k,0,.69,.44,.055,.035,.035]);
 if(e==='fox'||e==='cat'||e==='dog')P.push(['s',c,0,.45,-.52,.12,.12,.32,.7,0,0],['s',w,0,.66,-.72,.1,.1,.12]);if(e==='bunny')P.push(['s','#fff',0,.35,-.46,.14,.14,.14]);
 return P.concat(o.x||[])}const PI=Math.PI;
/* 모습 찍기: 물체 -> 작은 그림판 */
function icon(obj,w,h,q={}){const T=V.T,s=new T.Scene(),c=new T.PerspectiveCamera(q.fov||32,w/h,.1,50),r=V.R,old=r.getSize(new T.Vector2()),pr=r.getPixelRatio(),l=new T.DirectionalLight('#fff3dc',.6);l.position.set(-3,6,6);s.add(new T.HemisphereLight('#fff','#c8c0e8',.78),l);obj.rotation.y=q.a==null?-.45:q.a;s.add(obj);const b=new T.Box3().setFromObject(obj),m=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),R=Math.max(z.y,z.x*h/w,z.z*h/w)*(q.z||1.25)/2/Math.tan(c.fov*PI/360);c.position.set(m.x,m.y+R*(q.up==null?.3:q.up),m.z+R);c.lookAt(m);r.setPixelRatio(1);r.setSize(w,h,false);const k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d'),D=[];for(const bg of['#000000','#ffffff']){s.background=new T.Color(bg);r.render(s,c);g.drawImage(r.domElement,0,0,w,h);D.push(g.getImageData(0,0,w,h))}const A=D[0].data,B=D[1].data;for(let i=0;i<A.length;i+=4){const al=1-(B[i+1]-A[i+1])/255;A[i+3]=al*255;if(al>.01)for(let j=0;j<3;j++)A[i+j]=Math.min(255,A[i+j]/al)}g.clearRect(0,0,w,h);g.putImageData(D[0],0,0);r.setPixelRatio(pr);r.setSize(old.x,old.y,false);s.remove(obj);obj.rotation.y=0;return k}
return{pet,icon}};

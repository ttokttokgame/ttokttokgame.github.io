/* 입체 화면 부품: 물체 합치기, 동물 친구들, 카메라. 앞쪽은 -z */
window.Kit3D=function(cv,o={}){
const T=window.THREE;if(!T)return null;let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){return null}
R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.LinearEncoding;
const V=T.Vector3,PI=Math.PI,S=new T.Scene(),cam=new T.PerspectiveCamera(o.fov||52,.714,.3,o.far||220);if(o.fog)S.fog=new T.Fog(o.fog[0],o.fog[1],o.fog[2]);
const hemi=new T.HemisphereLight(o.sky1||'#ffffff',o.gnd||'#b8b0d8',o.amb||.68),sun=new T.DirectionalLight('#fff3dc',o.sun||.5),B=o.box||16;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0007;sun.shadow.normalBias=.05;Object.assign(sun.shadow.camera,{left:-B,right:B,top:B,bottom:-B,far:110});S.add(hemi,sun,sun.target);
const mat=new T.MeshLambertMaterial({vertexColors:true}),COL=o.col||['#ff5d6c','#3d8bff','#ffb21e','#2fbf71','#a05cff','#ff7ac0'];
/* 부품 목록을 물체 하나로: ['b'상자|'y'기둥|'s'공|'c'뿔|'o'고리, 색, x,y,z, 크기 셋, 기울기 셋] */
function merge(parts){const pos=[],nor=[],col=[],c=new T.Color(),M=new T.Matrix4();for(const q of parts){const[k,cl,x,y,z,a,b,d]=q,m=Math.max(a,b,d||0),n=q[11]||(m>.35?18:10);let g;if(k==='b')g=new T.BoxGeometry(a,b,d);else if(k==='y')g=new T.CylinderGeometry(a,d,b,n);else if(k==='s'){g=new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.66)));g.scale(a,b,d)}else if(k==='c')g=new T.ConeGeometry(a,b,n);else g=new T.TorusGeometry(a,b,8,28).rotateX(PI/2);
 M.compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(q[8]||0,q[9]||0,q[10]||0)),new V(1,1,1));g.applyMatrix4(M);if(g.index)g=g.toNonIndexed();const P=g.attributes.position.array,N=g.attributes.normal.array;c.set(cl);for(let i=0;i<P.length;i+=3){pos.push(P[i],P[i+1],P[i+2]);nor.push(N[i],N[i+1],N[i+2]);col.push(c.r,c.g,c.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeBoundingSphere();return g}
const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
const shift=(P,x,y,z)=>P.map(q=>{q=q.slice();q[2]+=x;q[3]+=y;q[4]+=z;return q});
function animal(i){const c=COL[i%COL.length],w=mix(c,'#ffffff',.72),k='#2b2350',e=i%6,p=[['s',c,0,.62,0,.5,.56,.44],['s',w,0,.52,.16,.36,.38,.32],['s',k,-.17,.8,.38,.065,.09,.05],['s',k,.17,.8,.38,.065,.09,.05],['s','#fff',-.15,.83,.425,.022,.028,.02],['s','#fff',.19,.83,.425,.022,.028,.02],['s','#ff9bb0',-.32,.67,.34,.08,.05,.04],['s','#ff9bb0',.32,.67,.34,.08,.05,.04],['s',k,0,.68,.43,.05,.03,.03],['s',c,-.5,.52,.06,.12,.2,.13,0,0,-.5],['s',c,.5,.52,.06,.12,.2,.13,0,0,.5]];
 if(e===0||e===4)for(const s of[-1,1])p.push(['c',c,s*.27,1.2,0,.16,.42,0,0,0,-s*.18],['c','#ffc3d0',s*.27,1.18,.07,.09,.26,0,0,0,-s*.18]);else if(e===1||e===5)for(const s of[-1,1])p.push(['s',c,s*.18,1.42,0,.11,.38,.08,0,0,-s*.12],['s','#ffc3d0',s*.18,1.42,.05,.055,.27,.05,0,0,-s*.12]);else for(const s of[-1,1])p.push(['s',c,s*.35,1.08,0,.18,.18,.12],['s',w,s*.35,1.08,.07,.1,.1,.07]);return p}
const BD=COL.map((_,i)=>merge(animal(i))),FT=COL.map(c=>merge([['s',mix(c,'#000000',.18),0,.09,.05,.15,.1,.2]]));
function sky(a){const k=document.createElement('canvas');k.width=8;k.height=256;const q=k.getContext('2d'),g=q.createLinearGradient(0,0,0,256);a.forEach(([p,c])=>g.addColorStop(p,c));q.fillStyle=g;q.fillRect(0,0,8,256);S.background=new T.CanvasTexture(k)}
if(o.sky)sky(o.sky);
const mesh=(P,q={})=>{const m=new T.Mesh(P.isBufferGeometry?P:merge(P),q.mat||mat);m.castShadow=q.sh!==false;m.receiveShadow=q.rs!==false;(q.to||S).add(m);return m};
const glow=(c,op=1)=>new T.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,depthWrite:op>=1});
const kill=g=>{if(!g)return;g.parent&&g.parent.remove(g);g.traverse(m=>{if(m.geometry&&!BD.includes(m.geometry)&&!FT.includes(m.geometry))m.geometry.dispose()})};
/* 동물 친구: ent(id).g 아래에 b(몸). hold(id,부품)으로 손에 들려 줘요 */
const EN={};function ent(id){if(EN[id])return EN[id];const g=new T.Group(),b=new T.Group(),bd=new T.Mesh(BD[0],mat),f1=new T.Mesh(FT[0],mat),f2=new T.Mesh(FT[0],mat),h=new T.Group();[bd,f1,f2].forEach(m=>m.castShadow=true);b.add(bd,f1,f2,h);g.add(b);S.add(g);return EN[id]={g,b,bd,f1,f2,h,x:null,run:0,sq:0}}
const ring=new T.Mesh(new T.RingGeometry(.62,.76,36).rotateX(-PI/2),glow('#ffe14d',.95));ring.visible=false;S.add(ring);
/* L=[{id,x,y,z,a,col,sp,air,stun,me,vis,exact,s}] a=0이면 +z를 봐요 */
function sync(L,dt,t){const on={};ring.visible=false;for(const e of L){on[e.id]=1;const m=ent(e.id),far=m.x==null||Math.hypot(e.x-m.x,e.z-m.z)>6,q=far||e.exact?1:Math.min(1,dt*13);m.x=far?e.x:m.x+(e.x-m.x)*q;m.y=far?e.y||0:m.y+((e.y||0)-m.y)*q;m.z=far?e.z:m.z+(e.z-m.z)*q;let d=((e.a-(m.a==null?e.a:m.a)+PI)%(2*PI)+2*PI)%(2*PI)-PI;m.a=(m.a==null?e.a:m.a)+d*Math.min(1,dt*14);
  m.g.visible=e.vis!==false;m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.a;m.g.scale.setScalar(e.s||1);const c=e.col%BD.length;m.bd.geometry=BD[c];m.f1.geometry=m.f2.geometry=FT[c];const v=e.sp||0;m.run+=dt*(4+v*2.1)*(v>.3&&!e.air?1:0);const s=!e.air&&v>.3?Math.sin(m.run):0;m.sq=Math.max(0,m.sq-dt*5);const k=Math.sin(m.sq*PI)*.22;
  if(e.stun){m.b.rotation.set(-t*9%(PI*2),0,Math.sin(t*9)*.5);m.b.position.y=.45}else{m.b.rotation.set(e.lean||.1*Math.min(1,v/4),0,s*.2+(e.hop?Math.sin(t*9+c)*.12:0));m.b.position.y=e.hop?Math.abs(Math.sin(t*6+c))*.6:Math.abs(s)*.08}
  m.b.scale.set(1+k,1-k,1+k);m.f1.position.set(-.2,Math.max(0,s)*.2,s*.28);m.f2.position.set(.2,Math.max(0,-s)*.2,-s*.28);if(e.me){ring.visible=m.g.visible;ring.position.set(m.x,m.y+.05,m.z)}}
 for(const id in EN)if(!on[id]){S.remove(EN[id].g);delete EN[id]}}
const c0={x:0,y:0,z:0};function look(x,y,z,h,d,dt,q={}){const k=q.snap?1:Math.min(1,dt*(q.sp||6));c0.x+=(x-c0.x)*k;c0.y+=(y-c0.y)*k;c0.z+=(z-c0.z)*k;const s=q.sh||0;cam.position.set(c0.x+(q.ox||0)+(Math.random()-.5)*s,c0.y+h+(Math.random()-.5)*s,c0.z+d);cam.lookAt(c0.x,c0.y+(q.up||0),c0.z-(q.f||0));sun.target.position.set(c0.x,c0.y,c0.z-2);sun.position.set(c0.x-10,c0.y+26,c0.z+9)}
const _v=new V();function proj(x,y,z){_v.set(x,y,z).project(cam);return{x:(_v.x+1)/2,y:(1-_v.y)/2,in:_v.z<1}}
const ray=new T.Raycaster(),pl=new T.Plane(new V(0,1,0),0);function pick(fx,fy,y=0){ray.setFromCamera({x:fx*2-1,y:1-fy*2},cam);pl.constant=-y;return ray.ray.intersectPlane(pl,new V())}
let rw=0,rh=0,pt=0,fa=0,fn=0,lv=0;function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||w===rw&&h===rh)return;rw=w;rh=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function draw(){size();const n=performance.now(),g=n-(pt||n);pt=n;if(g>0&&g<400){fa+=g;fn++}if(fn>=70){const a=fa/fn;fa=fn=0;if(a>27&&lv<3){lv++;R.setPixelRatio(Math.min(window.devicePixelRatio||1,[2,1.5,1.15,1][lv]));if(lv===2){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}if(lv===3)R.shadowMap.type=T.BasicShadowMap;rw=0}}R.render(S,cam)}
return{T,R,S,cam,sun,hemi,mat,merge,mix,shift,mesh,glow,kill,animal,BD,FT,COL,ent,EN,sync,look,proj,pick,ray,ring,draw,sky,size}};

// ===== SPEED: the measured costs of a big battle, made smaller. Nothing here changes the rules of a fight =====
// What the profiler showed at 50 against 50: a third of the time went into bone matrices that had not changed,
// the rest into thousands of bones in the scene, hidden ground tiles, separate trees and rocks, and squad tags.
// ---- 1. Skeletons: worked out in the soldier's own space, and only when his pose has changed ----
const spNone=()=>{};
function spSkin(mesh){const sk=mesh.skeleton,B=sk.bones,n=B.length,at=new Map(B.map((b,i)=>[b,i])),par=B.map(b=>at.has(b.parent)?at.get(b.parent):-1),order=[],done=new Set();
for(let k=0;k<n&&order.length<n;k++)B.forEach((b,i)=>{if(!done.has(i)&&(par[i]<0||done.has(par[i]))){done.add(i);order.push(i)}});
// only plain skeletons: every root bone next to its mesh, and nothing else hanging on a bone
if(order.length<n||B.some((b,i)=>par[i]<0&&b.parent!==mesh.parent||b.children.some(c=>!at.has(c)))||!R.capabilities.floatVertexTextures)return null;
const I=new Float32Array(n*12);sk.boneInverses.forEach((m,i)=>{const e=m.elements;for(let c=0;c<4;c++)for(let r=0;r<3;r++)I[i*12+c*3+r]=e[c*4+r]});
if(!sk.boneTexture){const size=Math.max(4,T.MathUtils.ceilPowerOfTwo(Math.sqrt(n*4))),M=new Float32Array(size*size*4);M.set(sk.boneMatrices);sk.boneMatrices=M;sk.boneTexture=new T.DataTexture(M,size,size,T.RGBAFormat,T.FloatType);sk.boneTextureSize=size}
// the scene no longer walks through the bones, and the mesh keeps its skin relative to the soldier
sk.update=function(){if(this.boneTexture&&!this.boneTexture.version)this.boneTexture.needsUpdate=true};mesh.bindMode='detached';mesh.bindMatrixInverse.identity();mesh.updateMatrixWorld=T.Object3D.prototype.updateMatrixWorld;
B.forEach((b,i)=>{b.matrixAutoUpdate=false;if(par[i]<0){b.visible=false;b.updateMatrixWorld=spNone}});
return{B,I,sk,order:Uint8Array.from(order),par:Int16Array.from(par),L:new Float32Array(n*12)}}
function spPose(S){const {B,I,L,order,par,sk}=S,M=sk.boneMatrices,n=order.length;for(let k=0;k<n;k++){const i=order[k],b=B[i],p=b.position,q=b.quaternion,s0=b.scale,x=q.x,y=q.y,z=q.z,w=q.w,x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2,X=s0.x,Y=s0.y,Z=s0.z,o=i*12;
let a=(1-yy-zz)*X,b1=(xy+wz)*X,c=(xz-wy)*X,d=(xy-wz)*Y,e=(1-xx-zz)*Y,f=(yz+wx)*Y,g=(xz+wy)*Z,h=(yz-wx)*Z,j=(1-xx-yy)*Z,u=p.x,v=p.y,t=p.z;
if(par[i]>=0){const P=par[i]*12,A=L[P],D=L[P+1],G=L[P+2],A1=L[P+3],D1=L[P+4],G1=L[P+5],A2=L[P+6],D2=L[P+7],G2=L[P+8];let q0=a,q1=b1,q2=c;a=A*q0+A1*q1+A2*q2;b1=D*q0+D1*q1+D2*q2;c=G*q0+G1*q1+G2*q2;q0=d;q1=e;q2=f;d=A*q0+A1*q1+A2*q2;e=D*q0+D1*q1+D2*q2;f=G*q0+G1*q1+G2*q2;q0=g;q1=h;q2=j;g=A*q0+A1*q1+A2*q2;h=D*q0+D1*q1+D2*q2;j=G*q0+G1*q1+G2*q2;q0=u;q1=v;q2=t;u=A*q0+A1*q1+A2*q2+L[P+9];v=D*q0+D1*q1+D2*q2+L[P+10];t=G*q0+G1*q1+G2*q2+L[P+11]}
L[o]=a;L[o+1]=b1;L[o+2]=c;L[o+3]=d;L[o+4]=e;L[o+5]=f;L[o+6]=g;L[o+7]=h;L[o+8]=j;L[o+9]=u;L[o+10]=v;L[o+11]=t;
for(let r=0;r<4;r++){const V=o+r*3,m=i*16+r*4,l0=I[V],l1=I[V+1],l2=I[V+2];M[m]=a*l0+d*l1+g*l2;M[m+1]=b1*l0+e*l1+h*l2;M[m+2]=c*l0+f*l1+j*l2}
M[i*16+12]+=u;M[i*16+13]+=v;M[i*16+14]+=t;M[i*16+15]=1}
if(sk.boneTexture)sk.boneTexture.needsUpdate=true}
const spTick=mvTick;mvTick=function(u,dt){const k=u.kk;if(k.skin===undefined)k.skin=spSkin(k.mesh);if(!k.skin)return spTick(u,dt);k.mixer.update(dt);spPose(k.skin)};
const spGait=mvGait;mvGait=function(r,...a){spGait(r,...a);if(r.skin===undefined)r.skin=spSkin(r.mesh);if(r.skin)spPose(r.skin)};
// ---- 2. Who is not on the screen moves his limbs less often; he is back in step before you see him ----
const spFr=new T.Frustum(),spMx=new T.Matrix4(),spBall=new T.Sphere(new T.Vector3(),4.5);let spFrame=0,spSeen=-1;
const spSkip=mvSkip;mvSkip=function(u){if(spSeen!==spFrame){spSeen=spFrame;spFr.setFromProjectionMatrix(spMx.multiplyMatrices(cam2.projectionMatrix,cam2.matrixWorldInverse))}spBall.center.copy(u.m.position);return spFr.intersectsSphere(spBall)?spSkip(u):5};
// ---- 3. Trees, rocks and ruins that stand still: one mesh for each kind of surface ----
function spFuse(g,skip){const by=new Map(),inv=new T.Matrix4(),nm=new T.Matrix3(),mx=new T.Matrix4(),v=new T.Vector3();g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
g.traverse(o=>{const m=o.material;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.children.length||skip.includes(o)||o.name==='ground'||Array.isArray(m)||m.transparent||m.map||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;for(let q=o;q&&q!==g;q=q.parent)if(!q.visible||skip.includes(q))return;const c=m.vertexColors&&o.geometry.attributes.color;if(m.vertexColors&&!c)return;
// same surface: painted meshes share their material, plain ones differ only in colour
const id=(c?m.uuid:[m.type,m.side,m.flatShading,m.emissive.getHex(),m.fog].join())+[o.castShadow,o.receiveShadow];let e=by.get(id);if(!e)by.set(id,e={o,c,l:[]});e.l.push(o)});
for(const e of by.values()){if(e.l.length<3)continue;const P=[],N=[],C=[];for(const o of e.l){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,A=q.attributes,k=o.material.color;mx.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mx);for(let i=0;i<A.position.count;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(mx);P.push(v.x,v.y,v.z);v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);if(e.c)C.push(A.color.getX(i),A.color.getY(i),A.color.getZ(i));else C.push(k.r,k.g,k.b)}if(q!==o.geometry)q.dispose();o.parent.remove(o)}
const b=new T.BufferGeometry(),F=T.Float32BufferAttribute;b.setAttribute('position',new F(P,3));b.setAttribute('normal',new F(N,3));b.setAttribute('color',new F(C,3));const m=new T.Mesh(b,e.c?e.o.material:spPaint(e.o.material));m.castShadow=e.o.castShadow;m.receiveShadow=e.o.receiveShadow;m.matrixAutoUpdate=false;m.name='still';g.add(m)}}
const spPaints={};function spPaint(m){const id=[m.type,m.side,m.flatShading,m.emissive.getHex(),m.fog].join();if(!spPaints[id]){const c=spPaints[id]=m.clone();c.vertexColors=true;c.color.set('#ffffff')}return spPaints[id]}
// ---- 4. The old fog tiles are never used in these battles: they stay out of the scene ----
const spBegin=begin;begin=function(from){spBegin(from);const on=f2On();for(const t of tiles)if(on&&t.parent)sc2.remove(t);else if(!on&&!t.parent)sc2.add(t);if(!on)return;try{spFuse(extraSc,[captureRing,zoneMesh,gridLines])}catch(e){console.log('merge skipped: '+e.message)}};
// ---- 5. While you fight nobody sees the city: its people take one longer step in six frames, houses are checked every tenth ----
let spWork=0;const spCrew=work;work=function(dt){if(!war){spWork=0;return spCrew(dt)}spWork+=dt;if(spFrame%6)return;const t=Math.min(.2,spWork);spWork=0;spCrew(t)};
let spWas=null;const spDressUp=dressUp;dressUp=function(){if(war&&war===spWas&&spFrame%10)return;spWas=war;spDressUp()};
// ---- 6. One broken frame may not stop the game: it is reported once, and the next frame goes on ----
let spBad='';const spLoop=loop;loop=function(now){spFrame++;try{spLoop(now)}catch(e){if(spBad!==e.message){spBad=e.message;console.error('A frame was skipped: '+(e.stack||e.message))}try{if(war)R.render(sc2,cam2);else R.render(sc,cam)}catch(x){}requestAnimationFrame(loop)}};
// ---- 7. Picture quality: automatic, or chosen in Settings. It belongs to this device, so it is not part of the saved city ----
// 2 high · 1 medium: smaller shadows, drawn in every second frame · 0 low: no shadows, fewer sparks, limbs move less often · -1 saver: also a coarser picture and fewer fallen
const SPQ={2:['High','Everything on.'],1:['Medium','Simpler shadows.'],0:['Low','No shadows, fewer sparks, simpler movement far away.'],[-1]:['Saver','For slow phones: a coarser picture as well.']};
const spGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},spPut=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let spMode='auto',spRatio=1;const spLie=MV.lie,spCorpses=MV.corpses;
{const m=spGet('crabgfx');if(['2','1','0','-1'].includes(m))spMode=+m;
// automatic: a device that was too slow in the last day starts at the level that worked; a small phone starts at medium
if(spMode!=='auto')fdLevel=spMode;else{const [l,t]=(spGet('crabgfx_auto')||'').split(',').map(Number);if(l>=-1&&l<2&&Date.now()-t<864e5)fdLevel=l;else if((globalThis.navigator?.maxTouchPoints||0)>0&&(navigator.hardwareConcurrency||8)<=4)fdLevel=1}}
const spApply=fdApply;fdApply=function(){spApply();if(fdLevel<1){mvLod=2;fxLess=fdLevel<0?.3:.45}MV.lie=fdLevel<0?2:spLie;MV.corpses=fdLevel<0?10:spCorpses;spPixels()};
function spPixels(){const r=Math.min(fdLevel>0?1.5:fdLevel<0?.75:1,globalThis.devicePixelRatio||1);if(r!==spRatio){spRatio=r;R.setPixelRatio(r);fit()}}
spRatio=R.getPixelRatio();
// in a battle: about one and a half seconds of slow frames, and the picture gets one step simpler
fdWatch=function(){const now=performance.now(),d=now-fdLast;fdLast=now;if(d>250||!war.started||war.over||spMode!=='auto')return;fdSum+=d;if(++fdN<45)return;const ms=fdSum/fdN;fdSum=fdN=0;if(ms>30&&fdLevel>-1&&!globalThis.fdKeep){fdLevel--;fdApply();spPut('crabgfx_auto',fdLevel+','+Date.now())}};
// in the city: the older check drops shadows on slow devices; a choice you made yourself always wins
const spUpkeep=upkeepView;upkeepView=function(dt,raw){if(spMode!=='auto')slow=0;spUpkeep(dt,raw);R.shadowMap.autoUpdate=!war||!fdSun.shadow.map||fdLevel!==1||spFrame%2===0};
function spCity(){const on=spMode==='auto'||spMode>0;if(sun.castShadow!==on)sun.castShadow=on;spPixels()}
function spPick(m){spMode=m;spPut('crabgfx',m);if(m==='auto'){fdLevel=2;spPut('crabgfx_auto','')}else fdLevel=m;slow=0;fdApply();spCity()}
if(spMode!=='auto')spCity();
// ---- 8. Frames per second, for whoever wants to know how the game runs on his own device ----
const spBox=document.createElement('div');spBox.id='fps';spBox.style.cssText='position:absolute;left:4px;top:46%;z-index:9;padding:1px 8px;border-radius:8px;background:rgba(20,26,40,.72);color:#fff;font:700 11px/1.5 system-ui,sans-serif;pointer-events:none;display:none;white-space:nowrap';$('frame').append(spBox);
let spShow=spGet('crabfps')==='1',spT=0,spN=0,spLong=0,spPrev=0;
function spCount(now){if(!spShow){if(spBox.style.display!=='none')spBox.style.display='none';return}const d=now-spPrev;spPrev=now;if(d>1000){spT=spN=spLong=0;return}spT+=d;spN++;spLong=Math.max(spLong,d);if(spT<1000)return;spBox.style.display='';spBox.textContent=Math.round(spN*1000/spT)+' fps · longest '+Math.round(spLong)+' ms · '+SPQ[fdLevel][0].toLowerCase()+(war?' · '+war.mine.length+' v '+war.foes.length:'');spT=spN=spLong=0}
const spLoop2=loop;loop=function(now){spCount(now);spLoop2(now)};
const spSettings=DRAW.ui;DRAW.ui=function(){spSettings();const a=card(win,'🖼️','Picture quality',[spMode==='auto'?'Automatic: gets simpler by itself when battles are slow. Now: '+SPQ[fdLevel][0].toLowerCase()+'.':SPQ[spMode][0]+'. '+SPQ[spMode][1]]);a.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:5px';
for(const m of ['auto',2,1,0,-1])wbtn(a,(spMode===m?'✓ ':'')+(m==='auto'?'Automatic':SPQ[m][0]),()=>{spPick(m);drawWin(true)}).style.cssText='width:auto;min-width:0;margin:0;padding:7px 2px';
const b=card(win,'⏱️','Frames per second',[spShow?'Shown at the top of the screen':'Hidden']);wbtn(b,spShow?'Hide':'Show',()=>{spShow=!spShow;spPut('crabfps',spShow?'1':'0');spT=spN=spLong=0;drawWin(true)})};
// ---- 9. All shaders are ready before the first blow, not at the first arrow ----
const spStart=startBattle;startBattle=function(){spStart();if(!f2On()||war.warm)return;war.warm=true;try{const l=fxAll.map(p=>p.m).concat(fxArrows).filter(m=>!m.visible);for(const m of l)m.visible=true;R.compile(sc2,cam2);for(const m of l)m.visible=false}catch(e){}};
// ---- 10. A phone held sideways: the orders took half of the picture and the last row was cut off ----
{const c=document.createElement('style');c.textContent='@media (max-height:520px) and (orientation:landscape){body:not(.field):not(.invading) #cams{top:76px;bottom:auto;gap:3px}body:not(.field) #cams button{width:36px;height:36px;min-height:0}body.fightui #war{gap:4px}body.fightui #war .ord,body.fightui #war .sml{flex:1 1 44%;flex-wrap:nowrap;margin:0}body.fightui #war .ord button,body.fightui #war .sml button{min-height:38px}body.fightui #war .chips button{min-height:33px;padding:2px 6px 7px}body.fightui #dock{padding-bottom:0;bottom:4px;max-height:60%}body.fightui #bstat2{position:fixed;top:6px;right:6px;left:auto;max-width:calc(100% - 216px);margin:0}body.fightui #msg{position:fixed;top:40px;right:6px;left:auto;max-width:56%;margin:0}}';document.head?.append(c)}

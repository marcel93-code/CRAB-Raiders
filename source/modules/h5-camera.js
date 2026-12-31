// ===== BATTLE CAMERA: two modes in one battle. Commander: the whole field from above. Hero: close behind your hero =====
// Everything glides. The picture is centred in the free part of the screen, above the buttons
const camView=()=>war.over2?'army':'hero',CAMMIN=12,CAMHERO=[8.5,30];
const camMix=(a,b,f)=>a+(b-a)*f,cam01=v=>Math.max(0,Math.min(1,v)),camWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const camS={x:0,z:0,d:60,p:1,y:0,o:0,lx:0,lz:0};let camT=0,camCut=true,camTr=null,camG={x:0,z:0};
// how much of the screen is covered at the top and at the bottom, as a share of its height: set by the panel
const camPad={top:.07,bottom:.24};
// the smallest distance from which the complete battlefield fits into the free part of the screen
const camFitC={k:''};function camFit(){const y=camS.y,asp=cam2.aspect||1,k=[Math.round(y*24),asp.toFixed(2),camPad.top.toFixed(2),camPad.bottom.toFixed(2),F2.x].join();if(camFitC.k===k)return camFitC;const p=1.1,th=Math.tan(25*Math.PI/180),/* room for the banners above the last row */h=Math.max(.35,1-camPad.top-camPad.bottom-58/(tagSz[1]||700)),w=.97,sy=Math.sin(y),cy=Math.cos(y),sp=Math.sin(p),cp=Math.cos(p);let best=1e9,bs=0;
for(let s0=-8;s0<=8;s0++){let d=0;for(const [a,b] of (F2.x>24?[[-34,-34],[34,-34],[-34,34],[34,34]]:[[-24,-23],[24,-23],[-24,22.5],[24,22.5]])){const x=a-sy*s0,z=b-cy*s0,f=-(x*sy*cp+z*cy*cp);d=Math.max(d,Math.abs(x*cy-z*sy)/(th*asp*w)-f,Math.abs(-x*sy*sp-z*cy*sp)/(th*h)-f)}if(d<best){best=d;bs=s0}}
camFitC.k=k;camFitC.d=Math.min(140,best);camFitC.s=bs;return camFitC}
const camC=()=>war.cam||(war.cam={x:0,z:0,d:1e9});
// ---- Changing the mode: the fight, the orders and the enemy go on; only camera and buttons change ----
function camSet(v){if(v!=='hero')v='army';if(v==='hero'&&!(war.god&&war.god.hp>0)){say('Your hero is not on the field.');v='army'}const same=camView()===v;war.view=v;war.over2=v!=='hero';war.pending=null;war.keys={};war.held=war.joy=war.pad2=null;knob.style.transform=knob2.style.transform='';if(!same)camTr={t:0,T:sgxCalm?.3:.85,x:camS.x,z:camS.z,d:camS.d,p:camS.p,y:camS.y};warUI()}
const camNext=()=>camSet(camView()==='hero'?'army':'hero');
// a wall or tower between camera and hero: look from higher up
let camHigh=0,camHighN=0;function camBlocked(q,d,p,y){if((camHighN=(camHighN+1)%8)||!war.st.length)return camHigh;const sx=Math.sin(y),sz=Math.cos(y);camHigh=0;for(const o of war.st){if(o.hp<=0)continue;const a=o.m.position,t=(a.x-q.x)*sx+(a.z-q.z)*sz;if(t<1||t>Math.cos(p)*d)continue;if(Math.abs((a.x-q.x)*sz-(a.z-q.z)*sx)<1.8&&t*Math.tan(p)<4.6){camHigh=1;break}}return camHigh}
function camGoal(){const asp=cam2.aspect||1,tall=asp<1,o=(camPad.bottom-camPad.top)/2,tags=war.over?0:29/(tagSz[1]||700);
if(war.started&&!war.over&&camView()==='hero'&&war.god){const u=war.god,q=u.m.position,d=war.hd||(war.hd=tall?18:15),n=cam01((d-CAMHERO[0])/(CAMHERO[1]-CAMHERO[0]));let p=camMix(.52,1.02,Math.pow(n,.7));if(camBlocked(q,d,p,camS.y))p=Math.max(p,1.2);
// look a little ahead of a running hero
const f=u.moved?d*.09:0;camS.lx+=(Math.sin(u.face)*f-camS.lx)*.05;camS.lz+=(Math.cos(u.face)*f-camS.lz)*.05;return{x:q.x+camS.lx,z:q.z+camS.lz,d,p,o,k:11}}
const F=camFit(),c=camC(),d=Math.max(CAMMIN,Math.min(c.d,F.d)),n=cam01((d-CAMMIN)/(F.d-CAMMIN)),m=mvEase(cam01((n-.72)/.28));if(n>.985)c.x=c.z=0;
return{x:camMix(c.x,Math.sin(camS.y)*F.s,m),z:camMix(c.z,Math.cos(camS.y)*F.s,m),d,p:camMix(.74,1.1,Math.pow(n,.6)),o:o-tags*m,k:9}}
function camMove(){const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-camT));camT=now;const S=camS,y=war.cyaw||0;if(camCut||S.w!==war)S.y=y;const G=camG=camGoal();
if(camCut||S.w!==war){Object.assign(S,{x:G.x,z:G.z,d:G.d,p:G.p,o:G.o});camCut=false;camTr=null;S.w=war}
else if(camTr){const R0=camTr,e=mvEase(R0.t=Math.min(1,R0.t+dt/R0.T));S.x=camMix(R0.x,G.x,e);S.z=camMix(R0.z,G.z,e);S.d=camMix(R0.d,G.d,e);S.p=camMix(R0.p,G.p,e);if(R0.t>=1)camTr=null}
else{const f=1-Math.exp(-G.k*dt),h=1-Math.exp(-7.5*dt);S.x=camMix(S.x,G.x,f);S.z=camMix(S.z,G.z,f);S.d=camMix(S.d,G.d,h);S.p=camMix(S.p,G.p,h)}
S.o=camMix(S.o,G.o,1-Math.exp(-6*dt));S.y=camMix(S.y,y,1-Math.exp(-13*dt));
const g=f2Height(S.x,S.z),r=Math.cos(S.p)*S.d;let px=S.x+Math.sin(S.y)*r,pz=S.z+Math.cos(S.y)*r,py=g+Math.sin(S.p)*S.d;py=Math.max(py,f2Height(px,pz)+1.6);if(war.shake>0&&!sgxCalm){const q=Math.min(.6,war.shake)*Math.min(1,S.d/18);px+=(mvRnd()-.5)*q;pz+=(mvRnd()-.5)*q;py+=(mvRnd()-.5)*q*.5}
const h=tagSz[1]||cv.clientHeight||700,w=tagSz[0]||cv.clientWidth||400;cam2.fov=50;cam2.aspect=w/h;if(!cam2.view)cam2.setViewOffset(w,h,0,0,w,h);Object.assign(cam2.view,{enabled:true,fullWidth:w,fullHeight:h,offsetX:0,offsetY:S.o*h,width:w,height:h});cam2.updateProjectionMatrix();cam2.position.set(px,py,pz);cam2.lookAt(S.x,g+Math.max(0,1.1-S.d*.03),S.z);cam2.updateMatrixWorld();
// from far above the haze moves back, so the enemy stays clear
const F=sc2.fog;if(F&&F.isFog){const f0=war.fog0||(war.fog0=[F.near,F.far]),k=Math.max(0,S.d-45);F.near=f0[0]+k;F.far=f0[1]+k}return dt}
const camAim=aim;aim=function(){if(!f2On())return camAim();camAim();let dt=0;if(!war.cine){dt=camMove();rtCamKeys(dt);fdLook(camS.x,camS.z,camS.d*.72)}else{camCut=true;if(cam2.view&&cam2.view.enabled){cam2.view.enabled=false;cam2.updateProjectionMatrix()}fdLook(0,-4,40)}if(war.speed!==0&&!war.over)fdAir(dt,camS.x,camS.z);sqTags();rtFrame(dt);fdWatch()};
// from high above you see further than the old ground reached: the land goes on until the haze
const camBegin=begin;begin=function(from){camCut=true;camBegin(from);const on=f2On()&&!(war.camp&&STORY[bt(war.L)].in);field.scale.set(on?5:1,on?5:1,1);field.position.y=on?-.3:-.05;if(on)field.visible=true;cam2.near=.4};
const camStart=startBattle;startBattle=function(){camStart();if(war&&war.started&&!war.view){war.view='army';war.over2=true;war.sel='none';warUI()}};
// ---- Zoom, turn and move: the only functions that change the view ----
// with a point on the screen the camera moves towards that point while it comes closer
function camZoom(f,px,py){if(war.started&&!war.over&&camView()==='hero'){war.hd=Math.max(CAMHERO[0],Math.min(CAMHERO[1],(war.hd||16)*f));return}const F=camFit(),c=camC(),d0=Math.max(CAMMIN,Math.min(c.d,F.d)),d1=Math.max(CAMMIN,Math.min(F.d,d0*f));let x=camG.x,z=camG.z;if(d1<d0&&px!==undefined){const g=ground(px,py),q=1-d1/d0;if(g){x+=(g.x-x)*q;z+=(g.z-z)*q}}c.x=Math.max(-F2.x,Math.min(F2.x,x));c.z=Math.max(-F2.z,Math.min(F2.z,z));c.d=d1>=F.d*.999?1e9:d1}
const camZoomCity=zoomBy;zoomBy=function(f){if(!f2On())return camZoomCity(f);camZoom(f)};
const camWheel=cv.onwheel;cv.onwheel=e=>{if(!f2On())return camWheel&&camWheel(e);e.preventDefault();camZoom(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.0018),e.clientX,e.clientY)};
// the ground follows the finger
function camPan(dx,dy){if(!f2On()||war.started&&camView()!=='army')return;const c=camC(),k=2*Math.tan(25*Math.PI/180)*camS.d/(tagSz[1]||700),v=k/Math.max(.5,Math.sin(camS.p)),s1=Math.sin(camS.y),c1=Math.cos(camS.y);const F=camFit();if(c.d>F.d*.9)c.d=Math.min(c.d,F.d);c.x=Math.max(-F2.x,Math.min(F2.x,c.x-(dx*c1*k+dy*s1*v)));c.z=Math.max(-F2.z,Math.min(F2.z,c.z-(dy*c1*v-dx*s1*k)))}
// go to a place, or see everything
function camGo(x,z,d){const c=camC();c.x=x;c.z=z;c.d=d||Math.min(c.d,Math.min(34,camFit().d*.6))}const camAll=()=>{const c=camC();c.d=1e9;c.x=c.z=0};

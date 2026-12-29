// ===== BATTLE CAMERA: hero, whole army, one squad, or close to the fight. Everything glides, nothing jumps =====
// Drag: turn · wheel or two fingers: zoom · right drag or two fingers in the army view: move · V: next view · Q E: turn
const CAMV={hero:['🎥','Hero'],army:['👁','Army'],squad:['🚩','Squad'],close:['🔍','Close']};
const camView=()=>war.over2?war.view&&war.view!=='hero'?war.view:'army':'hero';
function camSet(v){if(v==='hero'&&!(war.god&&war.god.hp>0)){say('Your hero is not on the field.');v='army'}war.view=v;war.over2=v!=='hero';war.pan=null;war.zm=1;if(v==='squad'||v==='close'){const f=war.sel!=='all'?selName():'your soldiers in the fight';say((v==='close'?'Close to ':'Following ')+f+'. Tap a squad to follow another one.')}}
const camNext=()=>camSet(['hero','army','squad','close'][(['hero','army','squad','close'].indexOf(camView())+1)%4]);
// the place to look at: the chosen squads, or without a choice the squad that fights hardest
function camSquad(){let l=war.sel==='all'?[]:living(false).filter(u=>isSel(u.sq||u.k));if(!l.length){const keep=war.camSq&&war.time<(war.camAt||0)?living(false,war.camSq):[];if(keep.length)l=keep;else{let best=null,bv=-1;for(const id of sqIds()){const q=living(false,id),v=q.reduce((n,u)=>n+(u.near&&u.near.hp>0?u.type==='archer'?.3:1:.01),0);if(v>bv){bv=v;best=id}}war.camSq=best;war.camAt=war.time+6;l=best?living(false,best):living(false)}}if(!l.length)l=war.mine.length?war.mine:war.foes;return l.length?centre(l):[0,0]}
function camClash(){const l=war.mine.concat(war.foes).filter(u=>u.hp>0&&u.near&&u.near.hp>0&&u.type!=='archer');return l.length>3?centre(l):null}
const camS={x:0,z:0,d:60,p:1,y:0};let camT=0,camCut=true;
const camMix=(a,b,f)=>a+(b-a)*f;
// your own army stays above the buttons: more on a tall phone, most on a phone held sideways
const camOff=()=>(cam2.aspect||1)<1?6:tagSz[1]>0&&tagSz[1]<520?8:3;
function camGoal(){const m=war.zm||1,asp=cam2.aspect||1,tall=asp<1,v=war.started?camView():'army',near=Math.max(0,Math.min(1,(1-m)/.65)),far=Math.max(0,m-1);let x,z,d,p,k=5;
if(v==='hero'&&war.god){const q=war.god.m.position,s1=Math.sin(war.cyaw||0),c1=Math.cos(war.cyaw||0);x=q.x-s1*1.5;z=q.z-c1*1.5;d=(tall?25.5:20.5)*m;p=camMix(1,.56,near)+far*.15;k=11}
else if(v==='squad'||v==='close'){const [a,b]=camSquad(),c=v==='close';d=(c?tall?12.5:9.5:tall?25:19)*m;const up=d*(tall?.17:.13);x=a+Math.sin(war.cyaw||0)*up;z=b+Math.cos(war.cyaw||0)*up;/* the buttons cover the lower part of the screen */p=c?.42+far*.3-near*.12:camMix(.86,.5,near);k=3.2}
else{const D=Math.max(48,Math.min(78,21/(Math.tan(25*Math.PI/180)*asp)))*m,s1=Math.sin(war.cyaw||0),c1=Math.cos(war.cyaw||0),f=war.over?0:camOff();x=s1*f;z=(war.started?0:war.siege?11:war.camp?7:4)+c1*f;d=D;p=camMix(1.044,.72,near);if(war.started&&!war.over&&near>.15&&!war.pan){const q=camClash();if(q){x=camMix(x,q[0],Math.min(1,near*1.8));z=camMix(z,q[1],Math.min(1,near*1.8))}k=2.4}if(war.pan){x+=war.pan[0];z+=war.pan[1]}}
return{x,z,d,p,k}}
function camMove(){const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-camT));camT=now;const G=camGoal(),y=war.cyaw||0,S=camS;if(camCut||dt<=0&&S.w!==war){Object.assign(S,G,{y});camCut=false}S.w=war;const f=1-Math.exp(-G.k*dt),h=1-Math.exp(-6.5*dt);S.x=camMix(S.x,G.x,f);S.z=camMix(S.z,G.z,f);S.d=camMix(S.d,G.d,h);S.p=camMix(S.p,G.p,h);S.y=camMix(S.y,y,1-Math.exp(-13*dt));
const g=f2Height(S.x,S.z),r=Math.cos(S.p)*S.d;let px=S.x+Math.sin(S.y)*r,pz=S.z+Math.cos(S.y)*r,py=g+Math.sin(S.p)*S.d;py=Math.max(py,f2Height(px,pz)+1.4);if(war.shake>0&&!sgxCalm){const q=Math.min(.6,war.shake)*Math.min(1,S.d/18);px+=(mvRnd()-.5)*q;pz+=(mvRnd()-.5)*q;py+=(mvRnd()-.5)*q*.5}
cam2.fov=50;cam2.updateProjectionMatrix();cam2.position.set(px,py,pz);cam2.lookAt(S.x,g+Math.max(0,1.1-S.d*.03),S.z);cam2.updateMatrixWorld();return dt}
const camTags=sqTags;let camHold=false;sqTags=function(clear){if(camHold&&!clear)return;camTags(clear);};
const camAim=aim;aim=function(){if(!f2On())return camAim();camHold=true;try{camAim()}finally{camHold=false}let dt=0;if(!war.cine){dt=camMove();fdLook(camS.x,camS.z,camS.d*.72)}else{camCut=true;fdLook(0,-4,40)}if(war.speed!==0&&!war.over)fdAir(dt,camS.x,camS.z);sqTags();fdWatch()};
const camBegin=begin;begin=function(from){camCut=true;camBegin(from)};
const camStart=startBattle;startBattle=function(){camStart();if(war&&war.started&&!war.view)war.view='hero'};
// ---- Zoom, turn and move ----
const camZoom=zoomBy;zoomBy=function(f){if(!f2On())return camZoom(f);war.zm=Math.max(.3,Math.min(1.45,(war.zm||1)*f))};
const camWheel=cv.onwheel;cv.onwheel=e=>{if(!f2On())return camWheel&&camWheel(e);e.preventDefault();zoomBy(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.0016))};
function camPan(dx,dy){if(!f2On()||camView()!=='army'||!war.started)return;const k=camS.d/(cv.clientHeight||700)*1.05,s1=Math.sin(camS.y),c1=Math.cos(camS.y),p=war.pan||(war.pan=[camS.x-s1*camOff(),camS.z-c1*camOff()]);p[0]=Math.max(-20,Math.min(20,p[0]-(dx*c1+dy*s1)*k));p[1]=Math.max(-20,Math.min(20,p[1]-(dy*c1-dx*s1)*k))}
const camMoveP=cv.onpointermove;cv.onpointermove=e=>{if(f2On()&&war.over2&&e.pointerType==='mouse'&&(e.buttons&6)){camPan(e.movementX||0,e.movementY||0);return}return camMoveP&&camMoveP(e)};
let camTwo=null;cv.addEventListener?.('pointermove',e=>{if(!f2On()||touches.size!==2){camTwo=null;return}const q=two();if(camTwo)camPan(q.x-camTwo.x,q.y-camTwo.y);camTwo=q});for(const t of ['pointerup','pointercancel'])cv.addEventListener?.(t,()=>{camTwo=null});
globalThis.addEventListener?.('keydown',e=>{const a={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(a&&f2On()&&war.over2){camPan(...a);e.preventDefault()}});

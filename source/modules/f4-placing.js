// ===== PLACING A BUILDING: a see-through preview first, green where it can stand and red where it cannot. Move it, then build or cancel. (Walls and roads keep their own drawing.) =====
let bpv=null,spotKey='',bpGrab=null;const spotG=new T.Group(),spotRing=new T.Mesh(new T.RingGeometry(1.75,2.1,40),new T.MeshBasicMaterial({color:'#35c957',transparent:true,opacity:.9,side:T.DoubleSide,depthTest:false})),
redMat=new T.MeshLambertMaterial({color:'#ff3322',emissive:'#4a0500',transparent:true,opacity:.85,side:T.DoubleSide}),spotModel={};spotRing.rotation.x=-1.571;spotRing.renderOrder=5;spotG.visible=false;sc.add(spotG);spotG.add(spotRing);
const placeBar=document.createElement('div');placeBar.id='placebar';placeBar.style.display='none';$('frame').append(placeBar);
{const c=document.createElement('style');c.textContent='#placebar{position:absolute;left:8px;right:8px;max-width:480px;margin:auto;z-index:18;background:var(--bg);border:3px solid var(--edge);border-radius:16px;padding:10px;box-shadow:0 10px 30px #0008;font-size:14px;text-align:center}#placebar b{display:block;font-size:16px}#placebar .no{color:#c0261b;font-weight:800}#placebar div{display:flex;gap:8px;margin-top:8px}#placebar button{flex:1;min-height:52px;font-size:16px;margin:0}#placebar button.go{background:var(--hi);color:var(--on)}#placebar button:disabled{opacity:.45}body.field #placebar{display:none!important}body.placing #msg,body.placing #guide{display:none!important}';document.head.append(c)}
const spotSnap=(k,x,z)=>mineK(k)?mineNear(k,x,z):k.endsWith('tower')?[Math.round(x/2)*2,Math.round(z/2)*2]:[x,z];
// why this spot is not possible ('' = fine); the real build step checks everything once more
function spotWhy(k,x,z,me){
if(mineK(k))return mineWhy(k,x,z,me);if(!COASTAL(k)&&k!=='harbour'&&!k.endsWith('wall')&&mineFront(x,z))return'Keep the way to the mine free.';
if(COASTAL(k))return coastError({k,x,z,r:pendRot,move:me},me);
if(!B[k].get&&k!=='harbour'&&Math.hypot(x-s.hub[0],z-s.hub[1])>radius())return'Outside your land.';
if(z>coast(x)-1.5)return'That is the sea. Build on dry sand.';if(k==='harbour'&&z<coast(x)-8)return'The harbour must be close to the water.';
if(!k.endsWith('tower')&&!COASTAL(k)&&rimAt(x,z))return'The edge of the hill belongs to the castle wall.';if(tooSteep(x,z,k))return'Too steep here.';if(!k.endsWith('tower')&&rampWay(x,z))return'Keep the ramp free.';
if(Math.hypot(s.hub[0]-x,s.hub[1]-z)<4||s.huts.some(o=>o!==me&&Math.hypot(o.x-x,o.z-z)<(o.ring!==undefined?2.3:k.endsWith('tower')&&/(wall|tower)$/.test(o.k)?1.7:3))||coastCheck(x,z,k,me))return'Too close to another building.';
if([...(isW({k})||k.endsWith('tower')?[]:WOODS),...ROCKS,...GOLDS].some(([a,b,r])=>Math.hypot(a-x,b-z)<r))return'Something is already there. Build next to it.';return''}
// things that no other spot would solve
function spotStop(k,me){if(me)return can(halfOf(me))?'':'Moving costs '+price(halfOf(me))+'. '+lack(halfOf(me));
if(!unlocked(k))return'Needs castle level '+UNLOCK[k]+'.';if(k==='light'&&s.huts.some(h=>h.k==='light'))return'You can only have one Great Lighthouse.';
if(k==='breeder'){const w=breederLock()?'Needs '+breederLock()+'.':capReason();if(w)return w}
if(k==='siegeshop'){if(!lvl('siegecraft'))return'Research Siege craft at the university first.';if(s.huts.some(h=>h.k==='siegeshop'))return'You can only have one Siege workshop.'}
if(!DECO[k]&&busy()>=teams())return busyMsg();return can(B[k].c)?'':lack(B[k].c)}
function spotStart(k,me){let ox=me?me.x:cx,oz=me?me.z:cz;/* homes, barracks and the like are suggested up on the hill, inside the wall */if(!me&&s.hub&&!COASTAL(k)&&k!=='harbour'&&!k.endsWith('tower')&&!B[k].get&&!hillOf(cx,cz))[ox,oz]=s.hub;if(me){bpv={k,me,x:me.x,z:me.z}}else{let best=null;
for(let i=0;i<700&&!best;i++){const r=.5*Math.sqrt(i)*1.1,a=i*2.4;let x=ox+Math.cos(a)*r,z=oz+Math.sin(a)*r;if(COASTAL(k)||k==='harbour'){x=ox+(i%2?-1:1)*Math.ceil(i/16)*.8;z=coast(x)-1-(i%8)*.7}[x,z]=spotSnap(k,x,z);if(Math.abs(x)>44)continue;if(!spotWhy(k,x,z))best=[x,z]}
const [x,z]=best||spotSnap(k,ox,oz);bpv={k,x,z}}
if(me)pendRot=me.r||0;else if(COASTAL(k))pendRot=0;if(Math.hypot(bpv.x-cx,bpv.z-cz)>4){cx=bpv.x;cz=bpv.z;look()}say('');if(typeof wk!=='undefined'&&wk)closeWin();spotDraw()}
function spotModelOf(k){if(spotModel[k])return spotModel[k];const g=building(k);sc.remove(g);g.traverse(o=>{if(o.isMesh){o.material=redMat;o.castShadow=false}});return spotModel[k]=g}
function spotDraw(note){const {k,me}=bpv;for(const c of spotG.children.slice())if(c!==spotRing)spotG.remove(c);const g=spotModelOf(k),y=Math.max(0,H(bpv.x,bpv.z));g.position.set(0,0,0);g.rotation.y=COASTAL(k)?pendRot:me&&me.a||0;spotG.add(g);
spotG.position.set(bpv.x,y,bpv.z);spotRing.position.y=.12;spotG.visible=true;const same=me&&Math.hypot(me.x-bpv.x,me.z-bpv.z)<.3&&(!COASTAL(k)||(me.r||0)===pendRot),stop=spotStop(k,me),bad=spotWhy(k,bpv.x,bpv.z,me)||note||'';spotRing.material.color.set(bad||stop?'#e0392b':'#35c957');/* the whole building shows it: green = you can build here, red = not here */redMat.color.set(bad||stop?'#ff3322':'#14c443');redMat.emissive.set(bad||stop?'#4a0500':'#033a0c');
if(k==='fish')for(let t=1.6,L=pierLen({k,x:bpv.x,z:bpv.z,r:pendRot})||4;t<=L;t+=1){const m=add(spotG,'box','#ff3322',Math.sin(pendRot)*t,.35-Math.max(0,y)*.5,Math.cos(pendRot)*t,1,.18,.9);m.rotation.y=pendRot;m.material=redMat;m.castShadow=false}
if(COASTAL(k)){const L=k==='fish'?pierLen({k,x:bpv.x,z:bpv.z,r:pendRot})||4:3;add(spotG,'cone','#fff',Math.sin(pendRot)*L,1.2,Math.cos(pendRot)*L,.8,1.2)}
placeBar.innerHTML='';const t=document.createElement('b');t.textContent=B[k].i+' '+(me?'Move ':'')+B[k].n;const p=document.createElement('span');p.textContent=bad||stop?''+(bad||stop):same?'Drag the building to a green place.':'Good spot. You can also drag it to another green place.';if(bad||stop)p.className='no';const row=document.createElement('div');placeBar.append(t,p,row);
const btn=(n,f,c)=>{const e=document.createElement('button');e.textContent=n;e.onclick=f;if(c)e.className=c;row.append(e);return e};
btn('Cancel',spotCancel);if(COASTAL(k))btn('⟳ Turn',()=>{pendRot=(pendRot+Math.PI/4)%(Math.PI*2);spotDraw()});
const cost=price(me?halfOf(me):B[k].c),ok=btn((me?'Move here':'Build here')+(cost?' ('+cost+')':''),spotBuild,'go');ok.disabled=!!(bad||stop||same);
placeBar.style.bottom=($('bar')?.offsetHeight||0)+14+'px';placeBar.style.display='';document.body.classList.add('placing')}
function spotEnd(){bpv=null;bpGrab=null;spotG.visible=false;placeBar.style.display='none';document.body.classList.remove('placing')}
function spotCancel(){spotEnd();pend=null;tool=null;moving=null;ui();preview();say('All right, nothing was built.')}
function spotBuild(){const {k,x,z,me}=bpv,n=s.huts.length,was=me&&[me.x,me.z,me.r].join();if(spotWhy(k,x,z,me)||spotStop(k,me))return spotDraw();
if(COASTAL(k)||mineK(k)){pend={k,x,z,r:mineK(k)?0:pendRot,move:me};if(mineK(k))mineBuild();else confirmPend()}else if(me)spotMove(me,x,z);else spotTap(x,z);
if(me?[me.x,me.z,me.r].join()!==was||!moving:s.huts.length>n){spotEnd();pend=null;moving=null}else{const why=$('msg').textContent;spotDraw(why||'This spot does not work.')}}
const spotTap=tap,spotMove=moveBuilding;
tap=function(x,z){if(bpv){[bpv.x,bpv.z]=spotSnap(bpv.k,x,z);return spotDraw()}return spotTap(x,z)};
// start and stop together with the chosen building
const spotDress=dressUp;dressUp=function(){const me=!war&&s.hub&&!tool&&moving&&s.huts.includes(moving)&&!isW(moving)?moving:null,k=!war&&s.hub&&tool&&!isLineTool()?tool:me?me.k:null;
if(!k){if(bpv)spotEnd()}else if(!bpv||bpv.k!==k||(bpv.me||null)!==me)spotStart(k,me);spotDress();if(bpv)redMat.opacity=.93+.07*Math.sin(performance.now()/260)};
// drag the red building with a finger or the mouse; dragging anywhere else moves the map
const spDown=cv.onpointerdown,spMove=cv.onpointermove,spUp=cv.onpointerup,spCancel=cv.onpointercancel;
const spotAt=e=>{const q=cv.getBoundingClientRect(),v=new T.Vector3(bpv.x,Math.max(0,H(bpv.x,bpv.z))+1,bpv.z).project(cam);return[q.left+(v.x+1)/2*q.width,q.top+(1-v.y)/2*q.height]};
cv.onpointerdown=e=>{if(bpv&&!war&&e.isPrimary!==false){const [X,Y]=spotAt(e),R=Math.max(34,2.4*cv.clientWidth/(zoom*.85));if(Math.hypot(e.clientX-X,e.clientY-Y)<R){const q=gp(e);if(q){cv.setPointerCapture(e.pointerId);bpGrab={id:e.pointerId,x:e.clientX,y:e.clientY,dx:bpv.x-q[0],dz:bpv.z-q[1]};return}}}else bpGrab=null;spDown&&spDown(e)};
cv.onpointermove=e=>{if(!bpGrab||e.pointerId!==bpGrab.id||!bpv)return spMove&&spMove(e);if(touches.size>1){bpGrab=null;return}if(!bpGrab.on&&Math.hypot(e.clientX-bpGrab.x,e.clientY-bpGrab.y)<6)return;bpGrab.on=true;const q=gp(e);if(q){[bpv.x,bpv.z]=spotSnap(bpv.k,q[0]+bpGrab.dx,q[1]+bpGrab.dz);spotDraw()}};
cv.onpointerup=e=>{if(bpGrab&&e.pointerId===bpGrab.id){bpGrab=null;return}spUp&&spUp(e)};cv.onpointercancel=e=>{bpGrab=null;spCancel&&spCancel(e)};
globalThis.addEventListener?.('keydown',e=>{if(e.key==='Escape'&&bpv)spotCancel()});

// ===== FORESTS: trees fall when they are cut and grow back; a wood hut shows the way to its trees =====
// ---- Cutting: after two visits a tree falls, a stump stays, and a young tree grows. Wood never runs out. ----
const FELL={cuts:2,lie:2.6,wait:16,grow:55},treeObj=new T.Object3D(),treeQ=new T.Quaternion(),treeAx=new T.Vector3(),treeUp=new T.Vector3(0,1,0),treesOn=new Set();
const stumps=new T.InstancedMesh(HILL_GEO.stump(),propMat,TREES.length);stumps.frustumCulled=false;stumps.receiveShadow=true;sc.add(stumps);
function treeSet(t,size,lean){const d=treeObj;d.position.set(t.x,H(t.x,t.z)-.06*t.q,t.z);d.quaternion.setFromAxisAngle(treeUp,t.ry||0);if(lean){treeAx.set(t.dz,0,-t.dx);d.quaternion.premultiply(treeQ.setFromAxisAngle(treeAx,lean))}d.scale.setScalar(Math.max(0,size)*t.q);d.updateMatrix();t.m.setMatrixAt(t.i,d.matrix);t.m.instanceMatrix.needsUpdate=true}
function stumpSet(t,on){const d=treeObj;d.position.set(t.x,H(t.x,t.z)-.02,t.z);d.quaternion.setFromAxisAngle(treeUp,t.ry||0);d.scale.setScalar(on?t.q*1.05:0);d.updateMatrix();stumps.setMatrixAt(TREES.indexOf(t),d.matrix);stumps.instanceMatrix.needsUpdate=true}
TREES.forEach(t=>stumpSet(t,false));
function treeCut(t,from){if(!t.m||t.g!==undefined)return;t.cut=(t.cut||0)+1;if(t.cut<FELL.cuts)return;t.cut=0;const x=t.x-from[0],z=t.z-from[1],l=Math.hypot(x,z)||1;t.dx=x/l;t.dz=z/l;t.g=0;treesOn.add(t);stumpSet(t,true)}
function treeTick(dt){if(war)return;for(const t of treesOn){const was=t.g;t.g+=dt;if(t.hid){t.g=undefined;treesOn.delete(t);stumpSet(t,false);continue}
if(t.g<1.1){const f=t.g/1.1;treeSet(t,1,1.5*f*f)}else if(t.g<FELL.lie){if(was<1.1){for(let i=1;i<4;i++)spray(t.x+t.dx*i*.8,H(t.x+t.dx*i*.8,t.z+t.dz*i*.8)+.2,t.z+t.dz*i*.8,i%2?'#c9b37a':'#4f9c45',5,1.8)}treeSet(t,1,1.5)}
else if(t.g<FELL.lie+.7)treeSet(t,1-(t.g-FELL.lie)/.7,1.5);else if(t.g<FELL.lie+FELL.wait){if(was<FELL.lie+.7)treeSet(t,0)}
else{const f=(t.g-FELL.lie-FELL.wait)/FELL.grow;if(f>=1){t.g=undefined;treeSet(t,1);treesOn.delete(t)}else{if(was<FELL.lie+FELL.wait)stumpSet(t,false);treeSet(t,.16+.84*f)}}}}
// trees step aside where something stands
// (free walls and towers too, already while you draw them; when the wall is gone they come back)
let treeKey='-',wayCells=[];function treeRoom(){const line=draft&&draft.k!=='road'&&isLineTool()?draft.stretches.flat():[],key=padKey+'|'+s.huts.filter(isW).map(h=>h.x+','+h.z).join(';')+'|'+line.join(';');if(treeKey===key)return;treeKey=key;wayCells=line.filter(([x,z])=>!cellState(draft.k,x,z).bad);const under=(x,z,r)=>wayCells.some(([a,b])=>Math.hypot(a-x,b-z)<r);
for(const b of BUSHES){const hide=s.huts.some(h=>Math.hypot(h.x-b.x,h.z-b.z)<1.7)||under(b.x,b.z,1.7);if(hide!==!!b.hid){b.hid=hide;treeObj.position.set(b.x,H(b.x,b.z)-.06*b.q+b.dy,b.z);treeObj.rotation.set(0,b.ry,0);treeObj.scale.setScalar(hide?0:b.q);treeObj.updateMatrix();b.m.setMatrixAt(b.i,treeObj.matrix);b.m.instanceMatrix.needsUpdate=true}}
for(const t of TREES){if(!t.m)continue;const hide=s.huts.some(h=>h.ring===undefined&&Math.hypot(h.x-t.x,h.z-t.z)<2.1)||inWallWay(t.x,t.z)||under(t.x,t.z,2.1)||!!s.hub&&Math.hypot(s.hub[0]-t.x,s.hub[1]-t.z)<4;if(hide!==!!t.hid){t.hid=hide;treeSet(t,hide?0:1)}else if(!hide&&t.g===undefined)treeSet(t,1)}}
const forestWork=work;work=function(dt){forestWork(dt);treeRoom();treeTick(dt)};
// ---- The way to the trees: as long as people really walk it, around cliffs and through the gate ----
const woodWays=new Map();let woodKey='';
function woodWay(h){if(!rgReady||war)return null;navMap();if(woodKey!==navKey){woodKey=navKey;woodWays.clear()}const id=h.x.toFixed(2)+','+h.z.toFixed(2);if(woodWays.has(id))return woodWays.get(id);let best=null;const d0=[h.x,h.z+1.7];
for(const w of WOODS.map(([a,b,r],i)=>({a,b,r,i,d:Math.max(0,Math.hypot(a-h.x,b-h.z)-r)})).sort((p,q)=>p.d-q.d).slice(0,2)){if(best&&w.d>best.len)break;const q=TREES.filter(t=>t.a===w.i&&!t.hid).sort((p,q)=>Math.hypot(p.x-h.x,p.z-h.z)-Math.hypot(q.x-h.x,q.z-h.z));
for(const t of q.slice(0,3)){const n=navPath(d0[0],d0[1],t.x,t.z+.85),pts=[d0,...n.path];if(!n.reached)continue;let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(!best||len<best.len)best={i:w.i,t,pts,len};break}}
if(woodWays.size>400)woodWays.clear();woodWays.set(id,best);return best}
const woodOf=h=>{const w=woodWay(h);if(!w)return near(WOODS,h.x,h.z);const [a,b,r]=WOODS[w.i];return{a,b,r,d:woodFar(h)}};
var forestReady;function woodFar(h){const d=near(WOODS,h.x,h.z).d,w=forestReady&&woodWay(h);return w?Math.max(d,w.len-3):d}
// one worker, one hour: here, and right next to the trees
const woodGain=h=>{const f={k:'wood',x:h.x,z:h.z,n:1,l:1},d=woodFar(h),v=5*(1-Math.min(.6,.1*lvl('speed')));return{hour:Math.round(rate(f)*3600),part:Math.round(100*v/(v+d/2))}};
// ---- Dotted line from the hut to the trees ----
const WAYN=110,wayDots=new T.InstancedMesh(new T.CylinderGeometry(.2,.2,.08,8),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.95,depthTest:false}),WAYN),wayEdge=new T.InstancedMesh(new T.CylinderGeometry(.3,.3,.06,8),new T.MeshBasicMaterial({color:'#0d3d16',transparent:true,opacity:.55,depthTest:false}),WAYN);
for(const m of [wayEdge,wayDots]){m.frustumCulled=false;m.visible=false;m.renderOrder=m===wayDots?11:10;sc.add(m)}
const woodRing=new T.Mesh(new T.RingGeometry(.62,.82,24),new T.MeshBasicMaterial({color:'#35e05c',transparent:true,depthTest:false,side:T.DoubleSide}));woodRing.rotation.x=-1.571;woodRing.renderOrder=11;woodRing.visible=false;sc.add(woodRing);
const dotColor=p=>p>=65?'#2fe05a':p>=45?'#ffd23f':'#ff7a3a';
function dotLine(h){const w=h&&woodWay(h);wayDots.visible=wayEdge.visible=woodRing.visible=!!w;if(!w)return;const c=dotColor(woodGain(h).part),P=w.pts,o=treeObj,step=.75;wayDots.material.color.set(c);woodRing.material.color.set(c);o.quaternion.identity();let i=1,left=(performance.now()/900%1)*step,n=0;
for(let q=left;n<WAYN&&i<P.length;){const [ax,az]=P[i-1],[bx,bz]=P[i],L=Math.hypot(bx-ax,bz-az);if(q>L){q-=L;i++;continue}const x=ax+(bx-ax)*q/(L||1),z=az+(bz-az)*q/(L||1);o.position.set(x,Math.max(0,H(x,z))+.14,z);o.scale.setScalar(1);o.updateMatrix();wayDots.setMatrixAt(n,o.matrix);wayEdge.setMatrixAt(n++,o.matrix);q+=step}
wayDots.count=wayEdge.count=n;wayDots.instanceMatrix.needsUpdate=wayEdge.instanceMatrix.needsUpdate=true;woodRing.position.set(w.t.x,H(w.t.x,w.t.z)+.15,w.t.z);woodRing.scale.setScalar(1.25+.2*Math.sin(performance.now()/260))}
const dotDress=dressUp;dressUp=function(){dotDress();const h=war||!s.hub?null:bpv&&bpv.k==='wood'?bpv:wk==='sel'&&sel&&sel.k==='wood'&&!sel.build?sel:null;if(h||wayDots.visible)dotLine(h)};
// the words under it, and a first place close to the trees
const dotDraw=spotDraw;spotDraw=function(n){dotDraw(n);if(!bpv||bpv.k!=='wood')return;const p=placeBar.querySelector('span');if(!p||p.className==='no')return;const w=woodWay(bpv),g=woodGain(bpv);p.innerHTML='';const b=we(p,'span',(g.part>=65?'Short way to the trees':g.part>=45?'The trees are a bit far':'Long way to the trees')+(w?': '+Math.round(w.len)+' steps':'')+'.');b.style.fontWeight='800';we(p,'br');p.append('One worker makes '+g.hour+' wood an hour here'+(g.part<96?', '+Math.round(g.hour*100/g.part)+' right next to the trees.':'. This is the best you can get.'))};
// around the closest forests, the spot with a short way that is nearest to the castle
function woodPlace(){const L=[];for(const [a,b,r] of WOODS.slice().sort((p,q)=>Math.hypot(p[0]-s.hub[0],p[1]-s.hub[1])-p[2]-Math.hypot(q[0]-s.hub[0],q[1]-s.hub[1])+q[2]).slice(0,3))for(let i=0;i<28;i++){const q=i*.2244,x=a+Math.cos(q)*(r+1.9),z=b+Math.sin(q)*(r+1.9);if(!hillOf(x,z)&&!spotWhy('wood',x,z))L.push([x,z,Math.hypot(x-s.hub[0],z-s.hub[1])+.4*Math.hypot(x-cx,z-cz)])}
L.sort((p,q)=>p[2]-q[2]);let n=0;for(const p of L){if(n++>9)break;if(woodGain({x:p[0],z:p[1]}).part>=80)return p}return L[0]}
const dotStart=spotStart;spotStart=function(k,me){dotStart(k,me);if(k!=='wood'||me||!s.hub||!bpv)return;const p=woodPlace();if(!p)return;bpv.x=p[0];bpv.z=p[1];if(Math.hypot(bpv.x-cx,bpv.z-cz)>4){cx=bpv.x;cz=bpv.z;look()}spotDraw()};
forestReady=true;

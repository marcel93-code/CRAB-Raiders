// ---- Real 3D terrain for the city ----
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// hills [x,z,radius,height]; plateaus [x,z,radius,height] with cliff sides and one gentle ramp (angle)
const HILLS=[[-48,-46,13,3.2],[52,-54,12,3.4],[-46,-6,10,2],[-30,14,7,1.2],[14,-56,9,2.4]];
// flat tops [x,z,radius,height,ramp directions]: stone cliffs all around, open only at the ramps
const PLATEAUS=[[3,-3,10.5,3.4,[1.57,-2.75]],[-14,-34,10.5,3.6,[1.45,-2.4]],[44,-15,10.5,3.6,[-2.75,-1.75]]],RAMP=6.5;
const onRamp=(x,z)=>PLATEAUS.some(([a,b,r,v,rs])=>rs.some(q=>{const u=(x-a)*Math.cos(q)+(z-b)*Math.sin(q),w=Math.abs((x-a)*Math.sin(q)-(z-b)*Math.cos(q));return u>r-1&&u<r+RAMP+.6&&w<2.7}));
const noise2=(x,z)=>Math.sin(x*.37+Math.sin(z*.21)*2)*Math.cos(z*.31+Math.sin(x*.17)*2);
function natural(x,z){const shore=smooth((coast(x)-6-z)/8);let h=0;
if(shore){for(const [a,b,r,v] of HILLS){const d=Math.hypot(x-a,z-b)/r;if(d<1)h=Math.max(h,v*smooth(1-d))}
h+=Math.max(0,noise2(x*1.3,z*1.3))*.4+Math.max(0,noise2(x*.5+9,z*.5))*.45;
for(const [a,b,r] of GOLDS.concat(ROCKS)){const d=Math.hypot(x-a,z-b)-r;if(d<3)h*=.45+.55*smooth(d/3)}h*=shore}
for(const [a,b,r,v,ramps] of PLATEAUS){const dx=x-a,dz=z-b,d=Math.hypot(dx,dz);if(d>r+RAMP+2)continue;let t=smooth((r+1.3+noise2(x,z)*.35-d)/1.4);
for(const q of ramps){const cs=Math.cos(q),sn=Math.sin(q),u=dx*cs+dz*sn,w=Math.abs(dx*sn-dz*cs);if(u>0&&w<3.6)t=Math.max(t,Math.max(0,Math.min(1,(r-.5+RAMP-u)/RAMP))*smooth((3.6-w)/.9))}
h=h*(1-t)+v*t}return h}
// buildings stand on level platforms cut into (or filled out of) the ground
let pads=[],padKey='';
const padR=h=>h===null?4.6:h.k==='tower'||h.k==='sandtower'?1.6:2.5;
function padList(){if(!s.hub)return[];const mk=(x,z,r)=>({x,z,r,y:Math.round(natural(x,z)*4)/4});return[mk(s.hub[0],s.hub[1],padR(null)),...s.huts.filter(h=>!isW(h)&&h.k!=='fish'&&h.k!=='breeder').map(h=>mk(h.x,h.z,padR(h)))]}
function H(x,z){const n=natural(x,z);let best=0,y=0,sum=0,acc=0;for(const p of pads){const d=Math.hypot(x-p.x,z-p.z);if(d>=p.r+2.2)continue;const w=smooth((p.r+2.2-d)/2.2)*smooth((1.7-Math.abs(n-p.y))/.7);if(!w)continue;best=Math.max(best,w);acc+=p.y*w*w*w;sum+=w*w*w}return sum?n+(acc/sum-n)*best:n}
// how much the natural ground differs under a footprint
function slopeAt(x,z,r){let lo=99,hi=-99;for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]]){const v=natural(x+a,z+b);lo=Math.min(lo,v);hi=Math.max(hi,v)}return hi-lo}
const tooSteep=(x,z,k)=>slopeAt(x,z,k==='hub'?3:k&&(k.endsWith('wall')||k.endsWith('tower'))?1:1.8)>(k&&k.endsWith('wall')?1.9:1.5);
const steepWhy='⛰️ Too steep to build here. Pick flatter ground, the top of a plateau or the foot of the hill.';
// ground mesh: one colour per triangle for the faceted low-poly look
const TX0=-62,TZ0=-62,TNX=124,TNZ=92,terraGeo=new T.BufferGeometry(),tPos=new Float32Array(TNX*TNZ*18),tCol=new Float32Array(TNX*TNZ*18);
terraGeo.setAttribute('position',new T.BufferAttribute(tPos,3));terraGeo.setAttribute('color',new T.BufferAttribute(tCol,3));
const terra=new T.Mesh(terraGeo,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:0}));terra.receiveShadow=true;terra.frustumCulled=false;sc.add(terra);land.visible=false;
const TC={sand:'#e9cf8a',wet:'#d9bd78',grass:'#a7c65c',grass2:'#8fb34a',high:'#7ca244',rock:'#9b9284',cliff:'#857b6e',pad:'#d8c090'};
const tRGB=Object.fromEntries(Object.entries(TC).map(([k,v])=>[k,new T.Color(v)]));
function buildTerrain(){const hs=new Float32Array((TNX+1)*(TNZ+1));for(let j=0;j<=TNZ;j++)for(let i=0;i<=TNX;i++){const x=TX0+i,z=TZ0+j;hs[j*(TNX+1)+i]=z>coast(x)+.4?-.8:H(x,z)}
let o=0;const tri=(a,b,c)=>{const mx=(a[0]+b[0]+c[0])/3,mz=(a[2]+b[2]+c[2])/3,my=(a[1]+b[1]+c[1])/3,rise=Math.max(a[1],b[1],c[1])-Math.min(a[1],b[1],c[1]);
const k=onRamp(mx,mz)&&rise<1.1?'pad':rise>1?'cliff':rise>.62?'rock':mz>coast(mx)-2.5?'wet':mz>coast(mx)-9?'sand':pads.some(p=>Math.hypot(p.x-mx,p.z-mz)<p.r)?'pad':my>2.6?'high':my>.35?(noise2(mx*.7,mz*.7)>0?'grass':'grass2'):noise2(mx*.45,mz*.45)>.25?'grass':'sand',col=tRGB[k],j=1+(((Math.sin(mx*12.9+mz*78.2)*43758)%1+1)%1-.5)*.09;
for(const v of [a,b,c]){tPos[o]=v[0];tPos[o+1]=v[1];tPos[o+2]=v[2];tCol[o]=col.r*j;tCol[o+1]=col.g*j;tCol[o+2]=col.b*j;o+=3}};
for(let j=0;j<TNZ;j++)for(let i=0;i<TNX;i++){const x=TX0+i,z=TZ0+j,q=(u,v)=>[x+u,hs[(j+v)*(TNX+1)+i+u],z+v],a=q(0,0),b=q(1,0),c=q(1,1),d=q(0,1);if((i+j)%2){tri(a,d,b);tri(b,d,c)}else{tri(a,d,c);tri(a,c,b)}}
terraGeo.attributes.position.needsUpdate=terraGeo.attributes.color.needsUpdate=true;terraGeo.computeVertexNormals()}
// scenery that already lay on the flat beach is lifted onto the new ground
const lifted=sc.children.filter(o=>(o.isMesh&&o.geometry===geo.ball)||(o.type==='Group'&&WOODS.some(([a,b,r])=>Math.hypot(o.position.x-a,o.position.z-b)<r+.5)));for(const o of lifted)o.position.y+=natural(o.position.x,o.position.z);
// boulders at the foot of cliffs and trees on the high ground
{const deco=new T.Group();sc.add(deco);let seed2=11;const r2=()=>(seed2=seed2*16807%2147483647)/2147483647;const clearOf=(x,z)=>![...WOODS,...ROCKS,...GOLDS].some(([a,b,r])=>Math.hypot(a-x,b-z)<r+1.5)&&z<coast(x)-9;
const inst=(name,list)=>{if(!list.length)return;const m=new T.InstancedMesh(mdGeo(name),mdMat,list.length),d=new T.Object3D();list.forEach((p,i)=>{d.position.set(p[0],natural(p[0],p[1])-.05,p[1]);d.scale.setScalar(p[2]);d.rotation.y=p[3];d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=true;m.userData.spots=list;m.frustumCulled=false;deco.add(m)};
const rocks=[],rocks2=[],t1=[],t2=[];for(let n=0;n<2600;n++){const x=r2()*120-60,z=r2()*85-60;if(!clearOf(x,z))continue;const sl=slopeAt(x,z,1),h=natural(x,z),spot=[x,z,0,r2()*6.28];
if(PLATEAUS.some(([a,b,r,v,rs])=>rs.some(q=>{const u=(x-a)*Math.cos(q)+(z-b)*Math.sin(q),w=Math.abs((x-a)*Math.sin(q)-(z-b)*Math.cos(q));return u>r-2.5&&u<r+RAMP+2&&w<3.6})))continue;if(sl>1&&rocks.length<130){spot[2]=2+r2()*4;(r2()<.5?rocks:rocks2).push(spot)}else if(h>.9&&sl<.7&&noise2(x*.3+4,z*.3)>.35&&t1.length+t2.length<150){spot[2]=1.2+r2()*1.1;(r2()<.5?t1:t2).push(spot)}}
for(const p of rocks.concat(rocks2))p[2]*=.42;for(const p of t1.concat(t2))p[2]*=.56;const third=(l,i)=>l.filter((_,j)=>j%3===i);inst('st0',third(rocks,0));inst('st1',third(rocks,1));inst('st2',third(rocks,2));inst('st3',third(rocks2,0));inst('st4',third(rocks2,1).concat(third(rocks2,2)));inst('palmA',third(t1,0).concat(third(t2,0)));inst('palmB',third(t1,1));inst('palmC',third(t2,1));inst('bareC',third(t1,2));inst('bareA',third(t2,2));
// scenery steps aside where something is built
let decoKey='';var clearDeco=()=>{if(decoKey===padKey)return;decoKey=padKey;const d=new T.Object3D(),taken=pads.concat(s.huts.filter(isW).map(h=>({x:h.x,z:h.z,r:1.2})));for(const m of deco.children){m.userData.spots.forEach((p,i)=>{const hide=taken.some(q=>Math.hypot(q.x-p[0],q.z-p[1])<q.r+1.4);d.position.set(p[0],natural(p[0],p[1])-.05,p[1]);d.scale.setScalar(hide?0:p[2]);d.rotation.y=p[3];d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true}}}
// automatic dirt paths from the town hall, draped over the ground
const pathMat=new T.MeshPhongMaterial({color:'#c2a06c',flatShading:true,shininess:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
paveRoads=function(){const key=(s.hub||'')+'|'+padKey+'|'+s.huts.length;if(key===roadKey)return;roadKey=key;roads.children.slice().forEach(c=>{c.geometry.dispose?.();roads.remove(c)});if(!s.hub)return;const v=[];
for(const h of s.huts){if(isW(h)||h.k.endsWith('tower'))continue;const dx=h.x-s.hub[0],dz=h.z-s.hub[1],d=Math.hypot(dx,dz),px=-dz/d*.38,pz=dx/d*.38;let prev=null;for(let q=2.6;q<d-1.4;q+=.6){const x=s.hub[0]+dx*q/d,z=s.hub[1]+dz*q/d,a=[x+px,H(x+px,z+pz)+.05,z+pz],b=[x-px,H(x-px,z-pz)+.05,z-pz];if(prev)v.push(...prev[0],...a,...prev[1],...prev[1],...a,...b);prev=[a,b]}}
if(!v.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const m=new T.Mesh(g,pathMat);m.material.side=T.DoubleSide;m.receiveShadow=true;roads.add(m)};
function refreshTerrain(){const key=(s.hub||'')+'|'+s.huts.filter(h=>!isW(h)).map(h=>h.k+h.x+','+h.z).join(';');if(key===padKey)return;padKey=key;pads=padList();buildTerrain();clearDeco();paveRoads()}
// stand everything on the ground
function ground3d(){refreshTerrain();meshes.forEach((m,i)=>{const h=i?s.huts[i-1]:null;if(i&&!h)return;const x=h?h.x:s.hub[0],z=h?h.z:s.hub[1];m.position.y=h&&(h.k==='fish'||h.k==='breeder')?0:H(x,z)});
if(s.hub){piles.position.y=H(piles.position.x,piles.position.z)}ghost.position.y=pend?H(pend.x,pend.z):0;for(const [h,g] of farms)g.position.y=0}
const terraDress=dressUp;dressUp=function(){terraDress();ground3d()};
const terraWalk=walk;walk=function(m,to,dt,speed){const r=terraWalk(m,to,dt,speed);if(m.parent===sc)m.position.y+=H(m.position.x,m.position.z);return r};
// taps and drags hit the hills, not an invisible flat floor
const flatHit=ray.ray.intersectPlane.bind(ray.ray);ray.ray.intersectPlane=function(plane,out){if(war||plane!==flat)return flatHit(plane,out);const o=this.origin,d=this.direction;let prev=0;for(let t=0;t<400;t+=.5){const y=o.y+d.y*t;if(y<=Math.max(0,H(o.x+d.x*t,o.z+d.z*t))){let a=prev,b=t;for(let i=0;i<10;i++){const m=(a+b)/2;if(o.y+d.y*m<=Math.max(0,H(o.x+d.x*m,o.z+d.z*m)))b=m;else a=m}return out.set(o.x+d.x*b,o.y+d.y*b,o.z+d.z*b)}prev=t}return null};
const camY=(x,z)=>{let y=0;for(const [a,b] of [[0,0],[4,0],[-4,0],[0,4],[0,-4],[3,3],[-3,3],[3,-3],[-3,-3]])y+=natural(x+a,z+b)/9;return y};
const flatLook=look;look=function(){flatLook();if(war)return;const y=camY(cx,cz);cam.position.y+=y;cam.lookAt(cx,y,cz)};
// no building on steep ground
const steepTap=tap;tap=function(x,z){if(s.hub&&tool&&tool!=='road'&&!COASTAL(tool)&&tooSteep(x,z,tool))return say(steepWhy);if(!s.hub&&z<=coast(x)&&false)return;steepTap(x,z)};
const steepMove=moveBuilding;moveBuilding=function(h,x,z){if(!COASTAL(h.k)&&tooSteep(x,z,h.k))return say(steepWhy);steepMove(h,x,z)};
const steepWall=wallAt;wallAt=function(x,z,a){if(!tooSteep(x,z,'wall'))steepWall(x,z,a)};
refreshTerrain();
// softer light so the slopes read clearly, and a slightly lower camera
hemi.intensity=.55;sun.intensity=.62;sun.position.set(-26,30,14);
const lowLook=look;look=function(){lowLook();if(war)return;const y=camY(cx,cz);cam.position.set(cx+Math.sin(yaw)*zoom*.68,y+zoom*.93,cz+Math.cos(yaw)*zoom*.68);cam.lookAt(cx,y,cz)};
const ringDress=dressUp;dressUp=function(){ringDress();hemi.intensity=Math.min(hemi.intensity,.6);ring.position.y=H(ring.position.x,ring.position.z)+.14};

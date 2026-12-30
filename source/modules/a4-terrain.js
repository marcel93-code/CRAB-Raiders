// ---- Real 3D terrain for the city ----
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// hills [x,z,radius,height]; plateaus [x,z,radius,height] with cliff sides and one gentle ramp (angle)
const HILLS=[[-48,-46,13,3.2],[52,-54,12,3.4],[-46,-6,10,2],[-30,14,7,1.2],[14,-56,9,2.4]];
// flat tops [x,z,radius,height,ramp directions,[half length,half width]]: stone cliffs all around, open only at the one slope.
// Harbour Hill is round and low, Forest Hill is long, Gold Hill has a second level (UPPER) for the castle.
const RAMP=6.5,PLATEAUS=[[3,-7,14.5,3.1,[1.5708]],[-17,-40,15.2,3.8,[1.5708],[18.5,12.5]],[42.5,-17,15,3.3,[-2.9]]],UPPER=[45,-16.4,8,5.5,-2.9,4.4];
// distance to the middle, counted so that the edge is always at the radius; and how far the edge is in one direction
const edgeAt=(P,q)=>P[5]?P[5][0]*P[5][1]/Math.hypot(P[5][1]*Math.cos(q),P[5][0]*Math.sin(q)):P[2],hillD=(P,x,z)=>{const dx=x-P[0],dz=z-P[1],d=Math.hypot(dx,dz);return P[5]&&d>.01?P[2]+d-edgeAt(P,Math.atan2(dz,dx)):d};
// every slope: [middle x, middle z, edge, direction, length]
const SLOPES=PLATEAUS.flatMap(P=>P[4].map(q=>[P[0],P[1],edgeAt(P,q),q,RAMP])).concat([[UPPER[0],UPPER[1],UPPER[2],UPPER[4],UPPER[5]]]);
const onSlope=(x,z,near,far,half)=>SLOPES.some(([a,b,r,q,len])=>{const u=(x-a)*Math.cos(q)+(z-b)*Math.sin(q),w=Math.abs((x-a)*Math.sin(q)-(z-b)*Math.cos(q));return u>r-near&&u<r+len+far&&w<half}),onRamp=(x,z)=>onSlope(x,z,1,.6,2.7);
const noise2=(x,z)=>Math.sin(x*.37+Math.sin(z*.21)*2)*Math.cos(z*.31+Math.sin(x*.17)*2);
function natural(x,z){const shore=smooth((coast(x)-6-z)/8);let h=0;
if(shore){for(const [a,b,r,v] of HILLS){const d=Math.hypot(x-a,z-b)/r;if(d<1)h=Math.max(h,v*smooth(1-d))}
h+=Math.max(0,noise2(x*1.3,z*1.3))*.4+Math.max(0,noise2(x*.5+9,z*.5))*.45;
for(const [a,b,r] of GOLDS.concat(ROCKS)){const d=Math.hypot(x-a,z-b)-r;if(d<3)h*=.45+.55*smooth(d/3)}h*=shore}
for(const P of PLATEAUS){const [a,b,r,v,ramps]=P,dx=x-a,dz=z-b,d=hillD(P,x,z);if(d>r+RAMP+2)continue;let t=smooth((r+1.3+noise2(x,z)*.35-d)/1.4);
for(const q of ramps){const cs=Math.cos(q),sn=Math.sin(q),u=dx*cs+dz*sn,w=Math.abs(dx*sn-dz*cs);const re=edgeAt(P,q);if(u>0&&w<3.6)t=Math.max(t,Math.max(0,Math.min(1,(re-.5+RAMP-u)/RAMP))*smooth((3.6-w)/.9))}
h=h*(1-t)+v*t}
{const [a,b,r,v,q,len]=UPPER,dx=x-a,dz=z-b,d=Math.hypot(dx,dz);if(d<r+len+2){let t=smooth((r+1+noise2(x,z)*.25-d)/1.3);const u=dx*Math.cos(q)+dz*Math.sin(q),w=Math.abs(dx*Math.sin(q)-dz*Math.cos(q));if(u>0&&w<3)t=Math.max(t,Math.max(0,Math.min(1,(r-.5+len-u)/len))*smooth((3-w)/.8));h=h*(1-t)+v*t}}return h}
// buildings stand on level platforms cut into (or filled out of) the ground
let pads=[],padKey='';
const padR=h=>h===null?4.6:h.k==='tower'||h.k==='sandtower'?1.6:h.k==='stone'||h.k==='gold'?4.7:2.5;
function padList(){if(!s.hub)return[];const mk=(x,z,r)=>({x,z,r,y:Math.round(natural(x,z)*4)/4});return[mk(s.hub[0],s.hub[1],padR(null)),...s.huts.filter(h=>!isW(h)&&h.k!=='fish'&&h.k!=='breeder').map(h=>mk(h.x,h.z,padR(h)))]}
function H(x,z){const n=natural(x,z);let best=0,y=0,sum=0,acc=0;for(const p of pads){const d=Math.hypot(x-p.x,z-p.z);if(d>=p.r+2.2)continue;const w=smooth((p.r+2.2-d)/2.2)*smooth((1.7-Math.abs(n-p.y))/.7);if(!w)continue;best=Math.max(best,w);acc+=p.y*w*w*w;sum+=w*w*w}return sum?n+(acc/sum-n)*best:n}
// how much the natural ground differs under a footprint
function slopeAt(x,z,r){let lo=99,hi=-99;for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]]){const v=natural(x+a,z+b);lo=Math.min(lo,v);hi=Math.max(hi,v)}return hi-lo}
const tooSteep=(x,z,k)=>slopeAt(x,z,k==='hub'?3:k&&(k.endsWith('wall')||k.endsWith('tower'))?1:1.8)>(k&&k.endsWith('wall')?1.9:1.5);
const steepWhy='⛰️ Too steep. The house would leave without you. Find flat ground.';
// ground mesh: one colour per triangle for the faceted low-poly look
const TX0=-62,TZ0=-62,TNX=124,TNZ=92,terraGeo=new T.BufferGeometry(),tPos=new Float32Array(TNX*TNZ*18),tCol=new Float32Array(TNX*TNZ*18);
terraGeo.setAttribute('position',new T.BufferAttribute(tPos,3));terraGeo.setAttribute('color',new T.BufferAttribute(tCol,3));
const terra=new T.Mesh(terraGeo,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:0}));terra.receiveShadow=true;terra.frustumCulled=false;sc.add(terra);land.visible=false;
const TC={sand:'#e9cf8a',wet:'#d9bd78',grass:'#a7c65c',grass2:'#8fb34a',high:'#7ca244',rock:'#9b9284',cliff:'#857b6e',pad:'#d8c090'};
const tRGB=Object.fromEntries(Object.entries(TC).map(([k,v])=>[k,new T.Color(v)]));
// the wall line, the slope and the place in front of the gate stay clear of trees and rocks
const inWallWay=(x,z)=>PLATEAUS.some(P=>{const d=hillD(P,x,z);return d>P[2]-3&&d<P[2]+2})||onSlope(x,z,3.5,8,4.2);
// each hill has its own ground: pale sand, deep green, red rock
// the forests have dark ground with a ragged edge, so that you see where they begin
const WOOD_C=['#4f8136','#44742f','#5b8f3c'].map(c=>new T.Color(c)),woodC=(x,z)=>WOODS.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.7+noise2(x*1.7,z*1.7)*.8)?WOOD_C[noise2(x*.9+3,z*.9)>.3?1:noise2(x*1.3,z*1.3+5)>.35?2:0]:null;
const HILL_C=[{high:'#d3b876',grass:'#cdb573',grass2:'#a9bb62',cliff:'#a98d61',rock:'#b79a6b',pad:'#dfc48a'},{high:'#5f9a45',grass:'#6fa64e',grass2:'#568a3c',cliff:'#6c7365',rock:'#7a836d',pad:'#c9a972'},{high:'#cb8650',grass:'#c47c47',grass2:'#d6965d',cliff:'#a1512e',rock:'#b5613a',pad:'#dca874'}].map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,new T.Color(v)])));
const hillC=(x,z)=>HILL_C[PLATEAUS.findIndex(P=>hillD(P,x,z)<P[2]+3)];
function buildTerrain(){const hs=new Float32Array((TNX+1)*(TNZ+1));for(let j=0;j<=TNZ;j++)for(let i=0;i<=TNX;i++){const x=TX0+i,z=TZ0+j;hs[j*(TNX+1)+i]=z>coast(x)+.4?-.8:H(x,z)}
let o=0;const tri=(a,b,c)=>{const mx=(a[0]+b[0]+c[0])/3,mz=(a[2]+b[2]+c[2])/3,my=(a[1]+b[1]+c[1])/3,rise=Math.max(a[1],b[1],c[1])-Math.min(a[1],b[1],c[1]);
const k=onRamp(mx,mz)&&rise<1.1?'pad':rise>1?'cliff':rise>.62?'rock':mz>coast(mx)-2.5?'wet':mz>coast(mx)-9?'sand':pads.some(p=>Math.hypot(p.x-mx,p.z-mz)<p.r)?'pad':my>2.6?'high':my>.35?(noise2(mx*.7,mz*.7)>0?'grass':'grass2'):noise2(mx*.45,mz*.45)>.25?'grass':'sand',tuft=k==='high'&&noise2(mx*.6,mz*.6)>.42?'grass2':k,HC=hillC(mx,mz),col=(HC&&HC[tuft])||(k!=='pad'&&k!=='cliff'&&woodC(mx,mz))||tRGB[k],j=1+(((Math.sin(mx*12.9+mz*78.2)*43758)%1+1)%1-.5)*.09;
for(const v of [a,b,c]){tPos[o]=v[0];tPos[o+1]=v[1];tPos[o+2]=v[2];tCol[o]=col.r*j;tCol[o+1]=col.g*j;tCol[o+2]=col.b*j;o+=3}};
for(let j=0;j<TNZ;j++)for(let i=0;i<TNX;i++){const x=TX0+i,z=TZ0+j,q=(u,v)=>[x+u,hs[(j+v)*(TNX+1)+i+u],z+v],a=q(0,0),b=q(1,0),c=q(1,1),d=q(0,1);if((i+j)%2){tri(a,d,b);tri(b,d,c)}else{tri(a,d,c);tri(a,c,b)}}
terraGeo.attributes.position.needsUpdate=terraGeo.attributes.color.needsUpdate=true;terraGeo.computeVertexNormals()}
// scenery that already lay on the flat beach is lifted onto the new ground
const lifted=sc.children.filter(o=>(o.isMesh&&o.geometry===geo.ball)||(o.type==='Group'&&WOODS.some(([a,b,r])=>Math.hypot(o.position.x-a,o.position.z-b)<r+.5)));for(const o of lifted){o.position.y+=natural(o.position.x,o.position.z);if(o.isMesh&&PLATEAUS.some(P=>hillD(P,o.position.x,o.position.z)<P[2]+3.4+o.scale.x*.42))o.visible=false}
// ---- Small things for the hills, each one shape made of simple parts: [form, colour, x, y, z, w, h, d, turn x, turn y, turn z] ----
const propMat=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:0}),mergeForms={box:geo.box,cyl:geo.cyl,cone:geo.cone,ball:geo.ball,ico:new T.IcosahedronGeometry(.5,0),ico1:new T.IcosahedronGeometry(.5,1)};
function mergeParts(list,to){const P=[],N=[],C=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),c=new T.Color(),nm=new T.Matrix3();
for(const [f,col,x,y,z,w,h,d,rx,ry,rz] of list){const src=mergeForms[f],g=mergeForms['_'+f]=mergeForms['_'+f]||(src.index?src.toNonIndexed():src),p=g.attributes.position,n=g.attributes.normal;m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx||0,ry||0,rz||0)),new T.Vector3(w,h===undefined?w:h,d===undefined?w:d));if(to)m.premultiply(to);nm.getNormalMatrix(m);c.set(col);
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const HILL_GEO=Object.fromEntries(Object.entries({
// round trees for the forests, and what is left when one was cut
oak:()=>[['cyl','#6e4a2a',0,.6,0,.3,1.3],['ico1','#3f8a3c',0,1.75,0,1.7,1.45,1.6,.2],['ico','#4f9c45',.55,1.5,.3,1.05,.95,1],['ico','#357a36',-.55,1.45,-.2,1.1,.95,1.05,.5],['ico','#5aa94c',.05,2.3,.05,1.05,.8,1,.9]],
oak2:()=>[['cyl','#5f4126',0,.75,0,.26,1.6],['ico1','#2f7a3a',0,2,0,1.45,1.6,1.4,.4],['ico','#3c8a40',.35,1.55,-.35,.95,.85,.9,.3],['ico','#2a6e35',-.35,1.6,.35,.95,.9,.95,1],['ico','#479646',0,2.65,0,.85,.85,.85,.6]],
stump:()=>[['cyl','#6e4a2a',0,.13,0,.36,.34],['cyl','#e0bd85',0,.31,0,.3,.03],['cyl','#c69a5e',0,.325,0,.15,.02],['box','#6e4a2a',.18,.05,.06,.24,.1,.1,0,.4],['box','#6e4a2a',-.16,.05,-.1,.24,.1,.1,0,.6]],
pine:()=>[['cyl','#6b4a2c',0,.35,0,.26,.8],['cone','#2f6b38',0,1.15,0,1.5,1.3],['cone','#37793f',0,1.85,0,1.18,1.15],['cone','#418a48',0,2.5,0,.82,1]],
pine2:()=>[['cyl','#5e4227',0,.4,0,.22,.9],['cone','#3d7d3a',0,1.5,0,1.05,1.7],['cone','#4c9147',0,2.35,0,.74,1.3]],
mushroom:()=>[['cyl','#f4ead2',0,.12,0,.12,.26],['ball','#d6402f',0,.27,0,.38,.24],['ball','#fff',.1,.36,.05,.07],['ball','#fff',-.08,.36,.08,.06]],
fern:()=>[0,1,2,3,4].map(i=>['cone',i%2?'#4d8f3d':'#3f7e36',Math.cos(i*1.257)*.2,.2,Math.sin(i*1.257)*.2,.16,.62,.1,Math.sin(i*1.257)*.8,0,-Math.cos(i*1.257)*.8]),
log:()=>[['cyl','#74502f',0,.22,0,.4,1.9,.4,0,0,1.5708],['cyl','#c79a63',.96,.22,0,.32,.04,.32,0,0,1.5708],['cyl','#c79a63',-.96,.22,0,.32,.04,.32,0,0,1.5708],['ball','#5f9a45',.2,.42,.05,.7,.14,.4]],
shell:()=>[['ball','#f6d9c4',0,.08,0,.42,.16,.34],['box','#e0a98c',-.08,.15,0,.03,.03,.28],['box','#e0a98c',.04,.16,0,.03,.03,.3],['box','#e0a98c',.14,.13,0,.03,.03,.22]],
star:()=>[0,1,2,3,4].map(i=>['box','#ee7f45',Math.cos(i*1.257)*.15,.05,Math.sin(i*1.257)*.15,.32,.07,.12,0,-i*1.257,0]),
beachgrass:()=>[0,1,2,3,4,5].map(i=>['cone',i%2?'#9fb65a':'#8aa64c',Math.cos(i*1.05)*.14,.3,Math.sin(i*1.05)*.14,.09,.75,.09,Math.sin(i*1.05)*.4,0,-Math.cos(i*1.05)*.4]),
rowboat:()=>[['box','#8a5a35',0,.12,0,.8,.12,2.1],['box','#a8703f',.46,.34,0,.1,.42,2.1,0,0,-.25],['box','#a8703f',-.46,.34,0,.1,.42,2.1,0,0,.25],['box','#a8703f',0,.34,1.12,.9,.42,.1,.3],['box','#a8703f',0,.34,-1.08,.9,.42,.1],['box','#c98f57',0,.42,.3,.86,.06,.26],['box','#c98f57',0,.42,-.5,.86,.06,.26],['cyl','#d9b98a',.75,.1,.1,.07,1.9,.07,1.5708,0,.12]],
cactus:()=>[['cyl','#4f8f4a',0,.75,0,.34,1.5],['ball','#4f8f4a',0,1.5,0,.34,.3],['cyl','#4f8f4a',.33,.8,0,.2,.4,.2,0,0,1.5708],['cyl','#4f8f4a',.5,1.02,0,.2,.5],['cyl','#4f8f4a',-.3,.55,0,.18,.36,.18,0,0,1.5708],['cyl','#4f8f4a',-.45,.76,0,.18,.45],['ball','#f07fa8',0,1.68,0,.16]],
drybush:()=>[0,1,2,3,4,5,6].map(i=>['cyl',i%2?'#a87c4a':'#8d6538',Math.cos(i*.9)*.16,.24,Math.sin(i*.9)*.16,.05,.6,.05,Math.sin(i*.9)*.75,0,-Math.cos(i*.9)*.75]),
redrock:()=>[['ball','#b05a35',0,.3,0,1.1,.9,.9,.3,.4,0],['ball','#c46b41',.4,.2,.2,.7,.6,.6,0,1,.3],['ball','#9a4a2b',-.35,.18,-.2,.6,.5,.7]],
nugget:()=>[['ball','#b05a35',0,.12,0,.6,.34,.5],['ball','#ffd23f',.1,.24,.08,.2,.16,.18],['ball','#ffe36e',-.12,.2,-.05,.14],['ball','#ffd23f',.18,.14,-.14,.13]],
}).map(([k,f])=>{let g=null;return[k,()=>g=g||mergeParts(f())]}));
// boulders at the foot of cliffs and trees on the high ground
{const deco=new T.Group();sc.add(deco);let seed2=11;const r2=()=>(seed2=seed2*16807%2147483647)/2147483647;const clearOf=(x,z)=>![...WOODS,...ROCKS,...GOLDS].some(([a,b,r])=>Math.hypot(a-x,b-z)<r+1.5)&&z<coast(x)-9;
const inst=(name,list)=>{if(!list.length)return;const own=HILL_GEO[name],m=new T.InstancedMesh(own?own():mdGeo(name),own?propMat:mdMat,list.length),d=new T.Object3D();list.forEach((p,i)=>{d.position.set(p[0],natural(p[0],p[1])-.05,p[1]);d.scale.setScalar(p[2]);d.rotation.y=p[3];d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=true;m.userData.spots=list;m.frustumCulled=false;deco.add(m)};
const own3={};// what grows and lies on the three hills; the edge stays free for the wall
const hillDeco=(i,x,z,sl,h,r)=>{const P=PLATEAUS[i],d=hillD(P,x,z),add3=(k,q,max)=>{const l=own3[k]=own3[k]||[];if(l.length<max&&!l.some(o=>Math.hypot(o[0]-x,o[1]-z)<1.5))l.push([x,z,q,r()*6.28])},q=r();
if(d>P[2]+.5){if(sl>.5)add3(['st1','st3','redrock'][i],(i===2?.9:1.1)+q*1.1,26);return}if(d>P[2]-2.6||sl>.6)return;
if(i===0){if(q<.12)add3('palmA',.75+r()*.4,7);else if(q<.2)add3('palmC',.75+r()*.4,5);else if(q<.5)add3('shell',.8+r()*.7,16);else if(q<.7)add3('star',.8+r()*.6,12);else if(q<.74)add3('rowboat',1,2);else add3('beachgrass',.8+r()*.5,22)}
else if(i===1){if(q<.34)add3('pine',.8+r()*.55,26);else if(q<.44)add3('pine2',.8+r()*.5,14);else if(q<.6)add3('mushroom',.8+r()*.8,16);else if(q<.75)add3('fern',.8+r()*.6,24);else if(q<.8)add3('log',1,4)}
else{if(q<.12)add3('cactus',.8+r()*.5,12);else if(q<.3)add3('drybush',.8+r()*.6,18);else if(q<.42)add3('redrock',.5+r()*.6,14);else if(q<.55)add3('nugget',.8+r()*.7,12);else if(q<.58)add3('bareA',.5+r()*.2,3)}};
const rocks=[],rocks2=[],t1=[],t2=[];for(let n=0;n<2600;n++){const x=r2()*120-60,z=r2()*85-60;if(!clearOf(x,z))continue;const sl=slopeAt(x,z,1),h=natural(x,z),spot=[x,z,0,r2()*6.28];
if(onSlope(x,z,2.5,2,3.9))continue;const hi=PLATEAUS.findIndex(P=>hillD(P,x,z)<P[2]+2.6);if(hi>=0){hillDeco(hi,x,z,sl,h,r2);continue}if(sl>1&&rocks.length<130){spot[2]=2+r2()*4;(r2()<.5?rocks:rocks2).push(spot)}else if(h>.9&&sl<.7&&noise2(x*.3+4,z*.3)>.35&&t1.length+t2.length<150){spot[2]=1.2+r2()*1.1;(r2()<.5?t1:t2).push(spot)}}
for(const p of rocks.concat(rocks2))p[2]*=.42;for(const p of t1.concat(t2))p[2]*=.56;const third=(l,i)=>l.filter((_,j)=>j%3===i);inst('st0',third(rocks,0));inst('st1',third(rocks,1));inst('st2',third(rocks,2));inst('st3',third(rocks2,0));inst('st4',third(rocks2,1).concat(third(rocks2,2)));inst('palmA',third(t1,0).concat(third(t2,0)));inst('palmB',third(t1,1));inst('palmC',third(t2,1));inst('bareC',third(t1,2));inst('bareA',third(t2,2));for(const k in own3)inst(k,own3[k]);
// scenery steps aside where something is built
let decoKey='';var clearDeco=()=>{if(decoKey===padKey)return;decoKey=padKey;const d=new T.Object3D(),taken=pads.concat(s.huts.filter(isW).map(h=>({x:h.x,z:h.z,r:1.2})));for(const m of deco.children){m.userData.spots.forEach((p,i)=>{const hide=inWallWay(p[0],p[1])||taken.some(q=>Math.hypot(q.x-p[0],q.z-p[1])<q.r+1.4);d.position.set(p[0],natural(p[0],p[1])-.05,p[1]);d.scale.setScalar(hide?0:p[2]);d.rotation.y=p[3];d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true}}}
// automatic dirt paths from the town hall, draped over the ground
const pathMat=new T.MeshPhongMaterial({color:'#c2a06c',flatShading:true,shininess:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
paveRoads=function(){const key=(s.hub||'')+'|'+padKey+'|'+s.huts.length;if(key===roadKey)return;roadKey=key;roads.children.slice().forEach(c=>{c.geometry.dispose?.();roads.remove(c)});if(!s.hub)return;const v=[];
for(const h of s.huts){if(isW(h)||h.k.endsWith('tower'))continue;const dx=h.x-s.hub[0],dz=h.z-s.hub[1],d=Math.hypot(dx,dz),px=-dz/d*.38,pz=dx/d*.38;let prev=null;for(let q=2.6;q<d-(h.k==='stone'||h.k==='gold'?5.4:1.4);q+=.6){const x=s.hub[0]+dx*q/d,z=s.hub[1]+dz*q/d,a=[x+px,H(x+px,z+pz)+.05,z+pz],b=[x-px,H(x-px,z-pz)+.05,z-pz];if(prev)v.push(...prev[0],...a,...prev[1],...prev[1],...a,...b);prev=[a,b]}}
if(!v.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const m=new T.Mesh(g,pathMat);m.material.side=T.DoubleSide;m.receiveShadow=true;roads.add(m)};
function refreshTerrain(){const key=(s.hub||'')+'|'+s.huts.filter(h=>!isW(h)).map(h=>h.k+h.x+','+h.z).join(';');if(key===padKey)return;padKey=key;pads=padList();buildTerrain();clearDeco();paveRoads()}
// stand everything on the ground
function ground3d(){refreshTerrain();meshes.forEach((m,i)=>{const h=i?s.huts[i-1]:null;if(i&&!h)return;const x=h?h.x:s.hub[0],z=h?h.z:s.hub[1];if(h&&h.ring!==undefined)return;m.position.y=h&&(h.k==='fish'||h.k==='breeder')?0:H(x,z)});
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

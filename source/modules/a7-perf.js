// ---- Fewer draw calls: still things are fused into single meshes ----
const flatGeoCache=new Map();
function flatPos(g){let p=flatGeoCache.get(g);if(!p)flatGeoCache.set(g,p=(g.index?g.toNonIndexed():g).attributes);return p}
function fuse(parts,material){let n=0;for(const m of parts)n+=flatPos(m.geometry).position.count;const pos=new Float32Array(n*3),col=new Float32Array(n*3),v=new T.Vector3();let o=0;
for(const m of parts){const a=flatPos(m.geometry),P=a.position,C=a.color,c=m.material.color;m.updateWorldMatrix(true,false);for(let i=0;i<P.count;i++,o+=3){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;col[o]=C?C.getX(i):c.r;col[o+1]=C?C.getY(i):c.g;col[o+2]=C?C.getZ(i):c.b}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();const m=new T.Mesh(g,material||mdMat);m.castShadow=m.receiveShadow=true;return m}
// fuse the small parts of one group (keeping the pieces that move or change)
function fuseGroup(g,keep){const parts=[];g.updateWorldMatrix(true,true);const walk0=o=>{for(const c of o.children){if(keep&&keep(c))continue;if(c.isMesh&&c.material&&c.material.color&&c.geometry.attributes?.position)parts.push(c);else walk0(c)}};walk0(g);if(parts.length<2)return;
const inv=new T.Matrix4().copy(g.matrixWorld).invert(),one=fuse(parts);one.geometry.applyMatrix4(inv);for(const p of parts)p.parent.remove(p);g.add(one)}
if(T.BufferGeometry.prototype.toNonIndexed){
// buildings: everything but the main model, the flags and the scaffold
const fuseBuilding=building;building=function(k){const g=fuseBuilding(k);if(g.userData.kk){const fg=mdGeo('flag');fuseGroup(g,c=>c===g.userData.main||c.geometry===fg)}return g};
const fuseStage=mdStage;mdStage=function(g,l,k){const e=fuseStage(g,l,k),fg=mdGeo('flag');fuseGroup(e,c=>c.geometry===fg);return e};
// driftwood, rocks and pebbles: one mesh per quarter of the beach
{const quarters=[[],[],[],[]];for(const o of lifted){const q=(o.position.x>0?1:0)+(o.position.z>-20?2:0);o.updateWorldMatrix(true,true);o.traverse(m=>{if(m.isMesh)quarters[q].push(m)})}
for(const list of quarters)if(list.length){const one=fuse(list);one.castShadow=false;sc.add(one)}for(const o of lifted)sc.remove(o)}
// grass, flowers and shore stones: lifted onto the ground and fused
{const still=deco.children.filter(c=>c.isMesh);if(still.length>20){for(const c of still){c.position.y+=natural(c.position.x,c.position.z);c.updateWorldMatrix(true,false)}for(const half of [still.filter(c=>c.position.x<0),still.filter(c=>c.position.x>=0)]){const one=fuse(half);one.castShadow=false;sc.add(one)}for(const c of still)deco.remove(c)}}
// the sea foam strips are drawn all at once
if(T.InstancedMesh&&foam.length){const sheet=new T.InstancedMesh(foam[0].geometry,new T.MeshLambertMaterial({color:'#e8fbff'}),foam.length);sheet.frustumCulled=false;sc.add(sheet);for(const f of foam)sc.remove(f);
const foamDress=dressUp;dressUp=function(){foamDress();foam.forEach((f,i)=>{f.updateMatrix();sheet.setMatrixAt(i,f.matrix)});sheet.instanceMatrix.needsUpdate=true}}
// villagers and city soldiers: still body parts become one piece each, legs keep swinging
function fusePerson(c){if(c.m.userData.fused!==true){c.m.userData.fused=true;for(const l of c.m.legs)fuseGroup(l);fuseGroup(c.m,o=>o===c.m.load||o===c.gear||c.m.legs.includes(o)||o.isGroup)}
if(c.gear&&!c.gear.userData.fused){c.gear.userData.fused=true;fuseGroup(c.gear,o=>o.isGroup);for(const g of c.gear.children)if(g.isGroup)fuseGroup(g,o=>o.isGroup)}}
const fuseWork=work;work=function(dt){fuseWork(dt);for(const c of crew)fusePerson(c)}}

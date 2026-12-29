// ===== SOLDIER MOVES: weapons, bows, a crab that walks, and one animator per soldier that follows the real fight =====
// Nothing in here changes damage, speed or timing. A blow lands in 4-combat (animate -> strike); this file makes the body arrive at the same moment.
const MV={hitAt:.55,shotAt:.85,turn:9,fade:.13,near:16,far:34,corpses:26,lie:4.2};
let mvSeed=20261;const mvRnd=()=>(mvSeed=mvSeed*16807%2147483647)/2147483647;// luck for the eye only: the fight keeps its own
const mvQ=new T.Quaternion(),mvQ2=new T.Quaternion(),mvV=new T.Vector3(),mvW=new T.Vector3(),mvE=new T.Vector3(),mvM=new T.Matrix4();
const mvWrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mvJ=n=>KK.rig.findIndex(r=>r.n===n),mvEase=x=>x*x*(3-2*x);
// ---- Two more bones: the string of a bow (nock) and the arrow on it (shaft) ----
{const l=mvJ('handslot_l'),bind=new T.Matrix4().fromArray(KK.rig[l].i).invert(),z=-.3,inv=bind.clone().multiply(new T.Matrix4().makeTranslation(0,0,z)).invert().toArray();
KK.rig.push({n:'nock',p:l,t:[0,0,z],r:[0,0,0,1],s:[1,1,1],i:inv});KK.rig.push({n:'shaft',p:KK.rig.length-1,t:[0,0,0],r:[0,0,0,1],s:[.001,.001,.001],i:inv})}
// ---- Weapons built into the body, so a soldier stays one draw call. Part: [bone, shape, colour, x,y,z, w,h,d, turn x, turn z] ----
const mvSeg=(b,c,w,[x,y,z],[X,Y,Z],w2)=>{const l=Math.hypot(X-x,Y-y,Z-z);return[b,'box',c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,l+w*.4,w2||w,Math.atan2(Z-z,Y-y),0]};
const MVBOW=[mvSeg('handslot_l','#5a3518',.11,[0,-.2,0],[0,.2,0],.14),...[1,-1].flatMap(n=>[mvSeg('handslot_l','#9a6232',.085,[0,n*.18,.01],[0,n*.55,-.06],.1),mvSeg('handslot_l','#9a6232',.07,[0,n*.55,-.06],[0,n*.86,-.24],.09),mvSeg('handslot_l','#e9d9b0',.075,[0,n*.84,-.22],[0,n*.93,-.3],.075)])];
const MVARM={archery:{drop:['handslot_r','handslot_l'],parts:[...MVBOW,['shaft','box','#d9b27c',0,0,.42,.04,.04,.95,0,0],['shaft','cone','#eef3f8',0,0,.95,.1,.17,.1,Math.PI/2,0],['shaft','box','#ffffff',0,0,-.03,.03,.14,.16,0,0],['shaft','box','#ffffff',0,0,-.03,.14,.03,.16,0,0],
['chest','cyl','#6b4222',-.2,1.05,-.42,.24,.62,.24,.1,-.45],...[-.05,.03,.1].map((d,i)=>['chest','cone','#ffffff',-.37+d,1.45-i*.03,-.45,.1,.2,.1,.1,-.45])]},
spear:{drop:['handslot_l','handslot_r'],parts:[['handslot_r','cyl','#8a5a30',0,.62,0,.12,3.7,.12,0,0],['handslot_r','cyl','team',0,2.28,0,.18,.26,.18,0,0],['handslot_r','box','team',0,2.02,-.24,.03,.34,.46,0,0],['handslot_r','cone','#f0f5fa',0,2.78,0,.27,.68,.14,0,0]]},
rider:{drop:['handslot_r'],parts:[['handslot_r','cyl','#7a4a26',0,.9,0,.13,3,.13,0,0],['handslot_r','cone','#d9a520',0,.34,0,.42,.36,.42,0,0],['handslot_r','cone','#f0f5fa',0,2.62,0,.24,.62,.24,0,0],...[0,1,2,3].map(i=>['head','ball','team',0,2.62-i*i*.075,-.12-i*.2,.2,.44-i*.05,.3,-.35*i,0])]},
smith:{drop:[],parts:[0,1,2,3,4].map(i=>['head','box','team',0,2.36+Math.sin(.5+i*.62)*.16,.36-i*.2,.12,.26,.26,-.3+i*.32,0])}};
// 'team' = the red cloth of the texture: it turns blue on your side and dark red on theirs
const MVTEAM=[16.5/256,92.5/256];
const mvGeo0=kkGeo,mvDone={};kkGeo=function(key){if(mvDone[key])return mvDone[key];const g0=mvGeo0(key),A=g0.attributes,arm=MVARM[key],n0=A.position.count;if(!arm){if(!A.color)g0.setAttribute('color',new T.BufferAttribute(new Float32Array(n0*3).fill(1),3));return mvDone[key]=g0}
const drop=new Set(arm.drop.map(mvJ)),off=i=>drop.has(A.skinIndex.getX(i))&&A.skinWeight.getX(i)>.6,pos=[...A.position.array],nor=[...A.normal.array],uv=[...A.uv.array],si=[...A.skinIndex.array],sw=[...A.skinWeight.array],col=new Array(n0*3).fill(1),ix=[],X=g0.index.array,w=WHITE[KK.model[key].tex];
for(let i=0;i<X.length;i+=3)if(!(off(X[i])&&off(X[i+1])&&off(X[i+2])))ix.push(X[i],X[i+1],X[i+2]);const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3();
for(const [b,t,c,x,y,z,W2,H2,D2,rx,rz] of arm.parts){const G=geo[t],j=mvJ(b),o=pos.length/3,tm=c==='team',C=new T.Color(tm?'#ffffff':c);m.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(W2,H2,D2));if(b!=='chest'&&b!=='head')m.premultiply(new T.Matrix4().fromArray(KK.rig[j].i).invert());nm.getNormalMatrix(m);const P=G.attributes.position,N=G.attributes.normal;
for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);tm?uv.push(...MVTEAM):uv.push(w[0],w[1]);si.push(j,0,0,0);sw.push(1,0,0,0);col.push(C.r,C.g,C.b)}for(const i of G.index.array)ix.push(o+i)}
// the string: its ends hang on the bow, its middle on the nock bone
if(key==='archery')for(const n of [1,-1])for(const [dx,dz] of [[.016,0],[0,.016]]){const L=mvJ('handslot_l'),K=mvJ('nock'),B=new T.Matrix4().fromArray(KK.rig[L].i).invert(),o=pos.length/3;for(const [y,z,j] of [[n*.9,-.29,L],[0,-.3,K]])for(const q of [-1,1]){v.set(dx*q,y,z+dz*q).applyMatrix4(B);pos.push(v.x,v.y,v.z);nor.push(0,.7,.7);uv.push(w[0],w[1]);si.push(j,0,0,0);sw.push(1,0,0,0);col.push(.96,.93,.84)}ix.push(o,o+1,o+2,o+2,o+1,o+3,o,o+2,o+1,o+2,o+3,o+1)}
const g=new T.BufferGeometry(),F=T.Float32BufferAttribute;g.setAttribute('position',new F(pos,3));g.setAttribute('normal',new F(nor,3));g.setAttribute('uv',new F(uv,2));g.setAttribute('color',new F(col,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new F(sw,4));g.setIndex(ix);return mvDone[key]=KKG[key]=g};
// ---- Baking: take a ready-made move, bend it, and keep the result as a new clip ----
const mvLegs=/hips|leg|foot|toes/,mvPoser=(()=>{let k=null;return()=>{if(k)return k;k=kkBuild('smith','own');k.b={};k.root.traverse(o=>{if(o.isBone)k.b[o.name]=o});return k}})();
function mvRest(k){KK.rig.forEach(r=>{const b=k.b[r.n];b.position.fromArray(r.t);b.quaternion.fromArray(r.r);b.scale.fromArray(r.s)})}
function mvPose(k,name,f){const a=k.mixer.clipAction(kkClip(name));k.mixer.stopAllAction();mvRest(k);a.reset().play();a.time=KK.clips[name].d*Math.min(.9995,Math.max(0,f));k.mixer.update(0)}
// turn a bone in world space
function mvTurn(b,q){b.parent.getWorldQuaternion(mvQ2);const inv=mvQ2.clone().invert();b.quaternion.premultiply(mvQ2).premultiply(q).premultiply(inv);b.updateMatrixWorld(true)}
const mvAxis=(b,x,y,z,a)=>mvTurn(b,new T.Quaternion().setFromAxisAngle(new T.Vector3(x,y,z),a));
// bring a hand (n = l or r) to a place; up and front say how the thing in the hand points
function mvHand(k,n,to,up,front){const B=k.b,hold=B['handslot_'+n],goal=new T.Vector3(...to);let D=null;if(up){const Y=new T.Vector3(...up).normalize(),X=new T.Vector3().crossVectors(Y,new T.Vector3(...front)).normalize(),Z=new T.Vector3().crossVectors(X,Y);D=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))}
for(let i=0;i<14;i++){for(const j of ['lowerarm_','upperarm_']){const b=B[j+n],p=b.getWorldPosition(new T.Vector3()),e=hold.getWorldPosition(new T.Vector3()).sub(p).normalize(),t=goal.clone().sub(p).normalize();mvTurn(b,new T.Quaternion().setFromUnitVectors(e,t))}
if(D){const w=hold.getWorldQuaternion(new T.Quaternion()).invert().premultiply(D);mvTurn(B['wrist_'+n],w)}}}
function mvBake(name,d,frames,fn){const k=mvPoser(),R=KK.rig.map(r=>[]),P={hips:[],nock:[]},S=[],times=[];for(let f=0;f<=frames;f++){const t=f/frames;times.push(d*t);mvRest(k);fn(k,t);KK.rig.forEach((r,j)=>{const q=k.b[r.n].quaternion,l=R[j],o=l.length-4;if(o>=0&&l[o]*q.x+l[o+1]*q.y+l[o+2]*q.z+l[o+3]*q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);l.push(q.x,q.y,q.z,q.w)});for(const n in P)k.b[n].position.toArray(P[n],P[n].length);k.b.shaft.scale.toArray(S,S.length)}
const tr=KK.rig.map((r,j)=>new T.QuaternionKeyframeTrack(r.n+'.quaternion',times,R[j]));for(const n in P)tr.push(new T.VectorKeyframeTrack(n+'.position',times,P[n]));tr.push(new T.VectorKeyframeTrack('shaft.scale',times,S));KK.clips[name]={d};KKC[name]=new T.AnimationClip(name,d,tr)}
// legs of one move, everything above the hips from another
function mvMix(k,low,f,high,g){mvPose(k,high,g);const keep={};for(const n in k.b)if(!mvLegs.test(n))keep[n]=k.b[n].quaternion.clone();mvPose(k,low,f);for(const n in keep)k.b[n].quaternion.copy(keep[n]);k.root.updateMatrixWorld(true)}
const mvLerp=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f),mvKeys=(K,t)=>{let i=0;while(i<K.length-2&&K[i+1][0]<t)i++;const f=mvEase(Math.max(0,Math.min(1,(t-K[i][0])/(K[i+1][0]-K[i][0]))));return mvLerp(K[i][1],K[i+1][1],f)};
let mvBaked=false;function mvBakeAll(){if(mvBaked||!kkOK)return;mvBaked=true;
// archers: the body stands sideways, the left hand holds the bow, the right hand works the string
const side=(k,a)=>{mvAxis(k.b.spine,0,1,0,-a);mvAxis(k.b.head,0,1,0,a*.85)},arrowOn=(k,s0)=>k.b.shaft.scale.setScalar(Math.max(.001,s0)),string=(k,back)=>{k.b.nock.position.set(0,0,-.3-back)};
const nockAt=k=>k.b.nock.getWorldPosition(new T.Vector3()).toArray(),low=[.42,.72,.42],up1=[.3,1.12,.92];
const bowUp=(k,to,tilt,pull,arr,right)=>{mvHand(k,'l',to,[-.12,1,-tilt*.2],[-.04,tilt*.1,1]);string(k,pull);k.root.updateMatrixWorld(true);mvHand(k,'r',right||nockAt(k));arrowOn(k,arr)};
mvBake('bowidle',1.6,12,(k,t)=>{mvPose(k,'idle',t*.999);side(k,.35);bowUp(k,[.5,.74+Math.sin(t*6.283)*.012,.36],0,0,0,[-.42,.68,.2])});
mvBake('bowready',1.6,12,(k,t)=>{mvPose(k,'idle',t*.999);side(k,.75);bowUp(k,[.3,.86+Math.sin(t*6.283)*.012,.66],-.2,.03,1)});
mvBake('bowdraw',.7,21,(k,t)=>{mvPose(k,'idle',0);const f=mvEase(Math.min(1,t/.34)),pull=t<.3?.02:t<.72?.02+.5*mvEase((t-.3)/.42):t<.86?.52:0;side(k,.75+.35*f);if(t>.3)mvAxis(k.b.chest,1,0,0,-.07*Math.min(1,(t-.3)*3));const L=mvLerp([.3,.86,.66],up1,f);bowUp(k,L,f,pull,t<.86?1:0,t>=.86?mvLerp([-.22,1.16,.12],[-.5,1.1,-.02],Math.min(1,(t-.86)/.08)):null)});
mvBake('bowreload',1,20,(k,t)=>{mvPose(k,'idle',0);side(k,1.1-.35*mvEase(t));const L=mvLerp(up1,[.3,.86,.66],mvEase(Math.min(1,t/.5)));bowUp(k,L,1-t,.02,t>.42?1:0,t>.86?null:mvKeys([[0,[-.5,1.1,-.02]],[.38,[-.42,1.42,-.36]],[.46,[-.42,1.45,-.34]],[.86,[-.02,.92,.42]]],t))});
for(const [n,base] of [['bowwalk','walk'],['bowrun','run']])mvBake(n,KK.clips[base].d,16,(k,t)=>{mvPose(k,base,t);side(k,.2);const b=Math.sin(t*12.57)*.03;bowUp(k,base==='run'?[.5,.78+b,.34]:[.48,.8+b,.36],-.3,0,0,[-.44,.78-b,.12+Math.sin(t*6.283)*.22])});
// pikes: upright on the march, both hands low when they brace
const tall=(k,lean)=>{const p=k.b.handslot_r.getWorldPosition(new T.Vector3());mvHand(k,'r',[-.5,.82,.24],[.04,1,lean],[0,-lean,1])};
mvBake('pikeidle',1.6,10,(k,t)=>{mvPose(k,'idle',t*.999);tall(k,.03)});mvBake('pikewalk',KK.clips.walk.d,16,(k,t)=>{mvPose(k,'walk',t);tall(k,.12+Math.sin(t*12.57)*.02)});
mvBake('pikerun',KK.clips.run.d,16,(k,t)=>{mvMix(k,'run',t,'ready',0);k.b.hips.position.y-=.02});
mvBake('brace',1.8,12,(k,t)=>{mvPose(k,'ready',t*.999);k.b.hips.position.y-=.05;mvAxis(k.b.spine,1,0,0,.16+Math.sin(t*6.283)*.012);mvHand(k,'r',[-.3,.72,.12],[.1,.2,1],[0,-1,.2]);mvHand(k,'l',[.06,.86,.62])});
// shields up while walking; fists while running
mvBake('guardwalk',KK.clips.walk.d,16,(k,t)=>mvMix(k,'walk',t,'block',.2));mvBake('heavywalk',KK.clips.walk.d*1.15,16,(k,t)=>{mvMix(k,'walk',t,'ready',.2);mvAxis(k.b.spine,0,0,1,Math.sin(t*6.283)*.05)});mvBake('heavyguard',1.4,10,(k,t)=>{mvPose(k,'ready',t*.999);k.b.hips.position.y-=.04;mvHand(k,'r',[-.02,1.0,.6],[.75,.5,.1],[0,0,1])});
// riders: the legs stay in the saddle
const seat=(k,high,f)=>mvMix(k,'sit',.1,high,f),lance=(k,to,up)=>mvHand(k,'r',to,up,[0,-1,.3]);
mvBake('ride',1.6,10,(k,t)=>{seat(k,'idle',t*.999);lance(k,[-.55,.62,.3],[.08,1,.25])});mvBake('ridecharge',.8,8,(k,t)=>{seat(k,'idle',0);mvAxis(k.b.spine,1,0,0,.3+Math.sin(t*6.283)*.03);lance(k,[-.42,.7,.34],[.12,-.02,1])});
mvBake('ridestab',1,20,(k,t)=>{seat(k,'idle',0);const z=t<.35?mvLerp([.3],[-.12],mvEase(t/.35))[0]:t<.5?mvLerp([-.12],[.78],(t-.35)/.15)[0]:mvLerp([.78],[.3],mvEase((t-.5)/.5))[0];mvAxis(k.b.spine,1,0,0,.12+z*.35);mvAxis(k.b.spine,0,1,0,(z-.3)*.6);lance(k,[-.42,.86,z],[.12,-.22,1])});
mvBake('ridesweep',1,20,(k,t)=>{seat(k,'idle',0);const a=t<.35?-1.2*mvEase(t/.35):t<.55?-1.2+2.3*((t-.35)/.2):1.1-1.1*mvEase((t-.55)/.45);mvAxis(k.b.spine,0,1,0,a*.4);lance(k,[-.35+a*.25,.9,.42],[Math.sin(a),-.3,Math.cos(a)])});
mvBake('ridehit',.6,10,(k,t)=>{seat(k,'hit',t);const p=Math.sin(Math.min(1,t*1.6)*3.14);mvAxis(k.b.spine,1,0,0,-.4*p);lance(k,[-.6,.7,.2],[-.15,1,.1])});
mvPoser().mixer.stopAllAction()}
// the old crossbow clips become bow clips for archers everywhere, also in the city
const MVOLD={archery:{idle:'bowidle',walk:'bowwalk',run:'bowrun',shoot:'bowdraw'},spear:{idle:'pikeidle',walk:'pikewalk'},rider:{sit:'ride',slash:'ridestab'}};
const mvBuild=kkBuild;kkBuild=function(key,team){const k=mvBuild(key,team);k.key=key;return k};
const mvPlay=kkPlay;kkPlay=function(k,name,dur){const o=MVOLD[k.key]&&MVOLD[k.key][name];if(o){mvBakeAll();if(KK.clips[o])name=o}return mvPlay(k,name,dur)};
// ---- Riding animals: one skinned body whose legs really walk ----
const mvMounts={},mvMountMat=new T.MeshLambertMaterial({vertexColors:true,skinning:true}),mvMountFoe=new T.MeshLambertMaterial({vertexColors:true,skinning:true,color:'#b9a0e6'});
function mvRig(g){const legs=[],claws=[],rest=[];g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();for(const c of g.children){if(c.type!=='Group')rest.push(c);else(c.k!==undefined?legs:claws).push(c)}if(!legs.length)return false;
const spec=[{x:0,y:0,z:0,p:-1}],parts=rest.map(m=>[m,0]);for(const l of legs){const b=spec.push({x:l.position.x,y:l.position.y,z:l.position.z,p:0,k:l.k,leg:1})-1,box=l.children.filter(o=>o.isMesh),shin=box.length>1?box[1]:null;let s2=0;if(shin){const six=legs.length>4,kx=six?Math.sign(l.position.x)*.6:0,ky=six?-.14:-.22;s2=spec.push({x:kx,y:ky,z:0,p:b,shin:1,six})-1}box.forEach((m,i)=>parts.push([m,i&&s2?s2:b]))}
for(const c of claws){const b=spec.push({x:c.position.x,y:c.position.y,z:c.position.z,p:0,claw:Math.sign(c.position.x)})-1;for(const m of c.children)parts.push([m,b])}
const key=parts.map(([m])=>m.material.color.getHexString()).join('')+spec.length;let G=mvMounts[key];if(!G){const p=[],n=[],c=[],si=[],sw=[],v=new T.Vector3(),nm=new T.Matrix3(),M=new T.Matrix4();for(const [m,b] of parts){const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry,P=q.attributes.position,N=q.attributes.normal,C=m.material.color;M.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(M);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);c.push(C.r,C.g,C.b);si.push(b,0,0,0);sw.push(1,0,0,0)}}
G=mvMounts[key]=new T.BufferGeometry();const F=T.Float32BufferAttribute;G.setAttribute('position',new F(p,3));G.setAttribute('normal',new F(n,3));G.setAttribute('color',new F(c,3));G.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',new F(sw,4))}
for(const c of g.children.slice())g.remove(c);const bones=spec.map(q=>{const b=new T.Bone();b.position.set(q.x,q.y,q.z);Object.assign(b,{q});return b});spec.forEach((q,i)=>{if(i)bones[q.p].add(bones[i])});
const mesh=new T.SkinnedMesh(G,mvMountMat);g.add(bones[0],mesh);g.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));mesh.castShadow=true;mesh.frustumCulled=false;g.userData.rig={body:bones[0],legs:bones.filter(b=>b.q.leg),shins:bones.filter(b=>b.q.shin),claws:bones.filter(b=>b.q.claw),six:legs.length>4,mesh};return true}
const mvSquash=squash;squash=function(g,skip){if(g.userData.mount&&kkOK){try{if(mvRig(g))return}catch(e){console.log('mount rig skipped: '+e.message)}}return mvSquash(g,skip)};
// p = step phase, go = 0..1 how much it walks, run = 0..1; mood: 'charge','rear','dead','hit'
function mvGait(r,p,go,run,t,mood,f){const B=r.body;if(r.six){r.legs.forEach((b,i)=>{const n=Math.sign(b.q.x),row=i%3,ph=p*6.283+(((row+(n>0?0:1))%2)?3.1416:0),sw=Math.sin(ph),up=Math.max(0,Math.cos(ph));b.rotation.set(0,go*sw*(.38+.2*run)-n*(row-1)*.28,n*(go*up*(.42+.25*run)+Math.sin(t*1.7+i)*.02*(1-go)))});r.shins.forEach((b,i)=>{b.rotation.z=-Math.sign(b.q.x)*go*Math.max(0,Math.cos(p*6.283+(((i%3+(b.q.x>0?0:1))%2)?3.1416:0)))*.35})
r.claws.forEach(b=>{const n=b.q.claw,open=mood==='charge'?.5:mood==='rear'?1:0;b.rotation.set(-open*.75+Math.sin(t*(2+go*7)+n)*(.06+.08*go),n*(.1+open*.35),n*open*.25)})}
else r.legs.forEach((b,i)=>{const gallop=run>.5,ph=p*6.283+(gallop?(b.q.z>0?0:2.6)+(b.q.x>0?.35:0):b.q.k>0?0:3.1416);b.rotation.set(go*Math.sin(ph)*(.5+.3*run),0,0)});
const bob=Math.abs(Math.sin(p*6.283));B.position.y=go*bob*(r.six?.05:.09+.08*run);B.rotation.set(r.six?-go*run*.06:go*Math.sin(p*6.283+.7)*.07*(1+run),0,go*Math.sin(p*6.283)*(r.six?.05:.015));
if(mood==='rear'){B.rotation.x-=.55*f;B.position.y+=.28*f;r.legs.forEach(b=>{if(b.q.z>.1)b.rotation.x-=.9*f})}else if(mood==='hit')B.rotation.z+=.14*f;
else if(mood==='dead'){B.position.y=-.3*f;B.rotation.set(.1*f,0,.32*f);r.legs.forEach((b,i)=>{const n=Math.sign(b.q.x);b.rotation.set(r.six?0:-.5*f*Math.sign(b.q.z),0,n*(r.six?.85:1.1)*f)});r.claws.forEach(b=>b.rotation.set(.5*f,b.q.claw*.5*f,0))}}
// ---- Dressing: hidden parts of the old block figures leave the scene, bones only move when their animation moves ----
const mvDress=kkDress;kkDress=function(u,k){mvDress(u,k);if(!u.kk)return u;for(const c of u.m.children.slice())if(!c.visible&&c!==u.bar&&!c.userData.mount&&c!==u.kk.root)u.m.remove(c);const mt=u.m.children.find(c=>c.userData.mount);u.rig=mt&&mt.userData.rig;if(u.rig&&u.rig.six&&u.foe)u.rig.mesh.material=mvMountFoe;u.mt0=mt;u.kk.mesh.castShadow=true;u.kk.bones=u.kk.mesh.skeleton.bones;return u};
// ---- The animator ----
// clip, moment of the hit inside the clip, where the swing starts and ends, how fast it runs out, sweep: the arc drawn by the effects
const MVATK={smith:[{c:'slash',h:.41,a:.14,e:.9,arc:[1,-.55]},{c:'cut',h:.27,a:.06,e:.85,arc:[-1,.1]},{c:'hack',h:.58,a:.3,e:.95,arc:[1,-1.35]}],spear:[{c:'thrust',h:.46,a:.18,e:.92},{c:'thrust',h:.46,a:.12,e:.86}],heavy:[{c:'chop',h:.53,a:.08,e:1,arc:[1,-1.4],big:1},{c:'sweep',h:.38,a:0,e:1,arc:[-1,0],big:1}],stable:[{c:'ridestab',h:.49,a:.05,e:1},{c:'ridestab',h:.49,a:.05,e:1},{c:'ridesweep',h:.47,a:.05,e:1,arc:[1,0],big:1}],archery:[{c:'bowdraw',h:.86,a:0,e:1}]};MVATK.king=MVATK.heavy;
const MVSTEP={walk:1.05,run:1.95,bowwalk:1.05,bowrun:1.95,pikewalk:1.05,pikerun:1.95,guardwalk:1.05,heavywalk:1.05};// metres a second at normal speed for a body 1.65 m tall
function mvAn(u){return u.an||(u.an={cur:'',yaw:u.face,v:0,x:u.m.position.x,z:u.m.position.z,late:mvRnd()*.05,p:mvRnd(),t:mvRnd()*9,pick:Math.floor(mvRnd()*3),tail:0,kick:0,rear:0,hitT:0,guard:0,seed:mvRnd()})}
function mvAct(u,n){const k=u.kk,o=k.mv||(k.mv={});let a=o[n];if(!a){a=o[n]=k.mixer.clipAction(kkClip(n));a.wt=0;if(n==='death'||n==='fall'){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}}return a}
function mvGo(u,n,speed,fade,at){const an=u.an,a=mvAct(u,n);a.timeScale=speed===undefined?1:speed;if(an.cur!==n||at!==undefined){if(an.cur!==n||a.wt<=0){const w=a.wt;a.reset().play();a.wt=w;a.timeScale=speed===undefined?1:speed;a.time=at!==undefined?at:speed===0?0:an.seed*a.getClip().duration}else if(at!==undefined)a.time=at;an.cur=n;an.fade=fade||MV.fade}return a}
// all moves melt into each other: the new one gains weight, the others lose it
function mvBlend(u,dt){const an=u.an,o=u.kk.mv||{},s1=Math.min(1,dt/(an.fade||.13));let sum=0;for(const n in o){const a=o[n];if(n===an.cur)a.wt=Math.min(1,a.wt+s1);else if(a.wt>0){a.wt=Math.max(0,a.wt-s1);if(a.wt<=0){a.stop();continue}}else continue;sum+=mvEase(a.wt)}
// always 100% together, also when a move is interrupted twice: the bare skeleton never shows
for(const n in o){const a=o[n];if(a.wt>0){a.enabled=true;a.setEffectiveWeight(sum>0?mvEase(a.wt)/sum:1)}}}
const mvTall=u=>1.65*(u.m.scale.y||1);
function mvThreat(u){const l=u.foe?war.mine:war.foes,p=u.m.position;for(const o of l){if(o.hp<=0||o.type==='archer')continue;const dx=o.m.position.x-p.x,dz=o.m.position.z-p.z;if(dx*dx+dz*dz<(o.charging?130:30))return true}return false}
// how much detail: 1 = every frame, 2 or 3 = every second or third frame, by distance to the camera
let mvLod=1;function mvSkip(u){const d=cam2.position.distanceTo(u.m.position);return(d<MV.near?1:d<MV.far?2:3)+(mvLod>1&&d>MV.near?1:0)}
function mvMove(u,dt){const an=mvAn(u),k=u.kk,m=u.m,ty=u.kkType,rider=ty==='stable',arch=ty==='archery',p=m.position;an.t+=dt;
// real speed over ground, smoothed: feet do not slide
const d=Math.hypot(p.x-an.x,p.z-an.z),v=dt>0?Math.min(9,d/dt):0;an.x=p.x;an.z=p.z;an.v+=(( u.moved?v:0)-an.v)*Math.min(1,dt*(u.moved?9:14));const go=an.v>.25;
// turn smoothly; quick when it matters
let da=mvWrap(u.face-an.yaw);const rate=u.swing>=0&&!u.done?16:rider?6:MV.turn;const step=Math.max(-rate*dt,Math.min(rate*dt,da*Math.min(1,dt*rate*1.4)));an.yaw+=step;an.turn=(an.turn||0)+((dt?step/dt:0)-(an.turn||0))*Math.min(1,dt*8);da=mvWrap(u.face-an.yaw);
an.kick=Math.max(0,an.kick-dt*4.5);an.hitT-=dt;an.guard-=dt;an.rear=Math.max(0,an.rear-dt*.75);
// frozen by a spell: the pose stays as it is
if(u.stun>0&&u.slow>war.time&&!rider){m.rotation.set(0,an.yaw,0,'YXZ');if(mvRnd()<dt*1.5)fxIce(u);return}
const sp=an.v/((MVSTEP[an.v>3.1?'run':'walk']||1)*(m.scale.y||1)*(ty==='heavy'?1.18:1));
// 1. an attack: the clip is steered by the real swing, so the blow lands when the damage does
const q=u.swing,land=arch?MV.shotAt:MV.hitAt;let busy=false;
if(q>=0){if(!(an.q>=0)||q<an.q){const L=MVATK[ty]||MVATK.smith;an.pick=(an.pick+1+(mvRnd()<.35?1:0))%L.length;an.atk=L[an.pick];an.done=!!u.done&&q<land}
const A=an.atk,D=KK.clips[A.c].d,f=q<land?A.a+(A.h-A.a)*Math.pow(q/land,arch?1:1.35):Math.max(A.h,(an.f||A.h)+dt/D*(A.big?.9:1.15));an.f=Math.min(A.e,f);mvGo(u,A.c,0,q<.2?.07:.1,D*Math.min(.999,an.f));if(A.arc&&!an.arced&&q>=.4&&q<land+.2){an.arced=true;fxSweep(u,A)}if(q<.35)an.arced=false;busy=true;an.tail=1}
else if(an.tail&&an.atk&&!go&&u.stun<=0&&an.hitT<=0){// follow through
const A=an.atk,D=KK.clips[A.c].d;an.f+=dt/D*(A.big?.95:1.25);if(an.f<A.e){mvGo(u,A.c,0,.1,D*Math.min(.999,an.f));busy=true}else an.tail=0}else an.tail=0;an.q=q;
if(!busy){const hot=(an.look=(an.look||0)-dt)<=0?(an.look=.35+an.seed*.2,an.hot=mvThreat(u)):an.hot,F=u.inSlot?u.form:'';
if(rider){if(u.stun>0||an.hitT>0)mvGo(u,'ridehit',1,.1);else mvGo(u,u.charging||u.charged&&go?'ridecharge':'ride',1,.2)}
else if(u.stun>.12){mvGo(u,'stagger',.75,.08);const a=mvAct(u,'stagger');if(a.time>.45&&u.stun>.3)a.time=.2}
else if(an.guard>0&&ty!=='archery'&&ty!=='spear')mvGo(u,ty==='heavy'?'heavyguard':'guardhit',ty==='heavy'?0:1,.05);
else if(an.hitT>0&&!go)mvGo(u,'hit',1.5,.06);
else if(go){const run=an.v>3.1;mvGo(u,arch?run?'bowrun':'bowwalk':ty==='spear'?run||u.charging?'pikerun':'pikewalk':ty==='heavy'?run?'run':'heavywalk':run?'run':F==='shield'?'guardwalk':'walk',Math.max(.45,Math.min(1.9,sp)),.18)}
else if(Math.abs(da)>.45)mvGo(u,arch?'bowwalk':ty==='spear'?'pikewalk':ty==='heavy'?'heavywalk':'walk',.8,.14);// shuffle round on the spot
else if(arch){const wait=u.wait,cd=u.cd||2;if(wait>.05&&wait<cd-.72&&an.shot){const D=1,f=1-wait/Math.max(.4,cd-.72);mvGo(u,'bowreload',0,.1,Math.min(.999,f)*D)}else{if(wait<=.05)an.shot=false;mvGo(u,u.near&&u.near.hp>0||an.shot?'bowready':'bowidle',1,.25)}}
else if(ty==='spear')mvGo(u,F==='pike'||hot?'brace':'pikeidle',1,.3);
else if(ty==='heavy')mvGo(u,hot?'heavyguard':'ready',1,.3);
else mvGo(u,F==='shield'||hot?'block':'idle',1,.28)}
if(arch&&q>=land)an.shot=true;
// body: lean into turns and runs, rock back when hit
const run=Math.max(0,Math.min(1,(an.v-2)/2.6)),kd=an.kick*an.kick;m.rotation.set(0,an.yaw,0,'YXZ');const R=k.root;R.rotation.set((rider?0:run*.1)-kd*.3*Math.cos(an.from||0),0,(rider?0:-Math.max(-.16,Math.min(.16,an.turn*.03)))+kd*.3*Math.sin(an.from||0));R.position.x=-Math.sin(an.from||0)*kd*.14;R.position.z=(rider?0:0)-Math.cos(an.from||0)*kd*.14;
if(u.rig){an.p=(an.p+dt*(an.v>.2?.55+an.v*.36:Math.abs(an.turn)>.5?.7:0))%1;an.go=(an.go||0)+((an.v>.2||Math.abs(an.turn)>.5?1:0)-(an.go||0))*Math.min(1,dt*8);const mood=an.rear>0?'rear':u.charging?'charge':kd>.05?'hit':'';mvGait(u.rig,an.p,an.go,Math.max(0,Math.min(1,(an.v-3)/3)),an.t,mood,mood==='rear'?Math.sin(Math.min(1,an.rear*1.25)*3.14):kd);const B=u.rig.body;R.position.y=.15+B.position.y+(mood==='rear'?.12*Math.sin(Math.min(1,an.rear)*3.14):0);R.rotation.x+=B.rotation.x*.8;R.rotation.z+=B.rotation.z*.7}
fxStep(u,an,d);
// skeleton: every frame near the camera, less often far away
an.late+=dt;an.n=(an.n||Math.floor(an.seed*6))+1;if(an.n%mvSkip(u))return;mvBlend(u,an.late);mvTick(u,an.late);an.late=0}
// bones are only worked out again when their animation has moved on
function mvTick(u,dt){const k=u.kk;k.mixer.update(dt);if(!k.own){k.own=true;for(const b of k.bones)b.matrixAutoUpdate=false}for(const b of k.bones)b.updateMatrix()}
const mvAnim=animate;animate=function(u,dt){const k=u.kk;if(!f2On()||!k||!u.kkType)return mvAnim(u,dt);u.kk=null;mvQuiet=true;try{mvAnim(u,dt)}finally{u.kk=k;mvQuiet=false}if(u.hp<=0)return;const y0=u.kkType==='stable'?.5:0;u.m.position.y=y0+(u.elev||0);mvMove(u,dt)};
let mvQuiet=false;// the old white swing puffs are not drawn any more
// ---- What really happened in a blow: remembered here, shown by the body and by h3-effects ----
const mvHurt=hurt;hurt=function(t,v,by,kind){const hp=t.hp,real=mvHurt(t,v,by,kind);if(t.kk&&hp>0&&real>0){const an=mvAn(t),p=t.m.position;if(by&&by.m){const q=by.m.position;an.from=mvWrap(Math.atan2(q.x-p.x,q.z-p.z)-an.yaw)}an.kick=Math.max(an.kick,Math.min(1,.45+real/t.max*3));if(!(t.block>.45))an.hitT=Math.max(an.hitT,kind?.36:.26);an.by=by}return real};
const mvStrike=f2Strike;f2Strike=function(a,t,opt={}){const alive=t.hp>0,was=t.block||0,hp=t.hp;fxHush=true;try{mvStrike(a,t,opt)}finally{fxHush=false}if(!alive)return;const blocked=!t.st&&(t.block||0)>=.5&&(was<.5||hp-t.hp<a.d*.6);if(t.kk&&blocked){const an=mvAn(t);an.guard=.42;an.hitT=0}fxBlow(a,t,opt,blocked,hp-t.hp)};
let fxHush=false;
const mvImpact=impact;impact=function(u,t){const s0=u.stun||0,p=u.m.position,d0=[p.x,p.z];fxHush=true;try{mvImpact(u,t)}finally{fxHush=false}const stopped=u.stun>s0&&u.stun>=F2.brace.stun-.01;if(stopped&&u.kk){const an=mvAn(u);an.rear=1;an.kick=1;an.from=0}fxCharge(u,t,stopped)};
// ---- The fallen: they drop the way they were hit, lie for a moment, and sink away ----
function mvFall(u){const k=u.kk,an=mvAn(u),back=Math.cos(an.from||0)>-.2;an.dead=0;an.back=back;for(const a of Object.values(k.mv||{}))a.enabled=true;mvGo(u,back?'death':'fall',back?.95+an.seed*.3:1.25,.08,back?0:.35);if(u.ring){u.m.remove(u.ring);u.ring=null}k.root.rotation.set(0,0,0);k.root.position.x=k.root.position.z=0;if(u.ruler)an.slow=1}
function mvDead(dt){const l=war.fallen||(war.fallen=[]);for(let i=war.dead.length-1;i>=0;i--){const u=war.dead[i];if(!u.kk||u.siege||u.god)continue;war.dead.splice(i,1);if(u.magic&&u.magic<1e8){puff(u.m.position.x,1,u.m.position.z,'#7fd8ff',8,.4);sc2.remove(u.m);continue}mvFall(u);l.push(u)}
for(let i=l.length-1;i>=0;i--){const u=l[i],an=u.an,m=u.m;an.dead+=dt;const land=an.back?.42:.95,lie=l.length>MV.corpses&&i<l.length-MV.corpses?1.2:MV.lie+an.seed*1.5;
if(an.dead<1.9){mvBlend(u,dt);mvTick(u,dt)}if(!an.thud&&an.dead>land){an.thud=true;fxFall(u)}
if(u.rig){const f=mvEase(Math.min(1,an.dead/.5));mvGait(u.rig,0,0,0,0,'dead',f);const R=u.kk.root;R.position.x=(an.back?-.1:.1)*f;R.position.z=(an.back?-.55:.5)*f;R.position.y=.15+.25*Math.sin(f*3.14)-.62*f}
if(an.dead>lie){m.position.y-=dt*.55;if(an.dead>lie+1.7){sc2.remove(m);l.splice(i,1)}}}}
const mvEffects=effects;effects=function(dt){if(f2On())mvDead(dt);mvEffects(dt)};
const mvClean=f2Clean;f2Clean=function(){if(war&&war.fallen){for(const u of war.fallen)sc2.remove(u.m);war.fallen=[]}mvClean()};
const mvBegin=begin;begin=function(from){mvBakeAll();mvBegin(from);if(f2On())for(const u of war.mine.concat(war.foes))if(u.kk){u.an=null;mvAn(u);u.m.rotation.y=u.face;mvMove(u,.001);mvSettle(u)}};
// before the battle starts nobody is animated by the fight, so the ranks breathe here
function mvSettle(u){const an=u.an;an.n=0;for(const n in u.kk.mv){const a=u.kk.mv[n];a.wt=n===an.cur?1:0}mvBlend(u,1);mvTick(u,an.seed*.1)}
let mvAt=0;const mvAim=aim;aim=function(){if(f2On()){const now=performance.now()/1000,dt=Math.min(.05,now-mvAt);mvAt=now;if(!war.started)for(const l of [war.mine,war.foes])for(const u of l)if(u.kk&&u.kkType){const y=u.m.position.y;u.moved=false;mvMove(u,dt);u.m.position.y=y}else if(war.over&&war.speed!==0)for(const u of l)if(u.kk&&u.kkType&&u.hp>0){u.swing=-1;u.moved=false;mvAn(u);if(!u.kk.root.parent)continue;mvGo(u,u.kkType==='stable'?'ride':'cheer',.9+u.an.seed*.3,.3);mvBlend(u,dt);mvTick(u,dt)}}mvAim()};

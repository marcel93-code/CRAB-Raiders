// ===== MINES: tap the rock or the gold and a mine is built right into it. It grows from a small camp to an open pit with a crane =====
function mineK(k){return k==='stone'||k==='gold'}
function mineSites(k){return k==='stone'?ROCKS:GOLDS}
function mineSite(k,x,z){return mineSites(k).find(([a,b])=>Math.hypot(a-x,b-z)<.6)}
function mineR(h){const t=mineSite(h.k,h.x,h.z);return t?t[2]:4}
function mineAt(k,x,z){return s.huts.find(h=>h.k===k&&Math.hypot(h.x-x,h.z-z)<.6)}
function mineFree(k){return mineSites(k).filter(([a,b])=>!mineAt(k,a,b))}
function mineNear(k,x,z){const t=mineSites(k).slice().sort((p,q)=>Math.hypot(p[0]-x,p[1]-z)-Math.hypot(q[0]-x,q[1]-z))[0];return[t[0],t[1]]}
function mineWhy(k,x,z,me){if(!mineSite(k,x,z))return k==='stone'?'Tap one of the grey rocks.':'Tap one of the gold rocks.';const o=mineAt(k,x,z);if(!me&&!mineFree(k).length)return k==='stone'?'Every rock has a quarry. Make one of them bigger.':'All the gold has a mine. Make one of them bigger.';return o&&o!==me?'There is a mine here already. Tap another rock.':''}
function mineFront(x,z){return[...ROCKS,...GOLDS].some(([a,b,r])=>Math.abs(x-a)<2&&z>b&&z<b+r+3.4)}
// ---- What it looks like: one still mesh for each level, and a crane, a hook and a cart that move ----
const MINE_C={stone:{rim:['#8b9199','#a2a8b0','#787e86'],floor:'#6d6a64',step:'#b4bac1',load:'#b9bec6'},gold:{rim:['#7a5a3a','#8d6a44','#694b30'],floor:'#5d442c',step:'#a27c50',load:'#ffc91f'}},MWOOD='#8a5a30',MDARK='#5f3d20',MLITE='#b98a4a',mineGeoOf={};
function mineParts(k,l){const C=MINE_C[k],P=[],p=(...a)=>P.push(a),rnd=i=>{const v=Math.sin(i*91.7+(k==='gold'?3:0))*4375.5;return v-Math.floor(v)},gold=k==='gold',N=15,gap=.52,hi=.75+.13*l,deep=.02;
p('cyl',C.floor,0,.06,0,6.3,.12,6.3);p('cyl',gold?'#4a3522':'#58554f',0,.09,-.3,3.6,.1,3.2);
// the rim, open at the front where the carts come out
for(let i=0;i<N;i++){const a=1.5708+gap+(i+.5)*(6.2832-2*gap)/N,h=hi*(.8+.45*rnd(i)),x=Math.cos(a)*3.15,z=Math.sin(a)*3.15;p('box',C.rim[i%3],x,h/2-.08,z,1,h,1.4,(rnd(i+20)-.5)*.3,-a+(rnd(i+7)-.5)*.3,(rnd(i+30)-.5)*.35);p('box',C.rim[(i+1)%3],x*1.1,h*.34,z*1.1,1,h*.68,1.2,0,-a+.3,0);
if(l>=3&&i%5!==2){const q=2.42;p('box',C.step,Math.cos(a)*q,hi*.24,Math.sin(a)*q,.62,hi*.48,1.06,0,-a,0)}
if(gold&&i%2===0)for(let j=0;j<2;j++)p('ico','#ffc91f',Math.cos(a+j*.14)*2.62,.3+rnd(i+j)*hi*.5,Math.sin(a+j*.14)*2.62,.34,.3,.3,rnd(i),i,0)}
for(let i=0;i<7;i++){const a=i*2.4,q=.7+rnd(i+40)*1.3;p(gold&&i%2?'ico':'box',gold&&i%2?'#ffd23f':C.step,Math.cos(a)*q,.17,Math.sin(a)*q-.2,.26+.2*rnd(i),.22,.26,0,i,0)}
// ladder on the left
const ld=(x,z,h,r)=>{for(const n of [-.2,.2])p('box',MWOOD,x+n*Math.cos(r),h/2,z-n*Math.sin(r),.09,h,.09,.22,r,0);for(let y=.25;y<h;y+=.32)p('box',MLITE,x,y,z,.42,.07,.09,.22,r,0)};ld(-1.5,-1.95,hi+.55,.5);
const block=(x,z,n)=>{for(let i=0;i<n;i++){const y=.22+.42*Math.floor(i/2),q=x+(i%2)*.52-.26*(i>=2?.6:0);gold?p('box',i%2?'#ffd84a':'#ffc21a',q,y-.05,z,.46,.28,.3,0,.1*i,0):p('box',i%2?'#c3c8ce':'#aab0b8',q,y,z,.48,.4,.46,0,.08*i,0)}};block(3.05,3.35,Math.min(6,1+l));
p('box',MDARK,-2.5,.6,3.5,.12,1.2,.12);p('box',MLITE,-2.5,1.1,3.56,1,.5,.09);p(gold?'ico':'box',gold?'#ffc91f':'#8d939b',-2.5,1.1,3.66,.28,.24,.08);
if(l===1){for(const [x,z,rx,rz] of [[-.75,-1,.24,-.26],[.75,-1,.24,.26],[0,.35,-.42,0]])p('cyl',MWOOD,x*.62,1.15,z*.55,.12,2.4,.12,rx,0,rz);p('cyl',MDARK,0,2.2,-.25,.3,.3,.3);p('cyl','#e6d3a0',0,1.55,-.25,.05,1.2);p('cyl',MLITE,0,.85,-.25,.42,.4)}
if(l>=2){// timber gate at the way out, with lamps
for(const n of [-1,1]){p('box',MWOOD,n*1.55,1,3,.24,2,.24);p('box',MDARK,n*1.2,1.62,3,.75,.13,.14,0,0,n*-.75);p('box','#3a2a1c',n*1.55,1.55,3.2,.05,.3,.05);p('ico','#ffdf7a',n*1.55,1.38,3.24,.2,.24,.2)}p('box',MWOOD,0,2.08,3,3.7,.24,.3);p('box',MLITE,0,2.24,3,3.9,.09,.42)}
if(l>=2&&l<4){p('box',MWOOD,-1.7,1.15,-1.1,.2,2.3,.2);p('box',MWOOD,1.7,1.15,-1.1,.2,2.3,.2);p('box',MWOOD,0,2.3,-1.1,3.8,.2,.24);p('cyl',MDARK,0,2.12,-1.1,.36,.9,.36,0,0,1.5708);p('cyl','#e6d3a0',0,1.4,-1.1,.05,1.4)}
if(l>=3){// rails
for(const n of [-.36,.36])p('box','#7d848c',n,.2,2.35,.08,.08,6);for(let z=-.4;z<5.3;z+=.52)p('box',MDARK,0,.14,z,1.05,.07,.2)}
if(l>=4){// wooden platform and props along the wall
for(let i=0;i<4;i++){const a=3.5+i*.52,x=Math.cos(a)*2.05,z=Math.sin(a)*2.05;p('box',MWOOD,x,.75,z,.14,1.5,.14)}for(let i=0;i<3;i++){const a=3.76+i*.52;p('box',i%2?MLITE:'#a87a42',Math.cos(a)*2.25,1.48,Math.sin(a)*2.25,.85,.1,1.2,0,-a,0)}
p('cyl',C.rim[2],2.75,.55,-1.7,2.1,1.1);p('box',MWOOD,2.75,1.2,-1.7,1.7,.2,1.7)}
if(l>=5){for(const n of [-1,1]){p('cyl',MDARK,n*1.75,2.9,3,.09,1.7);p('box',gold?'#ffc91f':'#2f6fc1',n*1.75+.36,3.42,3,.66,.44,.05)}ld(1.6,-2,hi+.6,-.5);block(-3.5,2.5,6);for(let i=0;i<5;i++)p('ico',C.load,-2.7+rnd(i+9)*1.1,1.72,-1.6-rnd(i+3)*.6,.34,.3,.32)
p('box',MLITE,3.6,.55,1.3,1.1,1.1,1.1);p('cone','#c94f3a',3.6,1.45,1.3,1.75,.75,1.75,0,.785,0)}
return P}
const mineGeo=(id,f)=>mineGeoOf[id]=mineGeoOf[id]||mergeParts(f());
// the crane: tower and turning arm with a wheel
const craneMast=big=>{const P=[],H0=big?3.7:2.6;for(const x of [-.36,.36])for(const z of [-.36,.36])P.push(['box',MWOOD,x,H0/2,z,.15,H0,.15]);for(let y=.5;y<H0;y+=.8)for(const n of [-.36,.36]){P.push(['box',MDARK,0,y,n,.95,.09,.09,0,0,.6]);P.push(['box',MDARK,n,y,0,.09,.09,.95,.6,0,0])}P.push(['box',MLITE,0,H0,0,1.05,.14,1.05]);return P};
const craneArm=big=>{const L=big?3.9:2.9,P=[['cyl',MDARK,0,.25,0,.42,.5],['box',MWOOD,L/2-.6,.62,0,L+1.2,.2,.22],['box',MDARK,.5,1.15,0,.16,1.15,.16],['box','#e6d3a0',L/2+.1,1.12,0,L*.93,.05,.05,0,0,-.3],['box','#e6d3a0',-.42,1.2,0,1.5,.05,.05,0,0,.62],['box','#6d737c',-1.05,.45,0,.6,.55,.6]];
if(big){for(let i=0;i<8;i++)P.push(['box',i%2?MWOOD:MLITE,-.1+Math.cos(i*.785)*.62,.62+Math.sin(i*.785)*.62,.42,.5,.12,.12,0,0,i*.785+1.57]);P.push(['cyl',MDARK,-.1,.62,.36,.2,.5,.2,1.5708])}return P};
function mineStage(g,l,k){const e=new T.Group(),mk=(geo2,to)=>{const m=new T.Mesh(geo2,propMat);m.castShadow=m.receiveShadow=true;to.add(m);return m};g.add(e);const q=k==='gold'?.8:1;e.scale.setScalar(q);e.position.y=.02;mk(mineGeo(k+l,()=>mineParts(k,l)),e);
if(l>=3){const c=new T.Group();e.add(c);mk(mineGeo('cart'+k,()=>[['box',MWOOD,0,.62,0,.95,.5,1.2],['box',MDARK,0,.9,0,1.05,.1,1.3],['box','#4b5058',0,.34,0,.85,.1,1.1],...[-1,1].flatMap(n=>[-1,1].map(m=>['cyl','#3a3f46',n*.42,.28,m*.38,.34,.09,.34,0,0,1.5708]))]),c);c.load=mk(mineGeo('load'+k,()=>[0,1,2,3,4].map(i=>['ico',MINE_C[k].load,Math.cos(i*2.4)*.24,1+.08*(i%2),Math.sin(i*2.4)*.34,.46,.4,.44,i,i,0])),c);c.crab=cartCrab();c.crab.position.set(0,0,1.3);c.add(c.crab);e.cart=c}
if(l>=4){const big=l>=5,t=new T.Group(),a=new T.Group(),h=new T.Group();t.position.set(2.75,1.25,-1.7);e.add(t);mk(mineGeo('mast'+big,()=>craneMast(big)),t);a.position.y=big?3.7:2.6;t.add(a);mk(mineGeo('arm'+big,()=>craneArm(big)),a);h.position.set(big?3.8:2.8,.6,0);a.add(h);h.rope=mk(mineGeo('rope',()=>[['cyl','#e6d3a0',0,-.5,0,.06,1]]),h);h.block=mk(mineGeo('hook'+k,()=>[['box',MLITE,0,-.1,0,.8,.09,.8],['ico',MINE_C[k].load,-.15,.12,.05,.46,.4,.44],['ico',MINE_C[k].load,.17,.1,-.08,.4,.36,.4]]),h);e.arm=a;e.hook=h;e.big=big}return e}
const mineOldStage=mdStage;mdStage=(g,l,k)=>mineK(k)?mineStage(g,l,k):mineOldStage(g,l,k);
const mineModel=spotModelOf;spotModelOf=k=>{if(!mineK(k)||spotModel[k])return mineModel(k);const g=new T.Group();mineStage(g,1,k);g.traverse(o=>{if(o.isMesh){o.material=redMat;o.castShadow=false}});return spotModel[k]=g};
// ---- Rocks make room for the pit and lie on its edge ----
let rockKey='-';function rockRoom(){const key=padKey+s.huts.filter(h=>mineK(h.k)).map(h=>h.k+h.x).join();if(key===rockKey)return;rockKey=key;const d=new T.Object3D(),M=s.huts.filter(h=>mineK(h.k)).map(h=>({x:h.x,z:h.z,r:h.k==='gold'?2.9:3.6,gold:h.k==='gold'})),B0=new Set();
for(const p of PILES){const m=M.find(m=>m.gold===p.gold&&Math.hypot(m.x-p.x,m.z-p.z)<8),x=m?p.x-m.x:0,z=m?p.z-m.z:0,a=Math.hypot(x,z),front=m&&z>0&&Math.abs(x)<1.9;let hide=false,px=p.x,pz=p.z,q=p.q;if(m){if(front||a<m.r*.45)hide=true;else if(a<m.r+q*.3){const t=m.r+q*.3;px=m.x+x/a*t;pz=m.z+z/a*t;q*=.72}}
d.position.set(px,(m?H(px,pz):natural(px,pz))-.06*q+(m?0:p.dy),pz);d.scale.setScalar(hide?0:q);d.rotation.y=p.ry;d.updateMatrix();p.m.setMatrixAt(p.i,d.matrix);B0.add(p.m)}
for(const m of B0)m.instanceMatrix.needsUpdate=true}
// where a miner stands: on the floor of the pit, facing its wall
const MSPOT=[-.35,.35,-1,1,-1.6,1.6,0,-.7,.7,-1.3];
function mineSpot(h,n){if(!mineK(h.k)||!mineSite(h.k,h.x,h.z))return null;const q=h.k==='gold'?.8:1,a=-1.5708+MSPOT[n%10],r=1.72*q,R=2.7*q;return{x:h.x+Math.cos(a)*r,z:h.z+Math.sin(a)*r,hit:[h.x+Math.cos(a)*R,h.z+Math.sin(a)*R],y:.6}}
// ---- Building one: it always sits on its rock ----
function mineBuild(){const p=pend,k=p.k;pend=null;if(mineWhy(k,p.x,p.z,p.move))return;
if(p.move){const h=p.move,fee=halfOf(h);if(!can(fee))return;for(const r in fee)s.res[r]-=fee[r];h.x=p.x;h.z=p.z;freeCrew(h);const i=s.huts.indexOf(h);sc.remove(meshes[i+1]);place(k,h.x,h.z);meshes[i+1]=meshes.pop();moving=null;say(B[k].n+' moved.')}
else{if(busy()>=teams()||!can(B[k].c))return;for(const r in B[k].c)s.res[r]-=B[k].c[r];s.huts.push({k,x:p.x,z:p.z,n:0,l:1,build:Date.now()+buildMs()});place(k,p.x,p.z);tool=null;say(B[k].n+' is under construction: '+dur(buildMs())+'.')}sfx('build');save();ui()}
const mineStart=spotStart;spotStart=function(k,me){if(!mineK(k))return mineStart(k,me);const F=me?[]:mineFree(k),at=s.hub||[cx,cz],t=F.sort((p,q)=>Math.hypot(p[0]-at[0],p[1]-at[1])-Math.hypot(q[0]-at[0],q[1]-at[1]))[0]||mineSites(k)[0];bpv=me?{k,me,x:me.x,z:me.z}:{k,x:t[0],z:t[1]};pendRot=0;if(Math.hypot(bpv.x-cx,bpv.z+2-cz)>4){cx=bpv.x;cz=bpv.z+2;look()}say('');if(wk)closeWin();spotDraw()};
// every free rock gets a green ring while you choose
const mineRings=Array.from({length:3},()=>{const m=new T.Mesh(new T.RingGeometry(.9,1,40),new T.MeshBasicMaterial({color:'#2fe05a',transparent:true,opacity:.95,side:T.DoubleSide,depthTest:false}));m.rotation.x=-1.571;m.renderOrder=6;m.visible=false;sc.add(m);return m});
const mineDraw=spotDraw;spotDraw=function(n){if(!bpv||!mineK(bpv.k))return mineDraw(n);FG.key='';FG.job=null;FG.ok=null;const go=fgStart;fgStart=()=>{fgSkin.visible=false;fgSkin.material.uniforms.show.value=0};try{mineDraw(n)}finally{fgStart=go}spotRing.scale.setScalar(bpv.k==='gold'?1.7:2.1);
const p=placeBar.querySelector('span');if(p&&!p.className){const f=mineFree(bpv.k).length;p.textContent=bpv.me?'Tap another rock with a green ring.':'The mine is built right here.'+(f>1?' Or tap another rock with a green ring.':'')}};
const mineEnd=spotEnd;spotEnd=function(){mineEnd();spotRing.scale.setScalar(1);mineRings.forEach(m=>m.visible=false)};
// ---- Tapping a rock: opens its mine, or offers to build one ----
const mineSel=select;select=function(x,z){if(!silent&&!war&&!tool&&!moving&&!bpv&&s.hub){for(const k of ['stone','gold']){const t=mineSites(k).find(([a,b,r])=>Math.hypot(a-x,b-z)<r+.5);if(!t||s.huts.some(h=>!mineK(h.k)&&Math.hypot(h.x-x,h.z-z)<1.8))continue;const h=mineAt(k,t[0],t[1]);if(h)return mineSel(h.x,h.z);if(invB)return;tool=k;menu=null;ui();spotStart(k);[bpv.x,bpv.z]=[t[0],t[1]];spotDraw();return}}mineSel(x,z)};
// ---- Every frame: crane, cart, rings ----
const mineDress=dressUp;dressUp=function(){mineDress();if(war)return;rockRoom();const t=performance.now()/1000;s.huts.forEach((h,i)=>{if(!mineK(h.k))return;const m=meshes[i+1],e=m&&m.userData.extra;if(!e)return;e.visible=!h.build;const on=(h.n||h.sp)&&!h.job&&!h.dmg,u=m.userData;u.mt=(u.mt||i*3)+(on?Math.min(.1,t-(u.ml||t)):0);u.ml=t;const q=u.mt;
if(e.arm){const c=(q%14)/14,sw=f=>f*f*(3-2*f),turn=c<.35?0:c<.5?sw((c-.35)/.15):c<.85?1:1-sw((c-.85)/.15);e.arm.rotation.y=2.55+1.75*turn;const down=c<.35?Math.sin(c/.35*3.14):c>.5&&c<.85?Math.sin((c-.5)/.35*3.14):0,L=1.1+down*(e.big?3:2);e.hook.rope.scale.y=L;e.hook.block.position.y=-L}
if(e.cart){const c=(q%11)/11,f=c<.4?c/.4:c<.55?1:c<.9?1-(c-.55)/.35:0;const z0=e.cart.position.z;e.cart.position.z=.3+3.4*f*f*(3-2*f);e.cart.at=(e.cart.at||0)+Math.abs(e.cart.position.z-z0);crabWalk(e.cart.crab,e.cart.at);e.cart.load.visible=c<.5}});
const L=bpv&&mineK(bpv.k)?mineFree(bpv.k):[];mineRings.forEach((m,i)=>{const p=L[i];m.visible=!!p&&Math.hypot(p[0]-bpv.x,p[1]-bpv.z)>1;if(m.visible){m.position.set(p[0],Math.max(0,H(p[0],p[1]))+.3,p[1]);m.scale.setScalar(p[2]+1+.25*Math.sin(t*4))}})};

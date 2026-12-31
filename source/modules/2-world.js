const F2K=['smith','spear','archery','stable','heavy'];
const f2On=()=>!!(war&&war.f2),hyp=Math.hypot;
let f2Seed=1;const f2Rnd=()=>(f2Seed=f2Seed*16807%2147483647)/2147483647;
const heroXp=()=>s.heroXp||0,xpFor=l=>30*(l-1)*l,heroLevel=()=>{let l=1;while(l<F2.maxLevel&&heroXp()>=xpFor(l+1))l++;return l};
const knows=k=>F2.unlock[k]<=heroLevel()||spellLvl(k)>0&&k!=='fireball'&&k!=='meteor'||(k==='ward'&&lvl('spell')>0);
const chosen=()=>{const all=Object.keys(F2.spell).slice(2).filter(knows),mine=(s.loadout||[]).filter(k=>all.includes(k));for(const k of all)if(mine.length<4&&!mine.includes(k))mine.push(k);return mine.slice(0,4)};
const spellPow=k=>(1+.1*(heroLevel()-1))*(1+.2*Math.max(0,spellLvl(k)-1))*(1+.1*lvl('arcane'))*(war.test?1.1:godPower()**.5);
const spellArea=k=>F2.spell[k].area*(k==='meteor'||k==='frost'||k==='quake'?1+.04*(heroLevel()-1):1);
// ---- Terrain ----
const terr=(x,z)=>{for(const [t,a,b,r] of war.terrain)if(hyp(a-x,b-z)<r)return t;return''},T2=u=>F2.terrain[terr(u.m.position.x,u.m.position.z)]||{};
// hills have a slope at the edge: only for the eye, the bonus of a hill still starts at its edge
const f2Height=(x,z)=>{if(war.rel)return war.rel(x,z);for(const [t,a,b,r] of war.terrain){const d=hyp(a-x,b-z);if(d<r)return t==='hill'?.7*Math.min(1,(r-d)/(r*.2)):0}return 0};
function f2Ground(){const map=war.map,put=(t,c,x,y,z,w,h,d)=>add(extraSc,t,c,x,y,z,w,h,d);
if(!war.defend){const g=new T.Mesh(new T.PlaneGeometry(F2.x*2+6,F2.z*2+6),mat(map.ground));g.rotation.x=-Math.PI/2;g.position.y=.01;extraSc.add(g)}
for(const [t,x,z,r] of war.terrain){const C=F2.terrain[t].c;if(t==='hill'){const h=new T.Mesh(new T.CylinderGeometry(r*.8,r,.7,28),mat(C));h.position.set(x,.35,z);extraSc.add(h)}
else if(t==='rock'){for(let i=0;i<7;i++){const a=i*2.4,d=i?r*.65:0,w=r*(i?.7:1.1);put('ball',i%2?'#8d939b':'#a7adb5',x+Math.cos(a)*d,w*.25,z+Math.sin(a)*d,w,w*.75,w)}}
else if(t!=='water'){const d=new T.Mesh(new T.CircleGeometry(r,28),mat(C));d.rotation.x=-Math.PI/2;d.position.set(x,.03,z);extraSc.add(d);
if(t==='forest')for(let i=0;i<r*3;i++){const a=i*2.4,q=Math.sqrt((i+.5)/(r*3))*r*.95,px=x+Math.cos(a)*q,pz=z+Math.sin(a)*q;put('cyl','#6b4a2a',px,.5,pz,.22,1);put('cone',i%2?'#3f7a3a':'#4f8f46',px,2,pz,1.4,2.4)}
else for(let i=0;i<8;i++){const a=i*2.1;put('ball',t==='snow'?'#dfe8ee':'#5f432a',x+Math.cos(a)*r*.6,0,z+Math.sin(a)*r*.6,.9,.12,.9)}}}
if(map.river&&!war.defend){const fords=map.river.map(([x,w])=>[x,w]);let from=-F2.x-3;for(const [fx0,w] of fords.concat([[F2.x+3+1,2]])){const to=fx0-w/2+(w===2?0:0);if(to>from)put('box',F2.terrain.water.c,(from+to)/2,.05,0,to-from,.1,3.2);from=fx0+w/2}for(const [x,w] of fords)put('box','#d8c48a',x,.06,0,w,.08,3.6)}}
function f2Grids(){const base=new Uint8Array(W*W);for(let x=-G;x<=G;x++)for(let z=-G;z<=G;z++){let b=!war.defend&&(Math.abs(x)>24||Math.abs(z)>24)||war.terrain.some(([t,a,c,r])=>F2.terrain[t].block&&hyp(a-x,c-z)<r);if(!war.defend&&war.map.river&&Math.abs(z)<=1.6&&!war.map.river.some(([fx0,w])=>Math.abs(x-fx0)<=w/2))b=true;if(b)base[cell(x,z)]=1}
// solid things for hits and arrows: middle, radius, tall enough to stop an arrow
war.solids=war.terrain.filter(([t])=>F2.terrain[t].block&&t!=='water'&&t!=='pond').map(([t,x,z,r])=>[x,z,r*.8,t!=='well'&&t!=='forge']);for(const o of war.st)if(o.hp>0&&/wall|gate/.test(o.k))war.solids.push([o.m.position.x,o.m.position.z,.8,false]);
const own=base.slice(),foe=base.slice();for(const o of war.st){if(o.hp<=0)continue;const p=o.m.position,r=o.k==='hall'?2:o.ring?o.k==='gatewall'?1.9:o.src.tw?1.6:1.35:o.k==='gatewall'?1:1.15;for(let x=Math.ceil(p.x-r);x<=p.x+r;x++)for(let z=Math.ceil(p.z-r);z<=p.z+r;z++)if(hyp(x-p.x,z-p.z)<=r&&Math.abs(x)<=G&&Math.abs(z)<=G){foe[cell(x,z)]=1;if(o.k!=='gatewall')own[cell(x,z)]=1}}war.grid={own,foe}}
const gridOf=u=>u.foe?war.grid.foe:war.grid.own;
// ---- Movement with pathfinding and sliding ----
function f2Go(u,x,z,dt,speed){const p=u.m.position,d=hyp(x-p.x,z-p.z);if(d<.2)return false;const g=gridOf(u);let tx=x,tz=z;
if(!clearLine(g,p,[x,z])){const key=Math.round(x)+','+Math.round(z)+','+war.gv;if(!u.nav||u.navKey!==key||war.time-u.navAt>1.2){const r=route(g,p,[x,z]);u.nav=r.path;u.blockedWay=!r.reached;u.navKey=key;u.navAt=war.time}while(u.nav.length>1&&hyp(u.nav[0][0]-p.x,u.nav[0][1]-p.z)<.7)u.nav.shift();if(!u.nav.length)return false;[tx,tz]=u.nav[0]}else u.blockedWay=false;
const t=T2(u),F=u.inSlot?F2.forms[u.form]||{}:{},v=u.v*(speed||1)*(t.speed||1)*(F.speed||1)*(u.slow>war.time?.5:1),dx=tx-p.x,dz=tz-p.z,l=hyp(dx,dz)||1,st=Math.min(l,v*dt),
nx=Math.max(-F2.x,Math.min(F2.x,p.x+dx/l*st)),nz=Math.max(-F2.x,Math.min(F2.x,p.z+dz/l*st)),here=g[cell(p.x,p.z)];
if(here||!g[cell(nx,nz)]){p.x=nx;p.z=nz}else if(!g[cell(nx,p.z)])p.x=nx;else if(!g[cell(p.x,nz)])p.z=nz;else{u.nav=null;return false}
u.run=(u.run||0)+st;u.face=Math.atan2(dx,dz);u.moved=true;if(t.nocharge)u.run=0;return true}

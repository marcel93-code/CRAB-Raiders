// ---- Enemy commander: same formations and orders as the player ----
const centre=list=>{let x=0,z=0;for(const u of list){x+=u.m.position.x/list.length;z+=u.m.position.z/list.length}return[x,z]};
const gap=(a,b)=>hyp(a[0]-b[0],a[1]-b[1]);
function enemyArmy(L){f2Seed=(L*7919+13)%2147483647;f2Rnd();const n=Math.min(F2.max,11+L*4),boost=Math.min(1.3,.9+.035*L),tier=L<3?1:L<5?2:3;
const mix=L===1?{smith:.45,spear:.25,archery:.3}:L===2?{smith:.35,spear:.25,archery:.28,stable:.12}:L===3?{smith:.32,spear:.25,archery:.28,stable:.15}:{smith:.28,spear:.24,archery:.26,stable:.14,heavy:.08};
const list=[];for(const [k,f] of Object.entries(mix))for(let i=0;i<Math.round(n*f);i++)list.push(k);while(list.length<n)list.push('smith');list.length=n;
const forms=tier===1?['line']:tier===2?['line','shield','checker','pike']:['shield','pike','triplex','wedge','checker','flank','line'];return{list,boost,tier,form:forms[Math.floor(f2Rnd()*forms.length)]}}
function deployEnemy(cfg){for(const k of cfg.list)war.foes.push(f2Unit(k,true,0,-14,cfg.boost));
// higher tiers look for a hill to stand their archers on
let z=-13;applyPlan(true,armyPlan(true,0,z,0,cfg.form),true);
if(cfg.tier>1){const hill=war.terrain.filter(t=>t[0]==='hill'&&t[2]<-4)[0],g=war.groups.farchery;if(hill&&g){g.x=hill[1];g.z=hill[2];assign(g);for(const u of living(true,'archery')){u.placed=false;let [x,zz]=world(g,u.off);[x,zz]=freeSpot(u,x,zz);u.m.position.set(x,f2Height(x,zz),zz);u.off=local(g,x,zz)}}
const riders=war.groups.fstable;if(riders){const side=f2Rnd()<.5?-1:1;riders.x=side*14;riders.z=-11;assign(riders);for(const u of living(true,'stable')){u.placed=false;let [x,zz]=world(g?riders:riders,u.off);[x,zz]=freeSpot(u,x,zz);u.m.position.set(x,0,zz);u.off=local(riders,x,zz)}}}
if(war.groups.fspear){const g=war.groups.fspear;g.form='pike';assign(g)}war.ai={tier:cfg.tier,form:cfg.form,at:0,phase:'wait',wait:cfg.tier===1?6:10}}
function enemyThink(dt){const ai=war.ai;if(!ai||(ai.at-=dt)>0)return;ai.at=ai.tier===1?1.6:ai.tier===2?1:.6;
const mine=living(false),foes=living(true);if(!mine.length||!foes.length)return;const by=(foe,k)=>living(foe,k),G=k=>war.groups['f'+k],has=k=>G(k)&&by(true,k).length;
const closest=Math.min(...foes.map(f=>{let d=1e9;for(const m of mine){const v=dist(f,m);if(v<d)d=v}return d}));
if(ai.phase==='wait'){const hit=foes.some(u=>u.hp<u.max);if(war.time<ai.wait&&closest>9&&!hit)return;ai.phase='engage'}
const go=(k,type,a)=>{const g=G(k);if(!has(k))return;if(g.order===type&&(type==='advance'||type==='hold'||g.target===a))return;order(true,k,type,a)};
// never let the battle stall
if(war.time-war.lastHit>18){const t=centre(mine);for(const k of F2K)if(has(k)){const c=centre(by(true,k)),near=mine.slice().sort((a,b)=>hyp(a.m.position.x-c[0],a.m.position.z-c[1])-hyp(b.m.position.x-c[0],b.m.position.z-c[1]))[0];G(k).form='line';go(k,'attack',near.k)}return}
if(war.defend){for(const k of F2K)if(has(k)&&G(k).order==='hold')order(true,k,'move',[0,0]);if(closest<8)for(const k of F2K)go(k,'advance');return}
const pc={};for(const k of F2K){const l=by(false,k);if(l.length)pc[k]={l,c:centre(l)}}
for(const k of ['smith','heavy'])if(has(k)){const here=centre(by(true,k));
// swordsmen step in front of their archers when someone gets close
if(ai.tier>1&&has('archery')){const a=centre(by(true,'archery')),threat=['smith','spear','stable','heavy'].filter(t=>pc[t]&&gap(pc[t].c,a)<9).sort((x,y)=>gap(pc[x].c,a)-gap(pc[y].c,a))[0];if(threat){go(k,'attack',threat);continue}}
if(ai.tier>2&&pc.archery&&gap(here,pc.archery.c)<10){go(k,'attack','archery');continue}go(k,'advance')}
if(has('spear')){const here=centre(by(true,'spear')),r=pc.stable;
// pikemen turn a braced wall towards incoming riders
if(ai.tier>1&&r&&gap(r.c,here)<(ai.tier>2?20:13)){const g=G('spear'),guard=has('archery')?centre(by(true,'archery')):here,mid=[(r.c[0]+guard[0]*2)/3,(r.c[1]+guard[1]*2)/3],face=Math.atan2(r.c[0]-mid[0],r.c[1]-mid[1]);
if(g.order!=='move'||gap(g.dest||mid,mid)>3){if(gap(mid,here)>3.5){order(true,'spear','move',mid)}else if(Math.abs(Math.atan2(Math.sin(face-g.face),Math.cos(face-g.face)))>.5||g.form!=='pike'||g.order!=='hold'){g.order='hold';g.dest=null;g.x=here[0];g.z=here[1];g.face=face;g.form='pike';assign(g)}}}
else{const g=G('spear');if(g.form==='pike'&&(!r||closest<6))g.form='line',assign(g);go('spear','advance')}}
if(has('archery')){const g=G('archery'),here=centre(by(true,'archery')),d=Math.min(...mine.map(m=>gap(here,[m.m.position.x,m.m.position.z])));
if(ai.tier>2&&d<5&&has('smith')){order(true,'archery','retreat',[here[0],Math.max(-F2.z+2,here[1]-6)])}else if(d>F2.units.archery.r-1&&!(ai.tier>1&&T2(by(true,'archery')[0]).range&&war.time<45))go('archery','advance');else if(g.order==='advance'||g.order==='attack')order(true,'archery','hold')}
if(has('stable')){const g=G('stable'),here=centre(by(true,'stable'));if(g.order==='charge')return;
if(ai.tier===1){go('stable','advance');return}
const free=by(true,'stable').some(u=>(u.chargeAt||0)<=war.time),target=['archery','smith','heavy'].filter(t=>pc[t]).find(t=>!(pc.spear&&gap(pc.spear.c,pc[t].c)<4.5&&ai.tier>2))||(war.time>60?Object.keys(pc)[0]:null);
if(free&&target&&gap(here,pc[target].c)<(ai.tier>2?24:16)&&(closest<5||war.time>20))order(true,'stable','charge',target);else if(!free&&closest<3)go('stable','advance')}
}

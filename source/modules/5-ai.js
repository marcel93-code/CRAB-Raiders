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
const seat=(g,x0,z0)=>{g.x=x0;g.z=z0;assign(g);for(const u of gl(g)){u.placed=false;let [x,zz]=world(g,u.off);[x,zz]=freeSpot(u,Math.max(-22,Math.min(22,x)),zz);u.m.position.set(x,f2Height(x,zz),zz);u.off=local(g,x,zz)}},G=k=>sqIds(true).filter(id=>kindOf(id)===k).map(id=>war.groups['f'+id]).filter(Boolean);
if(cfg.tier>1){const hill=war.terrain.filter(t=>t[0]==='hill'&&t[2]<-4)[0],bows=G('archery');if(hill&&bows.length)seat(bows[0],hill[1],hill[2]);const side=f2Rnd()<.5?-1:1;G('stable').forEach((g,i)=>seat(g,(i%2?-side:side)*14,-11))}
for(const g of G('spear')){g.form='pike';assign(g)}war.ai={tier:cfg.tier,form:cfg.form,at:0,phase:'wait',wait:cfg.tier===1?6:10}}
function enemyThink(dt){const ai=war.ai;if(!ai||(ai.at-=dt)>0)return;if(war.sqMaxF)return squadThink(ai);ai.at=ai.tier===1?1.6:ai.tier===2?1:.6;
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

// ---- Enemy commander on open ground: every squad has a job ----
// front = straight at you · guard = stays before the archers · flank = goes around and hits your archers · reserve = steps in when the front gets thin
function giveJobs(ai){const ids=sqIds(true),foot=ids.filter(id=>kindOf(id)==='smith'||kindOf(id)==='heavy'),x=id=>centre(living(true,id))[0];ai.job={};ai.t0=war.time;ai.n0=living(true).length;for(const id of ids)ai.job[id]=kindOf(id)==='archery'?'bow':kindOf(id)==='stable'?'ride':'front';if(ai.tier<2)return;
const bows=ids.some(id=>kindOf(id)==='archery'),pikes=ids.filter(id=>kindOf(id)==='spear');
// a second squad of pikes guards the archers; without one a sword squad does it
if(bows){if(pikes.length>1)ai.job[pikes[1]]='guard';else if(foot.length>2)ai.job[foot[foot.length-1]]='guard'}
const free=foot.filter(id=>ai.job[id]==='front');if(ai.tier>2&&free.length>1){const f=free.slice().sort((a,b)=>Math.abs(x(b))-Math.abs(x(a)))[0];ai.job[f]='flank';ai.side=x(f)>=0?1:-1;if(free.length>3)ai.job[free.find(id=>id!==f)]='reserve'}}
function squadThink(ai){ai.at=ai.tier===1?1.6:ai.tier===2?1:.6;const mine=living(false),foes=living(true);if(!mine.length||!foes.length)return;const G=id=>war.groups['f'+id],A=F2.ai;
let closest=1e9;for(const f of foes)for(const m of mine){const v=dist(f,m);if(v<closest)closest=v}
if(ai.phase==='wait'){if(war.time<ai.wait&&closest>9&&!foes.some(u=>u.hp<u.max))return;ai.phase='engage'}if(!ai.job)giveJobs(ai);
const S=sqIds(true).map(id=>({id,k:kindOf(id),l:living(true,id),g:G(id)})).filter(q=>q.g&&q.l.length);for(const q of S)q.c=centre(q.l);
const P=[...sqIds(),...['ram','cannon'].filter(k=>living(false,k).length)].map(id=>{const l=living(false,id);return{id,k:kindOf(id),l,c:centre(l),busy:l.filter(u=>u.near&&u.near.hp>0&&u.type!=='archer').length>l.length*.3}});if(!P.length)return;
const go=(q,type,a)=>{if(q.g.order===type&&(type==='advance'||type==='hold'||q.g.target===a))return;order(true,q.id,type,a)},near=(c,list,max=99)=>{let b=null,bd=max;for(const p of list){const d=gap(p.c,c);if(d<bd){bd=d;b=p}}return b},march=(q,to)=>{if(q.g.order!=='move'||gap(q.g.dest||q.c,to)>3)order(true,q.id,'move',to)};
// never let the battle stall
if(war.time-war.lastHit>18){for(const q of S){if(q.g.form!=='line'){q.g.form='line'}go(q,'attack',near(q.c,P).id)}return}
const bows=S.filter(q=>q.k==='archery'),riders=P.filter(p=>p.k==='stable'),pikes=P.filter(p=>p.k==='spear'),thin=foes.length<ai.n0*.6;
const brace=(q,r,guard)=>{const g=q.g,mid=[(r.c[0]+guard[0]*2)/3,(r.c[1]+guard[1]*2)/3],face=Math.atan2(r.c[0]-q.c[0],r.c[1]-q.c[1]);if(gap(mid,q.c)>4.5)return march(q,mid);if(g.form!=='pike'||g.order!=='hold'||Math.abs(Math.atan2(Math.sin(face-g.face),Math.cos(face-g.face)))>.6){g.order='hold';g.dest=null;g.x=q.c[0];g.z=q.c[1];g.face=face;g.form='pike';assign(g)}};
for(const q of S){let job=ai.job[q.id];
if(job==='guard'&&(!bows.length||thin||war.time-ai.t0>A.guard))job=ai.job[q.id]='front';if(job==='reserve'&&(thin||war.time-ai.t0>25||closest<4&&S.some(o=>ai.job[o.id]==='front'&&o.l.length<5)))job=ai.job[q.id]='front';
if(job==='guard'){const b=near(q.c,bows),t=near(b.c,P.filter(p=>p.k!=='archery'),A.threat);if(t){if(q.k==='spear'&&t.k==='stable')brace(q,t,b.c);else go(q,'attack',t.id);continue}const f=near(b.c,P),dx=f.c[0]-b.c[0],dz=f.c[1]-b.c[1],l=hyp(dx,dz)||1;march(q,[b.c[0]+dx/l*3.5,b.c[1]+dz/l*3.5]);continue}
if(job==='reserve'){const f=near(q.c,S.filter(o=>ai.job[o.id]==='front'));if(f){const m=near(f.c,P),dx=f.c[0]-m.c[0],dz=f.c[1]-m.c[1],l=hyp(dx,dz)||1;if(gap([f.c[0]+dx/l*5,f.c[1]+dz/l*5],q.c)>3)march(q,[f.c[0]+dx/l*5,f.c[1]+dz/l*5])}continue}
if(job==='flank'){const aim=near(q.c,P.filter(p=>p.k==='archery'))||near(q.c,P),way=[ai.side*17,Math.min(12,aim.c[1]-1)],hit=q.l.filter(u=>u.near&&u.near.hp>0).length>q.l.length*.25;if(hit||war.time-ai.t0>A.flankMax||gap(q.c,way)<3.5||gap(q.c,aim.c)<8){ai.job[q.id]='front';go(q,hit?'advance':'attack',hit?undefined:aim.id)}else march(q,way);continue}
if(job==='front'){if(q.k==='spear'&&ai.tier>1){const r=near(q.c,riders,ai.tier>2?18:12);if(r&&!q.g.loose){brace(q,r,q.c);continue}if(q.g.form==='pike'&&!r){q.g.form='line';assign(q.g)}}
if(ai.tier>1&&q.k!=='spear'){const b=near(q.c,bows,12),t=b&&near(b.c,P.filter(p=>p.k!=='archery'),6);if(t){go(q,'attack',t.id);continue}}if(q.g.order==='attack'&&q.g.target&&living(false,q.g.target).length&&q.g.loose)continue;go(q,'advance');continue}
if(job==='bow'){let d=1e9;for(const m of mine)if(m.type!=='archer'){const v=gap(q.c,[m.m.position.x,m.m.position.z]);if(v<d)d=v}const front=S.some(o=>o.k!=='archery'&&o.k!=='stable');
if(ai.tier>1&&d<4.5&&front&&war.time>(q.g.fled||0)){q.g.fled=war.time+6;order(true,q.id,'retreat',[q.c[0]*.7,Math.max(-F2.z+2,q.c[1]-6)])}else if(q.g.order==='retreat'&&q.g.dest)continue;else if(!q.l.some(u=>u.near)&&!(ai.tier>1&&T2(q.l[0]).range&&war.time<45))go(q,'advance');else if(q.g.order==='advance'||q.g.order==='attack')order(true,q.id,'hold');continue}
// riders: charge what stands open, keep away from pike walls, fall back to get their breath, charge again
if(q.g.order==='charge')continue;if(ai.tier===1){go(q,'advance');continue}const ready=q.l.filter(u=>(u.chargeAt||0)<=war.time).length>q.l.length/2;
if(ready){q.g.back=0;const max=ai.tier>2?26:17;let best=null,bv=1e9;for(const p of P){if(p.k==='spear')continue;const d=gap(q.c,p.c);if(d>max)continue;if(ai.tier>2&&pikes.some(o=>gap(o.c,p.c)<4.5))continue;const v=d-(p.k==='archery'?9:0)-(p.busy?6:0);if(v<bv){bv=v;best=p}}if(!best&&war.time>60)best=near(q.c,P.filter(p=>p.k!=='spear'))||near(q.c,P);if(best&&(closest<5||war.time>14))order(true,q.id,'charge',best.id);continue}
if(!q.g.back&&ai.tier>1){q.g.back=1;const p=near(q.c,P),dx=q.c[0]-p.c[0],dz=q.c[1]-p.c[1],l=hyp(dx,dz)||1,clampX=v=>Math.max(-F2.x+2,Math.min(F2.x-2,v));if(q.l.length>2){order(true,q.id,'retreat',[clampX(q.c[0]+dx/l*A.pull),clampX(q.c[1]+dz/l*A.pull)]);continue}}
if(!(q.g.order==='retreat'&&q.g.dest)&&closest<3)go(q,'advance')}}

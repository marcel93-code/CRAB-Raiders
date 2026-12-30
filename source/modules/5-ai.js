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
for(const g of G('spear')){g.form='pike';assign(g)}war.ai={tier:cfg.tier,skill:cfg.skill||cfg.tier,style:cfg.style||'aggressive',st:{},form:cfg.form,at:0,phase:'wait'};war.ai.wait=war.ai.skill<2?6:war.ai.style==='aggressive'?3:war.ai.style==='cavalry'?4:cfg.tier===1?6:8}
function enemyThink(dt){const ai=war.ai;if(!ai||(ai.at-=dt)>0)return;if(war.sqMaxF)return squadThink(ai);ai.at=ai.tier===1?1.6:ai.tier===2?1:.6;
const mine=living(false),foes=living(true);if(!mine.length||!foes.length)return;const by=(foe,k)=>living(foe,k),G=k=>war.groups['f'+k],has=k=>G(k)&&by(true,k).length;
const closest=Math.min(...foes.map(f=>{let d=1e9;for(const m of mine){const v=dist(f,m);if(v<d)d=v}return d}));
if(ai.phase==='wait'){const hit=foes.some(u=>u.hp<u.max);if(war.time<ai.wait&&closest>9&&!hit)return;ai.phase='engage'}
const go=(k,type,a)=>{const g=G(k);if(!has(k))return;if(g.order===type&&(type==='advance'||type==='hold'||g.target===a))return;order(true,k,type,a)};
// never let the battle stall
if(war.time-war.lastHit>18){const t=centre(mine);for(const k of F2K)if(has(k)){const c=centre(by(true,k)),near=mine.slice().sort((a,b)=>hyp(a.m.position.x-c[0],a.m.position.z-c[1])-hyp(b.m.position.x-c[0],b.m.position.z-c[1]))[0];G(k).form='line';go(k,'attack',near.k)}return}
if(war.defend){// raiders want the castle: they only fight a squad that stands in their way
for(const k of F2K){if(!has(k))continue;const l=living(true,k);if(!l.length)continue;const c=centre(l),n=nearest(living(false),c[0],c[1],99),d=n?hyp(n.m.position.x-c[0],n.m.position.z-c[1]):99,o=G(k).order;if(k!=='archery'&&d<3.6||hyp(c[0],c[1])<6&&d<7){if(o!=='advance')go(k,'advance')}else if(o!=='move'||hyp((G(k).x||0),(G(k).z||0))>1)order(true,k,'move',[0,0])}return}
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

// ---- Enemy commander on open ground. He looks at the field, chooses a plan and gives every squad a job ----
// plan: press = attack · hold = wait on good ground · shoot = archers work, the front stays before them
// job: front · guard = before the archers · flank = around your side · reserve · bow · ride · back = falling back to regroup
// is this a good fight for him? above 0 = yes: what he does to them against what they do to him
const duel=(q,p)=>{const C=F2.counter,a=q.l[0].type,b=p.l[0].type;return Math.log2(((C[a]||{})[b]||1)/((C[b]||{})[a]||1))};
const JOBI={front:'⚔️',hold:'⛰️',guard:'🛡️',flank:'↪️',reserve:'⏳',bow:'🎯',ride:'👀',charge:'💨',back:'↩️'};
const upow=u=>Math.sqrt(Math.max(0,u.hp)*(1+(u.def||0)/100)*u.d/(u.cd||1)),powOf=l=>l.reduce((a,u)=>a+upow(u),0);
const foeSide=x=>x>=0?'right':'left';
function foeSay(ai,key,text){if(war.time<(ai.said?.[key]||0)||war.time<(ai.quiet||0))return;(ai.said=ai.said||{})[key]=war.time+25;ai.quiet=war.time+3.5;ai.log=(ai.log||[]).concat(text).slice(-20);foeMsg(text)}
// a free place near x,z on the enemy's walking map
function openSpot(x,z){x=Math.max(-20,Math.min(20,x));z=Math.max(-F2.z+2,Math.min(F2.z-2,z));for(let i=0;i<50;i++){const a=i*2.4,r=.7*Math.sqrt(i),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!war.grid.foe[cell(X,Z)]&&Math.abs(X)<22&&Math.abs(Z)<22)return[X,Z]}return[x,z]}
// the ground this commander would like to hold: a hill, a river crossing, or simply his own half
function goodGround(ai,c){const near=t=>gap([t[1],t[2]],[c[0]*.5,-7]),hill=war.terrain.filter(t=>t[0]==='hill'&&t[2]<4&&t[2]>-17).sort((a,b)=>near(a)-near(b))[0],river=war.map.river;
if(ai.can('terrain')&&river)return{kind:'river',spots:river.map(f=>[f[0],-4.2]),bows:[river.reduce((a,f)=>a+f[0]/river.length,0),-9.5]};
if(ai.can('terrain')&&hill)return{kind:'hill',mid:[hill[1],hill[2]+hill[3]*.5+1.8],bows:[hill[1],hill[2]]};return{kind:'field',mid:[c[0]*.5,Math.min(-6,c[1]+2)],bows:[c[0]*.5,Math.min(-11,c[1]-3)]}}
// look at the field: strength, troop types, losses, who is open, who is already fighting
function lookAround(ai,S,P,mine,foes){const n=mine.length,share=k=>mine.filter(u=>u.k===k).length/n,v=ai.v={ratio:powOf(foes)/Math.max(1,powOf(mine)),bows:share('archery'),ride:share('stable'),pikes:share('spear'),foot:share('smith')+share('spear'),myBows:foes.filter(u=>u.k==='archery').length/foes.length,lost:1-foes.length/ai.n0,contact:foes.some(u=>u.type!=='archer'&&u.near&&u.near.hp>0)};
const hp=foes.reduce((a,u)=>a+u.hp,0);v.shot=!v.contact&&hp<(ai.hp||hp)-1;ai.fire=v.shot?(ai.fire||0)+ai.dt:0;ai.hp=hp;
for(const p of P){const foot=P.filter(o=>o!==p&&o.k!=='archery');let cover=99;for(const o of foot)cover=Math.min(cover,gap(o.c,p.c));p.open=p.k==='archery'?cover>6.5||foot.filter(o=>gap(o.c,p.c)<=6.5).every(o=>o.busy):p.busy&&cover>7;const g=war.groups['m'+p.id];p.face=g?g.face:Math.PI;p.wall=p.k==='spear'&&g&&g.form==='pike'&&!p.busy}return v}
// the plan of the whole army; it changes only for a good reason and stays for a while
function makePlan(ai,v){const st=ai.style,t=war.time-ai.t0;let want,why;
if(ai.amb||ai.skill<2)want='press',why='attack';
else if(st==='aggressive')want='press',why='attack';
else if(st==='defensive')want=t>80||v.ratio>1.9||ai.fire>9?'press':'hold',why=ai.fire>9?'tired':'ground';
else if(st==='archer')want=v.myBows<.12||t>95||v.ratio>1.9||ai.fire>14?'press':'shoot',why='shoot';
else if(st==='cavalry')want=t>9||v.contact?'press':'hold',why='ride';
else want=t>11||v.contact?'press':'hold',why='tactic';
// answers to your army, for commanders who can read it
if(ai.can('read')&&!ai.amb){if(v.bows>.42&&st!=='defensive'&&v.myBows<v.bows){want='press';why='yourBows'}else if(v.bows>.42&&ai.fire>4){want='press';why='yourBows'}else if(v.ride>.3&&t<45&&st!=='aggressive'){want='hold';why='yourRiders'}else if(v.foot>.72&&v.myBows>=.25&&t<60&&!['aggressive','cavalry','defensive'].includes(st)){want='shoot';why='yourFoot'}}
// an attack is never called off half way
if(ai.plan&&(want===ai.plan||ai.plan==='press'||war.time<ai.planAt))return;ai.plan=want;ai.planAt=war.time+F2.ai.plan;ai.plans=(ai.plans||0)+1;
foeSay(ai,'plan',why==='yourBows'?'⚔️ They saw your archers and run straight at them!':why==='yourRiders'?'🔱 They are afraid of your riders and put the pikes in front.':why==='yourFoot'?'🏹 They stay away and shoot.':why==='tired'?'⚔️ They had enough of your arrows. Here they come!':want==='press'?'⚔️ The enemy attacks!':want==='shoot'?'🏹 Their archers start.':ai.ground.kind==='hill'?'⛰️ The enemy holds the hill and waits for you.':ai.ground.kind==='river'?'🌊 The enemy guards the crossing.':'🛡️ They wait for you.')}
function giveJobs(ai,S,P,v){const foot=S.filter(q=>q.k==='smith'||q.k==='heavy'),pikes=S.filter(q=>q.k==='spear'),bows=S.some(q=>q.k==='archery');ai.job={};for(const q of S)ai.job[q.id]=q.k==='archery'?'bow':q.k==='stable'?'ride':'front';
if(bows&&ai.can('guard')){const many=v.ride>.2||ai.style==='archer';if(pikes.length>1||pikes.length&&foot.length>1&&many)ai.job[pikes[pikes.length-1].id]='guard';else if(foot.length>2)ai.job[foot[foot.length-1].id]='guard'}
const free=foot.filter(q=>ai.job[q.id]==='front');if(ai.can('flank')&&!ai.amb&&free.length>1&&(ai.style==='tactical'||ai.skill>=4&&ai.style!=='defensive'&&free.length>2)){
// go around the side where fewer of your squads stand, with the squad that is already nearest to it
const w=x=>P.reduce((a,p)=>a+(p.c[0]*x>2?p.l.length*(p.k==='archery'?.4:1):0),0);ai.side=w(1)<=w(-1)?1:-1;const f=free.slice().sort((a,b)=>b.c[0]*ai.side-a.c[0]*ai.side)[0];ai.job[f.id]='flank';if(free.length>3&&ai.can('reserve'))ai.job[free.find(q=>q!==f).id]='reserve'}}
function squadThink(ai){const A=F2.ai;ai.dt=A.react[ai.skill];ai.at=ai.dt;const mine=living(false),foes=living(true);if(!mine.length||!foes.length)return;ai.can=k=>ai.skill>=A.can[k];
const S=sqIds(true).map(id=>({id,k:kindOf(id),l:living(true,id),g:war.groups['f'+id]})).filter(q=>q.g&&q.l.length);for(const q of S){q.c=centre(q.l);q.st=ai.st[q.id]=ai.st[q.id]||{lock:0,max:q.l.reduce((a,u)=>a+u.hp,0)};q.health=q.l.reduce((a,u)=>a+u.hp,0)/q.st.max;q.busy=q.l.filter(u=>u.near&&u.near.hp>0&&u.type!=='archer').length>q.l.length*.25}
const P=[...sqIds(),...['ram','cannon'].filter(k=>living(false,k).length)].map(id=>{const l=living(false,id);return{id,k:kindOf(id),l,c:centre(l),busy:l.filter(u=>u.near&&u.near.hp>0&&u.type!=='archer').length>l.length*.3}});if(!P.length||!S.length)return;
let closest=1e9;for(const f of foes)for(const m of mine){const d=dist(f,m);if(d<closest)closest=d}
if(ai.phase==='wait'){if(war.time<ai.wait&&closest>9&&!foes.some(u=>u.hp<u.max))return;ai.phase='engage';ai.t0=war.time;ai.n0=foes.length;ai.ground=goodGround(ai,centre(foes))}
const v=lookAround(ai,S,P,mine,foes);makePlan(ai,v);if(!ai.job)giveJobs(ai,S,P,v);
const near=(c,list,max=99)=>{let b=null,bd=max;for(const p of list){const d=gap(p.c,c);if(d<bd){bd=d;b=p}}return b},soldiers=(c,r,list)=>list.filter(u=>hyp(u.m.position.x-c[0],u.m.position.z-c[1])<r).length;
// one place gives all orders: a squad keeps an order for some seconds, so nobody runs to and fro
const cmd=(q,type,a,job,o={})=>{const g=q.g,st=q.st;if(g.order==='charge'&&!o.now)return false;const same=type==='move'?g.order==='move'&&gap(g.dest||q.c,a)<3.5||g.order==='hold'&&gap(q.c,a)<3:g.order===type&&(type!=='attack'&&type!=='charge'||g.target===a);if(same){st.job=job;if(o.prefer!==undefined)g.prefer=o.prefer;return true}if(!o.now&&war.time<st.lock)return false;if(g.form==='pike'&&type==='advance'){g.form='line'}
order(true,q.id,type,a);g.prefer=o.prefer||null;st.lock=war.time+(o.keep||A.keep);st.job=job;ai.changes=(ai.changes||0)+1;st.n=(st.n||0)+1;return true};
// never let the battle stall
if(war.time-war.lastHit>18&&war.time-(ai.woke||-99)>12){ai.woke=war.time;ai.plan='press';ai.planAt=war.time+20;for(const q of S)cmd(q,'attack',near(q.c,P).id,'front',{now:1,keep:8})}
const bows=S.filter(q=>q.k==='archery'),riders=P.filter(p=>p.k==='stable'),walls=P.filter(p=>p.k==='spear'&&(p.wall||!p.busy)),fronts=S.filter(q=>ai.job[q.id]==='front').sort((a,b)=>a.c[0]-b.c[0]),G=ai.ground,thin=v.lost>.4;
const brace=(q,r,guard)=>{const g=q.g,mid=openSpot((r.c[0]+guard[0]*2)/3,(r.c[1]+guard[1]*2)/3),face=Math.atan2(r.c[0]-q.c[0],r.c[1]-q.c[1]);if(gap(mid,q.c)>4.5&&gap(r.c,q.c)>8)return cmd(q,'move',mid,'guard');if(g.form!=='pike'||g.order!=='hold'||Math.abs(Math.atan2(Math.sin(face-g.face),Math.cos(face-g.face)))>.7){if(war.time<(q.st.turn||0))return;q.st.turn=war.time+1.6;g.order='hold';g.dest=null;g.x=q.c[0];g.z=q.c[1];g.face=face;g.form='pike';assign(g)}q.st.job='guard'};
// which of your squads suits this squad best: near, a type it is good against, and not already taken by two others
const prey=q=>{let b=null,bv=1e9;for(const p of P){let x=gap(p.c,q.c);if(ai.can('match'))x-=duel(q,p)*A.match[ai.skill]+(p.open&&ai.can('counter')?3:0);x+=S.filter(o=>o!==q&&o.g.prefer===p.id).length*3;if(q.g.prefer===p.id)x-=3;if(x<bv){bv=x;b=p}}return b};
const wear=(q,f)=>{if(q.g.form===f||q.g.loose||q.busy||war.time<(q.st.form||0)||!allowed(f,q.k))return;q.st.form=war.time+12;q.g.form=f;assign(q.g)};
// every soldier knows which of your squads his own squad is after; archers of a good commander shoot at the same one
const fav=(q,id)=>{for(const u of q.l)u.fav=id||null};
if(ai.can('match'))for(const q of S){let b=null,bv=1e9;const bow=q.k==='archery',far=bow?16:12;for(const p of P){const d=gap(p.c,q.c);if(d>far)continue;let x=d*(bow?.4:1)-(bow?(((F2.counter.archer||{})[p.l[0].type]||1)-1)*14:duel(q,p)*A.match[ai.skill]);if(bow&&bows.some(o=>gap(o.c,p.c)<6))x-=5;if(q.st.fav===p.id)x-=2;if(x<bv){bv=x;b=p}}q.st.fav=b&&b.id;fav(q,q.st.fav)}
// a volley, the same one you have: only when enough archers have a free shot
if(ai.can('volley')&&war.time>(ai.volleyAt||0)){let n=0;const l=[];for(const q of bows)for(const u of q.l){const t=u.near&&u.near.hp>0&&u.swing<0?u.near:null;if(t&&!mine.some(o=>o.type!=='archer'&&dist(u,o)<2.5))l.push([u,t])}if(l.length>2&&l.length>v.myBows*foes.length*.5){for(const [u,t] of l){u.face=Math.atan2(t.m.position.x-u.m.position.x,t.m.position.z-u.m.position.z);f2Arrow(u,t,u.d,{volley:true});u.wait=u.cd*1.5;u.swing=.9;u.done=true}ai.volleyAt=war.time+A.volley;ai.volleys=(ai.volleys||0)+1;foeSay(ai,'volley','🏹 Enemy volley!')}}
// the last men of a defensive commander stand back to back
if(ai.style==='defensive'&&ai.can('regroup')&&!ai.last&&foes.length<=14&&foes.length>=6&&v.ratio<.6&&!ai.amb){ai.last=war.time;ai.quiet=0;foeSay(ai,'last','⭕ The last ones stand in a circle!')}
if(ai.last){const c=ai.lastAt=ai.lastAt||centre(foes.filter(u=>u.type!=='archer').length?foes.filter(u=>u.type!=='archer'):foes);if(war.time-ai.last<25){if(!ai.ringed){ai.ringed=1;applyPlan(true,armyPlan(true,c[0],c[1],0,'circle'));for(const q of S)q.st.job='hold'}return}ai.last=0;ai.style='aggressive';ai.plan='press'}
for(const q of S){const job=ai.job[q.id],st=q.st,g=q.g;
// stuck: wants to go somewhere but has not moved for a while and fights nobody
if((g.order==='move'||g.order==='advance'||g.order==='attack')&&!q.l.some(u=>u.near)){if(!st.at||gap(st.at,q.c)>.8){st.at=q.c;st.since=war.time}else if(war.time-st.since>5){st.since=war.time;st.stuck=(st.stuck||0)+1;g.nav=null;for(const u of q.l)u.nav=null;if(g.form!=='line'&&g.form!=='pike')g.form='line';cmd(q,st.stuck%2?'attack':'advance',st.stuck%2?near(q.c,P).id:undefined,'front',{now:1,keep:5});if(job==='flank')ai.job[q.id]='front';continue}}else st.at=null;
// falling back once, when badly hurt and outnumbered, to stand behind friends for a moment
if(st.back){if(war.time<st.back)continue;st.back=0;st.lock=0;ai.job[q.id]=q.k==='stable'?'ride':'front'}
if(ai.can('regroup')&&!st.once&&job!=='bow'&&q.busy&&q.health<A.regroup.health&&S.length>2&&foes.length>9&&soldiers(q.c,6,mine)>soldiers(q.c,6,foes)*A.regroup.odds){const f=near(q.c,S.filter(o=>o!==q&&!o.busy&&gap(o.c,q.c)>5))||bows[0];if(f){const p=near(q.c,P),dx=f.c[0]-p.c[0],dz=f.c[1]-p.c[1],l=hyp(dx,dz)||1;st.once=1;st.back=war.time+A.regroup.rest;st.job='back';order(true,q.id,'retreat',openSpot(f.c[0]+dx/l*3,f.c[1]+dz/l*3));ai.changes++;foeSay(ai,'back','↩️ Beaten enemy '+foeName(q.id)+' fall back to regroup.');continue}}
if(job==='guard'){if(!bows.length||thin||war.time-ai.t0>A.guard&&ai.style!=='archer'){ai.job[q.id]='front';continue}const b=near(q.c,bows),t=near(b.c,P.filter(p=>p.k!=='archery'),A.threat);if(t){if(q.k==='spear'&&t.k==='stable'&&!(ai.can('rescue')&&(t.busy||gap(t.c,b.c)<4)))brace(q,t,b.c);else cmd(q,'attack',t.id,'guard',{now:t.busy&&g.order==='hold'});continue}const f=near(b.c,riders,20)||near(b.c,P),dx=f.c[0]-b.c[0],dz=f.c[1]-b.c[1],l=hyp(dx,dz)||1;cmd(q,'move',openSpot(b.c[0]+dx/l*3.8,b.c[1]+dz/l*3.8),'guard',{keep:4});continue}
if(job==='reserve'){const weak=fronts.find(o=>o.health<.5&&o.busy);if(thin||weak||war.time-ai.t0>30||closest<4&&near(q.c,P,5)){ai.job[q.id]='front';if(weak)foeSay(ai,'res','⏳ They send in their last squads.');continue}const f=near(q.c,fronts);if(f){const m=near(f.c,P),dx=f.c[0]-m.c[0],dz=f.c[1]-m.c[1],l=hyp(dx,dz)||1;cmd(q,'move',openSpot(f.c[0]+dx/l*5,f.c[1]+dz/l*5),'reserve',{keep:4})}continue}
if(job==='flank'){const aim=near(q.c,P.filter(p=>p.k==='archery'))||near(q.c,P),way=st.way=st.way||openSpot(ai.side*Math.min(18,6+Math.max(...P.map(p=>p.c[0]*ai.side))),Math.min(9,aim.c[1]-3)),t=war.time-(st.go||(st.go=war.time)),r=near(q.c,riders,9);
if(q.busy||r&&!r.busy){ai.job[q.id]='front';cmd(q,'advance',undefined,'front',{now:1});continue}
// the best commanders wait until the front lines have met, then strike from the side
const there=gap(q.c,way)<3.5||gap(q.c,aim.c)<8;if(t>A.flankMax||v.contact&&t>4&&gap(q.c,aim.c)<16||there&&(!ai.can('timing')||v.contact||t>A.flankMax-3)){ai.job[q.id]='front';cmd(q,'attack',aim.id,'flank',{now:1,keep:8});foeSay(ai,'hit','↪️ Attack from the '+foeSide(q.c[0])+'!');continue}
if(!there&&cmd(q,'move',way,'flank',{keep:5}))foeSay(ai,'flank','↪️ An enemy squad goes around your '+foeSide(ai.side)+' side!');continue}
if(job==='front'){const close=near(q.c,P,7),r=q.k==='spear'&&ai.can('brace')?near(q.c,riders,A.braceAt):null;
if(r&&r.busy&&ai.can('rescue')&&!q.busy&&gap(r.c,q.c)<11){cmd(q,'attack',r.id,'front',{keep:5});continue}
if(r&&!g.loose&&!r.busy){brace(q,r,q.c);foeSay(ai,'brace','🔱 Enemy pikemen turn to meet your riders.');continue}
if(g.form==='pike'&&!r&&(q.k!=='spear'||ai.plan==='press')){g.form='line';assign(g)}
// help archers in trouble
if(ai.can('guard')&&q.k!=='spear'&&!q.busy){const b=near(q.c,bows,13),t=b&&near(b.c,P.filter(p=>p.k!=='archery'),5.5);if(t){cmd(q,'attack',t.id,'guard',{keep:4});continue}}
if(ai.can('read')&&v.shot&&(q.k==='smith'||q.k==='heavy'))wear(q,'shield');
// the line has met: whoever stands near joins in instead of watching his neighbours fight
const help=ai.plan!=='press'&&!q.busy&&!close&&ai.can('join')?fronts.find(o=>o!==q&&o.busy&&gap(o.c,q.c)<A.join):null;
if(ai.plan!=='press'&&!q.busy&&!close&&!help){const i=fronts.indexOf(q),n=fronts.length,to=ai.plan==='shoot'&&bows.length?(b=>{const m=near(b.c,P),dx=m.c[0]-b.c[0],dz=m.c[1]-b.c[1],l=hyp(dx,dz)||1,o=(i-(n-1)/2)*7;return[b.c[0]+dx/l*4.5+dz/l*o,b.c[1]+dz/l*4.5-dx/l*o]})(bows[0]):G.spots?(f=>[f[0]+(Math.floor(i/G.spots.length))*3,f[1]-Math.floor(i/G.spots.length)*2.5])(G.spots[i%G.spots.length]):[G.mid[0]+(i-(n-1)/2)*7,G.mid[1]];cmd(q,'move',openSpot(...to),'hold',{keep:5});continue}
if(g.order==='attack'&&g.target&&living(false,g.target).length&&war.time<st.lock)continue;const p=prey(q);cmd(q,'advance',undefined,'front',{prefer:ai.can('counter')?p.id:null,now:!!close&&(g.order==='hold'||g.order==='move')});continue}
if(job==='bow'){const foot=mine.filter(m=>m.type!=='archer');let d=1e9;for(const m of foot){const x=gap(q.c,[m.m.position.x,m.m.position.z]);if(x<d)d=x}const mates=S.filter(o=>o.k!=='archery'&&!st.back),safe=mates.length?near(q.c,mates.filter(o=>gap(o.c,q.c)>3))||mates[0]:null;
if(g.order==='retreat'&&g.dest)continue;if(ai.can('brace')&&d<(ai.style==='archer'?6.5:4.8)&&safe&&war.time>(st.fled||0)){st.fled=war.time+11;const t=near(q.c,P.filter(p=>p.k!=='archery'))||P[0],dx=safe.c[0]-t.c[0],dz=safe.c[1]-t.c[1],l=hyp(dx,dz)||1,to=openSpot((q.c[0]+safe.c[0])/2+dx/l*5,(q.c[1]+safe.c[1])/2+dz/l*5);if(gap(to,t.c)>gap(q.c,t.c)+3){cmd(q,'retreat',to,'back',{now:1,keep:4});foeSay(ai,'bows','↩️ Enemy archers look for a safer place.');continue}}
const shooting=q.l.some(u=>u.near);if(!shooting&&ai.plan==='hold'&&!v.contact){cmd(q,'move',openSpot(...G.bows),'bow',{keep:5});continue}
if(!shooting){const lead=fronts.length?Math.min(...fronts.map(f=>gap(f.c,near(f.c,P).c))):0,own=near(q.c,P);
// archers never walk in front of their own line
if(fronts.length&&gap(q.c,own.c)<lead-1&&ai.can('guard')&&war.time-ai.t0<50)cmd(q,'hold',undefined,'bow');else cmd(q,'advance',undefined,'bow')}else if(g.order==='advance'||g.order==='attack'||g.order==='move')cmd(q,'hold',undefined,'bow',{keep:2});else st.job='bow';continue}
// ---- riders: look for an opening, charge, fall back, breathe, again ----
if(g.order==='charge'){st.job='charge';continue}if(ai.skill<2){cmd(q,'advance',undefined,'ride');continue}const ready=q.l.filter(u=>(u.chargeAt||0)<=war.time).length>q.l.length/2,early=ai.style==='cavalry'||ai.amb?3:ai.style==='aggressive'?7:12;
// once, at the start: ride around the side where fewer of your squads stand, and come from there
// not while your own riders are free to hit his archers in the meantime
const loose=riders.filter(r=>!r.busy).reduce((n,r)=>n+r.l.length,0);if(ready&&!st.round&&ai.can('ring')&&!q.busy&&ai.style!=='defensive'&&loose<=q.l.length*A.ringOdds){const bow=near(q.c,P.filter(p=>p.k==='archery')),W2=x=>P.reduce((a,p)=>a+Math.max(0,Math.min(1,p.c[0]*x/7))*p.l.length*(p.k==='archery'?.3:p.k==='spear'?2:1),0)+(q.c[0]*x<-3?12:0);if(!bow)st.round=1;else{if(!st.ringAt){st.ringAt=war.time;st.wing=W2(1)<=W2(-1)?1:-1}
const to=openSpot(st.wing*Math.min(20,9+Math.max(...P.map(p=>p.c[0]*st.wing))),Math.min(16,bow.c[1]+2)),danger=near(q.c,P.filter(p=>p.k!=='archery'),6);if(danger||gap(q.c,to)<4||gap(q.c,bow.c)<5||q.c[1]>bow.c[1]-1||war.time-st.ringAt>A.rideMax)st.round=1;else{if(cmd(q,'move',to,'flank',{keep:2})&&!ai.said?.ring){ai.quiet=0;foeSay(ai,'ring','↪️ Enemy riders go around your '+foeSide(st.wing)+' side!')}continue}}}
if(ready){st.pull=0;let best=null,bv=1e9;const lone=war.time-ai.t0>38;for(const p of P){if(p.k==='spear')continue;const d=gap(p.c,q.c);let x=d-(p.k==='archery'?9:0)-(p.busy?6:0)-(p.open?5:0)-(bows.some(b=>gap(b.c,p.c)<5)?6:0)-(ai.can('match')?duel(q,p)*A.rideDuel[ai.skill]:0);if(F2.terrain[terr(...p.c)]?.nocharge)x+=7;
// is there a pike wall next to the target or on the way?
const dx=p.c[0]-q.c[0],dz=p.c[1]-q.c[1],l2=dx*dx+dz*dz||1,risk=walls.some(w=>{if(gap(w.c,p.c)<4.5)return true;const t=((w.c[0]-q.c[0])*dx+(w.c[1]-q.c[1])*dz)/l2;return t>.1&&t<.95&&gap(w.c,[q.c[0]+dx*t,q.c[1]+dz*t])<3.5});if(risk)x+=ai.can('avoidPikes')?A.risk:4;if(x<bv){bv=x;best=p}}
const nerve=ai.style==='cavalry'?17:lone?40:ai.skill>2?12:14;if(best&&bv<nerve&&(war.time-ai.t0>early||v.contact||bv<0)){if(cmd(q,'charge',best.id,'charge',{now:1,keep:2}))foeSay(ai,'charge','💨 Enemy riders charge your '+(best.k==='archery'?'archers':F2.units[best.k].n.toLowerCase())+'!');continue}
if(lone&&!best)cmd(q,'attack',near(q.c,P).id,'front');else if(!q.busy){
// wait on the wing, out of reach, on the side where your army is thin
const w=st.wing=st.wing||(q.c[0]>=0?1:-1),m=centre(mine);if(near(q.c,P,6))cmd(q,'advance',undefined,'front');else cmd(q,'move',openSpot(w*16,Math.min(2,Math.max(-14,m[1]-14))),'ride',{keep:6});if(walls.length&&war.time-ai.t0>early)foeSay(ai,'wait','👀 Their riders look for a way around your pikes.')}else cmd(q,'advance',undefined,'front');continue}
// fall back only when the fight goes badly here: pikes all around, or clearly more of yours. Otherwise stay and win it
const here=mine.filter(u=>hyp(u.m.position.x-q.c[0],u.m.position.z-q.c[1])<5),spears=here.filter(u=>u.type==='pike').length;
if(!st.pull&&ai.can('pull')&&q.l.length>2&&foes.length>8&&(spears>q.l.length*(ai.can('peel')?.35:.6)||powOf(here)>powOf(foes.filter(u=>hyp(u.m.position.x-q.c[0],u.m.position.z-q.c[1])<5))*1.5)){st.pull=1;const p=near(q.c,P),dx=q.c[0]-p.c[0],dz=q.c[1]-p.c[1],l=hyp(dx,dz)||1;cmd(q,'retreat',openSpot(q.c[0]+dx/l*A.pull,q.c[1]+dz/l*A.pull),'back',{now:1,keep:3});continue}
if(!(g.order==='retreat'&&g.dest)&&near(q.c,P,4))cmd(q,'advance',undefined,'front')}}

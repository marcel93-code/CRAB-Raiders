// ===== COURAGE: squads waver, run and gather again. The same rules for both armies; all numbers are in F2.morale =====
F2.morale={start:88,min:20,waver:42,
// what costs courage: a fallen comrade (shared out over the squad), a blow from the side or from behind, a charge, a friendly squad that runs nearby, the fallen hero
loss:62,side:2.2,rear:4.5,charge:9,panic:9,panicR:9,heroDown:14,
// per second: many enemies around, quiet again, hero near, war cry; hero and cry also soften every loss
crowd:3,calm:4.5,hero:4,cry:7,heroR:8,brave:.6,cheer:7,
weak:.9,// a wavering squad hits a little weaker
give:.996,// measured: with this your chance to win is the same as before there was courage
run:5.5,runMax:10,far:10,speed:1.2,rally:58,rest:14,times:2,last:6};
const moPractice=practiceArmy;practiceArmy=function(){const r=moPractice();r.boost*=F2.morale.give;return r};const moEnemy=enemyArmy;enemyArmy=function(L){const r=moEnemy(L);r.boost*=F2.morale.give;return r};
const moOn=()=>f2On()&&war.started&&!war.over,moHas=g=>g&&g.k!=='ram'&&g.k!=='cannon',moRuns=g=>!!g&&g.run>0;
const moral=g=>g.mo===undefined?F2.morale.start:g.mo,moWaver=g=>moHas(g)&&!moRuns(g)&&moral(g)<F2.morale.waver;
const moHeroNear=(g,c)=>!g.foe&&rtHeroOk()&&hyp(war.god.m.position.x-c[0],war.god.m.position.z-c[1])<F2.morale.heroR;
function moLose(g,v){if(!moHas(g)||!moOn()||moRuns(g))return;if(g.brave)v*=F2.morale.brave;g.mo=Math.max(0,moral(g)-v)}
// ---- Blows: who hit whom, from where. Also counted for the report after the battle ----
const moStrike=f2Strike;f2Strike=function(a,t,opt={}){if(!moOn()||t.st||t.hp<=0)return moStrike(a,t,opt);const g=groupOf(t),q=groupOf(a),f=facing(a,t),d=a.d;if(q&&moWaver(q))a.d*=F2.morale.weak;try{moStrike(a,t,opt)}finally{a.d=d}
if(g){const n=g.n0||(g.n0=Math.max(1,gl(g).length)),M=F2.morale;if(opt.impact)moLose(g,M.charge*5/Math.max(5,n)*1.6);else if(!opt.arrow&&f<.4&&g.form!=='circle')moLose(g,(f<-.5?M.rear:M.side)*2.5/n);g.hitBy=q||g.hitBy}};
const moHurt=hurt;hurt=function(t,v,by,kind){const alive=t.hp>0,real=moHurt(t,v,by,kind);if(!war||!by||!alive||t.st||by.foe===t.foe)return real;const g=by.god||by.magic?null:groupOf(by);if(g){g.dmg=(g.dmg||0)+real;if(t.hp<=0)g.kills=(g.kills||0)+1}return real};
// ---- Four times a second: count the fallen, look around, waver, run, gather ----
const moMid=(l)=>{let x=0,z=0;for(const u of l){x+=u.m.position.x;z+=u.m.position.z}return[x/l.length,z/l.length]};
function moSay(g,t,bad){if(g.foe?!war.sqMaxF&&!war.defend:0)return;rtNews(t,bad?'bad':'good')}
const moName=g=>g.foe?'Enemy '+foeName(g.sq):sqName(g.sq);
// a place away from the enemy: towards your own side of the field, or towards the hero
function moWay(g,c,foes){let dx=0,dz=g.foe?-.7:.7;for(const u of foes){const a=c[0]-u.m.position.x,b=c[1]-u.m.position.z,d=hyp(a,b)||1;if(d<14){dx+=a/d/d*2;dz+=b/d/d*2}}const l=hyp(dx,dz)||1,m=F2.x-2.5,far=F2.morale.far;for(const turn of [0,.7,-.7,1.4,-1.4]){const sn=Math.sin(turn),cs=Math.cos(turn),x=c[0]+(dx*cs+dz*sn)/l*far,z=c[1]+(dz*cs-dx*sn)/l*far;if(Math.abs(x)<m&&Math.abs(z)<m&&!gridOf({foe:g.foe})[cell(x,z)])return[x,z]}return[Math.max(-m,Math.min(m,c[0]+dx/l*far)),Math.max(-m,Math.min(m,c[1]+dz/l*far))]}
function moBreak(g,c,l,foes){const M=F2.morale;g.run=war.time+M.run;g.runTo=war.time+M.runMax;g.broke=(g.broke||0)+1;g.was=g.foe?null:{o:g.order,t:g.target,fol:g.fol};g.fol=false;g.free=true;order(g.foe,g.sq,'retreat',moWay(g,c,foes));g.free=false;for(const u of l){u.mt=null;u.near=u.foeTg=null}
const ai=war.ai;if(g.foe&&ai&&ai.st){const q=ai.st[g.sq];if(q){q.back=g.runTo;q.job='back'}if(ai.job)ai.job[g.sq]=g.k==='archery'?'bow':g.k==='stable'?'ride':'front'}
if(g.hitBy&&g.hitBy.foe!==g.foe){const w=g.hitBy;w.routs=(w.routs||0)+1;w.mo=Math.min(100,moral(w)+M.cheer)}
// fear jumps to friends nearby
for(const o of Object.values(war.groups))if(o!==g&&o.foe===g.foe&&moHas(o)){const q=gl(o);if(q.length&&gap(moMid(q),c)<M.panicR)moLose(o,M.panic)}
war.stats.routs=war.stats.routs||{own:0,foe:0};war.stats.routs[g.foe?'foe':'own']++;fxRingAt(c[0],c[1],3,g.foe?'#ffe14a':'#ffffff',.6,false,.8,.5);moSay(g,'🏳️ '+moName(g)+' run away!',!g.foe)}
function moRally(g,l){const M=F2.morale;g.run=0;g.mo=Math.max(moral(g),M.rally);g.calm=war.time+M.rest;order(g.foe,g.sq,'hold');if(g.form==='custom')g.form='line';const c=moMid(l),w=g.was;g.was=null;
// your squad goes on with what it did before, so you do not have to look after it
if(w){if(w.fol)followHero([g.sq]);else if(w.o==='attack'&&w.t&&living(true,w.t).length)order(false,g.sq,'attack',w.t);else if(w.o==='advance'||w.o==='attack'||w.o==='charge')order(false,g.sq,'advance')}if(!g.foe){moSay(g,'🚩 '+moName(g)+' are back in line.');fxRingAt(c[0],c[1],2.4,'#7fe08a',.6,false,.9,.5)}const q=g.foe&&war.ai?.st?.[g.sq];if(q){q.back=war.time;q.lock=0}}
let moAt=0;function moStep(){if(war.time<moAt&&war.time>moAt-1)return;const M=F2.morale,dt=.25;moAt=war.time+dt;if(war.moHero===undefined)war.moHero=!!war.god;
if(war.moHero&&!rtHeroOk()){war.moHero=false;if(war.stats.heroFell===undefined){war.stats.heroFell=war.time;for(const g of Object.values(war.groups))if(!g.foe)moLose(g,M.heroDown)}}
const own=living(false),foes=living(true);
for(const g of Object.values(war.groups)){if(!moHas(g))continue;const l=gl(g);if(!l.length)continue;const n=l.length,them=g.foe?own:foes,mates=g.foe?foes:own,c=moMid(l);if(g.n0===undefined){g.n0=g.nw=n;g.mo=M.start}g.brave=moHeroNear(g,c)||l[0].cry>war.time;
if(n<g.nw){moLose(g,(g.nw-n)/g.n0*M.loss);g.nw=n}else if(n>g.nw){g.nw=n;g.n0=Math.max(g.n0,n)}
let near=0,back=0,close=99;for(const u of them){const d=hyp(u.m.position.x-c[0],u.m.position.z-c[1]);if(d<6.5)near++;if(d<close)close=d}for(const u of mates)if(hyp(u.m.position.x-c[0],u.m.position.z-c[1])<6.5)back++;
if(moRuns(g)){const hero=moHeroNear(g,c);if(g.order!=='retreat'&&war.time<g.run){g.free=true;order(g.foe,g.sq,'retreat',moWay(g,c,them));g.free=false}
if(war.time>=g.runTo||war.time>=g.run&&close>5||hero&&war.time>g.run-M.run+2)moRally(g,l);continue}
let v=0;if(near>back*1.5)v-=M.crowd;if(near<2)v+=M.calm;if(moHeroNear(g,c))v+=M.hero;if(l[0].cry>war.time)v+=M.cry;const top=60+40*n/g.n0;g.mo=Math.max(0,Math.min(Math.max(top,moral(g)),moral(g)+v*dt));if(g.mo>top)g.mo-=dt*2;
// a garrison and its besiegers waver but do not run; the last few stand their ground, and nobody runs more than twice
if(g.mo<=M.min){if(war.siege||mates.length<=M.last||(g.broke||0)>=M.times||war.time<(g.calm||0)||g.order==='charge'&&l.some(u=>u.charging))g.mo=Math.max(g.mo,M.min*.6);else moBreak(g,c,l,them)}}}
const moFight=fight;fight=function(dt){moFight(dt);if(moOn())moStep()};
// ---- Who runs does not listen ----
const moOrder=order;order=function(foe,k,type,a){const g=war.groups[(foe?'f':'m')+k];if(g&&moRuns(g)&&!g.free){/* your newest order counts as soon as they have gathered */if(!foe&&type!=='form')g.was={o:type,t:typeof a==='string'?a:null};return false}return moOrder(foe,k,type,a)};
const moGo=f2Go;f2Go=function(u,x,z,dt,speed){const g=u.god||u.magic?null:groupOf(u);return moGo(u,x,z,dt,g&&moRuns(g)?F2.morale.speed:speed)};

// ===== COMMAND: the hero takes orders like a squad, and squads can follow the hero =====
// ---- Hero orders (Commander mode): go there, or attack that squad. Without an order he stands and defends himself ----
const rtHeroOk=()=>!!(war&&war.god&&war.god.hp>0);
function heroOrder(type,a){if(!rtHeroOk())return false;const u=war.god;war.hOrd=type==='move'?{type,x:Math.max(-F2.x+1,Math.min(F2.x-1,a[0])),z:Math.max(-F2.x+1,Math.min(F2.x-1,a[1]))}:type==='attack'?{type,sq:a}:type==='retreat'?(()=>{const f=living(true),c=f.length?centre(f):[0,-20],p=u.m.position,l=hyp(p.x-c[0],p.z-c[1])||1;return{type:'move',back:1,x:Math.max(-F2.x+1,Math.min(F2.x-1,p.x+(p.x-c[0])/l*8)),z:Math.max(-F2.x+1,Math.min(F2.x-1,p.z+(p.z-c[1])/l*8))}})():null;u.nav=null;return true}
const rtNoJoy={x:0,y:0},rtJoy={x:0,y:0},rtNoKeys={};
const rtStep=heroStep2;heroStep2=function(u,dt){const o=war.hOrd,k=war.keys,j=war.joy;
// your own hand always counts more than an order
if(!war.over2){if(o&&(k.f||k.b||k.l||k.r||j&&hyp(j.x,j.y)>.15))war.hOrd=null;if(!war.hOrd)return rtStep(u,dt)}
let x,z,stop=.5;const p=u.m.position,q=war.hOrd;
if(q){if(q.type==='attack'){let t=null,bd=1e9;for(const f of war.foes)if(f.hp>0&&isT(f,q.sq)){const d=dist(u,f);if(d<bd){bd=d;t=f}}if(!t){war.hOrd=null;say('Your hero has beaten his target.')}else{x=t.m.position.x;z=t.m.position.z;stop=u.r*.85}}else{x=q.x;z=q.z}
if(x!==undefined){const d=hyp(x-p.x,z-p.z);if(d<=stop){if(q.type==='move')war.hOrd=null;x=undefined}}else if(war.hOrd&&q.type!=='attack')war.hOrd=null}
rtJoy.x=rtJoy.y=0;if(x!==undefined){const g=war.grid.own;if(!clearLine(g,p,[x,z])){if(!u.nav||war.time>(u.navT||0)){u.nav=route(g,p,[x,z]).path;u.navT=war.time+.8}while(u.nav.length>1&&hyp(u.nav[0][0]-p.x,u.nav[0][1]-p.z)<.7)u.nav.shift();if(u.nav.length)[x,z]=u.nav[0]}
const y=war.cyaw||0,sn=Math.sin(y),cs=Math.cos(y),dx=x-p.x,dz=z-p.z,l=hyp(dx,dz)||1;rtJoy.x=(cs*dx-sn*dz)/l;rtJoy.y=(sn*dx+cs*dz)/l}
const held=war.held;war.keys=rtNoKeys;war.joy=x===undefined?rtNoJoy:rtJoy;war.held=war.over2?null:held;try{rtStep(u,dt)}finally{war.keys=k;war.joy=j;war.held=held}};
// ---- "Follow me": the squads keep their ranks behind the hero and fight what they meet ----
const RTSPOT=[[-3.6,2.6],[3.6,2.6],[0,4.6],[-7,4.6],[7,4.6],[-3.6,7.2],[3.6,7.2],[0,9],[-8,8.6],[8,8.6]];
const rtOrder=order;order=function(foe,k,type,a){if(!foe){const g=war.groups['m'+k];if(g&&!g.keepFol)g.fol=false}return rtOrder(foe,k,type,a)};
const rtBack=archersBack;archersBack=function(g,l){g.keepFol=true;try{rtBack(g,l)}finally{g.keepFol=false}};
function followHero(ks){if(!rtHeroOk())return 0;let n=0;for(const k of ks){const g=war.groups['m'+k];if(!g||g.k==='ram'||g.k==='cannon')continue;if(moRuns(g)){g.was={fol:true};n++;continue}if(!order(false,k,'hold'))continue;g.fol=true;if(g.form==='circle'||g.form==='custom'){g.form='line';assign(g)}n++}war.folAt=0;return n}
function followStep(){if(war.time<(war.folAt||0))return;war.folAt=war.time+.35;const l=Object.values(war.groups).filter(g=>g.fol&&!g.foe&&gl(g).length);if(!l.length)return;if(!rtHeroOk()){for(const g of l){g.fol=false;g.dest=null}return}
const u=war.god,p=u.m.position;if(u.moved||war.folF===undefined){const a=u.face;war.folF=war.folF===undefined?a:war.folF+camWrap(a-war.folF)*.35}const f=war.folF,sn=Math.sin(f),cs=Math.cos(f);
// foot soldiers in front, archers behind them, riders on the sides
const rank=g=>g.k==='archery'?2:g.k==='stable'?1:0;l.sort((a,b)=>rank(a)-rank(b)||(a.sq<b.sq?-1:1));l.forEach((g,i)=>{const [ox,oz]=RTSPOT[i%RTSPOT.length],m=F2.x-1.5;if(g.order!=='hold')return;const x=Math.max(-m,Math.min(m,p.x+cs*ox-sn*oz)),z=Math.max(-m,Math.min(m,p.z-sn*ox-cs*oz));if(!g.dest||hyp(g.dest[0]-x,g.dest[1]-z)>.7){g.dest=[x,z];g.nav=null}if(Math.abs(camWrap(f-g.face))>.6&&!g.loose){g.face=f;assign(g)}})}
const rtFight=fight;fight=function(dt){if(f2On()&&war.started&&!war.over)followStep();rtFight(dt)};
// ---- One order for everything that is selected, or for the whole army ----
function rtCommand(type,a,army){const ks=army?squads():selected(),away=ks.filter(k=>moRuns(war.groups['m'+k])),h=!army&&war.selHero&&rtHeroOk();if(!ks.length&&!h)return say('Select a squad first.');war.pending=null;let done=0;if(ks.length&&away.length===ks.length&&!h){say('🏳️ They are running and do not listen. They gather in a moment, sooner when your hero is near.');return warUI()}
if(type==='follow'){if(!rtHeroOk())return say('Your hero is not on the field.');done=followHero(ks);if(done)say(army||war.sel==='all'?'🦸 Everybody follows your hero.':'🦸 '+selName()+' follow your hero.');else say('Your hero can’t follow himself. He tried. Select a squad.');rtMark(war.god.m.position.x,war.god.m.position.z,'follow')}
else{if(h)heroOrder(type,type==='charge'?a:a);if(h&&type==='charge')heroOrder(typeof a==='string'?'attack':'move',a);if(h&&type==='advance'){const t=nearest(war.foes,war.god.m.position.x,war.god.m.position.z,99);if(t)heroOrder('attack',t.sq||t.k)}
if(ks.length){const w=war.sel;if(army)war.sel='all';const who=selName();command(type,a);/* the panel and the field already show it: only problems need words */if($('msg').textContent.startsWith(who+': '))$('msg').textContent='';if(army)war.sel=w}else say(type==='move'?'🦸 Your hero is on his way.':type==='attack'||type==='charge'||type==='advance'?'🦸 Your hero attacks!':type==='retreat'?'🦸 Your hero falls back.':'🦸 Your hero stands his ground.')}
if(a&&typeof a!=='string')rtMark(a[0],a[1],type);warUI()}
const RTCOL={move:'#35d0ff',attack:'#ff4a35',charge:'#ff9a2e',follow:'#ffe14a',retreat:'#ffffff',hold:'#7fe08a',advance:'#7fe08a'};
function rtMark(x,z,type){fxRingAt(x,z,2.2,RTCOL[type]||'#fff',.5,false,.95,.5);fxRingAt(x,z,.9,RTCOL[type]||'#fff',.75,true,.8,.5)}

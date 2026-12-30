// ---- Pace (after Last War): an upgrade costs what a city earns while it is being built,
// about half from gathering and half from winning battles ----
var G_HOUR=[400,600,1000,1500,2000,2500];// a typical city's gathering per hour at each hall level
// every resource has one main job: wood lets the city grow, stone is for the castle and its walls, gold for the army and research
const PACE_MIX={castle:{stone:.55,wood:.2,food:.15,gold:.1},city:{wood:.6,stone:.15,food:.2,gold:.05},army:{gold:.3,wood:.35,stone:.15,food:.2},loot:{wood:.38,stone:.32,food:.19,gold:.11}};
function paceSplit(total,kind){const p=PACE_MIX[kind]||PACE_MIX.loot;
return Object.fromEntries(Object.entries(p).map(([r,v])=>[r,Math.round(total*v/10)*10]))}
function paceUp(h){// walls stay cheap, there are many of them
if(isW(h)||h.l<2){const c=Object.fromEntries(Object.entries(B[h.k].c).map(([r,v])=>[r,v*2**h.l]));c.food=(c.food||0)+10*2**(h.l-1);if(isW(h)&&h.l>=2)c.stone=(c.stone||0)+10*h.l;return c}
return paceSplit(2*G_HOUR[h.l]*upMs(h.l+1)/36e5,WARB.includes(h.k)||h.k==='school'||h.k==='siegeshop'||h.k==='altar'?'army':h.k.endsWith('tower')?'castle':'city')}
function paceHall(){const hl=s.hl||0;return hl?paceSplit(2*G_HOUR[hl]*hallMs(hl)/36e5,'castle'):{wood:100,stone:80,food:60,gold:50}}
const STORE_MIN=[400,1500,8000,20000,45000,45000],paceStore=store;store=r=>Math.max(paceStore(r),STORE_MIN[HL()]);
// battle income: hours of your own city's gathering, paid in full even when storage is full
function ecoLoot(hours){const own=s.huts.reduce((a,h)=>a+(B[h.k].get?rate(h)*3600:0),0),c=paceSplit(hours*Math.max(G_HOUR[HL()],own),'loot');
for(const r in c)s.res[r]=(s.res[r]||0)+c[r];return 'You got '+price(c)+'.'}
var lastLoot='';
const paceSiege=endSiege;endSiege=function(won){const gold=s.res.gold;paceSiege(won);if(won){s.res.gold=gold;lastLoot=ecoLoot(2)+' Plus one 1 hour speed-up.';s.boost1h=(s.boost1h||0)+1;say('🏆 Your city held! '+lastLoot);save()}};
// raids: at random moments, never more than twice a day, only once you have won your first battle
function raidDay(){const now=Date.now(),day=new Date(now).toDateString();if(s.raidPlan?.day===day)return s.raidPlan;
const late=new Date(now);late.setHours(23,0,0,0);const from=now+12e4,span=Math.max(72e5,late-from),x=Math.random(),n=x<.2?0:x<.6?1:2;
s.raidPlan={day,t:Array.from({length:n},()=>Math.round(from+Math.random()*span)).sort((a,b)=>a-b)};save();return s.raidPlan}
const paceRaid=raid;raid=function(dt){const now=Date.now();if(!s.raidAt){if((s.clevel||1)<=1){next=1e9;return paceRaid(dt)}const p=raidDay();
if(p.t.length&&p.t[0]<now-6e4)p.t=[now+6e4+Math.random()*24e4];// it came while the game was closed: it arrives shortly
next=p.t.length?(p.t[0]-now)/1000:1e9}
const had=s.raidAt;paceRaid(dt);if(!had&&s.raidAt){s.raidPlan?.t.shift();save()}};
// a chest every day
function dailyChest(){const day=new Date().toDateString();if(!s.hub||war||s.chest===day||(typeof jo!=='undefined'&&jo))return;s.chest=day;
s.boost=(s.boost||0)+3;s.boost1h=(s.boost1h||0)+1;const got=ecoLoot(1);save();celebrate('Daily chest',got,['⏩ 3 speed-ups of 5 minutes','⏩ 1 speed-up of 1 hour'])}
const paceDress=dressUp;let chestAt=0;dressUp=function(){paceDress();if(Date.now()-chestAt<1500)return;chestAt=Date.now();dailyChest()};


// =====================================================================================
// ===== CAMPAIGN: 3 chapters of 25 battles, castle sieges and siege crabs. The texts live in STORY =====
// All campaign balance lives in CAMP.
const CAMP={
size:[[1,10],[9,20],[10,20],[19,28],[20,30],[24,34],[25,36],[26,34],[49,44],[50,46],[51,42],[74,50],[75,50]],
boost:b=>.88+.0245*(b-1),
// castle sizes; q = extra strength of the walls, b = extra strength of the soldiers in chapter 1 / 2 / 3
castle:{gate:{w:8,d:6,z:-11,q:1,b:[1.12,1.35,1.4]},city:{w:8,d:6,z:-11,q:1,b:[1.05,1.45,1.5]},capital:{w:10,d:6,z:-11,q:1.12,b:[1.22,1.6,1.65]},keep:{w:12,d:8,z:-12,q:1.2,b:[1.35,1.7,1.75]}},
// a commander in the open: health compared to a heavy guard; until half of his army is gone he takes only this part of the damage
boss:{hp:2.2,royal:3.4,guarded:.25},gun:{hp:1100,def:20,d:95,cd:6,r:15,near:3.5},
fieldBoost:[.95,1.04,1.04],
hp:{gate:2600,wall:1900,tower:2600},hard:[0,1,1.5,2.1],
ram:{hp:3400,def:40,d:240,cd:1.7,v:2.1,r:2.7},cannon:{hp:2300,def:30,d:175,cd:4.2,v:2,r:13,splash:1.8},
maxRam:2,maxCannon:3,rulerHp:2.4,replays:5,
make:{ram:{cost:{wood:400,stone:200,food:200,gold:100},ms:2*36e5},cannon:{cost:{wood:800,stone:1200,gold:500},ms:4*36e5}}};
const bt=b=>b<=75?b:51+(b-76)%25,chOf=b=>Math.ceil(bt(b)/25),inCh=b=>(bt(b)-1)%25+1,isSiege=b=>!!STORY[bt(b)].siege,nowB=()=>s.clevel||1;
const foeCount=b0=>{const b=bt(b0),S=CAMP.size;for(let i=1;i<S.length;i++)if(b<=S[i][0]){const [a,n]=S[i-1],[c,m]=S[i];return Math.round(n+(m-n)*(b-a)/Math.max(1,c-a))}return 50};
const CHAP=[null,
{n:'The Broken Coast',folk:'Crabfolk',land:'The coast',i:'🦀',ground:['#e3cd8f','#cfc983','#d9c27e'],around:'#d9bd7c',sky:'#9fd3e6',foe:'#e59adf',rider:'Crab Riders',riderOne:'crab rider'},
{n:'The Wildwood War',folk:'Wood Elves',land:'The Great Forest',i:'🌲',ground:['#7fa552','#6f9a4c','#8aa85a'],around:'#5f8544',sky:'#a9cfae',foe:'#8fd08a',rider:'Deer Riders',riderOne:'deer rider'},
{n:'The Last Mountain',folk:'Dwarves',land:'The mountains',i:'🏔️',ground:['#b4cbe6','#c2d6ee','#a7b8c9'],around:'#93a7bd',sky:'#c4d8e8',foe:'#a9c4ff',rider:'Ram Riders',riderOne:'ram rider'}];
const bossOf=b=>{const id=storyOf(b).boss;return id?[BOSS[id][0],id]:null},battleName=b=>storyOf(b).n;
// ---- Who marches against you ----
const MIX={basic:{smith:.45,spear:.25,archery:.3},shore:{smith:.32,spear:.24,archery:.28,stable:.12,heavy:.04},riders:{stable:.42,smith:.24,archery:.2,spear:.14},archers:{archery:.5,spear:.25,smith:.25},pikes:{spear:.45,archery:.25,smith:.15,stable:.15},heavy:{heavy:.3,smith:.25,spear:.15,archery:.3},elite:{heavy:.18,smith:.24,spear:.18,archery:.22,stable:.18},
scouts:{archery:.45,smith:.25,stable:.3},wood:{archery:.35,smith:.21,spear:.18,stable:.22,heavy:.04},stone:{smith:.24,spear:.2,archery:.2,stable:.16,heavy:.2},siege:{archery:.4,smith:.26,spear:.18,stable:.06,heavy:.1}};
const mixWorth=m=>Object.entries(m).reduce((a,[k,f])=>a+f*worth(k),0);
// how clever the enemy commander is (1 to 5), and what he likes to do. It follows from who he brings.
const skillOf=b=>b<4?1:b<13?2:b<26?3:b<51?4:5,styleOf=b=>{const S=STORY[bt(b)],c=chOf(b);return S.style||{riders:'cavalry',archers:'archer',scouts:'archer',pikes:'defensive',elite:'tactical',basic:'aggressive',heavy:c===3?'defensive':'aggressive'}[S.mix]||['','aggressive','tactical','defensive'][c]};
enemyArmy=function(L){f2Seed=(L*7919+13)%2147483647;f2Rnd();const c=chOf(L),S=STORY[bt(L)],sg=S.siege,boost=CAMP.boost(L)*.96*(sg?CAMP.castle[sg].b[c-1]*(L>25?1.1:1):CAMP.fieldBoost[c-1]*F2.ai.give[skillOf(L)]),tier=L<4?1:L<13?2:3,mix={...MIX[sg?'siege':S.mix]};
if(L<8&&mix.heavy){mix.smith=(mix.smith||0)+mix.heavy;delete mix.heavy}
// an army of strong soldiers is smaller, so a battle is as hard as its number says
let n=foeCount(L);if(!sg)n=Math.round(n*Math.max(.7,Math.min(1.15,mixWorth(L<3?MIX.basic:c===1?MIX.shore:c===2?MIX.wood:MIX.stone)/mixWorth(mix))))-(S.guns||0)*3-(S.boss?2:0);
const list=[];for(const [k,f] of Object.entries(mix))for(let j=0;j<Math.round(n*f);j++)list.push(k);while(list.length<n)list.push('smith');list.length=n;
const forms=tier===1?['line']:tier===2?['line','shield','checker','pike']:['shield','pike','triplex','wedge','checker','flank','line'];return{list,boost,tier,skill:skillOf(L),style:styleOf(L),guns:S.guns||0,form:forms[Math.floor(f2Rnd()*forms.length)]}};
// ---- Battlefields ----
F2.max=50;F2.terrain.snow={n:'Deep snow',c:'#f3f8fb',speed:.62,nocharge:1};
for(const [k,n] of [['house','Houses'],['pillar','Pillars'],['well','Fountain'],['pond','Pond'],['forge','Forge'],['crystal','Crystals']])F2.terrain[k]={n,c:'#8d939b',block:1};
const FIELDS=[null,
[{n:'Wide beach',tip:'Open ground. Riders love it.',t:[['hill',-15,2,4],['rock',16,-3,2.2]]},{n:'Dunes',tip:'Archers shoot further from the dunes.',t:[['hill',-10,6,4.5],['hill',10,-7,4.5],['mud',9,7,2.5]]},{n:'Tidal inlet',tip:'You can cross the water in two places only.',river:[[-11,5],[10,5]],t:[['hill',0,11,3.5]]},{n:'Palm grove',tip:'Trees stop arrows. Riders too, the hard way.',t:[['forest',-10,1,4],['forest',11,-2,4],['mud',0,-1,2.6]]},{n:'Reef rocks',tip:'Narrow ways between rocks. Pikemen love them.',t:[['rock',-8,0,2.6],['rock',-13,1,2.6],['rock',8,0,2.6],['rock',13,-1,2.6],['hill',0,-12,3.5]]}],
[{n:'Forest clearing',tip:'Deer Riders are fast: keep Pikemen near your archers.',t:[['forest',-17,3,4.5],['forest',17,-3,4.5],['forest',-15,-9,3.5]]},{n:'Dense woods',tip:'Hard to hit anybody between the trees.',t:[['forest',-8,2,4],['forest',9,-1,4.5],['forest',-18,-7,4],['forest',18,8,4]]},{n:'Marsh',tip:'Mud. Everybody is slow, nobody can charge.',t:[['mud',-7,2,4],['mud',8,-2,4],['forest',-17,-3,4],['forest',18,4,3.5]]},{n:'Forest stream',tip:'Hold the fords.',river:[[-9,5],[12,5]],t:[['forest',-18,8,3.5],['forest',18,-9,4]]},{n:'Old hill',tip:'Their archers love this hill. Take it away from them.',t:[['hill',0,-9,5],['forest',-13,1,4],['forest',13,2,4]]}],
[{n:'Snowfield',tip:'Deep snow. Everybody is slow.',t:[['snow',-9,1,4.5],['snow',10,-2,4.5],['rock',0,-1,1.8]]},{n:'Rocky pass',tip:'Narrow ways. Pikemen can block them.',t:[['rock',-8,0,3],['rock',-14,1,3],['rock',8,0,3],['rock',14,-1,3],['snow',0,0,2.6]]},{n:'High ridge',tip:'Take the hills first.',t:[['hill',-11,3,5],['hill',11,-5,5],['snow',0,-3,3]]},{n:'Frozen river',tip:'Two bridges of ice cross the river.',river:[[-10,5],[11,5]],t:[['rock',0,8,2],['hill',0,-12,3.5]]},{n:'Stone giants',tip:'Rocks everywhere. Big squads fall apart here.',t:[['rock',-6,3,2],['rock',6,-3,2],['rock',-15,-4,2.6],['rock',15,4,2.6],['snow',12,-9,3.5]]},{n:'Stone bridge',tip:'One bridge. Everybody meets in the middle.',river:[[0,11]],t:[['snow',-14,9,3.5],['snow',14,-10,3.5]]}]];
// fights inside the capitals
const INNER={street:{tip:'Narrow streets. Pikemen can block them.',t:[['house',-16,-4,2.3],['house',-15.5,2,2.3],['house',16,-4,2.3],['house',15.5,2,2.3],['house',-6.5,-1.5,2.1],['house',6.5,-1.5,2.1]]},
square:{tip:'Cannons like crowds. Spread out and get to them fast.',t:[['well',0,0,1.9],['house',-17,1,2.3],['house',17,1,2.3],['house',-18,-7,2.3],['house',18,-7,2.3]]},
yard:{tip:'A lot of room. Riders will use it.',t:[['pillar',-14,-3,1],['pillar',14,-3,1],['pillar',-14,4,1],['pillar',14,4,1]]},
hall:{tip:'Big squads fall apart between the pillars.',t:[-12,-6,0,6].flatMap(z=>[['pillar',-9,z,1],['pillar',9,z,1]])},
garden:{tip:'Trees and ponds. No room for riders.',t:[['forest',-14,-1,3.6],['forest',14,-1,3.6],['pond',0,0,2.6],['forest',-7,-9,2.4],['forest',7,-9,2.4]]},
foundry:{tip:'Walk around the fires. It is a good idea in general.',t:[['forge',-8,0,1.8],['forge',8,0,1.8],['forge',-17,-6,1.8],['forge',17,-6,1.8]]},
cave:{tip:'Narrow tunnels. Mind your head.',t:[['rock',-8,-1,2.8],['rock',-14,0,3],['rock',8,-1,2.8],['rock',14,0,3],['crystal',0,-2,1.2],['crystal',-4,3,1]]}};
const campMap=b=>{const c=chOf(b),sg=isSiege(b),S=STORY[bt(b)],base=S.in?INNER[S.in]:sg?{tip:'Break the gate with your ram crab, then defeat '+bossOf(b)[0]+'.',t:c===1?[['hill',-17,5,3]]:c===2?[['forest',-17,6,4],['forest',18,5,3.5]]:[['snow',-15,6,4],['rock',18,6,2.2]]}:FIELDS[c][S.f||0];return{...base,n:'Battle '+b+' · '+battleName(b),ground:S.in==='garden'?'#86b85a':S.in?FLOOR[c]:CHAP[c].ground[b%3]}};
const FLOOR=[null,'#d8c398','#a5814f','#7d8792'];
// ---- Deer and rams ----
let mountTheme=1;
const campMount=mount;mount=function(p,m){if(mountTheme===1)return campMount(p,m);const deer=mountTheme===2,g=new T.Group(),C=deer?'#a5713f':'#eceae4',D=deer?'#6b4526':'#b9b4a8',H0=deer?'#d9c7a0':'#5d564c';g.position.y=-.45;g.userData.mount=true;p.add(g);
add(g,'ball',C,0,.66,0,.62,.6,1.35);add(g,'box',D,0,.94,-.02,.5,.08,.6);add(g,'cyl',C,0,1,.62,.26,.66).rotation.x=.5;add(g,'box',C,0,1.32,.88,.28,.28,.5);add(g,'box',D,0,1.26,1.14,.2,.18,.14);add(g,'ball',deer?'#fff3e0':C,0,.78,-.72,.24,.26,.24);
for(const n of [-1,1]){add(g,'ball','#1c1c1c',n*.15,1.38,.98,.06,.07,.06);if(deer){add(g,'cyl',H0,n*.2,1.72,.78,.06,.62).rotation.z=-n*.5;add(g,'cyl',H0,n*.42,1.86,.8,.05,.36).rotation.z=n*.4;add(g,'cyl',H0,n*.2,1.78,.95,.05,.34).rotation.x=.7}else{for(let i=0;i<5;i++){const a=i*.95-.5;add(g,'ball',H0,n*(.2+i*.035),1.42+Math.cos(a)*.21,.72-Math.sin(a)*.23,.2-i*.022)}if(n>0)add(g,'box','#a8713a',0,1.5,.98,.2,.16,.2)}
for(const z of [-.42,.42]){const l=new T.Group();l.position.set(n*.2,.48,z);g.add(l);add(l,'box',C,0,-.2,0,.13,.42,.14);add(l,'box',D,0,-.42,.02,.14,.1,.18);l.k=n*(z>0?1:-1);m.legs.push(l)}}};
// ---- Scenery around the field: sea, woods or peaks ----
function scenery2(c,b){let sd=b*131+7;const r=()=>(sd=sd*16807%2147483647)/2147483647,put=(t,col,x,y,z,w,h,d)=>add(extraSc,t,col,x,y,z,w,h,d),S=STORY[bt(b)];if(S.in)return insideScene(c,S.in,r,put);
if(c===1){put('box','#2f9fc4',0,-.02,-42,120,.12,22);for(let i=0;i<9;i++)put('box','#e8fbff',r()*70-35,.06,-31.2-r()*4,4+r()*5,.04,.3);for(let i=0;i<12;i++){const n=i%2?1:-1,x=n*(28+r()*8),z=r()*44-22;mdl(extraSc,['palmA','palmB','palmC'][i%3],x,0,z,1.05+r()*.4,r()*6)}}
if(c===2)for(let i=0;i<46;i++){const a=i*2.4,d=29+r()*11,x=Math.cos(a)*d*1.15,z=Math.sin(a)*d,h=3+r()*3;put('cyl','#5a3b22',x,.6,z,.4,1.4);put('cone',i%3?'#2f6b3a':'#3f7f45',x,1+h/2,z,2.4+r(),h);put('cone','#4a8f50',x,1.6+h*.75,z,1.6,h*.6)}
if(c===3)for(let i=0;i<20;i++){const a=i*.42+3.3,d=36+r()*8,x=Math.cos(a)*d*1.1,z=Math.sin(a)*d*(z0=>z0)(1),h=9+r()*12,w=9+r()*7;put('cone',i%2?'#7f8a94':'#929ca5',x,h/2-.5,z,w,h);put('cone','#f7fbff',x,h*.84-.5,z,w*.36,h*.36)}
if(S.land)landmark(S.land,c,r,put)}
// ---- Castles ----
const inCastle=p=>{const c=war.siege;return !!c&&Math.abs(p.x)<c.w-.4&&p.z<c.front-.4&&p.z>c.back+.4};
function foeSt(k,x,z,model,hp,tall,extra){const o=unit({k,st:'s',foe:true,d:0,cd:2,def:0,type:'',...extra},model,x,z,hp,tall);o.bar.visible=false;war.st.push(o);return o}
function buildCastle(b){const ch=chOf(b),size=STORY[bt(b)].siege,C=CAMP.castle[size],hard=CAMP.hard[ch]*C.q,c=war.siege={...C,ch,x:0,front:C.z+C.d,back:C.z-C.d},perch=[],top=wallTopOf({l:ch})+.12;
const wallP=(x,z)=>{const m=building('wall');m.userData.h={l:ch};const o=foeSt('ewall',x,z,m,CAMP.hp.wall*hard,3);perch.push({o,x,z,y:top});return o};
const tower=(x,z)=>foeSt('etower',x,z,building('tower'),CAMP.hp.tower*hard,5,{ed:20*CAMP.boost(b),r:11,et:1+Math.random()});
for(let x=-c.w;x<=c.w;x+=2){const corner=Math.abs(x)===c.w;if(corner){tower(x,c.front);tower(x,c.back);continue}wallP(x,c.back);if(Math.abs(x)<=2){const m=building('gatewall');gateLook(m,Math.sign(x));const o=foeSt('egate',x,c.front,m,CAMP.hp.gate*hard,4);perch.push({o,x,z:c.front,y:3.05,late:1})}else if(size==='keep'&&Math.abs(x)===6)tower(x,c.front);else wallP(x,c.front)}
for(let z=c.back+2;z<c.front;z+=2)for(const x of [-c.w,c.w])wallP(x,z);
const keep=building('hub');foeSt('hall',0,c.back+3.4,keep,1e9,8);for(const n of [-1,1]){const h=building('house');foeSt('ehouse',n*(c.w-2.6),c.back+2.8,h,1e9,4)}
link(war.st.filter(o=>isFort(o.k)||o.k==='egate').map(o=>({k:o.k==='egate'?'gatewall':o.k==='ewall'?'wall':'tower',x:o.m.position.x,z:o.m.position.z,m:o.m})));for(const o of war.st){if(o.k==='egate')o.m.rotation.y=0;if(o.k==='ewall')wallColour({k:'wall',l:2},o.m);if(o.k==='etower'||o.k==='hall'||o.k==='ehouse')try{squash(o.m,[o.bar,...flags])}catch(e){}paint(o.m,ch,o.k==='hall')}
c.perch=perch.sort((p,q)=>(q.z+(q.late?-3:0)-Math.abs(q.x)*.05)-(p.z+(p.late?-3:0)-Math.abs(p.x)*.05))}
const campGrids=f2Grids;f2Grids=function(){campGrids();if(war.siege)war.grid={own:war.grid.foe,foe:war.grid.foe.slice()}};
function garrison(b){const cfg=enemyArmy(b),c=war.siege,ch=c.ch,cnt={};for(const k of cfg.list)cnt[k]=(cnt[k]||0)+1;
// archers on the wall: two on every piece at the front, then the gate, then the sides
const seats=[];for(const p of c.perch){if(p.z===c.front&&!p.late){seats.push({...p,x:p.x-.5},{...p,x:p.x+.5})}else seats.push(p)}
for(let i=0;i<(cnt.archery||0);i++){const u=themeFoe(f2Unit('archery',true,0,c.z,cfg.boost),ch),p=seats[i];war.foes.push(u);u.placed=true;if(p){u.perch=p.o;u.elev=p.y;u.r=12+(ch===2?1:0);u.m.position.set(p.x,p.y,p.z);u.face=0}else{const [x,z]=freeSpot(u,i%7-3,c.z);u.m.position.set(x,0,z)}}
const cols=Math.floor((2*c.w-4)/1.4);let j=0;for(const k of ['spear','smith','heavy','stable'])for(let i=0;i<(cnt[k]||0);i++,j++){const u=themeFoe(f2Unit(k,true,0,c.z,cfg.boost),ch),[x,z]=freeSpot(u,(j%cols-(cols-1)/2)*1.4,c.front-2.6-Math.floor(j/cols)*1.3);u.m.position.set(x,0,z);war.foes.push(u)}
for(const k of F2K)if(war.foes.some(u=>u.k===k&&!u.perch)){const g=makeGroup(true,k);if(g){g.form='custom';assign(g)}}
const R=bossOf(b),u=themeFoe(f2Unit('heavy',true,0,c.back+6.4,cfg.boost*1.15),ch,R[1]);u.hp*=CAMP.rulerHp;u.max=u.hp;u.ruler=true;u.n=R[0];u.home=[0,c.back+6.4];u.r=2.4;u.placed=true;u.m.scale.multiplyScalar(1.3);u.m.position.set(0,0,c.back+6.4);war.foes.push(war.ruler=u);
war.ai={tier:cfg.tier,at:0,phase:'siege'}}
// ---- Siege crabs ----
const SG=()=>s.sg||(s.sg={ram:0,cannon:0,bram:0,bcannon:0,job:null}),shopLvl=()=>Math.max(0,...s.huts.filter(h=>h.k==='siegeshop'&&!h.build&&!h.dmg).map(h=>h.l||1)),siegeReady=()=>SG().ram+SG().cannon>0;
F2K.push('ram','cannon');
F2.units.ram={n:'Ram crabs',one:'ram crab',i:'🐏',type:'siege',hp:CAMP.ram.hp,atk:3,def:40,cd:2,v:2.1,r:2.7,block:0};
F2.units.cannon={n:'Cannon crabs',one:'cannon crab',i:'💣',type:'siege',hp:CAMP.cannon.hp,atk:6,def:30,cd:4,v:2,r:13,block:0};
F2.charge.mult.siege=1;
function siegeCrab(k){const g=new T.Group();sc.add(g);const c=bigCrab(g,0,0,0,k==='ram'?1.75:1.95),W='#8a5a30',D='#5a3b1c',M='#4b5058';g.legs=c.legs;g.claws=c.claws;
if(k==='ram'){for(const x of [-.75,.75])for(const z of [-1,.9])add(g,'cyl',D,x,1.9,z,.14,1.5);add(g,'box',W,-.5,2.85,0,1.3,.14,2.7).rotation.z=.5;add(g,'box',W,.5,2.85,0,1.3,.14,2.7).rotation.z=-.5;for(const z of [-.8,0,.8])for(const n of [-1,1])add(g,'box','#d8b24a',n*.5,2.94,z,1.1,.05,.12).rotation.z=-n*.5;
const log=new T.Group();log.position.set(0,1.75,.4);g.add(log);add(log,'cyl',W,0,0,0,.5,3.4).rotation.x=1.57;for(const z of [-.9,.5])add(log,'cyl',M,0,0,z,.58,.18).rotation.x=1.57;add(log,'cone',M,0,0,2,.7,.9).rotation.x=1.57;for(const n of [-1,1])add(log,'cone','#e8e0cc',n*.38,.1,1.6,.18,.6).rotation.z=-n*1.1;g.log=log}
else{add(g,'box',W,0,1.62,0,1.7,.24,2);for(const n of [-1,1]){add(g,'box',D,n*.86,1.86,0,.12,.4,2.05);for(const z of [-.5,.5]){add(g,'cyl',M,n*1.2,1.92,z,.36,1.25).rotation.z=1.57;add(g,'cyl','#2b2e33',n*1.8,1.92,z,.44,.16).rotation.z=1.57;add(g,'cyl',D,n*.95,1.74,z,.4,.14).rotation.z=1.57}}
for(let i=0;i<4;i++)add(g,'ball','#2b2e33',(i%2-.5)*.4,1.92,(i>1?1:-1)*.2,.34,.34);add(g,'cyl',D,0,2.6,-.85,.09,2);add(g,'box','#c0392b',.42,3.25,-.85,.8,.5,.05)}
return g}
const campUnit=f2Unit;f2Unit=function(k,foe,x,z,boost){if(k!=='ram'&&k!=='cannon')return campUnit(k,foe,x,z,boost);const S=CAMP[k],q=1+.15*Math.max(0,shopLvl()-1),u=unit({k,foe,siege:true,type:'siege',n:F2.units[k].one,d:S.d*q,def:S.def,cd:S.cd,v:S.v,r:S.r,bl:0},siegeCrab(k),x,z,S.hp*q,3.8);Object.assign(u,{stun:0,form:'line',think:0,cdt:1,lunge:0,v0:S.v});return u};
const campCounts=armyCounts;armyCounts=function(){const n=campCounts();if(war.camp){n.ram=war.siege?Math.min(CAMP.maxRam,SG().ram):0;n.cannon=Math.min(CAMP.maxCannon,SG().cannon)}else n.ram=n.cannon=0;return n};
const campAssign=assign;assign=function(g){if(g.k!=='ram'&&g.k!=='cannon')return campAssign(g);const l=living(g.foe,g.k);l.forEach((u,i)=>{u.off=[g.k==='ram'?(i-(l.length-1)/2)*4:(i%2?1:-1)*(6.5+Math.floor(i/2)*4.5),0];u.form='line'})};
const campPlan=armyPlan;armyPlan=function(foe,cx2,cz2,face,form){const out=campPlan(foe,cx2,cz2,face,form),at=oz=>[cx2+Math.sin(face)*oz,cz2+Math.cos(face)*oz];for(const [k,oz] of [['ram',war.siege?4.2:3.5],['cannon',war.siege?-6.5:-7.5]])if(living(foe,k).length){const [x,z]=at(oz);out[k]={x,z,face,form:'line'}}return out};
const stHit=(o,v)=>{if(o.hp<=0||o.hp>1e8)return;o.hp-=v;war.lastHit=war.time;o.bar.visible=true;o.bar.scale.x=Math.max(.01,2*o.hp/o.max);const p=o.m.position;puff(p.x+Math.random()-.5,1.4,p.z+.6,'#c2a366',5,.4);sfx('thud');floater(o,Math.round(v),'special');if(o.hp<=0&&war.siege)siegeFall()};
const stLive=()=>war.st.filter(o=>o.hp>0&&o.hp<1e8);
function siegeTarget(u){const p=u.m.position,near=(l,w)=>l.map(o=>[dist(u,o)+(w?w(o):0),o]).sort((a,b)=>a[0]-b[0])[0]?.[1];
if(u.k==='ram')return war.siege&&!war.gateDown?near(war.st.filter(o=>o.k==='egate'&&o.hp>0)):null;
if(war.siege&&!war.breach)return near(stLive().filter(o=>o.m.position.z>war.siege.front-1),o=>o.k==='etower'?4:0);
return near(war.foes.filter(o=>o.hp>0))||(war.siege?near(stLive()):null)}
function siegeStep(u,dt){u.moved=false;u.swing=-1;if(u.stun>0){u.stun-=dt;return}u.cdt-=dt;u.lunge=Math.max(0,u.lunge-dt);if(u.m.log)u.m.log.position.z=.4+Math.sin(Math.min(1,u.lunge/.5)*Math.PI)*.9;
const g=groupOf(u);if(!g)return;const p=u.m.position;if(g.order==='move'||g.order==='retreat'){const [x,z]=world(g,u.off||[0,0]);if(hyp(x-p.x,z-p.z)>.5)f2Go(u,x,z,dt);return}
const t=siegeTarget(u);if(!t)return;const q=t.m.position,d=dist(u,t),a=Math.atan2(q.x-p.x,q.z-p.z);
if(d<=u.r){if(u.k==='ram'){u.face=a;if(u.cdt<=0){u.cdt=u.cd;u.lunge=.5;stHit(t,u.d*(.9+Math.random()*.2));war.shake=Math.max(war.shake||0,.2)}}
else{u.side=u.side||(Math.sin(a-u.face)>=0?1:-1);u.face=a-u.side*Math.PI/2;if(u.cdt<=0){u.cdt=u.cd;u.side=0;for(const n of [-1,1])ballShot(u,t,n)}}return}
if(g.order!=='hold')f2Go(u,q.x,q.z,dt)}
function ballShot(u,t,n){const p=u.m.position,q=t.m.position,m=add(sc2,'ball','#2b2e33',p.x,2,p.z,.5,.5),x=q.x+(Math.random()-.5)*(t.st?.4:1.4),z=q.z+(Math.random()-.5)*(t.st?.4:1.4);puff(p.x+(q.x-p.x)*.12,2,p.z+(q.z-p.z)*.12,'#e8e4da',5,.6);sfx('thud');(war.balls=war.balls||[]).push({m,sx:p.x+Math.cos(u.face)*n*.4,sz:p.z,x,z,t:0,dur:Math.max(.35,hyp(x-p.x,z-p.z)/15),d:u.d,o:t.st?t:null,u})}
function ballTick(dt){const l=war.balls||[];for(let i=l.length-1;i>=0;i--){const b=l[i];b.t+=dt;const f=Math.min(1,b.t/b.dur);b.m.position.set(b.sx+(b.x-b.sx)*f,2-f+Math.sin(Math.PI*f)*3,b.sz+(b.z-b.sz)*f);if(f<1)continue;if(b.o)stHit(b.o,b.d);for(const o of around2(b.u.foe?war.mine:war.foes,b.x,b.z,CAMP.cannon.splash)){hurt(o,b.d*(b.o?.25:.6)*100/(100+(o.def||0)),b.u,'special');o.stun=Math.max(o.stun,.3)}puff(b.x,.8,b.z,'#ff9a3d',10,.7);puff(b.x,.5,b.z,'#6b5a48',5,.6);sc2.remove(b.m);l.splice(i,1)}}
// a commander stays behind his soldiers until half of them are gone, then he comes himself
const bossGuarded=()=>!!war.bossAt&&war.foes.filter(u=>u.hp>0&&!u.ruler).length>war.bossAt,rulerFree=()=>war.siege?war.breach&&war.foes.length<=4:!bossGuarded();
function fieldBoss(b,cfg){const c=chOf(b),R=bossOf(b),royal=R[1]==='kragmor'||R[1]==='vaelthorn'||R[1]==='thargrim',u=themeFoe(f2Unit('heavy',true,0,-18.5,cfg.boost*1.15),c,R[1]);u.hp*=royal?CAMP.boss.royal:CAMP.boss.hp;u.max=u.hp;u.ruler=true;u.n=R[0];u.home=[0,-18.5];u.r=2.4;u.placed=true;u.m.position.set(0,f2Height(0,-18.5),-18.5);u.m.scale.multiplyScalar(royal?1.45:1.28);u.face=0;war.bossAt=Math.floor(war.foes.length/2);war.foes.push(war.ruler=u)}
// ---- Enemy cannons: they stand still, shoot far and can be attacked like soldiers ----
F2.units.gun={n:'Cannons',one:'cannon',i:'💣',type:'siege',hp:CAMP.gun.hp,atk:6,def:25,cd:5,v:0,r:16,block:0};
function gunModel(c){const g=new T.Group();sc.add(g);g.legs=[];const M=['','#b5803a','#5a4a30','#4b5058'][c];add(g,'cyl','#8d7a5c',0,.12,0,2.6,.24);add(g,'box','#6b4222',0,.55,0,1.1,.5,1.7);for(const n of [-1,1]){const w=add(g,'cyl','#4a2f18',n*.68,.55,.1,1.1,.18);w.rotation.z=1.57}add(g,'cyl',M,0,1.15,.55,.75,2.5).rotation.x=1.4;add(g,'cyl','#2b2e33',0,1.36,1.8,.86,.25).rotation.x=1.4;add(g,'ball',M,0,.95,-.75,.8,.8);try{squash(g,[])}catch(e){}return g}
function addGuns(b,cfg){for(let i=0;i<cfg.guns;i++){const x=(i-(cfg.guns-1)/2)*8,z=i%2?-7:-9,G=CAMP.gun,u=unit({k:'gun',foe:true,gun:true,type:'siege',n:'cannon',d:G.d*cfg.boost,def:G.def,cd:G.cd,v:0,r:G.r,bl:0},gunModel(chOf(b)),x,z,G.hp*cfg.boost,2.8);Object.assign(u,{stun:0,form:'line',think:0,cdt:3+i,home:[x,z],placed:true});war.foes.push(u)}}
function gunStep(u,dt){u.moved=false;u.swing=-1;const p=u.m.position;p.x=u.home[0];p.z=u.home[1];if(u.stun>0){u.stun-=dt;return}u.cdt-=dt;if((u.think-=dt)<=0){u.think=.4;u.near=war.mine.filter(o=>o.hp>0&&dist(u,o)<=u.r&&dist(u,o)>CAMP.gun.near).sort((a,q)=>dist(u,a)-dist(u,q))[0]}const t=u.near&&u.near.hp>0?u.near:null;if(!t)return;u.face=Math.atan2(t.m.position.x-p.x,t.m.position.z-p.z);if(u.cdt<=0){u.cdt=u.cd;ballShot(u,t,0)}}
// ---- Rules of a siege: only siege crabs hurt walls, soldiers wait for the opening ----
const campPick=pick;pick=function(u,list,max){if(war.siege){const open=war.breach;if(!u.foe){if(!open)list=list.filter(o=>!o.ruler&&(u.type==='archer'&&o.perch||!inCastle(o.m.position)));if(u.type!=='archer')list=list.filter(o=>!o.perch)}else if(!open&&!u.perch)list=list.filter(o=>inCastle(o.m.position))}return campPick(u,list,max)};
const campHurt=hurt;hurt=function(t,v,by,kind){if(war.siege&&t.ruler&&!war.breach){if(kind)floater(t,'Safe behind the walls','normal');return 0}if(t.ruler&&!war.siege&&bossGuarded()){v*=CAMP.boss.guarded;if(kind)floater(t,'Guarded','normal')}if(by&&by.type==='archer'){if(t.perch)v*=.55;if(t.siege)v*=.3}if(t.siege&&by&&by.st)v*=.5;return campHurt(t,v,by,kind)};
const campCast=cast2;cast2=function(k,quiet){if(war&&war.siege&&!war.breach&&war.god&&(k==='blink'||k==='summon')){const [x,z]=aimPoint2(F2.spell[k].range||0);if(z<war.siege.front+.5){if(!quiet)say('The walls are in the way. Break them first.');return false}}return campCast(k,quiet)};
const campStep=soldierStep;soldierStep=function(u,dt,them){if(u.gun)return gunStep(u,dt);if(u.siege)return siegeStep(u,dt);if(u.ally)return allyStep(u,dt,them);if(!u.perch&&!u.ruler)return campStep(u,dt,them);
u.moved=false;if(u.stun>0){u.stun-=dt;return}if(u.swing>=0)return;if((u.think-=dt)<=0){u.think=.3;u.near=pick(u,them,u.ruler?(rulerFree()?60:9):u.r)}const t=u.near&&u.near.hp>0?u.near:null;
if(u.perch){if(t&&dist(u,t)<=u.r+.3)swing(u,t);return}
const p=u.m.position,[hx,hz]=u.home;if(t&&(!war.siege||war.breach)&&hyp(t.m.position.x-hx,t.m.position.z-hz)<(rulerFree()?60:8)){if(dist(u,t)<=u.r+.1)swing(u,t);else f2Go(u,t.m.position.x,t.m.position.z,dt)}else if(hyp(hx-p.x,hz-p.z)>.6)f2Go(u,hx,hz,dt);else u.face=0};
const campGroup=groupStep;groupStep=function(g,dt){if(g.k==='ram'||g.k==='cannon'){const l=living(g.foe,g.k);if(!l.length)return;if(g.order!=='move'&&g.order!=='retreat'){g.x=l.reduce((a,u)=>a+u.m.position.x/l.length,0);g.z=l.reduce((a,u)=>a+u.m.position.z/l.length,0);return}}
if(war.siege&&!war.breach&&!g.foe&&g.order==='advance'&&g.k!=='archery'&&g.k!=='ram'&&g.k!=='cannon'&&g.z<=war.siege.front+12.5)return;return campGroup(g,dt)};
const campAnim=animate;animate=function(u,dt){campAnim(u,dt);if(u.elev)u.m.position.y+=u.elev;if(u.siege&&u.m.claws)u.m.claws.forEach((c,i)=>c.rotation.x=u.moved?Math.sin(performance.now()/160+i*3)*.15:0)};
const campThink=enemyThink;enemyThink=function(dt){if(!war.siege)return campThink(dt);const ai=war.ai;if(!ai||(ai.at-=dt)>0)return;ai.at=.7;if(!war.breach)return;const b=war.breach,c=war.siege,mine=living(false).concat(war.mine.filter(u=>u.god||u.ally)),press=mine.some(u=>inCastle(u.m.position)||hyp(u.m.position.x-b.x,u.m.position.z-b.z)<7),spot=[b.x*.6,Math.max(c.back+6,Math.min(c.front-3.5,b.z))];
for(const k of ['spear','smith','heavy','archery','stable']){const g=war.groups['f'+k];if(!g||!war.foes.some(u=>u.hp>0&&u.k===k&&!u.perch&&!u.ruler))continue;if(g.form==='custom')g.form='line';if(press||war.time-war.lastHit>16){if(g.order!=='advance')order(true,k,'advance')}else if(!g.sent){g.sent=true;order(true,k,'move',[spot[0]+(k==='smith'?-3:k==='heavy'?3:0),spot[1]])}}};
function siegeTick(dt){// towers shoot
for(const o of war.st)if(o.ed&&o.hp>0&&(o.et-=dt)<=0){const t=war.mine.filter(u=>u.hp>0&&dist(o,u)<=o.r).sort((a,b)=>dist(o,a)-dist(o,b))[0];o.et=t?2:.4;if(t)f2Arrow(o,t,o.ed)}
}
// a broken gate falls as a whole; a broken wall takes a neighbour with it
function siegeFall(){for(const o of war.st.slice()){if(o.hp>0||o.gone)continue;o.gone=true;const p=o.m.position;if(o.k==='egate'){for(const q of war.st)if(q.k==='egate'){q.hp=0;q.gone=true}war.gateDown=true}else if(o.k==='ewall'){const q=war.st.filter(q=>q.k==='ewall'&&q.hp>0&&dist(o,q)<2.2)[0];if(q){q.hp=0;q.gone=true}}
war.shake=.5;puff(p.x,1.5,p.z,'#d9bd7c',22,1);if(o.k!=='etower'&&!war.breach){war.breach={x:p.x,z:p.z};floater(o,'BREACH!','special');say('💥 The '+(o.k==='egate'?'gate':'wall')+' is broken! Send your soldiers in and defeat '+war.ruler.n+'.');for(const k of F2K){const g=war.groups['m'+k];if(g)g.nav=null}warUI()}}
for(const u of war.foes)if(u.perch&&u.perch.hp<=0){u.perch=null;u.elev=0;u.placed=true;hurt(u,60,null,'special');u.stun=1.5}}
// ---- Friends you made on the way fight beside you: Shellback and his clan from chapter 2 on, elves join in chapter 3 ----
function allyStep(u,dt,them){u.moved=false;if(u.stun>0){u.stun-=dt;return}if(u.swing>=0)return;if((u.think-=dt)<=0){u.think=.3;u.near=pick(u,them,10)}const t=u.near&&u.near.hp>0?u.near:null;if(t){if(dist(u,t)<=u.r+.2)swing(u,t);else f2Go(u,t.m.position.x,t.m.position.z,dt);return}
const h=war.god&&war.god.hp>0?war.god:living(false)[0];if(h&&dist(u,h)>3.5+(u.id2||0)*.5)f2Go(u,h.m.position.x+Math.sin(u.id2||0)*2,h.m.position.z+Math.cos(u.id2||0)*2,dt)}
function bringAlly(){const b=war.L,[hx,hz]=war.heroAt,made=[];for(let i=0;i<5;i++){const k=i?'smith':'heavy',u=f2Unit(k,false,hx,hz,i?1:1.6),[x,z]=freeSpot(u,hx+(i?(i-2.5)*1.3:2.4),hz+(i?1.6:0));u.m.position.set(x,0,z);u.ally=true;u.magic=1e9;u.id2=i;if(!i){u.n='Captain Shellback';u.m.scale.multiplyScalar(1.2)}raceLook(u,b>50&&i>2?2:1,i?null:'shellback',true);war.mine.push(u);made.push(u)}return made}
const campStart=startBattle;startBattle=function(){campStart();if(!war||!war.started||!war.camp)return;if(war.L>25&&nowB()>25&&!war.allies){war.allies=bringAlly();say(war.L>50?'🤝 Captain Shellback, his clan and elven warriors fight at your side!':'🤝 Captain Shellback and his clan warriors fight at your side!')}if(war.siege){const g=war.groups.mram;if(g)order(false,'ram','advance');const c=war.groups.mcannon;if(c)order(false,'cannon','advance');say('The siege crabs go first. Keep your soldiers back until the gate falls.')}warUI()};
function crabDown(u){const g=SG();g[u.k]=Math.max(0,g[u.k]-1);g['b'+u.k]++;save();say('Your '+u.n+' is out of the fight. Repair it at the Siege workshop.')}
const campFight=fight;fight=function(dt){if(!f2On()||!war.started||war.over||!war.camp)return campFight(dt);if(war.siege)siegeTick(dt);ballTick(dt);
const ruler=war.ruler;campFight(dt);if(!war||war.over)return;if(ruler&&ruler.hp<=0){war.bossDown=true;return finish(true)}
const men=living(false);if(men.length&&!men.some(u=>!u.siege)){war.lostWhy='Nobody is left to follow the siege crabs. Train new soldiers and try again.';return finish(false)}
if(war.siege&&!war.breach&&!men.some(u=>u.siege)){war.stuck=(war.stuck||0)+dt;if(war.stuck>4){war.lostWhy='Nothing left that can break a wall, so everybody went home. Repair your siege crabs and try again.';finish(false)}}};
const campClean=f2Clean;f2Clean=function(){if(war&&war.balls)for(const b of war.balls)sc2.remove(b.m);campClean()};
// ---- Setting up a campaign battle ----
let campB=0;
const campBegin=begin;begin=function(from){mountTheme=1;if(defending||testing){fieldDecor(!defending,!defending);sc2.background.set('#9fd3e6');field.material=mat('#d9bd7c');return campBegin(from)}
f2Clean();const b=campB||nowB(),c=chOf(b),map=campMap(b),sg=isSiege(b);sc2.children.filter(o=>o.type==='Group'&&o!==extraSc).forEach(o=>sc2.remove(o));while(extraSc.children.length)extraSc.remove(extraSc.children[0]);for(const f of fx)sc2.remove(f.m);fx=[];for(const f of floats)f.e.remove?.();floats.length=0;for(const t of tiles)t.visible=false;
sc2.background.set(STORY[bt(b)].in?['','#8fc3d4','#3d5a3a','#2a3038'][c]:CHAP[c].sky);F2.terrain.hill.c=['','#c2a552','#6f8f45','#8fa3b8'][c];field.material=mat(STORY[bt(b)].in?['','#c9b488','#6f5230','#59626d'][c]:CHAP[c].around);
war={f2:true,camp:true,test:false,defend:false,L:b,replay:campB&&campB<nowB()?campB:0,map,terrain:map.t,started:false,over:false,time:0,lastHit:0,speed:1,mine:[],foes:[],dead:[],own:[],st:[],groups:{},shots:[],bolts:[],balls:[],fx2:[],rings:[],auras:[],marksF:{},cool:{},energy:100,keys:{},joy:null,held:null,aim:null,sel:'all',pending:null,formOpen:false,form:'line',god:null,cyaw:0,zm:1,gv:0,shake:0,front:0,stats:{heroDmg:0,heroKills:0,stopped:0,lost:{},felled:{}},slot:['fireball','meteor']};
if(sg)buildCastle(b);f2Ground();scenery2(c,b);f2Grids();
const n=armyCounts();for(const k of F2K)for(let i=0;i<(n[k]||0);i++)war.mine.push(f2Unit(k,false,0,sg?15:12,1));applyPlan(false,armyPlan(false,0,sg?15:11,Math.PI,'line'),true);war.heroAt=[0,sg?20:18];
mountTheme=c;try{if(sg)garrison(b);else{const cfg=enemyArmy(b),S=storyOf(b);deployEnemy(cfg);if(S.amb)ambush();for(const u of war.foes)themeFoe(u,c);if(cfg.guns)addGuns(b,cfg);if(S.boss)fieldBoss(b,cfg)}}finally{mountTheme=1}
const z=new T.Mesh(new T.PlaneGeometry(36,15),new T.MeshBasicMaterial({color:'#ffe14a',transparent:true,opacity:.13,depthWrite:false}));z.rotation.x=-Math.PI/2;z.position.set(0,.09,13.5);sc2.add(z);war.zone=z;
try{squash(extraSc,[])}catch(e){}
fieldDecor(!STORY[bt(b)].in&&c!==3,!STORY[bt(b)].in);
showHero2();say('⚔️ '+map.n+'. '+storyOf(b).g+' '+map.tip);warUI()};
// bushes, stones and flag poles of the old battlefield: joined once, hidden inside a capital
let decor=null;function fieldDecor(bushes,poles){if(!decor){decor=[new T.Object3D(),new T.Object3D()];for(const o of sc2.children.filter(o=>o.isMesh&&o!==field&&o.material.isMeshLambertMaterial&&!o.material.transparent&&(o.geometry===geo.cone||o.geometry===geo.ball||o.geometry===geo.cyl||o.geometry===geo.box))){const h=o.material.color.getHexString();decor[h==='8a9a4a'||h==='8d939b'?0:1].add(o)}scatterDone=true;for(const g of decor){sc2.add(g);squash(g,[])}}decor[0].visible=bushes;decor[1].visible=poles}
// two groups wait on both sides of the road
function ambush(){let i=0;for(const k of sqIds(true)){const g=war.groups['f'+k];if(!g||!living(true,k).length)continue;const side=i++%2?1:-1;g.x=side*17;g.z=-6+(i>2?-6:0);g.face=-side*1.2;if(g.form==='flank'||g.form==='circle')g.form='line';assign(g);for(const u of living(true,k)){u.placed=false;let [x,z]=world(g,u.off);x=Math.max(-22,Math.min(22,x));[x,z]=freeSpot(u,x,z);u.m.position.set(x,f2Height(x,z),z);u.off=local(g,x,z);u.face=g.face}}war.ai.wait=2;war.ai.amb=1}
// ---- Research, the Siege workshop and its crabs ----
RES.siegecraft={n:'Siege craft',c:250,t:8*36e5,max:1};RES.cannons={n:'Crab cannons',c:900,t:24*36e5,max:1};TREE.find(t=>t[0]==='Military')[1].push('siegecraft','cannons');
UNLOCKS.siegecraft='Siege workshop and ram crab: needed for every city with walls';UNLOCKS.cannons='Cannon crab. Needs Siege craft and a level 2 Siege workshop';
const campRes=startResearch;startResearch=function(k){if(k==='cannons'&&!lvl('cannons')&&(!lvl('siegecraft')||shopLvl()<2))return'First finish Siege craft and upgrade the Siege workshop to level 2.';return campRes(k)};
Object.defineProperty(UNLOCK,'siegeshop',{enumerable:true,get:()=>lvl('siegecraft')?3:99});
B.siegeshop={n:'Siege workshop',c:{wood:300,stone:300,gold:100},i:'🐏',info:l=>'builds siege crabs, +'+15*(l-1)+'% strength; room for '+Math.min(CAMP.maxRam,l)+' ram'+(l>1?'s':'')+' and '+Math.min(CAMP.maxCannon,l-1)+' cannon crabs'};
KKB.siegeshop=['smithy',2.6];WARB.push('siegeshop');WHY.siegeshop='Builds ram crabs and cannon crabs to break walls';MIL.push('siegeshop');
const shopBuilding=building;building=function(k){const g=shopBuilding(k);if(k==='siegeshop'){add(g,'cyl','#8a5a30',1.9,.55,.6,.42,2.4).rotation.x=1.57;add(g,'cone','#4b5058',1.9,.55,1.95,.6,.6).rotation.x=1.57;for(const z of [-.2,1.2])add(g,'box','#5a3b1c',1.9,.18,z,.9,.36,.2);for(const [x,y] of [[-1.8,.2],[-2.2,.2],[-2,.52]])add(g,'ball','#2b2e33',x,y,1,.38,.38)}return g};
const shopTap=tap;tap=function(x,z){if(tool==='siegeshop'){if(!lvl('siegecraft'))return say('Research Siege craft at the university first.');if(s.huts.some(h=>h.k==='siegeshop'))return say('One Siege workshop is enough. Ask the neighbours.')}return shopTap(x,z)};
const roomFor=k=>k==='ram'?Math.min(CAMP.maxRam,shopLvl()):Math.min(CAMP.maxCannon,Math.max(0,shopLvl()-1)),CRAB={ram:'ram crab',cannon:'cannon crab'};
const hadCrabs=k=>SG()[k]+SG()['b'+k]+(SG().job&&SG().job.k===k?1:0);
function makeCrab(k){const g=SG(),M=CAMP.make[k];if(k==='cannon'&&!lvl('cannons'))return'Research Crab cannons at the university first.';if(g.job)return'The workshop is busy.';if(hadCrabs(k)>=roomFor(k))return'No room for more. Upgrade the Siege workshop.';if(!can(M.cost))return lack(M.cost);for(const r in M.cost)s.res[r]-=M.cost[r];g.job={k,end:Date.now()+M.ms};save();ui();return'The workshop starts on a '+CRAB[k]+'.'}
const fixCost=k=>Object.fromEntries(Object.entries(CAMP.make[k].cost).map(([r,v])=>[r,Math.round(v*.3)]));
function fixCrab(k){const g=SG(),c=fixCost(k);if(!g['b'+k])return'';if(!can(c))return lack(c);for(const r in c)s.res[r]-=c[r];g['b'+k]--;g[k]++;save();ui();return'Your '+CRAB[k]+' is ready to fight again.'}
DRAW.shop=function(){const g=SG(),L=shopLvl();winHead('🐏 Siege workshop · level '+L);if(wnote)we(win,'div',wnote,'wnote');if(g.job){const a=card(win,'🔨','Building a '+CRAB[g.job.k],[()=>g.job?dur(Math.max(0,g.job.end-Date.now()))+' left':'Done']);wbtn(a,'⏩ Speed up',()=>openWin('bag'))}
for(const k of ['ram','cannon']){const locked=k==='cannon'&&(!lvl('cannons')||L<2),M=CAMP.make[k],a=card(win,F2.units[k].i,F2.units[k].one[0].toUpperCase()+F2.units[k].one.slice(1)+' · ready '+g[k]+(g['b'+k]?' · damaged '+g['b'+k]:''),[k==='ram'?'Breaks gates. Its roof stops most arrows.':'Cannons on both sides: breaks walls from afar and hits groups. It also defends your city.',locked?'Needs the Crab cannons research and workshop level 2':'Room for '+roomFor(k)+' · '+price(M.cost)+' · 🧑 '+invCrew[k]+' villagers · '+dur(M.ms)],locked?'locked':'');
if(!locked)wbtn(a,'Build',()=>{wnote=makeCrab(k);drawWin(true)},can(M.cost)&&!g.job&&hadCrabs(k)<roomFor(k)?'':'poor');if(g['b'+k])wbtn(a,'🔧 Repair ('+price(fixCost(k))+')',()=>{wnote=fixCrab(k);drawWin(true)})}
we(win,'small','A beaten siege crab is only damaged. You can always repair it.');wbtn(win,'🔧 Upgrade, move or remove',()=>{const h=s.huts.find(h=>h.k==='siegeshop');closeWin();if(h){nxPlain=true;select(h.x,h.z);nxPlain=false}})};
const shopSel=select;select=function(x,z){shopSel(x,z);if(!nxPlain&&!silent&&sel&&sel.k==='siegeshop'&&!sel.build&&!sel.dmg&&!moving){sel=null;say('');openWin('shop')}};
const shopTimers=timers;timers=function(){const out=shopTimers(),j=SG().job;if(j&&j.end>Date.now())out.push({n:'Building a '+CRAB[j.k],end:j.end,cut:ms=>{if(SG().job)SG().job.end-=ms},id:'siegecrab#1'});return out};
const PRIZE={10:[5,2],20:[8,3],25:[15,5],35:[10,4],45:[10,4],50:[20,6],60:[12,5],70:[12,5],75:[40,10]};
let scene=null;
function playScene(lines,then){if(scene)return;lines=lines.filter(l=>l[0]!=='hero'||champ());if(!lines.length)return void(then&&then());let i=0;scene=document.createElement('div');scene.id='scene';const box=we(scene,'div',null,'box'),face=we(box,'div',null,'face'),txt=we(box,'div',null,'txt'),name=we(txt,'b',''),say2=we(txt,'p',''),row=we(txt,'div',null,'row');const end=()=>{scene.remove();scene=null;then&&then()},show=()=>{const [who,t]=lines[i];face.innerHTML=faceSvg(who);name.textContent=faceName(who);say2.textContent=HEROES_SAY(t);next.textContent=i<lines.length-1?'Next':'Continue'};
const skip=wbtn(row,'Skip',end),next=wbtn(row,'Next',()=>{if(++i>=lines.length)end();else show()},'go');if(lines.length<2)skip.style.display='none';document.body.append(scene);show()}
// ---- Going to battle ----
const needs=b=>isSiege(b)?[['Research Siege craft',lvl('siegecraft')>0],['Build the Siege workshop',shopLvl()>0],['Have a ram crab or cannon crab ready',siegeReady()]]:[];
const blocked=b=>needs(b).some(n=>!n[1]);
function goBattle(b){if(blocked(b)){campSel=b;return openWin('scout')}const replay=b<nowB();campB=replay?b:0;closeWin();const go=()=>{testing=false;enter()};s.heard=s.heard||{};const film=!replay&&b<=75&&b%25===1&&!s.heard['f'+chOf(b)]?chOf(b):0,talk=()=>{if(!replay&&BEFORE[b]&&!s.heard[b]){s.heard[b]=1;save();playScene(BEFORE[b],go)}else go()};if(film){s.heard['f'+film]=1;save();playFilm(film,talk)}else talk()}
function replayLoot(){const d=today();if(s.rep?.day!==d)s.rep={day:d,n:0};if(s.rep.n>=CAMP.replays)return'You already got today’s '+CAMP.replays+' practice prizes. At least your hero learned something.';s.rep.n++;return'Training prize '+s.rep.n+' of '+CAMP.replays+' today. '+ecoLoot(.3)}
let campSel=0,campTab=0;const selB=()=>campSel&&campSel<=nowB()?campSel:nowB();
const armyStrength=o=>Object.entries(o).reduce((a,[k,n])=>{const M=modifiers(k);return a+n*worth(k)*Math.sqrt(M.hp*M.attack)},0);
scoutData=function(){const L=wk==='scout'?selB():nowB(),cfg=enemyArmy(L),foe={};for(const k of cfg.list)foe[k]=(foe[k]||0)+1;if(cfg.guns)foe.gun=cfg.guns;const all=Object.fromEntries(Object.entries(s.army||{}).filter(([k,n])=>n>0&&F2.units[k])),total=Object.values(all).reduce((a,n)=>a+n,0),share=Math.min(1,F2.max/Math.max(1,total)),mine=Object.fromEntries(Object.entries(all).map(([k,n])=>[k,Math.round(n*share)]));
let them=Object.entries(foe).reduce((a,[k,n])=>a+n*worth(k)*cfg.boost,0);if(isSiege(L))them=them*.65+worth('heavy')*2*cfg.boost;else if(STORY[bt(L)].boss)them+=worth('heavy')*2*cfg.boost;let us=armyStrength(mine);if(L>25)us+=worth('heavy')*1.6+4*worth('smith');us+=(total?1:0)*SG().cannon*60;const r=us/them;return{L,foe,mine,them:Math.round(them),us:Math.round(us),r,verdict:!total?'You have no soldiers yet':r>=1.1?'Looks good':r>=.85?'This will be close':'Looks bad'}};
function campScout(){const d=scoutData(),b=d.L,c=chOf(b),nm=(k,n)=>k==='stable'&&c>1?n+' '+(n>1?CHAP[c].rider.toLowerCase():CHAP[c].riderOne):n+' '+(n>1?plural(F2.units[k].one):F2.units[k].one),list=o=>Object.entries(o).filter(([,n])=>n).map(([k,n])=>nm(k,n)).join(', ')||'nobody',own=o=>Object.entries(o).filter(([,n])=>n).map(([k,n])=>n+' '+(n>1?plural(F2.units[k].one):F2.units[k].one)).join(', ')||'nobody',R=bossOf(b),S=storyOf(b);
winHead((S.siege?'🏰 ':'📜 ')+'Battle '+b+' · '+battleName(b));we(win,'small',CHAP[c].i+' Chapter '+c+' · '+CHAP[c].land+' of Auroria · against the '+(b>75?'outlaws':CHAP[c].folk));const br=we(win,'div',null,'brief');we(br,'div',null,'pic').innerHTML=fieldPic(b);we(br,'p',S.t);we(win,'div','🎯 '+S.g,'goalline');
if(R){const h=we(win,'div',null,'captain');we(h,'div',null,'face').innerHTML=faceSvg(R[1],64);const t=we(h,'div');we(t,'b',R[0]);we(t,'div',S.siege?'Waits behind the walls. Break them, then go in.':'Hides until half of the army is beaten. Beat the commander and everybody gives up.')}
const rq=needs(b);if(rq.length)card(win,blocked(b)?'🔒':'🐏','To get through the walls',rq.map(([t,ok])=>(ok?'✅ ':'⬜ ')+t));
card(win,'🏴','Enemy · strength '+d.them,[list(d.foe)]);if(!S.siege){const F=F2.styles[styleOf(b)];card(win,F.i,'Commander: '+F.n,['He '+F.d+'. '+F.hint])}card(win,'🛡️','Your army · strength '+d.us,[own(d.mine)+(SG().ram+SG().cannon?' · siege crabs: '+SG().ram+' ram, '+SG().cannon+' cannon':'')+(b>25?(b>50?' · Captain Shellback, 2 clan warriors and 2 elves':' · Captain Shellback and 4 clan warriors'):'')]);
we(win,'div',(d.r>=1.1?'🟢 ':d.r>=.85?'🟡 ':'🔴 ')+d.verdict+'. But you never know.','wnote');we(win,'p',b<nowB()?'You already won this one. You can fight it again for a small prize, '+CAMP.replays+' times a day.':'If you win, you get about 4 hours of work in wood, food and stone.');
if(blocked(b)){const step=rq.findIndex(n=>!n[1]);wbtn(win,['🎓 Open research','🔨 Open building list','🐏 Open the Siege workshop'][step],()=>{if(step===0){const h=s.huts.find(h=>h.k==='school'&&!h.build);if(!h){closeWin();return say('Build a university first (castle level 2).')}closeWin();uniSchool=h;uni.style.display='';drawUni()}else if(step===1){wtab='war';openWin('build')}else openWin('shop')},'go')}
else if(Object.keys(d.mine).length)wbtn(win,'⚔️ Go to the battlefield',()=>goBattle(b),'go');wbtn(win,'🗺️ Campaign map',()=>openWin('camp'));wbtn(win,'🛡️ Train more soldiers',()=>openWin('army'))}
const campOpen=openWin;openWin=function(k){if(k!=='scout'&&k!=='camp')campSel=0;if(k!=='camp')campTab=0;campOpen(k)};
ACT.camp=['🗺️','Map',()=>wk==='camp'?closeWin():openWin('camp')];mkb(rail,'camp','x');mkb(fan,'camp');
{const b=document.createElement('button');b.id='cpbtn';b.textContent='🗺️ Campaign';b.onclick=()=>openWin('camp');$('bar').append(b);const c=document.createElement('style');c.textContent='#bar:not(.more) #cpbtn,body.field #cpbtn{display:none}#win .cmap svg{width:100%;display:block;border-radius:12px;border:2px solid var(--edge)}#scene{position:fixed;inset:0;z-index:45;background:#0007;display:flex;align-items:flex-end;justify-content:center;padding:12px 10px calc(16px + env(safe-area-inset-bottom,0px))}#scene .box{display:flex;gap:12px;align-items:flex-start;width:min(560px,100%);background:var(--bg);border:3px solid var(--edge);border-radius:18px;padding:14px;animation:ppop .25s ease-out}#scene .face{flex:none}#scene .txt{flex:1;min-width:0}#scene b{font:700 17px Cinzel,serif}#scene p{margin:6px 0 12px;font-size:16px;line-height:1.4;min-height:4.2em}#scene .row{display:flex;gap:8px;justify-content:flex-end;margin:0}#scene button{min-height:46px;min-width:84px}#scene button.go{background:var(--hi);color:var(--on)}';document.head.append(c)}
$('camp').onclick=()=>{if(war||!s.hub){testing=false;return enter()}openWin('scout')};
// ---- After a battle, and the workshop clock ----
let campAt=0;const campDress=dressUp;dressUp=function(){campDress();if(Date.now()-campAt<500)return;campAt=Date.now();const j=SG().job;if(j&&j.end<=Date.now()){SG()[j.k]++;SG().job=null;save();celebrate('Your '+CRAB[j.k]+' is ready!',j.k==='ram'?'Gates everywhere are nervous.':'Please don’t stand in front of it.',[F2.units[j.k].i+' '+CRAB[j.k]])}
if(war||scene||film||party||parties.length||(typeof jo!=='undefined'&&jo))return;if(!s.intro){s.intro=1;save();return playScene(INTRO)}
const won=nowB()-1;if((s.told||0)<won){s.told=(s.told||0)+1;const b=s.told,z=PRIZE[b];const prize=()=>{if(z){s.shards=(s.shards||0)+z[0];s.boost1h=(s.boost1h||0)+z[1];celebrate(...PRIZE_TEXT[b],['🧩 '+z[0]+' hero shards','⏩ '+z[1]+' speed-ups of 1 hour'])}};save();const last=b===75?()=>playFilm('end',prize):prize;if(AFTER[b])playScene(AFTER[b],last);else last()}};

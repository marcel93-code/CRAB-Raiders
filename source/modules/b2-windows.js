// ---- Pop-up windows ----
const DECO={crabstatue:{n:'Golden crab',i:'🦀',wins:2},champbanner:{n:'Champion banners',i:'🚩',wins:5},victoryarch:{n:'Victory arch',i:'🏆',wins:10}};
for(const k in DECO){B[k]={n:DECO[k].n,c:{},i:DECO[k].i,info:()=>'a rare prize from the joust'};KKB[k]=undefined}
const decoBuilding=building;building=function(k){if(!DECO[k])return decoBuilding(k);const g=new T.Group();sc.add(g);const G='#f2c14a',S='#cfc8b8',R0='#c0392b';
if(k==='crabstatue'){add(g,'box',S,0,.45,0,2.4,.9,2.4);add(g,'ball',G,0,1.6,0,2,1,1.6);for(const n of [-1,1]){add(g,'ball',G,n*1.35,1.95,.6,.7,.55,.6);add(g,'cyl',G,n*.35,2.2,.6,.14,.6);add(g,'ball','#222',n*.35,2.55,.6,.22,.22);for(let i=0;i<3;i++)add(g,'cyl',G,n*1,1.15,-.5+i*.4,.14,.8).rotation.z=n*1}}
else if(k==='champbanner'){add(g,'cyl',S,0,.15,0,3,.3);for(const [x,c] of [[-1,R0],[0,'#2f6fc1'],[1,R0]]){add(g,'cyl','#6b4222',x,2,0,.14,3.8);add(g,'box',c,x+.38,3.2,0,.66,1.3,.08);add(g,'ball',G,x,4,0,.3,.3)}}
else{for(const x of [-1.4,1.4]){add(g,'box',S,x,1.6,0,.8,3.2,.9);add(g,'box',G,x,3.3,0,1,.2,1.1)}add(g,'box',S,0,3.8,0,3.8,.8,1);add(g,'ball',G,0,4.6,0,.9,.9);add(g,'box',R0,0,3,0,.9,.9,.1)}return g};
function isLook(h){return !!DECO[h.k]||h.k==='statue'||h.k==='light'}
const isDeco=h=>!!DECO[h.k],decoHave=k=>(s.deco||{})[k]||0;
const decoTap=tap;tap=function(x,z){const k=tool;if(!DECO[k])return decoTap(x,z);const n=s.huts.length,real=busy;busy=()=>0;try{decoTap(x,z)}finally{busy=real}if(s.huts.length>n){delete s.huts[s.huts.length-1].build;s.deco[k]=Math.max(0,decoHave(k)-1);if(tool===k)tool=null;save();ui()}};
const decoRemove=removeBuilding;removeBuilding=function(h){const k=h.k,n=s.huts.length;decoRemove(h);if(DECO[k]&&s.huts.length<n){(s.deco=s.deco||{})[k]=decoHave(k)+1;save();say(B[k].n+' is back in your bag.')}};
// a raid costs a tenth of your supplies on top of the slower production
function raidLoss(){const lost=[];for(const r of ['wood','food','stone','gold']){const n=Math.floor((s.res[r]||0)*.1);if(n){s.res[r]-=n;lost.push(n+' '+r)}}return lost.length?' You lost '+lost.join(', ')+'.':''}
// ---- Window frame: sits at the bottom and grows only as far as its content needs ----
const win=document.createElement('div');win.id='win';win.style.display='none';$('frame').append(win);
const wcss=document.createElement('style');wcss.textContent=`#win{position:absolute;left:8px;right:8px;bottom:8px;max-height:calc(100% - 16px);max-width:560px;margin:auto;z-index:19;overflow:auto;background:var(--bg);border:3px solid var(--edge);border-radius:16px;padding:0 10px 10px;box-shadow:0 10px 30px #0008}
#win .whead{position:sticky;top:0;background:var(--bg);display:flex;gap:6px;align-items:center;padding:8px 0;z-index:1}#win .whead b{flex:1;font:700 16px Cinzel,serif}#win button{min-height:44px}
#win .card{display:flex;gap:8px;align-items:center;background:var(--card);border:2px solid var(--edge);border-radius:12px;padding:8px;margin:6px 0}#win .card>i{font-style:normal;font-size:28px;width:36px;text-align:center}#win .card>div{flex:1;min-width:0}#win .card small{display:block;font-size:12px;opacity:.85}#win .card b{display:block;font-size:15px}
#win .acts{display:flex;flex-direction:column;gap:4px}#win .card.locked{opacity:.55}#win .poor{opacity:.55}#win h4{margin:10px 0 2px;font:700 14px Cinzel,serif}#win .wnote{background:var(--hi);color:var(--on);border-radius:8px;padding:6px 10px;margin:4px 0}#win .tabs{display:flex;gap:6px}#win .tabs button{flex:1}#win .tabs .on{background:var(--hi);color:var(--on)}
#win #msg{display:block;background:none;border:0;box-shadow:none;padding:0;margin:0;max-height:none;text-align:left;font-size:14px}#win #msg button{display:block;width:100%;margin:6px 0;text-align:left;padding:8px 12px}#win #msg div{margin:6px 0}
#guide{display:flex;gap:6px;align-items:center;background:var(--card);border:2px solid var(--edge);border-radius:10px;padding:4px 8px;margin-top:4px;font-size:13px;pointer-events:auto}#guide span{flex:1}#guide button{min-height:36px;font-size:12px;padding:2px 8px}
#party{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#0006}#party .box{position:relative;z-index:2;width:min(88vw,380px);background:var(--bg);border:3px solid var(--edge);border-radius:18px;padding:14px;text-align:center;animation:ppop .35s ease-out}#party h3{margin:4px 0;font:700 20px Cinzel,serif}#party ul{list-style:none;padding:0;margin:8px 0;font-size:16px}#party li{background:var(--card);border-radius:8px;padding:5px;margin:4px 0}#party button{min-height:48px;min-width:160px;font-size:16px}
#party i.spark{position:absolute;width:8px;height:8px;border-radius:50%;animation:spark 1.1s cubic-bezier(.1,.8,.3,1) forwards;opacity:0;pointer-events:none}@keyframes spark{0%{opacity:1;transform:translate(0,0) scale(1.4)}70%{opacity:1}100%{opacity:0;transform:translate(var(--dx),calc(var(--dy) + 50px)) scale(.3)}}@keyframes ppop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
#dock #bar{gap:4px;position:sticky;bottom:-4px;z-index:2;margin-bottom:0}#bar button{padding:6px 7px;font-size:13px;min-height:40px}#menu:not(.closed),#jobs:not(.closed){max-height:22vh;overflow-y:auto}#party i.spark{width:10px;height:10px}#sbtn{display:none!important}#bar button.ready{position:relative}#bar button.ready::after{content:'';position:absolute;top:-3px;right:-3px;width:13px;height:13px;border-radius:50%;background:#e0261b;border:2px solid #fff}
#win #menu,#win #jobs{display:block;max-height:none;overflow:visible;background:none;border:0;box-shadow:none;padding:0;margin:0}#win #jobs,#win #jobs span{font-family:Nunito,system-ui,sans-serif}#win #menu>button{display:block;width:100%;margin:6px 0;text-align:left;padding:8px 12px}#win #menu{font-size:14px}
#bar:not(.more) #test,#bar:not(.more) #new,#bar:not(.more) #ecob{display:none}body.field #abtn,body.field #ubtn,body.field #bbtn,body.field #mbtn,body.field #guide,body.field #win{display:none!important}body.jousting #win,body.jousting #guide{display:none!important}`;document.head?.append(wcss);
let wk=null,wtab='eco',wnote='',wsig='',silent=false,live=[];// countdown texts are refreshed in place, so buttons stay put under your finger
const we=(p,tag,t,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined&&t!==null)e.textContent=t;p.append(e);return e};
const wbtn=(p,t,fn,cls)=>{const e=we(p,'button',t,cls);e.onclick=fn;return e};
function card(p,icon,title,lines,cls){const c=we(p,'div',null,'card'+(cls?' '+cls:''));we(c,'i',icon);const d=we(c,'div');we(d,'b',title);for(const l of lines)if(typeof l==='function'){const e=we(d,'small',l());live.push([e,l])}else if(l)we(d,'small',l);return we(c,'div',null,'acts')}
const msgHome=$('msg')?.parentNode,msgNext=$('msg')?.nextSibling;
function dockMsg(){const m=$('msg');if(msgHome&&m.parentNode===win)msgHome.insertBefore(m,msgNext&&msgNext.parentNode===msgHome?msgNext:null)}
const HOMES={castle:'menu',workers:'jobs'},TITLES={castle:'🏰 Castle',workers:'👥 Workers'},spots={};
for(const id of Object.values(HOMES)){const e=$(id);spots[id]=[e?.parentNode,e?.nextSibling]}
function dockMenus(){for(const id of Object.values(HOMES)){const e=$(id),[home,next]=spots[id];if(home&&e.parentNode===win){home.insertBefore(e,next&&next.parentNode===home?next:null);if(!e.className.includes('closed'))e.className+=' closed'}}}
let hadHub=false,msgAtOpen='',menuNote=null;
function openMenu(kind){if(war)return;const id=HOMES[kind];if(wk==='sel'){sel=null;say('')}dockMsg();dockMenus();uni.style.display=altarBox.style.display='none';wk=kind;hadHub=!!s.hub;ui();msgAtOpen=$('msg').textContent;win.innerHTML='';live=[];winHead(TITLES[kind]);menuNote=we(win,'div','','wnote');menuNote.style.display='none';const e=$(id);e.className=e.className.replace(/\s*closed/,'');win.append(e);win.style.display=''}
function menuTick(){const id=HOMES[wk],e=$(id);if((!hadHub&&s.hub)||!e||e.className.includes('closed'))return closeWin();const t=$('msg').textContent;if(menuNote&&t&&t!==msgAtOpen){menuNote.textContent=t;menuNote.style.display=''}}
function closeWin(){const was=wk;dockMsg();dockMenus();wk=null;win.style.display='none';win.innerHTML='';if(was==='sel'){sel=null;say('')}}
function openWin(kind){if(war)return;const m=$('msg');if(wk==='sel'&&kind!=='sel'){sel=null;say('')}dockMsg();dockMenus();uni.style.display=altarBox.style.display='none';wk=kind;wnote='';wsig='';win.style.display='';drawWin(true)}
// stay above the bottom bar, so you can jump straight to another window
// a tapped building keeps the map in view above it; the lists may use the whole screen
function placeWin(){const h=($('bar')?.offsetHeight||0)+14;win.style.bottom=h+'px';win.style.maxHeight=wk==='sel'?'56%':'calc(100% - '+(h+8)+'px)'}
function winHead(title){placeWin();const h=we(win,'div',null,'whead');we(h,'b',title);wbtn(h,'✖ Close',closeWin)}
const HALL_UP=()=>paceHall();
const upCost=h=>paceUp(h);
const ECO=['wood','fish','stone','gold','house','altar','store','well','harbour','school'],WARB=['archery','smith','stable','armory','hospital','sandwall','sandtower','wall','tower'];
const WHY={wood:'Makes wood. Wood lets your city grow',fish:'Makes food. Smells like it too',stone:'Makes stone for the castle and its walls',gold:'Makes gold for soldiers and research',house:'Beds for 5 people',store:'Lets you keep more of everything',road:'Nice streets, nothing more',well:'+8% fish per level, up to +40%',statue:'Your hero, in gold. He asked for it',harbour:'Trade by ship',altar:'Wakes heroes of the sea. They fight with you',school:'Learn new things',light:'A tall landmark by the sea. Only one',archery:'Trains archers',smith:'Trains swordsmen and spearmen',stable:'Trains crab riders',armory:'+10% army strength per level. Also trains swordsmen',hospital:'The wounded come back from here',sandwall:'Cheap wall',sandtower:'Cheap tower',wall:'Stops raiders',tower:'Shoots raiders'};
// things that only make the city prettier, kept apart from buildings with a use
function drawLook(){we(win,'div','🎨 All of this is useless, and very pretty.','wnote');const n=(s.roads||[]).length,a=card(win,B.road.i,B.road.n+(n?' · you have '+n+' tiles':''),[WHY.road,price(B.road.c)+' per tile'],can(B.road.c)?'':'poor');
wbtn(a,'Draw',()=>{closeWin();tool='road';menu=null;say('Drag on the ground to draw the road.');ui()});
for(const k of ['statue','light']){const have=s.huts.filter(h=>h.k===k).length,open=unlocked(k),one=k==='light'&&have,c=card(win,B[k].i,B[k].n+(have?' · you have '+have:''),[WHY[k],open?price(B[k].c)+' · '+(k==='light'?dur(18e5):dur(buildMs())):'Needs castle level '+UNLOCK[k]],!open||one?'locked':can(B[k].c)?'':'poor');if(open&&!one)wbtn(c,'Build',()=>{closeWin();tool=k;menu=null;say('Tap the ground to place the '+B[k].n+'.');ui()})}
for(const k in DECO){const d=DECO[k],have=decoHave(k),placed=s.huts.filter(h=>h.k===k).length,c=card(win,d.i,d.n,[have?'In your bag: '+have:placed?'Placed in your city':'Win '+d.wins+' jousts to get it (you have '+(s.jwins||0)+')'],have||placed?'':'locked');if(have)wbtn(c,'Place',()=>{closeWin();tool=k;menu=null;say('Tap the ground to place the '+d.n+'.');ui()})}
we(win,'small','Walls can be decorated too: tap a wall for banners, torches or flowers.')}
function drawBuild(){winHead('🔨 Build');const t=we(win,'div',null,'tabs');for(const [k,l] of [['eco','🏠 Economy'],['war','⚔️ War'],['look','🎨 Cosmetics']])wbtn(t,l,()=>{wtab=k;drawWin(true)},wtab===k?'on':'');if(wtab==='look')return drawLook();
for(const k of (wtab==='eco'?ECO:WARB).filter(k=>B[k])){const open=unlocked(k),n=s.huts.filter(h=>h.k===k&&h.ring===undefined).length;const a=card(win,B[k].i,B[k].n+(n?' · you have '+n:''),[WHY[k],open?price(B[k].c)+' · '+(k==='light'?dur(18e5):dur(buildMs())):k==='siegeshop'&&!lvl('siegecraft')?'Research Siege craft at the university first':'Needs castle level '+UNLOCK[k]],open?(can(B[k].c)?'':'poor'):'locked');
if(open)wbtn(a,'Build',()=>{closeWin();tool=k;menu=null;say('Tap the ground to place the '+B[k].n+'.');ui()})}}
const trainHomes=k=>s.huts.filter(h=>trains(h,HOME[k]||k)&&!h.build&&!h.dmg);
const TRAIN_WHY={archery:'Shoots from far away. Hates visitors',smith:'Stands in front',stable:'Fast. Rides a crab',spear:'Long spear. Stops Crab Riders',heavy:'Slow and very tough'};
const HOMEB={archery:'archery',smith:'smith',spear:'smith',heavy:'armory',stable:'stable'};
function drawArmy(){winHead('🛡️ Train soldiers');if(wnote)we(win,'div',wnote,'wnote');
for(const k in UNIT){if(k==='heavy')continue;const home=trainHomes(k),have=(s.army||{})[k]||0,wait=(s.train||[]).filter(q=>q.k===k).length,blocked=!home.length||(k==='spear'&&spearLocked())||(k==='heavy'&&!s.huts.some(o=>o.k==='smith'&&o.l>=2)),name=UNIT[k][0][0].toUpperCase()+UNIT[k][0].slice(1);
const need=k==='heavy'?'Needs an armory and a level 2 warrior barracks':k==='spear'?'Needs a warrior barracks, or a level 2 armory':'Build a '+B[HOMEB[k]].n+' first';
const a=card(win,ST[k]?.i||'⚔️',name+' · you have '+have+(wait?' · training '+wait:''),[TRAIN_WHY[k],blocked?need:price(COST[k])+' · 🧑 1 villager · '+dur(MIN[k]*6e4)+' each'],blocked?'locked':(can(COST[k])?'':'poor'));
if(!blocked){const act=fn=>()=>{fn(k);wnote=$('msg').textContent;save();ui();drawWin(true)};wbtn(a,'Train 1',act(recruit));const n=smax(k);if(n>1)wbtn(a,'Train '+n,act(recruitMax))}else wbtn(a,'Build',()=>{wk='build';wtab='war';drawWin(true)})}}
// upgrading from the list uses the same button the building itself shows, so the rules stay the same
function upgradeHut(h){silent=true;skipUni=true;select(h.x,h.z);const b=[...($('msg').children||[])].find(e=>e.textContent.startsWith('⬆️ Upgrade to level'));if(b){const had=!!h.job;b.onclick();wnote=h.job&&!had?'Upgrade started: '+B[h.k].n+'.':$('msg').textContent.split('✥')[0]}else wnote=$('msg').textContent;sel=null;say('');silent=false;skipUni=false;drawWin(true)}
function drawUp(){winHead('⬆️ Upgrade · builders '+busy()+'/'+teams()+' busy');if(wnote)we(win,'div',wnote,'wnote');const hl=s.hl||0;
if(s.hallJob)card(win,'🏰','Castle',[()=>s.hallJob?'Upgrading: '+dur(s.hallJob.end-Date.now())+' left':'Done']);else if(hl<5){const up=HALL_UP(),need=hallNeed(),a=card(win,'🏰','Castle · level '+(hl+1)+' → '+(hl+2),[need||price(up)+' · '+dur(hallMs(hl))+missing(up)],need?'locked':(can(up)?'':'poor'));
if(!need)wbtn(a,'Upgrade',()=>{const b=[...$('menu').children].find(e=>e.textContent.startsWith('🏰 Upgrade castle'));if(b){b.onclick();wnote=$('msg').textContent;say('')}drawWin(true)})}else card(win,'🏰','Castle',['Highest level']);
const list=s.huts.filter(h=>!h.build&&!isW(h)&&(!isLook(h)||h.job)&&h.k!=='road'&&(h.l||1)<5),top=hl+1,rank=h=>(h.job?0:h.dmg?3:h.l>=top?2:1)*10+h.l;list.sort((a,b)=>rank(a)-rank(b));
if(!list.length)we(win,'p','Nothing to upgrade yet. Build something first.');
for(const h of list){const capped=h.l>=top,c=upCost(h),a=card(win,B[h.k].i||'🏠',B[h.k].n+' · level '+h.l+(capped?'':' → '+(h.l+1)),[h.job?()=>h.job?'In progress: '+dur(h.job.end-Date.now())+' left':'Done':h.dmg?'Damaged: repair it first':capped?'Upgrade the castle first':info({...h,l:h.l+1}),!h.job&&!capped&&!h.dmg?price(c)+' · '+dur(upMs(h.l+1))+missing(c):''],h.job?'':capped||h.dmg?'locked':can(c)?'':'poor');
if(h.job)wbtn(a,'⏩ Speed up',()=>openWin('bag'));else if(!capped&&!h.dmg)wbtn(a,'Upgrade',()=>upgradeHut(h))}}
// ---- Bag: speed-ups, shards, decorations ----
const BOOSTS=[['boost','5 min',3e5],['boost1h','1 hour',36e5],['boost3h','3 hours',108e5]];
function useBoost(i,id){const [key,,ms]=BOOSTS[i],t=timers().find(t=>t.id===id);if(!t||!(s[key]>0))return drawWin(true);s[key]--;t.cut(ms);finishJobs();save();ui();drawWin(true)}
const rawTimers=timers;timers=function(){const seen={};return rawTimers().map(t=>{seen[t.n]=(seen[t.n]||0)+1;return{...t,id:t.n+'#'+seen[t.n]}})};
function drawBag(){winHead('🎒 Your bag');we(win,'h4','⏩ Speed-ups');for(const [key,label] of BOOSTS)card(win,'⏩',label+' × '+(s[key]||0),[]);
we(win,'h4','⏳ Waiting now');const list=timers();if(!list.length)we(win,'p','Nothing to wait for.');
for(const t of list){const a=card(win,'⏳',t.n,[()=>dur(Math.max(0,t.end-Date.now()))+' left']);BOOSTS.forEach(([key,label],i)=>{if(s[key]>0)wbtn(a,'Use '+label,()=>useBoost(i,t.id))});if(!BOOSTS.some(([key])=>s[key]>0))we(a,'small','No speed-ups')}
we(win,'h4','🧩 Hero shards');wbtn(card(win,'🧩','Shards × '+(s.shards||0),['Pieces of the old sea heroes. At the altar they wake a new hero, or make one stronger.']),'What for?',()=>openShards());
we(win,'h4','🧑‍🌾 Specialists');const sps=Object.entries(s.spec||{}).filter(([,n])=>n);if(!sps.length)we(win,'p','Win a story battle and a specialist joins you.');for(const [r,n] of sps)card(win,'🧑‍🌾',n+' '+r+' specialist'+(n>1?'s':''),[xptFree(r)?xptFree(r)+' waiting for work':'All at work']);if(sps.length)wbtn(win,'⭐ Assign specialists',()=>openWin('experts'));
we(win,'h4','🏺 Rare decorations');for(const k in DECO){const d=DECO[k],n=decoHave(k),placed=s.huts.filter(h=>h.k===k).length,a=card(win,d.i,d.n,[n?'In your bag: '+n:placed?'Placed in your city':'Win '+d.wins+' jousts to get it (you have '+(s.jwins||0)+')'],n||placed?'':'locked');if(n)wbtn(a,'Place',()=>{closeWin();tool=k;menu=null;say('Tap the ground to place the '+d.n+'.');ui()})}}
const DRAW={build:drawBuild,army:()=>{wbtn(win,'⚔️ Practice battle: 50 against 50 (nothing is lost)',()=>{closeWin();testing=true;enter()},'go');drawArmy()},up:drawUp,bag:drawBag};
const winSig=()=>JSON.stringify([wk,wtab,wnote,s.res&&Object.values(s.res).map(v=>v|0),s.army,(s.train||[]).length,s.huts.map(h=>h.k+h.l+(h.build?1:0)+(h.job?1:0)),s.hl,!!s.hallJob,timers().map(t=>t.id),s.boost,s.boost1h,s.boost3h,s.shards,s.deco,s.jwins]);
let touching=0;globalThis.addEventListener?.('pointerdown',()=>touching=Date.now(),true);
function drawWin(force){if(!wk||wk==='sel'||wk==='how'||HOMES[wk])return;const sig=winSig();if(!force&&(sig===wsig||Date.now()-touching<800))return live.forEach(([e,f])=>e.textContent=f());wsig=sig;live=[];const top=win.scrollTop;win.innerHTML='';DRAW[wk]();win.scrollTop=top}
// tapping a building or the hub opens its own window around the usual message and buttons
function showSel(){const m=$('msg');if(war||tool||moving||silent||uni.style.display!=='none'||altarBox.style.display!=='none')return;const has=sel||m.querySelector?.('button');if(!has||!m.textContent)return;if(wk!=='sel'){dockMsg();dockMenus();wk='sel';win.innerHTML='';winHead(sel?B[sel.k].i+' '+B[sel.k].n:'🏘️ Castle');win.append(m);win.style.display=''}else{const t=win.querySelector?.('.whead b');if(t)t.textContent=sel?B[sel.k].i+' '+B[sel.k].n:'🏘️ Castle'}
for(const e of [...m.querySelectorAll('button')])if(sel&&sel.small&&e.textContent.includes('back to walls'))e.remove();else if(sel&&isLook(sel)&&!isDeco(sel)){if(/^⬆️/.test(e.textContent))e.remove()}else if(sel&&isDeco(sel)){if(/^⬆️/.test(e.textContent))e.remove();else if(/^🗑/.test(e.textContent))e.textContent='🎒 Put back in the bag';else if(/^✥/.test(e.textContent))e.textContent='✥ Move'}
if(sel&&(sel.build||sel.job)&&!m.querySelector('.spd')){const b=document.createElement('button');b.className='spd';b.textContent='⏩ Use a speed-up';b.onclick=()=>openWin('bag');m.append(b)}}
const winSelect=select;select=function(x,z){winSelect(x,z);if(silent)return;const m=$('msg');if(sel||m.querySelector?.('button'))showSel();else if(wk==='sel'){dockMsg();wk=null;win.style.display='none';win.innerHTML=''}};
const winHub=hubTools;hubTools=function(){winHub();showSel()};
// ---- The first ten steps ----
const hasBuilt=k=>s.huts.some(h=>h.k===k&&!h.build),hasCrew=k=>s.huts.some(h=>h.k===k&&!h.build&&h.n+(h.sp||0)>0),armySize=()=>Object.values(s.army||{}).reduce((a,n)=>a+n,0);
// t = what to do · j = a word from the captain · how = the longer help · win = reward (the hand that points is in j5-start)
const STEPS=[
{t:'Build a wood hut',j:'We need wood. It does not walk in by itself.',how:'Tap 🏰, then 🔨 Build. Choose the Wood hut. The green dots show the way to the trees. A short way means more wood.',ok:()=>hasBuilt('wood'),win:{boost:2,food:30}},
{t:'Send somebody to work there',j:'Look around. It’s you. Congratulations.',how:'Tap the wood hut, then ➕ Villager.',ok:()=>hasCrew('wood'),win:{boost:2,wood:20,food:20}},
{t:'Build a fishing hut and send somebody',j:'A man swam ashore. He is wet and hungry.',how:'Build it at the water. Tap it when it is ready, then ➕ Villager. Nobody free? Tap the castle and train a villager.',ok:()=>hasCrew('fish'),win:{boost:2,wood:30,food:10}},
{t:'Build a living hut',j:'We need more beds. He snores.',how:'🏰 → Build → Living hut. Five more people can live here then.',ok:()=>hasBuilt('house'),win:{boost:3,food:30}},
{t:'Collect what they made',j:'See the bubble over the hut? Tap it.',how:'When a hut has something for you, a bubble floats over it. Tap the bubble.',ok:()=>!!s.gCollect,win:{boost:2,wood:30,food:20}},
{t:'Build a stone quarry and send somebody',j:'Two more people swam ashore. One brought a hammer.',how:'🏰 → Build → Stone quarry. It is built right into the grey rocks. Tap it when it is ready, then ➕ Villager.',ok:()=>hasCrew('stone'),win:{boost:3,wood:50,food:20}},
{t:'Build an archery',j:'There are claw marks around the castle. Fresh ones.',how:'🏰 → Build → War → Archery.',ok:()=>hasBuilt('archery'),win:{boost1h:1,wood:30,food:30,gold:20}},
{t:'Train your first soldier',j:'He used to be a baker. He throws well.',how:'🏰 → 🛡️ Army → Train 1, next to the archer. One villager becomes a soldier.',ok:()=>armySize()>0||(s.train||[]).length>0,win:{boost1h:2,wood:350,food:450,stone:40,gold:300}},
{t:'Learn to fight',j:'Two minutes. Nobody gets hurt, I promise.',how:'A practice battle. I show you what to tap, and nothing is lost.',ok:()=>!!s.gBattle,win:{boost1h:1,boost:3,food:100,wood:60}},
{t:'Win your first battle',j:'Now with real crabs.',how:'You need about 7 archers and 6 swordsmen. Every soldier was a villager before, so you also need beds and new villagers. If you lose, you only lose the soldiers who fell.',ok:()=>(s.clevel||1)>1,win:{shards:5,boost3h:1,boost1h:2,wood:150,stone:120,food:100,gold:80}}];
// the order in which the steps are shown: 15 and 16 are the altar and the first hero, before the first fight
const STEP_ORDER=[0,1,2,3,4,5,6,7,15,16,8,9,10,11,12,13,14],stepNow=()=>STEP_ORDER.find(i=>STEPS[i]&&!s.guide.done.includes(i));
const WIN_NAME={shards:n=>'🧩 '+n+' hero shards',boost:n=>'⏩ '+n+' speed-up'+(n>1?'s':'')+' of 5 minutes',boost1h:n=>'⏩ '+n+' speed-up'+(n>1?'s':'')+' of 1 hour',boost3h:n=>'⏩ '+n+' speed-up'+(n>1?'s':'')+' of 3 hours',wood:n=>'🪵 '+n+' wood',food:n=>'🐟 '+n+' food',stone:n=>'🪨 '+n+' stone',gold:n=>'🪙 '+n+' gold'};
function grant(w){for(const k in w)if(k==='shards'||k.startsWith('boost'))s[k]=(s[k]||0)+w[k];else s.res[k]=(s.res[k]||0)+w[k]}// guide gifts may go above the storage limit
const parties=[];let party=null;
function celebrate(title,text,won){parties.push({title,text,won})}
function showParty(){const p=parties.shift();if(!p)return;party=document.createElement('div');party.id='party';const box=we(party,'div',null,'box');we(box,'h3','🎉 '+p.title);we(box,'p',p.text);const ul=we(box,'ul');for(const l of p.won)we(ul,'li',l);const me=party;wbtn(box,'Continue',()=>{if(party!==me)return;party.remove?.();party=null});document.body?.append(party);fireworks(party);
try{jAudio();[523,659,784,1047].forEach((f,i)=>jTone(f,.3,'triangle',.2,null,i*.12));for(let i=0;i<5;i++)jNoise(.3,.25,3000,.2+i*.3)}catch(e){}}
function fireworks(host){for(let b=0;b<6;b++)setTimeout(()=>{if(host!==party)return;const x=12+Math.random()*76,y=8+Math.random()*50,c=['#ffd23f','#ff5a3a','#4fc3f7','#8fe36b','#ff8ad8','#fff'][b];for(let i=0;i<26;i++){const e=document.createElement('i'),a=i/26*6.283,r=60+Math.random()*70;e.className='spark';e.style.left=x+'%';e.style.top=y+'%';e.style.background=c;e.style.boxShadow='0 0 8px '+c;e.style.setProperty?.('--dx',Math.cos(a)*r+'px');e.style.setProperty?.('--dy',Math.sin(a)*r+'px');host.append(e);setTimeout(()=>e.remove?.(),1200)}},b*320)}
const guideBar=document.createElement('div');guideBar.id='guide';guideBar.style.display='none';$('top').append(guideBar);
function showHow(i){const g=STEPS[i];if(wk==='sel'){sel=null;say('')}dockMsg();dockMenus();wk='how';win.style.display='';win.innerHTML='';winHead('📜 '+g.t);we(win,'p',g.how);we(win,'b','You get:');for(const k in g.win)we(win,'div',WIN_NAME[k](g.win[k]));wbtn(win,'I know how this works, stop helping',()=>{s.guide.off=true;save();closeWin()})}
let guideShown='';
function guide(){if(!s.hub||war)return;if(!s.guide){// first time: an existing city gets credit for what it already did, in one go
s.guide={done:[]};if((s.hl||0)>0||armySize()>0){s.gCollect=true}if((s.clevel||1)>1)s.gBattle=true;const done=STEPS.map((g,i)=>[g,i]).filter(([g])=>g.ok());if(done.length){const sum={};for(const [g,i] of done){s.guide.done.push(i);for(const k in g.win)sum[k]=(sum[k]||0)+g.win[k]}grant(sum);celebrate('There you are!','You already did '+done.length+' of the '+STEPS.length+' first steps. Here is your reward.',Object.keys(sum).map(k=>WIN_NAME[k](sum[k])))}save()}
if(s.guide.off){guideBar.style.display='none';return}
STEPS.forEach((g,i)=>{if(!s.guide.done.includes(i)&&g.ok()){s.guide.done.push(i);grant(g.win);nuDone(g,i);save();ui()}});
const next=stepNow();if(next===undefined){guideBar.style.display='none';return}guideBar.style.display='';nuBar(next)}
const guideGoals=goals;goals=function(){if(s.hub&&!(s.guide&&(s.guide.off||s.guide.done.length>=STEPS.length))){$('goal').textContent='';return}guideGoals()};
const guideCollect=collect;collect=function(h){const r=resOf(h),before=s.res[r];guideCollect(h);if(s.res[r]>before)s.gCollect=true};
function decoCheck(){if(jo)return;for(const k in DECO){const d=DECO[k];if((s.jwins||0)>=d.wins&&!(s.decoGot||{})[k]){(s.decoGot=s.decoGot||{})[k]=true;(s.deco=s.deco||{})[k]=decoHave(k)+1;save();celebrate('Rare decoration!','Your '+d.wins+' joust wins earned a prize. Find it in your 🎒 Bag.',[d.i+' '+d.n])}}}
// a red dot when there is something worth doing
const trainable=k=>trainHomes(k).length&&!(k==='spear'&&spearLocked())&&k!=='heavy';
function armyReady(){return !!s.hub&&!(s.train||[]).length&&Object.keys(UNIT).some(k=>trainable(k)&&can(COST[k])&&smax(k)>0)}
function upReady(){if(!s.hub||busy()>=teams())return false;const hl=s.hl||0;if(hl<5&&!s.hallJob&&!hallNeed()&&can(HALL_UP()))return true;return s.huts.some(h=>!h.build&&!h.job&&!h.dmg&&!isW(h)&&!isLook(h)&&h.k!=='road'&&(h.l||1)<Math.min(5,hl+1)&&can(upCost(h)))}
function dots(){for(const [id,f] of [['abtn',armyReady],['ubtn',upReady]]){const e=$(id);if(e)e.className=f()?'ready':''}}
// ---- Bottom bar ----
{const bar=$('bar'),mk=(id,t,fn)=>{const e=document.createElement('button');e.id=id;e.textContent=t;e.onclick=fn;bar?.append(e);return e};const tog=k=>()=>wk===k?closeWin():openWin(k);
mk('abtn','🛡️ Army',tog('army'));mk('ubtn','⬆️ Upgrade',tog('up'));mk('bbtn','🎒 Bag',tog('bag'));mk('mbtn','⋯ More',()=>bar.classList.toggle('more'));
for(const [id,k] of [['tc','castle'],['tw','workers']]){const b=$(id);if(b)b.onclick=()=>wk===k?closeWin():openMenu(k)}}
const winUi=ui;ui=function(){winUi();for(const b of [...($('build').children||[])])if(b.textContent==='🔨 Build'){b.onclick=()=>wk==='build'?closeWin():openWin('build');b.className=''}};
let winAt=0;const winDress=dressUp;dressUp=function(){winDress();const now=Date.now();if(now-winAt<400)return;winAt=now;
if(war){if(war.started)s.gBattle=true;if(wk)closeWin();return}
if((tool||moving)&&wk)closeWin();
if(wk==='sel'){if(!$('msg').textContent||uni.style.display!=='none'||altarBox.style.display!=='none'){dockMsg();wk=null;win.style.display='none';win.innerHTML=''}else showSel()}else if(HOMES[wk])menuTick();else drawWin();
// other parts of the game open these menus by un-hiding them: show them as windows too
for(const k in HOMES){const e=$(HOMES[k]);if(wk!==k&&e&&e.parentNode!==win&&!e.className.includes('closed'))openMenu(k)}
dots();
if(typeof jo==='undefined'||!jo){guide();decoCheck();if(!party&&parties.length)showParty()}};


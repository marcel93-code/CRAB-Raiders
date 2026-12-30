// ===== THE START: washed ashore, one thing at a time. A hand points at the place to tap, buttons appear when they are needed =====
// s.nu = {st: how far the opening is, seen: buttons already shown}. Only new cities have it; older cities keep every button.
const nuEl=(id,html)=>{const e=document.createElement('div');e.id=id;if(html)e.innerHTML=html;e.style.display='none';$('frame').append(e);return e};
const nuCard=nuEl('nucard'),nuHandEl=nuEl('nuhand','<svg viewBox="0 0 48 60" width="48" height="60"><path d="M19 4c3.300 0 5.500 2.300 5.500 5.500V26l12 2.600c4 .9 6 3.600 5.600 7.600l-1.300 11.500C40.200 54 36 57.500 30.500 57.500H25c-4 0-6.800-1.500-9.300-4.700L5.500 39.500c-1.700-2.200-1.500-4.800.4-6.400 1.900-1.600 4.300-1.300 6 .4l1.600 1.700V9.500C13.500 6.300 15.700 4 19 4z" fill="#fff6df" stroke="#3a2814" stroke-width="3" stroke-linejoin="round"/></svg>'),nuToastEl=nuEl('nutoast');nuToastEl.setAttribute('aria-live','polite');nuCard.setAttribute('aria-live','polite');
const nuV=new T.Vector3(),nuNew=()=>!!s.nu,nuBusy=()=>!!(war||scene||party||film||(typeof jo!=='undefined'&&jo));
const nuBusyTalk=()=>!!(scene||party||film);const nuShown=e=>!!e&&e.getClientRects().length>0;
// ---- small messages that never stop the game ----
const nuQ=[];let nuTill=0;function nuSay(t,now){if(now){nuQ.length=0;nuTill=1}if(nuQ.length<5)nuQ.push(t)}
function nuToastTick(){const now=Date.now();if(wk||bpv){if(nuTill){nuToastEl.style.display='none';nuTill=1}return}if(nuTill&&now>nuTill){nuToastEl.style.display='none';nuTill=0}if(!nuTill&&nuQ.length&&!nuBusy()){nuToastEl.textContent=nuQ.shift();nuToastEl.style.display='';nuTill=now+3800;nuToastEl.animate?.([{opacity:0},{opacity:1}],220)}}
// ---- the wreck, the captain and three planks ----
const NU_BOAT=[-3.5,17.2],NU_CAP=[-.6,14.2],NU_PLANKS=[[5.6,15.6],[7.4,12.4],[3.4,11.6]];let nuWreck=null,nuPlanks=[],nuCapt=null;
function nuBuild(){nuWreck=new T.Group();const W='#7a5230',D='#5b3b20',L='#9a6b3f',g=nuWreck;
for(const n of [-1,1]){add(g,'box',W,n*1.05,.55,0,.16,.9,4.2).rotation.z=-n*.32;add(g,'box',D,n*1.2,1,-.2,.2,.14,3.700).rotation.z=-n*.3}
add(g,'box',D,0,.16,0,1.7,.16,4);add(g,'box',W,0,.65,-2.1,1.9,1,.18);for(const n of [-1,1])add(g,'box',W,n*.5,.6,2.3,.16,1,1.5).rotation.y=-n*.75;
const mast=add(g,'cyl',L,.3,1.500,.3,.2,3.2);mast.rotation.z=-.5;const sail=add(g,'box','#efe6cf',1.600,2.300,.3,.05,1.400,1.500);sail.rotation.z=-.5;add(g,'box','#c93a2f',1.62,2.300,.3,.06,.35,1.500).rotation.z=-.5;
add(g,'box',L,-2.300,.15,1,.3,.1,1.700).rotation.y=.7;add(g,'box',L,2.400,.12,-1.500,.3,.1,1.300).rotation.y=-.5;add(g,'cyl','#8a5a35',-2.200,.45,-1,.75,.85);add(g,'cyl','#4a3626',-2.200,.45,-1,.78,.12);
g.position.set(NU_BOAT[0],H(...NU_BOAT),NU_BOAT[1]);g.rotation.set(.05,.9,.14);sc.add(g);
nuCapt=crab();add(nuCapt,'ball','#f4f4f4',0,1.02,.17,.42,.42,.24);add(nuCapt,'cyl','#26324a',0,1.500,0,.6,.16);add(nuCapt,'cyl','#1c263a',0,1.440,.2,.5,.05,.4);nuCapt.position.set(NU_CAP[0],H(...NU_CAP),NU_CAP[1]);nuCapt.rotation.y=1.1;
nuPlanks=NU_PLANKS.map(([x,z],i)=>{const p=new T.Group();for(const n of [0,1,2])add(p,'box',n%2?W:L,(n-1)*.3,.14+n*.1,0,.28,.13,1.700).rotation.y=n*.35-.3;p.position.set(x,H(x,z),z);p.userData.i=i;sc.add(p);return p})}
function nuClear(){for(const o of [nuWreck,nuCapt,...nuPlanks])if(o)sc.remove(o);nuWreck=nuCapt=null;nuPlanks=[]}
// ---- the opening on the beach ----
const NU_HILL=[3,-1],nuNear=(p,r)=>Math.hypot(s.pos[0]-p[0],s.pos[1]-p[1])<r;
function nuText(b,small){const k=b+'|'+(small||'');if(nuCard.dataset.k!==k){nuCard.dataset.k=k;nuCard.innerHTML='';const e=we(nuCard,'b',b);if(small)we(nuCard,'span',small);e.animate?.([{opacity:.2},{opacity:1}],250)}nuCard.style.display=''}
function nuOpening(){if(!s.nu)s.nu={st:0,got:[],seen:[],x:s.pos[0],z:s.pos[1]};const N=s.nu;if(!nuWreck){nuBuild();zoom=19;find()}
nuCapt.rotation.y=Math.atan2(scout.position.x-nuCapt.position.x,scout.position.z-nuCapt.position.z);nuPlanks.forEach(p=>{p.visible=!N.got.includes(p.userData.i);p.rotation.y+=.006});
if(scene){nuCard.style.display='none';return nuPoint(null)}
if(N.st<2)for(const p of nuPlanks)if(p.visible&&nuNear([p.position.x,p.position.z],1.5)){N.got.push(p.userData.i);p.visible=false;s.res.wood+=5;sfx('build');nuSay(['Wood! It used to be our boat.','More boat.','That was the whole boat.'][N.got.length-1],true);if(N.got.length===3)N.st=2;else N.st=1;save();ui()}
if(N.st===0){nuText('Tap the sand to walk there.','That pile of wood looks useful.');const p=nuPlanks[0].position;return nuPoint([p.x,p.y+.3,p.z])}
if(N.st===1){nuText('Pick up the wood. '+N.got.length+' of 3','Our boat is in more places than before.');const p=nuPlanks.find(p=>p.visible)?.position;return nuPoint(p?[p.x,p.y+.3,p.z]:null)}
if(N.st===2){if(hillOf(...s.pos)&&slopeAt(s.pos[0],s.pos[1],3)<=1.5&&!rampWay(...s.pos)){N.st=3;target=null;nuToastEl.style.display='none';nuQ.length=0;save()}else{cx+=((s.pos[0]+NU_HILL[0])/2-cx)*.06;cz+=((s.pos[1]+NU_HILL[1])/2-cz)*.06;zoom+=(23-zoom)*.05;look();nuText('Go up the hill.','It is dry up there. I checked with one foot.');return nuPoint([NU_HILL[0],H(...NU_HILL)+.2,NU_HILL[1]])}}
if(N.st===3){nuText('Nice view. Stay here?','Or tap the ground and look around first.');return nuPoint(settleBtn)}}
// the three hills to choose from are still there, one tap away
const nuOther=document.createElement('button');nuOther.id='nuother';nuOther.textContent='Other hills';nuOther.style.display='none';nuOther.onclick=()=>{s.nu.hills=!s.nu.hills;settleTick()};$('frame').append(nuOther);
const nuSettle=settleTick;settleTick=function(){nuSettle();if(s.hub||!s.nu)return void(nuOther.style.display='none');const on=s.nu.st>=3&&!scene&&!war;settleBtn.style.display=on?'':'none';hillBar.style.display=on&&s.nu.hills?'':'none';nuOther.style.display=on&&!s.nu.hills?'':'none'};
settleBtn.textContent='🏠 Live here';
const nuSettled=settleBtn.onclick;settleBtn.onclick=()=>{nuSettled();if(!s.hub||!s.nu||s.nu.st===4)return;s.nu.st=4;nuClear();
// what the daily chest gives on the first day comes out of the sea, without a window on top of the first step
s.chest=new Date().toDateString();s.boost=(s.boost||0)+3;s.boost1h=(s.boost1h||0)+1;ecoLoot(1);save();ui();playScene([['cap','A castle? From one small boat? I won’t ask.'],['cap','That burning fish followed us out of the sea. He seems nice. Don’t hug him.']])};
// ---- where to tap next. A step gives back a button, a place on the map, or a reason to wait ----
const nuBtnOf=k=>{const b=btns.find(([b,key])=>key===k&&nuShown(b));return b?b[0]:nuShown(fab)?fab:null},nuClose=()=>win.querySelector('.whead button');
const nuOn=h=>[h.x,H(h.x,h.z)+1.2,h.z],nuFind=(root,f)=>[...root.querySelectorAll('button')].find(b=>nuShown(b)&&f(b.textContent)),nuCardBtn=(name,f)=>{const c=[...win.querySelectorAll('.card')].find(c=>c.querySelector('b')?.textContent.startsWith(name));return c&&[...c.querySelectorAll('button')].find(b=>f(b.textContent))};
const nuLeft=ms=>'Ready in '+dur(Math.max(0,ms-Date.now()))+'.';
function nuBuildAim(k){const h=s.huts.find(h=>h.k===k&&(h.build||h.gift));if(h&&h.gift)return{at:nuOn(h),say:'It is ready. Tap the present.'};if(h)return{wait:'Your builder is on it. '+nuLeft(h.build)};
if(bpv){const go=placeBar.querySelector('.go');return go&&!go.disabled?{at:go,say:'Good spot. Tap Build here.'}:{at:null,say:'Tap a free spot on the ground.'}}
if(busy()>=teams())return{wait:'Your builder is busy with something else.'};
if(!can(B[k].c)){const r=readyHuts()[0];return r&&!wk?{at:nuOn(r),say:'You need '+price(B[k].c)+'. Collect some first.'}:{wait:'You need '+price(B[k].c)+'.'}}
if(wk==='build'){const tab=WARB.includes(k)?'war':'eco';if(wtab!==tab)return{at:nuFind(win,t=>t.includes(tab==='war'?'War':'Economy')),say:'Tap '+(tab==='war'?'War.':'Economy.')};return{at:nuCardBtn(B[k].n,t=>t==='Build'),say:'Tap Build.'}}
if(wk)return{at:nuClose()};return{at:nuBtnOf('build'),say:fan.style.display==='none'&&nuShown(fab)?'Tap the castle button.':'Tap Build.'}}
function nuFolk(){if(wready())return{at:[s.hub[0],H(...s.hub)+3,s.hub[1]],btn:'Collect',say:'Somebody is waiting at the castle.'};
if(s.crabs+wq().length>=cap())return wq().length?{wait:'A villager is on the way. '+nuLeft(Math.min(...wq()))}:nuBuildAim('house');
if(wq().length)return{wait:'A villager is on the way. '+nuLeft(Math.min(...wq()))};if(s.res.food<10){const r=readyHuts()[0];return r?{at:nuOn(r),say:'You need 10 food.'}:{wait:'You need 10 food for a new villager.'}}
return{at:[s.hub[0],H(...s.hub)+1.5,s.hub[1]],btn:'🧑 Train villager',say:'You need one more villager. Tap the castle.'}}
function nuFolkAim(){const a=nuFolk();if(a.btn&&wk==='sel'&&!sel){const b=nuFind(win,t=>t.includes(a.btn));if(b)return{at:b}}else if(a.btn&&wk)return{at:nuClose()};return a}
function nuCrewAim(k){const h=s.huts.find(h=>h.k===k&&!h.build);if(!h||h.gift)return nuBuildAim(k);if(idle()<1)return nuFolkAim();if(wk==='sel'&&sel===h)return{at:nuFind(win,t=>t.startsWith('➕')),say:'Tap ➕ Villager.'};if(wk)return{at:nuClose()};return{at:nuOn(h),say:'Tap the '+B[k].n.toLowerCase()+'.'}}
function nuTrainAim(k,most=1){if(!trainHomes(k).length||s.huts.some(h=>h.k===k&&h.gift))return nuBuildAim(k);if(idle()<1)return nuFolkAim();if(!can(COST[k])){const r=readyHuts()[0];return r&&!wk?{at:nuOn(r),say:'You need '+price(COST[k])+'.'}:{wait:'You need '+price(COST[k])+'.'}}
if(!smax(k))return{wait:'The training ground is full. It won’t take long.'};if(wk==='army'){const nm=UNIT[k][0][0].toUpperCase()+UNIT[k][0].slice(1),big=smax(k);return{at:big>1&&big<=most&&nuCardBtn(nm,t=>t==='Train '+big)||nuCardBtn(nm,t=>/^Train \d+/.test(t)),say:'Tap Train.'}};if(wk)return{at:nuClose()};return{at:nuBtnOf('army'),say:'Open the Army.'}}
let nuCnt=null,nuCntAt=0;function nuArmyAim(){if(Date.now()-nuCntAt>900){nuCntAt=Date.now();nuCnt=counsel()}const n=nuCnt.n,on=(s.train||[]).length,a=(s.army||{}).archery||0,w=(s.train||[]).filter(q=>q.k==='archery').length;
if(n>0){const more='Soldiers: '+armySize()+' of about '+(armySize()+n)+'. ';if(on>=n)return{wait:more+'The rest is in training. '+nuLeft(Math.min(...s.train.map(q=>q.end)))};const q=nuTrainAim(a+w<7&&a+w<=(((s.army||{}).smith||0)+(s.train||[]).filter(q=>q.k==='smith').length)+4?'archery':'smith',n-on+2);return q.wait?{wait:more+q.wait}:{...q,say:more+(q.say||'')}}
if(wk==='scout')return{at:nuFind(win,t=>t.includes('Go to the battlefield')),say:'Ready. Off you go!'};if(wk)return{at:nuClose()};return{at:nuBtnOf('battle'),say:'We are enough. Tap Battle.'}}
function nuAimOf(i){switch(i){case 0:return nuBuildAim('wood');case 1:return nuCrewAim('wood');case 2:return nuCrewAim('fish');case 3:return nuBuildAim('house');
case 4:{const L=readyHuts(),up=h=>{const e=marks.get(h);if(!nuShown(e))return false;const q=e.getBoundingClientRect(),f=$('frame').getBoundingClientRect();return q.top>f.top+110&&q.bottom<f.bottom-50&&q.left>f.left&&q.right<f.right-50},h=L.find(up)||L[0];return wk?{at:nuClose()}:h?{at:up(h)?marks.get(h):nuOn(h),say:'Tap the bubble.'}:{wait:'They are working on it. Give them a moment.'}}
case 5:return nuCrewAim('stone');case 6:return nuBuildAim('archery');case 7:return nuTrainAim('archery');case 8:return wk?{at:nuClose()}:{at:nuGo,say:'Tap Practise.'};case 9:return nuArmyAim();
case 10:return bpv||tool?{}:wk==='build'?(wtab==='war'?{}:{at:nuFind(win,t=>t.includes('War'))}):wk?{at:nuClose()}:{at:nuBtnOf('build')};case 11:case 12:return wk==='walls'?{}:wk?{at:nuClose()}:{at:nuBtnOf('walls')};default:return{}}}
// ---- the line at the top: what to do, and a word from the captain ----
let nuGo=null,nuStep=-1,nuHint='';const nuHandOn=()=>s.nuHand!==undefined?s.nuHand:nuNew();
function nuBar(i){if(nuStep===i&&guideBar.firstChild)return;nuStep=i;nuHint='';guideBar.innerHTML='';const g=STEPS[i],t=we(guideBar,'div',null,'nut');we(t,'b',g.t);we(t,'span',g.j).id='nuj';t.onclick=()=>showHow(i);
nuGo=i===8?wbtn(guideBar,'⚔️ Practise',()=>{closeWin();jlStart()},'go'):null;const h=wbtn(guideBar,'👆',()=>{s.nuHand=!nuHandOn();save();h.className=nuHandOn()?'on':''},nuHandOn()?'on':'');h.setAttribute('aria-label','Show me where to tap')}
showHow=(old=>function(i){old(i);const b=[...win.querySelectorAll('button')];for(const e of b)if(/^👁/.test(e.textContent))e.remove();wbtn(win,'👆 Show me',()=>{s.nuHand=true;save();closeWin();nuStep=-1},'go')})(showHow);
// people from other wrecks swim ashore, so that nobody has to wait long before the first battle
function nuSwim(n){n=Math.min(n,cap()-s.crabs-wq().length);if(n<1)return;s.crabs+=n;nuSay(n===1?'🏊 Somebody swam ashore: +1 villager':'🏊 '+n+' people swam ashore: +'+n+' villagers');save()}
// after a step: a small message, and sometimes somebody swims ashore
function nuDone(g,i){const won=Object.keys(g.win).map(k=>WIN_NAME[k](g.win[k]));if(i===9)return celebrate('You won!','The crabs did not expect that. Neither did I. Now upgrade the castle: 🏰, then Upgrade. This pays for it.',won);if(i===STEPS.length-1)return celebrate('That was everything I know','From here on you are on your own. I will still talk, of course.',won);
sfx('win');nuSay('✓ '+won.map(w=>w.replace(/^(\S+) (\d+).*$/,'+$2 $1')).join('  '));if(s.nu&&(i===1||i===3))nuSwim(i===1?1:2);if(s.nu&&i===8){nuSwim(6);s.nu.more=s.huts.filter(h=>h.k==='house').length+1}}
// ---- the hand ----
let nuAt=null,nuGlide='';function nuPoint(at){nuAt=at||null;nuHandEl.style.display=at?'':'none';if(!at)return;const f=$('frame').getBoundingClientRect();let x,y;
if(Array.isArray(at)){nuV.set(...at).project(cam);const q=cv.getBoundingClientRect();x=q.left-f.left+(nuV.x+1)/2*q.width;y=q.top-f.top+(1-nuV.y)/2*q.height;
const key=at[0].toFixed(0)+','+at[2].toFixed(0);if(s.hub&&(x<30||x>f.width-70||y<110||y>f.height-120)&&nuGlide!==key&&!down){nuGlide=key;nxGlideTo(at[0],at[2]+3)}x=Math.max(20,Math.min(f.width-44,x));y=Math.max(100,Math.min(f.height-80,y))}
else{if(!nuShown(at))return void(nuHandEl.style.display='none');let r=at.getBoundingClientRect();if(win.contains(at)&&!at.closest('.whead')){const w=win.getBoundingClientRect();if((r.bottom>w.bottom||r.top<w.top+40)&&at.dataset.nu!=='1'){at.dataset.nu='1';at.scrollIntoView({block:'center'});r=at.getBoundingClientRect()}}x=r.left-f.left+r.width*.6;y=r.top-f.top+r.height*.6}
nuHandEl.style.left=Math.round(Math.min(x,f.width-46)-12)+'px';nuHandEl.style.top=Math.round(Math.min(y,f.height-50))+'px'}
// ---- buttons one by one ----
const nuDid=i=>!s.guide||s.guide.off||s.guide.done.includes(i),NU_OPEN={castle:1,workers:1,bag:2,collect:5,up:5,army:6,battle:8,tasks:9,joust:9,camp:9,walls:9,friends:10,more:11},NU_WHY={castle:'new villagers come from here',workers:'who works where',bag:'speed-ups, for people who hate waiting',collect:'everything at once',up:'make buildings better',army:'train soldiers',battle:'the crabs are waiting',tasks:'a small list for every day',joust:'a duel on crabs, once a day',camp:'the map of the whole island',walls:'archers up, crabs out',friends:'three villages down the coast',more:'the rest'};
const nuOpen=k=>!nuNew()||!NU_OPEN[k]||(s.clevel||1)>1&&NU_OPEN[k]<10||nuDid(NU_OPEN[k]);
function nuMenu(){if(!s.nu||!s.hub||war)return;const N=s.nu;N.seen=N.seen||[];for(const [b,k] of btns){const o=nuOpen(k);b.classList.toggle('nuoff',!o);if(o&&NU_OPEN[k]&&!N.seen.includes(k)){N.seen.push(k);if(!s.guide?.off)nuSay('New button: '+ACT[k][0]+' '+ACT[k][1]+', '+NU_WHY[k]+'.')}b.classList.toggle('nunew',o&&N.fresh===k)}}
// ---- once a frame ----
const nuDress=dressUp;let nuSlow=0;dressUp=function(){nuDress();const c=document.body.classList,start=!s.hub&&!war;c.toggle('nustart',start);c.toggle('nufew',!!s.nu&&!!s.hub&&!nuDid(6));nuToastTick();
if(start)return nuOpening();if(s.nu?.more&&hasBuilt('house')&&!war&&s.huts.filter(h=>h.k==='house'&&!h.build&&!h.gift).length>=s.nu.more){delete s.nu.more;if((s.clevel||1)<2)nuSwim(5)}if(nuWreck)nuClear();if(nuCard.style.display!=='none'&&!(war&&rtPrep()))nuCard.style.display='none';if(war){const b=s.nu&&(s.clevel||1)<2&&war.camp&&!war.test&&!war.defend&&typeof rtPrep==='function'&&rtPrep()&&!nuBusyTalk()&&nuFind(rtPanel,t=>/Start/.test(t));if(b){nuText('This is your army.','Leave them like this and press Start.');nuPoint(b)}else nuHandEl.style.display='none';return}nuMenu();
if(guideBar.style.display==='none'||wk==='how'||nuBusy()||!s.guide||s.guide.off){nuHandEl.style.display='none';return}
const gi=!wk&&!bpv&&nuHandOn()&&giftList()[0],a=(gi?{at:[gi.x,H(gi.x,gi.z)+1.2,gi.z],say:'It is ready. Tap the present.'}:nuAimOf(nuStep))||{},line=nuHandOn()?(a.wait?'⏳ '+a.wait:a.say):a.wait&&nuStep===9?a.wait:'';if(line!==nuHint){nuHint=line;const j=$('nuj');if(j)j.textContent=line||STEPS[nuStep]?.j||''}nuPoint(nuHandOn()&&!a.wait?a.at:null)};
// a finished new building is simply there: no window to close
const nuGift=openGift;openGift=function(q){if(q.h&&(q.h.l||1)===1){delete q.h.gift;save();lvGifts();sfx('win');say('');return}nuGift(q)};
// a new player's hut shows only what he needs: the button that sends somebody to work
const nuSel=showSel;showSel=function(){nuSel();if(!s.nu||nuDid(5)||wk!=='sel')return;for(const e of win.querySelectorAll('#msg button'))if(/^(⬆️|✥|🗑|➖|🏰 Upgrade|🏹|🎓)/.test(e.textContent)&&!(sel&&/^➖/.test(e.textContent)&&sel.n>0))e.style.display='none'};
{const c=document.createElement('style');c.textContent=`
#nucard{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);width:min(420px,calc(100% - 24px));box-sizing:border-box;z-index:12;background:#fff6df;color:#3a2814;border:3px solid #7a5a33;border-radius:16px;padding:10px 16px;text-align:center;box-shadow:0 6px 18px #0005;pointer-events:none}
#nucard b{display:block;font-size:20px;line-height:1.25}#nucard span{display:block;font-size:14px;margin-top:2px;opacity:.85}
#nuhand{position:absolute;z-index:40;pointer-events:none;width:48px;height:60px;filter:drop-shadow(0 3px 4px #0008)}#nuhand svg{display:block;animation:nuhand .7s infinite alternate ease-in-out}@keyframes nuhand{to{transform:translate(-3px,-10px) scale(1.08)}}
#nutoast{position:absolute;left:50%;transform:translateX(-50%);top:calc(150px + env(safe-area-inset-top,0px));width:max-content;max-width:min(360px,calc(100% - 90px));box-sizing:border-box;z-index:30;background:#2b2118f0;color:#fff6df;border-radius:14px;padding:9px 14px;font-size:14px;font-weight:700;text-align:center;pointer-events:none}
#guide .nut{flex:1;min-width:0;cursor:pointer}#guide .nut b{display:block;font-size:15px;line-height:1.2}#guide .nut span{display:block;font-size:13px;line-height:1.25;opacity:.85;margin-top:1px}#guide button{flex:none;margin:0}#guide button.on{background:var(--hi);color:var(--on)}#guide button.go{background:var(--hi);color:var(--on)}
#nuother{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:12;min-height:44px;font-size:14px}
body.nustart #cams,body.nustart #stats,body.nustart #goal,body.nustart #dock{display:none!important}body.nustart #nutoast{top:auto;bottom:26px}body.field #nuother{display:none!important}
body.nufew #stats b:nth-of-type(n+4){display:none}.nuoff{display:none!important}
@media (prefers-reduced-motion:reduce){#nuhand svg{animation:none}}@media (max-height:520px) and (orientation:landscape){#nucard{padding:6px 14px}#nucard b{font-size:17px}#nutoast{top:96px}#settlebtn{bottom:70px}#nuother{bottom:18px}}`;document.head.append(c)}

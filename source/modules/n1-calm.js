// ===== FEWER WINDOWS: small news instead of popups, related windows share tabs, drawn icons instead of emojis =====
// Only big moments still get a window: a new hero and the end of a chapter. Everything else is one line on the screen and stays in Bag → News
function note(p){const t=p.title.replace(/[.!]+$/,'')+'. '+(p.text||''),got=(p.won||[]).filter(Boolean).join(', ');s.news=[{t:t+(got?' ('+got+')':''),at:Date.now()},...(s.news||[])].slice(0,8);save();nuSay(p.title.replace(/[.!]+$/,'')+(got?': '+got:'')+'.')}
celebrate=function(title,text,won,big){const p={title,text,won:won||[],big};big||/^(Chapter|The war is over)/.test(title)?parties.push(p):note(p)};
{const old=parties.splice(0),add0=parties.push;parties.push=function(p){return p.big||/^(Chapter|The war is over)/.test(p.title)?add0.call(parties,p):(note(p),parties.length)};for(const p of old)parties.push(p)}
const calmBag=DRAW.bag;DRAW.bag=function(){calmBag();const l=s.news||[];if(!l.length)return;we(win,'h4','News');for(const n of l)we(win,'p',n.t,'news')};
function nuNews(k){nuSay('New: '+ACT[k][1]+' ('+NU_WHY[k]+')')}
// ---- One button for windows that belong together. The first one gives the button its place ----
const WGROUPS={build:['Build',['build','up']],battle:['Battle',['battle','camp']],tasks:['Daily',['tasks','friends']],castle:['City',['castle','workers','bag']]};
const WKEY={battle:'scout',look:'ui'},grpOf=k=>Object.keys(WGROUPS).find(g=>WGROUPS[g][1].includes(k)),wkOf=k=>WKEY[k]||k,actOf=w=>Object.keys(ACT).find(k=>wkOf(k)===w);
let calmWant='';const grpOpen=g=>WGROUPS[g][1].filter(k=>ACT[k]&&nuOpen(k));
function goTab(k){if(k==='joust'){closeWin();return joustOpen()}if(HOMES[k])openMenu(k);else openWin(wkOf(k))}
function grpTap(g){const l=grpOpen(g);if(wk&&l.includes(actOf(wk)))return closeWin();goTab(l.includes(calmWant)&&nuHandOn()?calmWant:l[0])}
// the tabs under the title of a window
const calmHead=winHead;winHead=function(title){calmHead(title);const me=actOf(wk),g=me&&grpOf(me);if(!g)return;const l=grpOpen(g);if(l.length<2)return;const r=we(win,'div',null,'wtabs');for(const k of l){const b=wbtn(r,ACT[k][1],()=>{if(k!==me)goTab(k)},k===me?'on':'');if(hot[k]?.()&&k!==me)b.classList.add('dot')}};
ACT.battle[1]='Next battle';ACT.look[1]='Settings';
// the hand still knows every single window: it points to the shared button first and then to the tab
nuBtnOf=k=>{calmWant=k;const g=grpOf(k),b=btns.find(([b,key])=>key===(g||k)&&nuShown(b));return b?b[0]:nuShown(fab)?fab:null};
const calmAim=nuAimOf;nuAimOf=function(i){const a=calmAim(i);if(a&&a.at===fab)a.say='Tap the castle button.';else if(a&&a.at){const e=btns.find(q=>q[0]===a.at);if(e&&grpOf(e[1]))a.say='Tap '+WGROUPS[grpOf(e[1])][0]+'.'}return a};
// ---- Drawn icons for the menu ----
Object.assign(RTI,{lances:'<path d="M4 4l14 14M20 4 6 18M16 20l4-4M8 20l-4-4"/><path d="M4 4l4 1-3 3zM20 4l-4 1 3 3z"/>',basket:'<path d="M3.500 10h17l-2 9h-13zM8 10l3-6M16 10l-3-6M9.500 13v3M14.500 13v3"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 1.500-2M4 12l1 1 1.500-2M4 18l1 1 1.500-2"/>',bag:'<path d="M6 9h12v11H6zM9 9V6.500a3 3 0 0 1 6 0V9M6 13h12"/>',castle:'<path d="M4 20V8h3v2h3V8h4v2h3V8h3v12zM10 20v-4a2 2 0 0 1 4 0v4"/>',map:'<path d="M3.500 6 9 4l6 2 5.500-2v14L15 20l-6-2-5.500 2zM9 4v14M15 6v14"/>',build:'<path d="m13 7 4 4M4 20l9.500-9.500M10 5l3-2 7 7-2 3-3-1-4-4z"/>',dots:'<path d="M5 12h.1M12 12h.1M19 12h.1" stroke-width="4"/>',talk:'<path d="M4 5h16v11H10l-4 4v-4H4z"/>'});
const MICO={build:'build',up:'advance',battle:'sword',army:'army',tasks:'list',collect:'basket',bag:'bag',joust:'lances',castle:'home',workers:'army',look:'gear',more:'dots',friends:'heart',camp:'map'};
function skinBtn(b,k){const t=WGROUPS[k]?WGROUPS[k][0]:ACT[k][1];b.innerHTML=rtIcon(MICO[k])+'<small>'+t+'</small>';b.setAttribute('aria-label',t)}
for(const [b,k] of btns){skinBtn(b,k);if(WGROUPS[k])b.onclick=()=>{fan.style.display='none';grpTap(k)}}
fab.innerHTML=rtIcon('castle');fab.setAttribute('aria-label','Menu');
const calmDress=dressUp;dressUp=function(){calmDress();if(war||!s.hub)return;for(const [b,k] of btns){const g=grpOf(k);if(!g)continue;if(g!==k)b.classList.add('gone');else{const l=grpOpen(g);b.classList.toggle('nuoff',!l.length);b.classList.toggle('dot',l.some(q=>hot[q]?.()))}}};
// ---- Cards show a picture only when it says something: a building, a soldier, a spell or a good ----
const calmPics=()=>new Set([...Object.values(B).map(b=>b.i),...Object.values(F2.units).map(u=>u.i||u.icon),...Object.values(SPELLS).map(x=>x.i),...Object.values(RN)]);
let calmSet=null;const calmCard=card;card=function(p,icon,...a){const r=calmCard(p,icon,...a),i=r.parentNode.querySelector('i');calmSet=calmSet||calmPics();if(i&&!calmSet.has(icon))i.remove();return r};
// ---- Heroes use their skill by themselves in Command view, but only when it is worth it ----
const autoOn=()=>s.autoSkill!==0,autoFlip=()=>{s.autoSkill=autoOn()?0:1;save()};
const hurtNear=(u,r,f)=>{const p=u.m.position;return around2(war.mine,p.x,p.z,r).filter(o=>!o.siege&&o.hp<o.max*f).length},foesNear=(u,r)=>{const p=u.m.position;return around2(war.foes,p.x,p.z,r).filter(o=>!o.st)};
// the tightest group of enemies he can reach
function autoSpot(u,range,area){let best=null,n=0;for(const t of foesNear(u,range).slice(0,24)){const q=t.m.position,c=around2(war.foes,q.x,q.z,area).length;if(c>n){n=c;best=q}}return[best,n]}
const AUTO={puffer:u=>foesNear(u,4.5).length>=3,eel:u=>foesNear(u,8).length>=4,octo:u=>foesNear(u,4.5).length>=4,hydra:u=>foesNear(u,6).length>=3,jelly:u=>hurtNear(u,8,.7)>=4,knight:u=>foesNear(u,9).length>=3};
function autoSpells(u){for(const k of loadout()){const S=F2.spell[k];if(k==='fireball'||k==='blink'||(war.cool[k]||0)>war.time||war.energy<S.cost)continue;let ok=false,aim=null;if(k==='heal')ok=hurtNear(u,7,.7)>=4;else if(k==='ward'||k==='cry')ok=foesNear(u,8).length>=4;else if(k==='summon')ok=foesNear(u,8).length>=3;else{const [q,n]=autoSpot(u,S.range-1,Math.max(2.5,S.area));ok=n>=4;aim=q}if(!ok)continue;const old=war.aim;if(aim)war.aim={x:aim.x,z:aim.z};try{if(cast2(k,true)){u.autoT=war.time+3;return}}finally{war.aim=old}}}
function autoSkill(u){if(!war||!war.over2||!autoOn()||!war.started||war.over||u.hp<=0||u.stun>0||war.time<(u.autoT||0))return;u.autoT=war.time+.5;if(u.champ){if(!(u.cool>0)&&AUTO[u.champ](u))heroSkill()}else if(heroId()==='fish')autoSpells(u)}
function autoB(b){const e=rtBtn(b,'<span>Uses skills by himself in Command view</span><b>'+(autoOn()?'On':'Off')+'</b>',()=>{autoFlip();jpDraw()},'autob');e.setAttribute('aria-pressed',autoOn())}
const calmMenu=rtMenuDraw;rtMenuDraw=function(){calmMenu();if(!rtMenu.classList.contains('open')||!champ())return;const e=rtBtn(rtMenu,'<span>Hero uses skills by himself</span><em>'+(autoOn()?'On':'Off')+'</em>',()=>{autoFlip();rtMenuDraw()});rtMenu.prepend(e)};
// ---- The Seahorse Knight joins in the story: beat him in a joust after battle 5 ----
function knightRider(){const r=jouster('#c23a2e','horse','#d9a520');for(const o of [...r.g.children])if(o!==r.rider&&o!==r.lance&&o!==r.shield)r.g.remove(o);r.legs.length=0;const g=r.g,A='#2fb59c',D='#1f8a78',W='#d8f3e6';
add(g,'ball',A,0,1.05,.05,1,1.15,1.2);add(g,'ball',W,0,.98,.35,.72,.95,.8);add(g,'ball',A,0,.62,-.35,.8,.75,.8);add(g,'ball',D,0,.36,-.75,.56,.5,.6);add(g,'ball',A,0,.3,-1.15,.4,.36,.44);add(g,'ball',D,0,.48,-1.42,.3,.3,.3);add(g,'ball',A,0,1.55,.62,.62,.85,.62);add(g,'ball',A,0,2,.82,.56,.6,.66);add(g,'cyl',A,0,1.93,1.3,.2,.62).rotation.x=1.45;add(g,'ball',D,0,1.88,1.62,.26,.24,.18);
for(const n of [-1,1]){add(g,'ball','#fff6d8',n*.24,2.08,.98,.18,.2,.16);add(g,'ball','#14100c',n*.29,2.08,1.03,.1,.12,.1)}for(let i=0;i<4;i++)add(g,'cone','#ffd98a',0,2.38-i*.26,.58-i*.13,.14,.34).rotation.x=-.7;add(g,'box','#d9a520',0,1.6,-.1,.95,.1,.8);return r}
function knightJoust(){if(war||awake('knight'))return;closeWin();altarBox.style.display='none';joustOpen();if(!jo)return;jsc.remove(jo.foe.g);jo.foe=knightRider();jo.foe.g.userData.rider=true;Object.assign(jo,{k:['the Seahorse Knight','#c23a2e','sea',[2,4,3],[3,4,2]],knight:1,real:false,streak:1});place2(14);joClear('Joust with the Seahorse Knight');jEl('p','Knock him off and he joins you. You can try as often as you like.');jEl('p','Tap to the beat. Then choose where to hit and what to protect. Up to '+ROUNDS+' rounds.');jEl('button','Start').onclick=startCharge;jEl('button','Later').onclick=joustClose}
const calmResult=joResult;joResult=function(){calmResult();if(!jo||!jo.knight)return;const draw=jo.iHit===jo.theyHit;if(draw&&jo.round<ROUNDS)return;const won=!draw&&jo.iHit;for(const p of joBox.querySelectorAll('p'))if(/no prizes/.test(p.textContent))p.textContent=won?'The Seahorse Knight joins you.':'He stays on his seahorse. Try again when you like.';for(const b of joBox.querySelectorAll('button'))b.remove();
if(won){(s.stars=s.stars||{}).knight=s.stars.knight||1;save();const h=HEROES.knight;jEl('button','Continue').onclick=()=>{joustClose();playScene(h.wake.map(t=>['knight',t]),()=>celebrate('New hero: '+h.n,h.about,[h.skill.n+': '+h.skill.d,'You can choose him at the altar or before a battle'],true))}}
else{jEl('button','Try again').onclick=()=>{joustClose();knightJoust()};jEl('button','Later').onclick=joustClose}};
let knightAt=0;const knightDress=dressUp;dressUp=function(){knightDress();const n=Date.now();if(n-knightAt<800)return;knightAt=n;if(war||scene||film||party||parties.length||jo||wk||!s.hub||!champ()||s.knightMet||awake('knight')||nowB()<=HEROES.knight.story||(s.told||0)<nowB()-1)return;s.knightMet=1;save();playScene([['knight','I am the Seahorse Knight. Beat me in a duel and I will fight for you.']],knightJoust)};
{const c=document.createElement('style');c.textContent=`
.gone{display:none!important}#fan .ic,#rail .ic,#nav .ic{width:28px;height:28px;display:block;margin:2px auto 0}#fab .ic{width:36px;height:36px;display:block;margin:auto}
.wtabs{display:flex;gap:6px;margin:0 0 8px}.wtabs button{flex:1;min-height:44px;margin:0;position:relative}.wtabs .on{background:var(--hi);color:var(--on)}
#win .news{margin:4px 0;font-size:13px;line-height:1.35}
#rts .autob{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:44px;padding:4px 12px;flex:none;font-size:13px}
#rts .pb.p-hero{height:226px}@media (max-height:520px) and (orientation:landscape){#rts .pb.p-hero{height:130px;overflow-y:auto}}
@media (prefers-reduced-motion:no-preference){#nuhand svg{animation-duration:1s}}`;document.head.append(c)}

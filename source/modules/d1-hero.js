// ---- Second hero: the Seahorse Knight, as strong as the Fire Fish but made to stop charges ----
const nxStars=()=>(s.stars||{}).knight||0,champ=()=>s.champ==='knight'&&nxStars()?'knight':'sea',NX_COST=[20,25,30],NX_CD=12;
function buyStar(){const n=nxStars();if(n>=3)return;const cost=NX_COST[n];if((s.shards||0)<cost)return say('You need '+cost+' hero shards. You have '+(s.shards||0)+'.');
s.shards-=cost;(s.stars=s.stars||{}).knight=n+1;if(!n)s.champ='knight';save();nxCityHeroKey='';celebrate(n?'The Seahorse Knight grows stronger':'New hero: the Seahorse Knight',n?'He now has '+(n+1)+' stars and a new look.':'He is chosen. Change hero in the scout report or at the altar.',['★'.repeat(n+1)])}
function nxKnightModel(stars){const g=new T.Group();g.legs=[];sc.add(g);const body=new T.Group();g.add(body);g.userData.body=body;
const sea=['#2bb3a3','#2bb3a3','#2b86c9','#7a55c7'][stars],trim=stars>2?'#f2c14a':stars>1?'#dfe6ee':'#e8893a';
for(const [y,z,r] of [[.95,.55,.55],[.75,.2,.75],[.7,-.25,.7],[.5,-.6,.5],[.25,-.75,.36],[.12,-.55,.26],[.2,-.38,.18]])add(body,'ball',sea,0,y,z,r,r*1.05,r);
add(body,'ball',sea,0,1.35,.75,.45,.6);add(body,'ball',sea,0,1.75,.9,.52,.45);add(body,'cyl',sea,0,1.68,1.3,.17,.6).rotation.x=1.45;for(const n of [-1,1]){add(body,'ball','#10222b',n*.2,1.85,1.05,.11,.11);add(body,'cone',trim,n*.15,2.1,.8,.14,.3);add(body,'box',trim,n*.42,.8,.15,.05,.5,.4).rotation.z=n*.5}
for(let i=0;i<4;i++)add(body,'cone',trim,0,1.55-i*.28,.42-i*.22,.14,.3).rotation.x=-.8;
const steel=stars>2?'#d9b85a':'#9aa9ba',dark='#5d6b7c',cloth='#b23a2e';
// caparison over the seahorse, saddle and legs in plate
add(body,'box',cloth,0,.95,-.12,1.08,.55,.95);add(body,'box',trim,0,.67,-.12,1.12,.1,.99);add(body,'box','#6b4222',0,1.26,-.1,.8,.16,.75);
for(const n of [-1,1]){add(body,'box',steel,n*.56,1.17,.08,.26,.3,.66);add(body,'box',dark,n*.6,.75,.32,.24,.64,.26);add(body,'box',steel,n*.6,.43,.44,.26,.16,.42)}
// breastplate, tabard, broad pauldrons and arms
add(body,'box',dark,0,1.45,-.12,.62,.3,.5);add(body,'box',steel,0,1.82,-.1,.84,.6,.56);add(body,'box',cloth,0,1.66,.2,.36,.66,.05);add(body,'box',trim,0,1.86,.23,.2,.2,.04).rotation.z=.785;
for(const n of [-1,1]){add(body,'ball',steel,n*.56,2.08,-.1,.54,.42,.58);add(body,'box',trim,n*.56,1.91,-.1,.44,.07,.5);add(body,'box',dark,n*.57,1.74,.08,.2,.42,.22);add(body,'box',steel,n*.57,1.6,.32,.22,.2,.46)}
// great helm with visor and plume, shield on the left arm
add(body,'cyl',steel,0,2.4,-.08,.46,.44);add(body,'ball',steel,0,2.6,-.08,.46,.24);add(body,'box','#1d2630',0,2.45,.15,.32,.07,.05);add(body,'box',trim,0,2.33,.155,.05,.22,.04);
add(body,'cone',cloth,0,2.86,-.14,.2,.5).rotation.x=-.45;add(body,'cone',cloth,0,2.8,-.34,.17,.48).rotation.x=-1.1;
add(body,'box',trim,-.82,1.62,.2,.08,.82,.66);add(body,'box',cloth,-.87,1.64,.2,.05,.66,.5);add(body,'ball',trim,-.9,1.66,.2,.08,.22,.22);
// a long cape in two falls
add(body,'box',cloth,0,1.72,-.52,.86,.82,.06).rotation.x=.38;add(body,'box',cloth,0,1.12,-.86,1.06,.66,.06).rotation.x=.8;if(stars>1)add(body,'box',trim,0,.89,-1.1,1.1,.1,.08).rotation.x=.8;
add(body,'cyl','#8a5a30',.6,1.7,.75,.11,2.8).rotation.x=1.5;add(body,'cone',trim,.6,1.8,2.3,.26,.55).rotation.x=1.5;add(body,'cyl',trim,.6,1.66,.15,.36,.12).rotation.x=1.5;
if(stars>2)for(let i=0;i<3;i++)add(body,'cone','#f2c14a',(i-1)*.18,2.65,-.02,.1,.25);g.scale.setScalar(1.15+.08*stars);return g}
const nxSeaModel=heroModel;heroModel=function(){return champ()==='knight'?nxKnightModel(nxStars()):nxSeaModel()};
// glide above the ground and turn smoothly
function nxGlide(m,dt,moving){const b=m.userData.body;if(!b)return m.parent===sc?fishStroll(m,dt,moving):undefined;const t=performance.now()/1000,want=m.rotation.y;let have=m.userData.yaw===undefined?want:m.userData.yaw;const d=Math.atan2(Math.sin(want-have),Math.cos(want-have));have+=d*Math.min(1,dt*7);m.userData.yaw=have;b.rotation.y=have-want;b.rotation.z=-Math.max(-.25,Math.min(.25,d*.5));b.rotation.x=moving?.12:0;b.position.y=.65+Math.sin(t*3)*.16}
const nxHero=f2Hero;f2Hero=function(){nxHero();const u=war.god;if(!u||champ()!=='knight')return;const p=1+.08*(nxStars()-1);u.champ='knight';u.n='Seahorse Knight';u.v*=1.15;u.d*=p;u.hp*=p;u.max=u.hp;u.cool=0;u.dash=0;if(!war.defend){u.face=Math.PI;u.m.rotation.y=Math.PI}};
const nxStep=heroStep2;heroStep2=function(u,dt){nxStep(u,dt);if(u.champ!=='knight')return;u.cool=Math.max(0,u.cool-dt);
if(u.dash>0){u.dash-=dt;u.face=u.dashDir;const p=u.m.position,x=Math.max(-F2.x,Math.min(F2.x,p.x+Math.sin(u.face)*17*dt)),z=Math.max(-F2.x,Math.min(F2.x,p.z+Math.cos(u.face)*17*dt));p.x=x;p.z=z;u.moved=true;u.m.rotation.y=u.face;
for(const f of war.foes)if(f.hp>0&&!u.hit.has(f)&&dist(u,f)<2.6){u.hit.add(f);hurt(f,u.d,u);f.stun=Math.max(f.stun||0,f.k==='stable'?2.5:1)}}
nxGlide(u.m,dt,u.moved);if(nxBtn){nxBtn.n.textContent=u.cool>0?Math.ceil(u.cool)+'s':'Charge';nxBtn.e.style.opacity=u.cool>0?'.45':'1'}};
let nxBtn=null;
function nxCharge(){const u=war&&war.god;if(!u||u.champ!=='knight'||u.hp<=0||war.over||!war.started||u.cool>0)return false;const t=war.foes.filter(f=>f.hp>0&&dist(u,f)<14).sort((a,b)=>dist(u,a)-dist(u,b))[0];
if(!u.moved&&t)u.face=Math.atan2(t.m.position.x-u.m.position.x,t.m.position.z-u.m.position.z);u.dashDir=u.face;u.dash=.55;u.hit=new Set();u.cool=NX_CD-nxStars();return true}
// strong against charges: crab riders hurt him half as much, and he hurts them more
const nxHurt=hurt;hurt=function(t,v,by,kind){if(by&&t.champ==='knight'&&by.k==='stable')v*=.5;if(by&&by.champ==='knight'&&t.k==='stable')v*=1.4;const real=nxHurt(t,v,by,kind);if(t.hp<=0&&!t.foe&&by&&by.foe&&!t.nxDown&&war){t.nxDown=1;const k=war.killers||(war.killers={});k[by.k]=(k[by.k]||0)+1}return real};
// one spell of his choice, plus the charge
const nxSpells=()=>[...new Set(['fireball','meteor',...loadout()])],nxSpell=()=>nxSpells().includes(s.knightSpell)?s.knightSpell:'fireball';
const nxControls=controls;controls=function(){nxControls();const u=war&&war.god;if(!u||u.champ!=='knight'||war.over||war.over2||!war.started)return;const k=nxSpell();war.slot=[k,k];
abil.innerHTML='';abilEls={};const mk=(id,icon,label,fn)=>{const e=document.createElement('button'),t=document.createElement('span'),n=document.createElement('small');t.textContent=icon;n.textContent=label;e.append(t,n);e.onpointerdown=ev=>{ev.preventDefault?.();fn(true)};e.onpointerup=e.onpointerleave=e.onpointercancel=()=>fn(false);e.title=label;abil.append(e);if(id==='charge')nxBtn={e,n};else abilEls[id]={e,n}};
mk('atk','⚔️','',on=>{war.keys.a=on});mk('charge','🐎','Charge',on=>{if(on)nxCharge()});mk(k,SPELLS[k].i,'',on=>{if(on){cast2(k);f2Hud()}});boom.style.display='none'};
function nxHeroCards(box){const n=nxStars(),a=card(box,'🔥','Fire Fish',['Casts all your spells.']);wbtn(a,champ()==='sea'?'✅ Chosen':'Choose',()=>nxPick('sea'));
const b=card(box,'🐎','Seahorse Knight'+(n?' '+'★'.repeat(n):''),['Stops charges: crab riders hurt him half as much. Charge button and one spell. As strong as the Fire Fish.'],n?'':'locked');
if(n)wbtn(b,champ()==='knight'?'✅ Chosen':'Choose',()=>nxPick('knight'));if(n<3)wbtn(b,(n?'★ Improve':'Unlock')+' · '+NX_COST[n]+' shards',()=>{buyStar();nxRedraw()});
if(n){const row=we(box,'div',null,'chips');we(row,'span','His spell: ');for(const k of nxSpells())wbtn(row,SPELLS[k].i+' '+SPELLS[k].n,()=>{s.knightSpell=k;save();nxRedraw()},nxSpell()===k?'on':'')}
we(box,'small','You have '+(s.shards||0)+' hero shards.')}
function nxPick(k){s.champ=k;save();nxCityHeroKey='';nxRedraw()}
function nxRedraw(){if(altarBox.style.display!=='none')drawAltar();else if(wk)drawWin(true)}
const nxScout=DRAW.scout;DRAW.scout=function(){nxScout();we(win,'h4','🦸 Hero for this battle');nxHeroCards(win)};
const nxAltar=drawAltar;drawAltar=function(){nxAltar();if(altarBox.style.display==='none')return;const box=document.createElement('div');box.className='nxhero';we(box,'b','🦸 Hero of the village and of battle');nxHeroCards(box);altarBox.append(box)};
// ---- The chosen hero walks the city with up to six soldiers in formation ----
let nxCityHero=null,nxCityHeroKey='',nxAt=0,nxLast=performance.now(),nxPos={x:0,z:0,dx:0,dz:1},nxGuards=[];
function nxWalk(){const now=performance.now(),dt=Math.min(.1,(now-nxLast)/1000);nxLast=now;if(!s.hub||war){if(nxCityHero)nxCityHero.visible=false;return}
const key=champ()+nxStars()+(s.god||'')+(s.hero||'');if(key!==nxCityHeroKey){nxCityHeroKey=key;if(nxCityHero)sc.remove(nxCityHero);nxCityHero=heroModel();nxCityHero.scale.multiplyScalar(.8)}
const loop=ptCity().foot;nxAt+=dt*1.4;nxPos=ptAt(loop,nxAt);const m=nxCityHero;m.visible=true;m.position.set(nxPos.x,H(nxPos.x,nxPos.z),nxPos.z);m.rotation.y=Math.atan2(nxPos.dx,nxPos.dz);nxGlide(m,dt,true);
nxGuards=crew.filter(c=>!c.hut&&!c.post&&c.kind!=='stable').slice(0,6)}
const nxSoldier=soldier;soldier=function(c,dt,posts){const i=nxGuards.indexOf(c);if(i<0||foes.length||war||!s.hub)return nxSoldier(c,dt,posts);
const back=1.7+Math.floor(i/2)*1.3,side=i%2?.8:-.8,p=nxPos;c.up=false;ptStep(c,p.x-p.dx*back-p.dz*side,p.z-p.dz*back+p.dx*side,dt);return true};
// the Jouster from the earlier beta becomes the Seahorse Knight, with the same stars
if((s.stars||{}).jouster&&!s.stars.knight){s.stars.knight=s.stars.jouster;delete s.stars.jouster;if(s.champ==='jouster')s.champ='knight';save()}


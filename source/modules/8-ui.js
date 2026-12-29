// ---- Orders from the player ----
const ICON={hold:'✋',advance:'⏩',move:'🚶',attack:'🎯',charge:'💨',retreat:'↩️'},WORD={hold:'holding',advance:'advancing',move:'marching',attack:'attacking',charge:'charging',retreat:'falling back'};
const selected=()=>F2K.filter(k=>(war.sel==='all'||war.sel===k)&&living(false,k).length);
function command(type,a){const ks=selected();if(!ks.length)return say('No soldiers selected.');let done=0;
if(type==='move'){const all=living(false).filter(u=>ks.includes(u.k)),c=centre(all);for(const k of ks){const d=centre(living(false,k));done+=order(false,k,'move',[a[0]+(d[0]-c[0]),a[1]+(d[1]-c[1])])}}
else if(type==='retreat'){const foes=living(true),f=foes.length?centre(foes):[0,-20];for(const k of ks){const c=centre(living(false,k)),dx=c[0]-f[0],dz=c[1]-f[1],l=hyp(dx,dz)||1;done+=order(false,k,'retreat',[c[0]+dx/l*8,c[1]+dz/l*8])}}
else if(type==='form'){if(war.sel==='all'){const c=centre(living(false)),foes=living(true),f=foes.length?centre(foes):[c[0],c[1]-5];war.form=a;const plan=armyPlan(false,c[0],c[1],Math.atan2(f[0]-c[0],f[1]-c[1]),a);for(const k of ks){const p=plan[k],g=war.groups['m'+k];if(!p||!g)continue;Object.assign(g,{x:p.x,z:p.z,face:p.face,form:p.form,order:'hold',target:null,dest:null});if(p.offs)living(false,k).forEach((u,i)=>{u.off=p.offs[i];u.form='circle'});else assign(g);done++}}
else for(const k of ks){if(!allowed(a,k)){say(F2.forms[a].n+' is not possible for '+F2.units[k].n.toLowerCase()+'.');continue}done+=order(false,k,'form',a)}}
else for(const k of ks)done+=order(false,k,type,a);
if(!done){if(type==='charge')say('They are still catching their breath. Charge again in a moment.');return}
const who=war.sel==='all'?'Whole army':F2.units[war.sel].n;say(who+': '+(type==='form'?'forming '+F2.forms[a].n.toLowerCase():type==='attack'?'attack the enemy '+F2.units[a].n.toLowerCase()+'!':type==='charge'?'charge!':type==='move'?'move!':type==='retreat'?'fall back!':type==='hold'?'hold this ground!':'advance!'))}
const nearest=(list,x,z,r)=>{let best=null;for(const u of list){if(u.hp<=0)continue;const d=hyp(u.m.position.x-x,u.m.position.z-z);if(d<r){r=d;best=u}}return best};
function f2Tap(q){if(!q||war.over)return;const {x,z}=q,own=nearest(war.mine.filter(u=>u!==war.god&&!u.magic),x,z,1.5),foe=nearest(war.foes,x,z,1.8);
if(!war.started){const p=war.pick,[hx,hz]=war.heroAt,zoneOK=(a,b)=>!war.grid.own[cell(a,b)]&&(war.defend?Math.abs(a)<=17&&Math.abs(b)<=17:Math.abs(a)<=18&&b>=6&&b<=21);
if(!p){if(hyp(hx-x,hz-z)<1.4){war.pick='hero';say('Hero selected. Tap a spot.')}else if(own){war.pick=own;say(F2.units[own.k].one+' selected. Tap a spot, or another soldier to swap.')}else say('Tap one of your soldiers first.');return warUI()}
if(p==='hero'){if(!zoneOK(x,z))return say('Stay inside your own area.');war.heroAt=[x,z];war.pick=null;showHero2();say('Hero placed.');return warUI()}
if(own&&own!==p){const a=p.m.position.clone(),b=own.m.position.clone(),off=p.off;p.m.position.copy(b);own.m.position.copy(a);p.off=own.off;own.off=off;war.pick=null;say('Swapped.');return warUI()}
if(!zoneOK(x,z))return say('Stay inside your own area.');p.m.position.set(x,f2Height(x,z),z);const g=groupOf(p);if(g){g.form='custom';for(const u of living(false,p.k)){u.off=local(g,u.m.position.x,u.m.position.z);u.form='custom'}}war.pick=null;war.form='custom';say('Moved.');return warUI()}
const pend=war.pending;
if(pend==='move'){war.pending=null;command('move',[x,z]);return warUI()}
if(pend==='attack'){if(!foe)return say('Tap an enemy soldier.');war.pending=null;command('attack',foe.k);return warUI()}
if(pend==='charge'){war.pending=null;command('charge',foe?foe.k:[x,z]);return warUI()}
if(own){war.sel=own.k;say(F2.units[own.k].n+' selected.');return warUI()}
if(war.sel!=='all'){if(foe)command('attack',foe.k);else command('move',[x,z]);return warUI()}}
// ---- Screen controls ----
const abil=document.createElement('div');abil.id='abil';abil.style.display='none';$('frame').append(abil);
const css=document.createElement('style');css.textContent='#abil{position:absolute;right:8px;display:grid;grid-template-columns:repeat(2,52px);gap:6px;z-index:6;direction:rtl}#abil button{width:52px;height:52px;border-radius:50%;padding:0;font-size:22px;position:relative;direction:ltr;touch-action:none;user-select:none;-webkit-user-select:none}#abil button small{position:absolute;left:0;right:0;bottom:-1px;font-size:10px;font-weight:800}#war .chips,#war .cmds{display:flex;gap:4px;flex:1 1 100%;flex-wrap:wrap}#war .chips button{flex:1;min-width:52px;padding:7px 2px;font-size:13px}#war .cmds button{flex:1 0 auto;padding:7px 6px;font-size:12px}body.field #cams{left:6px;right:auto;top:6px;flex-direction:row}body.field #cams button{width:34px;height:34px}body.field #find{display:none}body.field #hitfx{top:52px}#uni.result{inset:6% 14px auto;max-height:86%;overflow:auto}#uni.result p{margin:7px 0}';document.head?.append(css);
let chipEls={},abilEls={};
warUI=function(){if(!f2On()){abil.style.display=pad2.style.display='none';document.body?.classList?.remove('field');return uiCity()}
document.body?.classList?.add('field');$('top').style.display='none';$('fp').style.display='none';const p=$('war');p.innerHTML='';chipEls={};
const row=c=>{const d=document.createElement('div');d.className=c;p.append(d);return d},btn=(parent,t,fn,on)=>{const e=document.createElement('button');e.textContent=t;if(on)e.className='on';e.onclick=()=>{fn();e.blur?.();warUI()};parent.append(e);return e};
const status=document.createElement('div');status.id='bstat2';p.append(status);
if(war.over){f2Hud();controls();return}
if(!war.started){const f=row('cmds');for(const [k,F] of Object.entries(F2.forms))if(k!=='custom')btn(f,F.i+' '+F.n,()=>f2Deploy(k),war.form===k);
if(war.test&&!war.defend){const m=row('cmds');F2.maps.forEach((map,i)=>btn(m,'🗺️ '+map.n,()=>{f2Map=i;begin()},f2Map===i))}
const c=row('cmds');btn(c,'🔥 Fire Fish · level '+heroLevel(),()=>{s.hero='fish';save();showHero2()},heroKind()==='fish');if(s.god)btn(c,GODS[s.god][0],()=>{s.hero='god';save();showHero2()},heroKind()!=='fish');
btn(c,'✨ Spells',()=>{war.spellsOpen=!war.spellsOpen},war.spellsOpen);if(war.pick)btn(c,'✖ Deselect',()=>{war.pick=null});
if(war.spellsOpen){const sp=row('cmds');for(const k of Object.keys(F2.spell).slice(2)){const on=chosen().includes(k),open=knows(k);btn(sp,SPELLS[k].i+' '+SPELLS[k].n+(open?'':' 🔒 level '+F2.unlock[k]),()=>{if(!open)return say('Unlocks at hero level '+F2.unlock[k]+', or study it at your altar.');let l=chosen();if(on)l=l.filter(x=>x!==k);else l=[...l.slice(-3),k];s.loadout=l;save()},on)}}
btn(c,'🏠 Leave',leave);btn(c,'✅ Start battle',startBattle).classList?.add('go')}
else{const chips=row('chips');for(const k of ['all',...F2K]){if(k!=='all'&&!living(false,k).length)continue;chipEls[k]=btn(chips,'',()=>{war.sel=k;war.pending=null},war.sel===k)}
const c=row('cmds'),pend=(t,k)=>btn(c,t,()=>{war.pending=war.pending===k?null:k;if(war.pending)say(k==='move'?'Tap where to go.':k==='attack'?'Tap the enemy to attack.':'Tap an enemy, or a spot, to charge.')},war.pending===k),now=(t,k)=>btn(c,t,()=>{war.pending=null;command(k)});
pend('🚶 Move','move');now('✋ Hold','hold');pend('🎯 Attack','attack');pend('💨 Charge','charge');now('↩️ Retreat','retreat');now('⏩ Advance','advance');btn(c,'🔁 Formation',()=>{war.formOpen=!war.formOpen},war.formOpen);
if(living(false,'archery').length)btn(c,'🏹 Volley',()=>volley2());
if(war.formOpen){const f=row('cmds');for(const [k,F] of Object.entries(F2.forms))if(k!=='custom')btn(f,F.i+' '+F.n,()=>{war.formOpen=false;command('form',k)})}
const e=row('cmds');btn(e,war.over2?'🎥 Hero view':'👁 Army view',()=>{war.over2=!war.over2},war.over2);for(const [v,t] of [[0,'⏸'],[1,'1×'],[2,'2×']])btn(e,t,()=>{war.speed=v},war.speed===v);btn(e,'❤️',()=>{war.bars=war.bars===false});btn(e,'🏠 Leave',leave)}
controls();f2Hud()};
function volley2(){if((war.volleyAt||0)>war.time)return say('Volley ready in '+Math.ceil(war.volleyAt-war.time)+' s.');let n=0;for(const u of living(false,'archery')){const t=pick(u,war.foes,farOf(u));if(t&&!war.foes.some(o=>o.hp>0&&o.type!=='archer'&&dist(u,o)<2.5)){u.face=Math.atan2(t.m.position.x-u.m.position.x,t.m.position.z-u.m.position.z);f2Arrow(u,t,u.d,{volley:true});u.wait=u.cd*1.5;u.swing=.9;u.done=true;n++}}if(!n)return say('No archer has a free shot right now.');war.volleyAt=war.time+9;say(n+' archers loose a volley!')}
function controls(){const playing=war.started&&!war.over&&war.god&&!war.over2,touch=playing&&!mouseUser();pad.style.display=pad2.style.display=touch?'':'none';abil.style.display=playing?'':'none';if(!playing){war.held=null;return}
abil.innerHTML='';abilEls={};const mk=(k,icon,fn)=>{const e=document.createElement('button'),t=document.createElement('span'),n=document.createElement('small');t.textContent=icon;e.append(t,n);e.onpointerdown=ev=>{ev.preventDefault?.();fn(true)};e.onpointerup=e.onpointerleave=e.onpointercancel=()=>fn(false);abil.append(e);abilEls[k]={e,n};return e};
mk('atk','⚔️',on=>{war.keys.a=on});for(const k of ['fireball','meteor',...chosen()])mk(k,SPELLS[k].i,on=>{if(on){cast2(k);f2Hud()}}).title=SPELLS[k].n}
function f2Hud(){const e=$('bstat2');if(!e||!f2On())return;const mine=living(false),foes=living(true).length;
if(!war.started)e.textContent='Your army '+mine.length+' · enemy '+foes+' · '+war.map.n;else{const g=war.sel!=='all'&&war.groups['m'+war.sel];e.textContent='You '+mine.length+' · enemy '+foes+(war.god?' · ❤️ '+Math.ceil(war.god.hp)+' · ⚡ '+Math.floor(war.energy):'')+(g?' · '+F2.units[war.sel].n+' '+WORD[g.order]:'')}
for(const [k,b] of Object.entries(chipEls)){if(k==='all')b.textContent='All '+mine.length;else{const g=war.groups['m'+k];b.textContent=F2.units[k].i+' '+living(false,k).length+(g?' '+ICON[g.order]:'')}}
for(const [k,a] of Object.entries(abilEls)){if(k==='atk')continue;const S=F2.spell[k],left=(war.cool[k]||0)-war.time;a.n.textContent=left>.95?Math.ceil(left)+'s':'';a.e.style.opacity=left>.05||war.energy<S.cost?'.45':'1'}
if(abil.style.display!=='none'){const up=Math.round($('dock').getBoundingClientRect?.().height||150)+14;pad.style.bottom=pad2.style.bottom=up+'px';abil.style.bottom=(up+(mouseUser()?0:118))+'px'}}
// ---- Marks: who is selected, where they go, what they attack ----
const flagGeo=new T.RingGeometry(.7,1.05,24),MARK={sel:new T.MeshBasicMaterial({color:'#ffe14a'}),tg:new T.MeshBasicMaterial({color:'#ff2a1a'}),form:new T.MeshBasicMaterial({color:'#ffffff'}),move:new T.MeshBasicMaterial({color:'#35d0ff',transparent:true,opacity:.85,depthTest:false,side:T.DoubleSide})};
function marksF(){const targets=new Set();if(war.started&&!war.over)for(const k of selected()){const g=war.groups['m'+k];if(g&&(g.order==='attack'||g.order==='charge')&&g.target)targets.add(g.target)}
for(const u of war.mine.concat(war.foes)){const want=u===war.god?'':war.pick===u?'sel':!u.foe&&war.started&&war.sel===u.k?'sel':u.foe&&targets.has(u.k)?'tg':u.inSlot&&(u.form==='shield'||u.form==='pike'||u.form==='circle')&&!u.foe?'form':u.foe&&u.form==='pike'&&u.inSlot?'form':'';if(want===(u.ringK||''))continue;if(u.ring)u.m.remove(u.ring);u.ring=null;u.ringK=want;if(want){u.ring=new T.Mesh(ringGeo,MARK[want]);u.ring.rotation.x=-Math.PI/2;u.ring.position.y=.12;u.m.add(u.ring)}}
for(const k of F2K){const g=war.groups['m'+k],d=g&&war.started&&!war.over&&(g.order==='move'||g.order==='retreat')?g.dest:g&&g.order==='charge'&&!g.target?[g.x,g.z]:null;let m=war.marksF[k];if(d){if(!m){m=war.marksF[k]=new T.Mesh(flagGeo,MARK.move);m.rotation.x=-Math.PI/2;sc2.add(m)}m.position.set(d[0],f2Height(d[0],d[1])+.15,d[1]);m.visible=true}else if(m)m.visible=false}}
// ---- Camera ----
const aimField=aim;aim=function(){if(!f2On())return aimField();held.visible=guard.visible=false;if(!reticle.parent)sc2.add(reticle);const h=war.god,y=war.cyaw||0,m=war.zm||1,sn=Math.sin(y),cs=Math.cos(y),asp=cam2.aspect||1,tall=asp<1;
if(war.mouse&&h)war.aim=ground(war.mouse.x,war.mouse.y)||war.aim;if(war.pad2&&h){const {x,y:v}=war.pad2,l=hyp(x,v);if(l>.2){const d=Math.min(1,l)*15,f=-v;war.aim={x:h.m.position.x+(-sn*f+cs*x)/l*d,z:h.m.position.z+(-cs*f-sn*x)/l*d};war.showAim=war.time+1}}
let px,py,pz,lx,lz;if(war.started&&h&&!war.over2){const p=h.m.position,back=(tall?13:11)*m;cam2.fov=50;px=p.x+sn*back;py=(tall?22:17)*m;pz=p.z+cs*back;lx=p.x-sn*1.5;lz=p.z-cs*1.5}
else{cam2.fov=50;const d=Math.max(48,Math.min(78,21/(Math.tan(25*Math.PI/180)*asp)))*m;lx=0;lz=war.started?0:war.siege?11:war.camp?7:4;px=lx+sn*d*.5;py=d*.86;pz=lz+cs*d*.5}
if(war.shake>0){war.shake-=.016;px+=(Math.random()-.5)*war.shake;pz+=(Math.random()-.5)*war.shake}
cam2.updateProjectionMatrix();cam2.position.set(px,py,pz);cam2.lookAt(lx,0,lz);
const show=h&&war.started&&!war.over&&!war.over2&&war.aim&&(mouseUser()||war.time<(war.showAim||0));reticle.visible=!!show;if(show){const [x,z]=aimPoint2(18);reticle.position.set(x,f2Height(x,z)+.15,z);retRing.scale.setScalar(.9);retMat.color.set('#ff3b1d')}marksF()};
const hudOld=hud;hud=function(){return f2On()?f2Hud():hudOld()};
let hudAt=0;const fogField=fog;fog=function(){if(!f2On())return fogField();if(Date.now()-hudAt>250){hudAt=Date.now();f2Hud()}};
// ---- Touch and mouse ----
const aimStick=e=>{if(!f2On()||!war.pad2)return;const r=pad2.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=hyp(x,y);if(l>1){x/=l;y/=l}war.pad2={x,y};knob2.style.transform='translate('+x*35+'px,'+y*35+'px)';war.mouse=null;war.held=hyp(x,y)>.2?0:null};
pad2.onpointerdown=e=>{e.preventDefault?.();try{pad2.setPointerCapture(e.pointerId)}catch(x){}if(f2On()){war.pad2={x:0,y:0};aimStick(e)}};pad2.onpointermove=aimStick;pad2.onpointerup=pad2.onpointercancel=()=>{if(war){war.pad2=null;war.held=null}knob2.style.transform=''};
let press=null;const downField=cv.onpointerdown,moveField=cv.onpointermove,upField=cv.onpointerup;
cv.onpointerdown=e=>{if(!f2On())return downField&&downField(e);if(press&&e.pointerId!==press.id){press.drag=true;press.multi=true;return}press={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,drag:false};
if(e.pointerType==='mouse'&&war.started&&!war.over&&war.god&&!war.over2&&!war.pending&&(e.button===0||e.button===2)){press.fire=true;war.mouse={x:e.clientX,y:e.clientY};war.aim=ground(e.clientX,e.clientY);war.held=e.button===0?0:1;cast2(war.slot[war.held]);f2Hud()}};
cv.onpointermove=e=>{if(!f2On())return moveField&&moveField(e);if(e.pointerType==='mouse')war.mouse={x:e.clientX,y:e.clientY};if(!press||e.pointerId!==press.id||press.fire||press.multi)return;if(hyp(e.clientX-press.x,e.clientY-press.y)>10)press.drag=true;if(press.drag)war.cyaw-=(e.clientX-press.px)*.008;press.px=e.clientX};
cv.onpointerup=cv.onpointercancel=e=>{if(!f2On())return upField&&upField(e);if(!press||e.pointerId!==press.id)return;const q=press;press=null;if(q.fire){war.held=null;return}if(q.drag||e.type==='pointercancel')return;if(e.button===2){war.pending=null;return warUI()}f2Tap(ground(e.clientX,e.clientY))};
globalThis.addEventListener?.('keydown',e=>{if(!f2On()||war.over)return;const key=e.key.length>1?e.key:e.key.toLowerCase(),move={w:'f',s:'b',a:'l',d:'r',' ':'a'}[key];if(move){war.keys[move]=true;e.preventDefault();return}if(!war.started||e.repeat)return;
const list=['fireball','meteor',...chosen()],n='123456'.indexOf(key);if(n>=0&&list[n]){cast2(list[n])}else if(key==='v'){war.over2=!war.over2}else if(key==='Tab'){e.preventDefault();const ks=['all',...F2K.filter(k=>living(false,k).length)];war.sel=ks[(ks.indexOf(war.sel)+1)%ks.length]}
else if({m:'move',t:'attack',c:'charge'}[key]){war.pending={m:'move',t:'attack',c:'charge'}[key];say('Now click the target.')}else if({h:'hold',r:'retreat',g:'advance'}[key]){war.pending=null;command({h:'hold',r:'retreat',g:'advance'}[key])}else if(key==='f'){war.formOpen=!war.formOpen}else return;warUI()});
globalThis.addEventListener?.('keyup',e=>{if(!f2On())return;const move={w:'f',s:'b',a:'l',d:'r',' ':'a'}[e.key.length>1?e.key:e.key.toLowerCase()];if(move)war.keys[move]=false});
// words in the city that belonged to the castle battles
RES.sapper.n='Charge drill (+10% charge damage)';RES.spell.n='Magic protection spell';Object.assign(UNLOCKS,{sapper:'Harder-hitting charges',drill:'Tougher formations'});GOALS[7][0]='Win a campaign battle';

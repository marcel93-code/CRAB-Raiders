// ---- Gates: the door opens for your own people and closes behind them ----
const gateLook0=gateLook;gateLook=function(g,gp){gateLook0(g,gp);const door=new T.Group(),wood=[mat('#4a2a14'),mat('#8a5a30'),mat('#33363c')];for(const c of g.children.slice())if(wood.includes(c.material))door.add(c);g.add(door);g.userData.door=door};
function gateDoor(g,want,dt){const d=g.userData.door;if(!d)return;const u=g.userData;u.hold=want?1.2:Math.max(0,(u.hold||0)-dt);u.open=Math.max(0,Math.min(1,(u.open||0)+(u.hold>0?dt:-dt)*2.5));d.scale.y=1-.9*u.open;d.position.y=2.55*.9*u.open}
let cityGrid=null,cityKey='';
function cityWalls(){const key=s.hub+'|'+s.huts.map(h=>h.k+h.x+','+h.z+(h.gp??'')).join(';');if(key===cityKey)return cityGrid;cityKey=key;cityGrid=null;const solidH=s.huts.filter(h=>isW(h)||h.k.endsWith('tower'));if(!solidH.some(isW))return null;const g=new Uint8Array(W*W);
for(const h of solidH){if(h.k==='gatewall'&&h.gp!==undefined)continue;const x0=h.x-s.hub[0],z0=h.z-s.hub[1];for(let x=Math.ceil(x0-1.1);x<=x0+1.1;x++)for(let z=Math.ceil(z0-1.1);z<=z0+1.1;z++)if(hyp(x-x0,z-z0)<=1.15&&Math.abs(x)<=24&&Math.abs(z)<=24)g[cell(x,z)]=1}return cityGrid=g}
const walkCity=walk;walk=function(m,to,dt,speed){if(war||!s.hub||!crew.some(c=>c.m===m))return walkCity(m,to,dt,speed);const g=cityWalls();if(!g)return walkCity(m,to,dt,speed);
const p=m.position,a={x:p.x-s.hub[0],z:p.z-s.hub[1]},b=[to[0]-s.hub[0],to[1]-s.hub[1]];if(Math.max(Math.abs(a.x),Math.abs(a.z),Math.abs(b[0]),Math.abs(b[1]))>23||clearLine(g,a,b))return walkCity(m,to,dt,speed);
const u=m.userData,k=Math.round(to[0])+','+Math.round(to[1]);if(u.pk!==k||u.pg!==cityKey||performance.now()-u.pt>1500){const r=route(g,a,b);u.path=r.reached?r.path:null;u.pk=k;u.pg=cityKey;u.pt=performance.now()}
if(!u.path)return walkCity(m,to,dt,speed);while(u.path.length>1&&hyp(u.path[0][0]-a.x,u.path[0][1]-a.z)<.6)u.path.shift();if(!u.path.length||(u.path.length===1&&hyp(u.path[0][0]-a.x,u.path[0][1]-a.z)<.6))return walkCity(m,to,dt,speed);walkCity(m,[u.path[0][0]+s.hub[0],u.path[0][1]+s.hub[1]],dt,speed);return false};
let gateT=performance.now();const dressGate=dressUp;dressUp=function(){dressGate();const now=performance.now(),dt=Math.min(.1,(now-gateT)/1000);gateT=now;if(war||!s.hub)return;s.huts.forEach((h,i)=>{const m=meshes[i+1];if(h.k!=='gatewall'||h.gp===undefined||h.small||!m)return;gateDoor(m,crew.some(c=>hyp(c.m.position.x-h.x,c.m.position.z-h.z)<3.2),dt)})};
// ---- Setting up a battle ----
let f2Map=0;
// Whatever leaves the battlefield also leaves the graphics memory (bone textures, one-off shapes). Shared shapes stay.
const sharedGeo=new Set([...Object.values(geo),ringGeo]);
function freeTree(o){o.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose();else if(m.isMesh&&!sharedGeo.has(m.geometry))m.geometry.dispose()})}
for(const S of [sc2,extraSc]){const take=S.remove;S.remove=function(...l){for(const o of l)if(o&&(o.children.length||o.isMesh&&!sharedGeo.has(o.geometry)))freeTree(o);return take.apply(this,l)}}
function f2Clean(){if(!war||!war.f2)return;for(const l of [war.shots,war.bolts,war.fx2,war.rings])for(const o of l)sc2.remove(o.m);for(const m of Object.values(war.marksF))sc2.remove(m);if(war.zone)sc2.remove(war.zone);for(const l of [war.mine,war.foes,war.dead,war.st])for(const o of l)sc2.remove(o.m);if(war.heroM)sc2.remove(war.heroM);sqTags(true)}
function cityStructures(){const add2=(k,x,z,hp,extra={},src)=>{const m=building(k==='hall'?'hub':k),o=unit({k,st:'s',foe:false,d:0,cd:2,def:0,src,type:'',...extra},m,x,z,hp,k.endsWith('tower')?5:3);o.bar.visible=false;war.st.push(o);return o};
add2('hall',0,0,1e9);for(const h of s.huts){const x=h.x-s.hub[0],z=h.z-s.hub[1],l=h.l||1;if(Math.abs(x)>18||Math.abs(z)>18)continue;const q=.6+.4*l;
if(isW(h))add2(h.k,x,z,({sandwall:700,rwall:1600}[h.k]||1100)*q*(1+.2*lvl('reinforce')),{},h);else if(h.k.endsWith('tower'))add2(h.k,x,z,1200*q,{d:(h.k==='tower'?16:10)*q,r:12},h);else add2(h.k,x,z,1e9,{},h)}
link(war.st.filter(o=>isFort(o.k)).map(o=>({k:o.k,x:o.m.position.x,z:o.m.position.z,m:o.m})));for(const o of war.st){if(o.k==='gatewall'&&o.src&&o.src.gp!==undefined){const rot=o.m.rotation.y;gateLook(o.m,o.src.gp);o.m.rotation.y=rot}try{squash(o.m,[o.bar,o.m.userData.door,...flags])}catch(e){}}}
// practice battle: equal armies of this size, nothing is lost and nothing is won
let f2Size=50;const PRACTICE={smith:.36,spear:.22,archery:.28,stable:.14};
function practiceArmy(){const list=[];for(const k in PRACTICE)for(let i=0;i<Math.round(f2Size*PRACTICE[k]);i++)list.push(k);while(list.length<f2Size)list.push('smith');list.length=f2Size;const M=['smith','archery','spear','stable'].map(modifiers),forms=['line','shield','checker','wedge','flank','pike'];return{list,boost:M.reduce((a,m)=>a+Math.sqrt(m.hp*m.attack),0)/4,tier:3,form:forms[Math.floor(Math.random()*forms.length)]}}
function armyCounts(){const have={};for(const k of F2K)have[k]=war.test?Math.round((PRACTICE[k]||0)*f2Size):(s.army||{})[k]||0;const total=F2K.reduce((a,k)=>a+have[k],0),n={};let left=Math.min(F2.max,total);
for(const k of F2K){n[k]=Math.min(left,have[k],Math.round(have[k]*Math.min(1,F2.max/Math.max(1,total))));left-=n[k]}for(const k of F2K)while(left>0&&n[k]<have[k]){n[k]++;left--}return n}
begin=function(){f2Clean();const L=s.clevel||1,test=testing,defend=defending;sc2.children.filter(c=>c.type==='Group'&&c!==extraSc).forEach(c=>sc2.remove(c));while(extraSc.children.length)extraSc.remove(extraSc.children[0]);for(const f of fx)sc2.remove(f.m);fx=[];for(const f of floats)f.e.remove?.();floats.length=0;for(const t of tiles)t.visible=false;
const map=defend?{n:'Your city',t:[],tip:'Your walls and gates protect you. Defeat every raider.'}:F2.maps[test?f2Map:(L-1)%F2.maps.length];
war={f2:true,test,defend,L,map,terrain:map.t,started:false,over:false,time:0,lastHit:0,speed:1,mine:[],foes:[],dead:[],own:[],st:[],groups:{},shots:[],bolts:[],fx2:[],rings:[],auras:[],marksF:{},cool:{},energy:100,keys:{},joy:null,held:null,aim:null,sel:'all',pending:null,formOpen:false,form:'line',god:null,cyaw:0,zm:1,gv:0,shake:0,stats:{heroDmg:0,heroKills:0,stopped:0,lost:{},felled:{}},slot:['fireball','meteor']};
if(defend)cityStructures();f2Ground();f2Grids();
const a=defend?((s.raids||0)*2.4)%6.283:0;war.front=a;const dx=Math.sin(a),dz=Math.cos(a);
const n=armyCounts();for(const k of F2K)for(let i=0;i<n[k];i++)war.mine.push(f2Unit(k,false,0,defend?6:12,1));
if(defend){applyPlan(false,armyPlan(false,dx*7,dz*7,a,'line'),true);war.heroAt=freeSpot({foe:false},dx*4.5,dz*4.5);
const count=Math.min(30,8+Math.round(power()/350)),kinds=['smith','spear','archery','smith','stable','smith','archery'];for(let i=0;i<count;i++)war.foes.push(f2Unit(kinds[i%kinds.length],true,dx*19,dz*19,Math.min(1.1,.75+.03*(s.raids||0))));applyPlan(true,armyPlan(true,dx*19,dz*19,a+Math.PI,'line'),true);war.ai={tier:2,at:0,phase:'wait',wait:3}}
else{applyPlan(false,armyPlan(false,0,11,Math.PI,'line'),true);war.heroAt=[0,18];deployEnemy(test?practiceArmy():enemyArmy(L));
const z=new T.Mesh(new T.PlaneGeometry(36,15),new T.MeshBasicMaterial({color:'#ffe14a',transparent:true,opacity:.13,depthWrite:false}));z.rotation.x=-Math.PI/2;z.position.set(0,.09,13.5);sc2.add(z);war.zone=z}
showHero2();say((defend?'🚨 Raiders! ':'⚔️ Level '+L+': '+map.n+'. ')+map.tip+' Tap a soldier, then a spot, to place it.');warUI()};
function showHero2(){if(war.heroM)sc2.remove(war.heroM);const m=war.heroM=heroModel();sc2.add(m);const ring=new T.Mesh(new T.RingGeometry(.55,.72,24),new T.MeshBasicMaterial({color:'#ff3b1d'}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;m.add(ring);const [x,z]=war.heroAt;m.position.set(x,f2Height(x,z),z);m.rotation.y=war.defend?war.front:Math.PI}
function f2Deploy(form){war.form=form;war.pick=null;for(const u of war.mine)u.placed=false;let c=[0,war.siege?15:11],face=Math.PI;if(war.defend){face=war.front;c=[Math.sin(face)*7,Math.cos(face)*7]}applyPlan(false,armyPlan(false,c[0],c[1],face,form),true);say(F2.forms[form].n+' formation. Tap a soldier, then a spot, to adjust it.')}
startBattle=function(){if(!living(false).length)return say('You need at least one soldier. Recruit them in your city.');war.started=true;war.pick=null;if(war.heroM){sc2.remove(war.heroM);war.heroM=null}if(war.zone){sc2.remove(war.zone);war.zone=null}
if(war.mine.length+war.foes.length>40)war.bars=false;f2Hero();war.over2=false;war.cyaw=war.defend?war.front:0;war.zm=1;say(mouseUser()?'WASD move · click: fireball · right click: meteor · M move, H hold, T attack, C charge, R retreat, F formation · V army view':'Left stick: hero. Right stick: fire. Pick a group below, then give an order.');warUI()};
// ---- One battle tick ----
fight=function(dt){if(!f2On())return;if(!war.started||war.over)return;war.time+=dt;for(const l of [war.mine,war.foes])for(const u of l)u.mob=0;for(const l of [war.mine,war.foes])for(const u of l)if(u.mt){if(u.hp>0&&u.mt.hp>0)u.mt.mob++;else u.mt=null}
war.energy=Math.min(100,war.energy+(4.5+.25*heroLevel())*dt);
enemyThink(dt);for(const g of Object.values(war.groups))groupStep(g,dt);
for(const [list,them] of [[war.mine,war.foes],[war.foes,war.mine]])for(const u of list){if(u.hp<=0)continue;if(u===war.god)heroStep2(u,dt);else soldierStep(u,dt,them);animate(u,dt);u.m.position.y+=f2Height(u.m.position.x,u.m.position.z)}
for(const o of war.st)if(o.d&&o.hp>0){o.wait-=dt;if(o.wait<=0){const t=war.foes.find(f=>f.hp>0&&dist(o,f)<=o.r);if(t){o.wait=o.cd;f2Arrow(o,t,o.d)}else o.wait=.3}}
f2Shots(dt);f2Effects(dt);
// nobody stands inside anybody else: sorted from left to right, so only neighbours are compared
const all=war.mine.concat(war.foes).filter(u=>u.hp>0&&!u.perch);for(const u of all)u.room=.47+(u.k==='stable'?.2:u.siege?.3:0);all.sort((a,b)=>a.m.position.x-b.m.position.x);
for(let i=0;i<all.length;i++){const A=all[i],a=A.m.position,ga=gridOf(A);for(let j=i+1;j<all.length;j++){const B=all[j],b=B.m.position,dx=b.x-a.x;if(dx>1.8)break;const dz=b.z-a.z,R=A.room+B.room+(A.foe!==B.foe?.15:0),d=hyp(dx,dz);if(d>=R||!d)continue;const n=(R-d)/d/2,gb=gridOf(B);if(!ga[cell(a.x-dx*n,a.z-dz*n)]){a.x-=dx*n;a.z-=dz*n}if(!gb[cell(b.x+dx*n,b.z+dz*n)]){b.x+=dx*n;b.z+=dz*n}}a.x=Math.max(-24,Math.min(24,a.x));a.z=Math.max(-24,Math.min(24,a.z))}
let fell=false;for(let i=war.st.length-1;i>=0;i--){const o=war.st[i];if(o.hp>0){if(o.k==='gatewall')gateDoor(o.m,war.mine.some(u=>dist(u,o)<3),dt);continue}for(let k=0;k<6;k++)puff(o.m.position.x+Math.random()-.5,1,o.m.position.z+Math.random()-.5,'#c2a366',2,.6);sc2.remove(o.m);war.st.splice(i,1);fell=true}if(fell){war.gv++;f2Grids()}
for(const list of [war.mine,war.foes])for(let i=list.length-1;i>=0;i--){const u=list[i];if(u.hp>0)continue;list.splice(i,1);u.bar.visible=false;u.die=0;if(u.ring){u.m.remove(u.ring);u.ring=null}war.dead.push(u);{const g=groupOf(u);if(g)g.gap=true}
if(u===war.god){war.god=null;war.held=null;say('Your hero has fallen. Your soldiers still follow your orders.');warUI();continue}if(u.magic)continue;if(u.siege){crabDown(u);continue}const side=u.foe?war.stats.felled:war.stats.lost;side[u.k]=(side[u.k]||0)+1;
if(!u.foe&&!war.test){s.army[u.k]=Math.max(0,s.army[u.k]-1);s.crabs=Math.max(1,s.crabs-1);if(takeWounded(u.k))war.stats.wounded=(war.stats.wounded||0)+1;const c=crew.findIndex(c=>c.kind===u.k);if(c>=0)sc.remove(crew.splice(c,1)[0].m);save()}}
if(!living(false).length)finish(false);else if(!living(true).length)finish(true)};
// ---- Result ----
finish=function(won){const L=war.L,st=war.stats,listed=o=>Object.entries(o).map(([k,n])=>n+' '+(n>1?F2.units[k].n.toLowerCase():F2.units[k].one)).join(', ')||'none',left={};for(const u of living(false))left[u.k]=(left[u.k]||0)+1;const sum=o=>Object.values(o).reduce((a,n)=>a+n,0);
war.over=true;war.held=null;war.won=won&&!war.test;let text='',xp=0;const before=heroLevel();
if(war.test)text='Test battle: your city is unchanged.';else{xp=st.heroKills*2+(won?20+10*Math.min(L,8):8);s.heroXp=heroXp()+xp;
if(war.defend){endSiege(won);war.over=true;text=won?'The raid is beaten. '+lastLoot:'The raiders got through. You lost 20% of your supplies and some buildings need repair.'}
else if(won){if(war.replay)text=replayLoot();else{const got=ecoLoot(4);s.clevel=L+1;text=got+reward()}}else text=war.lostWhy||'Your army is gone. Recruit new soldiers, then try again.';save()}
result.innerHTML='';const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;result.append(e);return e};el('h3',won?'🏆 Victory':'💀 Defeat');el('p',text);if(typeof battleReport==='function')battleReport(won,result);
el('p','Your soldiers left ('+sum(left)+'): '+listed(left));el('p','Your losses ('+sum(st.lost)+'): '+listed(st.lost)+(war.test?' (not real)':''));if(!war.test&&sum(st.lost))el('p',st.wounded?'🏥 '+st.wounded+' of them are wounded and waiting in your hospital'+(sum(st.lost)>st.wounded?'; '+(sum(st.lost)-st.wounded)+' died (no free bed).':'.'):hospitals().length?'Your hospital was full, so none could be saved.':'Build a hospital and fallen soldiers will be wounded instead of lost.');el('p','Enemy losses ('+sum(st.felled)+'): '+listed(st.felled));
el('p','Time '+clock(war.time*1000)+' · hero damage '+Math.round(st.heroDmg)+' · charges stopped by your pikes '+st.stopped);
if(xp)el('p','Hero +'+xp+' experience · level '+heroLevel()+(heroLevel()>before?' 🎉 Level up!':''));
if(!war.defend)el('button',war.test?'Practise again':war.won?'Continue the campaign':'Prepare again').onclick=()=>{result.style.display='none';if(war.test){begin();return warUI()}leave();openWin('scout')};
el('button','🏠 Back to my city').onclick=()=>{result.style.display='none';leave()};result.style.display='';warUI()};
const leaveField=leave;leave=function(){if(f2On()){if(war.defend&&war.started&&!war.over&&!war.test)endSiege(false);f2Clean();war=null}document.body?.classList?.remove('field','fightui');abil.style.display=pad.style.display=pad2.style.display='none';result.style.display='none';leaveField()};

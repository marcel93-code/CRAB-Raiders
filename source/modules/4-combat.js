// ---- Damage, charges and pike walls ----
const facing=(a,t)=>Math.cos(Math.atan2(a.m.position.x-t.m.position.x,a.m.position.z-t.m.position.z)-t.face);
const formOf=u=>u.inSlot&&!(u.broken>war.time)?F2.forms[u.form]||{}:{};
function hurt(t,v,by,kind){if(t.hp<=0)return 0;if(t.ward>war.time)v*=F2.spell.ward.take;const real=Math.min(t.hp,v);t.hp-=v;t.flinch=kind?.35:.18;war.lastHit=war.time;if(t.bar)t.bar.scale.x=Math.max(0,1.2*t.hp/t.max);
if(by&&(by.god||by===war.godRef))war.stats.heroDmg+=real;if(t.hp<=0&&by&&by.god&&t.foe)war.stats.heroKills++;if(kind||war.god&&(by===war.god||t===war.god))floater(t,Math.round(v),kind||'normal');return real}
function f2Strike(a,t,opt={}){if(t.hp<=0)return;const p=t.m.position;sfx(t.st?'thud':'hit');
if(t.st){hurt(t,a.d*(a.k==='heavy'?1.8:1),a);puff(p.x,1.2,p.z,'#c2a366',3,.2);return}
let m=(F2.counter[a.type]||{})[t.type]||1,kind=m>1.2?'counter':'';const Fa=formOf(a),Ft=formOf(t),ta=T2(a),tt=T2(t),front=facing(a,t);
if(!Ft.noflank){const side=front<-.5?F2.rear:front<.4?F2.flank:1;if(side>1){m*=side*(Fa.flank||1);if(front<-.5)kind=kind||'special'}}
m*=(Fa.deal||1)*(Ft.take||1);if(opt.arrow){if(front>.4&&Ft.arrows)m*=Ft.arrows;else if(Ft.arrows)m*=(1+Ft.arrows)/2;m*=(tt.arrow||1)*(ta.shot||1)*(opt.volley?1.8:1)}else m*=ta.melee||1;
if(a.cry>war.time)m*=F2.spell.cry.deal;if(t.cry>war.time)m*=.85;if(!t.foe&&!t.god&&lvl('drill')&&t.inSlot)m*=1-.04*lvl('drill');
const chance=front>.4?(t.god?(t.block>0?.9:.2):t.bl+(Ft.block||0)):0;let v=a.d*m*(100/(100+(t.def||0)))*(.95+Math.random()*.1);
if(!opt.impact&&Math.random()<chance){v*=F2.block;t.block=Math.max(t.block,.5);puff(p.x,1.2,p.z,'#dfe6ee',2,.14);hurt(t,v,a);return}
hurt(t,v,a,opt.impact?'special':kind);puff(p.x,1,p.z,kind?'#ff9d2e':'#ff6a3d',kind||opt.impact?4:2,.17);if(opt.impact)t.stun=Math.max(t.stun,.7)}
const oldStrike=strike;strike=function(a,t,opt){return f2On()?f2Strike(a,t,opt):oldStrike(a,t,opt)};
function impact(u,t){const p=u.m.position,q=t.m.position,wg=groupOf(t),front=t.k==='spear'&&wg?Math.cos(Math.atan2(p.x-q.x,p.z-q.z)-wg.face):facing(u,t);u.charged=false;u.run=0;u.chargeAt=war.time+F2.charge.cool;
if(t.k==='spear'&&t.form==='pike'&&t.inSlot&&!(t.broken>war.time)&&!(t.stun>0)&&front>.4){// braced pikes, facing the charge
const wall=(t.foe?war.foes:war.mine).filter(o=>o.hp>0&&o.k==='spear'&&o.form==='pike'&&o.inSlot&&hyp(o.m.position.x-q.x,o.m.position.z-q.z)<2.2).slice(0,4);
for(const o of wall){hurt(u,o.d*F2.brace.dmg*(u.k==='stable'?1.4:.8)*100/(100+u.def),o,'special');attack(o,u)}u.stun=F2.brace.stun;u.charging=false;war.stats.stopped+=u.foe?1:0;floater(u,'Charge stopped!','special');sfx('thud');return}
const F=formOf(u),mult=F2.charge.mult[u.type]*(F.charge||1)*(u.foe?1:1+.1*lvl('sapper'))*(t.k==='spear'?.6:1),old=u.d;u.d*=mult;f2Strike(u,t,{impact:true});u.d=old;
if(u.type==='rider'){const g=gridOf(t);for(const o of (t.foe?war.foes:war.mine)){const dx=o.m.position.x-p.x,dz=o.m.position.z-p.z,d=hyp(dx,dz);if(o.hp<=0||d>2.6||!d)continue;const nx=o.m.position.x+dx/d*1.1,nz=o.m.position.z+dz/d*1.1;if(!g[cell(nx,nz)]){o.m.position.x=nx;o.m.position.z=nz}o.stun=Math.max(o.stun,.9);if(o!==t)hurt(o,u.d*.6*100/(100+o.def),u)}puff(q.x,.4,q.z,'#d9bd7c',8,.45)}
u.charging=false;u.wait=u.cd;sfx('thud')}
// ---- Arrows ----
function f2Arrow(a,t,d,opt){const p=a.m.position,m=new T.Mesh(geo.box,mat(opt?.volley?'#ffe14a':'#fff3d0'));m.scale.set(.07,.07,.8);m.position.set(p.x,p.y+1.2,p.z);sc2.add(m);war.shots.push({m,a,t,d,opt,from:Math.max(1,dist(a,t))})}
const oldArrow=arrow;arrow=function(a,t,d,opt){return f2On()?f2Arrow(a,t,d,opt):oldArrow(a,t,d,opt)};
function f2Shots(dt){for(let i=war.shots.length-1;i>=0;i--){const f=war.shots[i],p=f.m.position,q=f.t.m.position,dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz),st=24*dt;
if(f.t.hp<=0||d<=Math.max(.6,st)){if(f.t.hp>0){const old=f.a.d;f.a.d=f.d;f2Strike(f.a,f.t,{...f.opt,arrow:true});f.a.d=old}sc2.remove(f.m);war.shots.splice(i,1);continue}
p.x+=dx/d*st;p.z+=dz/d*st;p.y=1.2+(war.rel?war.rel(p.x,p.z):0)+Math.sin(Math.PI*Math.min(1,d/f.from))*Math.min(3,f.from*.12);f.m.lookAt(q.x,(war.rel?war.rel(q.x,q.z):0)+1,q.z)}}
// ---- One soldier ----
const farOf=u=>u.type==='archer'?u.r+(T2(u).range||0)+(T2(u).sight||0)+(u.onWall?3:0):u.r+(u.type==='rider'?0:0);
const reachOf=(u,t)=>t.st?u.r+.6:u.type==='archer'?farOf(u):u.r;
function pick(u,list,max){let best=null,bv=1e9;const p=u.m.position;for(const o of list){if(o.hp<=0)continue;const d=hyp(o.m.position.x-p.x,o.m.position.z-p.z);if(d>max)continue;let v=d-(((F2.counter[u.type]||{})[o.type]||1)-1)*3;if(o===u.foeTg)v-=1.2;if(u.want&&o.k===u.want)v-=40;if(v<bv){bv=v;best=o}}return best}
function swing(u,t){u.face=Math.atan2(t.m.position.x-u.m.position.x,t.m.position.z-u.m.position.z);attack(u,t)}
function soldierStep(u,dt,them){u.moved=false;if(u.stun>0){u.stun-=dt;u.run=0;return}
if(u.magic){if(war.time>u.magic){u.hp=0;return}if(u.swing<0){const t=pick(u,them,30);if(t){if(dist(u,t)<=reachOf(u,t))swing(u,t);else f2Go(u,t.m.position.x,t.m.position.z,dt)}}return}
const g=groupOf(u);if(!g)return;const [hx,hz]=world(g,u.off||[0,0]),p=u.m.position,off=hyp(hx-p.x,hz-p.z);u.inSlot=off<1.3;if(u.swing>=0||u.prep>0)return;
const order=g.order,archer=u.type==='archer';u.want=order==='attack'||order==='charge'?g.target:null;
if(order==='charge'&&u.charged){const t=pick(u,u.want?them.filter(o=>o.k===u.want):them,40)||pick(u,them,40),tx=t?t.m.position.x:hx,tz=t?t.m.position.z:hz;
if(t&&dist(u,t)<=u.r+.2){if(u.run>=F2.charge.run&&!archer){swing(u,t);impact(u,t);return}u.charged=false;swing(u,t);return}if(!t&&off<1){u.charged=false;return}u.charging=u.run>=F2.charge.run;if(u.charging&&u.type==='rider'&&Math.random()<dt*10)puff(p.x,.2,p.z,'#fff6df',1,.4);f2Go(u,tx,tz,dt,F2.charge.speed);return}
u.charging=false;
if((u.think-=dt)<=0){u.think=.2+Math.random()*.12;u.near=pick(u,them,archer?farOf(u):u.r+.15);u.foeTg=pick(u,them,archer?40:u.want?40:12)}
let near=u.near&&u.near.hp>0&&dist(u,u.near)<=(archer?farOf(u):u.r+.3)?u.near:null,tg=u.foeTg&&u.foeTg.hp>0?u.foeTg:null;
// raiders break a wall or gate that bars their way
if(u.blockedWay&&u.foe&&war.defend&&!near){let w=null,bd=1e9;for(const o of war.st){if(o.hp<=0||o.hp>1e8)continue;const d=dist(u,o);if(d<bd){bd=d;w=o}}if(w){if(bd<=u.r+1)swing(u,w);else f2Go(u,w.m.position.x,w.m.position.z,dt),u.blockedWay=true;return}}
if(order==='retreat'){if(off>.35)f2Go(u,hx,hz,dt,1.15);else u.face=g.face;return}
if(order==='move'){if(near&&!archer&&dist(u,near)<=u.r&&facing(near,u)>.2){swing(u,near);return}if(off>.35)f2Go(u,hx,hz,dt);else if(near)swing(u,near);else u.face=g.face;return}
if(order==='attack'&&tg&&tg.k===g.target){if(dist(u,tg)<=(archer?farOf(u):u.r)){swing(u,tg);return}if(near){swing(u,near);return}f2Go(u,tg.m.position.x,tg.m.position.z,dt);return}
if(near){// melee troops being attacked stop shooting and fight
if(archer){const m=them.find(o=>o.type!=='archer'&&o.hp>0&&dist(u,o)<2);if(m){u.d*=.45;swing(u,m);u.d/=.45;return}}swing(u,near);return}
if(!archer&&tg){const fromHome=hyp(tg.m.position.x-hx,tg.m.position.z-hz),leash=order==='advance'?6:2.4;if(fromHome<=leash+u.r){f2Go(u,tg.m.position.x,tg.m.position.z,dt);return}}
if(off>.35)f2Go(u,hx,hz,dt);else u.face=u.form==='circle'&&u.off?Math.atan2(p.x-g.x,p.z-g.z):g.face;}
// ---- Group anchors ----
function groupStep(g,dt){const list=living(g.foe,g.k);if(!list.length)return;const them=(g.foe?war.mine:war.foes).filter(o=>o.hp>0&&(!war.defend||true));
let cx2=0,cz2=0;for(const u of list){cx2+=u.m.position.x/list.length;cz2+=u.m.position.z/list.length}
if(g.order==='attack'){const tl=them.filter(o=>o.k===g.target);if(!tl.length){g.order='hold';g.target=null;g.x=cx2;g.z=cz2;assign(g);if(!g.foe)say(F2.units[g.k].n+': target destroyed, holding.')}else{let a=0,b=0;for(const o of tl){a+=o.m.position.x/tl.length;b+=o.m.position.z/tl.length}g.face=Math.atan2(a-cx2,b-cz2);g.x=cx2;g.z=cz2}return}
if(g.order==='charge'){g.x=cx2;g.z=cz2;if(war.time>g.until||!list.some(u=>u.charged)){g.order='hold';g.target=null;g.x=cx2;g.z=cz2;g.form=g.form==='custom'?'line':g.form;assign(g)}return}
let dest=g.dest;
if(g.order==='advance'){const engaged=list.filter(u=>u.near&&u.near.hp>0&&dist(u,u.near)<=u.r+.4).length;if(engaged>=Math.max(1,list.length*.6))return;const t=them.slice().sort((a,b)=>hyp(a.m.position.x-g.x,a.m.position.z-g.z)-hyp(b.m.position.x-g.x,b.m.position.z-g.z))[0];if(!t)return;dest=[t.m.position.x,t.m.position.z];const d=hyp(dest[0]-g.x,dest[1]-g.z);if(g.k==='archery'&&d<F2.units.archery.r-2)return;g.face=Math.atan2(dest[0]-g.x,dest[1]-g.z)}
if(!dest)return;const lead=list[0];let lag=0;for(const u of list){const [hx,hz]=world(g,u.off||[0,0]);lag+=Math.min(9,hyp(hx-u.m.position.x,hz-u.m.position.z))/list.length}if(lag>2.6)return;
const d=hyp(dest[0]-g.x,dest[1]-g.z);if(d<.3){if(g.order==='move'||g.order==='retreat'){g.order='hold';g.dest=null}return}
const grid2=g.foe?war.grid.foe:war.grid.own;let tx=dest[0],tz=dest[1];if(!clearLine(grid2,{x:g.x,z:g.z},dest)){if(!g.nav||war.time-g.navAt>1.2){g.nav=route(grid2,{x:g.x,z:g.z},dest).path;g.navAt=war.time}while(g.nav.length>1&&hyp(g.nav[0][0]-g.x,g.nav[0][1]-g.z)<.8)g.nav.shift();if(g.nav.length)[tx,tz]=g.nav[0]}
const slow=Math.min(...list.map(u=>u.v))*(F2.forms[g.form]?.speed||1)*(g.order==='retreat'?1.15:.95),dx=tx-g.x,dz=tz-g.z,l=hyp(dx,dz)||1,st=Math.min(l,slow*dt);g.x+=dx/l*st;g.z+=dz/l*st}
// ---- Orders: the same for both armies ----
function order(foe,k,type,a){const g=war.groups[groupKey(foe,k)];if(!g||!living(foe,k).length)return false;const list=living(foe,k);let cx2=0,cz2=0;for(const u of list){cx2+=u.m.position.x/list.length;cz2+=u.m.position.z/list.length}
g.nav=null;g.dest=null;g.target=null;for(const u of list){u.charged=false;u.charging=false;u.think=0}
if(type==='move'||type==='retreat'){const [x,z]=a;g.x=cx2;g.z=cz2;if(type==='move'){if(hyp(x-cx2,z-cz2)>1)g.face=Math.atan2(x-cx2,z-cz2)}else g.face=Math.atan2(cx2-x,cz2-z);assign(g);g.dest=[Math.max(-F2.x+1,Math.min(F2.x-1,x)),Math.max(-F2.x+1,Math.min(F2.x-1,z))]}
else if(type==='hold'){g.x=cx2;g.z=cz2;assign(g)}
else if(type==='advance'){g.x=cx2;g.z=cz2;assign(g)}
else if(type==='attack'){g.target=a;g.x=cx2;g.z=cz2}
else if(type==='charge'){if(typeof a==='string')g.target=a;else{g.x=a[0];g.z=a[1];g.face=Math.atan2(a[0]-cx2,a[1]-cz2)}g.until=war.time+9;for(const u of list){if((u.chargeAt||0)<=war.time){u.charged=true;u.run=0}else u.charged=false}if(!list.some(u=>u.charged)){g.order='hold';return false}}
else if(type==='form'){g.x=cx2;g.z=cz2;g.form=formFor(a,k);assign(g);g.order='hold';return true}
g.order=type;return true}

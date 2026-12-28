// ---- Soldiers and formations ----
function f2Unit(k,foe,x,z,boost){const c=F2.units[k],u=troop(k,foe,x,z,1),M=foe?{hp:1,attack:1,defense:1,attackSpeed:1,speed:1,rangeAdd:0,range:1}:modifiers(k);
Object.assign(u,{type:c.type,n:c.one,d:c.atk*M.attack*boost,def:c.def*M.defense,cd:c.cd/M.attackSpeed,v:c.v*M.speed,r:c.r*M.range+M.rangeAdd,hp:c.hp*M.hp*boost,bl:c.block,run:0,stun:0,form:'line',think:f2Rnd()*.25});u.max=u.hp;u.m.position.y=f2Height(x,z);return u}
const groupKey=(foe,k)=>(foe?'f':'m')+k,groupOf=u=>war.groups[groupKey(u.foe,u.k)];
const living=(foe,k)=>(foe?war.foes:war.mine).filter(u=>u.hp>0&&!u.god&&!u.magic&&(!k||u.k===k));
function slotsFor(form,n){const out=[],rows=(cols,sx,sz,stag)=>{for(let i=0;i<n;i++){const r=Math.floor(i/cols),inRow=Math.min(cols,n-r*cols),c=i%cols;out.push([(c-(inRow-1)/2)*sx+(stag&&r%2?sx/2:0),-r*sz])}};
if(form==='shield')rows(Math.min(n,8),1,1);else if(form==='pike')rows(Math.min(n,8),1.05,1.15);else if(form==='triplex')rows(Math.max(1,Math.ceil(n/3)),1.3,2.3);else if(form==='checker')rows(Math.min(n,6),2.1,1.6,true);
else if(form==='wedge'){for(let r=0,i=0;i<n;r++){const w=Math.min(2*r+1,n-i);for(let c=0;c<w;c++,i++)out.push([(c-(w-1)/2)*1.15,-r*1.15])}}
else if(form==='circle'){const R=Math.max(1.3,n*1.15/6.283);for(let i=0;i<n;i++){const a=i/n*6.283;out.push([Math.sin(a)*R,Math.cos(a)*R,a])}}
else if(form==='flank'){const h=Math.ceil(n/2);for(let i=0;i<n;i++){const side=i<h?-1:1,j=i<h?i:i-h;out.push([side*(5.5+j%3*1.2),-Math.floor(j/3)*1.3])}}
else rows(Math.min(n,9),1.35,1.35);return out}
const world=(g,[ox,oz])=>[g.x+Math.cos(g.face)*ox+Math.sin(g.face)*oz,g.z-Math.sin(g.face)*ox+Math.cos(g.face)*oz];
const local=(g,x,z)=>{const dx=x-g.x,dz=z-g.z;return[Math.cos(g.face)*dx-Math.sin(g.face)*dz,Math.sin(g.face)*dx+Math.cos(g.face)*dz]};
// give every soldier the slot nearest to where it already stands, row by row
function assign(g){const list=living(g.foe,g.k);if(!list.length)return;if(g.form==='custom'){for(const u of list){u.off=local(g,u.m.position.x,u.m.position.z);u.form='custom'}return}
const slots=slotsFor(g.form,list.length),order=a=>Math.round(-a[1]/1.1)*100+a[0],us=list.map(u=>({u,l:local(g,u.m.position.x,u.m.position.z)})).sort((a,b)=>order(a.l)-order(b.l));slots.slice().sort((a,b)=>order(a)-order(b)).forEach((o,i)=>{us[i].u.off=o;us[i].u.form=g.form})}
function makeGroup(foe,k){const list=living(foe,k);if(!list.length)return null;const g={foe,k,x:0,z:0,face:foe?0:Math.PI,form:'line',order:'hold',target:null,dest:null};for(const u of list){g.x+=u.m.position.x/list.length;g.z+=u.m.position.z/list.length}return war.groups[groupKey(foe,k)]=g}
const allowed=(form,k)=>form==='shield'?k==='smith'||k==='heavy':form==='pike'?k==='spear':true;
const formFor=(form,k)=>allowed(form,k)?form:form==='shield'?'line':form==='pike'&&k!=='archery'?'line':'line';
// whole army: where every group stands around a centre point
function armyPlan(foe,cx2,cz2,face,form){const have=k=>living(foe,k).length,out={},kinds=F2K.filter(k=>have(k));
const width=k=>{const sl=slotsFor(formFor(form,k),have(k));return sl.length?Math.max(...sl.map(o=>o[0]))-Math.min(...sl.map(o=>o[0]))+1.6:0};
if(form==='circle'){const ring=kinds.filter(k=>k!=='archery'),n=ring.reduce((a,k)=>a+have(k),0),R=Math.max(2.5,n*1.2/6.283);let i=0;for(const k of kinds){const list=living(foe,k);out[k]={x:cx2,z:cz2,face,form:'circle',offs:list.map((u,j)=>{if(k==='archery'){const a=j/list.length*6.283;return[Math.sin(a)*R*.5,Math.cos(a)*R*.5]}const a=i++/Math.max(1,n)*6.283;return[Math.sin(a)*R,Math.cos(a)*R]})}}return out}
const front=['spear','smith','heavy'].filter(k=>have(k)),deep=form==='triplex';let total=front.reduce((a,k)=>a+width(k),0),x=-total/2;const at=(ox,oz)=>[cx2+Math.cos(face)*ox+Math.sin(face)*oz,cz2-Math.sin(face)*ox+Math.cos(face)*oz];
const set=(k,ox,oz,f)=>{const [a,b]=at(ox,oz);out[k]={x:a,z:b,face,form:f}};
if(deep){['smith','spear','heavy'].filter(k=>have(k)).forEach((k,i)=>set(k,0,1-i*3,formFor('line',k)));total=Math.max(8,...front.map(width))}else for(const k of front){const w=width(k);set(k,x+w/2,form==='wedge'&&k==='smith'?1.5:0,formFor(form,k));x+=w}
if(have('archery'))set('archery',0,deep?-9:form==='pike'?-5:-4.5,form==='checker'?'checker':'line');
if(have('stable'))set('stable',(form==='flank'?1.6:1)*(total/2+4),form==='wedge'?3:-1.5,form==='wedge'||form==='flank'?form:'line');return out}
function applyPlan(foe,plan,place){for(const [k,p] of Object.entries(plan)){const g=war.groups[groupKey(foe,k)]||makeGroup(foe,k);if(!g)continue;Object.assign(g,{x:p.x,z:p.z,face:p.face,form:p.form,order:'hold',target:null,dest:null});const list=living(foe,k);if(p.offs){list.forEach((u,i)=>{u.off=p.offs[i];u.form='circle'})}else assign(g);
if(place)for(const u of list){let [x,z]=world(g,u.off);x=Math.max(-F2.x+1,Math.min(F2.x-1,x));z=Math.max(-F2.x+1,Math.min(F2.x-1,z));[x,z]=freeSpot(u,x,z);u.m.position.set(x,f2Height(x,z),z);u.face=g.face;u.off=local(g,x,z)}}}
function freeSpot(u,x,z){const g=war.grid&&gridOf(u),others=war.mine.concat(war.foes).filter(o=>o!==u&&o.placed);for(let i=0;i<60;i++){const a=i*2.4,r=i?.45*Math.sqrt(i)+.3:0,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if((!g||!g[cell(px,pz)])&&!others.some(o=>hyp(o.m.position.x-px,o.m.position.z-pz)<.85)){u.placed=true;return[px,pz]}}u.placed=true;return[x,z]}

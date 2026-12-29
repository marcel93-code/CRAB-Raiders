// ---- Soldiers and formations ----
function f2Unit(k,foe,x,z,boost){const c=F2.units[k],u=troop(k,foe,x,z,1),M=foe?{hp:1,attack:1,defense:1,attackSpeed:1,speed:1,rangeAdd:0,range:1}:modifiers(k);
Object.assign(u,{type:c.type,n:c.one,d:c.atk*M.attack*boost,def:c.def*M.defense,cd:c.cd/M.attackSpeed,v:c.v*M.speed,r:c.r*M.range+M.rangeAdd,hp:c.hp*M.hp*boost,bl:c.block,run:0,stun:0,form:'line',think:f2Rnd()*.25});u.max=u.hp;u.m.position.y=f2Height(x,z);return u}
const groupKey=(foe,k)=>(foe?'f':'m')+k,groupOf=u=>war.groups[groupKey(u.foe,u.sq||u.k)];
const living=(foe,k)=>(foe?war.foes:war.mine).filter(u=>u.hp>0&&!u.god&&!u.magic&&(!k||u.k===k||u.sq===k));
// Squads: your army splits into squads of about ten, named smith1, smith2, spear1 ... The enemy does the same on open ground; a garrison and raiders keep one group per kind.
const kindOf=id=>id.replace(/\d+$/,''),sqIds=foe=>[...new Set(living(!!foe).filter(u=>u.sq&&!u.siege).map(u=>u.sq))].sort((a,b)=>F2K.indexOf(kindOf(a))-F2K.indexOf(kindOf(b))||a.localeCompare(b)),gl=g=>living(g.foe,g.sq||g.k);
const isT=(o,a)=>o.k===a||o.sq===a,sqName=(id,foe)=>{const k=kindOf(id);return F2.units[k].n+(((foe?war.sqMaxF:war.sqMax)?.[k]||1)>1&&id!==k?' '+'ABCDEFGHIJ'[id.slice(k.length)-1]:'')};
function squadUp(){if(!living(false).some(u=>!u.sq))return;war.sqMax={};for(const k of F2K){const l=war.mine.filter(u=>u.k===k&&!u.god&&!u.magic);if(!l.length)continue;if(l[0].siege){for(const u of l)u.sq=k;continue}const n=war.sqMax[k]=sqCount(k,l.length);l.forEach((u,i)=>u.sq=k+(1+Math.floor(i*n/l.length)))}}
const sqCount=(k,n)=>Math.max(1,Math.round(n/(F2.squad[k]||F2.squad.size)));
function squadFoes(){if(war.siege||war.defend||war.sqMaxF)return;war.sqMaxF={};for(const k of F2K){const l=war.foes.filter(u=>u.k===k&&!u.ruler&&!u.gun);if(!l.length)continue;const n=war.sqMaxF[k]=sqCount(k,l.length);l.forEach((u,i)=>u.sq=k+(1+Math.floor(i*n/l.length)))}}
function slotsFor(form,n){const out=[],rows=(cols,sx,sz,stag)=>{for(let i=0;i<n;i++){const r=Math.floor(i/cols),inRow=Math.min(cols,n-r*cols),c=i%cols;out.push([(c-(inRow-1)/2)*sx+(stag&&r%2?sx/2:0),-r*sz])}};
if(form==='shield')rows(Math.min(n,8),1,1);else if(form==='pike')rows(Math.min(n,8),1.05,1.15);else if(form==='triplex')rows(Math.max(1,Math.ceil(n/3)),1.3,2.3);else if(form==='checker')rows(Math.min(n,6),2.1,1.6,true);
else if(form==='wedge'){for(let r=0,i=0;i<n;r++){const w=Math.min(2*r+1,n-i);for(let c=0;c<w;c++,i++)out.push([(c-(w-1)/2)*1.15,-r*1.15])}}
else if(form==='circle'){const R=Math.max(1.3,n*1.15/6.283);for(let i=0;i<n;i++){const a=i/n*6.283;out.push([Math.sin(a)*R,Math.cos(a)*R,a])}}
else if(form==='flank'){const h=Math.ceil(n/2);for(let i=0;i<n;i++){const side=i<h?-1:1,j=i<h?i:i-h;out.push([side*(5.5+j%3*1.2),-Math.floor(j/3)*1.3])}}
else rows(n>5&&n<13?Math.ceil(n/2):Math.min(n,9),1.3,1.3);return out}
const world=(g,[ox,oz])=>[g.x+Math.cos(g.face)*ox+Math.sin(g.face)*oz,g.z-Math.sin(g.face)*ox+Math.cos(g.face)*oz];
const local=(g,x,z)=>{const dx=x-g.x,dz=z-g.z;return[Math.cos(g.face)*dx-Math.sin(g.face)*dz,Math.sin(g.face)*dx+Math.cos(g.face)*dz]};
// give every soldier the slot nearest to where it already stands, row by row
function assign(g){const list=gl(g),wide=g.k==='stable'?1.3:1;if(!list.length)return;if(g.form==='custom'){for(const u of list){u.off=local(g,u.m.position.x,u.m.position.z);u.form='custom'}return}
const slots=slotsFor(g.form,list.length).map(o=>[o[0]*wide,o[1]*wide,o[2]]),order=a=>Math.round(-a[1]/1.1)*100+a[0],us=list.map(u=>({u,l:local(g,u.m.position.x,u.m.position.z)})).sort((a,b)=>order(a.l)-order(b.l));slots.slice().sort((a,b)=>order(a)-order(b)).forEach((o,i)=>{us[i].u.off=o;us[i].u.form=g.form})}
function makeGroup(foe,k){const list=living(foe,k);if(!list.length)return null;const g={foe,k:list[0].k,sq:k,x:0,z:0,face:foe?0:Math.PI,form:'line',order:'hold',target:null,dest:null};for(const u of list){g.x+=u.m.position.x/list.length;g.z+=u.m.position.z/list.length}return war.groups[groupKey(foe,k)]=g}
const allowed=(form,k)=>form==='shield'?k==='smith'||k==='heavy':form==='pike'?k==='spear':true;
const formFor=(form,k)=>allowed(form,k)?form:form==='shield'?'line':form==='pike'&&k!=='archery'?'line':'line';
// whole army: where every squad stands around a centre point
function armyPlan(foe,cx2,cz2,face,form){if(foe)squadFoes();else squadUp();const ids=foe&&!war.sqMaxF?F2K.filter(k=>living(true,k).length):sqIds(foe),K=kindOf,have=id=>living(foe,id).length,of=(...ks)=>ks.flatMap(k=>ids.filter(id=>K(id)===k)),out={};
const width=id=>{const sl=slotsFor(formFor(form,K(id)),have(id));return sl.length?Math.max(...sl.map(o=>o[0]))-Math.min(...sl.map(o=>o[0]))+1.6:0},at=(ox,oz)=>[cx2+Math.cos(face)*ox+Math.sin(face)*oz,cz2-Math.sin(face)*ox+Math.cos(face)*oz];
if(form==='circle'){const ring=of('smith','spear','stable','heavy'),n=ring.reduce((a,k)=>a+have(k),0),R=Math.max(2.5,n*1.2/6.283),A=living(foe,'archery').filter(u=>foe||u.sq);let i=0,j=0;for(const k of ring.concat(of('archery')))out[k]={x:cx2,z:cz2,face,form:'circle',offs:living(foe,k).map(()=>{if(K(k)==='archery'){const a=j++/A.length*6.283;return[Math.sin(a)*R*.5,Math.cos(a)*R*.5]}const a=i++/Math.max(1,n)*6.283;return[Math.sin(a)*R,Math.cos(a)*R]})};return out}
const set=(k,ox,oz,f)=>{const [a,b]=at(ox,oz);out[k]={x:a,z:b,face,form:f}},row=(list,oz,f)=>{const w=list.map(width),sum=w.reduce((a,b)=>a+b,0);let x=-sum/2;list.forEach((id,i)=>{set(id,x+w[i]/2,typeof oz==='function'?oz(id):oz,f(id));x+=w[i]});return sum};
// the pikes stand in the middle, swordsmen on both sides of them
const sw=of('smith'),half=Math.ceil(sw.length/2),front=foe&&!war.sqMaxF?of('spear','smith','heavy'):[...sw.slice(0,half),...of('spear'),...sw.slice(half),...of('heavy')],deep=form==='triplex';let total;
if(deep){let r=0;total=8;for(const k of ['smith','spear','heavy'])if(of(k).length)total=Math.max(total,row(of(k),1-3*r++,()=>'line'))}else total=row(front,id=>form==='wedge'&&K(id)==='smith'?1.5:0,id=>formFor(form,K(id)));
row(of('archery'),deep?-9:form==='pike'?-5:-4.5,()=>form==='checker'?'checker':'line');
of('stable').forEach((id,i)=>set(id,(i%2?-1:1)*((form==='flank'?1.6:1)*(total/2+4)+Math.floor(i/2)*6),form==='wedge'?3:-1.5,form==='wedge'||form==='flank'?form:'line'));return out}
function applyPlan(foe,plan,place){for(const [k,p] of Object.entries(plan)){const g=war.groups[groupKey(foe,k)]||makeGroup(foe,k);if(!g)continue;Object.assign(g,{x:p.x,z:p.z,face:p.face,form:p.form,order:'hold',target:null,dest:null});const list=living(foe,k);if(p.offs){list.forEach((u,i)=>{u.off=p.offs[i];u.form='circle'})}else assign(g);
if(place)for(const u of list){let [x,z]=world(g,u.off);x=Math.max(-F2.x+1,Math.min(F2.x-1,x));z=Math.max(-F2.x+1,Math.min(F2.x-1,z));[x,z]=freeSpot(u,x,z);u.m.position.set(x,f2Height(x,z),z);u.face=g.face;u.off=local(g,x,z)}}}
function freeSpot(u,x,z){const g=war.grid&&gridOf(u),others=war.mine.concat(war.foes).filter(o=>o!==u&&o.placed);for(let i=0;i<60;i++){const a=i*2.4,r=i?.45*Math.sqrt(i)+.3:0,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if((!g||!g[cell(px,pz)])&&!others.some(o=>hyp(o.m.position.x-px,o.m.position.z-pz)<.85)){u.placed=true;return[px,pz]}}u.placed=true;return[x,z]}

// ---- Walls: merged low-poly sections that step with the ground, drawn routes, per-section options ----
const wallMat=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:0}),boxUnit=new T.BoxGeometry(1,1,1).toNonIndexed().attributes.position.array;
function boxMesh(list,material){const pos=new Float32Array(list.length*108),col=new Float32Array(list.length*108),c=new T.Color();list.forEach(([color,x,y,z,w,h,d],i)=>{c.set(color);for(let v=0;v<36;v++){const o=i*108+v*3;pos[o]=x+boxUnit[v*3]*w;pos[o+1]=y+boxUnit[v*3+1]*h;pos[o+2]=z+boxUnit[v*3+2]*d;col[o]=c.r;col[o+1]=c.g;col[o+2]=c.b}});
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();const m=new T.Mesh(g,material||wallMat);m.castShadow=m.receiveShadow=true;return m}
const wallTopOf=h=>1.9+.3*(((h&&h.l)||1)-1);
const WDECO={banner:'🚩 Banners',torch:'🔥 Torches',flowers:'🌼 Flower boxes'};
drawWall=function(shape,k,arms,bends){const [body,teeth,walk]=WALLC[k],h=shape.parent&&shape.parent.userData.h;while(shape.children.length){shape.children[0].geometry.dispose?.();shape.remove(shape.children[0])}
const B3=[],top=wallTopOf(h),iron=h&&h.iron,low=-2.6,tall=top-low,mid=(top+low)/2;
const seg=(x1,z1,x2,z2)=>{const along=z1===z2,len=Math.abs(along?x2-x1:z2-z1),cx=(x1+x2)/2,cz=(z1+z2)/2;if(!len)return;
B3.push([body,cx,mid,cz,along?len:1.2,tall,along?1.2:len],['#6f6a60',cx,.2,cz,along?len:1.42,.4,along?1.42:len],[walk,cx,top+.03,cz,along?len:1.5,.14,along?1.5:len]);
if(iron)B3.push(['#3f434b',cx,top*.55,cz,along?len:1.28,.16,along?1.28:len]);
for(let t=.25;t<len;t+=.7)for(const side of [-.62,.62]){const p=(along?Math.min(x1,x2):Math.min(z1,z2))+t;B3.push([teeth,along?p:cx+side,top+.34,along?cz+side:p,along?.38:.24,.48,along?.24:.38])}};
if(h&&h.small){const ry=arms.some(a=>a[1])&&!arms.some(a=>a[0]),P=(x,y,z,w,hh,d,c)=>B3.push(ry?[c,z,y,x,d,hh,w]:[c,x,y,z,w,hh,d]);
for(const n of [-1,1])P(n*.82,mid+.15,0,.55,tall+.3,1.45,body);P(0,top-.15,0,1.1,.55,1.3,body);P(0,top+.35,0,2.3,.2,1.55,walk);P(0,low/2,0,1.1,-low,1.2,'#6f6a60');for(const n of [-.82,0,.82])P(n,top+.62,0,.34,.4,1.55,teeth);for(const n of [-.36,0,.36])P(n,(top-.42)/2,0,.34,top-.42,.3,'#8a5a30');P(0,.5,0,1.1,.1,.36,'#33363c');P(0,1.1,0,1.1,.1,.36,'#33363c')}
else{B3.push([body,0,mid,0,1.35,tall,1.35],[walk,0,top+.04,0,1.5,.16,1.5]);if(iron)B3.push(['#3f434b',0,top*.55,0,1.43,.16,1.43]);for(const [dx,dz] of arms)seg(0,0,dx*1.02,dz*1.02);for(const [dx,dz] of bends){seg(0,0,dx*2,0);seg(dx*2,0,dx*2,dz*2)}}
const deco=h&&h.deco;if(deco==='banner')for(const n of [-1,1])B3.push(['#c93a2f',0,top*.55,n*.72,.6,1.05,.06],['#ffd23f',0,top*.55+.1,n*.76,.24,.24,.04],['#5a3b1c',0,top*.55+.56,n*.72,.75,.08,.1]);
if(deco==='torch')for(const n of [-1,1])B3.push(['#4a3020',n*.5,top+.55,n*.5,.1,.9,.1],['#ff8a2a',n*.5,top+1.08,n*.5,.22,.26,.22],['#ffe14a',n*.5,top+1.24,n*.5,.12,.14,.12]);
if(deco==='flowers')for(const n of [-1,1]){B3.push(['#7a4a26',0,top*.62,n*.74,.9,.22,.26]);for(const [i,c] of ['#e4543a','#ffd23f','#d86ad0','#fff'].entries())B3.push([c,-.33+i*.22,top*.62+.18,n*.74,.16,.16,.16],['#3f8f46',-.22+i*.22,top*.62+.12,n*.78,.12,.12,.1])}
shape.add(boxMesh(B3))};
// keep each section's own height, iron bands and decoration on screen
const wallDress=dressUp;dressUp=function(){let redo=false;s.huts.forEach((h,i)=>{const m=meshes[i+1];if(!m||!isW(h)||!m.userData.shape)return;const look0=[h.l||1,h.iron||0,h.deco||'',h.small||0].join();m.userData.h=h;if(m.userData.look!==look0){m.userData.look=look0;m.userData.sig='';redo=true}});wallDress();if(redo)link(s.huts.map((h,i)=>({k:h.k,x:h.x,z:h.z,m:meshes[i+1]})).filter(o=>o.m))};
function replaceMesh(h){const i=s.huts.indexOf(h);sc.remove(meshes[i+1]);place(h.k,h.x,h.z);meshes[i+1]=meshes.pop()}
const wallTools=tools;tools=function(h){wallTools(h);if(!isW(h)||h.build||h.dmg)return;const m=$('msg'),btn=(t,fn)=>{const e=document.createElement('button');e.textContent=t;e.onclick=()=>{fn();save();ui();select(h.x,h.z)};m.append(e)},buy=c=>{if(!can(c)){say(lack(c));return false}for(const r in c)s.res[r]-=c[r];return true};
if(h.k!=='gatewall'){btn('🗼 Make a tower ('+price(B.tower.c)+')',()=>{if(!unlocked('tower'))return say('Towers need city hall level '+UNLOCK.tower+'.');if(!buy(B.tower.c))return;h.k='tower';delete h.deco;delete h.iron;replaceMesh(h)});
const sg={wood:15,stone:10};btn('🚪 Small gate ('+price(sg)+')',()=>{if(!buy(sg))return;h.k='gatewall';h.gp=0;h.small=1;replaceMesh(h)})}
else if(h.small)btn('🧱 Close the gate (wall again)',()=>{h.k='wall';delete h.gp;delete h.small;replaceMesh(h)});
if(!h.iron){const c={stone:15,sand:5,gold:10};btn('⛓️ Iron bands: +50% strength ('+price(c)+')',()=>{if(buy(c))h.iron=1})}
const order=['','banner','torch','flowers'],next=order[(order.indexOf(h.deco||'')+1)%order.length],c=next?{wood:5}:null;btn(next?'Decorate: '+WDECO[next]+' (5 wood)':'Remove decoration',()=>{if(c&&!buy(c))return;if(next)h.deco=next;else delete h.deco})};
const wallBegin=begin;begin=function(from){wallBegin(from);for(const o of war?.st||[])if(o.src?.iron){o.hp*=1.5;o.max*=1.5}};
// ---- Drawing a route: preview first, build when confirmed ----
s.roads=s.roads||[];
const routeG=new T.Group();sc.add(routeG);let draft=null;
const roadKeys=()=>new Set(s.roads.map(p=>p.join()));
const isLineTool=()=>!war&&s.hub&&tool&&(tool==='road'||tool.endsWith('wall'));
const gridSnap=(x,z)=>[Math.round(x/2)*2,Math.round(z/2)*2];
function cellState(k,x,z,roadSet){if(z>coast(x)-1.5)return{bad:'water'};
if(k==='road'){if(roadSet.has(x+','+z))return{old:true};if(Math.hypot(s.hub[0]-x,s.hub[1]-z)<2.2||s.huts.some(o=>Math.hypot(o.x-x,o.z-z)<(isW(o)?1:1.8)))return{bad:'building'};if(slopeAt(x,z,1)>1.9)return{bad:'too steep'};return{}}
const at=s.huts.find(o=>Math.abs(o.x-x)<.5&&Math.abs(o.z-z)<.5);if(at&&(isW(at)||at.k.endsWith('tower')))return{old:true};
if(Math.hypot(s.hub[0]-x,s.hub[1]-z)<4||s.huts.some(o=>Math.hypot(o.x-x,o.z-z)<(isW(o)||o.k.endsWith('tower')?1.7:2.5))||coastCheck(x,z,k))return{bad:'building in the way'};
if([...WOODS,...ROCKS,...GOLDS].some(([a,b,r])=>Math.hypot(a-x,b-z)<r))return{bad:'resource site'};if(tooSteep(x,z,k))return{bad:'too steep'};return{}}
function plan(){const k=draft.k,roadSet=roadKeys(),seen=new Set(),out=[];for(const stretch of draft.stretches)for(const [x,z] of stretch){const id=x+','+z;if(seen.has(id))continue;seen.add(id);out.push({x,z,...cellState(k,x,z,roadSet)})}
const good=out.filter(c=>!c.bad&&!c.old),cost=Object.fromEntries(Object.entries(B[k].c).map(([r,v])=>[r,v*good.length]));return{out,good,cost}}
function showDraft(){while(routeG.children.length){routeG.children[0].geometry.dispose?.();routeG.remove(routeG.children[0])}if(!draft)return;const {out,good,cost}=plan(),boxes=[];
for(const c of out){const col=c.bad?'#e0392b':c.old?'#3b82f6':'#35c957',y=Math.max(0,H(c.x,c.z)),w=draft.k==='road'?1.7:1.3,tall=draft.k==='road'?.14:1.4;boxes.push([col,c.x,y+tall/2,c.z,w,tall,w])}
const last=out[out.length-1];if(last)boxes.push(['#ffffff',last.x,Math.max(0,H(last.x,last.z))+2.6,last.z,.5,.5,.5]);
if(boxes.length){const m=boxMesh(boxes,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.72}));m.castShadow=false;routeG.add(m)}
const why={};for(const c of out)if(c.bad)why[c.bad]=(why[c.bad]||0)+1;const skipped=Object.entries(why).map(([w,n])=>n+' '+w).join(', '),old=out.filter(c=>c.old).length;
say(!out.length?'Drag on the ground to draw the '+(draft.k==='road'?'road':'wall')+'.':good.length+' new section'+(good.length===1?'':'s')+' · '+(good.length?price(cost):'no cost')+(skipped?' · red, will be skipped: '+skipped:'')+(old?' · blue, already there: '+old:'')+(good.length&&!can(cost)?' · '+lack(cost):''));
const m=$('msg'),btn=(t,fn)=>{const e=document.createElement('button');e.textContent=t;e.onclick=fn;m.append(e)};
if(good.length&&can(cost))btn('✔ Build',buildDraft);if(draft.stretches.length)btn('↶ Undo last stretch',()=>{draft.stretches.pop();showDraft()});
if(draft.k==='road'&&old)btn('🧽 Remove '+old+' road tile'+(old>1?'s':''),()=>{const gone=new Set(out.filter(c=>c.old).map(c=>c.x+','+c.z));s.roads=s.roads.filter(p=>!gone.has(p.join()));s.res.stone+=gone.size;save();draft={k:'road',stretches:[]};drawRoads();showDraft()});
btn('✖ Cancel',()=>{draft=null;tool=null;showDraft();ui();say('Cancelled.')})}
function buildDraft(){const {good,cost}=plan(),k=draft.k;if(!good.length||!can(cost))return showDraft();for(const r in cost)s.res[r]-=cost[r];
if(k==='road')for(const c of good)s.roads.push([c.x,c.z]);else for(const c of good){s.huts.push({k,x:c.x,z:c.z,n:0,l:1});place(k,c.x,c.z)}
draft=null;tool=null;showDraft();save();ui();drawRoads();say(good.length+' section'+(good.length>1?'s':'')+' of '+B[k].n.toLowerCase()+' built.'+(k==='road'?'':' Tap a section to customise it.'))}
// grid steps from one point to the next
function stepsTo(from,to){const out=[];let [x,z]=from,guard=0;while((x!==to[0]||z!==to[1])&&guard++<80){const dx=to[0]-x,dz=to[1]-z,both=Math.abs(dx)&&Math.abs(dz)&&Math.min(Math.abs(dx),Math.abs(dz))/Math.max(Math.abs(dx),Math.abs(dz))>.45;if(both||Math.abs(dx)>=Math.abs(dz))x+=Math.sign(dx)*2;if(both||Math.abs(dz)>Math.abs(dx))z+=Math.sign(dz)*2;out.push([x,z])}return out}
let drawing=null;
const lineDown=cv.onpointerdown,lineMove=cv.onpointermove,lineUp=cv.onpointerup,lineCancel=cv.onpointercancel;
cv.onpointerdown=e=>{if(!isLineTool())return lineDown(e);cv.setPointerCapture(e.pointerId);const q=gp(e);if(!q)return;if(!draft||draft.k!==tool)draft={k:tool,stretches:[]};
const last=draft.stretches.at(-1)?.at(-1),p=gridSnap(...q),near0=last&&Math.hypot(p[0]-last[0],p[1]-last[1])<=4;
// press near the white marker to continue; tap further away to join the two points with a straight stretch
drawing={moved:false,x:e.clientX,y:e.clientY,stretch:near0?[]:[p],at:near0?last:p,from:last,near0,p};draft.stretches.push(drawing.stretch)};
cv.onpointermove=e=>{if(!drawing)return isLineTool()?undefined:lineMove(e);if(Math.hypot(e.clientX-drawing.x,e.clientY-drawing.y)>8)drawing.moved=true;if(!drawing.moved)return;const q=gp(e);if(!q)return;const p=gridSnap(...q);if(p[0]===drawing.at[0]&&p[1]===drawing.at[1])return;drawing.stretch.push(...stepsTo(drawing.at,p));drawing.at=p;showDraft()};
cv.onpointerup=e=>{if(!drawing)return isLineTool()?undefined:lineUp(e);const d=drawing;drawing=null;if(!d.moved&&d.from&&!d.near0){d.stretch.length=0;d.stretch.push(...stepsTo(d.from,d.p))}else if(!d.moved&&d.near0)d.stretch.push(...stepsTo(d.from,d.p));if(!d.stretch.length)draft.stretches.pop();showDraft()};
cv.onpointercancel=e=>{drawing=null;lineCancel?.(e)};
const draftDress=dressUp;dressUp=function(){draftDress();if(draft&&(war||tool!==draft.k)){draft=null;showDraft()}};
// ---- Paved roads ----
const paved=new T.Group();sc.add(paved);let pavedKey='';
function drawRoads(){const key=padKey+'|'+s.roads.length+'|'+(s.roads.at(-1)||'');if(key===pavedKey)return;pavedKey=key;while(paved.children.length){paved.children[0].geometry.dispose?.();paved.remove(paved.children[0])}if(!s.roads.length)return;const v=[],col=[],shades=['#a9a49a','#bcb7ac','#98938a'].map(c=>new T.Color(c)),have=roadKeys();
// each tile is a 3 by 3 patch laid over the ground, with links to its neighbours
const quad=(x0,z0,x1,z1,c)=>{const P=(x,z)=>[x,H(x,z)+.09,z],a=P(x0,z0),b=P(x1,z0),d=P(x0,z1),e=P(x1,z1);v.push(...a,...d,...b,...b,...d,...e);for(let i=0;i<6;i++)col.push(c.r,c.g,c.b)};
const patch=(x,z,w)=>{const n=3,st=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)quad(x-w/2+i*st+.03,z-w/2+j*st+.03,x-w/2+(i+1)*st-.03,z-w/2+(j+1)*st-.03,shades[Math.abs(Math.round(x+z)+i*2+j)%3])};
for(const [x,z] of s.roads){patch(x,z,1.5);for(const [dx,dz] of [[2,0],[0,2],[2,2],[-2,2]])if(have.has((x+dx)+','+(z+dz))&&!(dx&&dz&&(have.has((x+dx)+','+z)||have.has(x+','+(z+dz)))))patch(x+dx/2,z+dz/2,.9)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));m.receiveShadow=true;paved.add(m)}
const onRoad=(x,z)=>s.roads.some(p=>Math.abs(p[0]-x)<1.1&&Math.abs(p[1]-z)<1.1);
const roadWalk=walk;walk=function(m,to,dt,speed=4){return roadWalk(m,to,dt,!war&&s.roads.length&&m.parent===sc&&onRoad(m.position.x,m.position.z)?speed*1.35:speed)};
const roadDress=dressUp;dressUp=function(){roadDress();drawRoads()};

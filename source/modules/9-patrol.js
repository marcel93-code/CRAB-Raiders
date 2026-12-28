// ---- City patrols: archers walk the walls, foot soldiers march inside, crab riders ride outside ----
let ptKey='',ptPlan=null;
function ptLoop(pts){const at=[0];for(let i=1;i<=pts.length;i++){const a=pts[i-1],b=pts[i%pts.length];at.push(at[i-1]+Math.hypot(b.x-a.x,b.z-a.z))}return{pts,at,len:at[pts.length]}}
function ptAt(loop,d){const {pts,at,len}=loop;if(!len)return{...pts[0],dx:0,dz:1};d=((d%len)+len)%len;let i=1;while(at[i]<d)i++;const a=pts[i-1],b=pts[i%pts.length],l=at[i]-at[i-1]||1,f=(d-at[i-1])/l;return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:(a.y||0)+((b.y||0)-(a.y||0))*f,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l}}
function ptWalls(){const list=s.huts.filter(h=>!h.build&&(isW(h)||h.k.endsWith('tower'))),find=(x,z)=>list.find(o=>Math.abs(o.x-x)<.4&&Math.abs(o.z-z)<.4),top=h=>h.small?2.75+.3*((h.l||1)-1):h.k==='gatewall'?2.65:wallTopOf(h)+.1,node=h=>({x:h.x,z:h.z,y:top(h)+H(h.x,h.z)});
const nbs=a=>{const out=[];for(const dx of [-2,0,2])for(const dz of [-2,0,2]){if(!dx&&!dz)continue;const b=find(a.x+dx,a.z+dz);if(!b)continue;if(dx&&dz&&(find(a.x+dx,a.z)||find(a.x,a.z+dz)))continue;let corner=null;if(dx&&dz)corner=dz>0?{x:b.x,z:a.z,y:2+H(b.x,a.z)}:{x:a.x,z:b.z,y:2+H(a.x,b.z)};out.push({b,corner})}return out};
const seen=new Set(),loops=[];for(const start of list){if(seen.has(start))continue;const pts=[],walk2=a=>{seen.add(a);pts.push(node(a));for(const {b,corner} of nbs(a)){if(seen.has(b))continue;if(corner)pts.push(corner);walk2(b);if(corner)pts.push(corner);pts.push(node(a))}};
// a closed ring is walked round and round; anything else is walked there and back
const ring=[start];let prev=null,cur=start;while(ring.length<=list.length){const n=nbs(cur);if(n.length!==2){ring.length=0;break}const next=n.find(o=>o.b!==prev)||n[0];if(next.b===start){if(next.corner)ring.push({corner:next.corner});break}if(next.corner)ring.push({corner:next.corner});ring.push(next.b);prev=cur;cur=next.b}
if(ring.length>2){for(const o of ring){if(o.corner)pts.push(o.corner);else{seen.add(o);pts.push(node(o))}}}else{walk2(start);if(pts.length>1)pts.pop()}
if(list.some(h=>isW(h)&&pts.some(p=>p.x===h.x&&p.z===h.z)))loops.push(ptLoop(pts))}return loops}
function ptCity(){const key=s.hub+'|'+s.huts.map(h=>h.k+h.x+','+h.z+(h.build?'b':'')).join(';');if(key===ptKey)return ptPlan;ptKey=key;
const [hx,hz]=s.hub,solid=s.huts.filter(h=>isW(h)||h.k.endsWith('tower')),g=new Uint8Array(W*W);
for(const h of solid){const x0=h.x-hx,z0=h.z-hz;for(let x=Math.ceil(x0-1.1);x<=x0+1.1;x++)for(let z=Math.ceil(z0-1.1);z<=z0+1.1;z++)if(Math.hypot(x-x0,z-z0)<=1.15&&Math.abs(x)<=24&&Math.abs(z)<=24)g[cell(x,z)]=1}
const seen=new Uint8Array(W*W),q=[[0,0]];let open=false;seen[cell(0,0)]=1;while(q.length){const [x,z]=q.pop();if(Math.abs(x)>=24||Math.abs(z)>=24){open=true;continue}for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){const i=cell(a,b);if(!seen[i]&&!g[i]){seen[i]=1;q.push([a,b])}}}
const builds=s.huts.filter(h=>!isW(h)&&!h.k.endsWith('tower')),far=list=>list.reduce((m,h)=>Math.max(m,Math.hypot(h.x-hx,h.z-hz)),0),R=Math.max(9,far(builds)+3);
const inside=(x,z)=>{const a=Math.round(x-hx),b=Math.round(z-hz);if(Math.abs(a)>24||Math.abs(b)>24||g[cell(a,b)])return false;return open?Math.hypot(a,b)<=R:!!seen[cell(a,b)]};
const dry=(x,z)=>z<coast(x)-1,spots=[];for(let i=0;i<8;i++)spots.push([hx+Math.cos(i*.785)*5,hz+Math.sin(i*.785)*5]);for(const h of builds)spots.push([h.x,h.z+2.4]);
let pts=spots.filter(([x,z])=>inside(x,z)&&dry(x,z)).sort((a,b)=>Math.atan2(a[1]-hz,a[0]-hx)-Math.atan2(b[1]-hz,b[0]-hx)).map(([x,z])=>({x,z}));
if(pts.length<3)pts=[[2.6,0],[0,2.6],[-2.6,0],[0,-2.6]].map(([x,z])=>({x:hx+x,z:hz+z}));
const walled=solid.some(isW),ride=Math.min(23,Math.max(9,walled?far(solid)+3.5:R+4));
return ptPlan={walls:ptWalls(),foot:ptLoop(pts),ride,inside,open}}
// follow a moving point smoothly; walk (and use the gates) when it is far away
function ptStep(c,x,z,dt){const p=c.m.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>1.2)return walk(c.m,[x,z],dt,4.5);
const st=Math.min(d,4.5*dt),t=performance.now()/1000,go=d>.01;if(go){p.x+=dx/d*st;p.z+=dz/d*st;c.m.rotation.y=Math.atan2(dx,dz)}p.y=(p.z>coast(p.x)?-.45:H(p.x,p.z))+(go?Math.abs(Math.sin(t*10))*.08:0);c.m.legs.forEach(l=>l.rotation.x=go?Math.sin(t*12)*.45*l.k:0)}
const ptFoot=['smith','spear','heavy'],ptSoldier=soldier;
soldier=function(c,dt,posts){if(foes.length||c.post||!s.hub||(c.kind==='archery'&&manned&&posts.length))return ptSoldier(c,dt,posts);
const plan=ptCity(),t=patrol/2.2,mates=crew.filter(o=>!o.hut&&(ptFoot.includes(c.kind)?ptFoot.includes(o.kind):o.kind===c.kind)),i=Math.max(0,mates.indexOf(c)),n=Math.max(1,mates.length);
if(c.kind==='stable'){const R=plan.ride,a=t*2.6/R+i*6.283/n,x=s.hub[0]+Math.cos(a)*R,z=s.hub[1]+Math.sin(a)*R;c.up=false;ptStep(c,x,Math.min(z,coast(x)+3),dt);c.m.position.y+=.9;return true}
if(c.kind==='archery'&&plan.walls.length){const total=plan.walls.reduce((a,l)=>a+Math.max(2,l.len),0);let d=(i+.5)/n*total,loop=plan.walls[0];for(const l of plan.walls){loop=l;const w=Math.max(2,l.len);if(d<=w)break;d-=w}
const q=ptAt(loop,d+t*1.2),p=c.m.position;if(c.up&&Math.hypot(q.x-p.x,q.z-p.z)>2.5)c.up=false;
if(!c.up){const hx=s.hub[0]-q.x,hz=s.hub[1]-q.z,l=Math.hypot(hx,hz)||1,x=q.x+hx/l*1.6,z=q.z+hz/l*1.6;ptStep(c,x,z,dt);if(Math.hypot(p.x-x,p.z-z)<1)c.up=true;return true}
const dx=q.x-p.x,dz=q.z-p.z,d2=Math.hypot(dx,dz),st=Math.min(d2,4*dt),now=performance.now()/1000;if(d2>.01){p.x+=dx/d2*st;p.z+=dz/d2*st;c.m.rotation.y=loop.len?Math.atan2(dx,dz):Math.atan2(-s.hub[0]+p.x,-s.hub[1]+p.z)}p.y=q.y;c.m.legs.forEach(l=>l.rotation.x=loop.len?Math.sin(now*8)*.35*l.k:0);return true}
// foot soldiers (and archers when there is no wall yet): squads of eight, two abreast, inside the city
const squads=Math.ceil(n/8),loop=plan.foot,d=t*1.5+Math.floor(i/8)*loop.len/squads-Math.floor(i%8/2)*1.2+(c.kind==='archery'?loop.len/2:0),q=ptAt(loop,d),side=i%2?.55:-.55;let x=q.x-q.dz*side,z=q.z+q.dx*side;if(!plan.inside(x,z)){x=q.x;z=q.z}c.up=false;ptStep(c,x,z,dt);return true};
const ptUi=ui;ui=function(){ptUi();for(const b of $('menu').children||[]){const t=b.textContent||'';if(t.startsWith('🏹 Archers to'))b.textContent='🏹 Archers stand guard';else if(t.startsWith('🏹 Archers leave'))b.textContent='🏹 Archers patrol again'}};

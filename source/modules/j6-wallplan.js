// ===== SUGGESTED WALLS: a see-through plan that fits the place where you live. One tap builds it, or you draw your own =====
// On a hill: across every ramp, then the rest of the edge. On flat ground: one side after the other. Gate and tower are always part of it.
let wp=null;const WP_GATE={wood:15,stone:10};
const wpD=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),wpTurn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),wpState=c=>cellState('sandwall',c.x,c.z);
const wpSide=(x,z)=>({N:'north',E:'east',S:'south',W:'west'})[invSide(s.hub[0]+x,s.hub[1]+z)];
// the edge of a hill from angle a to angle b, as one clean line of wall places
function wpRim(P,a,b,r){const L=[];for(let q=a;q<=b;q+=.02){const c={x:Math.round((P[0]+Math.cos(q)*r)/2)*2,z:Math.round((P[1]+Math.sin(q)*r)/2)*2,a:q};if(!L.some(o=>o.x===c.x&&o.z===c.z))L.push(c)}
for(let i=1;i<L.length-1;i++)if(wpD(L[i-1],L[i+1])<2.9)L.splice(i--,1);return L}
// gate where people walk through, towers inside the line
function wpFit(L,gateAt,every){let run=[],best=[];for(const c of L){const q=wpState(c);if(q.bad){if(run.length>best.length)best=run;run=[];continue}run.push({...c,old:q.old})}if(run.length>best.length)best=run;L=best;if(L.length<3)return null;
let gate=-1;if(gateAt){let bd=5;for(let i=1;i<L.length-1;i++){const p=L[i-1],n=L[i+1],d=wpD(L[i],gateAt);if(!L[i].old&&(p.x===n.x||p.z===n.z)&&d<bd){bd=d;gate=i}}if(gate>=0)L[gate].t='gate'}
if(every)for(let i=2;i<L.length-1;i+=every){if(!L[i].old)L[i].t='tower'}else{const i=[1,L.length-2,0,L.length-1].find(i=>!L[i].old&&Math.abs(i-gate)>1)??[0,L.length-1].find(i=>!L[i].old&&i!==gate);if(i!==undefined)L[i].t='tower'}return L}
// a side that already has a wall is not offered again
const wpHas=(L,r)=>L.filter(c=>s.huts.some(h=>(isW(h)||invTower(h))&&wpD(h,c)<r)).length>L.length*.55;
const wpOpen=L=>L&&L.filter(c=>!c.old).length>=Math.max(2,L.length*.4)&&L.some(c=>c.t==='tower');
function wpPlans(){const out=[],hill=hillOf(...s.hub),[hx,hz]=s.hub,most=(x,z)=>s.huts.filter(h=>!isW(h)&&!invTower(h)&&(h.x-hx)*x+(h.z-hz)*z>4).length;
if(hill){const P=PLATEAUS.find(p=>p[0]===hill.x&&p[1]===hill.z),R=P[2],ramps=P[4],rim=(a,b,g,e)=>[1.9,2.9,1.3].map(d=>wpFit(wpRim(P,a,b,R-d),g&&{x:P[0]+Math.cos(g)*(R-d),z:P[1]+Math.sin(g)*(R-d)},e)).filter(wpOpen).sort((a,b)=>b.length-a.length)[0];
for(const q of ramps){const L=wpHas(wpRim(P,q-.2,q+.2,R-1.9),2.3)?null:rim(q-.66,q+.66,q);if(L)out.push({L,n:'Wall across the '+wpSide(Math.cos(q)*9,Math.sin(q)*9)+' ramp',why:'There are only '+ramps.length+' ways up this hill. This is one of them.',w:most(Math.cos(q),Math.sin(q))})}
out.sort((a,b)=>b.w-a.w);const S=ramps.map(q=>((q%6.2832)+6.2832)%6.2832).sort((a,b)=>a-b);S.forEach((q,i)=>{const e=i+1<S.length?S[i+1]:S[0]+6.2832,L=wpHas(wpRim(P,q+.7,e-.7,R-1.9),3)?null:rim(q+.6,e-.6,0,6);if(L){const m=(q+e)/2;out.push({L,n:'Wall along the '+wpSide(Math.cos(m)*9,Math.sin(m)*9)+' edge',why:'Nobody can climb up here. But your archers get a better view.',w:0})}})}
else for(const k of INVS){const [dx,dz]=INVD[k],gx=Math.round(hx/2)*2,gz=Math.round(hz/2)*2;if(s.huts.filter(h=>isW(h)&&invWallSide(h)===k).length>=4)continue;let best=null;for(const d of [8,10,6,12]){const line=[];for(let i=-8;i<=8;i+=2)line.push({x:gx+dx*d+(dz?i:0),z:gz+dz*d+(dx?i:0)});const L=wpFit(line,{x:gx+dx*d,z:gz+dz*d});if(wpOpen(L)&&(!best||L.length>best.length+1))best=L}
if(best&&invSpawnFree(k))out.push({L:best,n:'Wall in the '+INVN[k].toLowerCase(),why:most(dx,dz)?'Most of your huts stand on this side.':'It is flat here. They can come from every side.',w:most(dx,dz)})}
if(!hill)out.sort((a,b)=>b.w-a.w);return out}
const invSpawnFree=k=>{try{return invSpawn(k).length>12}catch(e){return true}};
const wpStone=()=>unlocked('wall'),wpKinds=st=>st?['wall',unlocked('tower')?'tower':'sandtower']:['sandwall','sandtower'];
function wpCost(L,st){const [W,TW]=wpKinds(st),c={},plus=o=>{for(const r in o)c[r]=(c[r]||0)+o[r]};for(const p of L)if(!p.old)plus(p.t==='gate'?WP_GATE:B[p.t==='tower'?TW:W].c);return c}
// ---- the plan on the map and the bar below it ----
const wpG=new T.Group();sc.add(wpG);const wpBar=document.createElement('div');wpBar.id='wpbar';wpBar.style.display='none';$('frame').append(wpBar);
function wpStart(k){const plans=wpPlans();if(!plans.length)return false;if(typeof wk!=='undefined'&&wk)closeWin();fan.style.display='none';draft=null;tool=null;showDraft();const st=k==='wall'&&wpStone();wp={plans,i:0,st};wpShow(true);return true}
function wpEnd(){wp=null;while(wpG.children.length){wpG.children[0].geometry.dispose?.();wpG.remove(wpG.children[0])}wpBar.style.display='none';document.body.classList.remove('placing')}
function wpShow(fly){const P=wp.plans[wp.i],c=wpCost(P.L,wp.st),ok=can(c),B3=[];while(wpG.children.length){wpG.children[0].geometry.dispose?.();wpG.remove(wpG.children[0])}
const col=ok?'#35c957':'#e9a23b';P.L.forEach((p,i)=>{if(p.old)return;const y=Math.max(0,H(p.x,p.z)),h=p.t==='tower'?4.6:p.t==='gate'?2.4:1.7,w=p.t==='tower'?1.9:1.4;B3.push([p.t==='gate'?'#ffd133':col,p.x,y+h/2,p.z,w,h,w]);if(p.t==='tower')B3.push([col,p.x,y+h+.25,p.z,2.4,.5,2.4]);const n=P.L[i+1];if(n&&!n.old)B3.push([col,(p.x+n.x)/2,(y+Math.max(0,H(n.x,n.z)))/2+.75,(p.z+n.z)/2,n.x===p.x?1.1:Math.abs(n.x-p.x),1.5,n.z===p.z?1.1:Math.abs(n.z-p.z)])});
const m=boxMesh(B3,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.72}));m.castShadow=false;wpG.add(m);
if(fly){const mx=P.L.reduce((a,p)=>a+p.x,0)/P.L.length,mz=P.L.reduce((a,p)=>a+p.z,0)/P.L.length;cv.clientHeight<520&&cv.clientWidth>cv.clientHeight?nxGlideTo(mx-6,mz-2):nxGlideTo((mx*2+s.hub[0])/3,(mz*2+s.hub[1])/3+4)}
wpBar.innerHTML='';const t=we(wpBar,'div',null,'t');if(wp.plans.length>1)wbtn(t,'‹',()=>wpTurnTo(-1)).setAttribute('aria-label','Plan before');const n=we(t,'span');we(n,'b',P.n);we(n,'small',P.why);if(wp.plans.length>1)wbtn(t,'›',()=>wpTurnTo(1)).setAttribute('aria-label','Next plan');
if(!ok)we(wpBar,'small',lack(c),'no');
const r=we(wpBar,'div',null,'r');wbtn(r,'✖',()=>wpEnd(),'x').setAttribute('aria-label','Close');wbtn(r,'✏️ Draw my own',()=>{const k=wp.st?'wall':'sandwall';wpEnd();wpOwn(k)});const go=wbtn(r,'✔ Build · '+price(c),wpBuild,'go');go.disabled=!ok;
if(wpStone())wbtn(wpBar,wp.st?'Use sand instead (weaker, no stone needed)':'Use stone instead (stronger)',()=>{wp.st=!wp.st;wpShow()},'alt');
wpBar.style.display='';wpBar.style.bottom=(($('bar')?.offsetHeight||0)+14)+'px';document.body.classList.add('placing')}
function wpTurnTo(d){wp.i=(wp.i+d+wp.plans.length)%wp.plans.length;wpShow(true)}
function wpBuild(){const P=wp.plans[wp.i],[W,TW]=wpKinds(wp.st),c=wpCost(P.L,wp.st);if(!can(c))return wpShow();const L=P.L.filter(p=>!p.old);if(L.some(p=>wpState(p).bad)){wp.plans=wpPlans();wp.i=0;return wp.plans.length?wpShow(true):wpEnd()}
for(const r in c)s.res[r]-=c[r];for(const p of L){const h={k:p.t==='gate'?'gatewall':p.t==='tower'?TW:W,x:p.x,z:p.z,n:0,l:1};if(p.t==='gate'){h.gp=0;h.small=1}s.huts.push(h);place(h.k,h.x,h.z)}
wpEnd();invKey='';sfx('build');save();ui();say('The wall stands. Now it needs archers.')}
// drawing by hand, as before; the tower can come along
function wpOwn(k){tool=k;menu=null;draft=null;ui();say('Drag on the ground to draw the wall. Or tap where it starts and where it ends.')}
const wpDraft=showDraft;showDraft=function(){wpDraft();if(!draft||draft.k==='road'||drawing)return;const {good}=plan(),TW=draft.k==='wall'&&unlocked('tower')?'tower':'sandtower';if(good.length<2||good.some(c=>s.huts.some(h=>invTower(h)&&wpD(h,c)<2.9)))return;
const ok=$('msg').querySelectorAll('button'),old=[...ok].find(b=>/^✔ Build/.test(b.textContent)),c={};for(const r in B[draft.k].c)c[r]=(c[r]||0)+B[draft.k].c[r]*(good.length-1);for(const r in B[TW].c)c[r]=(c[r]||0)+B[TW].c[r];if(!can(c))return;if(old)old.textContent='✔ Wall only';
const b=document.createElement('button');b.className='wpt';b.textContent='✔ Build with a tower · '+price(c);b.onclick=()=>{const g=plan().good;if(g.length<2||!can(c))return showDraft();const k=draft.k;for(const r in c)s.res[r]-=c[r];const at=g.length>3?1:0;g.forEach((p,i)=>{const t=i===at?TW:k;s.huts.push({k:t,x:p.x,z:p.z,n:0,l:1});place(t,p.x,p.z)});draft=null;tool=null;showDraft();invKey='';sfx('build');save();ui();say('The wall stands, with a way up.')};$('msg').insertBefore(b,old||null)};
// every way to a wall starts with the plan
const wpDrawBuild=DRAW.build;DRAW.build=function(){wpDrawBuild();if(wtab!=='war')return;for(const c of win.querySelectorAll('.card')){const n=c.querySelector('b')?.textContent||'',k=n.startsWith(B.sandwall.n)?'sandwall':n.startsWith(B.wall.n)?'wall':'';if(!k)continue;const b=[...c.querySelectorAll('button')].find(b=>b.textContent==='Build');if(b)b.onclick=()=>{if(!wpStart(k)){closeWin();wpOwn(k)}}}};
const wpDrawWalls=DRAW.walls;DRAW.walls=function(){wpDrawWalls();const b=[...win.querySelectorAll('button')].find(b=>/Build walls and towers/.test(b.textContent));if(b){b.textContent='🧱 Build a wall';b.classList.add('go');const go=()=>{const k=wpStone()&&unlocked('tower')?'wall':'sandwall';if(!wpStart(k)){closeWin();wpOwn(k)}};b.onclick=go;const o=wbtn(win,'🔨 Single towers and gates',()=>{wtab='war';openWin('build')});b.after(o)}};
const wpTap=tap;tap=function(x,z){if(wp)return;wpTap(x,z)};
const wpDress=dressUp;dressUp=function(){if(wp&&(war||wk||tool||moving||!s.hub))wpEnd();wpDress();if(wp&&wpG.children[0])wpG.children[0].material.opacity=.62+.14*Math.sin(performance.now()/300)};
globalThis.addEventListener?.('keydown',e=>{if(e.key==='Escape'&&wp)wpEnd()});
{const c=document.createElement('style');c.textContent=`
#wpbar{position:absolute;left:8px;right:8px;max-width:480px;margin:auto;z-index:18;background:var(--bg);border:3px solid var(--edge);border-radius:16px;padding:10px;box-shadow:0 10px 30px #0008;text-align:center}
#wpbar .t{display:flex;align-items:center;gap:8px}#wpbar .t span{flex:1}#wpbar .t b{display:block;font-size:17px}#wpbar small{display:block;font-size:13px}#wpbar .t button{width:46px;min-height:46px;font-size:24px;margin:0;padding:0}#wpbar .no{color:#c0261b;font-weight:800;margin-top:4px}
#wpbar .r{display:flex;gap:8px;margin-top:8px}#wpbar .r button{flex:1;min-height:52px;font-size:14px;margin:0;padding:4px 6px}#wpbar .r .x{flex:0 0 46px}#wpbar .r .go{flex:1.5;background:var(--hi);color:var(--on);font-size:15px}#wpbar .r .go:disabled{opacity:.45}#wpbar .alt{width:100%;margin:8px 0 0;min-height:38px;font-size:13px}#msg .wpt{background:var(--hi);color:var(--on)}
body.field #wpbar{display:none!important}@media (max-height:520px) and (orientation:landscape){#wpbar{padding:8px;left:8px;right:auto;margin:0;width:310px}#wpbar .r button{font-size:13px}#wpbar .r .go{font-size:13px}#wpbar .r{margin-top:5px}#wpbar .r button{min-height:42px}}`;document.head.append(c)}

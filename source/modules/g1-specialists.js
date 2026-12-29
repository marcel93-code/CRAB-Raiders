// ===== SPECIALISTS: they arrive in the city, wait at the city hall, and you give them a place at work =====
// s.spec counts all you have won, h.sp how many work in a building. A specialist does the work of a villager and makes the whole building 15% faster.
function xptCrew(){for(const r of SPEC){const list=crew.filter(c=>c.sp===r),busy2=s.huts.reduce((a,h)=>a+(B[h.k].get===r?h.sp||0:0),0),want=busy2+Math.min(3,xptFree(r));for(let i=list.length;i<want;i++){const m=crab();m.position.set(s.hub[0]+(Math.random()-.5),0,s.hub[1]+4);crew.push({m,hut:null,state:'idle',t:0,sp:r})}
for(let i=list.length;i>want;i--){const c=list.find(c=>!c.hut&&crew.includes(c))||list.find(c=>crew.includes(c));if(typeof lineDrop==='function')lineDrop(c);if(typeof sandDrop==='function')sandDrop(c);sc.remove(c.m);crew.splice(crew.indexOf(c),1)}}
const left=new Map(s.huts.filter(h=>h.sp).map(h=>[h,h.sp])),men=crew.filter(c=>c.sp);for(const c of men){const n=c.hut&&B[c.hut.k].get===c.sp?left.get(c.hut):0;if(n>0)left.set(c.hut,n-1);else if(c.hut){c.hut=null;c.state='idle'}}
for(const c of men)if(!c.hut)for(const [h,n] of left)if(n>0&&B[h.k].get===c.sp){left.set(h,n-1);c.hut=h;c.state='go';c.to=spot(h);break}}
// waiting in a row in front of the city hall
function xptWait(c,dt){const row=crew.filter(o=>o.sp&&!o.hut),i=row.indexOf(c),x=s.hub[0]+(i-(row.length-1)/2)*1.4,z=s.hub[1]+4.7;c.act=c.hold='';c.m.load.visible=false;if(c.tool)c.tool.visible=true;if(c.bag)c.bag.visible=false;if(walk(c.m,[x,z],dt,3))c.m.rotation.y=yaw}
function xptStar(c){if(c.star||!c.kk)return;c.star=true;try{const b=c.kk.mesh.skeleton.bones.find(b=>b.name==='head'),m=new T.Mesh(new T.OctahedronGeometry(.24,0),new T.MeshBasicMaterial({color:'#ffd23f'}));m.position.y=1.6;b.add(m);c.kk.root.scale.multiplyScalar(1.12)}catch(e){console.log('star skipped: '+e.message)}}
function xptPut(h,swap){const r=B[h.k].get;if(xptFree(r)<1)return;if(xptRoom(h)<1){if(!swap||!h.n)return;h.n--}h.sp=(h.sp||0)+1;save();ui();sfx('build')}
let xptMark=null;function xptBubble(){const n=war||!s.hub||(typeof jo!=='undefined'&&jo)?0:SPEC.reduce((a,r)=>a+xptFree(r),0),c=n&&crew.find(c=>c.sp&&!c.hut);if(!c){if(xptMark){xptMark.remove();xptMark=null}return}
if(!xptMark){xptMark=document.createElement('button');xptMark.className='bub';xptMark.onclick=()=>openWin('experts');$('bubbles').append(xptMark)}const t='⭐ '+n+' specialist'+(n>1?'s':'')+' · Assign';if(xptMark.textContent!==t)xptMark.textContent=t;
vp.set(s.hub[0],2.6+c.m.position.y,s.hub[1]+4.7).project(cam);xptMark.style.display=Math.abs(vp.x)<.95&&Math.abs(vp.y)<.95?'':'none';xptMark.style.left=(vp.x+1)*50+'%';xptMark.style.top=(1-vp.y)*50+'%'}
const xptDress=dressUp;dressUp=function(){xptDress();xptBubble()};
DRAW.experts=function(){winHead('⭐ Specialists');const own=SPEC.filter(r=>(s.spec||{})[r]>0);if(!own.length)return we(win,'p','Win a campaign battle and a specialist joins you.');
we(win,'p','A specialist works like a villager, but needs no room in your huts, and makes his whole building 15% faster. He takes one work place.');
for(const r of own){const k=xptHut(r),free=xptFree(r),huts=s.huts.filter(h=>h.k===k&&!h.build);we(win,'h4',RN[r]+' '+r[0].toUpperCase()+r.slice(1)+' · '+free+' waiting, '+(s.spec[r]-free)+' at work');
if(!huts.length){const a=card(win,B[k].i,'No '+B[k].n+' yet',['Build one to give him work.']);wbtn(a,'Build',()=>{closeWin();tool=k;menu=null;say('Tap the ground to place the '+B[k].n+'.');ui()})}
for(const h of huts){const room=xptRoom(h),a=card(win,B[k].i,B[k].n+' · level '+h.l,[h.n+' villager'+(h.n===1?'':'s')+(h.sp?' + ⭐ '+h.sp+' specialist'+(h.sp>1?'s':''):'')+' · '+slotsOf(h)+' place'+(slotsOf(h)>1?'s':''),room>0?room+' free':free&&h.n?'Full: upgrade it, or let him take a villager’s place':'Full']);
if(free&&room>0)wbtn(a,'⭐ Assign',()=>{xptPut(h);drawWin(true)},'on');else if(free&&h.n)wbtn(a,'⭐ Swap with a villager',()=>{xptPut(h,true);drawWin(true)});
if(h.sp)wbtn(a,'Take back',()=>{h.sp--;save();ui();drawWin(true)});wbtn(a,'👁 Show',()=>goTo(h))}}};
// tapping a waiting specialist opens the same window
const xptSelect=select;select=function(x,z){if(!silent&&!war&&!tool&&!moving&&s.hub&&!s.huts.some(h=>Math.hypot(h.x-x,h.z-z)<1.8)&&crew.some(c=>c.sp&&!c.hut&&Math.hypot(c.m.position.x-x,c.m.position.z-z)<1.1))return openWin('experts');xptSelect(x,z)};

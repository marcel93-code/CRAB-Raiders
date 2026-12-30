// ===== SELECTION AND INPUT: tap a squad, hold and drag a box, order with a tap or with the right mouse button =====
let shiftKey=false;for(const t of ['keydown','keyup','pointerdown'])globalThis.addEventListener?.(t,e=>{shiftKey=!!e.shiftKey},true);
// ---- What is selected: squads (war.sel, war.sels) and the hero (war.selHero) ----
const RTKIND={all:['Army',null],foot:['Infantry',['smith','spear','heavy']],bows:['Archers',['archery']],ride:['Riders',['stable']],guns:['Machines',['ram','cannon']]};
function rtSelect(ids,hero,mode){let l=mode?selected().slice():[],h=mode?!!war.selHero:false;const have=squads();ids=ids.filter(k=>have.includes(k));
if(mode==='toggle'){if(ids.length&&ids.every(k=>l.includes(k)))l=l.filter(k=>!ids.includes(k));else l=[...new Set([...l,...ids])];if(hero)h=!h}else{l=[...new Set([...l,...ids])];if(hero)h=true}
l=have.filter(k=>l.includes(k));war.selHero=h&&rtHeroOk();war.sels=l;war.sel=!l.length?'none':l.length===have.length&&have.length>1?'all':l.length===1?l[0]:'many';war.insp=null;war.pending=null;war.formOpen=false;warUI()}
const rtNone=()=>rtSelect([],false),rtOf=c=>squads().filter(k=>!RTKIND[c][1]||RTKIND[c][1].includes(kindOf(k)));
// used by the squad cards and by older code: one squad, or 'all'; with ➕ or Shift squads are added and taken away
function choose(k){const more=war.adding||shiftKey;if(k==='all'){war.adding=false;return rtSelect(squads(),false)}rtSelect([k],false,more?'toggle':'')}
function rtPick(k){// a second tap on the only selected squad takes all squads of the same kind
const more=war.adding||shiftKey;if(k==='hero')return rtSelect([],true,more?'toggle':'');if(!more&&war.sel===k&&!war.selHero){const l=squads().filter(o=>kindOf(o)===kindOf(k));if(l.length>1)return rtSelect(l,false)}rtSelect([k],false,more?'toggle':'')}
// ---- Who stands under the finger: measured on the screen, so it works from every distance ----
const rtV=new T.Vector3();
function rtAt(px,py,list,rad){const q=cv.getBoundingClientRect(),W0=q.width/2,H0=q.height/2,X=px-q.left,Y=py-q.top;let best=null,bd=rad;for(const u of list){if(u.hp<=0||u.magic||!u.m.visible)continue;const p=u.m.position;rtV.set(p.x,p.y+.7,p.z).project(cam2);if(rtV.z>1)continue;const d=hyp((rtV.x+1)*W0-X,(1-rtV.y)*H0-Y);if(d<bd){bd=d;best=u}}return best?{u:best,d:bd}:null}
function rtOrderAt(px,py,foe,g){const f=foe&&foe.u;if(f){rtCommand('attack',f.sq||f.k);const p=f.m.position;rtMark(p.x,p.z,'attack')}else if(g)rtCommand('move',[g.x,g.z])}
// mouse: left selects, right gives the order · finger: tap a squad to select, tap ground or enemy to order
function rtTap(px,py,mouse,right){const tag=!right&&rtTagAt(px,py);if(tag&&(tag[0]==='m'?!war.pending:!mouse||war.pending))return rtTagTap(tag);const g=ground(px,py);if(!war.started)return f2Tap(g);const ppm=(tagSz[1]||700)/(.93*camS.d),/* generous close by, exact from far away, where a finger covers many metres */R0=mouse?Math.max(10,Math.min(22,ppm*1.5)):Math.max(17,Math.min(34,ppm*2)),own=rtAt(px,py,war.mine,R0),foe=rtAt(px,py,war.foes,R0),any=war.sel!=='none'||war.selHero,pend=war.pending;
if(pend){if(right){war.pending=null;return warUI()}const f=rtAt(px,py,war.foes,R0*1.6);if(pend==='attack'){if(!f)return say('Tap an enemy squad.');return rtOrderAt(px,py,f)}
if(pend==='charge'){rtCommand('charge',f?f.u.sq||f.u.k:g?[g.x,g.z]:null);return}war.pending=null;if(g)rtCommand('move',[g.x,g.z]);return}
if(right){if(any)rtOrderAt(px,py,foe,g);return}
if(own&&(!foe||own.d<=foe.d))return rtPick(own.u===war.god?'hero':own.u.sq||own.u.k);
if(foe){if(any&&!mouse)return rtOrderAt(px,py,foe,g);war.insp=foe.u.sq||foe.u.k;if(mouse&&any&&!shiftKey){war.sel='none';war.selHero=false}return warUI()}
if(mouse){if(any||war.insp){if(!shiftKey)rtNone()}}else if(any)rtOrderAt(px,py,null,g);else if(war.insp){war.insp=null;warUI()}}
// ---- The box: left mouse button, or hold the finger still for a moment and then drag ----
const rtBoxEl=document.createElement('div');rtBoxEl.id='rtbox';$('frame').append(rtBoxEl);let rtDrag=null,rtHold=0;
function rtBoxDraw(q){const r=cv.getBoundingClientRect(),x=Math.min(q.x,q.cx)-r.left,y=Math.min(q.y,q.cy)-r.top;rtBoxEl.style.cssText='display:block;left:'+x+'px;top:'+y+'px;width:'+Math.abs(q.cx-q.x)+'px;height:'+Math.abs(q.cy-q.y)+'px'}
function rtBoxEnd(q){rtBoxEl.style.display='none';const r=cv.getBoundingClientRect(),x0=Math.min(q.x,q.cx)-r.left,x1=Math.max(q.x,q.cx)-r.left,y0=Math.min(q.y,q.cy)-r.top,y1=Math.max(q.y,q.cy)-r.top,n={};let hero=false;for(const u of war.mine){if(u.hp<=0||u.magic)continue;const p=u.m.position;rtV.set(p.x,p.y+.7,p.z).project(cam2);const X=(rtV.x+1)/2*r.width,Y=(1-rtV.y)/2*r.height;if(X<x0||X>x1||Y<y0||Y>y1)continue;if(u===war.god)hero=true;else n[u.sq||u.k]=(n[u.sq||u.k]||0)+1}
// a squad counts when a quarter of it is inside, so a single soldier at the edge does not select it
const l=Object.keys(n).filter(k=>n[k]>=Math.max(1,living(false,k).length*.25));if(l.length||hero||!shiftKey)rtSelect(l,hero,shiftKey||war.adding?'add':'');if(l.length||hero)rtBuzz()}
// a button that was held or dragged does not also count as tapped
let rtSkip=false;globalThis.addEventListener?.('pointerdown',()=>{rtSkip=false},true);
const rtBuzz=()=>{try{navigator.vibrate?.(12)}catch(e){}};
// ---- Pointers. Fingers: one moves the field (Commander) or turns (Hero), two zoom and turn ----
const rtP=new Map();let rtTwo=null,rtMouse=null;const rtCmd=()=>!war.started||war.over||camView()==='army';
const rtPair=()=>{const [a,b]=[...rtP.values()];return{d:hyp(a.cx-b.cx,a.cy-b.cy)||1,a:Math.atan2(b.cy-a.cy,b.cx-a.cx),x:(a.cx+b.cx)/2,y:(a.cy+b.cy)/2}};
const rtOldD=cv.onpointerdown,rtOldM=cv.onpointermove,rtOldU=cv.onpointerup,rtOldC=cv.onpointercancel,rtClear=()=>{clearTimeout(rtHold);rtP.clear();rtTwo=rtDrag=null;rtBoxEl.style.display='none'};
cv.onpointerdown=e=>{if(!f2On())return rtOldD&&rtOldD(e);pinch=null;try{cv.setPointerCapture(e.pointerId)}catch(x){}const mouse=e.pointerType==='mouse',q={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,b:e.button,mouse,t:performance.now()};
if(mouse){rtP.clear();rtMouse=[e.clientX,e.clientY]}rtP.set(e.pointerId,q);if(rtP.size===2){jpCancel();clearTimeout(rtHold);rtDrag=null;rtBoxEl.style.display='none';for(const o of rtP.values())o.drag=true;rtTwo=rtPair();return}if(rtP.size>2)return;
if(mouse&&!rtCmd()&&war.god&&!war.over&&(e.button===0||e.button===2)){q.fire=true;war.mouse={x:e.clientX,y:e.clientY};war.aim=ground(e.clientX,e.clientY);war.held=e.button===0?0:1;cast2(war.slot[war.held]);return}
if(!war.started&&!war.over&&e.button!==2)q.pl=jpGrab(q.x,q.y);
if(!mouse&&rtCmd()&&war.started&&!war.over){clearTimeout(rtHold);rtHold=setTimeout(()=>{if(rtP.size===1&&rtP.has(q.id)&&!q.drag&&f2On()){const k=rtTagAt(q.x,q.y);if(k[0]==='m'){q.drag=true;q.b=9;rtBuzz();return rtSelect([k.slice(1)],false,'toggle')}rtDrag=q;q.drag=true;q.box=true;rtBuzz();rtBoxDraw(q)}},330)}};
cv.onpointermove=e=>{if(!f2On())return rtOldM&&rtOldM(e);pinch=null;if(e.pointerType==='mouse'){war.mouse={x:e.clientX,y:e.clientY};rtMouse=[e.clientX,e.clientY]}const q=rtP.get(e.pointerId);if(!q)return;const dx=e.clientX-q.cx,dy=e.clientY-q.cy;q.cx=e.clientX;q.cy=e.clientY;if(q.fire)return;
if(rtP.size===2&&rtTwo){const n=rtPair();camZoom(rtTwo.d/n.d,n.x,n.y);const t=camWrap(n.a-rtTwo.a);rtTwo.turn=(rtTwo.turn||0)+t;n.turn=rtTwo.turn;n.on=rtTwo.on||Math.abs(n.turn)>.16;if(n.on)spin(t);if(rtCmd())camPan(n.x-rtTwo.x,n.y-rtTwo.y);rtTwo=n;return}
if(rtP.size!==1)return;if(!q.drag){if(hyp(q.cx-q.x,q.cy-q.y)<(q.mouse?6:11))return;q.drag=true;clearTimeout(rtHold);if(q.mouse&&q.b===0&&rtCmd()&&war.started&&!war.over){q.box=true;rtDrag=q}}
if(q.pl)return jpDrag(q);if(q.box)return rtBoxDraw(q);if(q.mouse&&q.b===1){spin(-dx*.008);return}if(q.b===9)return;if(rtCmd())camPan(dx,dy);else spin(-dx*.008)};
cv.onpointerup=cv.onpointercancel=e=>{if(!f2On()){rtClear();return e.type==='pointercancel'?rtOldC&&rtOldC(e):rtOldU&&rtOldU(e)}const q=rtP.get(e.pointerId);rtP.delete(e.pointerId);if(rtP.size<2)rtTwo=null;clearTimeout(rtHold);if(!q)return;if(q.fire){war.held=null;return}if(q.pl&&q.drag)return e.type==='pointercancel'?jpCancel():jpDrop();
if(q.box){rtDrag=null;if(e.type==='pointercancel')rtBoxEl.style.display='none';else rtBoxEnd(q);return}if(q.drag||e.type==='pointercancel'||rtP.size||war.over)return;if(q.mouse&&q.b===1)return;if(!rtCmd()){const k=!q.mouse&&rtTagAt(q.x,q.y);if(k)rtTagTap(k);return}
// double click with the mouse: every squad of the same kind
if(q.mouse&&q.b===0&&war.started&&rtClick&&performance.now()-rtClick[0]<320&&hyp(rtClick[1]-q.x,rtClick[2]-q.y)<8){const o=rtAt(q.x,q.y,war.mine,22);rtClick=null;if(o&&o.u!==war.god){const k=kindOf(o.u.sq||o.u.k);return rtSelect(squads().filter(i=>kindOf(i)===k),false,shiftKey?'add':'')}}
rtClick=[performance.now(),q.x,q.y];rtTap(q.x,q.y,q.mouse,q.b===2)};let rtClick=null;
cv.addEventListener?.('contextmenu',e=>{if(f2On())e.preventDefault()});cv.addEventListener?.('pointerleave',()=>{rtMouse=null});
// ---- Keyboard ----
const rtHeld={},RTPAN={w:'f',ArrowUp:'f',s:'b',ArrowDown:'b',a:'l',ArrowLeft:'l',d:'r',ArrowRight:'r'};
const rtTyping=e=>/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'');
globalThis.addEventListener?.('keydown',e=>{if(!f2On()||war.over||war.cine||rtTyping(e))return;const key=e.key.length>1?e.key:e.key.toLowerCase(),cmd=rtCmd();
if(cmd&&RTPAN[key]&&!e.ctrlKey&&!e.metaKey){rtHeld[RTPAN[key]]=true;e.preventDefault();return}
if(!cmd){const m={w:'f',s:'b',a:'l',d:'r',' ':'a',ArrowUp:'f',ArrowDown:'b',ArrowLeft:'l',ArrowRight:'r'}[key];if(m){war.keys[m]=true;e.preventDefault();return}}
if(e.repeat&&!/^[+=-]$/.test(key))return;if(key==='+'||key==='='){zoomBy(.85);return}if(key==='-'){zoomBy(1.18);return}if(!war.started)return;
if(key==='v'||key===' '&&cmd){e.preventDefault();return camNext()}if(key==='p'){war.speed=war.speed===0?1:0;return warUI()}
if(!cmd){const l=['fireball','meteor',...chosen()],n='123456'.indexOf(key);if(n>=0&&l[n]){cast2(l[n]);return}const o={f:'follow',g:'advance',h:'hold'}[key];if(o)rtCommand(o,null,true);return}
if((e.ctrlKey||e.metaKey)&&key==='a'||key==='0'){e.preventDefault();return rtSelect(squads(),false)}if(e.ctrlKey||e.metaKey||e.altKey)return;
const n='123456789'.indexOf(key);if(n>=0){const k=squads()[n];if(k)rtPick(k);return}
if(key==='Escape'){if(war.pending||war.formOpen){war.pending=null;war.formOpen=false;warUI()}else rtNone();return}
if(key==='Tab'){e.preventDefault();const l=squads();if(l.length)rtSelect([l[(l.indexOf(war.sel)+1)%l.length]],false);return}
const c={i:'foot',b:'bows',k:'ride'}[key];if(c){const l=rtOf(c);if(l.length)rtSelect(l,false,e.shiftKey?'add':'');return}if(key==='u')return rtSelect([],true,e.shiftKey?'toggle':'');
if({m:1,t:1,c:1}[key]){if(war.sel==='none'&&!war.selHero)return say('Select a squad first.');war.pending={m:'move',t:'attack',c:'charge'}[key];return warUI()}
const o={h:'hold',r:'retreat',g:'advance',y:'follow'}[key];if(o)return rtCommand(o);if(key==='l')return volley2();if(key==='f'){war.formOpen=!war.formOpen;warUI()}});
globalThis.addEventListener?.('keyup',e=>{const key=e.key.length>1?e.key:e.key.toLowerCase();if(RTPAN[key])rtHeld[RTPAN[key]]=false;if(!f2On())return;const m={w:'f',s:'b',a:'l',d:'r',' ':'a',ArrowUp:'f',ArrowDown:'b',ArrowLeft:'l',ArrowRight:'r'}[key];if(m)war.keys[m]=false});
globalThis.addEventListener?.('blur',()=>{for(const k in rtHeld)rtHeld[k]=false;rtMouse=null;if(f2On()){war.keys={};war.held=null}rtClear()});
// keys and the edge of the screen move the field, every frame
let rtEdge=spGet('crabedge')!=='0',rtEdgeT=0;
function rtCamKeys(dt){if(war.over||war.started&&camView()!=='army')return;const v=Math.max(420,camS.d*14)*dt;let x=(rtHeld.l?1:0)-(rtHeld.r?1:0),y=(rtHeld.f?1:0)-(rtHeld.b?1:0);
if(!x&&!y&&rtEdge&&rtMouse&&!rtP.size&&war.started&&mouseUser()){const [W0,H0]=tagSz,m=9;x=rtMouse[0]<m?1:rtMouse[0]>W0-m?-1:0;y=rtMouse[1]<m?1:rtMouse[1]>H0-m?-1:0;if(x||y){if((rtEdgeT+=dt)<.18)x=y=0}else rtEdgeT=0}
if(x||y)camPan(x*v,y*v)}

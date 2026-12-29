
// ---- Upgrade list: filters, groups, and jumping to the building ----
let nxFilter='all',nxBack=false,nxTarget=null,nxMarkUntil=0,nxMarker=null;
function nxGlideTo(x,z){const x0=cx,z0=cz,z1=zoom,t0=performance.now(),step=()=>{const k=Math.min(1,(performance.now()-t0)/450),e=k*k*(3-2*k);cx=x0+(x-x0)*e;cz=z0+(z-z0)*e;zoom=z1+(30-z1)*e;look();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function goTo(h,fromList){closeWin();nxGlideTo(h.x,h.z+4);select(h.x,h.z);nxBack=!!fromList;nxTarget=h;nxMarkUntil=performance.now()+8000}
const MIL=['archery','smith','stable','armory','hospital'],GROUPS=[['Military',h=>MIL.includes(h.k)||h.k.endsWith('tower')],['Economy',h=>!(MIL.includes(h.k)||h.k.endsWith('tower'))]];
const nxCan=h=>!h.job&&!h.dmg&&(h.l||1)<(s.hl||0)+1&&can(upCost(h));
function nxCard(h){const top=(s.hl||0)+1,capped=h.l>=top,c=upCost(h),a=card(win,B[h.k].i||'🏠',B[h.k].n+' · level '+h.l+(capped?'':' → '+(h.l+1)),[h.job?()=>h.job?'In progress: '+dur(h.job.end-Date.now())+' left':'Done':h.dmg?'Damaged: repair it first':capped?'Upgrade the city hall first':info({...h,l:h.l+1}),!h.job&&!capped&&!h.dmg?price(c)+' · '+dur(upMs(h.l+1))+missing(c):''],h.job?'':capped||h.dmg?'locked':can(c)?'':'poor');
const eye=wbtn(a,'👁 Show',()=>goTo(h,true));if(eye)eye.className='eye';if(h.job)wbtn(a,'⏩ Speed up',()=>openWin('bag'));else if(!capped&&!h.dmg)wbtn(a,'Upgrade',()=>upgradeHut(h))}
DRAW.up=function(){winHead('⬆️ Upgrade · builders '+busy()+'/'+teams()+' busy');const row=we(win,'div',null,'chips');for(const [k,l] of [['all','All'],['can','Affordable'],['Military','Military'],['Economy','Economy']])wbtn(row,l,()=>{nxFilter=k;drawWin(true)},nxFilter===k?'on':'');
if(wnote)we(win,'div',wnote,'wnote');const hl=s.hl||0;
if(nxFilter==='all'||nxFilter==='can'){if(s.hallJob)card(win,'🏰','City hall',[()=>s.hallJob?'Upgrading: '+dur(s.hallJob.end-Date.now())+' left':'Done']);else if(hl<5){const up=HALL_UP(),need=hallNeed();if(nxFilter==='all'||(!need&&can(up))){const a=card(win,'🏰','City hall · level '+(hl+1)+' → '+(hl+2),[need||price(up)+' · '+dur(hallMs(hl))+missing(up)],need?'locked':(can(up)?'':'poor'));if(!need)wbtn(a,'Upgrade',()=>{const b=[...$('menu').children].find(e=>e.textContent.startsWith('🏰 Upgrade city hall'));if(b){b.onclick();wnote=$('msg').textContent;say('')}drawWin(true)})}}}
const list=s.huts.filter(h=>!h.build&&!isW(h)&&!isDeco(h)&&h.k!=='road'&&h.k!=='board'&&(h.l||1)<5&&(nxFilter!=='can'||nxCan(h)));let any=false;
for(const [name,is] of GROUPS){if((nxFilter==='Military'||nxFilter==='Economy')&&nxFilter!==name)continue;const part=list.filter(is).sort((a,b)=>a.k.localeCompare(b.k)||a.l-b.l);if(!part.length)continue;any=true;we(win,'h4',name);part.forEach(nxCard)}
if(!any)we(win,'p',nxFilter==='can'?'No building is affordable right now.':'Nothing to upgrade here yet.')};
const backBtn=document.createElement('button');backBtn.id='backbtn';backBtn.textContent='↩ Back to list';backBtn.style.display='none';$('frame').append(backBtn);backBtn.onclick=()=>{nxBack=false;closeWin();openWin('up')};
function jumpTick(){const show=nxBack&&!war&&wk==='sel';backBtn.style.display=show?'':'none';if(!wk)nxBack=false}
function markTick(){const on=nxTarget&&!war&&performance.now()<nxMarkUntil&&s.huts.includes(nxTarget);if(!nxMarker){nxMarker=new T.Group();sc.add(nxMarker);for(let i=0;i<18;i++){const a=i/18*6.283;add(nxMarker,'ball','#ffe23f',Math.cos(a)*3,.35,Math.sin(a)*3,.45,.3)}const ar=new T.Group();nxMarker.add(ar);add(ar,'cone','#ff5a1f',0,0,0,1.3,1.5).rotation.x=Math.PI;add(ar,'cyl','#ff5a1f',0,1.2,0,.45,1);nxMarker.userData.arrow=ar}
nxMarker.visible=!!on;if(on){nxMarker.position.set(nxTarget.x,H(nxTarget.x,nxTarget.z),nxTarget.z);nxMarker.userData.arrow.position.y=7+Math.sin(performance.now()/180)*.5}}
// the same jump from tasks and from the guide
const nxTasks=DRAW.tasks;DRAW.tasks=function(){nxTasks();const go={collect:()=>{const h=readyHuts()[0];h?goTo(h):closeWin()},train:()=>openWin('army'),work:()=>openWin('up'),battle:()=>openWin('scout'),joust:()=>{closeWin();joustOpen()}};
const cards=[...win.querySelectorAll('.card')];TASKS.forEach((t,i)=>{if(cards[i]&&!taskDone(t))wbtn(cards[i].children[1]||cards[i],'👁 Go',go[t[0]])});
if(!nxHasBoard())we(win,'small','Build a Mission board (Build → Economy) for extra missions and the wheel of fortune.')};
const STEP_GO=['build','wood','fish','build','ready','build','build','army','scout','scout'];
const nxHow=showHow;showHow=function(i){nxHow(i);const g=STEP_GO[i],hut=g==='ready'?readyHuts()[0]:s.huts.find(h=>h.k===g);wbtn(win,'👁 Show me',()=>{if(hut)goTo(hut);else openWin(g==='army'||g==='scout'?g:'build')},'go')};

// ---- Beta: daily tasks with three chests ----
const TASKS=[['collect','Collect from your buildings 5 times',5,20],['train','Train 5 soldiers',5,20],['work','Start a building or an upgrade',1,20],['battle','Win a battle or defend your city',1,25],['joust','Ride in the joust',1,15]];
const CHESTS=[[40,{boost:1},.125],[70,{boost:6},.25],[100,{boost:7,shards:1},.5]];
function tasks(){const day=today();if(s.tasks?.day!==day)s.tasks={day,p:{},got:[]};return s.tasks}
function bump(k,n=1){if(!s.hub)return;const t=tasks();t.p[k]=(t.p[k]||0)+n}
const taskDone=([k,,n])=>(tasks().p[k]||0)>=n,points=()=>TASKS.filter(taskDone).reduce((a,t)=>a+t[3],0),claimable=()=>CHESTS.filter(([at],i)=>points()>=at&&!tasks().got.includes(i)).length;
const tCollect=collect;collect=function(h){const r=resOf(h),b=s.res[r];tCollect(h);if(s.res[r]>b)bump('collect')};
const tRecruit=recruit;recruit=function(k){const n=(s.train||[]).length;tRecruit(k);if((s.train||[]).length>n)bump('train')};
const seenWork=new WeakSet();let primed=false,lastWin=null;
function watch(){if(!s.hub)return;for(const h of s.huts)for(const j of [h.job,h.build?h:null])if(j&&!seenWork.has(j)){seenWork.add(j);if(primed)bump('work')}
if(s.hallJob&&!seenWork.has(s.hallJob)){seenWork.add(s.hallJob);if(primed)bump('work')}
const w=(s.clevel||1)+(s.raids||0);if(lastWin!==null&&w>lastWin)bump('battle');lastWin=w;
if(s.joust?.day===today()&&!tasks().p.joust)bump('joust');primed=true}
function claimChests(){const t=tasks(),lines=[];let hours=0;const sum={};CHESTS.forEach(([at,w,h],i)=>{if(points()>=at&&!t.got.includes(i)){t.got.push(i);hours+=h;for(const k in w)sum[k]=(sum[k]||0)+w[k]}});if(!hours)return;
for(const k in sum)s[k]=(s[k]||0)+sum[k];lines.push(ecoLoot(hours));if(sum.boost)lines.push('⏩ '+sum.boost+' speed-up'+(sum.boost>1?'s':'')+' of 5 minutes');if(sum.boost1h)lines.push('⏩ '+sum.boost1h+' speed-up of 1 hour');if(sum.shards)lines.push('🧩 '+sum.shards+' hero shard'+(sum.shards>1?'s':''));save();celebrate('Task chest','All done for today. Go outside.',lines)}
DRAW.tasks=function(){const p=points(),t=tasks();winHead('📋 Today’s tasks · '+p+' of 100');const m=we(win,'div',null,'meter big');we(m,'i').style.width=p+'%';
const row=we(win,'div',null,'chests');CHESTS.forEach(([at],i)=>we(row,'span',(t.got.includes(i)?'✅':p>=at?'🎁':'🔒')+' '+at));
if(claimable())wbtn(win,'🎁 Claim all ('+claimable()+')',()=>{claimChests();drawWin(true)},'go');
for(const x of TASKS){const [k,n,need,pt]=x;card(win,taskDone(x)?'✅':'⬜',n,[Math.min(need,t.p[k]||0)+' of '+need+' · '+pt+' points'],taskDone(x)?'locked':'')}
we(win,'small','New tasks at midnight.')};
let watchAt=0;const tDress=dressUp;dressUp=function(){tDress();if(Date.now()-watchAt<700)return;watchAt=Date.now();watch()};


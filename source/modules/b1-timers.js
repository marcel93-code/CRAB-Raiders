// ---- Waiting times: seconds at first, up to about 8 hours (after Last War) ----
const HL=()=>Math.min(5,s.hl||0),SEC=1000,MN=6e4,HR=36e5;
function dur(ms){let n=Math.max(0,Math.ceil(ms/1000));if(n<60)return n+' sec';const h=n/3600|0,m=Math.round(n%3600/60);if(!h)return (n%60&&n<600)?(n/60|0)+' min '+n%60+' sec':Math.round(n/60)+' min';return h+' h'+(m?' '+m+' min':'')}
const buildMs=()=>[15*SEC,MN,5*MN,15*MN,30*MN,HR][HL()];
const upMs=to=>[0,0,5*MN,3*HR,12*HR,24*HR,24*HR][Math.min(6,to)];
const hallMs=hl=>[10*MN,2*HR,8*HR,16*HR,24*HR][Math.min(4,hl)];
const workerMs=()=>[30*SEC,MN,2*MN,5*MN,5*MN,5*MN][HL()];
const TRAIN_BASE={...CFG.train},TRAIN_F=[.1,.25,.5,1,1.5,2];
for(const k in TRAIN_BASE)Object.defineProperty(CFG.train,k,{enumerable:true,get:()=>TRAIN_BASE[k]*TRAIN_F[HL()]});
const RESEARCH_MS=[MN,15*MN,HR,6*HR,12*HR,24*HR];
// gathering: a building now holds hours of its own work instead of half a minute
const SLOW=.03,FILL=[8,8,9,10,11,12].map(h=>h*3600);
const fastRate=rate;rate=h=>fastRate(h)*SLOW;
const smallCap=hcap;hcap=h=>{if(!B[h.k].get)return smallCap(h);return Math.max(30*(h.l||1),Math.ceil(rate(h)*FILL[HL()]*(h.path==='b'?2:1)))};
// one building team; three joust wins earn a second one
const EARN_WINS=3;teams=()=>(s.jwins||0)>=EARN_WINS?2:1;
const busyMsg=()=>teams()>1?'Both building teams are busy. You could help. No? All right.':'Your builders are busy. Win '+(EARN_WINS-(s.jwins||0))+' more joust'+(EARN_WINS-(s.jwins||0)>1?'s':'')+' to earn a second team.';
// the road to the top: the hall only grows once enough buildings have reached its level
const HALL_NEED=[2,4,7,11,16];
function hallNeed(){const l=(s.hl||0)+1,n=HALL_NEED[l-1];if(!n)return'';const have=s.huts.filter(h=>!h.build&&!h.k.endsWith('wall')&&h.k!=='road'&&!isLook(h)&&(h.l||1)>=l).length;return have>=n?'':'Castle level '+(l+1)+' needs '+n+' buildings at level '+l+' (you have '+have+').'}
// the castle now takes time too, and keeps a building team busy
const hutsBusy=busy;busy=()=>hutsBusy()+(s.hallJob?1:0);
const hallDone=finishJobs;finishJobs=function(){hallDone();if(s.hallJob&&s.hallJob.end<=Date.now()){delete s.hallJob;s.hl=(s.hl||0)+1;say('Your castle grew. Room for 5 more people.');save();ui()}};
// storage grows with the hall so that long gathering has somewhere to go
const STORE_F=[2,4,6,6,6,5],smallStore=store;store=r=>smallStore(r)*STORE_F[HL()];

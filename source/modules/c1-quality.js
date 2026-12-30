// ---- Beta: collect all, "what am I missing", resource overview, scout report ----
const readyHuts=()=>s.huts.filter(h=>resOf(h)&&!h.build&&(h.stock||0)>=1);
const premium=()=>!!s.premium,PREMIUM_MSG='⭐ Collect all is a premium function. It can be bought once payments exist; until then, tap the bubbles.';
function collectAll(){if(!premium())return say(PREMIUM_MSG);const before={...s.res};for(const h of readyHuts())collect(h);const got=Object.keys(before).filter(r=>s.res[r]-before[r]>=1).map(r=>Math.floor(s.res[r]-before[r])+' '+r);say(got.length?'🧺 Collected '+got.join(', ')+'.':'Nothing to collect, or no place to put it.');save();ui()}
const perHour=r=>s.huts.reduce((a,h)=>a+(B[h.k].get===r?rate(h)*3600:0),0);
function missing(c){if(can(c))return'';let worst=0,never=false;const parts=[];for(const [r,v] of Object.entries(c)){const need=v-(s.res[r]||0);if(need<=0)continue;parts.push(Math.ceil(need)+' '+r);if(v>store(r))never=true;else{const p=perHour(r);worst=Math.max(worst,p?need/p*36e5:Infinity)}}
return '\nMissing '+parts.join(', ')+(never?' (storage too small)':worst===Infinity?' (win battles, or add gatherers)':' (about '+dur(worst)+' of gathering)')}
const RICON={wood:'🪵',food:'🐟',stone:'🪨',gold:'🪙',sand:'⏳'};
DRAW.eco=function(){winHead('📊 Resources');for(const r in RICON){const p=perHour(r),have=Math.floor(s.res[r]||0),max=store(r),a=card(win,RICON[r],r[0].toUpperCase()+r.slice(1)+' · '+have+' of '+max,[p?'+'+Math.round(p)+' an hour from your gatherers':'Nobody is gathering this',have>=max?'Storage full':p?'Storage full in about '+dur((max-have)/p*36e5):'']);const bar=we(a.parentNode.children[1],'div',null,'meter');we(bar,'i').style.width=Math.min(100,have/max*100)+'%'}
if(readyHuts().length)wbtn(win,premium()?'🧺 Collect all':'⭐ Collect all (premium)',()=>{collectAll();drawWin(true)})};
$('stats').addEventListener?.('click',()=>{if(!war&&s.hub)openWin('eco')});
// strength is a rough guide: health and attack of every soldier, with the side's training bonus
const worth=k=>Math.sqrt(F2.units[k].hp*F2.units[k].atk);
function scoutData(){const L=s.clevel||1,cfg=enemyArmy(L),foe={};for(const k of cfg.list)foe[k]=(foe[k]||0)+1;
const mine=Object.fromEntries(Object.entries(s.army||{}).filter(([k,n])=>n>0&&F2.units[k]));
const power2=(o,boost)=>Object.entries(o).reduce((a,[k,n])=>a+n*worth(k)*boost,0),them=power2(foe,cfg.boost),us=power2(mine,1),r=us/them;
return{L,foe,mine,them:Math.round(them),us:Math.round(us),r,verdict:!us?'You have no soldiers yet':r>=1.1?'Looks good':r>=.85?'This will be close':'Looks bad'}}
DRAW.scout=function(){campScout()};
$('camp').onclick=()=>{if(war||!s.hub){testing=false;return enter()}openWin('scout')};


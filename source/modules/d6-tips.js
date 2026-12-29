// ---- The old captain's advice ----
const tipsOn=()=>!s.noTips;
function counsel(){const d=scoutData(),out=[],avg=(worth('archery')+worth('smith'))/2,n=Math.max(0,Math.ceil((1.1*d.them-d.us)/avg)),f=d.foe,m=d.mine;
out.push(n?'Numbers: train about '+n+' more soldiers.':'Numbers: your army is large enough.');
if((f.stable||0)>=3&&(m.spear||0)<(f.stable||0))out.push('Mix: bring spearmen, they have '+f.stable+' riders.');else if((m.smith||0)+(m.spear||0)+(m.heavy||0)<(m.archery||0))out.push('Mix: more swordsmen in front of your archers.');else if((m.archery||0)<((m.smith||0))/2)out.push('Mix: add archers behind your swordsmen.');else out.push('Mix: your army is well balanced.');
out.push((f.archery||0)>=6?'Formation: a shield wall against their archers.':(f.stable||0)>=3?'Formation: a pike line against their charge.':'Formation: swordsmen in a line, archers behind.');return{d,n,out}}
function captain(box,lines){const c=we(box,'div',null,'captain');const face=we(c,'div',null,'face');face.innerHTML='<svg viewBox="0 0 40 40" width="54" height="54"><circle cx="20" cy="22" r="13" fill="#e8b98f"/><path d="M6 17Q8 3 20 3T34 17Z" fill="#8d939b"/><rect x="5" y="15" width="30" height="4" rx="2" fill="#6d737c"/><circle cx="15" cy="22" r="1.6" fill="#222"/><circle cx="25" cy="22" r="1.6" fill="#222"/><path d="M9 26Q20 44 31 26Q26 30 20 27Q14 30 9 26Z" fill="#f4f4f4"/></svg>';
const t=we(c,'div');we(t,'b','Old captain');for(const l of lines)we(t,'div','• '+l)}
const nxScoutTips=DRAW.scout;DRAW.scout=function(){nxScoutTips();if(!tipsOn())return;const q=counsel();if(q.d.r<.85&&q.d.us){const before=[...win.children].find(e=>e.tagName==='H4');const hold=document.createElement('div');captain(hold,q.out);win.insertBefore(hold,before||null)}};
function battleReport(won,box){if(war.test||!tipsOn())return;const q=counsel(),L=war.replay?war.L+1:(s.clevel||1),lost=Object.values(war.stats.lost||{}).reduce((a,n)=>a+n,0),total=lost+living(false).filter(u=>!u.god&&!u.magic).length;
if(!war.defend){if(won){s.lossRun=0;const f=total?lost/total:0,n=f<=.25?3:f<=.55?2:1;we(box,'div','★'.repeat(n)+'☆'.repeat(3-n),'stars');(s.stageStars=s.stageStars||{})[L-1]=Math.max(n,(s.stageStars||{})[L-1]||0)}else{s.lossStage===L?s.lossRun++:(s.lossStage=L,s.lossRun=1)}save()}
if(won)return;const k=war.killers||{},by=Object.entries(k).sort((a,b)=>b[1]-a[1]).map(([u,n])=>n+' to their '+plural(F2.units[u]?F2.units[u].one:'soldier'));
if(by.length)we(box,'p','Your losses: '+by.join(', ')+'.');captain(box,q.out);
const leave=then=>()=>{const b=[...box.querySelectorAll('button')].find(e=>e.textContent.includes('Back to my city'));if(b)b.onclick();then()};
wbtn(box,'🛡️ Train these soldiers',leave(()=>openWin('army')));
if(!war.defend&&s.lossRun>=3){we(box,'p','Three losses on this stage. Upgrade your barracks and archery, or try a practice battle without losing anyone.');wbtn(box,'⬆️ Upgrades',leave(()=>openWin('up')));wbtn(box,'🧪 Practice battle',leave(()=>{testing=true;enter()}))}}
const nxSettings=DRAW.ui;DRAW.ui=function(){nxSettings();const t=win.querySelector('.whead b');if(t)t.textContent='⚙️ Settings';const a=card(win,'👴','Captain’s advice',[tipsOn()?'On':'Off']);wbtn(a,tipsOn()?'Turn off':'Turn on',()=>{s.noTips=tipsOn();save();drawWin(true)})};
for(const [b,k] of btns)if(k==='look'){b.textContent='⚙️';const l=document.createElement('small');l.textContent='Settings';b.append(l)}
$('lookbtn')&&($('lookbtn').textContent='⚙️ Settings');
// ---- one place that keeps the new things up to date ----
const nxCss=document.createElement('style');nxCss.textContent=`#shipbtn,#backbtn{position:absolute;left:50%;transform:translateX(-50%);z-index:11;background:var(--hi);color:var(--on);min-height:44px;white-space:nowrap}#shipbtn{top:118px}#backbtn{top:168px}
body.field #shipbtn,body.field #backbtn,body.jousting #shipbtn,body.jousting #backbtn{display:none!important}
#win .chips,.nxhero .chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.chips button.on{background:var(--hi);color:var(--on)}.nxhero{margin-top:12px}
#wheel{position:fixed;inset:0;background:#000a;z-index:60;display:flex;align-items:center;justify-content:center}#wheel .box{background:var(--bg);border:3px solid var(--edge);border-radius:18px;padding:16px;text-align:center;width:min(320px,92vw)}#wheel .disc{width:250px;height:250px;border-radius:50%;margin:0 auto 10px;position:relative;border:5px solid #7a5a33;transition:transform 2.6s cubic-bezier(.15,.7,.1,1)}#wheel .disc span{position:absolute;left:50%;top:50%;width:90px;margin:-9px 0 0 -45px;font:800 12px Nunito,sans-serif;color:#2b2118}#wheel .pin{font-size:24px;line-height:1;margin-bottom:-6px;position:relative;z-index:2}
.captain{display:flex;gap:8px;text-align:left;background:#0001;border-radius:12px;padding:8px;margin:8px 0;font-size:13px}.stars{font-size:34px;color:#e8a800}`;document.head?.append(nxCss);
let nxSlow=0,nxWarAt=0;const nxDress=dressUp;dressUp=function(){nxDress();nxWalk();lvWorkers();lvGifts();markTick();shipSail();
if(Date.now()-nxSlow<700)return;nxSlow=Date.now();lvMarks();shipTick();jumpTick();nxGoldWatch();
if(!war&&s.hub){s.huts.forEach((h,i)=>{const m=meshes[i+1];if(!m)return;if(isW(h))wallColour(h,m);else if(m.userData.main){const g=spec0(m.userData.kk)*(1+.09*((h.l||1)-1));m.userData.main.scale.set(g,g,g)}});
for(const [b,k] of btns)if(k==='tasks'&&nxReady()&&!b.className.includes('dot'))b.className+=' dot'}};

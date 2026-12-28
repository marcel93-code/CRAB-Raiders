
// ---- Beta: three interfaces to compare. A = today's, B = mobile strategy, C = quiet ----
const uiCss=document.createElement('style');uiCss.textContent=`
#win .card small{white-space:pre-line}
.meter{height:7px;background:#0002;border-radius:4px;margin-top:4px;overflow:hidden}.meter i{display:block;height:100%;background:var(--hi)}.meter.big{height:14px;border-radius:7px;margin:4px 0}
#win .chests{display:flex;justify-content:space-between;font-weight:800;margin:4px 0}#win button.go{display:block;width:100%;background:var(--hi);color:var(--on);margin:6px 0}#win>button{display:block;width:100%;margin:6px 0}
#stats{pointer-events:auto;cursor:pointer}
#beta{position:absolute;right:8px;top:150px;z-index:6;background:#7a2d8f;color:#fff;font:800 11px Nunito,sans-serif;border-radius:8px;padding:2px 7px;pointer-events:none}
#rail{position:absolute;left:8px;top:34%;z-index:12;display:flex;flex-direction:column;gap:8px}#rail button,#fab{position:relative;width:58px;min-height:56px;padding:2px;font-size:22px;line-height:1.1}#rail small,#nav small,#fan small{display:block;font:800 11px Nunito,sans-serif}
#nav{position:absolute;left:0;right:0;bottom:0;z-index:13;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));background:var(--bg);border-top:3px solid var(--edge)}#nav button{min-height:58px;font-size:22px;padding:2px;position:relative}
#fab{position:absolute;right:10px;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:66px;height:66px;border-radius:50%;z-index:14;font-size:30px}
#fan{position:absolute;right:8px;bottom:92px;z-index:13;display:grid;grid-template-columns:repeat(3,78px);gap:8px}#fan button{min-height:64px;font-size:22px;position:relative}
.dot::after{content:'';position:absolute;top:-3px;right:-3px;width:13px;height:13px;border-radius:50%;background:#e0261b;border:2px solid #fff}
body.ui-a #nav,body.ui-a #fab,body.ui-a #fan,body.ui-b #fab,body.ui-b #fan,body.ui-c #nav,body.ui-c #rail{display:none}
body.ui-a #rail{top:auto;bottom:230px}body.ui-a #rail .x{display:none}
body.ui-b #dock{bottom:76px}body.ui-c #dock{padding-right:80px}
body.ui-b #build>button,body.ui-c #build>button{display:none}
body.ui-b #bar:not(.more),body.ui-c #bar:not(.more){display:none}
body.ui-c #bar.more{padding-right:80px}
body.ui-b #stats b:nth-of-type(n+8),body.ui-c #stats b:nth-of-type(n+6){display:none}body.ui-c #guide{font-size:12px}
body.field #nav,body.field #rail,body.field #fab,body.field #fan,body.jousting #nav,body.jousting #rail,body.jousting #fab,body.jousting #fan{display:none!important}`;document.head?.append(uiCss);
const host=$('frame'),mkEl=(id,tag='div')=>{const e=document.createElement(tag);e.id=id;host.append(e);return e};
const nav=mkEl('nav'),rail=mkEl('rail'),fab=mkEl('fab','button'),fan=mkEl('fan');fan.style.display='none';
const style=()=>s.ui||'c';
function setStyle(v){s.ui=v;save();for(const x of 'abc')document.body?.classList?.toggle('ui-'+x,x===v);fan.style.display='none';$('bar').classList?.remove('more')}
const winToggle=k=>()=>wk===k?closeWin():openWin(k);
const ACT={build:['🔨','Build',winToggle('build')],up:['⬆️','Upgrade',winToggle('up')],battle:['⚔️','Battle',winToggle('scout')],army:['🛡️','Army',winToggle('army')],
tasks:['📋','Tasks',winToggle('tasks')],collect:['🧺','Collect ⭐',()=>collectAll()],bag:['🎒','Bag',winToggle('bag')],joust:['🏇','Joust',()=>joustOpen()],
castle:['🏰','Castle',()=>openMenu('castle')],workers:['👥','Workers',()=>openMenu('workers')],look:['🎨','Looks',winToggle('ui')],more:['⋯','More',()=>$('bar').classList.toggle('more')]};
const hot={up:()=>upReady(),army:()=>armyReady(),tasks:()=>claimable()>0,joust:()=>s.joust?.day!==today()};
const btns=[];function mkb(parent,k,cls){const [i,t,fn]=ACT[k],b=document.createElement('button');b.id=parent.id+'-'+k;b.textContent=i;const l=document.createElement('small');l.textContent=t;b.append(l);if(cls)b.className=cls;b.onclick=()=>{fan.style.display='none';fn()};parent.append(b);btns.push([b,k,cls]);return b}
for(const k of ['build','up','battle','army','more'])mkb(nav,k);
for(const k of ['tasks','collect'])mkb(rail,k);for(const k of ['bag','joust','castle','look'])mkb(rail,k,'x');
for(const k of ['build','up','battle','army','tasks','collect','bag','joust','castle','workers','look'])mkb(fan,k);mkb(fan,'more');
fab.textContent='🏰';fab.onclick=()=>{if(wk)closeWin();fan.style.display=fan.style.display==='none'?'':'none'};
// in B the other menus sit behind "More"
const LOOKS=[['a','A · Classic','The old rows of buttons.'],['b','B · Mobile strategy','Five big buttons along the bottom, shortcuts down the left side.'],['c','C · Quiet','One castle button. The city gets the whole screen.']];
DRAW.ui=function(){winHead('🎨 Choose a look');for(const [v,n,d] of LOOKS){const a=card(win,style()===v?'✅':'🎨',n,[d]);if(style()!==v)wbtn(a,'Try it',()=>{setStyle(v);drawWin(true)})}};
{const b=document.createElement('button');b.id='lookbtn';b.textContent='🎨 Looks';b.onclick=()=>openWin('ui');$('bar').append(b)}
placeWin=function(){const shown=style()==='b'?nav:style()==='c'?fab:$('bar'),h=(shown?.offsetHeight||0)+20;win.style.bottom=h+'px';win.style.maxHeight=wk==='sel'?'56%':'calc(100% - '+(h+8)+'px)'};
let dressAt=0;const uDress=dressUp;dressUp=function(){uDress();if(Date.now()-dressAt<600)return;dressAt=Date.now();const on=!!s.hub&&!war;rail.style.display=on?'':'none';nav.style.display=on&&style()==='b'?'':'none';fab.style.display=on&&style()==='c'?'':'none';if(!on)fan.style.display='none';
const ready=readyHuts().length;for(const [b,k,cls] of btns){b.className=(cls||'')+(hot[k]?.()?' dot':'');if(k==='collect')b.style.display=ready?'':'none'}};
// open the look asked for in the address (?look=b), otherwise the one saved
{const q=globalThis.location?.search?.match(/look=([abc])/);setStyle(q?q[1]:style())}

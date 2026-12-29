// ---- Mission board: its own building, three missions twice a day, one golden mission, wheel of fortune ----
B.board={n:'Mission board',c:{wood:20,stone:10},i:'🗺️',info:()=>'New missions at midnight and at noon.'};ECO.splice(1,0,'board');WHY.board='Missions and the wheel of fortune';
const nxBuilding=building;building=function(k){if(k!=='board')return nxBuilding(k);const g=new T.Group();sc.add(g);add(g,'cyl','#b7a98c',0,.05,0,3.2,.1);for(const n of [-1,1])add(g,'cyl','#6b4222',n*1.1,1.2,0,.22,2.4);add(g,'box','#a9713c',0,1.5,0,2.3,1.4,.18);add(g,'box','#8a2f25',0,2.45,0,2.8,.2,.8);
for(const [x,y,c] of [[-.65,1.75,'#fff6df'],[.05,1.55,'#ffe27a'],[.7,1.8,'#fff6df'],[-.3,1.15,'#fff6df'],[.6,1.15,'#ffd0d0']])add(g,'box',c,x,y,.11,.5,.45,.04);return g};
const NXM={collect:['Collect from buildings 3 times',3],train:['Train 3 soldiers',3],work:['Start a building or an upgrade',1],battle:['Win a battle or defend your city',1],research:['Start a research',1],folk:['Train 2 villagers',2],joust:['Ride in the joust',1]};
const nxHasBoard=()=>s.huts.some(h=>h.k==='board'&&!h.build);
function missions(){const d=new Date(),key=today()+'-'+(d.getHours()<12?0:1),m=s.mis&&s.mis.day?s.mis:(s.mis={key:'',day:'',list:[],gold:null});
if(m.key!==key){m.key=key;const keys=Object.keys(NXM),a=Math.floor(Math.random()*keys.length);m.list=[0,2,4].map(i=>({k:keys[(a+i)%keys.length],p:0,done:false,got:false}))}
if(m.day!==today()||!m.gold){m.day=today();m.gold={p:0,need:2,done:false,got:false}}return m}
function nxProgress(k,n){if(!s.hub||!nxHasBoard())return;for(const x of missions().list)if(x.k===k&&!x.done){x.p+=n;if(x.p>=NXM[k][1]){x.done=true;say('🗺️ Mission done: spin the wheel at the mission board.')}}}
const nxBump=bump;bump=function(k,n=1){nxBump(k,n);nxProgress(k,n)};
const nxRes=startResearch;startResearch=function(k){const n=Object.keys(s.study||{}).length,r=nxRes(k);if(Object.keys(s.study||{}).length>n)nxProgress('research',1);return r};
const nxFolk=trainWorker;trainWorker=function(){const n=wq().length;nxFolk();if(wq().length>n)nxProgress('folk',1)};
let nxCamp=null;function nxGoldWatch(){if(!s.hub||!nxHasBoard())return;const L=s.clevel||1,g=missions().gold;if(nxCamp!==null&&L>nxCamp&&!g.done){g.p+=L-nxCamp;if(g.p>=g.need){g.done=true;say('🌟 Golden mission done: spin the golden wheel.')}}nxCamp=L}
const nxReady=()=>{if(!nxHasBoard())return 0;const m=missions();return m.list.filter(x=>x.done&&!x.got).length+(m.gold.done&&!m.gold.got?1:0)};
// [label, weight, boosts, big speed-ups, shards, hours of gathering]
const WHEEL=[['5 min',30,1,0,0,0],['Resources',28,0,0,0,.1],['2 × 5 min',14,2,0,0,0],['More resources',14,0,0,0,.25],['Hero shard',10,0,0,1,0],['1 hour',4,0,1,0,0]];
const GOLDWHEEL=[['1 hour',35,0,1,0,0],['3 shards',30,0,0,3,0],['Big resources',35,0,0,0,1]];
let nxSpin=null;
function wheelSpin(x,gold){if(nxSpin||!x.done||x.got)return;x.got=true;const list=gold?GOLDWHEEL:WHEEL;let r=Math.random()*list.reduce((a,w)=>a+w[1],0),i=0;while(r>list[i][1]){r-=list[i][1];i++}const [name,,b,b1,sh,hours]=list[i],lines=[];
if(b){s.boost=(s.boost||0)+b;lines.push('⏩ '+b+' speed-up'+(b>1?'s':'')+' of 5 minutes')}if(b1){s.boost1h=(s.boost1h||0)+b1;lines.push('⏩ 1 speed-up of 1 hour')}if(sh){s.shards=(s.shards||0)+sh;lines.push('🧩 '+sh+' hero shard'+(sh>1?'s':''))}if(hours)lines.push(ecoLoot(hours));save();
const host=document.createElement('div');host.id='wheel';nxSpin=host;const box=we(host,'div',null,'box');we(box,'h3',gold?'🌟 Golden wheel':'🎡 Wheel of fortune');we(box,'div','▼','pin');const w=we(box,'div',null,'disc'),n=list.length,C=['#f2c14a','#4fb3c9','#e8734a','#8fc75a','#b07fd6','#f08fb0'];
w.style.background='conic-gradient('+list.map((_,j)=>C[j%6]+' '+j*360/n+'deg '+(j+1)*360/n+'deg').join(',')+')';list.forEach((q,j)=>{const t=we(w,'span',q[0]);t.style.transform='rotate('+(j+.5)*360/n+'deg) translateY(-92px)'});
document.body.append(host);setTimeout(()=>{w.style.transform='rotate('+(1800-(i+.5)*360/n)+'deg)';try{jAudio();for(let k=0;k<14;k++)jTone(900,.04,'square',.08,null,k*k*.012)}catch(e){}},60);
setTimeout(()=>{we(box,'b','You won: '+name);for(const l of lines)we(box,'p',l);wbtn(box,'Continue',()=>{host.remove();nxSpin=null;if(wk)drawWin(true)})},2900)}
DRAW.missions=function(){const m=missions(),left=12-new Date().getHours()%12;winHead('🗺️ Mission board · new in '+left+' h');
const g=m.gold,a=card(win,'🌟','Golden mission: win '+g.need+' campaign battles today',[Math.min(g.need,g.p)+' of '+g.need+' · golden wheel'],g.got?'locked':'');if(g.done&&!g.got)wbtn(a,'Spin',()=>wheelSpin(g,true),'on');
for(const x of m.list){const [n,need]=NXM[x.k],c=card(win,x.got?'✅':'🗺️',n,[Math.min(need,x.p)+' of '+need+' · one spin of the wheel'],x.got?'locked':'');if(x.done&&!x.got)wbtn(c,'Spin',()=>wheelSpin(x,false),'on')}
wbtn(win,'✥ Move or remove the board',()=>{const h=s.huts.find(h=>h.k==='board');closeWin();nxPlain=true;select(h.x,h.z);nxPlain=false})};
let nxPlain=false;const nxSel=select;select=function(x,z){nxSel(x,z);if(!nxPlain&&!silent&&sel&&sel.k==='board'&&!sel.build&&!moving){sel=null;say('');openWin('missions')}};


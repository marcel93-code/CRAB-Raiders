// ---- Merchant ship: once a day for two hours, three offers ----
const NX_STAY=72e5,harbour=()=>s.huts.find(h=>h.k==='harbour'&&!h.build&&!h.dmg);
function shipPlan(){const day=today();if(s.ship?.day!==day){const d=new Date();d.setHours(8,0,0,0);s.ship={day,at:Math.round(+d+Math.random()*12*36e5),offers:null,seen:false,bell:false}}return s.ship}
shipHere=()=>{const p=shipPlan(),n=Date.now();return n>=p.at&&n<p.at+NX_STAY};
function shipOffers(h){const p=shipPlan();if(p.offers)return p.offers;const l=h.l||1,get=Math.min(28,13+3*l+3*lvl('routes')),pairs=[['wood','stone'],['stone','wood'],['food','stone'],['stone','food'],['wood','food'],['food','wood']].sort(()=>Math.random()-.5);
const list=pairs.slice(0,2).map(([a,b])=>({pay:{[a]:30},res:b,n:get}));const rare=Math.random()<.35+.1*(l-1),deco=Object.keys(DECO)[Math.floor(Math.random()*Object.keys(DECO).length)];
list.push(!rare?{pay:{gold:20},res:['wood','food','stone'][Math.floor(Math.random()*3)],n:2*get}:Math.random()<.75?{pay:{gold:250},shard:1}:{pay:{gold:600,stone:300},deco});p.offers=list;save();return list}
const left=ms=>{const m=Math.ceil(ms/6e4);return m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min'},offerText=o=>o.shard?'1 hero shard':o.deco?DECO[o.deco].n:o.n+' '+RN[o.res];
function takeOffer(o){if(o.sold)return;if(o.res&&s.res[o.res]>=store(o.res))return say('Storage for '+o.res+' is full.');if(!can(o.pay))return say('You need '+price(o.pay)+'.');for(const r in o.pay)s.res[r]-=o.pay[r];o.sold=true;
if(o.shard)s.shards=(s.shards||0)+1;else if(o.deco)(s.deco=s.deco||{})[o.deco]=decoHave(o.deco)+1;else gain(o.res,o.n);say('Traded for '+offerText(o)+'.');save();ui();if(wk==='ship')drawWin(true)}
DRAW.ship=function(){const h=harbour();if(!h||!shipHere()){winHead('⛵ Merchant ship');we(win,'p','The ship has sailed. It comes once a day.');return}const p=shipPlan();winHead('⛵ Merchant ship');we(win,'div',null,'wnote').textContent='Sails in '+left(p.at+NX_STAY-Date.now());
for(const o of shipOffers(h)){const a=card(win,o.shard?'🧩':o.deco?DECO[o.deco].i:'📦',offerText(o),['Pay '+price(o.pay)],o.sold?'locked':can(o.pay)?'':'poor');if(!o.sold)wbtn(a,'Trade',()=>takeOffer(o));else we(a,'small','Sold')}
we(win,'small','A bigger harbour brings better prices and rarer goods.')};
tradeButtons=function(h){const p=shipPlan();if(shipHere()){const b=document.createElement('button');b.textContent='⛵ See the merchant’s 3 offers';b.onclick=()=>openWin('ship');$('msg').append(' A merchant ship is in port. ',b)}else $('msg').append(Date.now()<p.at?' A merchant ship comes later today.':' The merchant ship has been. The next one comes tomorrow.')};
const shipBtn=document.createElement('button');shipBtn.id='shipbtn';shipBtn.textContent='⛵ Merchant in port';shipBtn.style.display='none';$('frame').append(shipBtn);
shipBtn.onclick=()=>{const h=harbour();if(!h)return;shipPlan().seen=true;save();nxGlideTo(h.x,h.z+4);openWin('ship')};
function bell(){try{jAudio();for(let i=0;i<3;i++){jTone(830,1.1,'sine',.25,null,i*.55);jTone(2075,.7,'sine',.07,null,i*.55)}}catch(e){}}
let nxShipFrom=0;function shipTick(){const h=harbour(),here=!war&&!!h&&shipHere(),p=shipPlan();if(here&&!p.bell){p.bell=true;nxShipFrom=performance.now();bell();say('🔔 A merchant ship has arrived. It stays for two hours.');save()}
shipBtn.style.display=here&&!wk&&!p.seen?'':'none'}
// the ship sails in from the sea, and grows with the harbour
function shipSail(){const h=harbour();if(!h||!ship.visible)return;const k=Math.max(0,1-(performance.now()-nxShipFrom)/9000);ship.position.z+=k*k*26;ship.position.x+=k*k*8;ship.scale.setScalar(1+.18*((h.l||1)-1))}


// ---- Economy: every soldier costs gold, wood and food; stone and sand get real uses ----
Object.assign(COST,{archery:{gold:10,wood:20,food:10},smith:{gold:25,wood:10,food:20},spear:{gold:20,wood:20,food:15},stable:{gold:40,wood:25,food:45},heavy:{gold:60,wood:20,food:30,stone:40}});
recruit=recruitBase;smax=smaxBase;
Object.assign(B,{road:{n:'Paved road',c:{stone:2},i:'🛣️',info:()=>'people walk faster on it'},
well:{n:'Well',c:{stone:25,sand:10},i:'⛲',info:l=>'+'+8*l+'% fish from your Fishing Huts (all wells together up to +40%)'},
glass:{n:'Glassworks',c:{stone:40,wood:30},i:'🔮',get:'gold'},
fountain:{n:'Fountain square',c:{stone:30,sand:15},i:'⛲',info:l=>'room for '+4*l+' more people'},
statue:{n:'Hero statue',c:{stone:80,sand:25,gold:40},i:'🗿',info:l=>'+'+4*l+'% soldier health and damage (all statues together up to +20%)'}});
Object.assign(UNLOCK,{glass:2,fountain:2,statue:3});
// old cities: breeders are no longer needed, so they are taken down and paid back in full
{let gone=0;for(let i=s.huts.length-1;i>=0;i--)if(s.huts[i].k==='breeder'){s.huts.splice(i,1);gone++;for(const [r,v] of Object.entries(CFG.breeder.cost))s.res[r]=(s.res[r]||0)+v}
if((s.r||{}).breeding){s.res.gold+=CFG.breeder.research.gold;delete s.r.breeding;gone++}
if((s.study||{}).breeding){s.res.gold+=CFG.breeder.research.gold;delete s.study.breeding;gone++}
for(const q of s.train||[])if(q.ready!==undefined){q.end=Math.min(q.end,Date.now()+CFG.train.stable*6e4);delete q.ready;delete q.pen;gone++}
if(gone){save();setTimeout(()=>say('Crab Riders no longer need a bred crab. Anything you spent on breeding has been paid back.'),600)}}
delete RES.breeding;delete UNLOCKS.breeding;
// Glassworks: workers turn sand (2) into gold (1); without sand they stand idle
const econProduce=produce;produce=function(now){const gl=s.huts.filter(h=>h.k==='glass'),before=gl.map(h=>h.stock||0);econProduce(now);gl.forEach((h,i)=>{const made=(h.stock||0)-before[i];if(made<=0)return;const ok=Math.min(made,(s.res.sand||0)/2);h.stock=before[i]+ok;s.res.sand=Math.max(0,s.res.sand-ok*2)})};
const econSpot=spot;spot=function(h){return h.k==='glass'?[h.x+(Math.random()-.5),h.z+1.8]:econSpot(h)};
const econUnit=f2Unit;f2Unit=function(k,foe,x,z,boost){const u=econUnit(k,foe,x,z,boost);if(!foe){const m=1+Math.min(.2,.04*s.huts.filter(h=>h.k==='statue'&&!h.build&&!h.dmg).reduce((a,h)=>a+(h.l||1),0));if(m>1){u.hp*=m;u.max*=m;u.d*=m}}return u};

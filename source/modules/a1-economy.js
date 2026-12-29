// ---- Economy: every soldier costs gold, wood and food; stone and sand get real uses ----
Object.assign(COST,{archery:{gold:10,wood:20,food:10},smith:{gold:25,wood:10,food:20},spear:{gold:20,wood:20,food:15},stable:{gold:40,wood:25,food:45},heavy:{gold:60,wood:20,food:30,stone:40}});
recruit=recruitBase;smax=smaxBase;
Object.assign(B,{road:{n:'Paved road',c:{stone:2},i:'🛣️',info:()=>'people walk faster on it'},
well:{n:'Well',c:{stone:25,sand:10},i:'⛲',info:l=>'+'+8*l+'% fish from your Fishing Huts (all wells together up to +40%)'},
glass:{n:'Glassworks',c:{stone:40,wood:30},i:'🔮',get:'gold'},
fountain:{n:'Fountain square',c:{stone:30,sand:15},i:'⛲',info:l=>'room for '+4*l+' more people'},
statue:{n:'Hero statue',c:{stone:80,sand:25,gold:40},i:'🗿',info:()=>'only for looks'}});
Object.assign(UNLOCK,{statue:3});
// the Glassworks and the Fountain square are gone: old cities get everything back that was spent on them
{const old={glass:{stone:40,wood:30},fountain:{stone:30,sand:15}},gone=s.huts.filter(h=>old[h.k]);if(gone.length){try{localStorage.setItem('crabcity_before_cleanup',JSON.stringify(s))}catch(e){}const back={};
for(const h of gone){const c=old[h.k],top=(h.l||1)+(h.job&&!h.job.path?1:0);for(let j=0;j<top;j++){for(const r in c)back[r]=(back[r]||0)+c[r]*2**j;if(j)back.food=(back.food||0)+10*2**(j-1)}if(h.k==='glass'&&h.stock>=1)back.gold=(back.gold||0)+Math.floor(h.stock)}
s.huts=s.huts.filter(h=>!old[h.k]);for(const r in back)s.res[r]=(s.res[r]||0)+back[r];save();setTimeout(()=>celebrate('Your city was tidied up','The Glassworks and the Fountain square are no longer in the game. You got back what you spent on them, and their workers are free again.',Object.entries(back).map(([r,n])=>'+'+n+' '+r)),600)}}
// old cities: breeders are no longer needed, so they are taken down and paid back in full
{let gone=0;for(let i=s.huts.length-1;i>=0;i--)if(s.huts[i].k==='breeder'){s.huts.splice(i,1);gone++;for(const [r,v] of Object.entries(CFG.breeder.cost))s.res[r]=(s.res[r]||0)+v}
if((s.r||{}).breeding){s.res.gold+=CFG.breeder.research.gold;delete s.r.breeding;gone++}
if((s.study||{}).breeding){s.res.gold+=CFG.breeder.research.gold;delete s.study.breeding;gone++}
for(const q of s.train||[])if(q.ready!==undefined){q.end=Math.min(q.end,Date.now()+CFG.train.stable*6e4);delete q.ready;delete q.pen;gone++}
if(gone){save();setTimeout(()=>say('Crab Riders no longer need a bred crab. Anything you spent on breeding has been paid back.'),600)}}
delete RES.breeding;delete UNLOCKS.breeding;

// ===== FOUR RESOURCES INSTEAD OF FIVE, AND EVERY MINE ON ITS ROCK: old cities are changed over once and paid back =====
if(s.eco!==2){const N={pits:0,extra:0,moved:0},back={},pay=c=>{for(const r in c)back[r]=(back[r]||0)+c[r]},full=h=>{pay(B[h.k].c);const top=(h.l||1)+(h.job&&!h.job.path?1:0);for(let l=1;l<top;l++)try{pay(paceUp({...h,l}))}catch(e){}if(h.stock>=1){const r=B[h.k].get;back[r==='sand'?'stone':r]=(back[r==='sand'?'stone':r]||0)+Math.floor(h.stock)}};
if(s.hub){try{localStorage.setItem('crabcity_before_mines',JSON.stringify(s))}catch(e){}
for(const h of s.huts)if(h.k==='sand'){N.pits++;full(h)}s.huts=s.huts.filter(h=>h.k!=='sand');
for(const k of ['stone','gold']){const L=s.huts.filter(h=>h.k===k).sort((a,b)=>(b.l||1)-(a.l||1)||(b.n||0)-(a.n||0)),free=mineSites(k).slice(),kept=[];let hands=0;
for(const h of L){if(!free.length){N.extra++;full(h);hands+=h.n||0;s.huts.splice(s.huts.indexOf(h),1);continue}free.sort((p,q)=>Math.hypot(p[0]-h.x,p[1]-h.z)-Math.hypot(q[0]-h.x,q[1]-h.z));const t=free.shift();h.x=t[0];h.z=t[1];delete h.a;delete h.r;kept.push(h);N.moved++}
// nobody loses his job: the workers of the extra mines go to the ones that stay
for(const h of kept)while(hands>0&&h.n+(h.sp||0)<slotsOf(h)){h.n++;hands--}}
if(s.res.sand)pay({stone:Math.floor(s.res.sand)});if(s.spec&&s.spec.sand){s.spec.stone=(s.spec.stone||0)+s.spec.sand;delete s.spec.sand}
if(s.ship&&s.ship.offers&&/sand/.test(JSON.stringify(s.ship.offers)))s.ship.offers=null;delete back.sand;for(const r in back)s.res[r]=(s.res[r]||0)+back[r];
if(N.pits||N.moved||N.extra||back.stone)setTimeout(()=>celebrate('New mines!',(N.moved?'Your quarries and gold mines now stand right in the rock. Each has room for twice as many people. ':'')+(N.extra?'There is one mine for each rock, so you got the price of the others back. ':'')+'Nobody needs sand any more: your sand is now stone.',Object.entries(back).map(([r,n])=>'+'+n+' '+r)),700)}
delete s.res.sand;s.eco=2;if(s.hub)save();padKey='-';refreshTerrain();navMap();roadKey='';paveRoads()}
delete s.res.sand;delete B.sand;

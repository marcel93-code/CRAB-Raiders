# the whole game, played through its real functions and buttons in a real browser
from lib import *
PAGE=sys.argv[1] if len(sys.argv)>1 else '/home/claude/crab-raiders/index.html'
EX="window.fdKeep=1;const __D=Date.now;Date.now=()=>__D()+Number(sessionStorage.shift||0);"
ok=[];bad=[]
def T_(n,c,info=''):
    (ok if c else bad).append(n); print(('PASS ' if c else 'FAIL ')+n,info,flush=True)
def shift(g,ms): g.js(f"sessionStorage.shift=Number(sessionStorage.shift||0)+{ms}"); g.step(45,render=False)
def errs(g): return [x for x in g.err if 'GPU' not in x and 'AudioContext' not in x and 'ERR_FAILED' not in x and 'Mipmap' not in x]
def wrapR(g): g.js("const rr=R.render.bind(R);if(!R.__w){R.__w=1;R.render=(a,b)=>{if(!window.__norender||jo)rr(a,b)}}")
BTN="const B_=(t,root)=>[...(root||document).querySelectorAll('button')].filter(b=>b.offsetParent!==null).find(b=>b.textContent.includes(t));"
def closeP(g):
    for _ in range(8):
        if not g.js(BTN+"const b=B_('Continue')||B_('Collect my');if(b&&!war){b.click();return true}return false"): break
        g.step(25,render=False); g.p.wait_for_timeout(40)
g=Game(PAGE,extra=EX,w=1100,h=720); wrapR(g); g.step(10,render=False)
# 1 new game
T_('new game starts empty',g.js("return !s.hub&&s.huts.length===0&&s.crabs===1"))
for _ in range(25):
    if not g.js(BTN+"const b=B_('Skip')||B_('Next')||B_('Continue')||B_('Begin');if(b){b.click();return true}return false"): break
    g.step(20,render=False)
g.js("tap(2,-4)"); g.step(250,render=False); T_('walk on the sand',g.js("return Math.hypot(s.pos[0]-2,s.pos[1]+4)<1"),g.js("return s.pos"))
r=g.js("const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Settle here'));if(b)b.click();return !!s.hub"); g.step(30,render=False); T_('settle the city hall',r)
# 2 building: the placing bar with its real button
def build(k):
    g.js(f"for(const r in s.res)s.res[r]=Math.max(s.res[r],800);tool='{k}';ui()"); g.step(3,render=False)
    r=g.js("const b=[...placeBar.querySelectorAll('button')].find(b=>b.textContent.includes('Build here'));const n=s.huts.length,why=placeBar.querySelector('span')?.textContent;if(b&&!b.disabled)b.click();const o=s.huts.length>n;if(!o&&bpv)spotCancel();return [o,why]")
    shift(g,36e5*30); closeP(g); return r
res={k:build(k) for k in ('wood','house','fish','stone')}; T_('build wood, house, seaweed farm, quarry',all(v[0] for v in res.values()),res if not all(v[0] for v in res.values()) else '')
T_('buildings get finished by time',g.js("return s.huts.every(h=>!h.build)"))
T_('not possible on water',g.js("tool='wood';const n=s.huts.length;tap(0,40);tool=null;return s.huts.length===n"))
# 3 people and work
g.js("s.res.food=500;trainWorkers()"); shift(g,36e5); n=g.js("collectWorkers();return s.crabs"); T_('train and collect villagers',n>1,n)
for q in range(2): g.js("for(const h of s.huts.slice())select(h.x,h.z);closeWin()"); g.step(20,render=False); closeP(g)
T_('gift boxes of finished buildings open',g.js("return s.huts.every(h=>!h.gift)"))
g.js("const h=s.huts.find(h=>h.k==='wood');select(h.x,h.z)"); g.step(3,render=False)
r=g.js("const h=s.huts.find(h=>h.k==='wood');const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^\\+/.test(b.textContent));if(b)b.click();return [h.n,!!b]"); T_('assign a villager with the button',r[0]==1,r)
g.js("for(const h of s.huts)if(B[h.k].get&&!h.n&&idle()>0)h.n=1;save()")
g.js("for(const h of s.huts)h.stock=0"); shift(g,18e5); T_('workers produce',g.js("return s.huts.filter(h=>h.n).every(h=>h.stock>0)"),g.js("return s.huts.map(h=>[h.k,h.n,+(h.stock||0).toFixed(1)])"))
r=g.js("const h=s.huts.find(h=>h.k==='wood');h.stock=20;const a=s.res.wood;s.res.wood=10;collect(h);return s.res.wood"); T_('collect resources',r>=30,r)
g.step(300,render=False); T_('villagers walk and work',g.js("return crew.length>=2&&crew.every(c=>Number.isFinite(c.m.position.x))&&crew.some(c=>c.act||c.hold||c.spd>.3)"))
# upgrade
g.js("s.hl=4;for(const r in s.res)s.res[r]=5000;save()")
g.js("closeWin();const h=s.huts.find(h=>h.k==='house');select(h.x,h.z)"); g.step(3,render=False)
r=g.js("const h=s.huts.find(h=>h.k==='house');const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/pgrade/.test(b.textContent)&&!/city hall/i.test(b.textContent));const l=h.l;if(b)b.click();return [l,!!b,JSON.stringify(h)]"); shift(g,36e5*60); closeP(g); T_('upgrade a building',g.js("return s.huts.find(h=>h.k==='house').l")>r[0],r)
# 4 army
res={k:build(k) for k in ('smith','archery','stable','school','hospital','board','altar','armory','store')}; T_('build the war buildings',all(v[0] for v in res.values()),{k:v for k,v in res.items() if not v[0]})
g.js("s.crabs=40;for(const h of s.huts)if(h.k==='house')h.l=8;for(const r in s.res)s.res[r]=5000;recruit('spear');recruitMax('smith');recruit('archery');")
q=g.js("return s.train.length"); shift(g,36e5*4); closeP(g); T_('recruit and finish training',q>=3 and g.js("return (s.army.smith||0)>=1&&s.army.archery>=1&&s.army.spear>=1"),g.js("return s.army"))
# 5 research
r=g.js("const k=Object.keys(RES)[0];const t=startResearch(k);return [k,t,!!s.study[k]]"); shift(g,36e5*200); closeP(g); T_('research starts and finishes',r[2] and g.js(f"return lvl('{r[0]}')")>=1,r)
# 6 hero
r=g.js("const a=heroLevel();s.heroXp=heroXp()+400;s.shards=60;buyStar('eel');return [a,heroLevel(),nxStars(),champ(),s.shards]"); closeP(g); T_('hero level and second hero',r[1]>r[0] and r[2]==1 and r[3]=='eel',r); g.js("s.champ='sea'")
# 7 every window opens
r=g.js("const bad=[];for(const k in DRAW){if(k==='raid')s.inv.plan=raidPlan();try{openWin(k);if(!win.textContent.trim())bad.push(k+' empty')}catch(e){bad.push(k+' '+e.message)}try{closeWin()}catch(e){}}s.inv.plan=null;return [Object.keys(DRAW).length,bad]"); g.step(5); T_('every window opens',not r[1],r)
# 8 campaign: fight to the end
def camp(level,army,label):
    g.js(f"s.army={army};s.crabs=80;s.clevel={level};s.wounded={{}};s.heard=s.heard||{{}};defending=testing=false;save();enter()"); g.step(3,render=False)
    a=g.js("if(war.cineStop)war.cineStop();const n=[war.camp,war.mine.length,war.foes.length];startBattle();war.sel='all';command('advance');return n")
    b=g.js("return [s.clevel,JSON.stringify(s.army),s.shards||0,s.heroXp]")
    for i in range(60):
        g.step(150,render=False)
        if i%6==5: g.js("if(war&&!war.over){war.sel='all';command('advance')}")
        if g.js("return !war||war.over"): break
    o=g.js("return [war&&war.over,war&&war.won,s.clevel,JSON.stringify(s.army),s.shards||0,s.heroXp,JSON.stringify(s.wounded||{}),result.style.display,result.textContent.slice(0,230)]")
    g.step(10,render=False); g.js("const b=[...result.querySelectorAll('button')].find(b=>b.textContent.includes('Back to my city'));if(b)b.click()"); g.step(30,render=False); closeP(g); return a,b,o
a,b,o=camp(1,'{smith:20,spear:10,archery:12,stable:6}','win'); T_('campaign battle won: next level, shard, experience',o[0] and o[1] and o[2]==b[0]+1 and o[4]>b[2] and o[5]>b[3],(a,b[:3],o[2:]))
T_('back in the city after a battle',g.js("return war===null&&crew.length>0&&result.style.display==='none'"))
a,b,o=camp(12,'{smith:4,archery:2}','loss'); T_('campaign battle lost: soldiers wounded, no reward',o[0] and not o[1] and o[2]==12 and o[4]==b[2],(a,o[2:]))
w=g.js("return JSON.stringify(s.wounded||{})"); T_('hospital takes the wounded',w!='{}',w)
r=g.js("const n=sumOf(s.wounded),a=sumOf(s.army);s.res.food=3000;startHeal();return [n,a,!!s.healing]"); shift(g,36e5*20); closeP(g); T_('healing brings them back',r[2] and g.js("return sumOf(s.army)")==r[0]+r[1],(r,g.js("return s.army")))
# 9 skirmish sizes and formations
for n in (10,25,40,50):
    x=battle(g,n,1); g.js("war.sel='all';command('advance')"); g.step(60,render=False); T_(f'practice {n} against {n}',x==[n,n] or x[0]>=n,x); g.js("result.style.display='none';leave()")
x=battle(g,25,1,start=False); r=g.js("const o=[];for(const f of Object.keys(F2.forms)){try{command('form',f);o.push(f)}catch(e){o.push(f+' ERR '+e.message)}}return o"); T_('formations before the battle',not any('ERR' in y for y in r),r); g.js("leave()")
T_('practice changes nothing in the city',g.js("return s.clevel===12"))
# 10 city defence
r=g.js("s.army={smith:14,spear:6,archery:10,stable:3};s.crabs=60;save();if(!s.inv)s.inv={n:0,at:0,posts:{}};return 1"); g.step(200,render=False)
r=g.js("party=null;parties.length=0;invPrep();const p=s.inv.plan;raidGo();return p&&war&&war.raid?[p.list.length,war.foes.length]:null"); T_('invasion arrives',bool(r) and not isinstance(r,dict),r)
g.step(60,render=False); g.shot('r_inv.jpg'); g.js("startBattle()"); n0=g.js("return s.inv.n")
for i in range(80):
    g.step(100,render=False)
    if g.js("return !war||war.over"): break
g.p.wait_for_timeout(1200); g.step(40,render=False); g.p.wait_for_timeout(300); g.js('leave()'); T_('invasion ends and is counted',g.js("return !war&&s.inv.n")==n0+1,g.js("return [s.inv,s.boost1h,parties.length]")); g.step(40,render=False); closeP(g)
# 11 a duel in the Turnier with its buttons
g.js("s.tlearn={ride:1,aim:1,block:1};closeWin();joustOpen()"); r=g.js("return !!jo")
def jb(t): return g.js(f"const b=[...joBox.querySelectorAll('button')].find(b=>b.textContent.includes('{t}'));if(b)b.click();return !!b")
jb('Ride')
for i in range(3500):
    g.js("if(jo.state==='ride'){const i=Math.round((jo.t-TN.lead)/TN.gap);if(i>=0&&i<TN.beats&&!jo.hits.has(i)&&jo.t>=tnBeat(i))joTap()}else if(jo.state==='aim'){const P=tnPoint();tnMove((-P[0])*.2,(jo.foe.y[1]-P[1])*.2)}else if(jo.state==='block'&&jo.t>.4)tnGuard(jo.atk)"); g.step(1,render=i%60==0)
    if g.js("return jo.state")=='result': break
T_('a duel from start to result',g.js("return jo.state==='result'&&!!s.joust.day&&s.turnier.stage+s.turnier.lost===1"),g.js("return [s.joust,s.turnier,joBox.textContent.slice(0,120)]")); jb('Back to my city'); g.step(10); T_('back from the Turnier',g.js("return jo===null"))
# 12 missions
r=g.js("const m=missions();m.list[0].p=9;m.list[0].done=true;m.list[0].got=false;const a=JSON.stringify([s.boost||0,s.boost1h||0,s.shards||0,s.res]);wheelSpin(m.list[0],false);return a!==JSON.stringify([s.boost||0,s.boost1h||0,s.shards||0,s.res])"); g.p.wait_for_timeout(3200); r2=g.js("const b=[...document.querySelectorAll('#wheel button')][0];if(b)b.click();return [!!b,!document.getElementById('wheel')]"); T_('mission wheel gives a reward',r and all(r2),(r,r2))
r=g.js("nxProgress('train',3);return missions().list.map(x=>[x.k,x.p,x.done])"); T_('missions count',isinstance(r,list),r)
r=g.js("const l=TASKS.length;return [l,tasks()&&1]"); T_('daily tasks',not isinstance(r,dict),r)
# 13 save and load
g.js("parties.length=0;save()"); before=g.js("const o=JSON.parse(localStorage.crabcity);return o"); g.p.reload(); wrapR(g); g.step(20,render=False); after=g.js("return s")
keys=[k for k in before if k not in('last','seen','res','faith','huts','mis','tasks','told','shards','boost1h') and before[k]!=after.get(k)]
T_('save and load: same city',not keys and [(h['k'],h['x'],h['z'],h.get('l'),h.get('n')) for h in before['huts']]==[(h['k'],h['x'],h['z'],h.get('l'),h.get('n')) for h in after['huts']],keys)
T_('models rebuilt after loading',g.js("return meshes.length===s.huts.length+1&&crew.length>0"))
g.step(60); g.shot('r_city.jpg')
# export and import text
r=g.js("saveBox(false);const t=document.querySelector('#msg textarea').value;return JSON.parse(t).huts.length===s.huts.length"); T_('export text',r)
print('ERRORS',errs(g)[:6]); T_('no script errors',not errs(g))
print(f'{len(ok)} passed, {len(bad)} failed',bad); g.close()

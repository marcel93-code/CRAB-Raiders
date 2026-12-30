# losing a raid, striking back, repairing, leaving in the middle, coming back later
from hill import *
def mk(army,n=2,h=0,w=1,extra=''):
    c=city(h,w,2,H0[:4]).replace("army:{archery:6,smith:4}","army:{%s}"%army).replace("crabs:14","crabs:70").replace("clevel:2","clevel:6,inv:{n:%d,at:-9,last:1,posts:{}}%s"%(n,extra))
    g=game(c,390,700,True); g.js("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)};s.guide.off=true;const [a,b]=GOLDS[1];s.huts.push({k:'gold',x:a,z:b,n:2,l:2,stock:20});place('gold',a,b);save()"); clr(g); return g
def clr(g):
    for _ in range(14): g.js("for(const q of [party,scene,film&&film.box]){const b=q&&[...q.querySelectorAll('button')].pop();b&&b.click()}"); g.step(6,render=False)
def T(n,ok,x=''): print('PASS' if ok else 'FAIL',n,'' if ok else x,flush=True); R_.append(ok)
R_=[]
g=mk('archery:2,smith:1',5); J=g.js; J("s.inv.plan=null;invPrep()"); g.step(3); n=J("return s.inv.plan.list.length+s.inv.plan.riders"); 
J("closeWin()"); g.step(3); T('red button while they wait',J("return raidBtn.style.display===''"),J("return [wk,bpv,!!party]")); J("enter()"); g.step(2); T('campaign waits until the raid is over',J("return wk==='raid'&&!war"))
g.p.reload(); g.step(30); clr(g); J("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)}"); T('raid is still there after a reload',J("return !!s.inv.plan&&s.inv.plan.list.length+s.inv.plan.riders")==n)
J("closeWin();raidGo();s.inv.plan.list.length"); g.step(3); J("s.inv.plan;leave()"); g.step(5); T('leaving before the start costs nothing',J("return !!s.inv.plan&&!s.stolen&&!war"))
b=J("return [{...s.res},s.army,s.huts.length]"); J("raidGo();for(const u of war.foes){u.hp*=6;u.max=u.hp}startBattle()")
for q in range(60):
    g.step(120,render=False)
    if J("return !war||war.over"): break
a=J("return [war&&war.won,{...s.res},s.stolen,s.huts.filter(h=>h.dmg).map(h=>h.k),s.army,s.inv.n,!!s.inv.plan,result.innerText.slice(0,420)]"); T('a weak army loses',a[0] is False,a); T('they steal, and it is remembered',a[2] and a[2].get('gold',0)>0 and a[1]['wood']<b[0]['wood'],a); T('mine and one building burn',len(a[3])==2 and 'gold' in a[3],a[3]); T('no building is lost',J("return s.huts.length")==b[2]); T('raid counts as over',a[5]==5 and not a[6]); print(a[7])
J("leave()"); g.step(10); clr(g); r=J("return [rate(s.huts.find(h=>h.k==='gold')),s.res.gold]"); T('mine makes nothing',r[0]==0,r)
J("s.res.wood=500;s.res.stone=500;const h=s.huts.find(h=>h.k==='gold');select(h.x,h.z);[...win.querySelectorAll('button')].find(b=>/Repair/.test(b.textContent)).click()"); g.step(5); T('repair brings it back',J("const h=s.huts.find(h=>h.k==='gold');return !h.dmg&&rate(h)>0"))
J("closeWin();s.army={archery:20,smith:20};s.crabs=90;openWin('scout')"); g.step(3); T('window says strike back',J("return /Strike back/.test(win.innerText)"),J("return win.innerText.slice(0,200)"))
st=J("return {...s.stolen}"); J("closeWin();s.inv.at=99;enter()"); g.step(4); J("if(!war.started)startBattle();window.__b={...s.res};for(const u of war.foes)u.hp=0"); g.step(60,render=False); e=J("return [war&&war.won,s.stolen||null,result.innerText.slice(0,260)]"); T('strike back pays everything home',e[0] is True and e[1] is None and 'struck back' in e[2],e); J("leave()"); g.step(5)
T('no script errors',not [x for x in g.err if 'GPU' not in x and 'ERR_FAILED' not in x],[x[:400] for x in g.err if 'GPU' not in x and 'ERR_FAILED' not in x][:2]); g.close()
g=mk('archery:10,smith:8,spear:3',2,2) if False else mk('archery:10,smith:8,spear:3',2); J=g.js; J("s.inv.plan=null;invPrep();raidGo()"); g.step(3)
T('archers stand on the wall next to the gate',J("const G=war.st.find(o=>o.ring&&o.k==='gatewall').m.position;const L=war.mine.filter(u=>u.perch);return L.length>5&&L.every(u=>hyp(u.m.position.x-G.x,u.m.position.z-G.z)<14)"))
J("raidWall(3)"); g.step(2); T('- takes archers down',J("return war.mine.filter(u=>u.perch).length===3")); J("f2Deploy('wedge')"); g.step(2); T('a new formation keeps the wall archers',J("return war.mine.filter(u=>u.perch).length===3"))
J("jpPlace('smith',2,2)"); T('squads can be placed',J("return hyp(war.groups.msmith.x-2,war.groups.msmith.z-2)<.1"),J("return Object.keys(war.groups)")); J("startBattle()"); g.step(60,render=False); J("leave()"); g.step(5); T('running away in the middle counts as lost',J("return !s.inv.plan&&s.inv.n===2&&!!s.stolen&&!war"),J("return [s.inv,s.stolen,!!war]"))
T('no script errors 2',not [x for x in g.err if 'GPU' not in x and 'ERR_FAILED' not in x],[x[:400] for x in g.err if 'GPU' not in x and 'ERR_FAILED' not in x][:2]); g.close(); print(sum(map(bool,R_)),'passed',len(R_)-sum(map(bool,R_)),'failed')

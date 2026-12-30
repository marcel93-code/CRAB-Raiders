from hill import *
i=int(sys.argv[1]); H=H0[:4] if i<2 else [('house',4.5,-3),('archery',-3,6),('smith',-8,8),('house',-9,-7)]
g=game(city(i,2,2,H).replace("army:{archery:6,smith:4}","army:{archery:4,smith:2,spear:2}").replace("crabs:14","crabs:30").replace("clevel:2","clevel:6"),900,640); J=g.js
J("s.guide.off=true;defending=true;testing=false;enter();defending=false;startBattle();if(%s)for(const u of war.foes){u.hp=u.max=9000}"%(1 if len(sys.argv)>3 else 0))
for q in range(int(sys.argv[2])):
    g.step(60,render=False)
    if q%4==3 or q<2: print(q*2,J("const G=war.st.find(o=>o.ring&&o.k==='gatewall'),gp=G?G.m.position:null;return [war.over,G?Math.round(G.hp)+'/'+Math.round(G.max):'gate down',war.keepHp|0,living(false).length,Object.entries(war.groups).filter(([k])=>k[0]==='f').map(([k,g])=>{const l=living(true,g.sq||k.slice(1));return k+':'+g.order+(moRuns(g)?'(runs)':'')+' '+l.length+' '+l.slice(0,3).map(u=>u.m.position.x.toFixed(0)+','+u.m.position.z.toFixed(0)+(u.blockedWay?'B':'')).join(' ')})]"),flush=True)
    if J("return war.over"): break
g.step(1); g.page('rd.png'); print(J("return result.innerText.slice(0,160)")); g.close()

# every win must end with the victory screen, also the 5th, 10th ...: python3 fifth.py
from crash5 import *
def fight(g,b,wins,broken=False):
    g.err.clear(); g.js("parties.length=0;s.guide.off=true;s.clevel=%d;s.told=%d;s.wins=%d;s.sea=1;s.stars={fish:1};s.champ='sea';s.hero='fish';s.knightMet=1;s.army={archery:12,smith:10};s.crabs=40;closeWin()"%(b,b,wins))
    g.js("defending=false;testing=false;enter()"); g.step(2,render=False); g.js("startBattle()"); g.step(40,render=False)
    if broken: g.js("window.oldR=reward;reward=()=>{throw new Error('test')}")
    g.js("for(const u of war.foes)u.hp=0"); g.step(30,render=False); g.step(2)
    r=g.js("return [war&&war.over,result.style.display!=='none',s.clevel,s.spec,[...result.querySelectorAll('button')].map(b=>b.textContent)]")
    if broken: g.js("reward=window.oldR")
    g.js("[...result.querySelectorAll('button')].pop()?.click()"); g.step(5); return r,g.js("return !!war"),errs(g)[:1]
if len(sys.argv)<2: sys.argv.append('5')
g=game(city(0,1),390,740,True)
for b,w in ((5,4),(6,5),(10,9),(15,14),(20,19),(25,24)): print('battle',b,'win number',w+1,*fight(g,b,w))
print('forced error',*fight(g,7,6,True))
g.js("s.spec={wood:1,food:1,undefined:1};s.wins=5;s.clevel=6;save()"); g.p.reload(); g.step(20); print('repaired save',g.js("return [s.spec,s.clevel,s.wins,(s.news||[])[0]?.t]"),errs(g)[:2]); g.close()

from lib import *; from cityfn import CITY
NEW=HERE+'/../../index.html'
def mk(w,h,touch,n=50,mp=0,extra="window.fdKeep=1;"):
    g=Game(NEW,w=w,h=h,touch=touch,extra=extra+"if(!localStorage.crabcity)localStorage.setItem('crabcity',JSON.stringify("+CITY+"));"); g.step(30)
    for _ in range(16): g.js("const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Skip|Continue/.test(b.textContent));b&&b.click()"); g.step(12,render=False); g.p.wait_for_timeout(60)
    print(battle(g,n,mp,start=False)); return g
if __name__=='__main__':
    tag=sys.argv[1]; w,h,t={'phone':(390,614,True),'wide':(780,390,True),'desk':(1440,860,False)}[tag]
    g=mk(w,h,t); g.step(20); g.page(f'r_{tag}0.png'); g.js("startBattle()"); g.step(45); g.page(f'r_{tag}1.png')
    print(g.js("choose(squads()[0]);rtCommand('attack',sqIds(true)[0]);return [war.sel,camS.d,camFit().d]")); g.step(60); g.page(f'r_{tag}2.png')
    g.js("rtSelect(squads(),false);rtCommand('advance')"); g.step(150,render=False); g.js("rtNone();camSet('hero')"); g.step(60); g.page(f'r_{tag}3.png')
    print([x for x in g.err if 'GPU' not in x][:6]); g.close()

# win a story battle in a real city and follow everything that comes after: python3 crash5.py 5 [wall]
from hill import *
import sys
def errs(g): return [e for e in g.err if 'GPU' not in e and 'ERR_FAILED' not in e]
def click(g): return g.js("const v=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();if(!r.width||!r.height)return false;const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e&&(e===b||b.contains(e))}).filter(b=>!b.closest('#cams,#nav,#bar,#rail,#dock,#fan')&&b.id!=='fab');const pick=t=>v.find(b=>t.test(b.textContent));const b=pick(/^(Next|Continue|Back to|To the city|Start|Next round|Head|Chest|Try again|Close|Skip|Home)/)||v[0];if(!b)return null;window.__bt=v.map(b=>b.textContent.slice(0,18));const t=b.textContent;b.click();return t.slice(0,40)")
if __name__=='__main__':
  for a in sys.argv[1].split(','):
    b=int(a); g=game(city(0,1),390,740,True)
    g.js("s.guide.off=true;s.clevel=%d;s.told=%d;s.sea=1;s.stars={fish:1};s.champ='sea';s.hero='fish';s.army={archery:12,smith:10};s.res.gold=900;save();closeWin&&closeWin()"%(b,b-1)); g.step(5)
    g.js("defending=false;testing=false;enter()"); g.step(3); print(b,'war',g.js("return war&&[war.L,war.mine.length,war.foes.length,!!war.camp]"))
    if not g.js("return !!(war&&war.f2)"): g.js("begin()"); g.step(3)
    g.js("startBattle()"); g.step(60,render=False)
    g.js("for(const u of war.foes){u.hp=0}"); g.step(90,render=False);g.step(3)
    print('  after win',g.js("return [war&&war.over,war&&war.won,s.clevel,result&&result.innerText.slice(0,160)]"),errs(g)[:3])
    last=None
    for i in range(int(sys.argv[2]) if len(sys.argv)>2 else 40):
        c=click(g); g.step(25,render=False); g.p.wait_for_timeout(100); g.step(2)
        st=g.js("return [!!war,!!jo,jo&&jo.state,!!scene,!!party,wk]")
        if (c,st)!=last: print('  ',i,c,st,g.js('return window.__bt'))
        last=(c,st)
        if errs(g): print('  ERR',errs(g)[:3]); break
        if c is None and not any(st[:2]) and i>25: break
    g.page('x%d.png'%b); g.close()

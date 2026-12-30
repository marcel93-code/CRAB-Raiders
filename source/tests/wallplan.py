from lib import *
import re
src=open('wall.py').read(); C=re.search(r'CITY0="(.*)"\n',src).group(1).replace("sand:0","sand:400")
g=Game(w=780,h=360,touch=True,extra="if(!localStorage.crabcity)localStorage.setItem('crabcity',JSON.stringify("+C+"));"); J=g.js; g.step(30)
J("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)};window.__d0=Date.now.bind(Date);window.__skip=0;Date.now=()=>window.__d0()+window.__skip")
def st(k): J("window.__skip+=%d"%(k*33)); g.step(k,render=False)
def party(): J("const b=[...document.querySelectorAll('#party button')].pop();b&&b.click()")
party(); st(8); J("wpStart('sandwall')"); st(25); g.step(2); g.page('iw.png'); J("wpBar.querySelector('.go').click();invSend('S')")
for i in range(80):
    st(30)
    if J("return !!invB"): break
print('attack from',J("return invB&&[invB.sides,invB.foes.length,crew.filter(c=>c.iv&&c.iv.on).length]"),i); J("invStart()")
for i in range(150):
    st(20)
    if not J("return !!invB&&invB.ph!=='over'"): break
st(20); print('result',J("return [party&&party.innerText.slice(0,120),s.inv.n,s.guide.done]"),[e for e in g.err if 'GPU' not in e][:3])
# drawing by hand with a tower, on the east side
party(); st(10); party(); J("closeWin();wpOwn('sandwall')"); st(3)
print('draw',J("draft={k:'sandwall',stretches:[[[12,-6],[12,-4],[12,-2],[12,0]]]};showDraft();return [...msg.querySelectorAll('button')].map(b=>b.textContent)"))
n=J("return s.huts.length"); J("msg.querySelector('.wpt')?.click()"); st(5); print('built',J("return [s.huts.slice(%d).map(h=>h.k),INVS.map(k=>invCap(k))]"%n))
print(J("openWin('build');wtab='war';drawWin(true);const c=[...win.querySelectorAll('.card')].find(c=>/Sand wall/.test(c.textContent));c.querySelector('button').click();return [!!wp,wk]")); J("wpEnd()")
J("save()"); g.p.reload(); g.step(20); print('reload',J("return s.huts.filter(h=>isW(h)||invTower(h)).length"),[e for e in g.err if 'GPU' not in e and 'FAILED' not in e][:3]); g.close()

# a raid from the warning to the result. python3 raid2.py hill wall wins [phone|wide|desk] [seconds] [pictures]
from hill import *
from PIL import Image
i,wl,n=map(int,sys.argv[1:4]); A=sys.argv[4] if len(sys.argv)>4 else 'phone'; S=int(sys.argv[5]) if len(sys.argv)>5 else 120; PIC='pic' in sys.argv
W0,H1,T={'phone':(390,700,True),'wide':(780,360,True),'desk':(1280,760,False)}[A]
ARMY={0:'archery:6,smith:4',2:'archery:10,smith:8,spear:3',5:'archery:14,smith:12,spear:6,stable:2',9:'archery:18,smith:16,spear:8,stable:6'}[n]
c=city(i,wl,min(3,n//2+1),H0[:4] if i<2 else [('house',4.5,-3),('archery',-3,6)]).replace("army:{archery:6,smith:4}","army:{%s}"%ARMY).replace("crabs:14","crabs:70").replace("clevel:2","clevel:%d,inv:{n:%d,at:-9,last:%d,posts:{}}"%(2+n*2,n,1 if n else 0))
g=game(c,W0,H1,T); J=g.js; I=[]
J("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)};s.guide.off=true;for(const k of ['stone','gold'])mineSites(k).forEach(([a,b])=>{s.huts.push({k,x:a,z:b,n:2,l:2,stock:20});place(k,a,b)});save()")
def sh(nm=''):
    if PIC: J("window.__norender=0"); g.step(3); g.page('q.png'); I.append(Image.open('q.png').convert('RGB'))
g.step(20); J("invSend(rgSide()||'S')"); g.step(300,render=False)
for _ in range(16): J("for(const q of [party,scene,film&&film.box]){const b=q&&[...q.querySelectorAll('button')].pop();b&&b.click()}"); g.step(30,render=False)
if not J("return !!s.inv.plan"): print('no raid by itself',J("return [invDue(),INVS.map(k=>invOn(k)),wk]")); J("invPrep()")
g.step(5); sh(); print('window:',J("return win.innerText.replace(/\\n+/g,' | ')"))
J("raidGo()"); g.step(5); sh(); print('prep:',J("return [war.raid&&war.raid.boost,war.foes.length,war.goal&&[war.goal.k,war.goal.x.toFixed(0),war.goal.z.toFixed(0)],war.raidAt.map(v=>v.toFixed(0)),war.wallN,war.mine.filter(u=>u.perch).length,rtPanel.innerText.replace(/\\n+/g,' | ').slice(0,300)]"),[e for e in g.err if 'GPU' not in e][:3])
if 'guard' in sys.argv: print('guard',J("const g=war.goal;if(g){const k=squads().find(k=>rtTypeOf(k)!=='archer');const a=Math.atan2(g.gx-g.x,g.gz-g.z);jpPlace(k,g.x-Math.sin(a)*1,g.z-Math.cos(a)*1);return [k,living(false,k).map(u=>u.m.position.x.toFixed(0)+','+u.m.position.z.toFixed(0)).join(' ')]}"))
J("startBattle()"); last=None
for q in range(S//4):
    g.step(120,render=False); r=J("if(!war||war.over)return null;return [war.time|0,living(false).length,living(true).length,war.st.some(o=>o.ring&&o.k==='gatewall'),war.keepHp===undefined?100:Math.round(war.keepHp/war.keepMax*100),war.goal&&[war.goal.left.toFixed(2),war.goal.end||''],war.foes.filter(u=>u.loot).map(u=>u.loot+u.m.position.x.toFixed(0)+','+u.m.position.z.toFixed(0)).join(' '),q=living(true).filter(u=>!u.loot).slice(0,6).map(u=>u.k[1]+u.m.position.x.toFixed(0)+','+u.m.position.z.toFixed(0)).join(' ')]".replace(',q=',','))
    if r is None: break
    last=r
    if q%4==0: print(r,flush=True)
    if q in (4,8,13): sh()
print('last',last); sh(); print('result:',J("return [war&&war.won,result.innerText.replace(/\\n+/g,' | ').slice(0,700),s.army,s.stolen,s.inv]"),[e for e in g.err if 'GPU' not in e][:4])
J("leave()"); g.step(20); sh(); print('city:',J("return [!!war,s.huts.filter(h=>h.dmg).map(h=>h.k),raidBtn.style.display]"),[e for e in g.err if 'GPU' not in e][:4])
if PIC: W=Image.new('RGB',(len(I)*(I[0].width+4),I[0].height)); [W.paste(a,(k*(a.width+4),0)) for k,a in enumerate(I)]; W.save('raid2.png')
g.close()

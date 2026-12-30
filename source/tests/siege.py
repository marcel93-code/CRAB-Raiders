# the wall in play on every hill: build it from the window, archers up, a real attack that rushes the castle, and the raid battle. python3 siege.py 0 1 2
from hill import *
from PIL import Image
for a in sys.argv[1:]:
    i=int(a); g=game(city(i,0,2,H0[:4] if i<2 else [('house',4.5,-3),('archery',-3,6),('smith',-8,8),('house',-9,-7)]).replace("army:{archery:6,smith:4}","army:{archery:8,smith:6}").replace("crabs:14","crabs:20"),780 if i==1 else 390,360 if i==1 else 700,True); J=g.js
    J("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)};window.__d0=Date.now.bind(Date);window.__skip=0;Date.now=()=>window.__d0()+window.__skip;for(const r in s.res)s.res[r]=2000;s.guide.off=true")
    def st(k): J("window.__skip+=%d"%(k*33)); g.step(k,render=False)
    J("openWin('wallpick')"); st(3); g.step(1); g.page(f's{i}a.png')
    for l in (1,2,3):
        print(i,'build',l,J("const b=[...win.querySelectorAll('button')].find(b=>/^(Build|Upgrade)$/.test(b.textContent));if(!b)return [win.innerText.slice(0,200)];b.click();return [rgL(),s.huts.filter(h=>h.ring!==undefined).length]")); 
        if l==1:
            for q in range(3): g.step(12); g.page(f's{i}b{q}.png')
        st(80); 
        if l<3: J("openWin('wallpick')"); st(2)
    # can everybody reach the beach, and is the ring closed for attackers?
    print('  paths',J("const G=rgPlan(),o=[G.gate.x+G.ux*12,G.gate.z+G.uz*12],P=navPath(s.hub[0]+0,s.hub[1]+4.6,...o);const F=invField();let leak=0;for(let k=0;k<72;k++){const q=k*.0873,r=edgeAt(G.P,q)+4,x=G.P[0]+Math.cos(q)*r,z=G.P[1]+Math.sin(q)*r;const v=F[navAt(x,z)];if(v<1e9){const u=(x-G.P[0])*G.ux+(z-G.P[1])*G.uz}}const out=F[navAt(...o)],inn=F[navAt(G.gate.x-G.ux*3,G.gate.z-G.uz*3)];return [P.reached,out,inn,INVS.map(k=>invCap(k)),rgSide()]"))
    J("invSend(rgSide())"); 
    for q in range(120):
        st(20)
        if J("return !!invB"): break
    print('  attack',J("return invB&&[invB.sides,invB.foes.length,crew.filter(c=>c.iv&&c.iv.on).length]"))
    J("invB.foes.length;invStart();window.__log=[]"); 
    # many strong attackers: do they go for the gate and then the castle?
    J("for(const u of invB.foes){u.hp=u.max=4000;u.dm=60}")
    gate=0
    for q in range(260):
        st(15); r=J("if(!invB||invB.ph==='over')return null;const g=rgGate();return [invDown.has(g),[...invDown].length,Math.round(invB.hall/invB.hallMax*100),Math.min(...invB.foes.map(u=>Math.hypot(u.m.position.x-s.hub[0],u.m.position.z-s.hub[1])))]")
        if r is None: break
        if r[0] and not gate: gate=q; g.step(1); g.page(f's{i}c.png'); print('  gate broken after',q*.5,'s, other pieces down',r[1]-1)
        if q%40==0: print('   ',q*.5,r)
    st(10); print('  end',q*.5,J("return party&&party.innerText.slice(0,90)"),[e for e in g.err if 'GPU' not in e][:3])
    g.close()

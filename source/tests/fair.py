from hill import *
for n,cl,wl,army,hl in ((0,2,1,'archery:6,smith:4',0),(2,6,1,'archery:10,smith:8,spear:3',1),(5,13,2,'archery:14,smith:12,spear:6,stable:2',2),(9,22,3,'archery:18,smith:16,spear:8,stable:6',3)):
    res=[]
    for i in (0,2):
        c=city(i,wl,hl,H0[:3] if i<2 else [('house',4.5,-3),('archery',-3,6)]).replace("army:{archery:6,smith:4}","army:{%s}"%army).replace("crabs:14","crabs:70").replace("clevel:2","clevel:%d,inv:{n:%d,at:0,last:1,posts:{}}"%(cl,n))
        g=game(c,390,700,True); J=g.js; J("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)};window.__d0=Date.now.bind(Date);window.__skip=0;Date.now=()=>window.__d0()+window.__skip;s.guide.off=true;s.raidPlan={day:new Date().toDateString(),t:[]};invSend(rgSide())")
        def st(k): J("window.__skip+=%d"%(k*33)); g.step(k,render=False)
        for q in range(100):
            st(20); J("for(const q of [party,scene,film&&film.box]){const b=q&&[...q.querySelectorAll(\"button\")].pop();b&&b.click()}")
            if J("return !!invB"): break
        f=J("return invB&&invB.foes.length"); J("invB&&invStart()"); last=None
        for q in range(200):
            st(15); r=J("if(!invB||invB.ph==='over')return null;return [Math.round(invB.hall/invB.hallMax*100),invDown.has(rgGate()),invB.foes.filter(u=>u.dead===undefined).length,q=0].slice(0,3)".replace(",q=0",""))
            if r is None: break
            last=r
        res.append((i,f,'left',last,'time',q*.5,J("return s.inv.n>%d"%n),[e for e in g.err if 'GPU' not in e][:1])); g.close()
    print('attack',n+1,'wall',wl,army,res,flush=True)

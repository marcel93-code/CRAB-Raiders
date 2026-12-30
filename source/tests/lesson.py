# the guided battle with real fingers and a real mouse, following only the ring
from rt import mk; from lib import *
for nm,w,h,touch in [x for x in (("phone",390,614,True),("wide",780,390,True),("desk",1440,860,False)) if x[0] in sys.argv[1:]]:
    g=mk(w,h,touch,50,1); g.js('s.lesson=0;jlOffer()'); g.step(5); c=g.p.context.new_cdp_session(g.p); J=g.js
    def tap(x,y,b='left'): g.p.touchscreen.tap(x,y) if touch else g.p.mouse.click(x,y,button=b)
    def tch(kind,pts): c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    q=J("const e=[...document.querySelectorAll('#lesson button')][0].getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); tap(*q); g.step(30); print(nm,'started:',J("return [!!jl,jl&&jl.i,war.started,war.mine.length,war.ai.wait]"))
    ring="const r=jlRing.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,jlRing.style.display,document.querySelector('#lesson p').textContent]"
    seen=[]
    for n in range(40):
        if not J("return !!jl"): break
        i=J("return jl.i"); w8=J("return jl.wait")
        if w8: g.step(35); continue
        r=J(ring); 
        if i not in seen: seen.append(i); g.page(f'l_{nm}{i}.png'); print('  ',i+1,r[3])
        if i==4 and J("return camView()")=='hero':
            if touch: tch('touchStart',[r[:2]]); tch('touchMove',[(r[0],r[1]-45)]); g.step(60); tch('touchEnd',[])
            else: g.p.keyboard.down('w'); g.step(60); g.p.keyboard.up('w')
            continue
        if r[2]=='none': g.step(5); continue
        tap(r[0],r[1],'right' if (not touch and i in (1,2) and J("return jlHas()")) else 'left'); g.step(12)
    print('  finished:',J("return [!jl,!!s.lesson,rtOn(),war.mine.length,war.foes.length,f2Size]"),'steps',len(seen),[x for x in g.err if 'GPU' not in x][:3]); g.close()

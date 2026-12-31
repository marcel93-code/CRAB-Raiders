# raids: attackers start outside every kind of wall, the sign shows where, archers go to the wall you tap: python3 wallraid.py [phone]
from hill import *
from PIL import Image
P=[]
def sq(cx,cz,r,skip=lambda x,z:False): return ''.join(",{k:'sandwall',x:%d,z:%d,l:1,n:0}"%(cx+i,cz+j) for i in range(-r,r+1,2) for j in range(-r,r+1,2) if max(abs(i),abs(j))==r and not skip(i,j))
CASES=[('no wall',0,0,''),('castle wall',0,1,''),('square 14',0,0,sq(3,-6,14)),('square 22',0,0,sq(3,-6,22,lambda i,j:j>18)),('square 22 with holes',0,0,sq(3,-6,22,lambda i,j:abs(i)<4 or j>18)),('walls to the sea',0,0,'SEA'),('hill 2, square 20',1,0,sq(-17,-40,20)),('hill 2, square 28',1,0,sq(-17,-40,28)),('hill 3, castle wall',2,2,''),('castle wall and square 20',0,1,sq(3,-6,20,lambda i,j:j>18)+''.join(",{k:'sandwall',x:%d,z:14,l:1,n:0}"%x for x in range(-17,24,2)))]
SEA=''.join(",{k:'sandwall',x:%d,z:%d,l:1,n:0}"%(x,z) for x in range(-33,40,2) for z in ([-42]+([k for k in range(-40,18,2)] if x in(-33,39) else [])))+''.join(",{k:'sandwall',x:%d,z:%d,l:1,n:0}"%(x,int((20+3*__import__('math').sin(x*.11)+1.5*__import__('math').sin(x*.29)-3.2)//2*2)) for x in range(-33,40,2))
def mk(h,lv,ex):
    if ex=='SEA': ex=SEA
    c=city(h,lv).replace("clevel:2","clevel:6,told:5,knightMet:1,inv:{n:2,at:-9,last:1,posts:{}}",1).replace(",told:1,",",",1).replace("],crabs",ex+"],crabs",1)
    g=game(c,390,740,True); g.js("s.guide.off=true;s.heard={};s.stars={fish:1};s.army={archery:8,smith:8,spear:3};s.crabs=60;nuQ.length=0;const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)}"); return g
def clr(g):
    for _ in range(8): g.js("for(const q of [party,scene,film&&film.box]){const b=q&&[...q.querySelectorAll('button')].pop();b&&b.click()}"); g.step(6,render=False)
def errs(g): return [e for e in g.err if 'GPU' not in e and 'ERR_FAILED' not in e][:3]
def pic(g): g.step(2); g.page('wr.png'); P.append(Image.open('wr.png').convert('RGB'))
def scr(g,i): return g.js("const o=war.st[%d],h=o.src,q=cv.getBoundingClientRect(),v=new T.Vector3(h.x-s.hub[0],o.m.position.y+1.2,h.z-s.hub[1]);cam2.updateMatrixWorld();v.project(cam2);return [q.left+(v.x+1)/2*q.width,q.top+(1-v.y)/2*q.height]"%i)
only=sys.argv[1] if len(sys.argv)>1 else ''
if __name__=='__main__':
  for name,h,lv,ex in CASES:
    if only and not any(name==o for o in only.split(';')): continue
    g=mk(h,lv,ex); clr(g); g.js("closeWin();s.inv.plan=raidPlan();s.inv.plan.at=null;s.inv.plan.riders=0"); g.step(12)
    q=g.js("const q=raidSpot();return q&&[q.x,q.z,q.sea,q.sneak,q.side,q.cells.length]"); sign=g.js("return [fromEl.style.display,fromT.textContent]")
    if name in('no wall','square 22'): pic(g)
    g.js("openWin('raid')"); g.step(2); txt=g.js("return win.querySelector('p').textContent"); g.js("raidGo()"); g.step(4)
    r=g.js("const F=war.st.filter(o=>o.src&&(isW(o.src)||invTower(o.src))).map(o=>[o.src.x-s.hub[0],o.src.z-s.hub[1]]);const ins=war.foes.filter(u=>{const p=u.m.position,a=Math.atan2(p.x,p.z),d=hyp(p.x,p.z);return F.some(f=>Math.abs(Math.atan2(Math.sin(Math.atan2(f[0],f[1])-a),Math.cos(Math.atan2(f[0],f[1])-a)))<.12&&hyp(...f)>d)}).length;return [war.foes.length,'inside:'+ins,F.length,war.raidAt.map(Math.round),raidPosts().length,war.mine.filter(u=>u.perch).length,fromT.textContent,fromEl.style.transform,wayM&&wayM.children.length]")
    print(name,q,sign,'|',txt,'|',r,errs(g),flush=True); pic(g)
    if name in('castle wall','square 14'):
        g.js("raidWall(0);jpDraw()"); g.step(2); i=g.js("const P=raidPosts();const o=P[Math.min(P.length-1,9)].o;return war.st.indexOf(o)"); c=scr(g,i); print('  at',c,g.js('const o=wrAt(%f,%f);return o&&war.st.indexOf(o)'%tuple(c))); g.p.touchscreen.tap(*c); g.step(2); a=g.js("return raidPosts().filter(p=>p.on).map(p=>war.st.indexOf(p.o))"); g.p.touchscreen.tap(*c); g.step(2); b=g.js("return raidPosts().filter(p=>p.on).map(p=>war.st.indexOf(p.o))"); pic(g); g.p.touchscreen.tap(*c); g.step(2); print('  tap wall',i,'->',a,b,g.js("return [raidPosts().filter(p=>p.on).length,war.mine.filter(u=>u.perch).length]"))
        g.js("raidWall(99)"); o=g.js("const P=raidPosts(),l=P.filter(p=>!p.on);return war.st.indexOf(l[l.length-1].o)"); g.js("wallTapPrep(war.st[%d])"%o); print('  all up, tapping a far wall moves one:',g.js("return [raidPosts().filter(p=>p.on).length,raidPosts().filter(p=>p.on===2).length,war.mine.filter(u=>u.perch===war.st[%d]).length]"%o))
        g.js("raidWall(2);startBattle()"); g.step(3); g.js("camSet('army');rtSelect(squads().filter(k=>rtTypeOf(k)==='archer'),false)"); g.step(3); j=g.js("const l=raidPosts().filter(p=>!war.mine.some(u=>u.post===p));return war.st.indexOf(l[4].o)"); c=scr(g,j); g.p.touchscreen.tap(*c); g.step(2); n0=g.js("return war.mine.filter(u=>u.climb).length"); pic(g)
        for _ in range(12):
            g.step(30,render=False)
            if g.js("return !war||war.over||!war.mine.some(u=>u.climb)"): break
        print('  in the fight: sent',n0,'arrived',g.js("return war&&war.mine.filter(u=>u.perch===war.st[%d]).length"%j),errs(g))
    # does the fight come to an end
    g.js("if(war&&!war.started)startBattle()")
    for k in range(45):
        g.step(120,render=False)
        if g.js("return !war||war.over"): break
    print('  end',g.js("return war?[war.won,Math.round(war.time),living(true).length,war.over]:null"),errs(g),flush=True); g.close()
  n=len(P); W=Image.new('RGB',(394*7,744*((n+6)//7)),'white')
  for i,p in enumerate(P): W.paste(p,((i%7)*394,(i//7)*744))
  W.save('WR.png'); print(n)

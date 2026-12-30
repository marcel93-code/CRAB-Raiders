from rt import mk; from lib import *
R=[0,0]
def T_(n,c,i=''): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n,i if not c else '',flush=True)
OV="""const W=innerWidth,H=innerHeight,out=[],small=[];for(const b of document.querySelectorAll('#rts button,#abil button,#stick,#stick2')){if(!b.getClientRects().length)continue;const r=b.getBoundingClientRect();if(r.right>W+1||r.left<-1||r.bottom>H+1||r.top<-1)out.push(b.textContent+'|'+Math.round(r.left)+','+Math.round(r.right));if(Math.min(r.height,r.width)<28)small.push(b.textContent+Math.round(r.height))}const L=[...document.querySelectorAll('.panel,.strip,.view button,#abil button,#stick,#stick2')].filter(e=>e.getClientRects().length).map(e=>[e.className||e.id,e.getBoundingClientRect()]),hit=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i][1],b=L[j][1];if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)hit.push(L[i][0]+'/'+L[j][0])}return [out,small,hit]"""
SC="const sc=(x,z)=>{const v=new T.Vector3(x,.3,z).project(cam2),r=cv.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};"
for nm,w,h,touch in [x for x in (('phone',390,614,True),('phone wide',780,390,True),('tablet',820,1100,True),('desktop',1440,860,False)) if not sys.argv[1:] or x[0] in sys.argv[1:]]:
    g=mk(w,h,touch,50 if nm=='phone' else 25,1); g.js("startBattle()"); g.step(50); c=g.p.context.new_cdp_session(g.p)
    def tch(kind,pts): c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    tap=(lambda x,y:g.p.touchscreen.tap(x,y)) if touch else (lambda x,y,**k:g.p.mouse.click(x,y,**k))
    J=g.js
    T_(nm+': starts in Commander mode, nothing selected',J("return [camView(),war.sel]")==['army','none'])
    r=J(SC+"const P=[[-23,-21],[23,-21],[-23,21],[23,21]].map(q=>sc(...q)),t=rtQ('.top').getBoundingClientRect().bottom,b=rtPanel.getBoundingClientRect().top;return [P.every(p=>p[0]>=0&&p[0]<=innerWidth&&p[1]>=t&&p[1]<=b),P,t,b]"); T_(nm+': the complete battlefield is visible',r[0],r)
    r=J(OV); T_(nm+': Commander screen, nothing cut off or overlapping',not r[0] and not r[1] and not r[2],r)
    # select by tapping a soldier on the field
    q=J(SC+"const l=living(false,squads()[2]),p=l[Math.floor(l.length/2)].m.position;return [...sc(p.x,p.z),squads()[2]]"); tap(q[0],q[1]-4); g.step(2); s1=J("return war.sel"); T_(nm+': tap on soldiers selects a whole squad',s1 not in('none','all','many'),s1)
    J("rtNone()"); q=J("const e=rtPanel.querySelectorAll('.sq')[1].getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); tap(*q); g.step(2); s1=J("return [war.sel,squads()[0],rtPanel.querySelector('.l1').textContent]"); T_(nm+': squad card selects and shows details',s1[0]==s1[1],s1)
    r=J(OV); T_(nm+': squad selected, nothing cut off or overlapping',not r[0] and not r[1] and not r[2],r)
    # order
    q=J(SC+"return sc(3,3)"); print("  under the finger:",J("return document.elementFromPoint(%f,%f)?.className"%tuple(q)))
    if touch: tap(*q)
    else: g.p.mouse.click(*q,button='right')
    g.step(2); r=J("const G=war.groups['m'+war.sel];return [G.order,G.dest]"); T_(nm+': tap or right click on the ground moves the squad there',r[0]=='move' and abs(r[1][0]-3)<1.5 and abs(r[1][1]-3)<1.5,r)
    q=J(SC+"const id=sqIds(true)[1],l=living(true,id),p=l[0].m.position;return [...sc(p.x,p.z),id]")
    if touch: tap(q[0],q[1])
    else: g.p.mouse.click(q[0],q[1],button='right')
    g.step(2); r=J("const G=war.groups['m'+war.sel];return [G.order,G.target]"); T_(nm+': tap or right click on an enemy attacks him',r[0]=='attack',r)
    # several squads
    if touch:
        b=J("const e=rtPanel.querySelectorAll('.sq')[2].getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); tch('touchStart',[b]); g.p.wait_for_timeout(480); tch('touchEnd',[]); g.step(2); r=J("return [war.sel,selected().length]"); T_(nm+': hold a card adds a squad',r[1]==2,r)
        J("rtNone()"); b=J(SC+"const l=living(false),X=l.map(u=>sc(u.m.position.x,u.m.position.z));return [Math.max(4,Math.min(...X.map(p=>p[0]))-20),Math.min(...X.map(p=>p[1]))-24,Math.min(innerWidth-4,Math.max(...X.map(p=>p[0]))+20),Math.max(...X.map(p=>p[1]))+14]")
        cx=J("const c=war.cam;return [c.x,c.z,c.d]"); tch('touchStart',[(b[0],b[1])]); g.p.wait_for_timeout(420); [tch('touchMove',[(b[0]+(b[2]-b[0])*k/6,b[1]+(b[3]-b[1])*k/6)]) for k in range(1,7)]; g.step(1); 
        if nm=='phone': g.page('r_box.png')
        tch('touchEnd',[]); g.step(2); r=J("return [war.sel,selected().length,squads().length]"); T_(nm+': hold and drag draws a selection box',r[1]>=2,r); T_(nm+': the box does not move the camera',J("const c=war.cam;return [c.x,c.z,c.d]")==cx)
    else:
        b=J("const e=rtPanel.querySelectorAll('.sq')[2].getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); g.p.keyboard.down('Shift'); g.p.mouse.click(*b); g.step(1); r=J("return selected().length"); g.p.mouse.click(*b); g.step(1); r2=J("return selected().length"); g.p.keyboard.up('Shift'); T_(nm+': Shift adds and removes a squad',(r,r2)==(2,1),(r,r2))
        b=J(SC+"const l=living(false),X=l.map(u=>sc(u.m.position.x,u.m.position.z));return [Math.min(...X.map(p=>p[0]))-20,Math.min(...X.map(p=>p[1]))-24,Math.max(...X.map(p=>p[0]))+20,Math.max(...X.map(p=>p[1]))+12]"); g.p.mouse.move(b[0],b[1]); g.p.mouse.down(); g.p.mouse.move(b[2],b[3],steps=8); g.step(1); g.page('r_boxd.png'); g.p.mouse.up(); g.step(2); r=J("return [selected().length,squads().length,war.selHero]"); T_(nm+': mouse box selects the army',r[0]==r[1],r)
        for k,want in (('b','bows'),('i','foot'),('k','ride'),('0','all')): g.p.keyboard.press(k); g.step(1); T_(nm+f': key {k}',J(f"return selected().join()===rtOf('{want}').join()"),J("return selected()"))
        g.p.keyboard.press('Escape'); T_(nm+': Esc clears',J("return war.sel")=='none'); g.p.keyboard.press('2'); T_(nm+': key 2 takes squad 2',J("return war.sel===squads()[1]")); g.p.keyboard.press('h'); T_(nm+': H hold',J("return war.groups['m'+war.sel].order")=='hold')
    # contextual commands
    f="return [...rtPanel.querySelectorAll('.cmd button')].map(b=>b.textContent)"; J("rtSelect(rtOf('bows'),false)"); a=J(f); J("rtSelect(rtOf('ride'),false)"); b=J(f); J("rtSelect([],true)"); hh=J(f); T_(nm+': buttons fit archers, riders, hero',any('Volley' in x for x in a) and not any('Charge' in x for x in a) and any('Charge' in x for x in b) and not any('Volley' in x for x in b) and not any('Form' in x for x in hh),(a,b,hh))
    # hero under orders
    J("rtSelect([],true)"); p0=J("const p=war.god.m.position;return [p.x,p.z]"); J("rtCommand('move',[p0=5,8])".replace('p0=','')); g.step(150,render=False); p1=J("const p=war.god.m.position;return [p.x,p.z]"); T_(nm+': hero walks where he is sent',abs(p1[0]-5)<1.2 and abs(p1[1]-8)<1.2,(p0,p1))
    # formation
    J("rtSelect(rtOf('foot'),false);war.formOpen=true;warUI()"); r=J(OV); T_(nm+': formations open, nothing cut off',not r[0] and not r[2],r); J("const b=[...rtPanel.querySelectorAll('.forms button')].find(b=>b.textContent.includes('Wedge'));b.click()"); T_(nm+': formation order',J("return selected().every(k=>war.groups['m'+k].form==='wedge')"))
    # camera: pan, pinch, wheel, limits
    J("rtNone();camAll()"); g.step(40); m=(w/2,h*.42)
    if touch:
        tch('touchStart',[(m[0]-30,m[1]),(m[0]+30,m[1])]); [tch('touchMove',[(m[0]-30-k*8,m[1]),(m[0]+30+k*8,m[1])]) for k in range(1,9)]; tch('touchEnd',[])
    else: g.p.mouse.move(*m); [g.p.mouse.wheel(0,-240) for _ in range(4)]; g.p.wait_for_timeout(60)
    g.step(50); r=J("return [camS.d,camFit().d]"); T_(nm+': pinch or wheel zooms in',r[0]<r[1]*.75,r)
    x0=J("return [camS.x,camS.z]")
    if touch: tch('touchStart',[m]); [tch('touchMove',[(m[0]+k*9,m[1]+k*6)]) for k in range(1,9)]; tch('touchEnd',[])
    else: g.p.mouse.move(*m); g.p.mouse.down(button='right'); g.p.mouse.move(m[0]+90,m[1]+60,steps=8); g.p.mouse.up(button='right')
    g.step(40); x1=J("return [camS.x,camS.z,war.sel]"); T_(nm+': drag moves the camera and selects nothing',abs(x1[0]-x0[0])+abs(x1[1]-x0[1])>1.5 and x1[2]=='none',(x0,x1))
    J("for(let i=0;i<60;i++)camPan(500,500)"); g.step(60); r=J("return [camS.x,camS.z,camC().x,camC().z]"); T_(nm+': the camera stays on the field',abs(r[0])<=24 and abs(r[1])<=24,r)
    J("for(let i=0;i<80;i++)zoomBy(.8)"); g.step(80); a=J("return camS.d"); J("for(let i=0;i<80;i++)zoomBy(1.3)"); g.step(80); b=J("return [camS.d,camFit().d]"); T_(nm+': zoom limits',abs(a-12)<.6 and abs(b[0]-b[1])<1,(a,b))
    # switching: battle goes on, no jump
    J("rtSelect(squads(),false);rtCommand('advance')"); o0=J("return [war.time,squads().map(k=>war.groups['m'+k].order).join(),war.god.m.position.x]"); q=J("const e=rtPanel.querySelector('.mode').getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); tap(*q); st=[]
    for i in range(40): g.step(1); st.append(J("return [cam2.position.x,cam2.position.y,cam2.position.z]"))
    jump=max(sum((a[k]-b[k])**2 for k in range(3))**.5 for a,b in zip(st,st[1:])); o1=J("return [war.time,squads().map(k=>war.groups['m'+k].order).join(),camView(),camS.d]"); T_(nm+': switch to Hero, battle and orders go on',o1[2]=='hero' and o1[0]>o0[0]+1 and o1[1]==o0[1],(o0,o1)); T_(nm+': smooth flight, no jump',jump<8,round(jump,2))
    r=J(OV); T_(nm+': Hero screen, nothing cut off or overlapping',not r[0] and not r[1] and not r[2],r)
    p0=J("const p=war.god.m.position;return [p.x,p.z]")
    if touch:
        a=J("const r=pad.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]"); y0=J("return war.cyaw"); tch('touchStart',[a]); tch('touchMove',[(a[0],a[1]-45)]); g.step(25,render=False); p1=J("const p=war.god.m.position;return [p.x,p.z,war.cyaw]"); tch('touchEnd',[]); T_(nm+': stick runs the hero, camera does not turn',abs(p1[0]-p0[0])+abs(p1[1]-p0[1])>1.5 and p1[2]==y0,(p0,p1))
        a=J("const r=pad2.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]"); e0=J("war.energy=100;war.cool={};return war.bolts.length"); tap(*a); g.step(1); T_(nm+': tap on the fire stick shoots',J("return war.bolts.length+(war.cool.fireball||0)")>0,J("return [war.cool,war.bolts.length]"))
        m=(w*.5,h*.33); y0=J("return war.cyaw"); tch('touchStart',[m]); [tch('touchMove',[(m[0]+k*8,m[1])]) for k in range(1,8)]; tch('touchEnd',[]); T_(nm+': drag turns the camera',abs(J("return war.cyaw")-y0)>.2)
    else:
        g.p.keyboard.down('w'); g.step(25,render=False); g.p.keyboard.up('w'); p1=J("const p=war.god.m.position;return [p.x,p.z]"); T_(nm+': W runs the hero',abs(p1[0]-p0[0])+abs(p1[1]-p0[1])>1.5,(p0,p1)); J("war.energy=100;war.cool={}"); g.p.mouse.click(700,300); g.step(1); T_(nm+': click shoots',J("return war.bolts.length+(war.cool.fireball||0)")>0)
    J("war.energy=100;war.cool={}"); q=J("const e=[...abil.children].filter(e=>e.getClientRects().length&&e.title&&!/Fire/.test(e.title)).pop().getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); tap(*q); g.step(6); T_(nm+': spell button works, clock runs',J("return Object.keys(war.cool).length>0&&[...abil.children].some(e=>+e.style.getPropertyValue('--cd')>.5)"))
    J("rtCommand('follow',null,true)"); q0=J("const p=war.god.m.position;return [p.x,p.z]"); J("war.foes.forEach(u=>{u.hp=u.max=1e6});war.god.hp=war.god.max=1e6;war.keys.l=true"); g.step(110,render=False); J("war.keys.l=false"); g.step(150,render=False); r=J("const p=war.god.m.position;return squads().map(k=>{const c=centre(living(false,k));return [k,war.groups['m'+k].fol||moRuns(war.groups['m'+k])&&war.groups['m'+k].was.fol,Math.round(hyp(c[0]-p.x,c[1]-p.z))]})"); T_(nm+': Follow me keeps the squads near the hero',all(x[1] for x in r),r)
    d0=J("return camS.d"); J("for(let i=0;i<9;i++)zoomBy(1.2)"); g.step(30); T_(nm+': zoom in Hero mode',J("return camS.d")>d0+3)
    J("camSet('army')"); g.step(40); T_(nm+': back to Commander',J("return [camView(),pad.style.display]")==['army','none'])
    J("war.foes.forEach(u=>{u.hp=1});war.god.hp=0.0001;hurt(war.god,5,war.foes[0])"); g.step(10); T_(nm+': hero dies, screen goes on',J("return [!!war.god,camView(),document.body.classList.contains('rts')]")==[False,'army',True],J("return [!!war.god,camView()]"))
    J("war.foes.forEach(u=>u.hp=0)"); g.step(5); g.p.wait_for_timeout(100); T_(nm+': result window after the battle',J("return [war.over,result.style.display,document.body.classList.contains('rts')]")==[True,'',False],J("return [war.over,result.style.display,document.body.classList.contains('rts')]"))
    J("result.style.display='none';leave()"); g.step(20); T_(nm+': city is back',J("return !war&&$('dock').offsetHeight>0&&getComputedStyle(rtUi).display==='none'")); e=[x for x in g.err if 'GPU' not in x and 'ERR_F' not in x]; T_(nm+': no script errors',not e,e[:4]); g.close()
print(R[0],'passed',R[1],'failed')

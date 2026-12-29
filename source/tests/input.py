from lib import *
def T_(n,c,i=''): print(('PASS ' if c else 'FAIL ')+n,i,flush=True)
OV="""const W=innerWidth,H=innerHeight,out=[],small=[];for(const b of document.querySelectorAll('button')){if(b.offsetParent===null||b.classList.contains('sqtag')||b.closest('.chips'))continue;const r=b.getBoundingClientRect();if(!r.width)continue;if(r.right>W+1||r.left<-1||r.bottom>H+1||r.top<-1)out.push(b.textContent);if(r.height<28)small.push(b.textContent+Math.round(r.height))}return [out,small,document.documentElement.scrollWidth<=W]"""
for nm,w,h,touch in (('phone',390,780,True),('phone wide',780,390,True),('tablet',820,1100,True),('desktop',1440,860,False)):
    g=Game(w=w,h=h,touch=touch,extra="window.fdKeep=1;"); g.step(30)
    for _ in range(6): g.js("const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Skip|Continue/.test(b.textContent));b&&b.click()"); g.step(12,render=False); g.p.wait_for_timeout(60)
    c=g.p.context.new_cdp_session(g.p)
    def tch(kind,pts): c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    battle(g,25,1); g.js("camSet('army');command('hold');warUI()"); g.step(60); 
    r=g.js(OV); T_(nm+': buttons inside the screen, big enough',isinstance(r,list) and not r[0] and not r[1] and r[2],r)
    P=g.js("const e=[...document.querySelectorAll('.sqtag:not(.foe)')].filter(e=>e.style.display!=='none');return e.map(e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.sqtag')===e]})"); q=next(p for p in P if p[2])
    (g.p.touchscreen.tap if touch else g.p.mouse.click)(q[0],q[1]); g.step(3); r=g.js("return war.sel"); T_(nm+': tap a squad tag selects it',r!='all',r)
    g.js("war.pending='move';warUI()"); gx,gy=g.js("const v=new T.Vector3(2,0,2).project(cam2),r=cv.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]"); r0=g.js("return document.elementFromPoint(%f,%f).id"%(gx,gy)); (g.p.touchscreen.tap if touch else g.p.mouse.click)(gx,gy); g.step(3); r=g.js("const k=war.sel;const G=war.groups['m'+k];return [G&&G.order,G&&G.dest]"); T_(nm+': tap the ground sends it there',r[0]=='move' and abs(r[1][0]-2)<1.2 and abs(r[1][1]-2)<1.2,(r,r0))
    z=g.js("return war.zm||1"); m=(w/2,h*.3)
    if touch:
        tch('touchStart',[(m[0]-40,m[1]),(m[0]+40,m[1])])
        for k in range(1,8): tch('touchMove',[(m[0]-40-k*8,m[1]),(m[0]+40+k*8,m[1])])
        tch('touchEnd',[]); 
    else: g.p.mouse.move(*m); g.p.mouse.wheel(0,-300); g.p.wait_for_timeout(80)
    g.step(3); z2=g.js("return war.zm||1"); T_(nm+': zoom in',z2<z,(z,z2))
    y=g.js("return war.cyaw||0")
    if touch:
        tch('touchStart',[m]); [tch('touchMove',[(m[0]+k*10,m[1])]) for k in range(1,9)]; tch('touchEnd',[])
    else: g.p.mouse.down(); g.p.mouse.move(m[0]+90,m[1],steps=6); g.p.mouse.up()
    g.step(3); y2=g.js("return war.cyaw||0"); T_(nm+': drag turns the camera',abs(y2-y)>.05,(y,round(y2,2)))
    if not touch:
        g.p.mouse.move(*m); g.p.mouse.down(button='right'); g.p.mouse.move(m[0]+80,m[1]+40,steps=5); g.p.mouse.up(button='right'); g.step(2); T_(nm+': right drag moves the camera',g.js("return !!war.pan")); g.p.keyboard.press('v'); g.step(2); T_(nm+': V next view',g.js("return camView()")!='army',g.js("return camView()"))
        g.js("camSet('hero')"); a=g.js("return war.god.m.position.z"); g.p.keyboard.down('w'); g.step(20,render=False); g.p.keyboard.up('w'); T_(nm+': W walks the hero',abs(g.js("return war.god.m.position.z")-a)>1)
    else:
        g.js("camSet('hero');warUI()"); g.step(5); a=g.js("const r=pad.getBoundingClientRect(),p=war.god.m.position;return [r.left+r.width/2,r.top+r.height/2,p.x,p.z,pad.style.display]"); tch('touchStart',[(a[0],a[1])]); tch('touchMove',[(a[0],a[1]-40)]); g.step(20,render=False); tch('touchEnd',[]); b=g.js("const p=war.god.m.position;return [p.x,p.z]"); T_(nm+': stick walks the hero',abs(b[1]-a[3])+abs(b[0]-a[2])>1,(a[4],a[2:4],b))
    g.step(2); g.page(f"i_{nm.replace(' ','')}.png"); 
    # turn the phone during a battle
    if nm=='phone': g.p.set_viewport_size({'width':780,'height':390}); g.p.wait_for_timeout(100); g.step(30); r=g.js("return [cam2.aspect>1.3,Math.abs(R.domElement.width/R.domElement.height-cv.clientWidth/cv.clientHeight)<.02]"); T_('phone turned during a battle',all(r),r)
    print([x for x in g.err if 'GPU' not in x and 'ERR_FAILED' not in x][:3]); g.close()
from PIL import Image
W=Image.new('RGB',(1900,800))
for f,b in (('phone',(0,0,390,780)),('phonewide',(400,0,780,390)),('tablet',(1190,0,560,750)),('desktop',(400,400,740,440))): W.paste(Image.open(f'i_{f}.png').convert('RGB').resize(b[2:]),b[:2])
W.save('i.png')

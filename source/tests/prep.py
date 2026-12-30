# before the battle, courage, and the report: real drags on four screens
from rt import mk; from lib import *
R=[0,0]
def T_(n,c,i=''): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n,i if not c else '',flush=True)
OV="""const W=innerWidth,H=innerHeight,out=[],p=rtPanel.getBoundingClientRect();for(const b of document.querySelectorAll('#rts .ph button,#rts .tabs button,#rts .view button')){const r=b.getBoundingClientRect();if(r.right>W+1||r.left<-1||r.bottom>H+1||r.top<-1||b.scrollWidth>b.clientWidth+3)out.push(b.textContent)}const v=rtView.getBoundingClientRect();if(v.bottom>p.top&&v.right>p.left)out.push('view over panel');return out"""
SC="const sc=(x,z)=>{const v=new T.Vector3(x,f2Height(x,z)+.3,z).project(cam2),r=cv.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};"
for nm,w,h,touch in [x for x in (('phone',390,614,True),('phone wide',780,390,True),('tablet',820,1100,True),('desktop',1440,860,False)) if not sys.argv[1:] or x[0] in sys.argv[1:]]:
    g=mk(w,h,touch,50,1); g.step(40); c=g.p.context.new_cdp_session(g.p); J=g.js
    def tch(k,pts): c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    def drag(a,b):
        if touch: tch('touchStart',[a]); [tch('touchMove',[(a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6)]) for k in range(1,7)]; g.step(2); tch('touchEnd',[])
        else: g.p.mouse.move(*a); g.p.mouse.down(); g.p.mouse.move(*b,steps=6); g.step(2); g.p.mouse.up()
        g.step(2)
    tap=(lambda x,y:g.p.touchscreen.tap(x,y)) if touch else (lambda x,y:g.p.mouse.click(x,y))
    for k in ('army','foe','form','hero','set'):
        J(f"jpTab='{k}';warUI()"); g.step(1); r=J(OV); T_(nm+f': tab {k} fits',r==[],r)
    J("jpTab='army';warUI()"); g.step(30)
    pos="const G=war.groups['m'+squads()[4]];return [G.x,G.z]"
    p0=J(pos); a=J(SC+"const l=living(false,squads()[4]);let b=null,bd=9e9;for(const u of l){const q=u.m.position,p=sc(q.x,q.z);const t=rtTagAt(...p);if(!t){const d=Math.hypot(q.x-war.groups['m'+squads()[4]].x,q.z-war.groups['m'+squads()[4]].z);if(d<bd){bd=d;b=p}}}return b"); b=J(SC+"return [...sc(12,9)]"); drag(a,b); p1=J(pos); s=J("return living(false,squads()[4]).every(u=>Math.hypot(u.m.position.x-war.groups['m'+squads()[4]].x,u.m.position.z-war.groups['m'+squads()[4]].z)<7)"); T_(nm+': drag moves the riders',abs(p1[0]-p0[0])>8 and s,(p0,p1,s))
    a=J("const r=tagEls['m'+squads()[0]].getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]"); p0=J("const G=war.groups['m'+squads()[0]];return [G.x,G.z]"); sh=J(SC+"const G=war.groups['m'+squads()[0]],a=sc(G.x,G.z),H=war.groups['m'+squads()[2]],b=sc(H.x,H.z);return [b[0]-a[0],b[1]-a[1],H.x,H.z]"); drag(a,(a[0]+sh[0],a[1]+sh[1])); r=J("const G=war.groups['m'+squads()[0]],H=war.groups['m'+squads()[2]];return [G.x,G.z,H.x,H.z]"); T_(nm+': drag by the banner onto another squad: they change places',abs(r[0]-sh[2])<1 and abs(r[2]-p0[0])<1,(p0,sh,r))
    J("jpLive('hero',0,0);showHero2()"); a=J(SC+"return sc(...war.heroAt)"); b=J(SC+"return sc(-9,17)"); drag(a,b); r=J("return war.heroAt"); T_(nm+': drag moves the hero or his neighbours, inside the area',6<=r[1]<=21,r)
    a=J(SC+"return sc(0,-2)"); b=(a[0]+60,a[1]+25); J("camZoom(.6)"); g.step(40); x0=J("return [camC().x,camC().z]"); n0=J("return squads().map(k=>war.groups['m'+k].x)"); drag(a,b); T_(nm+': drag on free ground moves only the camera',J("return [camC().x,camC().z]")!=x0 and J("return squads().map(k=>war.groups['m'+k].x)")==n0); J("camAll()"); g.step(40)
    q=J("const e=[...rtPanel.querySelectorAll('.sq')][2].getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); tap(*q); g.step(2); T_(nm+': card shows who is good against whom',J("return !!rtPanel.querySelector('.note .g')&&Object.entries(tagEls).some(([k,e])=>k[0]==='f'&&e.o.textContent==='👍')"))
    n=J("return war.mine.length"); J("jpTab='set';warUI();const e=rtPanel.querySelectorAll('select')[0];e.value='25';e.onchange()"); T_(nm+': size can be changed',J("return living(false).length")<=27 and J("return f2Size")==25); J("jpTab='army';warUI()"); g.step(5)
    q=J("const e=rtPanel.querySelector('.ph .mode').getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]"); tap(*q); g.step(5); T_(nm+': Start button',J("return war.started&&!document.body.classList.contains('prep')"))
    # courage
    J("war.ai.wait=1e9;for(const f of war.foes)f.d=0;rtSelect([squads()[0]],false);rtCommand('advance')"); g.step(12); J("war.groups['m'+squads()[0]].mo=5"); g.step(20); r=J("const g=war.groups['m'+squads()[0]];return [moRuns(g),g.order,rtPanel.querySelector('.l2').textContent,rtPanel.querySelectorAll('.sq')[1].className]"); T_(nm+': a squad without courage runs, the panel shows it',r[0] and r[1]=='retreat' and 'running' in r[2] and 'run' in r[3],r)
    J("rtCommand('hold')"); T_(nm+': who runs does not listen',J("return war.groups['m'+squads()[0]].order")=='retreat')
    J("const c=centre(living(false,squads()[0]));war.god.m.position.x=c[0];war.god.m.position.z=c[1]"); t0=J("return war.time")
    for i in range(30):
        g.step(10,render=False)
        if not J("return moRuns(war.groups['m'+squads()[0]])"): break
    r=J("const g=war.groups['m'+squads()[0]];return [g.order,moral(g),war.time]"); T_(nm+': near the hero it gathers fast and goes on',r[0]=='advance' and r[1]>=50 and r[2]-t0<4,(t0,r))
    J("war.foes.forEach(u=>u.hp=0)"); g.step(5); r=J("const b=result.getBoundingClientRect();return [result.style.display,!!result.querySelector('.report .tip'),result.querySelectorAll('.report .row').length,b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight]"); T_(nm+': report after the battle',r[0]=='' and r[1] and r[2]>=4 and r[3],r)
    e=[x for x in g.err if 'GPU' not in x and 'ERR_F' not in x]; T_(nm+': no script errors',not e,e[:3]); g.close()
print(R[0],'passed',R[1],'failed')

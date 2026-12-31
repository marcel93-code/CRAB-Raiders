# the Turnier: play real duels with a simulated hand: python3 turnier.py shots | play | skill
from hill import *
BOT="""window.tnBot=(o)=>{if(!jo)return;if(jo.state==='ride'){const i=Math.round((jo.t-TN.lead)/TN.gap);if(i>=0&&i<TN.beats&&!jo.hits.has(i)){jo.bo=jo.bo||{};const k=jo.round+'-'+i;if(jo.bo[k]===undefined)jo.bo[k]=(Math.random()+Math.random()-1)*o.beat;if(jo.t>=tnBeat(i)+jo.bo[k])joTap()}}
else if(jo.state==='aim'){const f=jo.foe,P=tnPoint(),R=TN.shield[jo.rival.tier],free=Math.abs(jo.shy-f.y[0])>R*.95&&o.head?0:Math.abs(jo.shy-f.y[1])>R*.8?1:0;let fr=free;if(jo.rival.sh==='follow'){if(jo.lu===undefined||jo.lr!==jo.round){jo.lr=jo.round;jo.lu=Math.random()<o.lure}fr=jo.lu&&jo.t>TN.aim-.42?1:0}const ty=f.y[fr]-(fr===1&&jo.lu?.12:0),tx=-.05,g=o.hand/30;jo.nx=(jo.nx||0)*.9+(Math.random()-.5)*o.noise;const ex=tx-P[0]+jo.nx,ey=ty-P[1]+jo.nx*.7,d=Math.hypot(ex,ey)||1,v=Math.min(g,d*.35);tnMove(ex/d*v,ey/d*v)}
else if(jo.state==='block'){const seen=tnSeen();if(jo.sn!==seen){jo.sn=seen;jo.st=jo.t;jo.sr=o.react*(.75+Math.random()*.5)}if(jo.t-jo.st>=jo.sr&&jo.def!==seen)tnGuard(Math.random()<o.slip?(seen+1)%3:seen)}else{jo.sn=undefined}}"""
HANDS={'beginner':"{beat:.5,hand:1.1,noise:.55,react:.95,slip:.2,head:0,lure:.1}",'average':"{beat:.3,hand:1.7,noise:.32,react:.68,slip:.08,head:0,lure:.5}",'good':"{beat:.16,hand:2.6,noise:.17,react:.5,slip:.03,head:1,lure:.95}"}
def errs(g): return [e for e in g.err if 'GPU' not in e and 'ERR_FAILED' not in e][:4]
def click(g,t): return g.js("const b=[...joBox.querySelectorAll('button')].find(b=>b.textContent.startsWith('%s'));if(!b)return 0;b.click();return 1"%t)
if __name__=='__main__':
    what=sys.argv[1] if len(sys.argv)>1 else 'shots'; W,H=(780,360) if 'wide' in sys.argv else (390,740)
    g=game(city(0,1),W,H,True); g.js("s.guide.off=true;s.boost1h=0;parties.length=0;s.tseen=2;s.tlearn={ride:1,aim:1,block:1};save();closeWin();"+BOT); g.step(3); n=[0]
    def pic(): g.step(1); g.page('tn%d.png'%n[0]); n[0]+=1
    def until(st,mx=400,bot='average',frac=0):
        for i in range(mx):
            g.js("tnBot(%s)"%HANDS[bot]); g.step(1,render=False)
            if g.js("return !jo||jo.state==='%s'&&jo.t>%f"%(st,frac)): return i
    g.js("const rr=R.render;R.render=(a,b)=>{if(window.__norender){if(jo&&!war)joTick();return}return rr(a,b)}")
    if what=='shots':
        g.js("joustOpen()"); g.step(5); pic(); print(g.js("return joBox.innerText")); click(g,'Your rider'); g.step(5); pic(); click(g,'Done'); g.step(3)
        print('ride',click(g,'Ride')); until('ride',400,'good',2.6); pic(); until('aim',400,'good',.5); pic(); until('aim',400,'good',2.5); pic(); until('block',200,'good',.45); pic(); until('hit',200,'good',.12); pic(); until('hit',200,'good',1.0); pic(); until('result',4000,'good',.8); pic(); print(g.js("return joBox.innerText")); print(errs(g)); print(g.js("return [R.info.render.calls,R.info.render.triangles,R.info.memory.geometries]"))
    if what=='learn':
        # the menu button, the help page and the pauses of the first duel
        g.js("s.clevel=7;s.told=6;s.knightMet=1;delete s.tlearn;parties.length=0;closeWin()"); g.step(30); g.js("if(fab.getClientRects().length)fab.click()"); g.step(3); pic(); print('menu',g.js("return btns.filter(([b])=>b.getClientRects().length).map(([b,k])=>k+':'+b.textContent)"))
        print(g.js("const q=btns.find(([b,k])=>k==='joust'&&b.getClientRects().length);if(!q)return 'NO BUTTON';q[0].click();return joBox.querySelector('h3').textContent")); g.step(3); pic(); click(g,'How it works'); g.step(3); pic(); click(g,'Back'); click(g,'Ride')
        g.step(30); pic(); print('ride paused',g.js("const t=jo.t;return [jo.pause,t]")); g.step(20); print('still',g.js("return jo.t")); g.js("tnE.teach.querySelector('button').click()")
        for st in ('aim','block'):
            for i in range(600):
                g.js("tnBot(%s)"%HANDS['good'] if st!='block' or g.js("return jo.state!=='block'") else ''); g.step(1,render=False)
                if g.js("return jo.pause==='%s'"%st): break
            g.step(3); pic(); print(st,g.js("return [jo.pause,jo.t,tnE.teach.innerText]"))
            if st=='aim': g.js("tnE.teach.querySelector('button').click()")
            else:
                g.js("tnGuard((tnSeen()+1)%3)"); print('wrong button keeps waiting',g.js("return [jo.pause,jo.def]")); g.js("tnGuard(tnSeen())"); print('right one goes on',g.js("return [jo.pause,jo.def,s.tlearn]"))
        until('hit',200,'good',.1); print(g.js("return [jo.mine,jo.them,jo.def===jo.atk]"),errs(g))
    if what=='play':
        # real fingers: a tap in the ride, a drag while aiming, a tap on a shield button
        g.js("s.shards=0;s.boost=0;s.jwins=0;s.joust={day:'2020-01-01',streak:9};delete s.turnier;delete s.cups;joustOpen()"); g.step(2); click(g,'Ride'); g.step(1)
        while g.js("return jo.t<tnBeat(0)-.02"): g.step(1,render=False)
        g.p.touchscreen.tap(W/2,H/2); print('tap',g.js("return [jo.score,jo.hits.size]")); until('aim',500,'good',.3); g.step(1); a0=g.js("return [jo.ax,jo.ay,jo.px]")
        c=g.p.context.new_cdp_session(g.p); T=lambda k,x,y: c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':y}]})
        T('touchStart',W/2,H*.7); [T('touchMove',W/2-i*8,H*.7-i*5) for i in range(1,8)]; T('touchEnd',0,0); print('drag',a0,g.js("return [jo.ax,jo.ay]"))
        until('block',300,'good',.1); g.step(1); r=g.js("const r=tnE.b[1].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]"); g.p.touchscreen.tap(*r); print('shield',g.js("return jo.def"))
        for day in range(1):
            for k in range(8):
                if g.js("return jo.state!=='result'"): until('result',9000,'good')
                print(g.js("return [jo.rival.n,jo.won,jo.mine,jo.them,s.turnier,s.shards,s.boost,s.boost1h,s.jwins,s.cups,joBox.innerText.replace(/\\n+/g,' | ').slice(-230)]"))
                if not(click(g,'Next rival') or click(g,'Try again')): break
                g.step(1); click(g,'Ride')
        click(g,'Your rider'); g.step(2); print('looks',g.js("return joBox.innerText.replace(/\\n+/g,' | ')")); click(g,'Done'); g.step(2); print('over',g.js("return joBox.innerText.replace(/\\n+/g,' | ').slice(-200)")); click(g,'Leave'); g.step(40); print('home',g.js("return [jo,document.body.className,s.deco,parties.map(p=>p.title),party&&party.innerText]"))
        g.js("party&&party.remove();party=null;parties.length=0;openMenu;wtab='look';openWin('build')"); g.step(3); print('deco',g.js("return [...win.querySelectorAll('.card')].map(c=>c.innerText.replace(/\\n/g,' ')).slice(-6)")); g.js("closeWin();for(const [k,x] of [['shelltrophy',-4],['lancestatue',0],['riderstatue',4]]){s.huts.push({k,x,z:12,l:1,n:0});place(k,x,12)}zoom=14;cx=0;cz=12;look()"); g.step(5); pic(); g.js("save()"); g.p.reload(); g.step(10); print('reload',g.js("return [s.cups,s.jwins,s.turnier,s.huts.length===meshes.length-1]"),errs(g))
        # nothing done: the duel is lost, not stuck; giving up counts as lost
        g.js("s.guide.off=true;delete s.turnier;joustOpen()"); click(g,'Ride'); g.js("tnE.quit.click()"); print('gave up',g.js("return [jo.state,s.turnier,joBox.innerText.replace(/\\n+/g,' | ')]"))
    if what=='skill':
        for bot in HANDS:
            for tier in (0,1,2):
                r=g.js('''const H=%s,out={n:0,won:0,off:0,fell:0,hit:0,head:0,shield:0,miss:0,block:0,rounds:0,sp:0,mine:0,them:0};
const real=[Image.prototype];tnStart({...rivalOf(%d)});jo.real=false;const f=joTick;
for(let k=0;k<60;k++){const rv=RIVALS[%d][k%%3];tnStart({...rv,tier:%d});jo.real=false;tnDuel();let i=0,was='';while(jo&&jo.state!=='result'&&i++<6000){window.__t+=33.3;tnBot(H);joTick();if(jo.state==='hit'&&was!=='hit'){out.rounds++;out.sp+=jo.speed;out.block+=jo.def===jo.atk;out[jo.zone==='chest'?'hit':jo.zone==='legs'?'miss':jo.zone]++}was=jo.state}out.n++;out.won+=!!jo.won;out.off+=!!jo.foeOff;out.fell+=!!jo.meOff;out.mine+=jo.mine;out.them+=jo.them}
joustClose();for(const k of ['sp','block','hit','head','shield','miss'])out[k]=Math.round(out[k]/out.rounds*100);return out'''%(HANDS[bot],tier,tier,tier)); print(bot,tier,r)
    g.close()

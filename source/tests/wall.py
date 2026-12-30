# after the first won battle: follow only the hand to a wall with a tower. python3 wall.py phone|wide|desk
from lib import *
a=sys.argv[1]; W,H,T={'phone':(390,700,True),'wide':(780,360,True),'desk':(1280,760,False)}[a]
CITY0="{story:1,v:3,map:3,intro:1,nu:{st:4,seen:[]},hub:[3,-3],huts:[{k:'wood',x:12,z:6,l:1,n:1},{k:'fish',x:-2,z:17,l:1,n:1},{k:'house',x:3,z:16,l:1,n:0},{k:'house',x:-6,z:12,l:1,n:0},{k:'stone',x:7,z:14,l:1,n:1},{k:'archery',x:-3,z:-9,l:1,n:0},{k:'smith',x:9,z:-9,l:1,n:0}],crabs:14,army:{archery:6,smith:4},res:{wood:400,food:400,stone:300,gold:200,sand:0},pos:[3,-3],camp:2,clevel:2,told:1,guide:{done:[0,1,2,3,4,5,6,7,8,9]},chest:new Date().toDateString()}"
g=Game(w=W,h=H,touch=T,extra="if(!localStorage.crabcity)localStorage.setItem('crabcity',JSON.stringify("+CITY0+"));"); J=g.js; n=0
J("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)};window.__d0=Date.now.bind(Date);window.__skip=0;Date.now=()=>window.__d0()+window.__skip")
def st(k=1): J("window.__skip+=%d"%(k*33)); g.step(k,render=False)
last=None; same=0
for i in range(260):
    st(15); g.p.wait_for_timeout(15)
    if J("return !!war&&war.started&&!war.over"): st(200); continue
    if J("return !!war&&war.over"): print('raid won',J("return war.won")); J("leave()"); st(20); continue
    r=J("""const q=e=>e.getBoundingClientRect(),v=e=>e&&e.getClientRects().length,sb=scene&&scene.querySelector('.go'),pb=party&&party.querySelector('button');if(sb)return ['scene',q(sb).left+20,q(sb).top+15,''];if(pb)return ['party',q(pb).left+20,q(pb).top+15,party.innerText];
    if(isLineTool()&&!(draft&&draft.stretches.length)&&nuWallSpot()){const S=nuWallSpot(),f=q(cv),P=c=>{const V=new T.Vector3(c[0],H(c[0],c[1]),c[1]).project(cam);return [f.left+(V.x+1)/2*f.width,f.top+(1-V.y)/2*f.height]};return ['drag',...P(S[0]),guideBar.innerText.replace(/\\n/g,' | '),...P(S[3])]}
    const h=nuHandEl;return [v(h)?'hand':'none',q(h).left+12,q(h).top+4,guideBar.innerText.replace(/\\n/g,' | ')]""")
    if isinstance(r,dict): print(r,g.err); break
    key=(r[0],r[3])
    if key!=last:
        same=0
        if '⏳' not in r[3]: print(i,r[0],[round(x) for x in r[1:3]],r[3][:150])
        if n<20 and '⏳' not in r[3]: g.step(1); g.page(f'{a}{n}.png'); n+=1
    else: same+=1
    last=key
    if J("return s.guide.done.includes(12)"): break
    if r[0]=='none': J("window.__skip+=4000")
    elif r[0]=='drag':
        if T:
            c=g.p.context.new_cdp_session(g.p); P=lambda x,y:[{'x':x,'y':y}]
            c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(r[1],r[2])})
            for q in range(1,9): c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P(r[1]+(r[4]-r[1])*q/8,r[2]+(r[5]-r[2])*q/8)})
            c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else: g.p.mouse.move(r[1],r[2]); g.p.mouse.down(); g.p.mouse.move(r[4],r[5],steps=8); g.p.mouse.up()
    elif T: g.p.touchscreen.tap(r[1],r[2])
    else: g.p.mouse.click(r[1],r[2])
    if same>25: print('STUCK',J("return [wk,wtab,!!bpv,tool,msg.innerText,s.res]")); g.page(f'{a}{n}.png'); n+=1; break
print('minutes',J("return [window.__skip/60000,s.guide.done,s.res.sand,s.huts.map(h=>h.k).join(),INVS.map(k=>invCap(k))]"),[e for e in g.err if 'GPU' not in e][:4]); g.close()
from PIL import Image
c=5 if W<500 else 4; w=Image.new('RGB',(c*(W+4),((n+c-1)//c)*(H+4)),'white'); [w.paste(Image.open(f'{a}{i}.png'),(i%c*(W+4),i//c*(H+4))) for i in range(n)]; w.save(a+'.png')

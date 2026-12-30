# a new player who only follows the hand, from the beach to the first practice battle: python3 start.py phone|small|wide|desk
from lib import *
a=sys.argv[1]; W,H,T={'phone':(390,700,True),'wide':(780,360,True),'desk':(1280,760,False),'small':(340,600,True)}[a]
g=Game(w=W,h=H,touch=T); J=g.js; n=0; J("const rr=R.render.bind(R);R.render=(a,b)=>{if(!window.__norender)rr(a,b)}")
# the page clock and the real clock run together, so that waiting is quick
J("window.__d0=Date.now.bind(Date);window.__skip=0;Date.now=()=>window.__d0()+window.__skip")
def st(k=1): J("window.__skip+=%d"%(k*33)); g.step(k,render=False)
def pic():
    global n; g.step(1); g.page(f'{a}{n}.png'); n+=1
def tap(x,y): g.p.touchscreen.tap(x,y) if T else g.p.mouse.click(x,y)
log=[]; last=None; same=0
for i in range(700):
    st(15); g.p.wait_for_timeout(15)
    r=J("""const q=e=>e.getBoundingClientRect(),v=e=>e&&e.getClientRects().length;
    const sb=scene&&scene.querySelector('.go'),pb=party&&party.querySelector('button');
    if(sb)return ['scene',q(sb).left+20,q(sb).top+15,scene.querySelector('p').textContent];if(pb)return ['party',q(pb).left+20,q(pb).top+15,party.innerText];
    if(war)return ['war',0,0,'']; const h=nuHandEl;return [v(h)?'hand':'none',q(h).left+12,q(h).top+4,(v(nuCard)?nuCard.innerText:guideBar.innerText).replace(/\\n/g,' | ')]""")
    if r is None or isinstance(r,dict): print('ERR',r,g.err); break
    key=(r[0],r[3]); 
    if key!=last:
        print(i,r[0],[round(r[1]),round(r[2])],r[3][:170]); same=0
        if n<16 and (i<14 or i%9==0): pic()
    else: same+=1
    last=key
    if r[0]=='war': break
    if r[0]=='none': J("window.__skip+=4000"); 
    else: tap(r[1],r[2])
    if same>40: print('STUCK',J("return [wk,wtab,!!bpv,msg.innerText,win.innerText.slice(0,300),s.crabs,idle(),s.res]")); pic(); break
print('minutes of play',J("return [window.__skip/60000,s.guide&&s.guide.done,s.nu,s.crabs,cap()]"),[x for x in g.err if 'GPU' not in x][:5]); g.close()
from PIL import Image
c=4; w=Image.new('RGB',(c*(W+4),4*(H+4)),'white'); [w.paste(Image.open(f'{a}{i}.png'),(i%c*(W+4),i//c*(H+4))) for i in range(n)]; w.save(a+'.png')

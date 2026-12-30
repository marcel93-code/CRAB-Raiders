# pictures of every hero: python3 heroes.py -> heroes.png (standing, walking, hitting, skill; 1 to 3 stars)
from lib import *
import base64,io
from PIL import Image
g=Game(w=500,h=700); J=g.js; g.step(3,render=False)
J("""window.shotH=(k,n,ry,mv,hit,cast,puff)=>{const N=300,m=heroBody(k,n);m.parent.remove(m);const S=new T.Scene();S.background=new T.Color('#e9d3a0');S.add(new T.HemisphereLight('#fff','#a08a68',.75));const L=new T.DirectionalLight('#fff4dc',.75);L.position.set(3,5,5);S.add(L);S.add(m);if(m.userData.sea){if(puff)m.userData.sea.puff=puff;m.userData.sea.t=3;for(let i=0;i<30;i++)seaPose(m,.03,mv,hit,cast)}m.rotation.y=ry;const C=new T.PerspectiveCamera(30,1,.1,60);C.position.set(0,3.4,10);C.lookAt(0,1.75,0);
const c=document.createElement('canvas');c.width=c.height=N;const pr=R.getPixelRatio(),sz=R.getSize(new T.Vector2());const rt=new T.WebGLRenderTarget(N,N);R.setRenderTarget(rt);R.render(S,C);const px=new Uint8Array(N*N*4);R.readRenderTargetPixels(rt,0,0,N,N,px);R.setRenderTarget(null);const x=c.getContext('2d'),I=x.createImageData(N,N);for(let y=0;y<N;y++)I.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);x.putImageData(I,0,0);return c.toDataURL()}""")
ids=sys.argv[1].split(',') if len(sys.argv)>1 else ['fish','puffer','eel','knight','jelly','octo','hydra']
V=[(1,.5,0,-1,0,0),(1,1.6,1,-1,0,0),(1,.5,0,.5,0,0),(2,.5,0,-1,.5,1),(3,.5,0,-1,0,0),(3,3.6,1,-1,0,0)]
W=Image.new('RGB',(300*len(V),300*len(ids)))
for y,k in enumerate(ids):
    for x,v in enumerate(V):
        r=J("return shotH('%s',%s)"%(k,','.join(map(str,v))))
        if not isinstance(r,str): print(k,r); continue
        W.paste(Image.open(io.BytesIO(base64.b64decode(r.split(',')[1]))).convert('RGB'),(x*300,y*300))
W.save('heroes.png'); print([e for e in g.err if 'GPU' not in e][:5]); g.close()

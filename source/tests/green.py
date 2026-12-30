# placing a building: pictures of the green and red ground on every hill, with and without a wall
from hill import *
from PIL import Image
S=[]
def go(name,c,k='house',w=390,h=700,mv=None,extra=None):
    g=game(c,w,h,True); g.js("s.guide.off=true;s.res={...s.res,wood:900,stone:900,gold:900,sand:900,food:900};s.hl=3;for(const id of ['nutoast'])$(id)&&($(id).style.display='none')")
    g.js("tool='%s';ui()"%k); g.step(60)
    if mv: g.js("bpv.x=%s;bpv.z=%s;spotDraw()"%mv); g.step(4)
    if extra: g.js(extra); g.step(4)
    print(name,g.js("return [bpv&&[bpv.k,bpv.x.toFixed(1),bpv.z.toFixed(1),spotWhy(bpv.k,bpv.x,bpv.z)],placeBar.innerText.replace(/\\n+/g,' | '),FG.ok&&FG.ok.reduce((a,b)=>a+b),redMat.color.getHexString()]"),[e for e in g.err if 'GPU' not in e][:3],flush=True); g.page('g_%s.png'%name); S.append('g_%s.png'%name); g.close()
if __name__=='__main__':
    go('harbour',city(0,1)); go('red',city(0,1),mv=(0,-19.3)); go('poor',city(0,1),extra='s.res.wood=0;spotDraw()'); go('move',city(0,1),extra="tool=null;moving=s.huts[0];ui()"); go('forest',city(1,2)); go('gold',city(2,3)); go('free',city(0,0),'fish')
    W=Image.new('RGB',(len(S)*394,700),'white'); [W.paste(Image.open(f),(i*394,0)) for i,f in enumerate(S)]; W.save('green.png')

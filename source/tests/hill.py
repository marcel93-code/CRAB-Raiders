from lib import *
import re
C0=re.search(r'CITY0="(.*)"\n',open('wall.py').read()).group(1).replace("9]}","9,10,11,12,13,14]}").replace("map:3","map:4")
H0=[('house',-6,-4),('wood',6,-5),('archery',-6,3),('smith',6.5,2),('house',0,-7),('store',-1,6.5)]
pos=[(3,-6),(-17,-40),(42.9,-16.9)]
def city(i,lv=0,hl=2,huts=H0,extra=''):
    x,z=pos[i]; h='['+','.join("{k:'%s',x:%s,z:%s,l:%d,n:0}"%(k,x+a,z+b,1+j%2) for j,(k,a,b) in enumerate(huts))+']'
    c=re.sub(r"hub:\[3,-3\],huts:\[.*?\],crabs","hub:[%s,%s],huts:%s,crabs"%(x,z,h),C0).replace("clevel:2","clevel:2,hl:%d%s%s"%(hl,",wall:{l:%d}"%lv if lv else '',extra)); return c
def game(c,w=900,h=700,touch=False):
    g=Game(w=w,h=h,touch=touch,extra="if(!localStorage.crabcity)localStorage.setItem('crabcity',JSON.stringify("+c+"));"); g.step(30)
    for _ in range(3): g.js("const b=[...document.querySelectorAll('#party button')].pop();b&&b.click()"); g.step(6)
    return g
def bare(g,x,z,zoom=42,yaw=0): g.js("s.guide.off=true;yaw=%f;zoom=%f;cx=%f;cz=%f;look();for(const id of ['top','dock','cams','nutoast'])$(id)&&($(id).style.display='none');fab.style.visibility='hidden'"%(yaw,zoom,x,z)); g.step(12); g.js("nutoast.style.display='none'")
if __name__=='__main__':
    from PIL import Image
    W=Image.new('RGB',(3*906,2*706),'white')
    for i in range(3):
        for r,lv in enumerate((0,[1,2,3][i])):
            g=game(city(i,lv)); x,z=pos[i]; bare(g,x-(3 if i==2 else 0),z+4,42,[0,0,-1.2][i]); g.page('h.png'); W.paste(Image.open('h.png'),(i*906,r*706)); print(i,lv,g.js("return [s.huts.length,R.info.render.calls,s.wall&&INVS.map(k=>invCap(k))]"),[e for e in g.err if 'GPU' not in e][:3]); g.close()
    W.save('h3.png')

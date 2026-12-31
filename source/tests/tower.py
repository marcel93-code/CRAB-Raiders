# towers that match their wall, tapped with a real finger, and the wall decorations: python3 tower.py phone
from hill import *
from PIL import Image
P=[]
def pic(g): g.step(3); g.page('t.png'); P.append(Image.open('t.png').convert('RGB'))
def finger(g,i,up=1.2):
    # the point on the screen where you SEE the piece
    q=g.js("const h=s.huts[%d],m=meshes[%d];const v=new T.Vector3(h.x,m.position.y+%f,h.z).project(cam),r=cv.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]"%(i,i+1,up)); g.p.touchscreen.tap(*q); g.step(6)
def btn(g,sel,txt): r=g.js("const b=[...document.querySelectorAll('%s button')].find(b=>b.textContent.startsWith('%s')&&b.offsetWidth);if(!b)return 'NO BUTTON %s';b.click();return b.textContent"%(sel,txt,txt)); g.step(8); return r
def err(g): return [e for e in g.err if 'GPU' not in e and 'ERR_FAILED' not in e][:4]
def look(g,i,z=22): g.js("const h=s.huts[%d];zoom=%d;cx=h.x;cz=h.z;look();s.guide.off=true;s.lbx=1"%(i,z)); g.step(6)
FREE=",{k:'sandwall',x:%d,z:%d,l:1,n:0}"
base=lambda k,x0,z0: ''.join(",{k:'%s',x:%d,z:%d,l:1,n:0}"%(k,x0+2*i,z0) for i in range(5))
c=city(0,0).replace("],crabs",base('sandwall',-6,10)+base('wall',-6,14)+",{k:'tower',x:-8,z:10,l:1,n:0}],crabs")
g=game(c,390,740,True); n=g.js("return s.huts.length"); w=g.js("return s.huts.findIndex(h=>h.k==='sandwall')"); st=g.js("return s.huts.findIndex(h=>h.k==='wall')")
g.js("Object.assign(s.res,{wood:900,stone:900,gold:400})"); look(g,w+2); finger(g,w+2); print('tap wood wall:',g.js("return [wk,sel&&sel.k,[...$('msg').querySelectorAll('button')].map(b=>b.textContent)]")); pic(g)
print(btn(g,'#msg','Make a tower'),g.js("return s.huts[%d].k"%(w+2))); g.js("closeWin()"); g.step(10); pic(g)
finger(g,st+2); print(btn(g,'#msg','Make a tower'),g.js("return s.huts[%d].k"%(st+2)))
g.js("s.res.stone=0;select(s.huts[%d].x,s.huts[%d].z)"%(st+4,st+4)); print(btn(g,'#msg','Make a tower'),'| not enough:',g.js("return [s.huts[%d].k,document.querySelector('#msg .wnote')?.textContent]"%(st+4))); g.js("s.res.stone=900;closeWin()")
# the tower tool: tapped onto a wall
g.js("wtab='war';openWin('freewall')"); g.step(3); pic(g); print(btn(g,'#win .card:last-of-type','Build') , g.js("return [tool,bpv&&bpv.k]"))
g.step(10); finger(g,w); print('tool on wood:',g.js("return [bpv.k,placeBar.innerText]")); finger(g,st); print('tool on stone:',g.js("return [bpv.k,placeBar.innerText]")); pic(g); print(btn(g,'#placebar','Build here'),g.js("return [s.huts[%d].k,tool,bpv]"%st)); 
# gate and back keeps its kind
g.js("select(s.huts[%d].x,s.huts[%d].z)"%(w+4,w+4)); btn(g,'#msg','Small gate'); btn(g,'#msg','Close the gate'); print('gate closed again:',g.js("return s.huts[%d].k"%(w+4))); g.js("closeWin()"); look(g,w+2,20); pic(g)
# decorations
g.js("wtab='look';openWin('build')"); g.step(3); pic(g); r0=g.js("return [s.res.wood,s.res.stone,s.res.gold]"); print(g.js("const c=[...win.querySelectorAll('.card')].find(c=>c.querySelector('b').textContent.startsWith('Banners'));c.querySelector('button').click();return wdMode")); g.step(4)
finger(g,w+1); finger(g,st+1); print('banners',g.js("return [s.huts[%d].deco,s.huts[%d].deco,s.res.wood]"%(w+1,st+1)),r0); finger(g,st+1); print('taken off',g.js("return [s.huts[%d].deco,s.res.wood]"%(st+1))); print(btn(g,'#wdbar','All walls'),g.js("return s.huts.filter(h=>h.deco).length")); pic(g); btn(g,'#wdbar','Done'); print('mode',g.js("return [wdMode,s.huts.length===%d]"%n),err(g)); g.close()
# castle wall
for l in (1,2,3):
    g=game(city(0,l),390,740,True); g.js("Object.assign(s.res,{wood:3000,stone:3000,gold:3000})"); i=g.js("return s.huts.map((h,i)=>[h,i]).filter(([h])=>h.ring!==undefined&&!h.tw&&h.k!=='gatewall').sort((a,b)=>b[0].z-a[0].z)[4][1]")
    look(g,i,24); r=g.js("return s.huts[%d].ring"%i); finger(g,i,.8); print(l,'tap castle wall',r,g.js("return [wk,rgPick,win.querySelector('.card').innerText.replace(/\\n/g,' | ')]")); 
    if l==1: pic(g)
    cap=g.js("return INVS.map(invCap)"); print(btn(g,'#win','Build tower'),g.js("return [s.wall,s.huts.length,INVS.map(invCap)]"),cap); g.js("wdStart('banner')"); g.step(4); btn(g,'#wdbar','All walls'); g.js("wdMode='iron';wdDraw()"); btn(g,'#wdbar','All walls'); btn(g,'#wdbar','Done'); k=g.js("return s.huts.findIndex(h=>h.ring===s.wall.t[0])"); look(g,k,24); g.step(30); pic(g)
    if l==1: g.js("s.hl=5;rgBuild()"); g.step(120); print('upgraded',g.js("return [s.wall.l,s.wall.t,Object.keys(s.wall.d).length,s.wall.iron.length]"))
    g.js("save()"); g.p.reload(); g.step(20); print('after reload',g.js("return [s.wall.t,s.huts.filter(h=>h.tw).length,s.huts.filter(h=>h.deco).length,s.huts.filter(h=>h.iron).length]"),err(g))
    if l==3: g.js("defending=true;testing=false;begin();"); g.step(4); print('raid',g.js("return war?[war.defend,war.st.filter(o=>o.ring&&o.d>0).length]:null"),err(g))
    g.close()
W=Image.new('RGB',(394*5,744*2),'white')
for i,p in enumerate(P[:10]): W.paste(p,((i%5)*394,(i//5)*744))
W.save('TW.png'); print(len(P))

# a finger on a rock: the mine is offered, built, opened and moved; nothing can stand in the way
from hill import *
g=game(city(0,1),390,700,True); J=g.js; J("s.guide.off=true;s.hl=2;for(const r in s.res)s.res[r]=3000;s.crabs=20"); 
def tap(x,z,dy=.5):
    J("cx=%s;cz=%s;zoom=26;look()"%(x,z+4)); g.step(2); p=J("const v=new T.Vector3(%s,H(%s,%s)+%s,%s).project(cam),q=cv.getBoundingClientRect();return [q.left+(v.x+1)/2*q.width,q.top+(1-v.y)/2*q.height]"%(x,x,z,dy,z)); g.p.touchscreen.tap(*p); g.step(3)
S=J("return [ROCKS,GOLDS]")
tap(*S[0][1][:2]); print('tap a rock:',J("return [bpv&&[bpv.k,bpv.x,bpv.z],mineRings.filter(m=>m.visible).length,placeBar.innerText.replace(/\\n+/g,' | ')]")); g.page('r0.png')
tap(*S[0][0][:2]); print('tap another rock:',J("return bpv&&[bpv.k,bpv.x,bpv.z]"))
b=J("const q=[...placeBar.querySelectorAll('button')].pop().getBoundingClientRect();return [q.left+20,q.top+15]"); g.p.touchscreen.tap(*b); g.step(3); print('built:',J("const h=s.huts[s.huts.length-1];return [h.k,h.x,h.z,!!h.build,s.res.wood,bpv]"))
J("const h=s.huts[s.huts.length-1];delete h.build;h.n=2"); g.step(5); 
for _ in range(3): J("const b=[...document.querySelectorAll('#party button')].pop();b&&b.click()"); g.step(3)
tap(*S[0][0][:2]); print('tap the mine:',J("return [wk,sel&&sel.k,win.innerText.replace(/\\n+/g,' | ').slice(0,260)]")); g.page('r1.png')
J("closeWin();sel=null;moving=s.huts[s.huts.length-1];ui()"); g.step(3); tap(*S[0][1][:2]); J("[...placeBar.querySelectorAll('button')].pop().click()"); g.step(4); print('moved:',J("const h=s.huts.find(h=>h.k==='stone');return [h.x,h.z,moving,bpv,s.huts.length,meshes.length]"))
print('in front of a mine:',J("return [spotWhy('house',4,-24),spotWhy('house',-38,12),spotWhy('wood',-38,20-7)]"))
J("for(let i=0;i<3;i++){const [a,b]=ROCKS[i];if(!mineAt('stone',a,b)){s.huts.push({k:'stone',x:a,z:b,n:0,l:1});place('stone',a,b)}}tool='stone';ui()"); g.step(3); print('all taken:',J("return placeBar.innerText.replace(/\\n+/g,' | ')")); J("spotCancel()")
g.step(200,render=False); print('workers inside',J("return crew.filter(c=>c.hut&&c.hut.k==='stone').map(c=>[c.p,Math.hypot(c.m.position.x-c.hut.x,c.m.position.z-c.hut.z).toFixed(1)])"),[e for e in g.err if 'GPU' not in e][:3]); g.close()

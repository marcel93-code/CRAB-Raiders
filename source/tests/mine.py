# mines at every level, forests, and the wood line: pictures and checks
from hill import *
from PIL import Image
c=city(0,1); g=game(c,700,600); J=g.js; print('errors',[e for e in g.err if 'GPU' not in e][:3]); 
print(J("return [s.eco,s.res,s.huts.filter(h=>h.ring===undefined).map(h=>h.k+':'+h.x+','+h.z),TREES.length,TREES.filter(t=>t.m).length]"))
J("s.crabs=80;for(const k of ['stone','gold'])mineSites(k).forEach(([a,b])=>{if(!mineAt(k,a,b)){s.huts.push({k,x:a,z:b,n:2,l:1});place(k,a,b)}});s.guide.off=true")
W=Image.new('RGB',(5*704,2*604),'white')
for l in range(1,6):
    for r,k in enumerate(('stone','gold')):
        J("s.huts.forEach(h=>{if(mineK(h.k)){h.l=%d;h.n=%d}})"%(l,2*l)); a=J("const q=mineSites('%s')[%d];return q"%(k,1)); bare(g,a[0],a[1]+.5,13); g.step(260 if l==5 else 60,render=False); g.page('q.png'); W.paste(Image.open('q.png'),((l-1)*704,r*604))
W.resize((W.width*2//3,W.height*2//3)).save('mines.png'); print([e for e in g.err if 'GPU' not in e][:3], J("return R.info.render.calls")); g.close()

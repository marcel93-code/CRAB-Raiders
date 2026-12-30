# old cities move up: nothing lost, walls paid back, nothing on top of each other
from hill import *; from cityfn import CITY
OLD=re.search(r'CITY0="(.*)"\n',open('wall.py').read()).group(1)
W="{k:'sandwall',x:-4,z:0,l:1,n:0},{k:'wall',x:-4,z:2,l:3,n:0,iron:1},{k:'tower',x:-4,z:4,l:2,n:0},{k:'gatewall',x:-4,z:6,l:1,n:0,gp:0,small:1}"
flat=re.sub(r"hub:\[3,-3\]","hub:[-22,-8]",OLD).replace("{k:'wood',x:12,z:6,l:1,n:1}","{k:'wood',x:-26,z:-14,l:2,n:1},{k:'house',x:-28,z:-6,l:1,n:0},"+W)
for name,c,f in (('big city',CITY,0),('small on Harbour Hill',OLD,0),('flat ground with walls',flat,1)):
    js="const o=JSON.parse(localStorage.crabcity_before_hills);"
    g=Game(w=900,h=700,extra="if(!localStorage.crabcity)localStorage.setItem('crabcity',JSON.stringify("+c+"));"); g.step(40); g.p.wait_for_timeout(900); g.step(20); J=g.js
    print(name,'|',J(js+"""const f=h=>/(wall|tower)$/.test(h.k),A=o.huts.filter(h=>!f(h)),B2=s.huts.filter(h=>!f(h)),key=l=>l.map(h=>h.k+h.l+(h.n||0)).sort().join();let near=99,bad=[];for(const a of s.huts)for(const b of s.huts)if(a!==b)near=Math.min(near,Math.hypot(a.x-b.x,a.z-b.z));
for(const h of B2)if(tooSteep(h.x,h.z,'house')&&!COASTAL(h.k)||rampWay(h.x,h.z)||rimAt(h.x,h.z)||Math.hypot(h.x-s.hub[0],h.z-s.hub[1])<4)bad.push(h.k);
return {hill:rgHill()&&rgHill().n,buildings:[A.length,B2.length,key(A)===key(B2)],onHill:B2.filter(h=>hillOf(h.x,h.z)).length,near:+near.toFixed(1),bad,crabs:[o.crabs,s.crabs],army:JSON.stringify(o.army)===JSON.stringify(s.army),diff:Object.fromEntries(Object.keys(s.res).map(r=>[r,Math.round((s.res[r]||0)-(o.res[r]||0))])),level:[o.clevel,s.clevel],map:s.map}"""))
    print('   message:',J("return party&&party.innerText.replace(/\\n+/g,' / ')")); 
    for _ in range(4): J("const b=[...document.querySelectorAll('#party button')].pop();b&&b.click()"); g.step(6)
    x,z=J("return s.hub"); bare(g,x,z+4,44); g.page('m%d.png'%['big city','small on Harbour Hill','flat ground with walls'].index(name))
    g.p.reload(); g.step(30); print('   again after reload:',J("return [s.map,party&&party.innerText.slice(0,20),s.huts.length]"),[e for e in g.err if 'GPU' not in e and 'FAILED' not in e][:3]); g.close()

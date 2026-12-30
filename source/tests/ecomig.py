# old cities with sand and many quarries: changed over once, everything paid back
from hill import *; from cityfn import CITY
OLD=re.search(r'CITY0="(.*)"\n',open('wall.py').read()).group(1)
MANY=city(0,2,3,H0+[('stone',-9,8.5),('stone',-6,10),('stone',8,12),('stone',12,10),('stone',5,-17),('gold',14,-13),('gold',10,-19),('gold',-20,-1),('gold',-12,-12),('sand',9,9)],",spec:{sand:2,wood:1}")
MANY=re.sub(r"(k:'(?:stone|gold|sand|wood)'[^}]*)n:0",r"\1n:1",MANY)
MANY=re.sub(r"sand:0","sand:222",MANY)
for name,c in (('big city',CITY),('small',OLD),('many mines',MANY)):
    g=Game(w=900,h=700,extra="if(!localStorage.crabcity)localStorage.setItem('crabcity',JSON.stringify("+c+"));"); g.step(40); g.p.wait_for_timeout(1000); g.step(20); J=g.js
    print(name,'|',J("""const o=JSON.parse(localStorage.crabcity_before_mines),cnt=l=>{const c={};for(const h of l)if(h.ring===undefined)c[h.k]=(c[h.k]||0)+1;return c},A=cnt(o.huts),B2=cnt(s.huts),d={};for(const k of new Set([...Object.keys(A),...Object.keys(B2)]))if((A[k]||0)!==(B2[k]||0))d[k]=[A[k]||0,B2[k]||0];const mines=s.huts.filter(h=>mineK(h.k));
return {changed:d,before:o.res,after:Object.fromEntries(Object.entries(s.res).map(([r,n])=>[r,Math.floor(n)])),mines:mines.map(h=>[h.k,h.l,h.n+'/'+slotsOf(h),!!mineSite(h.k,h.x,h.z)].join(' ')),workersBefore:o.huts.reduce((a,h)=>a+(mineK(h.k)?h.n||0:0),0),workersAfter:mines.reduce((a,h)=>a+(h.n||0),0),crabs:[o.crabs,s.crabs],army:JSON.stringify(o.army)===JSON.stringify(s.army),spec:s.spec,eco:s.eco,sand:JSON.stringify(s).includes('"sand"')}"""))
    print('   ',[J("return party&&party.innerText.replace(/\\n+/g,' / ')")]); 
    for _ in range(5):
        J("const b=[...document.querySelectorAll('#party button')].pop();b&&b.click()"); g.step(6); t=J("return party&&party.innerText.replace(/\\n+/g,' / ')"); t and print('   ',t)
    x,z=J("return s.hub"); bare(g,x,z+4,60); g.page('em_%s.png'%name.split()[0]); r=J("save();return JSON.stringify(s.res)"); g.p.reload(); g.step(30); print('    reload: same city',J("return [s.eco,s.huts.length]"),[e for e in g.err if 'GPU' not in e and 'FAILED' not in e][:3]); g.close()

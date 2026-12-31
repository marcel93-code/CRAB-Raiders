# hero falls in hero view, bow rings, walls through the woods, crabs that pull carts: python3 fix4.py
from lib import *
g=Game(w=390,h=740,touch=True); J=g.js; g.step(3,render=False); n=[0]
def pic(): g.step(2); g.page('f_%d.png'%n[0]); n[0]+=1
J("scene&&scene.remove();scene=null;s.intro=1;s.hub=[3,-3];s.sea=1;s.chest=new Date().toDateString();s.guide={done:[],off:true};s.stars={fish:1,hydra:1};s.res={wood:400,food:400,stone:400,gold:400};s.clevel=2;s.told=1;s.crabs=8;place('hub',3,-3);for(const [k,x,z,l,m] of [['altar',9,2,1,0],['house',4,6,1,0],['wood',-3,4,1,2],['stone',30,12,3,2]]){s.huts.push({k,x,z,n:m,l});place(k,x,z)}save()"); g.step(60)
J("zoom=12;const c=carts.find(c=>c.visible);cx=c.position.x;cz=c.position.z+2;look()"); pic(); print('carts',J("return carts.filter(c=>c.visible).map(c=>[c.h.k,c.load.visible,c.food.visible,c.crab.legs.length])"))
g.step(400,render=False); J("const c=carts.find(c=>c.visible);cx=c.position.x;cz=c.position.z+2;look()"); pic(); print('later',J("return carts.filter(c=>c.visible).map(c=>[c.h.k,c.load.visible,c.food.visible])"))
# a wall right through the forest at [-14,9]
J("zoom=24;cx=-14;cz=11;look()"); pic()
print('cells',J("return [-20,-18,-16,-14,-12,-10,-8].map(x=>cellState('sandwall',x,10).bad||'ok')"), 'house',J("return cellState('house',-14,10).bad||spotWhy('house',-14,10)"), 'tower',J("return spotWhy('sandtower',-14,10)"), 'quarry rock',J("return cellState('sandwall',34,10).bad"))
J("tool='sandwall';draft={k:'sandwall',stretches:[[-20,-18,-16,-14,-12,-10,-8].map(x=>[x,10])]};showDraft()"); g.step(5); pic(); print('hidden while drawing',J("return [TREES.filter(t=>t.hid).length,BUSHES.filter(t=>t.hid).length]"))
J("buildDraft()"); g.step(5); J("tool=null;draft=null;showDraft();for(const h of s.huts)if(h.build)h.build=Date.now()-1;closeWin()"); g.step(40); J("zoom=24;cx=-14;cz=11;look()"); pic(); print('built',J("return [s.huts.filter(isW).length,TREES.filter(t=>t.hid).length]"))
J("for(let i=s.huts.length-1;i>=0;i--)if(isW(s.huts[i])){sc.remove(meshes[i+1]);meshes.splice(i+1,1);s.huts.splice(i,1)}"); g.step(5); print('after removing',J("return [TREES.filter(t=>t.hid).length,BUSHES.filter(t=>t.hid).length]"))
# the hero falls while you play him, and the battle goes on to its end
for k in ('fish','hydra'):
    J("pickHero('%s');f2Skill=2;f2Style='aggressive'"%k); battle(g,25,0); J("war.sel='all';command('follow');camSet('hero')"); g.step(60,render=False); 
    J("window.__fol=squads().map(k=>war.groups['m'+k]?.fol||war.groups['m'+k]?.order);const u=war.god;hurt(u,1e6,war.foes[0])"); g.step(12); pic(); print(k,J("return [war.god,camView(),war.over,__fol,squads().map(k=>war.groups['m'+k]?.order),$('msg').textContent,war.dead.some(u=>u.god)]"))
    g.step(200); pic(); 
    for i in range(400):
        g.step(20,render=False)
        if J("return war.over"): break
    print('end',J("return [war.over,war.won,Math.round(war.time),living(false).length,living(true).length]")); J("result.style.display='none';leave()")
battle(g,25,0); J("war.sel=squads().find(k=>kindOf(k)==='archery');war.over2=true;warUI()"); g.step(4); pic(); print('bow',J("return [farOf(living(false,'archery')[0]),bowRings.filter(m=>m.visible).length]"))
print([e for e in g.err if 'GPU' not in e][:5]); g.close()

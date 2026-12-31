from crash5 import *
def mem(g): return g.js("return [R.info.memory.geometries,R.info.memory.textures,R.info.programs&&R.info.programs.length,sc.children.length,sc2.children.length,extraSc.children.length,Math.round((performance.memory||{usedJSHeapSize:0}).usedJSHeapSize/1e6)]")
g=game(city(0,1),390,740,True)
g.js("s.guide.off=true;s.sea=1;s.wall.t=[2,6];s.wall.d={1:'banner',5:'torch'};s.wall.iron=[1];rgKey='';rgRedo();s.army={archery:12,smith:10};s.res.gold=900"); g.step(10)
print('start',mem(g))
for hero in ['fish','puffer','eel','octo','hydra','jelly','none']:
  for mode in ['command','heroview','fallen']:
    if hero=='none' and mode!='command': continue
    g.err.clear(); g.js("parties.length=0;s.stars={fish:1,puffer:2,eel:3,octo:3,hydra:3,jelly:3};s.knightMet=0;s.clevel=5;s.told=5;s.army={archery:12,smith:10};s.crabs=40;%s;save();closeWin()"%("pickHero('%s')"%hero if hero!='none' else "s.stars={};s.champ='sea'"))
    g.js("defending=false;testing=false;enter();if(!war.f2)begin()"); g.step(2,render=False); g.js("startBattle()"); g.step(100,render=False)
    if mode!='command': g.js("war.view!==undefined;try{setView&&setView('hero')}catch(e){};try{f2Hero&&f2Hero(true)}catch(e){}"); g.step(20,render=False)
    if mode=='fallen': g.js("if(war.hero)war.hero.hp=0"); g.step(20,render=False)
    r=g.js("const w=war,v=[w.over2,!!w.hero,w.hero&&w.hero.hp];for(const u of w.foes)u.hp=0;return v"); g.step(40,render=False); g.step(3)
    o=g.js("return [war&&war.over,war&&war.won,s.clevel,[...result.querySelectorAll('button')].map(b=>b.textContent)]")
    g.js("const b=[...result.querySelectorAll('button')].find(b=>/city/.test(b.textContent));b&&b.click()"); g.step(10); 
    print(hero,mode,r,o,g.js("return [!!war,!!party,!!scene]"),mem(g),errs(g)[:2])
    for _ in range(12): g.js("const b=[...document.querySelectorAll('#party button,.scene button,#scene button')].pop();b&&b.click();if(jo)joustClose();if(scene)scene.remove(),scene=null"); g.step(2,render=False)
g.close()

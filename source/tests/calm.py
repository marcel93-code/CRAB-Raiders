# menus, temple, knight joust, automatic skills: python3 calm.py phone|wide
from lib import *
a=sys.argv[1] if len(sys.argv)>1 else 'phone'; W,H=(390,740) if a=='phone' else (780,360)
g=Game(w=W,h=H,touch=True); J=g.js; g.step(3,render=False); n=[0]
def pic(): g.step(2); g.page('c_%s%d.png'%(a,n[0])); n[0]+=1
def talk():
    for i in range(12): J("const b=scene&&scene.querySelector('.go');b&&b.click()"); g.step(3)
J("scene&&scene.remove();scene=null;s.intro=1;s.hub=[3,-3];s.sea=1;s.chest=new Date().toDateString();s.guide={done:[],off:true};s.shards=17;s.stars={fish:1,eel:2,octo:1};s.army={smith:8,archery:8,stable:3};place('hub',3,-3);for(const [k,x,z] of [['altar',9,2],['house',4,6],['wood',-3,4]]){s.huts.push({k,x,z,n:0,l:1});place(k,x,z)}save()"); g.step(20)
J("zoom=13;cx=9;cz=4;look()"); g.step(3); J("zoom=11;look()"); pic()
print('temple', J("const m=meshes[1];let t=0,c=0;m.traverse(o=>{if(o.isMesh){c++;t+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}});return [c,Math.round(t)]"))
J("zoom=21;cx=5;cz=2;look();fab.click()"); pic(); J("document.querySelector('#fan-castle').click()"); pic(); print('tabs',J("return [...win.querySelectorAll('.wtabs button')].map(b=>b.textContent)")); J("[...win.querySelectorAll('.wtabs button')].pop().click()"); pic(); J("document.querySelector('#fan-tasks').click()"); g.step(2); pic(); J("document.querySelector('#fan-battle').click()"); g.step(2); pic(); J("document.querySelector('#fan-build').click()"); g.step(2); pic(); J("closeWin();openShards()"); pic(); J("altarBox.style.display='none'")
# the knight
J("s.clevel=6;s.told=5;s.knightMet=0"); g.step(3); g.p.wait_for_timeout(900); g.step(4); print('knight talk',J("return scene&&scene.querySelector('p').textContent")); pic(); talk(); print('joust',J("return [!!jo,jo&&jo.knight,joBox.innerText]")); g.p.wait_for_timeout(400); pic()
J("jo.iHit=false;jo.theyHit=true;jo.atk=jo.def=jo.foeAtk=jo.foeDef=0;jo.round=1;joResult()"); print('lost',J("return joBox.innerText")); J("joBox.querySelector('button').click()"); print('again',J("return [jo.knight,joBox.innerText.slice(0,40)]"))
J("jo.iHit=true;jo.theyHit=false;jo.atk=jo.def=jo.foeAtk=jo.foeDef=0;jo.round=1;joResult()"); print('won',J("return joBox.innerText")); J("joBox.querySelector('button').click()"); g.step(2); talk(); g.step(5); print('after',J("return [s.stars,party&&party.innerText,champ(),s.joust]")); pic(); J("party&&party.querySelector('button').click()")
# automatic skills in Command view, and the explosion
for k in ['fish','puffer','eel','knight','jelly','octo','hydra']:
    J("s.stars={fish:1,'%s':1};pickHero('%s');f2Skill=4;s.heroXp=700;window.__c={};if(!window.__h){window.__h=heroSkill;heroSkill=function(){const r=__h();if(r)__c.skill=(__c.skill||0)+1;return r};window.__k=cast2;cast2=function(k,q){const r=__k(k,q);if(r)__c[k]=(__c[k]||0)+1;return r}}"%(k,k)); battle(g,25,0); J("war.sel='all';command('advance');war.over2=true;war.hOrd={type:'attack',sq:war.foes[0].sq||war.foes[0].k}")
    shot=False
    for t in range(90):
        g.step(10,render=False); J("if(war.time%5<.4&&war.god){const f=war.foes.filter(o=>o.hp>0).sort((a,b)=>dist(war.god,a)-dist(war.god,b))[0];if(f)war.hOrd={type:'attack',sq:f.sq||f.k}}")
        if k=='puffer' and not shot and J("return war.god&&war.god.puffed>war.time&&war.god.puffed-war.time<.5"):
            shot=True; J("war.over2=false;war.hd=11"); g.step(8); pic(); 
            for q in range(30):
                g.step(1,render=False)
                if not J("return war.god.puffed>war.time"): break
            g.step(4); pic(); g.step(12); pic(); J("war.over2=true")
        if J("return war.over"): break
    print(k,J("return [__c,war.stats.heroDmg,Math.round(war.time),war.won]")); J("result.style.display='none';leave()")
print([e for e in g.err if 'GPU' not in e][:5]); g.close()

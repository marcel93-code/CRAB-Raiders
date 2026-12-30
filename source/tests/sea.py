# every hero in real battles: skill, spells, damage and who wins; python3 sea.py [battles]
from lib import *
g=Game(w=390,h=740,touch=True); J=g.js; N=int(sys.argv[1]) if len(sys.argv)>1 else 4
g.step(3,render=False); J("scene&&scene.remove();scene=null;s.intro=1;s.hub=[0,-10];s.guide={done:[],off:true};s.heroXp=700;s.huts.push({k:'altar',x:4,z:-10,n:0,l:1})")
# without a hero nothing may break
battle(g,25,0); J("war.sel='all';command('advance');camSet('hero')"); g.step(300,render=False); print('no hero:',J("return [war.god,camView(),war.mine.length,war.foes.length,rtPanel.innerText.slice(0,60)]"),g.err[:3]); J("leave()")
for k in ['fish','puffer','eel','knight','jelly','octo','hydra']:
    w=0; dmg=0; kills=0; used=0; left=0; down=0; T=0
    for i in range(N):
        J("s.stars={fish:1,'%s':1};pickHero('%s');f2Skill=4;f2Style=['defensive','aggressive','tactical','cavalry'][%d]"%(k,k,i%4)); battle(g,25,i%6)
        J("camSet('hero');war.sel='all';command('advance');window.__sk=0")
        for t in range(120):
            J("""const u=war.god;if(u&&u.hp>0){const f=war.foes.filter(o=>o.hp>0).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(f){const d=dist(u,f);war.over2=true;war.hOrd=u.r>5&&d<5?null:{type:'attack',sq:f.sq||f.k};
              if(d<(u.champ?5:15)&&u.champ&&heroSkill())window.__sk++;war.aim={x:f.m.position.x,z:f.m.position.z};cast2('fireball',true);if(!u.champ&&war.energy>=60)cast2('meteor',true)}}if(war.time%6<.6){war.sel='all';command('advance')}""")
            g.step(15,render=False)
            if t==22 and i==0: J("war.over2=false;war.hd=11"); J("const u=war.god;if(u&&u.champ){u.cool=0;heroSkill()}"); g.step(8,render=False); g.step(1); g.page('b_%s.png'%k); J("war.over2=true")
            if J("return war.over"): break
        r=J("return [war.won||living(true).length<living(false).length,war.stats.heroDmg,war.stats.heroKills,window.__sk,living(false).length-living(true).length,war.god?0:1,war.time]"); w+=bool(r[0]);dmg+=r[1];kills+=r[2];used+=r[3];left+=r[4];down+=r[5];T+=r[6]; J("result.style.display='none';leave()")
    print(k,'won',w,'/',N,'dmg',round(dmg/N),'kills',round(kills/N,1),'skill',round(used/N,1),'lead',round(left/N,1),'fell',down,'time',round(T/N),[e for e in g.err if 'GPU' not in e][:2],flush=True)
g.close()

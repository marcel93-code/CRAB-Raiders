# how long the hero lives: alone among enemies, and fighting beside his army. python3 fall.py [battles]
from lib import *
N=int(sys.argv[1]) if len(sys.argv)>1 else 5
g=Game(w=390,h=740,touch=True); J=g.js
g.step(3,render=False); J("scene&&scene.remove();scene=null;s.intro=1;s.hub=[0,-10];s.guide={done:[],off:true};s.sea=1;s.huts.push({k:'altar',x:4,z:-10,n:0,l:1})")
for xp,skill in [(0,2),(700,4),(4000,5)]:
  for k in ['fish','puffer','jelly','hydra']:
    alone=[];fell=0;won=0;hp=[];T=[]
    for i in range(N):
        J("s.heroXp=%d;s.stars={fish:1,'%s':1};pickHero('%s');s.autoSkill=1;f2Skill=%d;f2Style=['aggressive','defensive','tactical','cavalry','archer'][%d]"%(xp,k,k,skill,i%5))
        for solo in (1,0):
            battle(g,25,i%6)
            if solo: J("for(const u of war.mine)if(!u.god){u.stun=1e9;u.m.position.z=20}const p=war.god.m.position;p.x=0;p.z=0;war.foes.forEach((o,i)=>{o.m.position.x=(i%7-3)*1.5;o.m.position.z=-3-Math.floor(i/7)*1.5})")
            else: J("war.sel='all';command('advance')")
            J("war.over2=true;war.view='army'")
            for t in range(200):
                J("const u=war.god;if(u&&war.time%2<.35){const f=war.foes.filter(o=>o.hp>0).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(f)war.hOrd={type:'attack',sq:f.sq||f.k}}if(!SOLO&&war.time%6<.35){war.sel='all';command('advance')}if(u){window.__q=war.time;window.__h=u.hp/u.max}else window.__h=0".replace('SOLO',str(solo)))
                g.step(10,render=False)
                if J("return war.over||(%d&&!war.god)"%solo): break
            r=J("return [__q,__h,!!war.won||living(true).length<living(false).length,war.god?1:0,war.time]")
            if solo: alone.append(round(r[0],1))
            else: fell+=0 if r[3] else 1; hp.append(round(r[1],2)); won+=bool(r[2]); T.append(round(r[4]))
            J("result.style.display='none';leave()")
    print('xp',xp,'skill',skill,k,'alone s',alone,'| army: fell',fell,'/',N,'hp left',hp,'won',won,'time',T,[e for e in g.err if 'GPU' not in e][:2],flush=True)
g.close()

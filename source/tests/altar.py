# the altar window, the screens before a battle and old cities: python3 altar.py phone|wide|desk
from lib import *
a=sys.argv[1] if len(sys.argv)>1 else 'phone'; W,H,T={'phone':(390,740,True),'wide':(780,360,True),'desk':(1280,760,False)}[a]
g=Game(w=W,h=H,touch=T); J=g.js; g.step(3,render=False)
J("scene&&scene.remove();scene=null;s.intro=1;s.hub=[3,-3];s.sea=1;s.chest=new Date().toDateString();s.guide={done:[],off:true};s.shards=17;s.army={smith:8,archery:8,stable:3};place('hub',3,-3);s.huts.push({k:'altar',x:8,z:-3,n:0,l:1});place('altar',8,-3);save()"); g.step(10)
n=0
def pic():
    global n; g.step(2); g.page('a_%s%d.png'%(a,n)); n+=1
def words(): return J("return altarBox.style.display+' '+altarTab+' '+champ()+' '+(s.shards||0)")
J("select(8,-3)"); g.step(3); print(words()); pic()
J("altarBox.querySelector('[data-hero=fish] .wake').click()"); g.step(3); print(words(),J("return !!scene&&scene.querySelector('p').textContent")); pic()
for i in range(9): J("const b=scene&&scene.querySelector('.go');b&&b.click()"); g.step(4)
J("s.told=nowB()-1"); g.step(5); g.p.wait_for_timeout(900); g.step(5); print('second hero talk:',J("return !!scene&&scene.querySelector('p').textContent")); 
for i in range(9): J("const b=scene&&scene.querySelector('.go');b&&b.click()"); g.step(4)
J("openShards()"); g.step(3); pic()
J("select(8,-3)"); g.step(2); J("altarBox.querySelector('.htabs button').click();altarBox.querySelector('[data-hero=hydra] .wake').click()"); print('too expensive:',words(),J("return altarBox.querySelector('.unote')?.textContent")); J("altarBox.querySelector('[data-hero=eel] .wake').click()"); g.step(3); print('eel:',words()); pic()
for i in range(9): J("const b=scene&&scene.querySelector('.go');b&&b.click()"); g.step(4)
g.step(30); pic(); J("party&&party.querySelector('button').click()"); g.step(5)
J("s.stars={fish:2,puffer:1,eel:1,knight:1,jelly:1,octo:1,hydra:3};s.shards=80;altarTab='heroes';altarBox.style.display='';drawAltar();altarBox.scrollTop=900"); pic()
J("altarBox.style.display='none';openWin('scout');win.scrollTop=700"); g.step(3); pic(); J("closeWin();pickHero('octo');enter()"); g.step(5); J("jpTab='hero';jpDraw()"); g.step(5); pic()
J("[...rtPanel.querySelectorAll('.hpick button')].pop().click()"); g.step(3); pic(); print(J("return [heroId(),war.heroM.userData.sea.pose.name]")); J("leave()"); g.step(40); J("zoom=16;cx=s.hub[0];cz=s.hub[1]+4;look()"); J("const p=nxCityHero.position;cx=p.x;cz=p.z+2;zoom=13;look()"); pic()
print([e for e in g.err if 'GPU' not in e][:5])
# old cities keep their hero
for o in ("{hub:[3,-3],huts:[],stars:{knight:2},champ:'knight',clevel:4,guide:{done:[0,1,2,3,4,5,6,7,8,9]}}","{hub:[3,-3],huts:[],clevel:3,god:'zeus',hero:'god',guide:{done:[0,1,2,3,4,5,6,7,8,9]}}","{hub:[3,-3],huts:[],clevel:1,guide:{done:[0,1,2]},nu:{st:4,seen:[]}}"):
    J("Object.assign(s,{stars:undefined,champ:undefined,hero:undefined,god:undefined,nu:undefined});delete s.sea;Object.assign(s,%s);save();broken=true"%o); g.p.reload(); g.step(30,render=False); print('old:',J("return [heroId(),s.stars,s.guide.done,champ(),parties.map(p=>p.title),party&&party.innerText.slice(0,60),guideBar.innerText.slice(0,50)]"))
g.close()

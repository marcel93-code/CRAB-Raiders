def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
rep("['wood','fish','stone','gold','sand','house','store','harbour','altar','school','light']","['wood','fish','stone','gold','sand','house','store','road','well','glass','fountain','statue','harbour','altar','school','light']")
rep("if(menu==='war'&&!tool){const why=breederLock()","if(false){const why=breederLock()")
rep("const cap=()=>5+5*(s.hl||0)","const cap=()=>5+5*(s.hl||0)+4*s.huts.reduce((a,h)=>a+(h.k==='fountain'&&!h.build&&!h.dmg?h.l||1:0),0)")
rep("Math.max(0,coast(h.x)-h.z):6;return (h.path==='a'?1.2:1)","Math.max(0,coast(h.x)-h.z):6;return (h.k==='fish'?1+Math.min(.4,.08*lv(o=>o.k==='well')):1)*(h.k==='glass'?.35:1)*(h.path==='a'?1.2:1)")
rep("const info=h=>{const l=h.l,g=B[h.k].get;","const info=h=>{const l=h.l,g=B[h.k].get;if(B[h.k].info)return B[h.k].info(l);")
rep("c.food=(c.food||0)+10*2**(h.l-1);","c.food=(c.food||0)+10*2**(h.l-1);if(h.l>=2)c.stone=(c.stone||0)+10*h.l;if(h.l>=3)c.sand=(c.sand||0)+5*h.l;",2)
rep("['Special buildings and units',['breeding']],","")
rep("sand:'#f6cf6a',melt:'#f6cf6a',gold:'#ffcf2e'}[h.k]","sand:'#f6cf6a',melt:'#f6cf6a',gold:'#ffcf2e',glass:'#bfe9f2'}[h.k]")
s,n=re.subn(r"line\('Each Crab Rider needs .*?\+'\.'\);",lambda m:"line('Each Crab Rider needs '+price(COST.stable)+'. Training: '+CFG.train.stable+' min. Places used: '+orders.length+'/'+5*lv(o=>o.k==='stable')+'.');",s);assert n==1
rep("const m=meshes[i+1];if(!m||isW(h))return;const lv0=(h.path||'')+h.l;","const m=meshes[i+1];if(!m||isW(h)||m.userData.kk)return;const lv0=(h.path||'')+h.l;")
rep("vp.set(s.hub[0],5.5,s.hub[1]).project(cam);","vp.set(s.hub[0],8+H(s.hub[0],s.hub[1]),s.hub[1]).project(cam);")
rep("vp.set(h.x,3.6,h.z).project(cam);","vp.set(h.x,3.6+H(h.x,h.z),h.z).project(cam);")
rep("h.gp!==undefined&&!h.build&&m.userData.gp!==h.gp","h.gp!==undefined&&!h.small&&!h.build&&m.userData.gp!==h.gp")
rep("}else{c.m.load.visible=false;walk(c.m,[s.hub[0]+Math.cos(i*1.3)*3.2,s.hub[1]+Math.sin(i*1.3)*3.2],dt)}return}","}else{c.m.load.visible=false;stroll(c,i,dt)}return}")
rep("['archery','smith','stable','armory','sandwall','sandtower','wall','tower']","['archery','smith','stable','armory','hospital','sandwall','sandtower','wall','tower']")

# ---- waiting times (b1-timers.js) ----
import re as _re
def _times():
    global s
    def r(a,b):
        global s
        n=s.count(a); assert n>=1,('times',a[:80]); s=s.replace(a,b)
    r("h.build=Date.now()+(k==='light'?18e5:3e4)","h.build=Date.now()+(k==='light'?18e5:buildMs())")
    r("(k==='light'?'30 minutes':'30 seconds')","dur(k==='light'?18e5:buildMs())")
    r("l:1,build:Date.now()+3e4}","l:1,build:Date.now()+buildMs()}")
    r("' is under construction: 30 seconds.'","' is under construction: '+dur(buildMs())+'.'")
    r("h.job={end:Date.now()+6e4*2**(h.l-1)}","h.job={end:Date.now()+upMs(h.l+1)}")
    r("' ('+price(c)+')',()=>{if(!wallish&&busy()","' ('+price(c)+(wallish?'':', '+dur(upMs(h.l+1)))+')',()=>{if(!wallish&&busy()")
    r("wq().push(Date.now()+WTIME)","wq().push(Date.now()+workerMs())")
    r("say('A worker is in training: 5 minutes.')","say('A worker is in training: '+dur(workerMs())+'.')")
    r("'🧑 Train worker (10 food, 5 min)'","'🧑 Train worker (10 food, '+dur(workerMs())+')'")
    s=_re.sub(r"MIN\[([\w.]+)\]\+' min(utes\.)?'",lambda m:"dur(MIN[%s]*6e4)"%m[1]+("+'.'" if m[2] else ''),s)
    r("const rate=h=>","let rate=h=>")
    r("const radius=()=>22+7*(s.hl||0);","const radius=()=>57;")
    r("s.res[r]=Math.floor(s.res[r]*.8);say(","s.res[r]=Math.floor(s.res[r]*.8);s.slowUntil=Date.now()+6e5;say(")
    r("s.slowUntil=now+6e5;save();defUI();say('Raiders plundered your fields. Production is 50% slower for 10 minutes.')","s.slowUntil=now+6e5;const loss=raidLoss();save();defUI();say('Raiders plundered your fields.'+loss+' Production is 50% slower for 10 minutes.')")
    r("s.slowUntil=Date.now()+6e5;back='Raiders struck while you were away. Production is 50% slower for 10 minutes.'","s.slowUntil=Date.now()+6e5;back='Raiders struck while you were away.'+raidLoss()+' Production is 50% slower for 10 minutes.'")
    r("const store=r=>","let store=r=>")
    r("return 'stores +'+200*l+","return 'stores +'+200*l*STORE_F[HL()]+")
    r("const teams=()=>2+Math.floor((s.hl||0)/2),busy=","let teams=()=>2+Math.floor((s.hl||0)/2),busy=")
    r("const hcap=h=>","let hcap=h=>")
    r("'Deep stores (holds 4×)'","'Deep stores (holds twice as long)'")
    r("btn(m,'🏰 Upgrade city hall to level '+(hl+2)+' ('+price(up)+')'","if(s.hallJob)m.append(' City hall is being upgraded: '+dur(s.hallJob.end-Date.now())+' left.');else if(hl<5)btn(m,'🏰 Upgrade city hall to level '+(hl+2)+' ('+price(up)+', '+dur(hallMs(hl))+')'")
    r("if(hl<5)if(s.hallJob)","if(s.hallJob&&hl<5)")
    r("for(const k in up)s.res[k]-=up[k];s.hl=hl+1;say('Your city hall grew. Room for 5 more people.')","if(busy()>=teams())return say('All building teams are busy.');for(const k in up)s.res[k]-=up[k];s.hallJob={end:Date.now()+hallMs(hl)};say('City hall upgrade started: '+dur(hallMs(hl))+'.')")
    r("()=>{if(Object.entries(up).some(","()=>{if(hallNeed())return say(hallNeed());if(Object.entries(up).some(")
    r("else if(hl<5)btn(","else if(hl<5&&(hallNeed()&&m.append(' '+hallNeed()),true))btn(")
    r("if(busy()>=teams())return say('All building teams are busy.');","if(busy()>=teams())return say(busyMsg());")
    r("return say('All '+teams()+' building teams are busy.')","return say(busyMsg())")
    r("return m().append(' All building teams are busy.')","return m().append(' '+busyMsg())")
    r("const wallish=isW(h);\nbtn(","const wallish=isW(h),capped=!wallish&&h.l>=HL()+1;\nbtn(")
    r("()=>{if(!wallish&&busy()>=teams())","()=>{if(capped)return m().append(' Upgrade the city hall to level '+(HL()+2)+' first.');if(!wallish&&busy()>=teams())")
_times()

# the game is now called Crab Raiders (the save keeps its old internal name, so cities carry over)
assert s.count('<title>Castle Shores</title>')==1;s=s.replace('<title>Castle Shores</title>','<title>Crab Raiders</title>')

# pace: new upgrade and hall prices, hourly figures, no extra attacks while away
def _pace():
    global s
    def r(a,b):
        global s
        assert s.count(a)==1,('pace',a[:80],s.count(a)); s=s.replace(a,b)
    r("const c=Object.fromEntries(Object.entries(B[h.k].c).map(([r,v])=>[r,v*2**h.l]));c.food=(c.food||0)+10*2**(h.l-1);if(h.l>=2)c.stone=(c.stone||0)+10*h.l;if(h.l>=3)c.sand=(c.sand||0)+5*h.l;const wallish","const c=paceUp(h);const wallish")
    r("up=Object.fromEntries(Object.entries({wood:100,stone:80,food:60,gold:50}).map(([k,v])=>[k,v*2**hl]));","up=paceHall();")
    r("rate(h)*60:0),0)","rate(h)*3600:0),0)")
    r("line('Per minute (estimates for workers)')","line('Per hour (estimates for workers)')")
    r("s.seen&&Date.now()-s.seen>144e5","false")
_pace()
assert 'h.n?rate(h)*60:0' in s
s=s.replace('h.n?rate(h)*60:0','h.n?rate(h)*3600:0').replace('fish (food) per minute','fish (food) per hour')

assert s.count("'% per trip, holds '+30*l+' '+g")==1
s=s.replace("'% per trip, holds '+30*l+' '+g","'% faster, stores '+FILL[HL()]/3600+' hours of work'")

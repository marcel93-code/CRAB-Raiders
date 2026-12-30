# many quick battles without pictures. usage: ai.py page out jobs...
from lib import *
import multiprocessing as mp
COMP={'mixed':dict(smith=.34,spear=.14,archery=.24,stable=.28),'infantry':dict(smith=.6,spear=.25,archery=.15),'archers':dict(smith=.2,spear=.2,archery=.6),'cavalry':dict(smith=.25,spear=.1,archery=.15,stable=.5),'balanced':dict(smith=.36,spear=.22,archery=.28,stable=.14)}
SIM=r"""
T.MathUtils.generateUUID=()=>'u';for(const n of ['fxBlow','fxCharge','fxFall','fxSweep','fxStep','fxIce','fxDust','fxStick','fxSpark'])eval(n+'=()=>{}');for(const c of ['puff=()=>{}','floater=()=>{}','sfx=()=>{}','animate=mvAnim','save=()=>{}','warUI=()=>{}','say=()=>{}','kkDress=(u,k)=>u'])try{eval(c)}catch(e){(window.NO=window.NO||[]).push(c)}
window.STAT={r:0,o:0,b:0};window.SIM=function(style,skill,comp,policy,map,seed,n){window.__s=seed*7919+11;f2Style=style;f2Skill=skill;f2Size=n;f2Map=map;window.CMP=comp;testing=true;defending=false;if(war&&war.f2){f2Clean();war=null}enter0();
startBattle();war.sel='all';const A0=powOf(living(false)),B0=powOf(living(true));if(!window.KEEP&&war.god){const i=war.mine.indexOf(war.god);war.mine.splice(i,1);sc2.remove(war.god.m);war.god=null}
window.__s=seed*104729+3;const R={style,skill,policy,map,seed,plan:[],log:[],yoyo:0,stuck:0,idle:0,bowMelee:0,bowT:0,walls:0,charges:0,ahead:0,aheadT:0,sq:0,flank:0,back:0,jobs:{},yy:[]};
const ord=F2K;if(policy==='advance')command('advance');else if(policy==='hold'){for(const id of sqIds())if(kindOf(id)==='spear')order(false,id,'form','pike')}
const im=impact;let last={},pos={};const old=impact;impact=function(u,t){const s0=u.stun||0;old(u,t);if(u.foe){R.charges++;if((u.stun||0)>s0&&u.stun>=F2.brace.stun-.01)R.walls++}};
let i=0;for(;i<30*200&&!war.over;i++){fight(1/30);war.dead.length=0;if(policy==='smart'&&i%45===0)SMART();if(i%15)continue;const t=war.time,ids=sqIds(true);if(R.plan[R.plan.length-1]?.[1]!==war.ai.plan)R.plan.push([Math.round(t),war.ai.plan]);
const M=living(false);if(!M.length)break;const front=ids.filter(k=>kindOf(k)!=='archery').map(k=>centre(living(true,k)));
for(const id of ids){const g=war.groups['f'+id],l=living(true,id),c=centre(l),near=l.some(u=>u.near&&u.near.hp>0),key=g.order+'|'+(g.target||'')+'|'+(g.dest?g.dest.map(v=>Math.round(v/4)).join():''),q=last[id]||(last[id]=[]);R.sq+=.5;const jb=war.ai.st?.[id]?.job;if(jb)R.jobs[jb]=(R.jobs[jb]||0)+.5;
const mv=q.length&&q[q.length-1][0]===key;if(!mv){if(q.length>1&&q[q.length-2][0]===key&&key!=='hold||'&&t-q[q.length-2][1]<9){R.yoyo++;R.yy.push(id+' '+Math.round(t)+' '+q[q.length-1][0]+' > '+key)}q.push([key,t]);R.orders=(R.orders||0)+1}
const p=pos[id]||(pos[id]=[c,t]);if(gap(p[0],c)>1.2||near)pos[id]=[c,t];else if(t-p[1]>8&&g.order!=='hold')R.stuck+=.5;let d=1e9;for(const m of M)d=Math.min(d,gap(c,[m.m.position.x,m.m.position.z]));if(!near&&d<5&&t-pos[id][1]>4&&kindOf(id)!=='archery')R.idle+=.5;
if(kindOf(id)==='archery'){for(const u of l){R.bowT+=.5;if(M.some(m=>m.type!=='archer'&&dist(m,u)<2))R.bowMelee+=.5}if(front.length){R.aheadT+=.5;const own=Math.min(...M.map(m=>gap(c,[m.m.position.x,m.m.position.z]))),f=Math.min(...front.map(q2=>Math.min(...M.map(m=>gap(q2,[m.m.position.x,m.m.position.z])))));if(own<f-1.5)R.ahead+=.5}}}}
impact=old;R.routs=war.stats.routs||{own:0,foe:0};R.t=Math.round(war.time);R.margin=+(powOf(living(true))/B0-powOf(living(false))/A0).toFixed(3);R.won=living(true).length>living(false).length;R.over=war.over;R.left=[living(false).length,living(true).length];R.score=+(powOf(living(true))/(powOf(living(true))+powOf(living(false))||1)).toFixed(2);R.log=war.ai.log||[];R.changes=war.ai.changes;result.style.display='none';return R};
// a sensible player: pikes brace against riders, riders hunt archers away from pikes, swords protect the archers, everybody else advances
window.SMART=function(){if(!living(true).length)return;const E=sqIds(true).map(id=>({id,k:kindOf(id),c:centre(living(true,id))}));const B=sqIds().filter(i=>kindOf(i)==='archery').map(i=>centre(living(false,i)));for(const id of sqIds()){const g=war.groups['m'+id],c=centre(living(false,id)),k=kindOf(id);if(g.order==='charge')continue;const rid=E.filter(e=>e.k==='stable').sort((a,b)=>gap(a.c,c)-gap(b.c,c))[0];
if(k==='spear'){if(rid&&gap(rid.c,c)<11){if(g.form!=='pike'||g.order!=='hold'){order(false,id,'form','pike');g.face=Math.atan2(rid.c[0]-c[0],rid.c[1]-c[1]);assign(g)}}else{if(g.form==='pike')g.form='line';if(g.order!=='advance')order(false,id,'advance')}}
else if(k==='stable'){const a=E.filter(e=>e.k!=='spear').sort((a,b)=>gap(a.c,c)-(a.k==='archery'?10:0)-gap(b.c,c)+(b.k==='archery'?10:0))[0];if(a&&war.time>8&&gap(a.c,c)<26&&order(false,id,'charge',a.id))continue;if(g.order!=='advance'&&g.order!=='charge')order(false,id,'advance')}
else if(k==='smith'){const t=B.length&&E.filter(e=>e.k!=='archery'&&B.some(b=>gap(b,e.c)<6)).sort((a,b)=>gap(a.c,c)-gap(b.c,c))[0];if(t&&gap(t.c,c)<14){if(g.target!==t.id)order(false,id,'attack',t.id)}else if(g.order!=='advance')order(false,id,'advance')}else if(g.order!=='advance')order(false,id,'advance')}};
armyCounts=()=>{const n={};let k0,sum=0;for(const k of F2K){n[k]=Math.round((CMP[k]||0)*f2Size);sum+=n[k]}n.smith+=f2Size-sum;return n};
window.enter0=()=>{enter();if(!war||!war.f2)begin()};
"""
def work(a):
    page,jobs,pre=a
    g=Game(page,extra="window.fdKeep=1;window.__s=5;Math.random=()=>(window.__s=window.__s*16807%2147483647)/2147483647;"); g.p.set_default_timeout(0)
    r=g.js("const rr=R.render.bind(R);R.__w=1;R.render=()=>{};s.hub=[0,-10];f2Size=10;testing=true;"+SIM); 
    if r: print('SETUP',r); return []
    if pre: g.js(pre)
    out=[]
    for st,sk,cn,po,m,sd,n in jobs:
        x=g.js(f"return SIM({json.dumps(st)},{sk},{json.dumps(COMP[cn])},{json.dumps(po)},{m},{sd},{n})")
        if not isinstance(x,dict) or x.get('error'): print('ERR',st,sk,cn,str(x)[:300]); break
        x['comp']=cn; out.append(x)
    e=[q for q in g.err if 'GPU' not in q]; g.close()
    if e: print('E',e[:3])
    return out
def run(page,jobs,procs=None,pre=''):
    k=procs or max(1,mp.cpu_count()); 
    with mp.Pool(k) as p: return sum(p.map(work,[(page,jobs[i::k],pre) for i in range(k)]),[])
def table(rs,key):
    G={}
    for r in rs: G.setdefault(tuple(r[k] for k in key),[]).append(r)
    for k,l in sorted(G.items(),key=str):
        n=len(l); S=lambda f:sum(r.get(f) or 0 for r in l)
        print(f"{' '.join(map(str,k)):34} n{n:3} aiwin {sum(r['won'] for r in l)/n:4.0%} margin {S('margin')/n:+.2f} t {S('t')/n:4.0f} ord/sq/min {S('orders')/max(1,S('sq'))*60:4.1f} yoyo {S('yoyo')/n:4.1f} stuck {S('stuck')/n:4.1f} idle {S('idle')/n:4.1f} bowMelee {S('bowMelee')/max(1,S('bowT')):4.0%} ahead {S('ahead')/max(1,S('aheadT')):4.0%} walls {S('walls')}/{S('charges')} unfinished {sum(not r['over'] for r in l)}")

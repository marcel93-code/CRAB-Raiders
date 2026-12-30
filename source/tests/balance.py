from ai import *
import statistics as S,sys
NEW=HERE+'/../../index.html'
ST=['aggressive','defensive','tactical','cavalry','archer']
def m(page,sk,pre='',N=1,pols=('smart','advance')):
    J=[(st,sk,'balanced',p,mm,sd+10*i+100*k,40) for k in range(N) for p in pols for i,st in enumerate(ST) for mm,sd in ((0,1),(1,2),(2,3),(3,4),(4,5),(5,6))]
    rs=run(page,J,pre="for(const k in F2.styles)delete F2.styles[k].mix;"+pre); a=[r['margin'] for r in rs]
    print(f"skill {sk} AI margin {S.mean(a):+.3f} ±{S.stdev(a)/len(a)**.5:.3f} you win {1-sum(r['won'] for r in rs)/len(rs):.0%} time {S.mean(r['t'] for r in rs):.0f}s routs you/enemy {S.mean(r['routs']['own'] for r in rs):.1f}/{S.mean(r['routs']['foe'] for r in rs):.1f} unfinished {sum(not r['over'] for r in rs)} | {page[-10:]} {pre[:80]}",flush=True)
if __name__=='__main__':
    for sk in map(int,sys.argv[1].split(',')):
        m(NEW,sk)

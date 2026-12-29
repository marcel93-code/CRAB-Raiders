from lib import HERE; from prof2 import prof
import sys
N=HERE+'/../../index.html'
def line(tag,rs):
    f=lambda k:sorted(r[k] for r in rs)[len(rs)//2]
    r=rs[0]; print(tag,'| median',round(min(x['frame_med'] for x in rs),1),'-',round(max(x['frame_med'] for x in rs),1),'| p95',round(f('p95'),1),'| drawn meshes',f('calls'),'| gl draws',sum(r['gl'].get(k,0) for k in('drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced')),'| tris k',r['tris']//1000,'| objects',r['objects'],'| uploads',r['gl']['texImage2D'],round(r['gl']['bytes']/1024),'KB | alloc',round(f('alloc_kb_frame')),'KB',flush=True)
for n in (10,25,40,50):
    a=[];b=[]
    for i in range(2): a.append(prof(sys.argv[1],n,secs=6)[0]); b.append(prof(N,n,secs=6)[0])
    line(f'{n} old',a); line(f'{n} new',b)

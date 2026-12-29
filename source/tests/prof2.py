# real CPU profile of the game loop (logic + drawing calls), by function
from lib import *
STUB="const gl=R.getContext();window.GLC={};for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','uniformMatrix4fv','uniform3fv','uniform1f','uniform4fv','bufferData','bufferSubData','texImage2D','texSubImage2D','clear'])if(gl[k]){const up=/buffer|tex/.test(k);gl[k]=function(...a){GLC[k]=(GLC[k]||0)+1;if(up){const d=a.find(x=>x&&x.byteLength);if(d)GLC.bytes=(GLC.bytes||0)+d.byteLength}}};"
def prof(page,n,secs=12,touch=False,w=1280,h=760,over='army'):
    g=Game(page,extra="window.fdKeep=1;window.__pn=Performance.prototype.now;",w=w,h=h,touch=touch); battle(g,n); g.js(f"command('advance');war.zm=1;camSet({json.dumps(over)});warUI()"); g.step(300,render=False)
    g.js(STUB)
    c=g.p.context.new_cdp_session(g.p); c.send('Profiler.enable'); c.send('Profiler.setSamplingInterval',{'interval':100}); c.send('HeapProfiler.enable')
    c.send('HeapProfiler.startSampling',{'samplingInterval':4096,'includeObjectsCollectedByMajorGC':True,'includeObjectsCollectedByMinorGC':True}); c.send('Profiler.start')
    fr=int(secs*30)
    r=g.js(f"window.__norender=false;const T0=[],now=()=>window.__pn.call(performance);const h0=performance.memory?.usedJSHeapSize||0;let calls=0,tris=0;for(let i=0;i<{fr};i++){{window.__t+=33.33;const t=now();const q=window.__raf.splice(0);for(const f of q)f(window.__t);T0.push(now()-t);calls+=R.info.render.calls;tris+=R.info.render.triangles}}T0.sort((a,b)=>a-b);let n=0;sc2.traverse(()=>n++);return {{frame_med:T0[T0.length>>1],p95:T0[Math.floor(T0.length*.95)],max:T0[T0.length-1],calls:Math.round(calls/T0.length),tris:Math.round(tris/T0.length),objects:n,dom:document.querySelectorAll('*').length,left:[war.mine.length,war.foes.length],geo:R.info.memory.geometries,tex:R.info.memory.textures,gl:Object.fromEntries(Object.entries(GLC).map(([k,v])=>[k,Math.round(v/T0.length)]))}}")
    P=c.send('Profiler.stop')['profile']; H=c.send('HeapProfiler.stopSampling')['profile']
    N={x['id']:x for x in P['nodes']}; self_={}
    dt=P['timeDeltas']; 
    for i,s in enumerate(P['samples']): self_[s]=self_.get(s,0)+dt[i]/1000
    F={}
    for i,ms in self_.items():
        f=N[i]['callFrame']; k=f['functionName'] or f"anon:{f['lineNumber']}:{f['columnNumber']}"; F[k]=F.get(k,0)+ms
    A={}
    def walk(x):
        f=x['callFrame']; k=f['functionName'] or f"anon:{f['lineNumber']}:{f['columnNumber']}"; A[k]=A.get(k,0)+x['selfSize']
        for y in x.get('children',[]): walk(y)
    walk(H['head']); r['alloc_kb_frame']=round(sum(A.values())/1024/fr,1); r['errs']=[e for e in g.err if 'GPU' not in e][:3]; g.close()
    return r,{k:v/fr for k,v in F.items()},{k:v/fr for k,v in A.items()}
if __name__=='__main__':
    page=sys.argv[1]
    for n in map(int,sys.argv[2].split(',')):
        r,F,A=prof(page,n); print(n,{k:(round(v,2) if isinstance(v,float) else v) for k,v in r.items()})
        if n==50 or len(sys.argv)>3:
            print('  CPU ms/frame:',', '.join(f'{k} {v:.2f}' for k,v in sorted(F.items(),key=lambda x:-x[1])[:38]))
            print('  bytes/frame:',', '.join(f'{k} {v:.0f}' for k,v in sorted(A.items(),key=lambda x:-x[1])[:22]))

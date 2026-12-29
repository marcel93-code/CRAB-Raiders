import sys,time,json
from playwright.sync_api import sync_playwright
import os
HERE=os.path.dirname(os.path.abspath(__file__))
THREE=open(os.environ.get('THREE_DIR',HERE)+'/node_modules/three/build/three.min.js').read()
THREE=THREE.replace('4294967295*Math.random()|0','(window.__u=(window.__u||0)+1)|0')
class Game:
    def __init__(s,page=HERE+'/../../index.html',w=1200,h=760,touch=False,extra=''):
        s.pw=sync_playwright().start()
        s.b=s.pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        c=s.b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); s.p=c.new_page(); s.err=[]
        s.p.on('pageerror',lambda e:s.err.append(str(e)[:200]+' @ '+(getattr(e,'stack','') or '')[:500]))
        s.p.on('console',lambda m:s.err.append('C:'+m.text[:300]) if m.type in('error','warning') or 'off' in m.text or 'skipped' in m.text else None)
        html=open(page,encoding='utf-8').read()
        # manual clock: the page's own loop runs only when stepped
        pre='<script>window.__raf=[];window.__real=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{window.__raf.push(f);return 1};window.__t=1000;performance.now=()=>window.__t;'+extra+'</script>'
        html=html.replace('<style>',pre+'<style>',1).replace('</body>','<script>window.__x=c=>eval(c)</script></body>',1) if False else html.replace('<style>',pre+'<style>',1)
        def route(r):
            u=r.request.url
            if 'three.min.js' in u: return r.fulfill(body=THREE,content_type='text/javascript')
            if u.startswith('http://game.test'): return r.fulfill(body=html,content_type='text/html; charset=utf-8')
            return r.abort()
        c.route('**/*',route)
        s.p.goto('http://game.test/')
        s.err=[e for e in s.err if 'ERR_FAILED' not in e]
    # top-level const/let are visible to scripts added to the page
    def js(s,code):
        s.p.evaluate("c=>{const e=document.createElement('script');e.textContent='try{window.__r=(()=>{'+c+'})()}catch(e){window.__r={error:e.stack}}';document.head.append(e);e.remove()}",code)
        return s.p.evaluate('()=>{try{return JSON.parse(JSON.stringify(window.__r===undefined?null:window.__r))}catch(e){return "unserialisable"}}')
    def step(s,n=1,ms=1000/30,render=True):
        s.js('window.__norender=%s;for(let i=0;i<%d;i++){window.__t+=%f;const q=window.__raf.splice(0);for(const f of q)f(window.__t)}'%('false' if render else 'true',n,ms))
    def shot(s,f): 
        s.step(1); u=s.js("R.render(war?sc2:sc,war?cam2:cam);return R.domElement.toDataURL('image/jpeg',.9)")
        import base64; open(f,'wb').write(base64.b64decode(u.split(',')[1]))
    def page(s,f): s.p.screenshot(path=f)
    def close(s): s.b.close(); s.pw.stop()
START="""s.hub=s.hub||[0,-10];"""
def battle(g,n=50,mp=0,start=True):
    r=g.js("const rr=R.render.bind(R);if(!R.__w){R.__w=1;R.render=(a,b)=>{if(!window.__norender)rr(a,b)}}s.hub=[0,-10];testing=true;defending=false;f2Size=%d;f2Map=%d;enter();if(!war||!war.f2)begin();return [war.mine.length,war.foes.length]"%(n,mp))
    if start: g.js("startBattle()")
    return r

# Rebuilds ../index.html from base.html + patches.py + modules/*.js
import glob,os,re
here=os.path.dirname(os.path.abspath(__file__))
read=lambda p:open(os.path.join(here,p),encoding='utf-8').read()
s=read('base.html')
exec(read('patches.py'))
block=''.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(here,'modules','*.js'))))
a="scout.position.set(s.pos[0],0,s.pos[1]);\nif(s.hub)";assert s.count(a)==1
s=s.replace(a,"const uiCity=warUI;\n"+block+a)
open(os.path.join(here,'..','index.html'),'w',encoding='utf-8').write(s)

# ---- needed by the d-modules (hero, ship, advice) ----
p=os.path.join(here,'..','index.html');s=open(p,encoding='utf-8').read()
for a,b in [('const heroModel=()=>{','let heroModel=()=>{'),('const shipHere=()=>','let shipHere=()=>'),
 ("el('p',text);\nel('p','Your soldiers left","el('p',text);if(typeof battleReport==='function')battleReport(won,result);\nel('p','Your soldiers left"),
 # keep one untouched copy of the city as it was before this update
 ("<script>\nconst $=i=>","<script>\ntry{const v=localStorage.getItem('crabcity');if(v&&!localStorage.getItem('crabcity_before_update2'))localStorage.setItem('crabcity_before_update2',v)}catch(e){}\nconst $=i=>")]:
    assert s.count(a)==1,(a[:60],s.count(a));s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)

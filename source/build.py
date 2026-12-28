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

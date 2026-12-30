# what stands in the wall line, in the gate or on the slope? shoots rays down and sideways and names what is hit
from hill import *; from cityfn import CITY
def scan(g): return g.js(r"""const R=rgPlan(),ring=new Set(),P=R.P,out={};s.huts.forEach((h,i)=>{if(h.ring!==undefined)ring.add(meshes[i+1])});sc.updateMatrixWorld(true);
const own=o=>{for(let p=o;p;p=p.parent)if(ring.has(p))return true;return o===rgRoad||o===sea},root=o=>{let p=o;while(p.parent&&p.parent!==sc)p=p.parent;return p},name=o=>{const p=root(o),i=meshes.indexOf(p);if(i>0)return'building '+s.huts[i-1].k;const c=crew.find(c=>c.m===p);if(c)return'person';return (o.isInstancedMesh?'inst':o.type)+':'+(o.name||'')+':'+(o.geometry.attributes.position.count)+(p!==o?'<'+p.children.length:'')};
const V=new T.Vector3(),M=new T.Matrix4(),hits=[];const spots=[];for(const c of R.list)spots.push([c.x,c.z,c.tw?1.5:1.0,c.gate?'gate':c.tw?'tower':'wall']);const re=edgeAt(P,R.q0);for(let u=re-4;u<re+RAMP+2;u+=1)for(const w of [-1.6,0,1.6])spots.push([P[0]+R.ux*u-R.uz*w,P[1]+R.uz*u+R.ux*w,.9,'slope']);
const test=(x,z,rad,h,label)=>{for(const [a,b,r,t] of spots)if(Math.hypot(a-x,b-z)<r+rad){out[t+' <- '+label]=(out[t+' <- '+label]||0)+1;return}};
sc.traverse(o=>{if(!o.isMesh||!o.visible||own(o))return;for(let p=o.parent;p;p=p.parent)if(!p.visible)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,sx=(bb.max.x-bb.min.x)/2,sz=(bb.max.z-bb.min.z)/2,H1=bb.max.y-bb.min.y;
if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);V.setFromMatrixPosition(M);const e=M.elements,k=Math.hypot(e[0],e[1],e[2]),ky=Math.hypot(e[4],e[5],e[6]);if(H1*ky<.35||k<.01)continue;test(V.x,V.z,Math.min(.8,Math.min(sx,sz)*k*.5),0,name(o))}}
else{V.set((bb.max.x+bb.min.x)/2,0,(bb.max.z+bb.min.z)/2).applyMatrix4(o.matrixWorld);const e=o.matrixWorld.elements,k=Math.hypot(e[0],e[1],e[2]),ky=Math.hypot(e[4],e[5],e[6]);if(sx*k>12||H1*ky<.3)return;test(V.x,V.z,Math.min(sx,sz)*k*.7,0,name(o))}});return out""")
if __name__=='__main__':
    from PIL import Image
    n=0
    for i in range(3):
        g=game(city(i,1 if len(sys.argv)<2 else int(sys.argv[1]),3,H0[:3] if i<2 else [('house',4.5,-3),('archery',-3,6)]),390,700,True); g.step(60); print(i,scan(g),flush=True)
        G=g.js("return [rgPlan().gate.x,rgPlan().gate.z]"); bare(g,G[0],G[1]+1,24,[0,0,-1.2][i]); g.page(f'b{i}.png'); g.close()
    c=CITY.rstrip(); g=game(c,390,700,True); print('stepped',g.js('return [rgStepped,s.huts.length]'))
    for _ in range(4): g.js("const b=[...document.querySelectorAll('#party button,#scene button')].pop();b&&b.click()"); g.step(8)
    g.js("s.wall={l:1};rgRedo()"); g.step(80); print('big city',scan(g)); G=g.js("return [rgPlan().gate.x,rgPlan().gate.z]"); bare(g,G[0],G[1]+1,24); g.page('b3.png'); g.close()
    W=Image.new('RGB',(4*394,700),'white'); [W.paste(Image.open(f'b{k}.png'),(k*394,0)) for k in range(4)]; W.save('b.png')

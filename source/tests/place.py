# green ground must be true: drag with the mouse, then build on many random green places
from hill import *
g=game(city(0,1),390,700,False); J=g.js
J("s.guide.off=true;s.hl=4;window.fill=()=>{for(const r of ['wood','stone','gold','sand','food'])s.res[r]=5000};fill();tool='house';ui()"); g.step(60)
J("bpv.x=0;bpv.z=-19.3;spotDraw()"); a=J("const p=spotAt({});return [p[0],p[1],bpv.x,bpv.z,redMat.color.getHexString()]"); print('start',a)
m=g.p.mouse; m.move(a[0],a[1]-4); m.down()
for q in range(1,9): m.move(a[0]-q*9,a[1]+q*13); g.step(1)
m.up(); g.step(3); print('dragged',J("return [bpv.x.toFixed(1),bpv.z.toFixed(1),spotWhy('house',bpv.x,bpv.z),redMat.color.getHexString(),[...placeBar.querySelectorAll('button')].pop().disabled]"))
# next to the green: slides onto it. far away: stays red
print('slide',J("let n=0,ok=0,far=0;for(let q=0;q<200;q++){const a=q*.7,x=3+Math.cos(a)*10.9,z=-7+Math.sin(a)*10.9;if(!spotWhy('house',x,z)||rampWay(x,z))continue;n++;bpv.x=x;bpv.z=z;spotDraw();if(!spotWhy('house',bpv.x,bpv.z))ok++;if(Math.hypot(bpv.x-x,bpv.z-z)>1.6)far++}return [n,ok,far]"))
r=[]
for q in range(25):
    r.append(J("""fill();if(!bpv){tool='house';ui();dressUp()}const N=FG.N;let t=0;FG.job||(FG.key='');spotDraw();while(FG.job&&t++<9999)fgStep();const L=[];FG.ok.forEach((v,i)=>v&&hillD(PLATEAUS[0],...fgCell(i%N,i/N|0))<14&&L.push(i));if(!L.length)return'full';const i=L[Math.random()*L.length|0],[x,z]=fgCell(i%N,i/N|0),n=s.huts.length;tap(x,z);[...placeBar.querySelectorAll('button')].pop().click();for(const h of s.huts)delete h.build;return s.huts.length-n===1?'built':'NO '+placeBar.innerText+msg.innerText""")); g.step(2)
print({x:r.count(x) for x in set(r)}); 
if J("return !!bpv"): J("spotCancel()"); 
g.step(3); print('after cancel',J("return [fgSkin.visible,fgTop.visible,spotG.visible]"))
print('time ms',J("tool='house';ui();dressUp();const a=performance.now();let n=0;while(FG.job){fgStep();n++}return [Math.round(performance.now()-a),n]"),[e for e in g.err if 'GPU' not in e][:3]); J("bpv&&spotCancel()"); g.close()

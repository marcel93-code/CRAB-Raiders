// ===== WHERE CAN I BUILD? While you place a building, free ground is painted green and blocked ground is red with stripes. =====
// The ground around the building is checked in small steps (spotWhy), a few milliseconds per frame. The paint is a second skin on the hills.
const FG={N:84,step:.5,rim:1.35,key:'',job:null,ok:null,x:0,z:0},fgData=new Uint8Array(FG.N*FG.N*4),fgTex=new T.DataTexture(fgData,FG.N,FG.N,T.RGBAFormat);fgTex.magFilter=fgTex.minFilter=T.LinearFilter;
const fgSkin=new T.Mesh(terraGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{t:{value:fgTex},at:{value:new T.Vector2()},size:{value:FG.N*FG.step},show:{value:0}},
vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
// r = distance to the nearest free place (4 units = 1), g = how strongly blocked ground is marked
fragmentShader:'uniform sampler2D t;uniform vec2 at;uniform float size,show;varying vec2 p;void main(){vec2 u=(p-at)/size;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;vec4 c=texture2D(t,u);float d=c.r*4.;'+
'float free=1.-smoothstep(1.28,1.36,d),line=smoothstep(1.12,1.2,d)*(1.-smoothstep(1.4,1.48,d)),s=smoothstep(-.15,.15,sin((p.x+p.y)*4.4));'+
'vec4 bad=vec4(.8,.08,.06,mix(.24,.6,s)*c.g),good=vec4(.5,1.,.5,.62),o=mix(bad,good,free);o=mix(o,vec4(1.,1.,1.,.95),line);gl_FragColor=vec4(o.rgb,o.a*show);}'}));
fgSkin.frustumCulled=false;fgSkin.visible=false;fgSkin.renderOrder=1;sc.add(fgSkin);
const fgCell=(i,j)=>[FG.x+(i+.5)*FG.step,FG.z+(j+.5)*FG.step];
function fgStart(){const {k,me,x,z}=bpv,half=FG.N*FG.step/2,P=PLATEAUS.find(P=>hillD(P,x,z)<P[2]+2),far=Math.abs(x-FG.x-half)>half-7||Math.abs(z-FG.z-half)>half-7,
key=[k,me?s.huts.indexOf(me):'',COASTAL(k)?pendRot:'',s.huts.length,PLATEAUS.indexOf(P)].join();if(key===FG.key&&(P||!far))return;
if(!key.startsWith(k+',')||!FG.key.startsWith(k+','))fgSkin.material.uniforms.show.value=0;FG.key=key;const m=P||[x,z];FG.job={x:m[0]-half,z:m[1]-half,n:0,ok:new Uint8Array(FG.N*FG.N),k,me,P}}
function fgStep(){const J=FG.job,N=FG.N;if(!J)return;const end=performance.now()+7,ox=FG.x,oz=FG.z;FG.x=J.x;FG.z=J.z;
while(J.n<N*N&&performance.now()<end)for(let q=0;q<24&&J.n<N*N;q++,J.n++){const [x,z]=fgCell(J.n%N,J.n/N|0);J.ok[J.n]=spotWhy(J.k,x,z,J.me)?0:1}
if(J.n<N*N){FG.x=ox;FG.z=oz;return}
FG.job=null;FG.ok=J.ok;for(let j=0;j<N;j++)for(let i=0;i<N;i++){let b=64;for(let v=-7;v<=7;v++)for(let u=-7;u<=7;u++){const a=i+u,c=j+v;if(a>=0&&c>=0&&a<N&&c<N&&J.ok[c*N+a])b=Math.min(b,u*u+v*v)}
const [x,z]=fgCell(i,j),e=Math.min(1,Math.min(i,j,N-1-i,N-1-j)/8),near=J.P?Math.max(0,Math.min(1,(J.P[2]+1.6-hillD(J.P,x,z))/1)):.0,o=(j*N+i)*4;fgData[o]=Math.min(255,Math.sqrt(b)*FG.step/4*255);fgData[o+1]=255*Math.max(near,z<coast(x)-1?.45*e:0);fgData[o+3]=255}
fgTex.needsUpdate=true;fgSkin.material.uniforms.at.value.set(FG.x,FG.z)}
// a finger is not exact: a place just next to the green slides onto it
function fgSlide(){if(!FG.ok||FG.job||!bpv||COASTAL(bpv.k)||bpv.k==='harbour'||bpv.k.endsWith('tower')||!spotWhy(bpv.k,bpv.x,bpv.z,bpv.me))return;const N=FG.N,i0=Math.floor((bpv.x-FG.x)/FG.step),j0=Math.floor((bpv.z-FG.z)/FG.step);let best=1.5,at=null;
for(let j=j0-3;j<=j0+3;j++)for(let i=i0-3;i<=i0+3;i++)if(i>=0&&j>=0&&i<N&&j<N&&FG.ok[j*N+i]){const p=fgCell(i,j),d=Math.hypot(p[0]-bpv.x,p[1]-bpv.z);if(d<best&&!spotWhy(bpv.k,...p,bpv.me)){best=d;at=p}}
if(at)[bpv.x,bpv.z]=at}
// the building you place is drawn last and never hides behind another house or the wall
const fgTop=new T.Mesh(geo.box,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,transparent:true}));fgTop.scale.setScalar(.01);fgTop.renderOrder=7;fgTop.frustumCulled=false;fgTop.onBeforeRender=()=>{R.state.buffers.depth.setMask(true);R.clearDepth()};sc.add(fgTop);fgTop.visible=false;spotRing.renderOrder=8;
const fgDraw=spotDraw;spotDraw=function(note){fgStart();if(!note)fgSlide();fgDraw(note);spotG.traverse(o=>{if(o.isMesh&&o!==spotRing)o.renderOrder=9});fgTop.visible=true};
const fgEnd=spotEnd;spotEnd=function(){fgEnd();FG.key='';FG.job=null;FG.ok=null;fgSkin.visible=fgTop.visible=false;fgSkin.material.uniforms.show.value=0};
const fgDress=dressUp;dressUp=function(){fgDress();if(bpv&&!war){if(FG.job)fgStep();const u=fgSkin.material.uniforms.show;if(FG.ok)u.value=Math.min(1,u.value+.08);fgSkin.visible=u.value>0}else if(fgSkin.visible||fgTop.visible)fgSkin.visible=fgTop.visible=false};

// ---- Low-poly buildings from the KayKit Medieval pack (CC0, Kay Lousberg) ----
const mdMat=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:0}),mdCache={};
function mdGeo(n){if(mdCache[n])return mdCache[n];const [nv,ni,b64]=MD[n],bin=atob(b64),b=new Uint8Array(bin.length);for(let i=0;i<b.length;i++)b[i]=bin.charCodeAt(i);
const pos=new Float32Array(nv*3),col=new Float32Array(nv*3),dv=new DataView(b.buffer);for(let i=0;i<nv*3;i++){pos[i]=dv.getInt16(i*2,true)/4000;col[i]=b[nv*6+i]/255}
let o=nv*9;o+=o%2;const ind=new Uint16Array(ni);for(let i=0;i<ni;i++)ind[i]=dv.getUint16(o+i*2,true);
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(ind,1));g.computeVertexNormals();return mdCache[n]=g}
function mdl(p,n,x,y,z,sc0,ry){const m=new T.Mesh(mdGeo(n),mdMat);m.position.set(x,y,z);m.scale.set(sc0,sc0,sc0);if(ry)m.rotation.y=ry;m.castShadow=m.receiveShadow=true;p.add(m);return m}
// main model, size, and the props standing around it
const KKB={hub:['hall',1.5],wood:['mill',2.6],stone:['quarry',1.7],gold:['mine',1.7],house:['homeA',2.7],archery:['range',1.85],smith:['barracks',1.95],stable:['tavern',2.1],armory:['smithy',2.3],school:['church',2.5],store:['market',1.6],tower:['towerB',2.2],well:['well',2.5],glass:['homeR',2.6],sand:['tent',3.2],fountain:[null,1],statue:[null,1]};
const crabProp=(g,x,z)=>{add(g,'ball','#d8492f',x,.45,z,.8,.4,.6);for(const n of [-1,1]){add(g,'ball','#d8492f',x+n*.45,.55,z+.3,.3,.25,.35);add(g,'ball','#222',x+n*.15,.75,z+.2,.1,.1)}};
function mdProps(g,k){
if(k==='wood'){mdl(g,'lumber',1.6,0,.6,2.2,1.57);mdl(g,'lumber',1.6,.46,.6,2,1.57);mdl(g,'tree',-1.5,0,-.3,1.6)}
if(k==='stone'){mdl(g,'stones',1.5,0,1,2.6);mdl(g,'stones',-1.6,0,1.1,2,1.2);mdl(g,'rock2',-1.5,0,-.8,4)}
if(k==='gold'){for(const [x,y,z] of [[1.3,.2,1],[1.65,.2,.8],[1.45,.45,.9],[1.1,.15,1.3],[-1.4,.2,1.1]])add(g,'ball','#ffc91f',x,y,z,.42,.36,.42);mdl(g,'barrow',-1.4,0,.6,2.4,.5)}
if(k==='sand'){add(g,'cone','#f2cc68',1.4,.55,.7,1.7,1.1);add(g,'cone','#e8bd55',-1.3,.35,1,1.2,.7);mdl(g,'barrow',1.3,0,-.8,2.6,2.2)}
if(k==='archery'){mdl(g,'target',1.7,0,.9,2.6);mdl(g,'target',-1.7,0,.9,2.6,.4)}
if(k==='smith'){mdl(g,'weapons',1.6,0,.9,3);mdl(g,'flag',-1.3,1.4,1,3)}
if(k==='armory'){mdl(g,'weapons',1.6,0,.6,3,-1.57);mdl(g,'barrel',-1.5,0,1,2.6)}
if(k==='stable'){crabProp(g,1.6,1);crabProp(g,-1.6,1.1)}
if(k==='store'){mdl(g,'crate',1.7,0,.8,2.6);mdl(g,'barrel',-1.7,0,.8,2.6);mdl(g,'sack',1.5,0,-.8,3)}
if(k==='glass'){for(const [x,y] of [[1.35,.2],[1.75,.2],[1.55,.55]])add(g,'box','#a8e2f0',x,y,.7,.34,.34,.34);add(g,'cyl','#6d737c',-1.2,1.3,-.5,.5,2.6);add(g,'ball','#ff8a2a',-1.2,2.7,-.5,.35,.35)}
if(k==='fountain'){add(g,'cyl','#cfc8b8',0,.3,0,3,.6);add(g,'cyl','#57c4e6',0,.62,0,2.6,.1);add(g,'cyl','#cfc8b8',0,1.1,0,.45,1.2);add(g,'cyl','#cfc8b8',0,1.75,0,1.3,.2);add(g,'cyl','#57c4e6',0,1.88,0,1.05,.1);add(g,'ball','#bdeeff',0,2.2,0,.45,.6);for(const n of [-1,1])for(const m of [-1,1])mdl(g,'barrel',n*1.6,0,m*1.6,1.6)}
if(k==='statue'){add(g,'box','#b9b2a3',0,.3,0,2,.6,2);add(g,'box','#cfc8b8',0,1,0,1.3,.9,1.3);const c='#f2c14a';add(g,'cyl',c,0,2.1,0,.7,1.2);add(g,'ball',c,0,2.95,0,.6,.6);add(g,'box',c,.55,2.5,0,.18,.9,.18).rotation.z=-.7;add(g,'box',c,.95,3.05,0,.1,1.4,.1);add(g,'cyl',c,-.5,2.2,.2,.7,.12).rotation.x=1.57}}
const mdBuilding=building;building=function(k){const spec=KKB[k];if(!spec)return mdBuilding(k);const g=new T.Group();sc.add(g);g.userData.kk=k;
add(g,'cyl',k==='sand'?'#dcb568':'#b7a98c',0,.05,0,k==='hub'?5.2:3.7,.1);if(spec[0])g.userData.main=mdl(g,spec[0],0,.08,0,spec[1]);mdProps(g,k);return g};
// bigger buildings as they are upgraded: supplies, a banner, an annex, lamps and a golden finial
let mdStage=(g,l,k)=>{const e=new T.Group();g.add(e);if(l>=2){mdl(e,'barrel',-1.55,0,1.25,2.4);mdl(e,'crate',-1.1,0,1.5,2.2,.4)}
if(l>=3){add(e,'cyl','#6b4222',1.55,1.4,1.3,.09,2.8);mdl(e,'flag',1.55,2.4,1.3,3.4,1.57)}
if(l>=4&&k!=='fountain'&&k!=='statue'){mdl(e,'homeB',-1.45,0,-1,1.25,.5);for(const x of [-.8,.8]){add(e,'cyl','#4a3020',x,.6,1.75,.08,1.2);add(e,'ball','#ffd87a',x,1.25,1.75,.25,.25)}}
if(l>=5){add(e,'ball','#ffd23f',0,k==='hub'?8:4,0,.55,.55);for(const x of [-1.9,1.9])mdl(e,'flag',x,1,0,3)}return e};
const mdDress=dressUp;dressUp=function(){mdDress();s.huts.forEach((h,i)=>{const m=meshes[i+1];if(!m||!m.userData.kk)return;const u=m.userData;
if(h.k==='house'){const v=['homeA','homeB','homeR','homeY'][Math.abs(Math.round(h.x*7+h.z*3))%4];if(u.v!==v){u.v=v;u.main.geometry=mdGeo(v)}}
const l=h.build?1:h.l||1;if(u.lv!==l){u.lv=l;if(u.extra)m.remove(u.extra);u.extra=mdStage(m,l,u.kk);if(u.main){const g=spec0(u.kk)*(1+.04*(l-1));u.main.scale.set(g,g,g)}}
const busy0=!!(h.build||h.job);if(busy0&&!u.scaf){u.scaf=mdl(m,'scaffold',0,.05,0,h.k==='hub'?2.4:1.7)}if(u.scaf)u.scaf.visible=busy0;if(u.main)u.main.visible=!h.build});
const hub=meshes[0];if(hub&&hub.userData.kk){const l=1+(s.hl||0);if(hub.userData.lv!==l){hub.userData.lv=l;if(hub.userData.extra)hub.remove(hub.userData.extra);hub.userData.extra=mdStage(hub,l,'hub');hub.userData.extra.scale.set(1.5,1.2,1.5);const g=1.5*(1+.04*(l-1));hub.userData.main.scale.set(g,g,g)}}};
const spec0=k=>KKB[k][1];
// ---- Resource icons ----
const icoSvg=b=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" stroke="#4a3020" stroke-width=".7" stroke-linejoin="round">'+b+'</svg>')+'")';
const ICO={wood:'<path fill="#a86b35" d="M1 10l9-6 4 2-9 6z"/><path fill="#8a5428" d="M5 12l9-6v3l-9 6z"/><path fill="#f0c88a" d="M1 10l4 2v3l-4-2z"/>',
food:'<path fill="#4fb3c9" d="M1 8l4-4 5 1 2 3-2 3-5 1z"/><path fill="#2f8fa8" d="M11 8l4-4-1 4 1 4z"/><circle cx="4.5" cy="7" r=".8" fill="#123"/>',
stone:'<path fill="#b9bec6" d="M2 9l3-5 5-1 4 4-1 5-8 1z"/><path fill="#8d939b" d="M5 13l2-6 7 0-1 5z"/>',
gold:'<path fill="#ffc91f" d="M2 11l2-3h5l2 3-2 2H4z"/><path fill="#ffe14a" d="M6 7l2-3h5l2 3-2 2H8z"/>',
sand:'<path fill="#f2cc68" d="M1 13L7 3l8 10z"/><path fill="#d9ab45" d="M7 3l2 10h6z"/>'};
const icoCss=document.createElement('style');icoCss.textContent='.ri{display:inline-block;width:17px;height:17px;vertical-align:-3px;margin-right:3px;background-size:contain;background-repeat:no-repeat}'+Object.entries(ICO).map(([k,v])=>'.ri.'+k+'{background-image:'+icoSvg(v)+'}').join('');document.head?.append(icoCss);
const chipsBase=chips;chips=function(){let h=chipsBase();for(const r in RN)h=h.replace('>'+RN[r]+' ','><i class="ri '+r+'"></i>');return h};
// ---- Stores you can see: piles beside the town hall that grow with what you hold ----
const piles=new T.Group();sc.add(piles);let pileKey='';
function pileSpot(){const [hx,hz]=s.hub;for(const r of [5,7,9])for(let i=0;i<16;i++){const a=.6+i*.393,x=hx+Math.cos(a)*r,z=hz+Math.sin(a)*r;if(z<coast(x)-4&&!s.huts.some(h=>Math.hypot(h.x-x,h.z-z)<3.6))return[x,z]}return[hx+4,hz+4]}
function drawPiles(){if(!s.hub){piles.visible=false;return}const amt=['wood','stone','food','gold','sand'].map(r=>Math.min(5,Math.ceil(s.res[r]/store(r)*5))),key=amt+'|'+s.hub+'|'+s.huts.map(h=>h.x+','+h.z).join(';');piles.visible=true;if(key===pileKey)return;pileKey=key;
piles.clear?piles.clear():piles.children.slice().forEach(c=>piles.remove(c));const [x,z]=pileSpot();piles.position.set(x,0,z);add(piles,'box','#a9906a',0,.04,0,3.6,.08,2.6);
for(let i=0;i<amt[0];i++)mdl(piles,'lumber',-1.1,i%2?.42:0,-.7+Math.floor(i/2)*.55,1.5,0);
for(let i=0;i<amt[1];i++)mdl(piles,'stones',.1+(i%2)*.55,Math.floor(i/4)*.35,-.8+Math.floor(i/2)*.4,1.4);
for(let i=0;i<amt[2];i++)mdl(piles,i%2?'barrel':'sack',-1.4+i*.45,0,.75,i%2?2:4);
for(let i=0;i<amt[3];i++){add(piles,'cyl','#ffc91f',1.25,.1+i*.14,-.5,.55,.12);if(i>2)add(piles,'cyl','#ffdb4a',1.25,.1+(i-3)*.14,.1,.45,.12)}
if(amt[4])add(piles,'cone','#f2cc68',1.2,.08+amt[4]*.1,.75,.5+amt[4]*.14,amt[4]*.2)}
const pileDress=dressUp;let pileAt=0;dressUp=function(){pileDress();if(Date.now()-pileAt>700){pileAt=Date.now();drawPiles()}};

// ---- Levels you can see: sandy, wood, stone, metal, gold ----
const LV_C=['#dcc48a','#a9713c','#b9bec6','#7d93ab','#f2c14a'],lvDeco=new Map();
function lvBuild(h){const l=Math.min(5,h.l||1),c=LV_C[l-1],g=new T.Group();sc.add(g);const hall=h.k==='hub',big=h.k==='house'||h.k==='smith'||h.k==='archery'||h.k==='stable';
// nothing lies on the ground: a flag in the level's colour, and small wings as the building grows
const flag=(x,z)=>{add(g,'cyl','#6b4222',x,1.2+.12*l,z,.09,2.4+.24*l);add(g,'box',c,x+.34,2.15+.24*l,z,.62,.4,.06);add(g,'ball',l===5?'#ffd23f':'#6b4222',x,2.45+.24*l,z,.18,.18)};
if(mineK(h.k))flag(-mineR(h)*.8,mineR(h)*.95);else flag(-1.7,1.5);if(hall&&l>=3)flag(1.7,1.5);
if(big&&l>=3)mdl(g,'homeA',2,0,-.9,1.15,-.5);if(big&&l>=4)mdl(g,'homeB',-2,0,-.9,1.25,.5);
g.position.set(h.x,H(h.x,h.z),h.z);return g}
const lvShown=h=>!h.build&&!h.small&&!h.gift&&!isW(h)&&!isLook(h)&&h.k!=='road'&&h.k!=='board';
function lvMarks(){const want=new Set();if(!war&&s.hub)for(const h of s.huts){if(!lvShown(h))continue;const key=h.k+','+h.x+','+h.z+','+(h.l||1);want.add(key);if(!lvDeco.has(key))lvDeco.set(key,lvBuild(h))}
if(!war&&s.hub&&!s.hallGift){const key='hall,'+(s.hl||0);want.add(key);if(!lvDeco.has(key)){const g=lvBuild({k:'hub',x:s.hub[0],z:s.hub[1],l:1+(s.hl||0)});g.scale.set(1.6,1.6,1.6);lvDeco.set(key,g)}}
for(const [k,g] of lvDeco)if(!want.has(k)){sc.remove(g);lvDeco.delete(k)}}
// walls turn from wood to stone to reinforced (the wall blocks are drawn with their own vertex colours, so they are tinted)
const wallTint=[[1.2,.82,.46],[1,1,1],[.66,.72,.86]].map((c,i)=>{if(i===1)return wallMat;const m=wallMat.clone();m.color.setRGB(...c);return m});
function wallColour(h,m){if(h.k==='sandwall')return;const want=wallTint[Math.min(3,h.l||1)-1];m.traverse(o=>{if(o.isMesh&&o.material&&o.material.vertexColors&&wallTint.includes(o.material))o.material=want})}
// scaffolding with two builders hammering
const lvCrew=new Map();
function builderMen(h){const g=new T.Group();sc.add(g);g.userData.men=[-1,1].map(n=>{const m=new T.Group();g.add(m);add(m,'box','#c96f2c',0,.55,0,.4,.7,.3);add(m,'ball','#e8b98f',0,1.08,0,.34,.34);add(m,'ball','#ffd23f',0,1.24,0,.38,.2);const arm=new T.Group();arm.position.set(n*.25,.8,0);m.add(arm);add(arm,'cyl','#6b4222',0,.25,.15,.07,.6);add(arm,'box','#8d939b',0,.55,.15,.3,.16,.16);m.position.set(n*2.3,0,1.7);m.rotation.y=-n*2.2;m.userData.arm=arm;return m});g.position.set(h.x,H(h.x,h.z),h.z);return g}
function lvWorkers(){const t=performance.now()/1000,want=new Set();if(!war)for(const h of s.huts)if((h.build||h.job)&&!isW(h)&&h.k!=='road'){const k=h.x+','+h.z;want.add(k);if(!lvCrew.has(k))lvCrew.set(k,builderMen(h));lvCrew.get(k).userData.men.forEach((m,i)=>m.userData.arm.rotation.x=Math.abs(Math.sin(t*7+i*2))*1.4)}
for(const [k,g] of lvCrew)if(!want.has(k)){sc.remove(g);lvCrew.delete(k)}}
// finished work arrives as a gift to open
const giftable=h=>!isW(h)&&!isDeco(h)&&h.k!=='road'&&!h.small,gifts=new Map();
const lvDone=finishJobs;finishJobs=function(){const busyOnes=s.huts.filter(h=>(h.build||h.job)&&giftable(h)),hall=!!s.hallJob;lvDone();let n=0;for(const h of busyOnes)if(!h.build&&!h.job){h.gift=true;n++}if(hall&&!s.hallJob){s.hallGift=true;n++}if(n){save();say('🎁 Work is finished. Tap the gift to open it.')}};
function giftBox(x,z){const g=new T.Group();sc.add(g);add(g,'box','#d8432f',0,1,0,2.2,1.8);add(g,'box','#ffd23f',0,1,0,.45,1.86,2.26);add(g,'box','#ffd23f',0,1,0,2.26,1.86,.45);add(g,'box','#d8432f',0,2.05,0,2.5,.4);add(g,'box','#ffd23f',0,2.08,0,.45,.45,2.56);for(const n of [-1,1])add(g,'ball','#ffd23f',n*.35,2.45,0,.65,.4,.4);g.position.set(x,H(x,z),z);return g}
function giftList(){const l=s.huts.filter(h=>h.gift).map(h=>({key:h.x+','+h.z,h,x:h.x,z:h.z}));if(s.hallGift&&s.hub)l.push({key:'hall',x:s.hub[0],z:s.hub[1]});return l}
function lvGifts(){const want=new Set(),t=performance.now()/1000;if(!war)for(const q of giftList()){want.add(q.key);if(!gifts.has(q.key))gifts.set(q.key,giftBox(q.x,q.z));const g=gifts.get(q.key);g.rotation.y=Math.sin(t*2)*.25;g.position.y=H(q.x,q.z)+Math.abs(Math.sin(t*3))*.35}
for(const [k,g] of gifts)if(!want.has(k)){sc.remove(g);gifts.delete(k)}
s.huts.forEach((h,i)=>{const m=meshes[i+1];if(!m)return;if(h.gift)m.visible=false;else if(m.userData.gifted)m.visible=true;m.userData.gifted=!!h.gift});if(meshes[0])meshes[0].visible=!s.hallGift}
function openGift(q){const h=q.h;if(h)delete h.gift;else delete s.hallGift;save();lvGifts();celebrate(h?B[h.k].n+' is ready!':'Your castle grew!',h?'Level '+(h.l||1):'Castle level '+(1+(s.hl||0))+'. Room for 5 more people.',[h?B[h.k].i+' '+B[h.k].n+' · level '+(h.l||1):'🏰 More room in your city'])}
const lvSel=select;select=function(x,z){if(!silent&&!war&&!tool&&!moving){const q=giftList().find(q=>Math.hypot(q.x-x,q.z-z)<(q.h?2.8:4.5));if(q)return openGift(q)}lvSel(x,z)};


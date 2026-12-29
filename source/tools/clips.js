// Takes extra animation clips out of a KayKit Adventurers character (CC0, Kay Lousberg) and writes them the way the game stores its clips.
// Get the pack: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
// Run: node source/tools/clips.js path/to/Knight.glb > source/modules/h1-clips.js
const fs=require('fs'),path=require('path'),FPS=20;
const WANT={cut:'1H_Melee_Attack_Slice_Horizontal',hack:'1H_Melee_Attack_Chop',guardhit:'Block_Hit',stagger:'Hit_B',fall:'Death_B',thrust:'2H_Melee_Attack_Stab',sweep:'2H_Melee_Attack_Slice',ready:'2H_Melee_Idle',back:'Dodge_Backward',cheer:'Cheer'};
const b=fs.readFileSync(process.argv[2]),n=b.readUInt32LE(12),J=JSON.parse(b.slice(20,20+n)),bin=b.slice(28+n);
const base=fs.readFileSync(path.join(__dirname,'..','base.html'),'utf8'),at=base.indexOf('const KK='),KK=JSON.parse(base.slice(at+9,base.indexOf('\n',at)).replace(/;\s*$/,''));
const read=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],k={SCALAR:1,VEC3:3,VEC4:4}[a.type],o=(v.byteOffset||0)+(a.byteOffset||0),w={5126:4,5122:2,5120:1}[a.componentType],out=[];for(let q=0;q<a.count*k;q++){const p=o+q*w;out.push(w===4?bin.readFloatLE(p):w===2?Math.max(-1,bin.readInt16LE(p)/32767):Math.max(-1,bin.readInt8(p)/127))}return out};
const out={};
for(const [id,name] of Object.entries(WANT)){const A=J.animations.find(a=>a.name===name),d=Math.max(...A.samplers.map(s=>J.accessors[s.input].max[0])),N=Math.round(d*FPS)+1,tr=[];
for(const c of A.channels){const j=KK.rig.findIndex(r=>r.n===J.nodes[c.target.node].name.replace('.','_')),kind={rotation:'q',translation:'p'}[c.target.path];if(j<0||!kind)continue;const S=A.samplers[c.sampler],T=read(S.input),V=read(S.output),k=kind==='q'?4:3,rows=[];
for(let f=0;f<N;f++){const t=d*f/(N-1);let i=0;while(i<T.length-2&&T[i+1]<t)i++;const g=T.length<2?0:Math.max(0,Math.min(1,(t-T[i])/((T[i+1]-T[i])||1))),x=V.slice(i*k,i*k+k),y=T.length<2?x:V.slice(i*k+k,i*k+2*k);let s=1;if(k===4&&x.reduce((a,v,q)=>a+v*y[q],0)<0)s=-1;let r=x.map((v,q)=>v+(y[q]*s-v)*g);if(k===4){const l=Math.hypot(...r);r=r.map(v=>v/l);const p=rows[f-1];if(p&&p.reduce((a,v,q)=>a+v*r[q],0)<0)r=r.map(v=>-v)}rows.push(r)}
const still=rows.every(r=>r.every((v,q)=>Math.abs(v-rows[0][q])<.0012)),rest=kind==='p'?KK.rig[j].t:KK.rig[j].r;if(still&&kind==='p'&&rows[0].every((v,q)=>Math.abs(v-rest[q])<.002))continue;
const use=still?[rows[0]]:rows,I=Int16Array.from(use.flat(),v=>Math.round(v*(kind==='q'?32767:4000)));tr.push([j,kind,Buffer.from(I.buffer).toString('base64')])}
out[id]={d:+d.toFixed(3),tr}}
process.stdout.write('// More moves for the soldiers: KayKit Adventurers by Kay Lousberg (CC0). Made by source/tools/clips.js, do not edit by hand.\nObject.assign(KK.clips,'+JSON.stringify(out)+');\n');

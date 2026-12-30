// ---- Hospital: fallen soldiers are wounded, not lost, while there are free beds ----
Object.assign(B,{hospital:{n:'Hospital',c:{wood:30,stone:20,food:20},i:'🏥',info:l=>10+10*l+' beds for wounded soldiers'}});
KKB.hospital=['homeR',3.1];
const hospCross=building;building=function(k){const g=hospCross(k);if(k==='hospital'){add(g,'box','#fff6df',-1.5,1.3,1.2,1,1,.12);add(g,'box','#d63a2f',-1.5,1.3,1.28,.68,.22,.06);add(g,'box','#d63a2f',-1.5,1.3,1.28,.22,.68,.06);add(g,'cyl','#6b4222',-1.5,.55,1.2,.1,1.1)}return g};
const HEAL={archery:{food:5,sec:40},smith:{food:8,sec:60},spear:{food:7,sec:50},stable:{food:15,sec:90},heavy:{food:20,sec:120}};
const hospitals=()=>s.huts.filter(h=>h.k==='hospital'&&!h.build&&!h.dmg),beds=()=>hospitals().reduce((a,h)=>a+10+10*(h.l||1),0),sumOf=o=>Object.values(o||{}).reduce((a,n)=>a+n,0),inBeds=()=>sumOf(s.wounded)+sumOf(s.healing?.list);
function takeWounded(k){if(inBeds()>=beds())return false;(s.wounded=s.wounded||{})[k]=(s.wounded[k]||0)+1;return true}
const healFood=()=>Object.entries(s.wounded||{}).reduce((a,[k,n])=>a+HEAL[k].food*n,0);
const healSec=()=>Math.ceil(Object.entries(s.wounded||{}).reduce((a,[k,n])=>a+MIN[k]*60*.2*n,0)/(1+.25*Math.max(0,hospitals().reduce((a,h)=>a+(h.l||1),0)-1)));
const namesOf=o=>Object.entries(o||{}).filter(([,n])=>n).map(([k,n])=>n+' '+(n>1?plural(UNIT[k][0]):UNIT[k][0])).join(', ');
function startHeal(){if(s.healing)return say('The healers only have two hands.');if(!sumOf(s.wounded))return say('Nobody is hurt. Nice.');const food=healFood();if(s.res.food<food)return say(lack({food}));s.res.food-=food;s.healing={list:s.wounded,end:Date.now()+healSec()*1000};s.wounded={};save();ui();say('Healing started.')}
function finishHeal(){const h=s.healing;if(!h||h.end>Date.now())return;s.army=s.army||{};for(const [k,n] of Object.entries(h.list)){s.army[k]=(s.army[k]||0)+n;s.crabs+=n}delete s.healing;save();ui();say('🏥 '+namesOf(h.list)+' healed and back in your army.')}
const healDress=dressUp;dressUp=function(){healDress();if(!war)finishHeal()};
const healTools=tools;tools=function(h){healTools(h);if(h.k!=='hospital'||h.build||h.dmg)return;const m=$('msg'),line=t=>{const e=document.createElement('div');e.textContent=t;m.append(e)},btn=(t,fn)=>{const e=document.createElement('button');e.textContent=t;e.onclick=()=>{fn();select(h.x,h.z)};m.append(e)};
line('Beds in use: '+inBeds()+'/'+beds()+(sumOf(s.wounded)?' · wounded: '+namesOf(s.wounded):'')+(s.healing?' · healing '+namesOf(s.healing.list)+', '+clock(s.healing.end-Date.now())+' left':''));
if(sumOf(s.wounded)&&!s.healing)btn('💚 Heal all ('+healFood()+' food, '+clock(healSec()*1000)+')',startHeal)};

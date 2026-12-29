// ===== Single player: the city defends itself, and three neighbour villages take the place of an alliance =====
const FRIENDS={shell:['Shellhaven','🐚','wood','Potters who always need wood.'],gull:['Gull Rock','🕊️','food','Lighthouse keepers with too few fishers.'],mangrove:['Old Mangrove','🌴','stone','Bridge builders in need of stone.']},FR_MAX=5,FR_WAIT=8*36e5;
const friendOf=k=>((s.friends=s.friends||{})[k]=s.friends[k]||{h:0,at:0}),hearts=()=>Object.keys(FRIENDS).reduce((a,k)=>a+((s.friends||{})[k]?.h||0),0),giftSize=()=>Math.round(G_HOUR[HL()]*.03)*10;
// the same raiders you would meet when you defend in person
function adRaiders(){const kinds=['smith','spear','archery','smith','stable','smith','archery'],n=Math.min(30,8+Math.round(power()/350)),boost=Math.min(1.1,.75+.03*(s.raids||0));let str=0;for(let i=0;i<n;i++)str+=worth(kinds[i%kinds.length])*boost;return{n,str}}
function adDefence(){const army0=Object.entries(s.army||{}).filter(([k,n])=>n>0&&F2.units[k]),total=army0.reduce((a,[,n])=>a+n,0),share=Math.min(1,F2.max/Math.max(1,total)),arm=1+.1*lv(h=>h.k==='armory');
const men=army0.reduce((a,[k,n])=>a+n*share*worth(k)*arm*(1+.15*lvl('u_'+k)),0),towers=lv(h=>h.k.endsWith('tower')),walls=s.huts.filter(h=>isW(h)&&!h.build&&!h.dmg).length;
return{total,towers,walls,str:(men+towers*72)*(1+Math.min(.3,.01*walls)+.02*hearts())}}
function adAdvice(){const a=adRaiders(),d=adDefence(),n=Math.max(0,Math.ceil((a.str*1.1-d.str)/45));return n?'To be safe, train about '+n+' more soldiers, or add towers and walls.':'Your defence is strong enough for the next raid.'}
function autoDefend(at){const a=adRaiders(),d=adDefence(),r=d.str*(.9+Math.random()*.2)/a.str,won=r>=1,away=Date.now()-at>9e5;s.raidAt=0;warned=false;const who=d.total+' soldier'+(d.total===1?'':'s')+', '+d.towers+' tower level'+(d.towers===1?'':'s')+' and '+d.walls+' wall section'+(d.walls===1?'':'s'),head=(away?'While you were away, ':'')+a.n+' raiders attacked. ';
if(won){s.raids=(s.raids||0)+1;const got=ecoLoot(1);celebrate('Your city defended itself',head+'They were beaten by '+who+'.',[got,'🛡️ No soldiers were lost'])}
else{const part=Math.min(.1,Math.max(.03,(1-r)*.2)),lost=[];for(const q of ['wood','food','stone','gold','sand']){const n=Math.floor((s.res[q]||0)*part);if(n){s.res[q]-=n;lost.push(n+' '+q)}}
parties.push({quiet:true,title:'Raiders got through',text:head+'You had '+who+'.',won:[lost.length?'They took '+lost.join(', '):'They found nothing to take','🛡️ No soldiers were lost',adAdvice()]})}
s.raidLog=[{at,won},...(s.raidLog||[])].slice(0,5);save();defUI();ui()}
// bad news comes without fireworks
const adParty=showParty;showParty=function(){const p=parties[0];if(!p||!p.quiet)return adParty();parties.shift();party=document.createElement('div');party.id='party';const box=we(party,'div',null,'box');we(box,'h3','🛡️ '+p.title);we(box,'p',p.text);const ul=we(box,'ul');for(const l of p.won)we(ul,'li',l);const me=party;wbtn(box,'Continue',()=>{if(party!==me)return;party.remove?.();party=null});document.body?.append(party)};
// raids still come at most twice a day; you may lead the fight for 5 minutes, after that your army fights alone, also while the game is closed
raid=function(){const now=Date.now();if(s.huts.length<3||(!s.raidAt&&(s.clevel||1)<=1))return;
if(!s.raidAt){const p=raidDay();if(!p.t.length)return;const wait=p.t[0]-now;if(wait>0){if(wait<45e3&&!warned){warned=true;say('⚠️ Scouts spotted raiders! They arrive in 45 seconds.')}return}
s.raidAt=p.t.shift();save();if(now-s.raidAt<=3e5){defUI();say('🚨 Raiders are here! Tap Defend within 5 minutes to lead the fight for a bigger reward, or your army will fight without you.')}}
if(now-s.raidAt>3e5)autoDefend(s.raidAt)};
const adArmy=DRAW.army;DRAW.army=function(){adArmy();const a=adRaiders(),d=adDefence(),r=d.str/a.str,l=(s.raidLog||[])[0];we(win,'h4','🏰 City defence');card(win,r>=1.1?'🟢':r>=.9?'🟡':'🔴','If you are away: '+(r>=1.1?'likely to hold':r>=.9?'close fight':'likely to be robbed'),['Your defence '+Math.round(d.str)+' · next raiders '+Math.round(a.str),adAdvice(),l?'Last raid without you: '+(l.won?'beaten':'they got through'):'']);we(win,'small','Soldiers are never lost when the city defends itself. Leading the fight yourself pays more.')};
// ---- Neighbours ----
function giveFriend(k){const f=friendOf(k),[name,icon,r]=FRIENDS[k],n=giftSize(),left0=f.at+FR_WAIT-Date.now();if(f.h>=FR_MAX)return;
if(left0>0)wnote=name+' is still using your last gift. They can take another in '+dur(left0)+'.';else if((s.res[r]||0)<n)wnote=lack({[r]:n});
else{s.res[r]-=n;f.h++;f.at=Date.now();wnote=icon+' '+name+' thanks you. Friendship '+f.h+' of '+FR_MAX+'.';
if(f.h===3){s.boost=(s.boost||0)+3;celebrate('Good friends with '+name,'They send something back.',['⏩ 3 speed-ups of 5 minutes'])}
if(f.h===FR_MAX){s.boost1h=(s.boost1h||0)+1;s.shards=(s.shards||0)+3;celebrate('Best friends with '+name,'They will always help to guard your city.',['⏩ 1 speed-up of 1 hour','🧩 3 hero shards'])}
save();ui()}drawWin(true)}
DRAW.friends=function(){winHead('🤝 Neighbours');if(wnote)we(win,'div',wnote,'wnote');we(win,'p','Three villages live along the coast. Send gifts to become friends. Every heart makes your city 2% stronger when it defends itself.');
for(const k in FRIENDS){const [name,icon,r,about]=FRIENDS[k],f=friendOf(k),full=f.h>=FR_MAX,a=card(win,icon,name+' '+'❤️'.repeat(f.h)+'🤍'.repeat(FR_MAX-f.h),[about,full?'Best friends':f.h<3?'At 3 hearts: 3 speed-ups':'At 5 hearts: 3 hero shards and a 1 hour speed-up',full?'':()=>friendOf(k).at+FR_WAIT>Date.now()?'Next gift in '+dur(friendOf(k).at+FR_WAIT-Date.now()):'Ready for a gift']);if(!full)wbtn(a,'Give '+giftSize()+' '+RN[r],()=>giveFriend(k),f.at+FR_WAIT>Date.now()||(s.res[r]||0)<giftSize()?'poor':'')}
we(win,'small','Defence bonus now: +'+2*hearts()+'%. Friends never leave, so there is no hurry.')};
ACT.friends=['🤝','Friends',winToggle('friends')];mkb(rail,'friends','x');mkb(fan,'friends');
{const b=document.createElement('button');b.id='frbtn';b.textContent='🤝 Neighbours';b.onclick=()=>openWin('friends');$('bar').append(b);const c=document.createElement('style');c.textContent='#bar:not(.more) #frbtn,body.field #frbtn{display:none}#fan small{overflow-wrap:anywhere}';document.head?.append(c)}

// ===== Field battles: two armies on open ground. Replaces the castle assault battle mode. =====
// All battle balance lives in F2. University upgrades and buildings multiply these through modifiers().
const F2={max:30,x:23,z:21,
units:{smith:{n:'Swordsmen',one:'swordsman',i:'⚔️',type:'sword',hp:430,atk:6.5,def:22,cd:1.25,v:2.7,r:1.7,block:.25},
spear:{n:'Pikemen',one:'pikeman',i:'🔱',type:'pike',hp:390,atk:6,def:18,cd:1.3,v:2.4,r:2.6,block:.12},
archery:{n:'Archers',one:'archer',i:'🏹',type:'archer',hp:170,atk:8,def:4,cd:2.1,v:2.8,r:10,block:0},
stable:{n:'Crab Riders',one:'crab rider',i:'🦀',type:'rider',hp:760,atk:10,def:24,cd:1.35,v:4.6,r:2.1,block:.1},
heavy:{n:'Heavy guard',one:'heavy guard',i:'🔨',type:'heavy',hp:820,atk:11,def:30,cd:2,v:2,r:2,block:.3}},
// attacker type -> defender type
counter:{sword:{archer:1.6,pike:.9,rider:.85},archer:{pike:1.5,rider:.8,heavy:.7,sword:.85},pike:{rider:1.7,sword:1.25,archer:.9},rider:{sword:1.45,archer:1.6,pike:.65},heavy:{sword:1.15,pike:1.15}},
flank:1.2,rear:1.4,block:.25,
charge:{run:3.5,speed:1.55,mult:{rider:2.8,heavy:1.8,sword:1.5,pike:1.3,archer:1},cool:9,rest:6},
brace:{dmg:7,stun:1.8},
// squads: soldiers per squad · mob: how many can fight one enemy at once · shove: a hard hit makes a foot soldier stagger back
squad:{size:10,stable:6},mob:{foot:3,big:5,hero:8,boss:9},shove:{chance:.2,stun:.3,push:.35},
// what a soldier looks for: nearer is better, these are bonuses in metres
// hero, heroBow = how much they like to go for your hero · heroHurt = enemies hit him this much harder than a soldier
heroHurt:3.6,want:{hero:4,heroBow:3,counter:3,keep:1.2,hitsMe:1.5,hitsArchers:2.5,fav:[0,0,3,5,8,10],chargingRider:4,weak:1.5,pikeWall:-5,crowded:-2.5},
// enemy commander: guard = seconds a squad stays with its archers, flankMax = seconds for the way around, pull = metres riders fall back after a charge
ai:{guard:40,flankMax:13,pull:9,threat:9,
// skill 1 to 5: seconds between two decisions, and what a commander of this skill can do
react:[0,1.8,1.3,1,.8,.6],can:{brace:2,guard:2,pull:2,avoidPikes:3,terrain:3,flank:3,counter:4,read:4,regroup:4,reserve:4,timing:5,match:2,volley:4,rescue:3,join:3,peel:4,ring:3},
// match, rideDuel, want.fav = how much he cares who fights whom, by skill; risk = how far riders stay from pike walls
// ringOdds = riders go around only when your free riders are fewer than this share of his
// match = who fights whom counts this many metres; volley = seconds between two volleys of his archers
match:[0,0,3,6,9,12],// a clever commander needs less extra strength: measured, so that your chance to win stays the same
give:[1,1,.985,.955,.92,.92],volley:9,braceAt:17,rideDuel:[0,0,4,12,26,40],risk:20,ringOdds:1.1,rideMax:11,join:14,
// how long a squad keeps an order, how long the whole plan stays, when a beaten squad falls back (share of its health) and for how long
keep:3,plan:8,regroup:{health:.42,odds:1.5,rest:8}},
styles:{aggressive:{n:'Aggressive',i:'⚔️',d:'comes fast and looks for a direct fight',hint:'Stand still and let them run into your pikes.',mix:{smith:.46,spear:.16,archery:.22,stable:.16}},
defensive:{n:'Defensive',i:'🛡️',d:'holds good ground and waits for you',hint:'Shoot from far away, or walk around them.',mix:{smith:.34,spear:.32,archery:.24,stable:.1}},
tactical:{n:'Tactical',i:'♟️',d:'goes around your side and picks its targets',hint:'Watch your sides. Keep one squad back.'},
cavalry:{n:'Rider lord',i:'🐎',d:'tries to break your lines with riders',hint:'Keep pikemen near your archers.',mix:{smith:.32,spear:.18,archery:.26,stable:.24}},
archer:{n:'Master archer',i:'🏹',d:'shoots from afar and protects the archers',hint:'Get close fast. Use your riders.',mix:{smith:.28,spear:.24,archery:.38,stable:.1}}},
forms:{line:{n:'Line',i:'➖',take:.95},shield:{n:'Shield wall',i:'🛡️',arrows:.55,take:.9,speed:.7,block:.15},triplex:{n:'Triplex acies',i:'☰',take:.9,deal:1.05},checker:{n:'Checkerboard',i:'▚',arrows:.75,speed:1.1},wedge:{n:'Wedge',i:'▲',deal:1.15,take:1.05,charge:1.25,speed:1.05},pike:{n:'Pike wall',i:'🔱',take:.85,speed:.55},circle:{n:'Circle',i:'⭕',noflank:1,take:.93,speed:.6},flank:{n:'Flanking',i:'↔️',flank:1.3},custom:{n:'Custom',i:'✋'}},
terrain:{hill:{n:'Hill',c:'#c2a552',range:2,shot:1.2,melee:1.1},forest:{n:'Forest',c:'#6f9148',arrow:.5,speed:.85,nocharge:1,sight:-2},mud:{n:'Mud',c:'#7a5a38',speed:.55,nocharge:1},rock:{n:'Rocks',c:'#8d939b',block:1},water:{n:'River',c:'#3a9fc4',block:1}},
unlock:{fireball:1,meteor:1,heal:2,frost:3,cry:4,ward:5,chain:6,blink:7,summon:8,quake:9},maxLevel:10,
spell:{fireball:{cost:0,cd:.7,d:48,range:12,area:.8},meteor:{cost:60,cd:22,d:230,range:13,area:3.6},chain:{cost:30,cd:9,d:90,range:12,area:1.4,jumps:4},frost:{cost:30,cd:14,range:12,area:4.5,freeze:3},heal:{cost:35,cd:13,heal:170,area:7},ward:{cost:30,cd:18,area:8,dur:8,take:.45},cry:{cost:25,cd:18,area:10,dur:9,deal:1.3},blink:{cost:15,cd:6,range:11,area:.9},quake:{cost:50,cd:28,d:80,range:12,area:5.5,stun:2},summon:{cost:50,cd:35,range:12,area:2,count:3,life:25}},
maps:[{n:'Green Meadow',ground:'#a9c46c',tip:'Open ground. Crab Riders love it.',t:[['forest',-19,0,3.5],['forest',19,-2,3.5]]},
{n:'Twin Hills',ground:'#b9bd6e',tip:'Archers shoot further from a hill.',t:[['hill',-10,7,4.5],['hill',10,-7,4.5],['hill',-12,-9,3],['mud',9,6,2.5]]},
{n:'Whispering Forest',ground:'#8fb060',tip:'Trees stop arrows and slow riders.',t:[['forest',-8,1,4],['forest',9,-1,4],['forest',-19,-8,3],['forest',19,8,3]]},
{n:'Stony Pass',ground:'#bfae7c',tip:'Narrow ways between rocks. Good for Pikemen.',t:[['rock',-7,0,2.6],['rock',-10.5,1,2.4],['rock',-14,0,2.6],['rock',7,0,2.6],['rock',10.5,-1,2.4],['rock',14,0,2.6],['hill',0,-12,3.5]]},
{n:'River Crossing',ground:'#a9c46c',tip:'You can cross the river in two places only.',river:[[-12,3],[10,3]],t:[['hill',0,10,3.5],['mud',-12,4,2.2]]},
{n:'Broken Coast',ground:'#d9c27e',tip:'A bit of everything.',t:[['hill',-13,2,4],['mud',0,2,3.5],['forest',13,-1,4],['rock',7,6,1.8],['rock',-6,-7,1.8]]}]};

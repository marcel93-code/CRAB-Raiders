// ===== SAFETY NET around the end of a battle =====
// Until 31 December every fifth win gave a specialist without a job and the victory screen never came. Those cities get a real one.
if(s.spec)for(const r of Object.keys(s.spec))if(!SPEC.includes(r)){const n=s.spec[r]||0;delete s.spec[r];if(n){s.spec.wood=(s.spec.wood||0)+n;note({title:'A specialist found you',text:'Your last victory ended with an error, sorry. The wood specialist you won is here now.'})}save()}
// whatever goes wrong while the rewards are counted: the battle ends, it is saved, and there is a way back to the city
const safeFinish=finish;finish=function(won){const w=war;try{return safeFinish(won)}catch(e){console.error('finish: '+(e.stack||e.message));if(!w||war!==w)return;w.over=true;w.won=won&&!w.test;try{save()}catch(x){}
result.innerHTML='';we(result,'h3',won?'Victory':'Defeat');we(result,'p',won?'You won. Not every detail could be shown.':'Train new soldiers and try again.');wbtn(result,'Back to my city',()=>{result.style.display='none';leave()});result.style.display='';try{warUI()}catch(x){}}};

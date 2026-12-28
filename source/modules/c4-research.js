
// ---- Research screen: redraw only when something changes, so a tap is never swallowed ----
const rDraw=drawUni;let rSig='',uniHeld=false;uni.addEventListener?.('pointerdown',()=>uniHeld=true);for(const ev of ['pointerup','pointercancel'])globalThis.addEventListener?.(ev,()=>setTimeout(()=>uniHeld=false,50));
drawUni=function(){if(uni.style.display==='none'){rSig='';return}const sig=JSON.stringify([Math.floor(s.res.gold),s.r,s.study,uniMsg,slotsR(),hallLvl(),Object.keys(s.study||{}).length&&Math.floor(Date.now()/1000)]);if(sig===rSig&&uni.children.length)return;if(rSig&&uniHeld)return;rSig=sig;rDraw()};

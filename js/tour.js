// On a large screen left alone the menu goes through its drinks by itself, so a screen in the café is never still. Any touch or key gives it back.
// For a screen on the wall, open the page with ?screen at the end of its address. It then starts at once and stays lit.
'use strict';
const tour=(()=>{
  const wall=new URLSearchParams(location.search).has('screen'),wide=matchMedia('(min-width:1000px) and (min-aspect-ratio:1/1)');
  const quiet=wall?5000:75000;
  let timer=0,on=false,heard=0;
  function stop(){if(!on)return;on=false;document.documentElement.classList.remove('touring')}
  function arm(){
    clearTimeout(timer);stop();
    if((wall||wide.matches)&&!reduced.matches)timer=setTimeout(begin,quiet);
  }
  function begin(){
    if($('dialog[open]')||document.hidden||stage.matches('.making,.made')||(typeof inside!=='undefined'&&inside.on)){arm();return}
    on=true;document.documentElement.classList.add('touring');
    if(!wall)toast(t('المس الشاشة وتصفّح بنفسك','Touch anywhere to browse'),3200);
    turn();
  }
  function turn(){
    if(!on)return;
    go(adjacent(1),1,false);
    timer=setTimeout(turn,drawn(current.cup)&&latte?11500:8000);
  }
  const touched=e=>{if(e.type==='pointermove'&&performance.now()-heard<900)return;heard=performance.now();arm()};
  for(const kind of ['pointerdown','pointermove','keydown','wheel'])addEventListener(kind,touched,{passive:true});
  wide.addEventListener('change',arm);
  if(wall)stayLit(true);
  arm();
  return {get on(){return on},begin,arm};
})();

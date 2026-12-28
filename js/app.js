// The page itself: one round window, the ring around it, and what happens to each drink inside.
'use strict';
const image=$('#photo'),canvas=$('#fx'),latteCanvas=$('#milkArt'),ghost=$('#ghost'),area=$('#touch'),art=$('#art');
const stage=$('#stage');
const scene=coffeeScene(canvas,reduced);
const latte=createLatte(latteCanvas,reduced);
art.classList.toggle('gl',!!latte);
const adjacent=steps=>menu[(menu.indexOf(current)+steps+menu.length)%menu.length];

function favorite(){
  const on=liked.has(current.cup);
  $('#saved').classList.toggle('marked',liked.size>0);
  $('#like').setAttribute('aria-pressed',String(on));
  label('#like',on?'إزالة من المفضلة':'إضافة إلى المفضلة',on?'Remove from favorites':'Add to favorites');
}
function variants(){
  const {cup:id,opts,temps}=current;
  $('#price').innerHTML=money(amount(current));
  const box=$('#options'),two=$('#temps');
  box.hidden=!opts;two.hidden=!temps;
  box.innerHTML=opts?opts.map(({l,en},i)=>`<button data-option="${i}" aria-pressed="${(choices[id]||0)===i}">${id==='espresso'?icon(i?'double':'bean'):''}${t(l,en)}</button>`).join(''):'';
  two.innerHTML=temps?temps.map((n,i)=>`<button data-temp="${i}" aria-pressed="${(heat[id]||0)===i}">${icon(i?'cold':'hot')}${t(...n)}</button>`).join(''):'';
  art.dataset.size=choices[id]||0;
}

/* The stage. Drinks with a drawing are drawn by the milk pitcher. Everything else is set down in the light. */
let idleSince=0,handled=false,zoomed=false,onStage=null;
function hold(source){
  try{
    ghost.width=ghost.height=Math.min(900,source.naturalWidth||source.width||900);
    ghost.getContext('2d').drawImage(source,0,0,ghost.width,ghost.height);
    ghost.getAnimations().forEach(a=>a.cancel());ghost.style.opacity=1;
  }catch{ghost.style.opacity=0}
}
function keepGhost(){
  // The cup that is leaving stays on the table until the next one is ready. On a slow network there may be no cup yet.
  if(!onStage)return;
  if(latte)latte.at(99);
  hold(latte?latteCanvas:image);
}
let xray=false;   // The guest is looking inside the drinks.
const opened=()=>xray&&!!(layers[current.cup]||parts[current.cup]);
let peeked=false; // The next picture is already in the window, brought there by a finger.
function serve(direction=1){
  tell('leave');
  const {cup:id}=current,token=++revision;
  const target=picture(id),first=!art.dataset.key,open=opened(),draws=drawn(id)&&!!latte&&!reduced.matches&&!open;
  zoom(false);sound.stop();stopTurning();
  if(peeked)peeked=false;else if(!first&&!reduced.matches&&!open)keepGhost();
  scene.halt();latte?.stop();
  $('#clean').hidden=true;
  const effect=effectOf(current);
  scene.setup(target,effect,steamFrom[target]||places[id]?.top,drawn(id));
  art.dataset.effect=effect;art.dataset.key=id;art.dataset.group=current.group;
  $('#again').hidden=!draws;
  if(first)art.classList.add('pending');
  image.src=photoFor(target);
  Promise.all([fetchImage(photoFor(target)),draws?toolsFor(id):null]).then(([full,tools])=>{
    if(token!==revision)return;
    art.classList.remove('pending');
    onStage=[placeOf(target),full,tools];
    latte?.set(...onStage);
    handled=false;tell('served');
    if(!reduced.matches){
      ghost.animate([{opacity:1},{opacity:0}],{duration:first?1:420,easing:'ease-out',fill:'forwards'});
      if(!draws&&!open){
        art.animate([{scale:1.13},{scale:1}],{duration:1150,easing:'cubic-bezier(.16,.72,.2,1)'});
        sweep();sound.cup();
      }
    }else ghost.style.opacity=0;
    if(draws)drawNow(token,first?Math.max(0,opensAt-performance.now()):0);
    else if(open)latte?.rest(false);
    else{latte?.rest();scene.start();if(effect==='ice')setTimeout(()=>token===revision&&sound.ice(),330)}
    const next=adjacent(direction);
    fetchImage(photoFor(picture(next.cup))).catch(()=>{});
    if(drawn(next.cup)&&latte&&!reduced.matches)toolsFor(next.cup).catch(()=>{});
  }).catch(()=>{
    if(token!==revision)return;
    // The plain photo still works when a file or the graphics driver fails.
    art.classList.remove('gl','pending');ghost.style.opacity=0;scene.start();
  });
}
// The ring turns slowly while the barista draws, then comes to rest.
const ring=$('.turn');
let turning=null,angle=0;
function stopTurning(){
  $('#seal').classList.remove('drawing');
  if(!turning)return;
  angle=parseFloat(getComputedStyle(ring).rotate)||0;ring.style.rotate=angle+'deg';
  turning.cancel();turning=null;
}
function drawNow(token=revision,delay=0){
  const begin=()=>{
    if(token!==revision)return;
    stopTurning();$('#seal').classList.add('drawing');
    turning=ring.animate([{rotate:angle+'deg'},{rotate:angle-32+'deg'}],{duration:latte.spec.end*1000+500,easing:'cubic-bezier(.35,.05,.3,1)',fill:'forwards'});
    sound.milk(latte.beats);
    latte.draw(()=>{
      if(token!==revision)return;
      $('#seal').classList.remove('drawing');
      idleSince=performance.now();
      latte.rest();scene.start();sound.cup();tell('drawn');
    });
  };
  if(delay)setTimeout(begin,delay);else begin();
}
function again(){
  if(!latte||!drawn(current.cup)||reduced.matches)return;
  tell('leave');scene.halt();$('#clean').hidden=true;handled=false;
  drawNow();
}
function finishDrawing(){
  if(!latte?.drawing)return;
  sound.stop();stopTurning();
  latte.rest();scene.start();idleSince=performance.now();
}
function sweep(){
  const w=$('#window');w.classList.remove('sweep');void w.offsetWidth;w.classList.add('sweep');
}
// With a mouse, returning to a cup that has been left alone draws it again.
$('#window').addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&latte&&!latte.drawing&&!latte.guest&&!handled&&idleSince&&performance.now()-idleSince>2600&&drawn(current.cup))again();
});

function syncPage(updateImage=true,direction=1){
  const {cup:id,group}=current;
  const index=menu.indexOf(current),name=nameOf(current);
  document.title=name+t(' | إدما',' | EDMA');
  $('h1').textContent=name;
  $('h1').classList.toggle('deep',/[يىجحخعغ]$/.test(name)); // These endings hang below the line.
  area.setAttribute('aria-label',usesLens()?t('تقريب ','Look closer: ')+name:name);
  image.alt=name;
  $('.copy').dataset.length=name.length>16?'xl':name.length>11?'long':name.length>8?'medium':'short';
  $('#subtitle').textContent=t(current.en,current.ar);
  $('.eyebrow').classList.toggle('fresh',!!current.fresh);
  $('.eyebrow').classList.toggle('wide',$('#subtitle').textContent.length>20);
  $('.eyebrow').dataset.fresh=t('جديد','New');
  const extra=[current.note&&t(...current.note),current.sample&&t('الصورة توضيحية','Illustrative photo')].filter(Boolean);
  $('#description').innerHTML='';
  $('#description').append(t(...current.about));
  if(extra.length){const s=document.createElement('small');s.textContent=extra.join(' · ');$('#description').append(s)}
  $('#options').setAttribute('aria-label',id==='espresso'?t('عدد الشوتات','Shots'):t('الحجم','Size'));
  $('#temps').setAttribute('aria-label',t('حارة أو باردة','Hot or iced'));
  variants();favorite();
  $('#num').textContent=String(index+1).padStart(2,'0');
  $('#total').textContent=String(menu.length).padStart(2,'0');
  const range=$('#line');
  range.max=menu.length;range.value=index+1;
  range.style.setProperty('--progress',index*100/(menu.length-1)+'%');
  range.setAttribute('aria-valuetext',name);
  $('#nextText').innerHTML=`<small>${t('التالي','Next')}</small><span>${nameOf(adjacent(1))}</span>`;
  label('#next','التالي، '+adjacent(1).ar,'Next, '+adjacent(1).en);
  label('#prev','السابق، '+adjacent(-1).ar,'Previous, '+adjacent(-1).en);
  $$('#groups button').forEach(btn=>btn.setAttribute('aria-pressed',String(group===btn.dataset.cat)));
  tell('turned');
  if(updateImage)serve(direction);
}
/* On a phone the text of each item leaves the ring a different amount of room. It grows and shrinks instead of jumping. */
const seal=$('#seal');
function settleRing(before){
  const after=seal.getBoundingClientRect(),k=before.width/after.width;
  if(reduced.matches||!after.width||!before.width||Math.abs(before.width-after.width)<1.5&&Math.abs(before.top-after.top)<1.5)return;
  const x=before.left+before.width/2-after.left-after.width/2,y=before.top+before.height/2-after.top-after.height/2;
  seal.getAnimations().forEach(a=>a.cancel());
  seal.animate([{transform:`translate(-50%,-50%) translate(${x}px,${y}px) scale(${k})`},{transform:'translate(-50%,-50%)'}],{duration:480,easing:'cubic-bezier(.2,.75,.2,1)'});
}
function go(it,step=1,save=true,transition=true,before=seal.getBoundingClientRect()){
  if(!it)return;
  current=it;
  if(save&&location.hash!=='#'+it.cup){
    try{history.replaceState(null,'','#'+it.cup)}catch{} // Local document viewers may block history changes.
  }
  syncPage(true,Math.sign(step)||1);settleRing(before);
  if(transition&&!reduced.matches){
    ['.eyebrow','h1','#description','#options','#temps','#price'].forEach((s,i)=>{
      const el=$(s);
      el.getAnimations().forEach(a=>a.cancel());
      el.animate([{opacity:0,transform:`translate(${step*-14}px,8px)`},{opacity:1,transform:'none'}],{duration:430,delay:i*38,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
    });
    $('.rim').getAnimations().forEach(a=>a.cancel());
    if(transition!=='text')$('.rim').animate([{rotate:(step*-24)+'deg'},{rotate:'0deg'}],{duration:1250,easing:'cubic-bezier(.17,.75,.24,1)'});
  }
  window.scrollTo(0,0);
}
const step=n=>go(adjacent(n),n);
function theme(){
  document.documentElement.dataset.theme=light?'light':'dark';
  $('meta[name="theme-color"]').content=light?'#f9efe0':'#211410';
  $('#theme').innerHTML=icon(light?'moon':'sun');
  label('#theme',light?'المظهر الداكن':'المظهر الفاتح',light?'Dark theme':'Light theme');
}
$('#theme').onclick=()=>{light=!light;store.set('light',light);theme()};
// The guest's choice wins over a theme that a surrounding app sets later.
new MutationObserver(()=>{if(document.documentElement.dataset.theme!==(light?'light':'dark'))theme()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function soundButton(){
  $('#sound').innerHTML=icon(sound.on?'sound':'mute');
  $('#sound').setAttribute('aria-pressed',String(sound.on));
  label('#sound',sound.on?'إيقاف الصوت':'تشغيل الصوت',sound.on?'Sound off':'Sound on');
}
$('#sound').onclick=()=>{
  sound.set(!sound.on);soundButton();
  if(sound.on){if(drawn(current.cup)&&latte&&!reduced.matches)again();else sound.cup()}
};
function translate(){
  theme();soundButton();
  document.documentElement.lang=t('ar','en');
  document.documentElement.dir=t('rtl','ltr');
  $$('[data-en]').forEach(el=>el.textContent=t(el.dataset.ar,el.dataset.en));
  $('#language').innerHTML=icon('globe')+t('EN','عربي');
  $('#groups').innerHTML=groups.map(g=>`<button data-cat="${g.key}" aria-label="${t(g.ar,g.en)}">${icon(g.key)}<span>${t(g.ar,g.en)}</span><small>${t(g.ar,g.short)}</small></button>`).join('');
  label('#line','تصفّح الأصناف','Menu item');
  label('#groups','أقسام المنيو','Menu categories');$('#groups').removeAttribute('title');
  label('#clean','مسح الرسم','Clear drawing');
  label('#again','ارسمها بنفسك','Pour it yourself');
  label('#language','EN, English','عربي، العربية');
  $('#add span').textContent=t('أضفها للصينية','Add to tray');
  label('#oneLess','أقل','Less');label('#oneMore','أكثر','More');
  tell('words');
}
$('#language').onclick=()=>{language=!language;store.set('english',language);translate();syncPage(false)};
$('#groups').onclick=e=>{
  const key=e.target.closest('[data-cat]')?.dataset.cat;
  if(key)go(menu.find(it=>it.group===key));
};
$('#like').onclick=()=>{
  toggleFavorite(current.cup);
  if(liked.has(current.cup)&&!reduced.matches)$('#like svg').animate([{scale:1},{scale:1.32},{scale:1}],{duration:330,easing:'ease-out'});
};
function refreshPrice(){
  $('#price').innerHTML=money(amount(current));
  if(!reduced.matches)$('#price').animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220});
}
$('#options').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const id=current.cup,i=+btn.dataset.option;
  if(i===(choices[id]||0))return;
  choices[id]=i;
  $$('#options button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  refreshPrice();counter();art.dataset.size=i;
  if(id==='thermos')serve();else sound.cup();
};
$('#temps').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const id=current.cup,i=+btn.dataset.temp;
  if(i===(heat[id]||0))return;
  heat[id]=i;
  $$('#temps button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  refreshPrice();counter();serve();
};
// A short tap right after dragging the cup can be swallowed as a fling stop.
// Handle only stationary taps on controls. Leave actual swipes and pinch zoom alone.
let tapStart;
const app=$('#app');
app.addEventListener('touchstart',e=>{
  const button=e.target.closest('button');
  tapStart=(button&&button!==area&&e.touches.length===1)?{button,p:e.touches[0]}:null;
},{passive:true});
app.addEventListener('touchmove',e=>{
  if(!tapStart)return;
  const a=tapStart.p,b=e.touches[0];
  if(e.touches.length>1||Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)>9)tapStart=null;
},{passive:true});
app.addEventListener('touchend',e=>{
  if(!tapStart)return;
  const {button,p}=tapStart;
  tapStart=null;
  const b=e.changedTouches[0];
  if(!e.cancelable||e.touches.length||Math.hypot(p.clientX-b.clientX,p.clientY-b.clientY)>9)return;
  if(!button.contains(document.elementFromPoint(b.clientX,b.clientY)))return;
  e.preventDefault();
  button.click();
},{passive:false});
$('#line').oninput=e=>go(menu[e.target.value-1],1,true,false);
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#nextText').onclick=()=>step(1);
window.addEventListener('hashchange',()=>go(linkedItem(),1,false));
document.addEventListener('keydown',e=>{
  if(e.target===$('#line')||$('dialog[open]')||stage.classList.contains('making')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft')step(1);
  if(e.key==='ArrowRight')step(-1);
  if(e.key==='Escape')zoom(false);
});
function pointer(e){
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)/r.width*1254,(e.clientY-r.top)/r.height*1254];
}
/* Press a dessert to bring it closer, then drag to look around. */
function zoom(on,e){
  if(on===zoomed&&!on)return;
  zoomed=on;art.classList.toggle('near',on);
  if(on)aim(e);
}
function aim(e){
  const r=$('#window').getBoundingClientRect();
  const x=e?.clientX===undefined||e.detail===0&&e.type==='click'?50:(e.clientX-r.left)/r.width*100;
  const y=e?.clientY===undefined||e.detail===0&&e.type==='click'?46:(e.clientY-r.top)/r.height*100;
  art.style.transformOrigin=`${Math.max(4,Math.min(96,x))}% ${Math.max(4,Math.min(96,y))}%`;
}
let turnFrom=null;
area.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  area.setPointerCapture(e.pointerId);
  if(usesLens()){zoom(true,e);return}
  finishDrawing();handled=true;
  if(scene.effect==='steam'){sweep();sound.cup();turnFrom=[e.clientX,e.clientY];latte?.swirl(1.6);return}
  if(scene.effect==='stir')sound.spoon();
  if(scene.effect==='cocoa')$('#clean').hidden=false;
  scene.press(...pointer(e));
  if(scene.effect==='ice')sound.ice();
};
area.onpointermove=e=>{
  if(!area.hasPointerCapture(e.pointerId))return;
  if(zoomed)aim(e);
  else if(turnFrom&&scene.effect==='steam'){
    // A finger drawn around the rim turns the coffee with it.
    const r=canvas.getBoundingClientRect(),[cx,cy]=scene.middle,x0=(turnFrom[0]-r.left)/r.width*1254-cx,y0=(turnFrom[1]-r.top)/r.height*1254-cy,x=(e.clientX-r.left)/r.width*1254-cx,y=(e.clientY-r.top)/r.height*1254-cy;
    latte?.swirl(Math.max(-1.2,Math.min(1.2,(x0*(y-y0)-y0*(x-x0))/(x*x+y*y+9000)*5)));turnFrom=[e.clientX,e.clientY];
  }else scene.move(...pointer(e));
};
area.onlostpointercapture=()=>{turnFrom=null;if(usesLens())zoom(false);else scene.release()};
$('#clean').onclick=()=>{scene.clear();$('#clean').hidden=true};
area.onclick=e=>{
  if(e.detail!==0)return; // From the keyboard.
  if(usesLens()){zoom(!zoomed,e);return}
  if(scene.effect==='steam'){sweep();sound.cup();return}
  finishDrawing();scene.impulse();
  if(scene.effect==='stir')sound.spoon();
  if(scene.effect==='cocoa')$('#clean').hidden=false;
};
area.onblur=()=>zoom(false);

/* Into the tray. Once the drink is there, the button turns into a counter. */
const chosen=()=>[current.cup,choices[current.cup]||0,heat[current.cup]||0];
function counter(){
  const n=inTray(...chosen());
  $('#add').hidden=n>0;$('#many').hidden=!n;
  $('#many output').innerHTML=`<b>${n}</b> ${t('في صينيتك','in your tray')}`;
}
// A small copy of the picture flies from one place to another.
function fly(src,from,to,frames,duration,done){
  const chip=document.createElement('img');chip.src=src;chip.className='flying';chip.alt='';
  chip.style.cssText=`width:${from.width}px;height:${from.height}px;left:${from.left}px;top:${from.top}px`;
  document.body.append(chip);
  chip.animate(frames(chip,to),{duration,easing:'cubic-bezier(.45,.05,.35,1)'}).onfinish=()=>{chip.remove();done?.()};
}
function toTray(id=current.cup){
  sound.cup();
  if(reduced.matches)return;
  const a=$('#window').getBoundingClientRect(),b=$('#tray').getBoundingClientRect(),size=Math.min(150,a.width*.42);
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
  fly(faceOf(id),{width:size,height:size,left:a.left+a.width/2-size/2,top:a.top+a.height/2-size/2},b,()=>[{transform:'scale(.5)',opacity:0},{transform:'scale(1)',opacity:1,offset:.22},{transform:`translate(${dx*.55}px,${dy*.8}px) scale(.6)`,opacity:1,offset:.68},{transform:`translate(${dx}px,${dy}px) scale(.14)`,opacity:.4}],820,
    ()=>$('#tray').animate([{scale:1},{scale:1.24},{scale:1}],{duration:320,easing:'ease-out'}));
}
$('#add').onclick=()=>{
  const it=chosen();
  change(()=>put(...it),addedText(it[0],it[1]));toTray();$('#oneMore').focus({preventScroll:true});
};
$('#oneMore').onclick=()=>{put(...chosen());toTray()};
$('#oneLess').onclick=()=>{
  const it=chosen();
  if(inTray(...it)>1)put(...it,-1);
  else{change(()=>put(...it,-1),t('انشالت من صينيتك: ','Removed from your tray: ')+nameOf(current));$('#add').focus({preventScroll:true})}
};
hooks.tray.add(counter);hooks.turned.add(counter);hooks.liked.add(favorite);
// A picture chosen in the list travels to the round window.
hooks.picked.add(({src,shot})=>{
  if(reduced.matches||!shot.width)return;
  const to=$('#window').getBoundingClientRect(),size=shot.width;
  fly(src,{width:size,height:size,left:shot.left,top:shot.top+(shot.height-size)/2},to,()=>{
    const cut=(size-shot.height)/2,k=to.width/size,x=to.left+to.width/2-shot.left-size/2,y=to.top+to.height/2-shot.top-shot.height/2;
    return [{transform:'none',clipPath:`inset(${cut}px 0 round 18px)`,borderRadius:0,opacity:1},{transform:`translate(${x}px,${y}px) scale(${k})`,clipPath:`inset(0 0 round ${size/2}px)`,borderRadius:0,opacity:1,offset:.78},{transform:`translate(${x}px,${y}px) scale(${k})`,clipPath:`inset(0 0 round ${size/2}px)`,borderRadius:0,opacity:0}];
  },620);
});
hooks.cover.add(covered=>{scene.pause(covered);latte?.pause(covered)});

/* Arrival. A drop leaves the dripper and opens the window. Once per visit, and any touch skips it. */
let opensAt=0;
(()=>{
  const root=document.documentElement,intro=$('#intro');
  if(!root.classList.contains('arriving')){intro.remove();return}
  opensAt=performance.now()+1650;
  try{sessionStorage.setItem('edma-seen','1')}catch{}
  const place=()=>{const r=$('#window').getBoundingClientRect();intro.style.setProperty('--x',r.left+r.width/2+'px');intro.style.setProperty('--y',r.top+r.height/2+'px');intro.style.setProperty('--r',r.width/2+'px')};
  let done=false;
  const end=()=>{if(done)return;done=true;root.classList.remove('arriving');root.classList.add('arrived');intro.addEventListener('transitionend',()=>intro.remove(),{once:true});setTimeout(()=>intro.remove(),1100)};
  requestAnimationFrame(place);
  document.fonts?.ready.then(place);
  setTimeout(()=>{place();end()},1500);
  for(const k of ['pointerdown','keydown','wheel'])addEventListener(k,()=>{place();end()},{once:true,passive:true});
})();
stage.addEventListener('scroll',()=>{stage.scrollLeft=stage.scrollTop=0}); // For browsers without overflow:clip.
translate();syncPage();
if(latte)whenLost(latteCanvas,()=>{});
document.documentElement.classList.add('ready');
// On the café's own site a copy stays on the phone. Inside Claude's preview this is not offered.
if('serviceWorker' in navigator&&window===window.top&&location.protocol==='https:'){
  // The thermos and box pictures were replaced. Guests who were here before drop the old ones at once.
  self.caches?.delete('edma-menu-2').catch(()=>{});
  addEventListener('load',()=>{
    navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{
      if(!navigator.connection?.saveData)setTimeout(()=>r.active.postMessage(menu.map(it=>new URL(thumbFor(picture(it.cup)),location.href).href)),4000);
    }).catch(()=>{});
  });
}

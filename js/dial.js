// The ring is a dial: turn it and the menu turns with it. A sideways drag slides the next cup into the window.
'use strict';
(()=>{
  const dial=$('#dial circle'),side=$('#side'),frame=$('#window');
  const words=['.eyebrow','h1','#description','#options','#temps','#price','#add','#many'].map(s=>$(s));
  const notch=24,count=menu.length,wrap=i=>(i%count+count)%count;
  const small=new Map();
  function thumb(id){
    if(!small.has(id)){const im=new Image();im.src=thumbFor(id);small.set(id,im.decode().then(()=>im))}
    return small.get(id);
  }
  // Clears the table while the guest looks for the next cup.
  function clearTable(){
    tell('leave');revision++;scene.halt();latte?.stop();sound.stop();zoom(false);
    $('#clean').hidden=$('#again').hidden=true;
    stage.style.setProperty('--hold',$('.table').offsetHeight+'px');stage.classList.add('turning'); // The ring keeps its size under the finger.
  }
  let looking=0;
  function peek(it){
    current=it;syncPage(false);
    const id=picture(it.cup),mine=++looking;
    art.dataset.effect=effectOf(it);art.dataset.group=it.group;art.dataset.key=it.cup;
    thumb(id).then(im=>{
      if(mine!==looking)return;
      hold(im);if(!reduced.matches)ghost.animate([{scale:1.045},{scale:1}],{duration:190,easing:'ease-out'});
    }).catch(()=>{});
    sound.tick();navigator.vibrate?.(6);
    for(const n of [1,2,-1])thumb(picture(menu[wrap(menu.indexOf(it)+n*(wheel?.at<0?-1:1))].cup)).catch(()=>{});
  }

  /* Turning */
  let wheel=null,glide=0;
  const angleOf=e=>{const r=seal.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
  const show=()=>{
    // A light catch at every item, as in a good camera dial.
    const w=wheel,x=w.total;ring.style.rotate=w.base+x-notch/6.283*.6*Math.sin(6.283*x/notch)+'deg';
    const n=Math.round(x/notch);
    if(n===w.at)return;
    if(!w.cleared){w.cleared=true;clearTable()}
    w.at=n;peek(menu[wrap(w.from+n)]);
  };
  function settle(){
    glide=0;const w=wheel;wheel=null;seal.classList.remove('held');
    angle=(w.base+w.total)%360;ring.style.rotate=angle+'deg';
    if(w.cleared){const before=seal.getBoundingClientRect();stage.classList.remove('turning');peeked=true;go(current,w.at<0?-1:1,true,false,before)}
  }
  dial.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||stage.matches('.making'))return;
    e.preventDefault();cancelAnimationFrame(glide);glide=0;
    if(!wheel){stopTurning();ring.getAnimations().forEach(a=>a.cancel());wheel={total:0,at:0,from:menu.indexOf(current),base:angle}}
    Object.assign(wheel,{last:angleOf(e),v:0,t:e.timeStamp});
    dial.setPointerCapture(e.pointerId);seal.classList.add('held');store.set('dialled',true);
    for(const n of [1,-1,2,-2])thumb(picture(menu[wrap(wheel.from+n)].cup)).catch(()=>{});
  });
  dial.addEventListener('pointermove',e=>{
    if(!wheel||!dial.hasPointerCapture(e.pointerId))return;
    const now=angleOf(e),d=(now-wheel.last+540)%360-180,dt=Math.max(1,e.timeStamp-wheel.t);
    wheel.last=now;wheel.t=e.timeStamp;wheel.v=wheel.v*.6+d/dt*.4;wheel.total+=d;show();
  });
  dial.addEventListener('lostpointercapture',e=>{
    if(!wheel||glide)return;
    const still=e.timeStamp-wheel.t>90,a=wheel.total,far=still||reduced.matches?0:Math.max(-168,Math.min(168,wheel.v*300));
    const goal=Math.round((a+far)/notch)*notch,long=reduced.matches?1:240+Math.abs(goal-a)*5;let t0;
    const run=ms=>{
      t0??=ms;const k=Math.min(1,(ms-t0)/long);
      wheel.total=a+(goal-a)*(1-(1-k)**3);show();
      if(k<1)glide=requestAnimationFrame(run);else{wheel.total=goal;show();settle()}
    };
    glide=requestAnimationFrame(run);
  });
  dial.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  // The mouse wheel turns it one item at a time, as long as the page itself has nothing to scroll.
  let rolled=0,rolledAt=0;
  seal.addEventListener('wheel',e=>{
    if(e.ctrlKey||wheel||stage.matches('.making')||document.documentElement.scrollHeight>innerHeight+2)return;
    e.preventDefault();
    const d=(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode===1?22:1),now=performance.now();
    if(now-rolledAt>260)rolled=0;
    rolled+=d;
    if(Math.abs(rolled)>42&&now-(seal.stepped||0)>230){seal.stepped=now;step(Math.sign(rolled));rolled=0}
    rolledAt=now;
  },{passive:false});

  /* Sliding */
  const insetOf=it=>['box','thermos'].includes(it.group)?-1:{stir:-6.8,cocoa:-6.8,ice:-1,steam:-1,pour:1.5}[effectOf(it)]??-2.5;
  const under=.3; // The cup that leaves moves less, so the next one slides over it.
  let drag=null;
  function bring(dir){
    drag.dir=dir;const it=adjacent(dir),id=picture(it.cup);
    const out=insetOf(it);side.hidden=false;side.style.left=side.style.top=out+'%';side.style.width=side.style.height=100-2*out+'%';
    side.src=loaded.has(photoFor(id))?photoFor(id):thumbFor(id);
  }
  function slide(dx){
    const dir=dx<0?1:-1,W=frame.clientWidth*1.03;
    if(drag.dir!==dir)bring(dir);
    drag.dx=dx=Math.max(-W,Math.min(W,dx));
    art.style.transform=`translateX(${dx*under}px)`;side.style.transform=`translateX(${dx+dir*W}px)`;
    ring.style.rotate=angle-dx/W*notch+'deg';
    for(const el of words){el.style.transform=`translateX(${dx*.22}px)`;el.style.opacity=1-Math.min(.75,Math.abs(dx)/W*1.1)}
  }
  function drop(commit){
    const {dir,dx}=drag,W=frame.clientWidth*1.03,end=commit?-dir*W:0,it=adjacent(dir);
    drag=null;sliding=true;
    const o={duration:reduced.matches?1:150+190*Math.abs(end-dx)/W,easing:'cubic-bezier(.25,.7,.25,1)',fill:'forwards'};
    const moves=[art.animate([{transform:`translateX(${dx*under}px)`},{transform:`translateX(${end*under}px)`}],o),
      side.animate([{transform:`translateX(${dx+dir*W}px)`},{transform:`translateX(${end+dir*W}px)`}],o),
      ring.animate([{rotate:angle-dx/W*notch+'deg'},{rotate:angle-end/W*notch+'deg'}],o)];
    if(!commit)for(const el of words)moves.push(el.animate([{transform:el.style.transform||'none',opacity:el.style.opacity||1},{transform:'none',opacity:1}],o));
    moves[1].onfinish=()=>{
      sliding=false;
      if(commit){
        if(side.complete&&side.naturalWidth){hold(side);peeked=true}
        angle=(angle+dir*notch)%360;
      }
      ring.style.rotate=angle+'deg';art.style.transform='';for(const el of words)el.style.transform=el.style.opacity='';
      moves.forEach(m=>m.cancel());
      if(commit){sound.tick();navigator.vibrate?.(6);go(it,dir,true,'text')}
      side.hidden=true;side.removeAttribute('src');
    };
  }
  let sliding=false;
  stage.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'||!e.isPrimary||sliding||wheel||stage.matches('.making'))return;
    const inside=e.target===area;
    if(!inside&&e.target.closest('button,a,input,#dial,#pad'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,inside,axis:'',v:0,lx:e.clientX,lt:e.timeStamp,dx:0,dir:0};
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=Math.max(1,e.timeStamp-drag.lt);
    drag.v=drag.v*.5+(e.clientX-drag.lx)/dt*.5;drag.lx=e.clientX;drag.lt=e.timeStamp;
    if(!drag.axis){
      if(Math.hypot(dx,dy)<10)return;
      drag.axis=Math.abs(dx)>Math.abs(dy)*1.15?'x':'y';
      if(drag.axis==='x'&&!drag.inside){stopTurning();ring.getAnimations().forEach(a=>a.cancel());drag.x+=Math.sign(dx)*10}
    }
    if(drag.axis==='x'&&!drag.inside)slide(e.clientX-drag.x);
  });
  const letGo=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const {axis,inside,v,x,y,t}=drag,dx=e.clientX-x,W=frame.clientWidth;
    if(axis!=='x'){drag=null;return}
    if(inside){
      // The cup itself is for playing. Only a quick flick across it turns the page.
      const quick=e.type==='pointerup'&&e.timeStamp-t<270&&Math.abs(dx)>46&&Math.abs(dx)>Math.abs(e.clientY-y)*1.5;
      if(!quick){drag=null;return}
      scene.release();stopTurning();slide(dx*.35);drop(true);return;
    }
    if(!drag.dir){drag=null;return}
    drop(e.type==='pointerup'&&(Math.abs(drag.dx)>W*.24||Math.abs(v)>.42&&Math.sign(v)===Math.sign(drag.dx)&&Math.abs(drag.dx)>16));
  };
  stage.addEventListener('pointerup',letGo);stage.addEventListener('pointercancel',letGo);

  /* Once, the ring shows that it can be turned. */
  function hint(){
    if(store.get('dialled',false)||reduced.matches||$('dialog[open]')||wheel||drag||stage.matches('.making,.made'))return;
    store.set('dialled',true);stopTurning();
    ring.animate([{rotate:angle+'deg'},{rotate:angle+15+'deg',offset:.3},{rotate:angle-7+'deg',offset:.62},{rotate:angle+'deg'}],{duration:1500,easing:'ease-in-out'});
    toast(t('لفّ دائرة المسند وتنقّل بين الأصناف','Turn the ring to browse the menu'),3600);
  }
  let first=0;
  hooks.served.add(()=>{if(++first===2)setTimeout(hint,2600)});
})();

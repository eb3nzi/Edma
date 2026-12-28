// The guest takes the pitcher: one cup, one pitcher of milk, and the cup keeps what they draw.
'use strict';
const studio=(()=>{
  const panel=$('#studio'),pad=$('#pad'),guide=$('#guide'),shapesBox=$('#shapes');
  const spot=(x,y,r)=>`<g class="spot" transform="translate(${x} ${y})"><circle r="${r}"/><circle r="${r}"/></g>`;
  const way=d=>`<path class="under" d="${d}"/><path class="over" d="${d}"/>`;
  const cut=[way('M0 -.80V.72M-.09 .62 0 .74 .09 .62'),'اسحب خطًا سريعًا من فوق لتحت.','Now pull one quick line from top to bottom.'];
  // Each step: what to show on the cup, and what to say. The last step of a drawing is always the line.
  const shapes={
    heart:{ar:'قلب',en:'Heart',steps:[[spot(0,-.02,.17),'اضغط وسط الكوب وثبّت، وخلّ الحليب يكبر.','Press the middle of the cup and hold. Let the milk spread.'],cut]},
    tulip:{ar:'توليب',en:'Tulip',steps:[
      [spot(0,.34,.15),'صبّ دائرة في أسفل الكوب، ثم ارفع يدك.','Pour a circle low in the cup, then let go.'],
      [spot(0,-.06,.13),'صبّ الثانية فوقها، ثم ارفع يدك.','Pour a second one above it, then let go.'],
      [spot(0,-.46,.11),'والثالثة أصغر، قريبة من الحافة.','And a smaller third one near the rim.'],cut]},
    rosetta:{ar:'ورقة',en:'Rosetta',steps:[[way('M0 .42C.42 .40 .42 .26 0 .27S-.40 .14 0 .12 .35 0 0-.03 -.30-.16 0-.18 .24-.31 0-.33 -.17-.45 0-.48'),'ابدأ من تحت، وهزّ يدك يمين ويسار وأنت طالع.','Start low, and swing left and right on the way up.'],cut]},
    free:{ar:'على كيفك',en:'Your way',steps:[['','صبّ وارسم اللي يعجبك. والعود للخطوط الدقيقة.','Pour whatever you like. The pick is for fine lines.']]}
  };
  let shape=store.get('shape','heart'),step=0,on=false,done=false,rect=null,said='',mark=null,raf=0;
  if(!shapes[shape])shape='heart';
  const held=new Set();
  const view=()=>{const c=latte.spec.cup,close=latte.spec.view.rise?1.75:1.9;return {c,close}};
  const say=(ar,en)=>{const text=t(ar,en);if(text!==said){said=text;$('#step').textContent=text;if(!reduced.matches)$('#step').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260})}};

  function texts(){
    if(!on)return;
    $('#studioHead').textContent=done?t('من يدك','Made by you'):t('ارسمها بنفسك','Pour it yourself');
    shapesBox.hidden=done;
    shapesBox.innerHTML=Object.entries(shapes).map(([k,s])=>`<button data-shape="${k}" aria-pressed="${k===shape}">${t(s.ar,s.en)}</button>`).join('');
    $('#finish i').innerHTML=icon(done?'share':'check');
    $('#finish span').textContent=done?t('صورة للمشاركة','Picture to share'):t('خلاص','Done');
    $('#tool').hidden=done;
    label('#leave','رجوع للمنيو','Back to the menu');label('#fresh','من جديد','Start over');label('#barista','شوف الباريستا','Watch the barista');
    label('#tool','العود للخطوط الدقيقة','Pick for fine lines');label('#shapes','وش ترسم؟','What will you draw?');$('#shapes').removeAttribute('title');
    pad.setAttribute('aria-label',t('الكوب. الأسهم تحرّك الإبريق، والمسافة تصبّ.','The cup. Arrow keys move the pitcher, Space pours.'));
    said='';advise();
  }
  function advise(){
    const g=latte.guest;if(!g)return;
    if(done){say(...verdict);return}
    const s=shapes[shape].steps[step];
    guide.innerHTML=s&&g.tool==='milk'?s[0]:'';
    if(!s)say('جاهزة. اضغط «خلاص» وشوف كوبك كامل.','Ready. Press Done to see the whole cup.');
    else if(g.milk<=0&&g.tool==='milk')say('خلص الحليب. كمّل بالعود، أو اضغط «خلاص».','The pitcher is empty. Finish with the pick, or press Done.');
    else if(g.tool==='stick')say('اسحب العود على الحليب وشكّل فيه.','Drag the pick through the milk to shape it.');
    else say(s[1],s[2]);
    $('#finish').classList.toggle('ready',!s||g.milk<=0);
  }
  // Follows the pour and moves the guide on when a step is done.
  function watch(g){
    seal.style.setProperty('--milk',g.milk.toFixed(3));
    sound.pour(g.flow);
    guide.classList.toggle('busy',g.down);
    const m=mark;
    if(g.down&&!m.down)Object.assign(m,{down:true,from:g.poured,y0:g.y,low:g.y,high:g.y,turns:0,line:0,dx:0,x:g.x,y:g.y});
    if(g.down){
      const dx=g.x-m.x,dy=g.y-m.y;
      if(Math.abs(dx)>.004){if(dx*m.dx<0)m.turns++;m.dx=dx}
      if(g.line>.45&&dy>0)m.line+=dy;
      m.high=Math.min(m.high,g.y);m.x=g.x;m.y=g.y;
    }
    const list=shapes[shape].steps,s=list[step],milk=g.poured-m.from,last=step===list.length-1;
    if(s&&shape!=='free'&&g.tool==='milk'){
      let next=false;
      if(last)next=m.line>.75&&!g.down;
      else if(shape==='heart')next=milk>.20&&!g.down&&m.down;
      else if(shape==='tulip')next=milk>.045&&!g.down&&m.down;
      else next=milk>.10&&m.turns>5&&m.y0-m.high>.3&&!g.down&&m.down;
      if(next){step++;m.line=0;advise()}
      else if(shape==='heart'&&step===0&&milk>.30)say('ممتاز، ارفع يدك الحين.','Lovely. Now let go.');
    }
    if(!g.down)m.down=false;
    if(g.milk<=0&&!m.empty){m.empty=true;advise()}
  }
  function begin(){
    const {close}=view();
    if(!latte.take({zoom:close,size:latte.spec.view.rise?.72:.6,watch}))return false;
    done=false;step=0;mark={from:0,down:false,line:0,y0:0,high:0,turns:0};held.clear();
    $('#tool').setAttribute('aria-pressed','false');
    seal.style.setProperty('--milk',1);seal.style.setProperty('--turned',-angle+'deg');
    guide.toggleAttribute('hidden',false);guide.classList.remove('busy');
    const [,,rx,ry]=latte.spec.cup;guide.style.width=rx*close*200+'%';guide.style.height=ry*close*200+'%';
    pad.hidden=false;stage.classList.add('making');stage.classList.remove('made');texts();
    return true;
  }
  function enter(){
    if(on||!latte||!drawn(current.cup)||reduced.matches)return;
    if(!latte.canGuest){again();return}
    const before=seal.getBoundingClientRect();
    finishDrawing();sound.stop();zoom(false);scene.halt();$('#clean').hidden=true;
    on=true;panel.hidden=false;$('.copy').hidden=true;
    if(!begin()){leave();return}
    grow(before);hush();
    store.set('poured',9);
  }
  // The ring takes the room that the text no longer needs.
  function grow(before){
    settleRing(before);
    (panel.hidden?$('.copy'):panel).animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
  }
  function leave(){
    if(!on)return;
    on=false;done=false;sound.pour(0);panel.hidden=true;$('.copy').hidden=false;pad.hidden=true;guide.toggleAttribute('hidden',true);guide.innerHTML='';
    stage.classList.remove('making','made');cancelAnimationFrame(raf);raf=0;
  }
  // Back to the menu. The cup keeps the drawing until another drink comes.
  function close(){
    const g=latte?.guest,before=seal.getBoundingClientRect(),kept=g&&(g.poured>.02);
    const wasDone=done;leave();grow(before);
    if(kept){if(!wasDone){latte.finish();sweep()}scene.start()}else back();
    $('#again').focus({preventScroll:true});
  }
  function back(){latte.set(...onStage);latte.rest();scene.start();idleSince=performance.now()}
  let verdict=['',''];
  // How alike the two halves are, around the drawing's own middle.
  function balance(){
    const m=latte.milkMap();if(!m)return null;
    const n=m.grid,k=4;let sum=0,mx=0;
    for(let j=0;j<n;j+=k)for(let i=0;i<n;i+=k){const v=m.at(i,j)>.5?1:0;sum+=v;mx+=v*i}
    if(sum<60)return null;
    mx/=sum;let same=0,all=0;
    for(let j=0;j<n;j+=k)for(let i=k;i<n;i+=k){
      const a=m.at(i,j)>.5,o=Math.round(2*mx-i),b=o>=0&&o<n?m.at(o,j)>.5:false;
      if(a||b){all++;if(a&&b)same++}
    }
    return Math.round(100*same/all);
  }
  function finish(){
    const g=latte.guest;if(!g)return;
    if(g.poured<.02){say('باقي ما صبّيت. اضغط على الكوب وثبّت.','Nothing poured yet. Press the cup and hold.');return}
    done=true;let even=null;try{even=balance()}catch{}
    latte.finish();sound.pour(0);sound.cup();
    guide.toggleAttribute('hidden',true);pad.hidden=true;stage.classList.add('made');stage.classList.remove('making');
    const known=shape!=='free'&&even!==null;
    verdict=!known?['كوب ما له ثاني. تقدر ترشّ عليه كاكاو بعد.','One of a kind. You can still dust it with cocoa.']
      :even>=88?[`تناظر رسمتك ${even}%. يد باريستا! رشّ عليها كاكاو إذا ودك.`,`${even}% even on both sides. A barista's hand! Dust it with cocoa if you like.`]
      :even>=74?[`تناظر رسمتك ${even}%. قريبة من الباريستا.`,`${even}% even on both sides. Close to the barista's.`]
      :[`تناظر رسمتك ${even}%. كل كوب يطلع أحلى من اللي قبله.`,`${even}% even on both sides. Every cup gets better.`];
    texts();scene.start();
    if(!reduced.matches)setTimeout(()=>on&&done&&sweep(),650);
    setTimeout(()=>{try{keepSmall()}catch{}},1050);
    $('#finish').classList.add('ready');$('#finish').focus({preventScroll:true});
  }
  // The cup in the tray shows the guest's own drawing.
  function keepSmall(){
    if(!latte.guest||!done)return;
    const c=document.createElement('canvas'),px=168;c.width=c.height=px;
    c.getContext('2d').drawImage(latte.still(600),0,0,px,px);
    const url=c.toDataURL('image/jpeg',.82);if(url.length<60000)store.set('art-'+current.cup,url);
  }
  const at=e=>{
    const {c,close}=view(),lift=e.pointerType==='touch'?[-.085,-.115]:[0,0]; // The milk lands above the fingertip, where it can be seen.
    if(latte.toCup)return latte.toCup(e,lift);                               // A full-screen page knows where its cup is.
    rect=latteCanvas.getBoundingClientRect();
    return [((e.clientX-rect.left)/rect.width-.5+lift[0])/(close*c[2]),((e.clientY-rect.top)/rect.height-.5+lift[1])/(close*c[3])];
  };
  pad.addEventListener('pointerdown',e=>{
    if(!on||done||!e.isPrimary||e.button!==0)return;
    e.preventDefault();pad.setPointerCapture(e.pointerId);latte.hand(...at(e),true);
    if(e.pointerType==='touch')navigator.vibrate?.(8);
  });
  pad.addEventListener('pointermove',e=>{
    if(!on||done||!e.isPrimary)return;
    const down=pad.hasPointerCapture(e.pointerId);
    if(e.pointerType==='touch'&&!down)return;
    latte.hand(...at(e),down);
  });
  const up=e=>{if(on&&e.isPrimary){latte.letGo(e.pointerType==='touch')}};
  pad.addEventListener('pointerup',e=>{if(pad.hasPointerCapture(e.pointerId))pad.releasePointerCapture(e.pointerId)});
  pad.addEventListener('lostpointercapture',up);
  pad.addEventListener('pointerleave',e=>{if(on&&e.pointerType==='mouse'&&!pad.hasPointerCapture(e.pointerId))latte.letGo()});
  pad.addEventListener('contextmenu',e=>e.preventDefault());
  // The same cup from the keyboard.
  const keysAt={x:0,y:0};
  function drive(ms){
    raf=0;if(!on||done||!held.size)return;
    const dt=Math.min(.05,(ms-(drive.last||ms))/1000);drive.last=ms;
    const v=1.1*dt;
    keysAt.x+=((held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0))*v;keysAt.y+=((held.has('ArrowDown')?1:0)-(held.has('ArrowUp')?1:0))*v;
    const r=Math.hypot(keysAt.x,keysAt.y);if(r>.88){keysAt.x*=.88/r;keysAt.y*=.88/r}
    latte.hand(keysAt.x,keysAt.y,held.has(' '));raf=requestAnimationFrame(drive);
  }
  pad.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;
    e.preventDefault();held.add(e.key);if(!raf){drive.last=0;raf=requestAnimationFrame(drive)}
  });
  pad.addEventListener('keyup',e=>{held.delete(e.key);if(on&&!done&&latte.guest?.shown)latte.hand(keysAt.x,keysAt.y,held.has(' '))});
  pad.addEventListener('blur',()=>{held.clear();latte?.letGo()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&on&&!$('dialog[open]')){e.preventDefault();close()}});

  $('#again').onclick=enter;
  $('#leave').onclick=close;
  $('#fresh').onclick=()=>{scene.halt();$('#clean').hidden=true;begin()};
  $('#barista').onclick=()=>{const before=seal.getBoundingClientRect();leave();grow(before);again()};
  $('#tool').onclick=()=>{
    const g=latte.guest;if(!g)return;
    g.tool=g.tool==='milk'?'stick':'milk';$('#tool').setAttribute('aria-pressed',String(g.tool==='stick'));advise();
  };
  $('#finish').onclick=()=>done?keepsake():finish();
  shapesBox.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    shape=b.dataset.shape;store.set('shape',shape);begin();
  };
  hooks.leave.add(leave);hooks.words.add(texts);

  /* The picture to share: the cup inside the ring, on the ground of the brand. */
  const drawings=new Map();
  const vector=url=>{
    if(!drawings.has(url)){
      const load=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src});
      drawings.set(url,fetch(url).then(r=>r.text()).then(x=>load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x.includes(' width=')&&/<svg[^>]* width=/.test(x)?x:x.replace('<svg','<svg width="1000" height="1000"')))).catch(()=>load(url)));
    }
    return drawings.get(url);
  };
  async function poster(){
    const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;
    const x=c.getContext('2d'),cup=latte.still(1254),name=nameOf(current);
    const [musnad,ripples,logo]=await Promise.all(['img/brand/musnad.svg','img/brand/ripples.svg','img/brand/logo.svg'].map(vector));
    await document.fonts?.load('650 90px Alexandria',name).catch(()=>{});
    let g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a1912');g.addColorStop(.55,'#201410');g.addColorStop(1,'#150c09');x.fillStyle=g;x.fillRect(0,0,W,H);
    g=x.createRadialGradient(W/2,560,60,W/2,560,760);g.addColorStop(0,'#a3592c88');g.addColorStop(1,'#a3592c00');x.fillStyle=g;x.fillRect(0,0,W,H);
    const tint=(im,w,h,from,to)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const y=k.getContext('2d');y.drawImage(im,0,0,w,h);y.globalCompositeOperation='source-in';const f=y.createLinearGradient(0,0,w,h);f.addColorStop(0,from);f.addColorStop(1,to);y.fillStyle=f;y.fillRect(0,0,w,h);return k};
    // The ripples are lines without a fill, so they are drawn as they are and coloured after.
    x.globalAlpha=.16;{const lines=tint(ripples,1200,1200,'#ca925c','#ca925c');x.drawImage(lines,-420,520);x.save();x.translate(W,0);x.rotate(Math.PI);x.drawImage(lines,-420,-830);x.restore()}x.globalAlpha=1;
    const R=430,cy=575;
    x.save();x.beginPath();x.arc(W/2,cy,R*.852,0,7);x.shadowColor='#0c0506cc';x.shadowBlur=70;x.shadowOffsetY=26;x.fillStyle='#e6c399';x.fill();x.restore();
    x.save();x.beginPath();x.arc(W/2,cy,R*.852,0,7);x.clip();
    const w=R*.852*2*1.62;x.drawImage(cup,W/2-w/2-(latte.spec.cup[0]-.5)*w,cy-w/2-(latte.spec.cup[1]-.5)*w*.6,w,w);
    if(canvas.width)x.drawImage(canvas,0,canvas.height-canvas.width,canvas.width,canvas.width,W/2-w/2-(latte.spec.cup[0]-.5)*w,cy-w/2-(latte.spec.cup[1]-.5)*w*.6,w,w);
    x.restore();
    x.drawImage(tint(musnad,1000,1000,'#edb57b','#c98a50'),W/2-R,cy-R,R*2,R*2);
    x.textAlign='center';x.direction=t('rtl','ltr');x.fillStyle='#fff3df';
    let px=84;do{x.font=`650 ${px}px Alexandria,sans-serif`;px-=4}while(x.measureText(name).width>900&&px>40);
    x.fillText(name,W/2,1130);
    x.fillStyle='#edb57b';x.font='440 35px Alexandria,sans-serif';x.fillText(t('رسمتها بيدي على منيو إدما','Poured by hand on the EDMA menu'),W/2,1194);
    const lw=170,lh=lw*101.89/314.81;x.drawImage(logo,W/2-lw/2,1240,lw,lh);
    x.fillStyle='#d6bfa9';x.font='400 25px Alexandria,sans-serif';x.direction='ltr';
    x.textAlign='left';x.fillText('@EDMA.1',84,1282);x.textAlign='right';x.direction=t('rtl','ltr');x.fillText(t('الشملي، حائل','Al-Shamli, Hail'),W-84,1282);
    return c;
  }
  let file=null,saver=null,called='edma-cup.jpg';
  // Inside Claude's preview the picture is saved through Claude's own save window.
  if(window!==window.top)window.claude?.use?.('downloads').then(d=>{saver=d}).catch(()=>{});
  const holdNote=()=>matchMedia('(pointer:coarse)').matches?t('اضغط مطوّلًا على الصورة لحفظها.','Press and hold the picture to save it.'):t('اضغط على الصورة بالزر الأيمن لحفظها.','Right-click the picture to save it.');
  // make: draws the picture. A page can hand in its own, with a heading, a description and a file name.
  async function keepsake({make=typeof pagePoster==='function'?pagePoster:poster,b=$('#finish'),head=['كوبك من يدك','Your cup'],about=[' من رسمك',' poured by you'],name='edma-cup.jpg'}={}){
    b.disabled=true;
    try{
      const c=await make(),url=c.toDataURL('image/jpeg',.92);called=name;
      const bytes=atob(url.split(',')[1]),raw=new Uint8Array(bytes.length);for(let i=0;i<raw.length;i++)raw[i]=bytes.charCodeAt(i);
      file=new File([raw],name,{type:'image/jpeg'});$('#keepHead').dataset.ar=head[0];$('#keepHead').dataset.en=head[1];$('#keepHead').textContent=t(...head);
      $('#keepShot').width=c.width;$('#keepShot').height=c.height;$('#keepShot').src=url;$('#keepShot').alt=nameOf(current)+t(...about);$('#save').href=url;$('#save').download=name;
      // Some apps that show this page inside themselves allow neither sharing nor saving. A long press always works.
      let can=false;try{can=!!navigator.canShare?.({files:[file]})}catch{}
      const framed=window!==window.top;
      $('#share').hidden=!can||framed;$('#save').hidden=framed&&!saver;$('.keepActions').hidden=framed&&!saver;
      $('#keepNote').innerHTML=framed&&!saver?holdNote():t('ووسمنا في إنستقرام <bdi dir="ltr">@EDMA.1</bdi>','Tag us on Instagram <bdi>@EDMA.1</bdi>');
      $('#keepsake').showModal();
    }catch{toast(t('ما قدرنا نجهّز الصورة. جرّب مرة ثانية.','The picture could not be made. Please try again.'))}
    b.disabled=false;
  }
  $('#save').onclick=e=>{
    if(!saver)return;
    e.preventDefault();
    saver.save({filename:called,data:file}).then(()=>toast(t('انحفظت الصورة','Picture saved'))).catch(err=>{
      if(err?.code==='declined'||err?.code==='rate_limited')return;
      saver=null;$('.keepActions').hidden=true;$('#keepNote').textContent=holdNote();
    });
  };
  $('#share').onclick=()=>{navigator.share({files:[file]}).catch(err=>{if(err.name!=='AbortError'){$('#share').hidden=true;$('#keepNote').textContent=holdNote()}})};

  /* The pitcher button says what it does until the guest has tried it. */
  let nudge=0;
  function hush(){clearTimeout(nudge);$('#again').classList.remove('tell')}
  function hint(){
    if(reduced.matches||on||$('#again').hidden||store.get('poured',0)>3)return;
    $('#again').classList.add('tell');clearTimeout(nudge);nudge=setTimeout(hush,5200);store.set('poured',store.get('poured',0)+1);
  }
  hooks.leave.add(hush);hooks.drawn.add(hint);
  return {get on(){return on},get done(){return done},leave,keep:keepsake};
})();

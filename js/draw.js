// Edma's optional draw. Names live only in the open dialog.
(() => {
  const modal=$('#draw'), disk=$('#turntable'), saucer=$('#saucer'), pin=$('#needle');
  const cup=$('.smallCup'), people=$('#guests'), spinButton=$('#spin');
  const minCount=2, maxCount=8, tau=Math.PI*2;
  const ink='#391c11', milk='#fff6e4';
  const shades=[
    ['#a0462b',milk],['#f4cc8e',ink],['#596441',milk],['#edab72',ink],
    ['#733443',milk],['#ead5af',ink],['#395549',milk],['#d69548',ink]
  ];
  const number=i=>String(i).replace(/\d/g,d=>language?d:'٠١٢٣٤٥٦٧٨٩'[d]);
  const guest=i=>t('الضيف ','Guest ')+number(i+1);
  const degrees=n=>((n%360)+360)%360;
  const ordinal=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن'];
  let names=[], captions=[], phase='idle', angle=0, frame=0, gesture=null;
  const displayName=i=>names[i].trim()||guest(i);
  const normalized=name=>name.trim().normalize('NFKC').toLowerCase().replace(/[\sـ\u064b-\u065f]/g,'');
  const sameName=i=>names.some((_,j)=>i!==j && normalized(displayName(j))===normalized(displayName(i)));

  // Uniform index even for group sizes which do not divide 2^32.
  function drawIndex(n){
    const value=new Uint32Array(1);
    const limit=Math.floor(4294967296/n)*n;
    do { window.crypto.getRandomValues(value) } while(value[0]>=limit);
    return value[0]%n;
  }
  function setAngle(value){
    angle=value;
    disk.style.transform='rotate('+value+'deg)';
    // Keep names upright in both writing directions.
    for(const el of captions)el.style.transform='translate(-50%,-50%) rotate('+(-value)+'deg)';
  }
  function lettering(){
    captions.forEach((el,i)=>{
      const name=displayName(i);
      el.firstElementChild.textContent=name;
      el.classList.toggle('unnamed',!names[i].trim());
      el.classList.toggle('longName',Array.from(name).length>8);
      const badge=el.lastElementChild;
      badge.hidden=!sameName(i);
      badge.textContent=number(i+1);
    });
  }
  function paint(){
    const n=names.length, slice=360/n;
    const stops=[];
    captions=[];disk.replaceChildren();
    names.forEach((_,i)=>{
      const start=i*slice,end=(i+1)*slice;
      const [color,text]=shades[i];
      stops.push(color+' '+start+'deg '+end+'deg');
      const separator=document.createElement('i');
      separator.className='spoke';
      separator.style.transform='rotate('+start+'deg)';
      const el=document.createElement('span');
      el.className='placeName';
      el.dataset.seat=number(i+1);
      const a=(start+slice*.5)*tau/360;
      el.style.left=50+33.7*Math.sin(a)+'%';
      el.style.top=50-33.7*Math.cos(a)+'%';
      el.style.color=text;
      el.append(document.createElement('bdi'),document.createElement('small'));
      disk.append(separator,el);
      captions.push(el);
    });
    disk.style.backgroundImage='conic-gradient('+stops.join(',')+')';
    disk.style.setProperty('--slice',slice+'deg');
    disk.dataset.count=n;
    setAngle(0);
    lettering();
  }
  function inputs(){
    people.replaceChildren();
    names.forEach((name,i)=>{
      const row=document.createElement('label');
      const tag=document.createElement('span');
      tag.textContent=number(i+1);
      tag.style.background=shades[i][0];
      tag.style.color=shades[i][1];
      const field=document.createElement('input');
      field.type='text';field.dir='auto';field.value=name;
      field.maxLength=24;field.autocomplete='off';field.spellcheck=false;
      field.setAttribute('autocorrect','off');
      field.placeholder=t('الاسم '+ordinal[i],'Name '+number(i+1));
      field.setAttribute('aria-label',field.placeholder+t('، اختياري',', optional'));
      field.enterKeyHint=i===names.length-1?'done':'next';
      field.oninput=()=>{
        names[i]=field.value;
        lettering();
      };
      field.onkeydown=event=>{
        if(event.key!=='Enter'||event.isComposing)return;
        event.preventDefault();
        const next=row.nextElementSibling;
        if(next)next.querySelector('input').focus();
        else field.blur();
      };
      row.append(tag,field);
      people.append(row);
    });
    $('#guestCount').textContent=number(names.length);
    modal.dataset.size=names.length;
  }
  function setPhase(value){
    phase=value;modal.dataset.phase=phase;
    const busy=phase==='spinning',won=phase==='won';
    $('#drawHead').textContent=won?t('كثر الله خيرك','Thank you!'):t('مين يعزم اليوم؟','Who’s treating?');
    // Keep the space for the guest list so the wheel stays under the pointer.
    $('#guestSetup').inert=won;
    $('#drawResult').hidden=!won;
    $('#editGuests').hidden=!won;
    $('#fewer').disabled=busy||won||names.length<=minCount;
    $('#more').disabled=busy||won||names.length>=maxCount;
    people.querySelectorAll('input').forEach(el=>el.disabled=busy||won);
    spinButton.disabled=busy;
    $('#spin span').textContent=busy?t('الفنجان يختار…','Spinning…'):won?t('لفّة ثانية','Spin again'):t('لفّ الفنجان','Spin the cup');
    if(!won){
      $('#hostName').textContent='';
      $('#seat').textContent='';
      $('#announce').textContent=busy?t('الفنجان يختار','Spinning'):'';
      disk.style.removeProperty('--chosen');
      captions.forEach(el=>el.classList.remove('picked'));
      $('.celebrate').replaceChildren();
    }
  }
  function groupSize(diff){
    if(phase!=='idle'||names.length+diff<minCount||names.length+diff>maxCount)return;
    if(diff===1)names.push('');else names.pop();
    inputs();paint();setPhase('idle');
  }
  function open(){
    if(modal.open)return;
    cancelAnimationFrame(frame);frame=0;gesture=null;
    pin.style.transform='';cup.style.transform='';
    label('#fewer','تقليل عدد المشاركين','Remove one guest');
    label('#more','زيادة عدد المشاركين','Add one guest');
    cup.querySelector('img').src=photoFor('espresso');
    names=['',''];
    inputs();paint();setPhase('idle');
    modal.showModal();modal.scrollTop=0;
  }
  function celebrate(){
    const holder=$('.celebrate');
    if(reduced.matches)return;
    const bounds=holder.getBoundingClientRect(), center=saucer.getBoundingClientRect();
    const x=center.left+center.width/2-bounds.left,y=center.top+center.height/2-bounds.top;
    for(let i=0;i<42;i++){
      const a=Math.random()*tau,dist=center.width*(.57+Math.random()*.55);
      const dx=Math.sin(a)*dist,dy=Math.cos(a)*dist;
      const chip=document.createElement('i');
      chip.style.left=x+'px';chip.style.top=y+'px';
      chip.style.background=['#dfa866','#ffe1a2','#bc5431','#fcf3db','#b1b978'][i%5];
      holder.append(chip);
      const burst=chip.animate([
        {transform:'translate(0,0) scale(.4)',opacity:0},
        {transform:'translate('+dx*.5+'px,'+dy*.5+'px) rotate(120deg)',opacity:1,offset:.24},
        {transform:'translate('+dx+'px,'+(dy+75)+'px) rotate(390deg)',opacity:0}
      ],{duration:950+Math.random()*600,delay:Math.random()*90,easing:'cubic-bezier(.2,.62,.26,1)'});
      burst.onfinish=()=>chip.remove();
    }
  }
  function finish(index,stop){
    frame=0;
    setAngle(degrees(stop));
    pin.style.transform='';cup.style.transform='';
    disk.style.setProperty('--chosen',index*360/names.length+'deg');
    captions[index].classList.add('picked');
    const host=displayName(index);
    $('#hostName').textContent=host;
    $('#seat').textContent=sameName(index)?guest(index):'';
    setPhase('won');
    $('#announce').textContent=t('كثر الله خيرك، العزيمة على ','Thank you! This round is on ')+host+' '+$('#seat').textContent;
    modal.scrollTop=0;
    celebrate();
  }
  function spin(direction=1){
    if(!modal.open||phase==='spinning')return;
    gesture=null;
    document.activeElement?.blur();
    const n=names.length, slice=360/n, index=drawIndex(n);
    const start=angle;
    // The fixed pointer is at twelve o'clock. A small offset keeps it well
    // inside the chosen sector regardless of the direction or previous spin.
    const target=-(index+.5+(Math.random()-.5)*.17)*slice;
    const stop=start+direction*(4*360+degrees(direction*(target-start)));
    const duration=3550;
    setPhase('spinning');modal.scrollTop=0;
    if(reduced.matches){finish(index,stop);return}
    let then;
    function step(now){
      if(!modal.open||phase!=='spinning')return;
      if(then===undefined)then=now;
      const u=Math.min(1,(now-then)/duration);
      if(u>=1||reduced.matches){finish(index,stop);return}
      // Smooth take-off, then a long coast with zero speed at rest.
      const progress=1-(1-u)**4*(1+4*u);
      const next=start+(stop-start)*progress;
      setAngle(next);
      const tick=degrees(next)%slice;
      const lift=Math.max(0,1-Math.min(tick,slice-tick)/10);
      pin.style.transform='rotate('+(-direction*lift*13)+'deg)';
      cup.style.transform='rotate('+(-direction*360*progress)+'deg)';
      frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  $('#treat').onclick=open;
  $('#more').onclick=()=>groupSize(1);
  $('#fewer').onclick=()=>groupSize(-1);
  spinButton.onclick=()=>spin();
  $('#editGuests').onclick=()=>{paint();setPhase('idle');modal.scrollTop=0};
  // A tap or a flick also starts a draw. A flick changes direction only.
  saucer.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||phase!=='idle')return;
    const rect=saucer.getBoundingClientRect();
    gesture={x:e.clientX,y:e.clientY,cx:rect.left+rect.width/2,cy:rect.top+rect.height/2};
    saucer.setPointerCapture(e.pointerId);
  };
  saucer.onpointerup=e=>{
    if(!e.isPrimary||!gesture||phase!=='idle')return;
    const {x,y,cx,cy}=gesture;gesture=null;
    const dx=e.clientX-x,dy=e.clientY-y;
    spin(Math.hypot(dx,dy)>12&&(x-cx)*dy-(y-cy)*dx<0?-1:1);
  };
  saucer.onpointercancel=()=>{gesture=null};
  modal.addEventListener('close',()=>{
    if(modal.open)return;
    cancelAnimationFrame(frame);frame=0;gesture=null;
    names=[];captions=[];people.replaceChildren();disk.replaceChildren();
    pin.style.transform='';cup.style.transform='';
    setPhase('idle');
  });
  window.addEventListener('pagehide',()=>{if(modal.open)modal.close()});
  const url=new URL(location.href);
  if(url.searchParams.get('draw')==='1'){
    url.searchParams.delete('draw');
    try{history.replaceState(null,'',url)}catch{}
    open();
  }
})();

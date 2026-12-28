// The full list, the tray, the cashier's screen and the helper that picks for the guest. Every design of the menu uses this file.
// The page around it provides go(item).
'use strict';
const finder=$('#finder'),q=$('#q');
let savedOnly=false,filter='';
const artOf=id=>store.get('art-'+id,null);   // The guest's own latte art, kept on this phone only.
const faceOf=(id,i)=>artOf(id)||thumbFor(picture(id,i));
const pieces=n=>language?`${n} ${n===1?'item':'items'}`:n===1?'صنف واحد':n===2?'صنفين':n<11?`${n} أصناف`:`${n} صنف`;

const narrow=matchMedia('(max-width:740px),(max-aspect-ratio:4/5)');
let toastTimer=0;
// A short message. With act and run it also carries one button, such as undo.
function toast(text,long=1900,act='',run){
  const el=$('#toast'),words=document.createElement('span');
  ($('dialog[open]')||$('#app')).append(el);words.textContent=text;el.replaceChildren(words);
  el.classList.toggle('can',!!act);
  const hide=()=>el.classList.remove('on');
  if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{hide();run()};el.append(b)}
  // On a phone it stands above the name, so that the counter under it stays free.
  const name=narrow.matches&&!$('dialog[open]')&&$('.copy .eyebrow:not([hidden])');
  el.style.bottom=name&&name.offsetParent?$('#app').getBoundingClientRect().bottom-name.getBoundingClientRect().top+10+'px':'';
  void el.offsetWidth;el.classList.add('on');
  clearTimeout(toastTimer);toastTimer=setTimeout(hide,long);
}

/* The tray */
let order=store.get('tray',[]).filter(l=>byId(l.id)&&l.n>0),note=store.get('note',''),people=1;
const lineKey=l=>[l.id,l.o||0,l.h||0].join(':');
const linePrice=l=>priceAt(byId(l.id),l.o||0,l.h||0)*l.n;
const lineDetail=l=>{const it=byId(l.id);return [it.opts&&t(it.opts[l.o||0].l,it.opts[l.o||0].en),it.temps&&t(...it.temps[l.h||0]),it.note&&t(...it.note)].filter(Boolean).map(x=>`<bdi>${x}</bdi>`).join(' · ')};
const sumOf=()=>order.reduce((s,l)=>s+linePrice(l),0);
const countOf=()=>order.reduce((s,l)=>s+l.n,0);
const inTray=(id,o=0,h=0)=>order.find(l=>lineKey(l)===lineKey({id,o,h}))?.n||0;
const ofItem=id=>order.reduce((s,l)=>s+(l.id===id?l.n:0),0);
function badge(){
  const n=countOf(),b=$('#trayCount');
  b.hidden=!n;b.textContent=n;
  label('#tray',n?`صينيتي، ${n}`:'صينيتي',n?`My tray, ${n}`:'My tray');
}
function saveOrder(){store.set('tray',order);badge();tell('tray')}
// One more of something, or n more. A negative n takes some away.
function put(id,o=0,h=0,n=1){
  const line=order.find(l=>lineKey(l)===lineKey({id,o,h}));
  if(line){line.n=Math.min(50,line.n+n);if(line.n<1)order.splice(order.indexOf(line),1)}
  else if(n>0)order.push({id,o,h,n});
  saveOrder();
}
// Changes the tray, says so and offers to take it back.
function change(work,say){
  const before=JSON.stringify(order);work();
  toast(say,4200,t('تراجع','Undo'),()=>{order=JSON.parse(before);saveOrder();if($('#order').open)drawOrder()});
}
const addedText=(id,o=0)=>{const it=byId(id);return t('انضافت لصينيتك: ','Added to your tray: ')+nameOf(it)+(it.opts?` (${t(it.opts[o].l,it.opts[o].en)})`:'')};
function suggestion(){
  const kinds=order.map(l=>byId(l.id));
  if(!kinds.length)return null;
  const sweet=kinds.some(i=>i.section==='sweets'),drink=kinds.find(i=>!['sweets','box','thermos'].includes(i.section));
  if(drink&&!sweet)return byId(pairs[drink.section]);
  if(sweet&&!drink)return byId(pairs.sweets);
  return null;
}
const lastOrder=()=>store.get('last',[]).filter(l=>byId(l.id)&&l.n>0);
const shortLine=l=>`${l.n>1?l.n+' × ':''}${nameOf(byId(l.id))}`;
function emptyTray(){
  const last=lastOrder();
  return `<div class="empty">${icon('tray')}<p>${t('صينيتك فاضية. اختر اللي يعجبك وأضفه.','Your tray is empty. Pick something you like and add it.')}</p>
    ${last.length?`<div class="last"><small>${t('آخر طلب لك','Your last order')}</small><div>${last.slice(0,4).map(l=>`<img alt="" width="52" height="52" src="${faceOf(l.id,l.o||0)}">`).join('')}</div><strong>${last.map(shortLine).join(t('، ',', '))}</strong><button id="redo">${icon('reset')}${t('أعد نفس الطلب','Order it again')}</button></div>`:''}
    <button id="ask" class="ghostly">${icon('trio')}${t('محتار؟ نختار لك','Can’t decide? Let us pick')}</button></div>`;
}
function drawOrder(){
  const lines=$('#lines');
  $('.sum').hidden=!order.length;
  lines.innerHTML=order.length?order.map((l,i)=>{
    const it=byId(l.id),detail=lineDetail(l);
    return `<div class="line"><button class="see" data-see="${l.id}" aria-label="${nameOf(it)}"><img alt="" width="64" height="64" src="${faceOf(l.id,l.o||0)}"></button><div><strong>${nameOf(it)}</strong>${detail?`<small>${detail}</small>`:''}${money(linePrice(l))}</div>
      <div class="stepper" dir="ltr"><button data-less="${i}" aria-label="${t('أقل','Less')}, ${nameOf(it)}">${icon('minus')}</button><output>${l.n}</output><button data-more="${i}" aria-label="${t('أكثر','More')}, ${nameOf(it)}">${icon('plus')}</button></div></div>`;
  }).join(''):emptyTray();
  $('#sumPrice').innerHTML=money(sumOf());
  drawSplit();
  $('#wa').href='https://wa.me/?text='+encodeURIComponent(orderText());
  const it=suggestion(),pair=$('#pair');
  pair.hidden=!it;
  if(it)pair.innerHTML=`<img alt="" width="58" height="58" src="${faceOf(it.cup)}"><div><small>${it.section==='sweets'?t('يليق معها','Goes well with it'):t('وش يليق مع الحلى؟','To drink with it')}</small><strong>${nameOf(it)}</strong></div>${money(priceAt(it))}<button data-pair="${it.cup}">${icon('plus')}<span class="sr">${t('أضف','Add')} ${nameOf(it)}</span></button>`;
}
function drawSplit(){
  const each=sumOf()/people;
  $('#people').textContent=people;
  $('#each').innerHTML=people>1?`<small>${t('للواحد','Each')}</small>${money(Number.isInteger(each)?each:each.toFixed(2))}`:'';
  $('#splitLess').disabled=people<2;
}
// The order in plain words, to send to whoever is at the counter.
function orderText(){
  const rows=order.map(l=>{const it=byId(l.id),d=[it.opts&&t(it.opts[l.o||0].l,it.opts[l.o||0].en),it.temps&&t(...it.temps[l.h||0])].filter(Boolean).join('، ');return `${l.n} × ${nameOf(it)}${d?` (${d})`:''}`});
  return [t('طلبي من إدما:','My order from EDMA:'),...rows,note.trim()&&t('ملاحظة: ','Note: ')+note.trim(),t(`المجموع: ${sumOf()} ريال`,`Total: ${sumOf()} SAR`)].filter(Boolean).join('\n');
}
function openTray(){people=1;$('#note').value=note;drawOrder();if(!$('#order').open)$('#order').showModal()}
$('#tray').onclick=openTray;
$('#note').oninput=e=>{note=e.target.value;store.set('note',note);$('#wa').href='https://wa.me/?text='+encodeURIComponent(orderText())};
$('#note').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('#splitLess').onclick=()=>{people=Math.max(1,people-1);drawSplit()};
$('#splitMore').onclick=()=>{people=Math.min(30,people+1);drawSplit()};
$('#order').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.id==='redo'){order=lastOrder();saveOrder();drawOrder();return}
  if(b.id==='ask'){$('#order').close();openAdvice();return}
  if(b.dataset.see){$('#order').close();go(byId(b.dataset.see));return}
  if(b.dataset.more){const l=order[+b.dataset.more];put(l.id,l.o,l.h)}
  else if(b.dataset.less){
    const l=order[+b.dataset.less];
    if(l.n>1)put(l.id,l.o,l.h,-1);else change(()=>put(l.id,l.o,l.h,-1),t('انشالت من صينيتك: ','Removed from your tray: ')+nameOf(byId(l.id)));
  }
  else if(b.dataset.pair)put(b.dataset.pair);
  else return;
  const at=b.dataset.more?`[data-more="${b.dataset.more}"]`:b.dataset.less?`[data-less="${b.dataset.less}"]`:null;
  drawOrder();
  (at&&$(at)||$('#order .close')).focus({preventScroll:true});
});

/* The cashier's screen stays lit, and each line can be ticked off as it goes in. */
let awake=null;
const stayLit=async on=>{try{if(on)awake=await navigator.wakeLock.request('screen');else{await awake?.release();awake=null}}catch{}};
$('#show').onclick=()=>{
  $('#ticket').innerHTML=order.map(l=>`<button class="item" aria-pressed="false"><b dir="ltr">${l.n} ×</b><span><strong>${byId(l.id).ar}</strong><small>${byId(l.id).en}</small>${lineDetail(l)?`<em>${lineDetail(l)}</em>`:''}</span>${money(linePrice(l))}<i>${icon('check')}</i></button>`).join('')+`<p id="say" hidden>${icon('note')}<span></span></p><div class="grand"><span>${t('المجموع','Total')}<small>${pieces(countOf())}</small></span>${money(sumOf())}</div>`;
  if(note.trim()){$('#say').hidden=false;$('#say span').textContent=note.trim()}
  $('#order').close();$('#cashier').showModal();$('#ticket').scrollTop=0;stayLit(true);
};
$('#ticket').onclick=e=>{const b=e.target.closest('.item');if(b)b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))};
$('#cashier').addEventListener('close',()=>stayLit(false));
$('#clear').onclick=()=>{
  if(order.length)store.set('last',order);
  order=[];note='';store.set('note','');saveOrder();$('#cashier').close();toast(t('بالعافية','Enjoy'));
};

/* Search. It forgives spelling, and offers the nearest names when nothing fits. */
function normalize(s){
  return s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ڤ/g,'ف').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/كاب[اوت]{0,3}شينو/g,'كابتشينو').replace(/اسبرسو/g,'اسبريسو').replace(/مكياتو/g,'ماكياتو').replace(/[\sـ\u064B-\u065F]/g,'');
}
const wordsOf=s=>s.split(/[\s,،.·&]+/).map(normalize).filter(Boolean);
const known=new Map(menu.map(it=>{
  const s=sectionOf(it.section),other=alsoCalled[it.cup]||'';
  return [it.cup,{names:[it.ar,it.en,...other.split(' ')].filter(Boolean).map(normalize),words:wordsOf([it.ar,it.en,other].join(' ')),about:wordsOf([s.ar,s.en,...it.about].join(' '))}];
}));
function rank(it,whole,parts){
  const k=known.get(it.cup);
  if(k.names.some(n=>n.startsWith(whole)))return 5;
  if(k.names.some(n=>n.includes(whole)))return 4;
  if(parts.every(p=>k.names.some(n=>n.includes(p))))return 3;
  return parts.every(p=>[...k.words,...k.about].some(w=>w.includes(p)))?2:0;
}
// How many letters separate two words.
function apart(a,b){
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    let up=row[0];row[0]=i;
    for(let j=1;j<=b.length;j++){const was=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,up+(a[i-1]===b[j-1]?0:1));up=was}
  }
  return row[b.length];
}
function nearest(parts,list){
  return list.map(it=>{
    let sum=0;
    for(const p of parts){
      if(p.length<3)return null;
      const most=p.length>5?2:1,d=Math.min(...known.get(it.cup).words.map(w=>Math.min(apart(p,w),w.length>p.length?apart(p,w.slice(0,p.length)):9)));
      if(d>most)return null;
      sum+=d;
    }
    return {it,sum};
  }).filter(Boolean).sort((a,b)=>a.sum-b.sum).slice(0,8).map(x=>x.it);
}

/* Full list */
function putButton(it){
  const n=ofItem(it.cup),name=nameOf(it);
  return `<button data-put="${it.cup}" class="${n?'some':''}" aria-label="${t('أضف للصينية','Add to tray')}، ${name}${n?`، ${t('فيها','has')} ${n}`:''}">${n?`<b>${n}</b>`:icon('plus')}</button>`;
}
function card(it){
  const id=it.cup,name=nameOf(it),on=liked.has(id),many=it.opts;
  return `<div class="tile" data-tile="${id}">
    <button class="row" data-id="${id}" ${current.cup===id?'aria-current="true"':''}>
      <span class="shot"><img alt="" loading="lazy" width="360" height="360" src="${thumbFor(picture(id))}">${it.fresh?`<em>${t('جديد','New')}</em>`:''}</span>
      <span class="itemName">${name}${it.note?` <small>${t(...it.note)}</small>`:''}</span><span class="from">${many?`<small>${t('من','from')}</small>`:''}${money(priceAt(it))}</span>
    </button>
    <button data-fav="${id}" aria-pressed="${on}" aria-label="${name} · ${t('المفضلة','Favorite')}">${icon('heart')}</button>
    ${putButton(it)}
  </div>`;
}
const tiles=(list,head='',mark='')=>`<section>${head?`<h3>${mark?icon(mark):''}${head}</h3>`:''}<div class="tiles">${list.map(card).join('')}</div></section>`;
function results(){
  const whole=normalize(q.value),parts=wordsOf(q.value),news=()=>tiles(menu.filter(it=>it.fresh).reverse().slice(0,4),t('جديد إدما','New at Edma'),'trio');
  const inside=menu.filter(it=>(!savedOnly||liked.has(it.cup))&&(!filter||it.group===filter));
  let html='';
  $('#wipe').hidden=!q.value;
  if(whole){
    const found=inside.map(it=>({it,k:rank(it,whole,parts)})).filter(x=>x.k).sort((a,b)=>b.k-a.k||(b.k===3?a.it.ar.length-b.it.ar.length:0)).map(x=>x.it);
    if(found.length)html=tiles(found);
    else{
      const close=nearest(parts,savedOnly?inside:menu);
      html=`<div class="missing"><p>${t('ما لقينا صنف بهذا الاسم.','Nothing by that name.')}</p><button id="reset">${t('كل الأصناف','Full menu')}</button></div>`+(close.length?tiles(close,t('يمكن تقصد','Did you mean'),'search'):news());
    }
  }else if(savedOnly&&!inside.length){
    html=`<div class="empty">${icon('heart')}<p>${t('اضغط القلب على أي صنف يعجبك، ويطلع لك هنا.','Press the heart on anything you like and it waits for you here.')}</p><button id="reset">${t('كل الأصناف','Full menu')}</button></div>`+news();
  }else{
    if(!savedOnly&&!filter)html=`<button id="unsure">${icon('trio')}<span><strong>${t('محتار؟ نختار لك','Can’t decide?')}</strong><small>${t('جاوب على ثلاث أسئلة قصيرة','Three short questions and we pick for you')}</small></span>${icon('left')}</button>`;
    html+=groups.filter(g=>!filter||g.key===filter).flatMap(g=>g.of).map(key=>{
      const list=inside.filter(it=>it.section===key),s=sectionOf(key);
      return list.length?tiles(list,t(s.ar,s.en),key):'';
    }).join('');
  }
  parkTile();
  $('#results').innerHTML=html;$('#results').scrollTop=0;
}
function toggleFavorite(id){
  if(liked.has(id))liked.delete(id);else liked.add(id);
  store.set('likes',[...liked]);tell('liked');
}
/* Moving over a drink in the list brings its picture to life: the pitcher draws, the spoon stirs, the ice falls. */
const tile={token:0};
function parkTile(){tile.token++;tile.latte?.stop();tile.scene?.halt();tile.board?.remove()}
$('#results').addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||reduced.matches)return;
  const row=e.target.closest('.row');
  if(!row||row.contains(e.relatedTarget))return;
  parkTile();sound.stop();
  const it=byId(row.dataset.id),id=it.cup,effect=effectOf(it),token=tile.token;
  if(!drawn(id)&&!['stir','ice','pour'].includes(effect))return;
  if(!tile.board){
    tile.board=document.createElement('span');tile.board.className='alive';tile.board.setAttribute('aria-hidden','true');
    tile.board.append(tile.milk=document.createElement('canvas'),tile.top=document.createElement('canvas'));
    row.querySelector('.shot').append(tile.board);
    tile.latte=createLatte(tile.milk,reduced);tile.scene=coffeeScene(tile.top,reduced);
  }
  const draws=drawn(id)&&!!tile.latte;
  tile.milk.hidden=!draws;tile.top.hidden=draws;
  if(!draws){
    if(drawn(id))return;
    row.querySelector('.shot').append(tile.board);
    tile.scene.setup(id,effect,places[id].top);tile.scene.start();
    if(effect==='ice')sound.ice();else if(effect==='stir')sound.spoon();
    return;
  }
  Promise.all([fetchImage(photoFor(id)),toolsFor(id)]).then(([full,tools])=>{
    if(token!==tile.token)return;
    row.querySelector('.shot').append(tile.board);
    tile.latte.set(places[id],full,tools);
    tile.latte.draw(()=>tile.latte.rest(false));
    sound.milk(tile.latte.beats);
  }).catch(()=>{});
});
$('#results').addEventListener('pointerleave',()=>{parkTile();sound.stop()});
function filters(){
  const all=[['',t('الكل','All'),t('الكل','All')],...groups.map(g=>[g.key,t(g.ar,g.en),t(g.ar.replace(/^ال/,''),g.short)])];
  $('#filters').hidden=savedOnly;
  $('#filters').innerHTML=all.map(([key,value,short])=>`<button data-filter="${key}" aria-pressed="${filter===key}" aria-label="${value}"><span>${value}</span><small>${short}</small></button>`).join('');
  $('#filters').scrollLeft=0;
}
$('#filters').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  filter=button.dataset.filter;
  $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  button.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'instant':'smooth'});
  results();
};
function openList(mode){
  savedOnly=mode==='saved';q.value='';filter='';
  $('#listHead').textContent=savedOnly?t('المفضلة','Favorites'):t('كل الأصناف','Full menu');
  filters();results();basket();
  if(!finder.open)finder.showModal();
}
for(const id of ['browse','saved'])$('#'+id).onclick=()=>openList(id);
q.oninput=results;
$('#wipe').onclick=()=>{q.value='';results();q.focus()};
document.addEventListener('keydown',e=>{
  if(e.key!=='/'||e.target.matches('input')||e.ctrlKey||e.metaKey||$('dialog[open]:not(#finder)'))return;
  e.preventDefault();if(!finder.open)openList('browse');q.focus();
});
// Sizes are chosen on the tile itself.
function askSize(box,it){
  $('.picks')?.remove();
  const picks=document.createElement('div');picks.className='picks';picks.setAttribute('role','group');picks.setAttribute('aria-label',nameOf(it));
  picks.innerHTML=it.opts.map((o,i)=>`<button data-pick="${i}" data-of="${it.cup}"><span>${t(o.l,o.en)}</span>${money(priceAt(it,i))}</button>`).join('');
  box.append(picks);picks.firstElementChild.focus({preventScroll:true});
}
function addFrom(box,id,o=0){change(()=>put(id,o),addedText(id,o));sound.cup();if(!reduced.matches)box.querySelector('[data-put]')?.animate([{scale:1},{scale:1.25},{scale:1}],{duration:300,easing:'ease-out'})}
$('#results').onclick=e=>{
  const b=e.target.closest('button'),box=e.target.closest('.tile');
  if(!b||!b.dataset.pick&&!b.dataset.put)$('.picks')?.remove();
  if(!b)return;
  if(b.id==='reset'){openList('browse');return}
  if(b.id==='unsure'){finder.close();openAdvice();return}
  if(b.dataset.pick){$('.picks').remove();addFrom(box,b.dataset.of,+b.dataset.pick);box.querySelector('[data-put]').focus({preventScroll:true});return}
  if(b.dataset.put){
    const it=byId(b.dataset.put);
    if(it.temps){finder.close();go(it)}else if(it.opts){if(box.querySelector('.picks'))$('.picks').remove();else askSize(box,it)}else addFrom(box,it.cup);
    return;
  }
  if(b.dataset.fav){
    const id=b.dataset.fav;
    toggleFavorite(id);
    if(savedOnly){const y=$('#results').scrollTop;results();$('#results').scrollTop=y}
    else b.setAttribute('aria-pressed',String(liked.has(id)));
    return;
  }
  const it=byId(b.dataset.id),shot=b.querySelector('.shot').getBoundingClientRect(),src=thumbFor(picture(it.cup));
  finder.close();go(it);tell('picked',{src,shot});
};
// What is on the tray so far, at the foot of the list.
function basket(){
  const n=countOf();
  $('#basket').hidden=!n;finder.classList.toggle('holding',n>0);
  $('#basket span').textContent=t('صينيتي، ','My tray, ')+pieces(n);$('#basket output').innerHTML=money(sumOf());
}
$('#basket').onclick=()=>{finder.close();openTray()};
hooks.tray.add(()=>{
  if(!finder.open)return;
  basket();
  $$('#results [data-tile]').forEach(el=>{const it=byId(el.dataset.tile),b=el.querySelector('[data-put]'),n=ofItem(it.cup);if((b.textContent.trim()||'0')!==String(n)){const had=document.activeElement===b;b.outerHTML=putButton(it);if(had)el.querySelector('[data-put]').focus({preventScroll:true})}});
});
$('#about').onclick=$('#brand').onclick=()=>$('#story').showModal();

/* Can't decide? Three questions, and an answer from the first tap. */
const wants=store.get('wants',{}),turns={drink:Math.floor(Math.random()*7),sweet:Math.floor(Math.random()*5)};
const questions=[
  ['temp','وش مزاجك؟','What are you in the mood for?',[['hot','شيء حار','Something hot'],['cold','شيء بارد','Something cold']]],
  ['kind','وش تفضّل؟','What do you prefer?',[['strong','قهوة سوداء','Black coffee'],['milk','قهوة بالحليب','Coffee with milk'],['none','بدون قهوة','No coffee']]],
  ['sweet','ومعها حلى؟','And a dessert?',[['chocolate','شوكولاتة','Chocolate'],['cheese','تشيزكيك','Cheesecake'],['light','شيء ثاني','Something else'],['no','بدون حلى','No dessert']]]
];
function drawQuestions(){
  $('#asks').innerHTML=questions.map(([key,ar,en,list])=>`<div role="group" aria-label="${t(ar,en)}"><h4>${t(ar,en)}</h4><div>${list.map(([v,a,b])=>`<button data-ask="${key}" data-is="${v}" aria-pressed="${wants[key]===v}">${t(a,b)}</button>`).join('')}</div></div>`).join('');
}
function advised(){
  const drinks=wants.temp&&wants.kind?advice[wants.temp][wants.kind]:null,sweets=advice.sweet[wants.sweet];
  return {drinks,sweets,drink:drinks&&byId(drinks[turns.drink%drinks.length]),sweet:sweets&&byId(sweets[turns.sweet%sweets.length])};
}
function drawAdvice(){
  const {drinks,sweets,drink,sweet}=advised(),box=$('#advised'),both=[drink,sweet].filter(Boolean);
  box.hidden=!drink;
  if(!drink)return;
  box.innerHTML=`<div class="offer">${both.map(it=>`<button data-see="${it.cup}"><span class="shot"><img alt="" src="${faceOf(it.cup)}"></span><span><strong>${nameOf(it)}</strong><small>${t(...it.about)}</small>${money(priceAt(it))}</span></button>`).join('')}</div>
    <div class="offerActions"><button id="both">${icon('plus')}<span>${both.length>1?t('أضفهم للصينية','Add both'):t('أضفها للصينية','Add to tray')}</span>${money(both.reduce((s,it)=>s+priceAt(it),0))}</button>${drinks.length+(sweets?.length||0)>1+!!sweet?`<button id="other">${icon('reset')}<span>${t('غيرها','Another')}</span></button>`:''}</div>`;
  if(!reduced.matches)box.querySelectorAll('.offer>button').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:360,delay:i*70,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}));
}
function openAdvice(){drawQuestions();drawAdvice();$('#advice').showModal()}
$('#advice').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.ask){
    wants[b.dataset.ask]=b.dataset.is;store.set('wants',wants);
    b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    drawAdvice();if(!$('#advised').hidden)$('#advised').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  }else if(b.dataset.see){$('#advice').close();go(byId(b.dataset.see))}
  else if(b.id==='other'){turns.drink++;if(advised().drinks.length===1||turns.drink%2===0)turns.sweet++;drawAdvice();$('#other')?.focus({preventScroll:true})}
  else if(b.id==='both'){
    const {drink,sweet}=advised();$('#advice').close();
    change(()=>{put(drink.cup);if(sweet)put(sweet.cup)},t('انضافت لصينيتك: ','Added to your tray: ')+[drink,sweet].filter(Boolean).map(nameOf).join(t(' و',' and ')));sound.cup();go(drink);
  }
});

/* Every sheet: closes from its button or from outside, and tells the page that it is covered. */
const sheets=new MutationObserver(()=>{
  const covered=!!$('dialog[open]');
  if(!finder.open)parkTile();
  const el=$('#toast');
  if(covered)sound.stop();
  if(el.closest('dialog:not([open])')){el.classList.remove('on');$('#app').append(el)}
  tell('cover',covered);
});
$$('dialog').forEach(el=>{
  sheets.observe(el,{attributes:true,attributeFilter:['open']});
  el.querySelector('.close').onclick=()=>el.close();
  el.addEventListener('click',e=>{
    const r=el.getBoundingClientRect();
    if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close();
  });
});
hooks.words.add(()=>{
  label('#filters','تصفية القائمة','Menu filters');
  label('#saved','المفضلة','Favorites');
  label('#brand','حكاية إدما وموقعنا','About Edma and location');
  label('#q','بحث في المنيو','Search menu');$('#q').removeAttribute('title');
  label('#wipe','مسح البحث','Clear search');
  label('#wa','أرسل الطلب واتساب','Send the order on WhatsApp');
  label('#splitLess','أقل','Fewer people');label('#splitMore','أكثر','More people');
  label('#note','ملاحظة للباريستا','Note to the barista');$('#note').removeAttribute('title');
  $('#note').placeholder=t('ملاحظة للباريستا (اختياري)','Note to the barista (optional)');
  $('#orderHead').textContent=t('صينيتي','My tray');
  $$('.close').forEach(b=>b.setAttribute('aria-label',t('إغلاق','Close')));
  q.placeholder=t('ابحث عن مشروب أو حلى','Search drinks and desserts');
  badge();
});

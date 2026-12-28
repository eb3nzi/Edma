// What every design of the menu shares: icons, the menu's data, prices, languages, pictures and small helpers.
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const symbols = {
  plus:'<path d="M5 12h14M12 5v14"/>',
  minus:'<path d="M5 12h14"/>',
  spin:'<path d="M20 11.3a8 8 0 1 1-2.5-5.1L20 8m0-5v5h-5"/><circle cx="12" cy="12" r="2.6"/>',
  saucer:'<circle cx="12" cy="13" r="9.3"/><circle cx="12" cy="13" r="2.25"/><path d="m9 1.4 3 5.7 3-5.7Z" fill="currentColor" stroke-linejoin="round"/><path d="M4 8.5l6 3.4m4 2.2 6 3.4M4 17.5l6-3.4m4-2.2 6-3.4M12 15.3v6.7"/>',
  search:'<circle cx="10.8" cy="10.8" r="7.7"/><path d="m16.5 16.5 5 5"/>',
  heart:'<path d="M20.6 5.25a5.5 5.5 0 0 0-7.8 0l-.8.85-.8-.85a5.5 5.5 0 0 0-7.8 7.8L12 21l8.6-7.95a5.5 5.5 0 0 0 0-7.8Z"/>',
  globe:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.1" ry="9.6"/><path d="M2.5 12h19"/>',
  arrow:'<path d="M21 12H3m7-7-7 7 7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  pin:'<circle cx="12" cy="10" r="3"/><path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/>',
  external:'<path d="M5 19 19 5H7m12 0v12"/>',
  grid:'<rect x="3" y="3" height="7" width="7" rx="1.4"/><rect x="14" y="3" height="7" width="7" rx="1.4"/><rect x="3" y="14" height="7" width="7" rx="1.4"/><rect x="14" y="14" height="7" width="7" rx="1.4"/>',
  list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1" stroke-width="2"/>',
  all:'<rect x="2.5" y="2.5" height="8" width="8" rx="2.5"/><circle cx="17.5" cy="6.5" r="4"/><circle cx="6.5" cy="17.5" r="4"/><rect x="13.5" y="13.5" height="8" width="8" rx="2.5"/>',
  hot:'<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm14 1h2a3 3 0 0 1 0 6h-2M6 6c1.5-1.7-1.2-2 0-4m4 4c1.5-1.7-1.2-2 0-4m4 4c1.5-1.7-1.2-2 0-4M3 22h14"/>',
  cold:'<path d="M5 7h14l-2 14H7ZM4 7h16M13 7l2-5h4M6 12q3-2 6 0t6 0"/>',
  drip:'<path d="M3 3h18l-6.5 10h-5ZM10 13v3h4v-3M6 16h12M12 19q-3 3 0 3t0-3ZM9 6l2 4m3-4-1 4"/>',
  today:'<path d="m5 8 2 14h10l2-14M3.5 8h17l-2-4H5.5ZM7 4l1-2h8l1 2M6 12h12M7 18h10"/>',
  sweets:'<path d="M3 12 16 5q5 1 5 7v8H3Zm0 0h18M3 16h18M14 6c0-3 1-4 3-4"/><circle cx="12.5" cy="5.5" r="2.25" fill="var(--base)"/>',
  box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5v4"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>'
};
const riyal = '<svg aria-hidden="true" viewBox="0 0 1124.14 1256.39">  <path fill="currentColor" d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z"/>  <path fill="currentColor" d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z"/></svg>';
symbols.sun='<circle cx="12" cy="12" r="4.3"/><path d="M12 1v2.5M12 20.5V23M1 12h2.5M20.5 12H23M4.1 4.1l1.8 1.8m12.2 12.2L20 20M4.1 20l1.8-1.9M18 6l1.9-1.9"/>';
symbols.moon='<path d="M21.5 14.7A10 10 0 0 1 9.4 2.5a9.8 9.8 0 1 0 12.1 12.2Z"/>';
symbols.trio='<g fill="currentColor" stroke="none"><path d="M1 3h9l-4.5 7zm13 0h9l-4.5 7zM7.5 14h9L12 21z"/></g>';
symbols.reset='<path d="M4 4v6h6M4 10a8.7 8.7 0 1 1 1 7"/>';
symbols.bean='<ellipse cx="12" cy="12" rx="7.5" ry="10.5" transform="rotate(41 12 12)"/><path d="M19 4C10 6 15 17 5 20"/>';
symbols.double='<g transform="scale(.78)"><ellipse cx="10" cy="12" rx="6.8" ry="10.1" transform="rotate(33 10 12)"/><path d="M15 4C7 7 14 16 5 20M21 9q5-1 7 4t-4 11q-9 8-13 0M12 25q8-1 9-8t6-6"/></g>';
symbols.tray='<path d="M2 14.5h20M4 14.5c0 3 2 4.5 4.5 4.5h7c2.5 0 4.5-1.5 4.5-4.5M7 11V7.5h7V11a0 0 0 0 1 0 0H7Zm7-2.5h1.7a1.3 1.3 0 0 1 0 2.5H14"/>';
symbols.pitcher='<path d="M3.5 5.5 6 9v9.5A2.5 2.5 0 0 0 8.5 21h6a2.5 2.5 0 0 0 2.5-2.5V5.5ZM17 8h1.2A2.8 2.8 0 0 1 21 10.8v2.4a2.8 2.8 0 0 1-2.8 2.8H17"/><path d="M11.6 17.2 9.3 14.8a1.4 1.4 0 0 1 2.3-1.4 1.4 1.4 0 0 1 2.3 1.4Z"/>';
symbols.sound='<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>';
symbols.mute='<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM16 9.5l5 5m0-5-5 5"/>';
symbols.layers='<path d="M5.5 3h13l-1.9 16.2a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8ZM6.2 8.5q2.9-1.8 5.8 0t5.8 0M7 14.5q2.5-1.6 5 0t5 0"/>';
symbols.stick='<path d="M20.5 3.5 9 15m0 0-1.2 3.4L4 20l1.6-3.8L9 15Z"/>';
symbols.play='<path d="M7 4.5v15l12-7.5Z"/>';
symbols.share='<path d="M12 15V3m-4.5 4L12 2.5 16.5 7M7 10.5H5.5v10h13v-10H17"/>';
symbols.save='<path d="M12 3v12m-4.5-4 4.5 4.5 4.5-4.5M4.5 20.5h15"/>';
symbols.check='<path d="m4.5 12.5 5 5 10-11"/>';
symbols.note='<path d="M4 20.5 5.2 16 16.4 4.8a2.1 2.1 0 0 1 3 3L8.3 19 4 20.5ZM14.5 6.8l3 3"/>';
symbols.chat='<path d="M3.5 20.5 5 16.3A8.6 8.6 0 1 1 8.2 19.3ZM9 9.2c-.3 2.9 2.9 6.1 5.8 5.8M9 9.2l1.5-.6 1 2-1 1m4.3 3.4.6-1.5-2-1-1 1"/>';
symbols.people='<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c0-3.8 2.8-6 6.5-6s6.5 2.2 6.5 6M15.5 4.8a3.6 3.6 0 0 1 0 6.4M17.5 14.4c2.4.7 4 2.6 4 5.6"/>';
symbols.receipt='<path d="M5 2.5h14V21l-2.3-1.6L14.3 21 12 19.4 9.7 21l-2.4-1.6L5 21ZM8.5 8h7M8.5 12h7"/>';
symbols.thermos='<path d="M8 2h6v3H8ZM7 7h8a0 0 0 0 1 0 0v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2ZM8.5 5v2m5-2v2M15 10h2.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H15M7 12h4"/>';
symbols.milk='<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm14 1h2a3 3 0 0 1 0 6h-2M3 22h14M10 16.5 7.3 13.7a1.6 1.6 0 0 1 2.7-1.5 1.6 1.6 0 0 1 2.7 1.5Z"/>';
symbols.icemilk=symbols.cold;
symbols.aside='<path d="M2.5 12h19M7 7.5 2.5 12 7 16.5M17 7.5l4.5 4.5-4.5 4.5"/>';
symbols.star='<path d="M12 2.5c1.1 6.3 3.2 8.4 9.5 9.5-6.3 1.1-8.4 3.2-9.5 9.5-1.1-6.3-3.2-8.4-9.5-9.5 6.3-1.1 8.4-3.2 9.5-9.5Z"/>';
symbols.stars='<path d="M9.5 4.5c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7ZM18.5 15.5c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3ZM18.5 2.5v4m-2-2h4"/>';
symbols.fresh='<path d="M5 8h14l-2 13H7ZM12 8c0-4 3-6 7-6 0 4-3 6-7 6Zm0 0c-1-3-3-4-6-4 0 3 3 4 6 4"/>';
symbols.pull='<path d="M12 3v18m7-7-7 7-7-7"/>';
symbols.sheet='<path d="M5 2.5h14v19H5ZM8.5 7h7M8.5 10.5h7M8.5 14h7M8.5 17.5h4"/>';
symbols.poster='<path d="M5 2.5h14v19H5ZM5 17h14M12 5.8a4.1 4.1 0 1 0 0 8.2 4.1 4.1 0 0 0 0-8.2Z"/>';
symbols.bead='<path d="M12 2.5c3.8 4.8 6.2 8.3 6.2 11.8a6.2 6.2 0 0 1-12.4 0C5.8 10.8 8.2 7.3 12 2.5ZM9 14.6a3 3 0 0 0 2.6 2.8"/>';
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
}
const store = {
  get(key,fallback){try{return JSON.parse(localStorage.getItem('edma-'+key)) ?? fallback}catch{return fallback}},
  set(key,value){try{localStorage.setItem('edma-'+key,JSON.stringify(value))}catch{}}
};
const sectionOf = key => sections.find(s=>s.key===key);
const menu = groups.flatMap(g=>g.of.flatMap(key=>sectionOf(key).items.map(it=>({...it,section:key,group:g.key}))));
const byId = id => menu.find(item=>item.cup===id);
const liked = new Set(store.get('likes',[]).filter(byId));
const choices = {}, heat = {};
let language=store.get('english',false),light=store.get('light',false);
let revision=0;
const linkedItem = () => byId(location.hash.slice(1)) || byId(new URLSearchParams(location.search).get('item')) || menu[0];
let current=linkedItem();
const t=(ar,en)=>language?en:ar;
const nameOf=it=>t(it.ar,it.en);
const priceAt=(it,i=0,temp=0)=>{const p=it.opts?it.opts[i].p:it.p;return Array.isArray(p)?p[temp]:p};
const amount=it=>priceAt(it,choices[it.cup]||0,heat[it.cup]||0);
// The parts in the other files listen here. leave: another cup is coming, drawn: the barista is done, served: the item is on the table, words: the language changed,
// turned: the text names another item, cover: a sheet opened or closed over the page, tray: the order changed, liked: the favourites changed, picked: an item was chosen from its picture in the list.
const hooks={leave:new Set(),drawn:new Set(),served:new Set(),words:new Set(),turned:new Set(),cover:new Set(),tray:new Set(),liked:new Set(),picked:new Set()},tell=(when,x)=>hooks[when].forEach(f=>f(x));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
/* A phone can take the graphics card away from a page that waited in the background. When the guest is back, the page starts afresh at the same item.
   Anywhere else flat() takes over: the page goes on as on a device without graphics. */
let shownAt=-1e5;
document.addEventListener('visibilitychange',()=>{if(!document.hidden)shownAt=performance.now()});
function whenLost(canvas,flat){
  canvas.addEventListener('webglcontextlost',()=>{
    let before=Date.now();try{before=+sessionStorage.getItem('edma-afresh')||0}catch{}
    const afresh=()=>{try{sessionStorage.setItem('edma-afresh',Date.now())}catch{}location.reload()};
    if(window===window.top&&Date.now()-before>90000){
      if(document.hidden){document.addEventListener('visibilitychange',afresh,{once:true});return}
      if(performance.now()-shownAt<4000){afresh();return}
    }
    flat();
  });
}
/* Is the guest using the keyboard? The styles show where the keyboard stands only then. */
addEventListener('keydown',e=>{if(!['Shift','Control','Alt','Meta'].includes(e.key))document.documentElement.classList.add('keys')},true);
addEventListener('pointerdown',()=>document.documentElement.classList.remove('keys'),true);
const sound=createSound();
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$$('[data-en]').forEach(el=>el.dataset.ar=el.textContent);
function label(selector,ar,en){$(selector).setAttribute('aria-label',t(ar,en));$(selector).title=t(ar,en)}
function money(n){
  return `<span class="money" dir="ltr">${n}${riyal}<span class="sr">${t(' ريال',' SAR')}</span></span>`;
}

/* Photos */
const picture=(id,i=choices[id]||0)=>id==='thermos'?'thermos'+(i+1):id;
const photoFor=id=>`img/${id}.webp`, thumbFor=id=>`img/thumb/${id}.webp`;
// A drink with a drawing also needs its cup of plain coffee and the milk pitcher.
const toolsFor=id=>{const v=places[id].view||'top';return Promise.all([`img/art/${id}.webp`,`img/art/jug-${v}.webp`,`img/art/shade-${v}.webp`].map(fetchImage))};
const loaded=new Map();
const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
function readable(im){try{probe.canvas.width=1;probe.drawImage(im,0,0,1,1);probe.getImageData(0,0,1,1);return true}catch{return false}}
function fetchImage(url){
  if(!loaded.has(url)){
    const im=new Image();im.src=url;
    // A strict host can refuse to hand a plain image to the graphics card. Its bytes are read instead.
    const job=im.decode().then(()=>readable(im)?im:fetch(url).then(r=>r.blob()).then(b=>createImageBitmap(b)));
    job.catch(()=>loaded.delete(url));
    loaded.set(url,job);
    if(loaded.size>18)loaded.delete(loaded.keys().next().value);
  }
  return loaded.get(url);
}
const drawn=id=>!!places[id]?.art;
const placeOf=id=>places[id]||{obj:stills[id.replace(/\d$/,'')]||[628,600,520]};
function effectOf({cup:id,section}){
  if(section==='sweets')return 'topping';
  if(section==='box')return 'none';
  if(id==='thermos')return heat[id]?'none':'steam';
  if(['espresso','americano','italian'].includes(id))return 'stir';
  if(id==='drip')return 'pour';
  if(['today','turkish'].includes(id))return 'steam';
  return places[id].ice?'ice':'cocoa';
}
// The cup of coffee beside the thermos: the middle of its mouth and how wide it is.
const steamFrom={thermos1:[846,800,100,34],thermos2:[842,849,84,30],thermos3:[844,862,81,28],thermos4:[838,908,69,24]};
const usesLens=(it=current)=>['sweets','box','thermos'].includes(it.group);

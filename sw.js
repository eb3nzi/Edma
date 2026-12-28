// Keeps a copy of the menu on the phone, so it opens at once and still opens when the network drops.
// Code and prices always come fresh from the site when there is a network. Pictures come from the phone and are refreshed quietly.
const KEEP='edma-menu-3';
const core=['./','css/style.css','css/experience.css','css/order.css','css/play.css','js/menu.js','js/latte.js','js/effects.js','js/sound.js','js/base.js','js/order.js','js/app.js','js/guest.js','js/dial.js','js/inside.js','js/tour.js','js/draw.js','fonts/alexandria.woff2','fonts/roman-italic.woff2','img/brand/logo.svg','img/brand/mark.svg','img/brand/musnad.svg','img/brand/ripples.svg','img/brand/grain.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(KEEP).then(c=>c.addAll(core)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>k.startsWith('edma-menu-')&&k!==KEEP).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const keep=async(request,response)=>{if(response.ok&&response.type==='basic')(await caches.open(KEEP)).put(request,response.clone());return response};
async function fresh(request){
  const page=request.mode==='navigate',kept=await caches.match(request,{ignoreSearch:page})||(page?await caches.match('./'):null);
  const live=fetch(request).then(r=>keep(request,r));
  if(!kept)return live;
  // A weak network gets three seconds, then the copy on the phone answers.
  return Promise.race([live.catch(()=>kept),new Promise(done=>setTimeout(()=>done(kept),3000))]);
}
async function quick(request){
  const kept=await caches.match(request),live=fetch(request).then(r=>keep(request,r));
  if(kept){live.catch(()=>{});return kept}
  // No network, and this item was never opened here: the small picture from the list stands in.
  return live.catch(async e=>{const small=await caches.match(request.url.replace(/\/img\/([\w-]+\.webp)$/,'/img/thumb/$1'));if(small)return small;throw e});
}
self.addEventListener('fetch',e=>{
  const {request}=e,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin)return;
  e.respondWith(/\.(webp|png|svg|woff2|jpg)$/.test(url.pathname)?quick(request):fresh(request));
});
// The small pictures of the list are fetched ahead, once the page itself is done.
self.addEventListener('message',e=>{if(Array.isArray(e.data))e.waitUntil(caches.open(KEEP).then(async c=>{for(const url of e.data)if(!await c.match(url))await c.add(url).catch(()=>{})}))});

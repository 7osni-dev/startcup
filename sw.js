// بدون نت: الموقع بفتح من آخر نسخة. مع نت: دايمًا بنجيب الجديد أول، عشان ما تعلق نسخة قديمة.
const C='startcup-4';
const CORE=['./','style.css?v=4','config.js?v=4','content.js?v=4',...['prompt','store','ui','clay','app','room','ai','board','show','home','boot'].map(x=>`js/${x}.js?v=4`),'fonts/alexandria-ar.woff2','fonts/alexandria-la.woff2','fonts/marhey-ar.woff2','fonts/marhey-la.woff2','icons/icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('startcup-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/'))return;
 const keep=/\/(vendor|fonts|icons)\//.test(u.pathname);
 e.respondWith((async()=>{const c=await caches.open(C);if(keep){const h=await c.match(r);if(h)return h}
  try{const n=await fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'}));if(n.ok&&n.status===200)c.put(r.mode==='navigate'?'./':r,n.clone());return n}catch(x){const h=await c.match(r.mode==='navigate'?'./':r)||await c.match(r,{ignoreSearch:true});if(h)return h;throw x}})())});

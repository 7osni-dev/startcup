// بس لتنظيف النسخة القديمة من المتصفحات اللي فتحتها قبل
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^startcup-\d/.test(x)).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));

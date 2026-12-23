(async()=>{
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();window._pwa=e});
 Board.init();$$('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',ico(e.dataset.i)));
 await Store.open();
 // الصورة المدموجة من النسخة القديمة: بنقصّها لصورتين
 const old=Store.get('img.m');if(old&&!hasImg())try{const m=await loadImg(old);for(const[k,x]of[['b',m.width-720],['a',0]]){const c=document.createElement('canvas');c.width=c.height=720;c.getContext('2d').drawImage(m,x,76,720,720,0,0,720,720);Store.set('img.'+k,c.toDataURL('image/jpeg',.85))}Store.set('img.m',null)}catch(e){}
 mode();AI.ui();route();document.documentElement.classList.add('ready');
 // المحتوى المنشور على الموقع: بندمج مع اللي عند كل واحد، والأحدث بضل
 fetch('project.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{if(o&&o.data)Store.merge(o.data,'base')}).catch(()=>{});
 AI.ping();Room.boot();addEventListener('hashchange',route);$('#form').addEventListener('submit',e=>{e.preventDefault();send()});
 if(!(window.SpeechRecognition||window.webkitSpeechRecognition))$('#mic').hidden=true;
 if('speechSynthesis'in window){findVoice();speechSynthesis.onvoiceschanged=findVoice}
 addEventListener('resize',()=>{if(/list|chat/.test(view)&&location.hash==='#chats')route();$$('#sheet textarea').forEach(grow);if(view==='home')Home.mount()});
 document.fonts?.ready.then(()=>$$('#sheet textarea').forEach(grow));setInterval(mast,60000);
 $('#log').addEventListener('squish',()=>Snd.squish());$('.chat header').addEventListener('squish',()=>Snd.squish());
 if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

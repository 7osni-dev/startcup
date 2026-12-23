/* أدوات مشتركة: أيقونات، أصوات، نوافذ، وحركات */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const calm=()=>document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const words=t=>(String(t||'').trim().match(/\S+/g)||[]).length;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const days=n=>n===1?'يوم واحد':n===2?'يومين':n<11?n+' أيام':n+' يوم';
const wide=q=>matchMedia(q).matches;
const I={cube:'<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',flag:'<path d="M5 21V4M5 4h13l-3 4.5L18 13H5"/>',plus:'<path d="M12 5v14M5 12h14"/>',dots:'<path d="M5 12h.01M12 12h.01M19 12h.01"/>',gear:'<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800v2.700M12 18.500v2.700M2.800 12h2.700M18.500 12h2.700M5.500 5.500l1.900 1.900M16.600 16.600l1.900 1.900M18.500 5.500l-1.900 1.900M7.400 16.600l-1.900 1.900"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',talk:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',play:'<path d="M7 4.500v15l12-7.500z"/>',speak:'<path d="M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',mute:'<path d="M4 10v4h3.500L12 18V6L7.500 10zM16 10l5 5M21 10l-5 5"/>',img:'<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M4 16l4.500-4.500 4 4 2.500-2.500 5 5"/><circle cx="15.500" cy="9.500" r="1.200"/>',link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.200 1.200M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.200-1.200"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',ask:'<path d="M15 9a3 3 0 1 0-4.500 2.600c1 .6 1.500 1.200 1.500 2.400M12 18v.01"/>',back:'<path d="M9 5l7 7-7 7"/>',fwd:'<path d="M15 5l-7 7 7 7"/>',home:'<path d="M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z"/>',board:'<rect x="3.500" y="4" width="4.600" height="16" rx="1.400"/><rect x="9.700" y="4" width="4.600" height="10" rx="1.400"/><rect x="15.900" y="4" width="4.600" height="13" rx="1.400"/>',file:'<path d="M6 3h8.500L19 7.500V21H6zM14 3v5h5M9 13h7M9 17h5"/>',show:'<path d="M3.500 4.500h17v11h-17zM12 15.500V20M8 20h8"/>',grip:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',star:'<path d="M12 4l2.400 5.200 5.600.7-4.200 3.900 1.100 5.600L12 16.600l-4.900 2.800 1.100-5.600L4 9.900l5.600-.7z"/>',send:'<path d="M3.500 4L20 11.500 3.500 19l2.600-7.500z"/>',edit:'<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/>',users:'<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.600 2.600-6 6-6s6 2.400 6 6M16 5.200a3.200 3.200 0 0 1 0 5.800M18 14.600c1.900.8 3 2.700 3 5.400"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'};
const ico=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]||n}</svg>`;

let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),3200)}
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();document.execCommand('copy');x.remove()}toast('انتسخ')}
function grow(e){e.style.height='auto';if(e.offsetParent&&e.value)e.style.height=e.scrollHeight+2+'px'}
const typing=e=>e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!/^(checkbox|radio|file|range|button)$/.test(e.type);

/* رسم بالمفاتيح: بنغيّر بس اللي تغيّر، وما بنخرّب حقل حدا عم يكتب فيه */
function patch(box,items){const old=new Map([...box.children].filter(e=>e.dataset.k).map(e=>[e.dataset.k,e]));let prev=null;const fresh=[];
 for(const it of items){let e=old.get(it.k);
  if(e){old.delete(it.k);if(e._h!==it.h&&!(e.contains(document.activeElement)&&typing(document.activeElement))){const f=e.contains(document.activeElement)&&focusKey(document.activeElement);e.innerHTML=it.h;e._h=it.h;if(f)$(f,e)?.focus()}}
  else{e=document.createElement(it.tag||'div');e.dataset.k=it.k;e.innerHTML=it.h;e._h=it.h;fresh.push(e)}
  if(e.className!==it.c)e.className=it.c;const at=prev?prev.nextSibling:box.firstChild;if(at!==e)box.insertBefore(e,at);prev=e}
 old.forEach(e=>e.remove());return fresh}
function focusKey(e){for(const a of['star','sv','ck','pick','del','add','go','act'])if(e.dataset[a])return`[data-${a}="${CSS.escape(e.dataset[a])}"]`;return null}

/* أصوات قصيرة مولّدة بالكود. مسكّرة لحد ما حدا يشغّلها */
const Snd=(()=>{let c;const on=()=>Store.get('~snd');
 const go=f=>{if(!on())return;try{c=c||new(window.AudioContext||window.webkitAudioContext)();if(c.state==='suspended')c.resume();f(c,c.currentTime)}catch(e){}};
 const tone=(c,t,f0,f1,d,g,type='sine')=>{const o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(c.destination);o.start(t);o.stop(t+d)};
 const hiss=(c,t,d,g,f,q=1,type='lowpass')=>{const n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),l=c.createBiquadFilter(),a=c.createGain();s.buffer=b;l.type=type;l.frequency.value=f;l.Q.value=q;a.gain.value=g;s.connect(l).connect(a).connect(c.destination);s.start(t)};
 return{pop:()=>go((c,t)=>tone(c,t,420,640,.09,.10)),thud:()=>go((c,t)=>{tone(c,t,150,46,.24,.55);hiss(c,t,.13,.35,900)}),
 squish:()=>go((c,t)=>{hiss(c,t,.22,.16,520,6,'bandpass');tone(c,t,190,90,.18,.10)}),tick:()=>go((c,t)=>tone(c,t,900,700,.04,.06,'triangle')),
 win:()=>go((c,t)=>[392,494,587,784].forEach((f,i)=>tone(c,t+i*.11,f,f*1.002,.42,.13,'triangle'))),msg:()=>go((c,t)=>{tone(c,t,560,560,.10,.09);tone(c,t+.09,740,740,.14,.09)})}})();

/* فتافيت طينة */
function crumbs(x,y,n=14){if(calm())return;const f=document.createDocumentFragment();
 for(let i=0;i<n;i++){const e=document.createElement('i');e.className='crumb';const s=4+Math.random()*10,a=Math.random()*6.28,d=36+Math.random()*100,r=(Math.random()*2-1)*420;
  e.style.cssText=`left:${x}px;top:${y}px;width:${s}px;height:${s*.78}px;border-radius:${38+Math.random()*30}% ${42+Math.random()*30}% ${40+Math.random()*20}%`;f.append(e);
  e.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-46}px) rotate(${r*.6}deg)`,opacity:1,offset:.45},{transform:`translate(${Math.cos(a)*d*1.3}px,${Math.sin(a)*d+110}px) rotate(${r}deg)`,opacity:0}],{duration:700+Math.random()*520,easing:'cubic-bezier(.2,.7,.45,1)'}).onfinish=()=>e.remove()}
 document.body.append(f)}
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
/* ضربة الختم */
function slam(e,shake){if(calm()){return}
 e.animate([{transform:'scale(2.9) rotate(22deg)',opacity:0},{transform:'scale(2.4) rotate(14deg)',opacity:1,offset:.28},{transform:'scale(.9)',offset:.56},{transform:'scale(1.05)',offset:.78},{transform:'none'}],{duration:640,easing:'cubic-bezier(.55,0,.85,.45)',fill:'backwards'});
 setTimeout(()=>{if(!e.isConnected)return;Snd.thud();crumbs(...mid(e),16);shake?.animate([{transform:'none'},{transform:'translate(3px,5px) rotate(.25deg)'},{transform:'translate(-3px,-2px) rotate(-.2deg)'},{transform:'none'}],{duration:260})},350)}
/* الجواب بطير من المحادثة للملف */
function fly(text,from,to){if(calm()||!from||!to)return Promise.resolve();const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!b.width||!a.width)return Promise.resolve();
 const e=document.createElement('div');e.className='flyer';e.textContent=text.slice(0,140);e.style.cssText=`left:${a.left}px;top:${a.top}px;width:${Math.min(a.width,360)}px`;document.body.append(e);
 const dx=b.left+b.width/2-a.left-Math.min(a.width,360)/2,dy=clamp(b.top+34,70,innerHeight-70)-a.top-a.height/2;
 return e.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-80}px) scale(.82) rotate(-5deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.3) rotate(3deg)`,opacity:.25}],{duration:760,easing:'cubic-bezier(.45,.05,.3,1)'}).finished.catch(()=>{}).then(()=>e.remove())}
const popIn=(e,i=0)=>{if(!calm())e.animate([{opacity:0,transform:'translateY(10px) scale(.965)'},{opacity:1,transform:'none'}],{duration:300,delay:i*55,easing:'cubic-bezier(.2,.9,.3,1.25)',fill:'backwards'})};

/* صور: بنصغّرها قبل ما نحفظها */
function readImg(file,max=1100){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),m=new Image();m.onload=()=>{const k=Math.min(1,max/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82))};m.onerror=()=>{URL.revokeObjectURL(u);no()};m.src=u})}
const loadImg=src=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=no;m.src=src});
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(new Blob([b]))});
/* مجسمات GLB: المكتبة بتنزل بس لما يكون في مجسم */
const glbUrl={};
function hydrate(){for(const e of $$('[data-glb]:empty')){const id=e.dataset.glb,v=Store.get('glb.'+id);if(!v){e.classList.add('wait');continue}e.classList.remove('wait');if(!glbUrl[id]||glbUrl[id][1]!==v.length){const s=atob(v),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);if(glbUrl[id])URL.revokeObjectURL(glbUrl[id][0]);glbUrl[id]=[URL.createObjectURL(new Blob([b],{type:'model/gltf-binary'})),v.length]}
 const m=document.createElement('model-viewer');for(const[k,x]of Object.entries({src:glbUrl[id][0],'camera-controls':'','auto-rotate':'','auto-rotate-delay':'600','rotation-per-second':'26deg','shadow-intensity':'1.1','shadow-softness':'.9',exposure:'1.05','interaction-prompt':'none','touch-action':'pan-y',ar:'','ar-modes':'webxr quick-look',alt:'مجسم المشروع'}))m.setAttribute(k,x);if(calm())m.removeAttribute('auto-rotate');
 m.innerHTML=`<button slot="ar-button" class="btn arb">شوفوه بالغرفة</button>`;m.addEventListener('error',()=>{e.classList.add('bad3')});e.append(m);if(!customElements.get('model-viewer'))import('../vendor/model-viewer.js').catch(()=>e.classList.add('bad3'))}}
new MutationObserver(()=>{if(document.querySelector('[data-glb]:empty'))hydrate()}).observe(document.documentElement,{childList:true,subtree:true});
const yt=u=>{const m=String(u).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);return m?m[1]:''};

/* نوافذ */
function dialog(html,cls=''){const d=$('#dlg');d.className=cls;d.innerHTML=html+`<button class="shut" data-shut aria-label="سكّر">${ico('x')}</button>`;if(!d.open)d.showModal();return d}
function shut(){const d=$('#dlg');if(d.open)d.close()}
function form(o){return new Promise(ok=>{let img='',end=v=>{if(end.d)return;end.d=1;shut();ok(v)};
 const F=o.f.map(f=>{const v=esc(o.v?.[f.k]??f.v??'');const id='f-'+f.k;
  if(f.type==='pick')return`<fieldset><legend>${f.l}</legend><div class="opts">${f.o.map(x=>`<label><input type="radio" name="${f.k}" value="${esc(x[0])}" ${String(o.v?.[f.k]??f.v??f.o[0][0])===String(x[0])?'checked':''}><span>${x[1]}</span></label>`).join('')}</div></fieldset>`;
  if(f.type==='glb')return`<label class="up"><span>${f.l}</span><input type="file" accept=".glb,model/gltf-binary" id="${id}" data-fglb><small>${o.v?.[f.k]?'في مجسم محفوظ. اختاروا ملف ثاني لتبديله':'ملف GLB، لحد 8 ميجا. من بلندر: File ← Export ← glTF 2.0'}</small></label>`;
  if(f.type==='img')return`<label class="up"><span>${f.l}</span><input type="file" accept="image/*" id="${id}" data-fimg><img alt="" ${o.v?.[f.k]?`src="${o.v[f.k]}"`:'hidden'}></label>`;
  return`<label for="${id}">${f.l}</label>`+(f.type==='area'?`<textarea id="${id}" rows="${f.rows||3}" maxlength="${f.max||1500}" placeholder="${esc(f.ph||'')}" ${f.opt?'':'required'}>${v}</textarea>`:`<input id="${id}" type="${f.type||'text'}" ${f.dir?`dir="${f.dir}"`:''} maxlength="${f.max||200}" value="${v}" placeholder="${esc(f.ph||'')}" ${f.opt?'':'required'} autocomplete="off">`)}).join('');
 const d=dialog(`<form class="df"><h2>${o.t}</h2>${o.p?`<p>${o.p}</p>`:''}${F}<div class="acts"><button class="btn">${o.ok||'احفظ'}</button>${o.f.length||o.no?`<button type="button" class="ghost" data-shut>${o.no||'إلغاء'}</button>`:''}${o.del?`<button type="button" class="ghost del" data-fdel>${o.del}</button>`:''}</div></form>`);
 img=o.v?.img||'';let glb='';const gm=$('[data-fglb]',d);if(gm)gm.onchange=async()=>{const x=gm.files[0];if(!x)return;glb='';const n=gm.nextElementSibling;if(x.size>8.2e6){n.textContent='الملف أكبر من 8 ميجا. صغّروا الصور جواته وجرّبوا';return}const b=new Uint8Array(await x.arrayBuffer());if(b[0]!==0x67||b[1]!==0x6c||b[2]!==0x54||b[3]!==0x46){n.textContent='هاد مش ملف GLB. صدّروه من بلندر كـ glTF Binary';return}glb=await b64(b);n.textContent=x.name+' جاهز'};
 const im=$('[data-fimg]',d);if(im)im.onchange=async()=>{if(!im.files[0])return;try{img=await readImg(im.files[0]);const p=im.nextElementSibling;p.src=img;p.hidden=false}catch(e){toast('الملف مش صورة بنقدر نفتحها. جرّبوا JPG أو PNG')}};
 $('form',d).onsubmit=e=>{e.preventDefault();const r={};for(const f of o.f){if(f.type==='pick')r[f.k]=$(`[name="${f.k}"]:checked`,d)?.value??'';else if(f.type==='glb'){if(!glb&&!o.v?.[f.k]){toast('اختاروا ملف المجسم أول');return}r[f.k]=glb||o.v[f.k];r.nw=!!glb}else if(f.type==='img'){r[f.k]=img;if(!img&&!f.opt){toast('اختاروا صورة أول');return}}else r[f.k]=$('#f-'+f.k,d).value.trim()}end(r)};
 const del=$('[data-fdel]',d);if(del)del.onclick=()=>end('del');d.onclose=()=>{end(null)};
 (typing($('input,textarea',d))?$('input:not([type=file]):not([type=radio]),textarea',d):$('.btn',d))?.focus()})}
const sure=(t,ok,p)=>form({t,p,ok,f:[],no:'لا، خلّي'});
function cinema(id,t){dialog(`<div class="cin"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(t)}" allow="autoplay;fullscreen;encrypted-media;picture-in-picture" allowfullscreen></iframe><p><b>${esc(t)}</b><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">افتحه بيوتيوب</a></p></div>`,'dark').onclose=()=>{$('#dlg').innerHTML=''}}
const thumbs=l=>`<div class="vids">${l.map(v=>{const id=yt(v[1]);return id?`<button data-yt="${id}" data-t="${esc(v[0])}"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><i>${ico('play')}</i><span>${esc(v[0])}</span></button>`:`<a href="${esc(v[1])}" target="_blank" rel="noopener">${ico('link')}<span>${esc(v[0]||v[1])}</span></a>`}).join('')}</div>`;
/* مقارنة قبل وبعد بالسحب */
const ba=(b,a)=>`<div class="ba" style="--x:50"><img src="${a}" alt="بعد الحل"><img class="bf" src="${b}" alt="قبل الحل"><i aria-hidden="true"></i><b class="r">قبل</b><b class="l">بعد</b><input type="range" min="0" max="100" value="50" aria-label="اسحبوا بين قبل وبعد"></div>`;
document.addEventListener('input',e=>{const b=e.target.closest?.('.ba');if(b)b.style.setProperty('--x',e.target.value)});
function sweep(b){if(!b||b._s||calm())return;b._s=1;const t0=performance.now();const f=n=>{const p=(n-t0)/1900;if(p>=1||!b.isConnected||b.matches(':active')){if(p>=1)b.style.setProperty('--x',50);return}b.style.setProperty('--x',50+Math.sin(p*6.283)*32*(1-p*.4));requestAnimationFrame(f)};requestAnimationFrame(f)}

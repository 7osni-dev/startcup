/* غرفة الفريق: الأجهزة بتتصل ببعض مباشرة (WebRTC). ما في سيرفر إلنا، والرمز هو كلمة السر للتشفير. */
const Room=(()=>{
let room=null,act=null,code='',st='off',out=new Set(),ot=0,tyT=0,ty=false,warned=false;const P=new Map();
const AL='abcdefghjkmnpqrstuvwxyz23456789';
const gen=()=>[...crypto.getRandomValues(new Uint8Array(12))].map((x,i)=>(i&&i%4===0?'-':'')+AL[x%31]).join('');
const tidy=c=>{const s=String(c||'').toLowerCase().replace(/[^a-z0-9]/g,'');return s.length===12?s.match(/.{4}/g).join('-'):''};
const syn=k=>k[0]!=='~',str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const name=(id,n)=>members().find(m=>m.id===id)?.n||n||'ضيف';
const myName=()=>name(me(),Store.get('~myname'));
const online=()=>{const m=new Map();for(const p of P.values())if(p.w&&p.w!==me())m.set(p.w,p);return[...m.values()]};
const link=()=>location.origin+location.pathname+'#room='+code;
async function ensureMe(p){const r=await form({t:'مين إنت؟',p,f:[{k:'id',l:'اختار اسمك',type:'pick',o:[...members().map(x=>[x.id,ava(x.id,x.n)+esc(x.n)]),['guest','حدا ثاني']]},{k:'n',l:'إذا حدا ثاني، اكتب الاسم',opt:1,max:40}],v:{id:Store.get('~me')||'m1'},ok:'هاد أنا'});
 if(!r)return false;if(r.id==='guest'){if(!r.n){toast('اكتب اسمك تحت');return ensureMe(p)}Store.set('~me','g'+uid());Store.set('~myname',r.n)}else{Store.set('~me',r.id);Store.set('~myname',null)}return true}
const pres=()=>({w:me(),n:myName(),v:view==='chat'?cur:view,ty});
function push(){ot=0;const k=[...out];out=new Set();if(act&&P.size&&k.length)act.st.send(Store.pickKeys(k),{target:[...P.keys()]}).catch(()=>{})}
Store.on((ks,src)=>{if(src==='wipe')return;if(act){const k=ks.filter(syn);if(k.length){if(P.has(src)){const o=[...P.keys()].filter(p=>p!==src);if(o.length)act.st.send(Store.pickKeys(k),{target:o}).catch(()=>{})}else{k.forEach(x=>out.add(x));if(!ot)ot=setTimeout(push,160)}}}refresh()});
function news(ch,id){const p=P.get(id)||{},n=esc(p.n||'حدا');const c=ch.filter(k=>k.startsWith('chat.')).map(k=>Store.get(k)).filter(x=>x&&x.w!==me()&&Date.now()-x.t<6e4);
 if(c.length&&!(view==='chat'&&cur==='room')){const x=c.pop();toast(`${x.n}: ${x.x.slice(0,80)}`)}if(c.length||ch.some(k=>k.startsWith('chat.')))Snd.msg();
 const a=ch.filter(k=>/^(a|final)\./.test(k)&&Store.get(k));if(a.length>3)toast(`اندمج شغل ${p.n||'الفريق'}: ${a.length} أجوبة`);else if(a.length&&p.ok){const k=a[0].split('.')[1];toast(`${p.n||'حدا'} كتب: ${LABEL[k]||FIELDS.find(f=>f.id===k)?.t||'جواب جديد'}`)}
 if(view==='chat'&&cur==='room')seen()}
async function join(c){leave(1);code=c;st='wait';refresh();
 try{const{joinRoom}=await import('../vendor/trystero.js');if(code!==c)return;const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('startcup|'+c)))].map(x=>x.toString(16).padStart(2,'0')).join('');
  room=joinRoom({appId:'7osni-dev.github.io/startcup',password:h.slice(32),identity:'none',relayConfig:{warnOnRelayFailure:false}},h.slice(0,24));
  act={st:room.makeAction('st'),ix:room.makeAction('ix'),pr:room.makeAction('pr')};
  room.onPeerJoin(({peerId})=>{P.set(peerId,{});const o={};for(const[k,e]of Store.entries())if(syn(k))o[k]=e[1];act.pr.send(pres(),{target:peerId}).catch(()=>{});act.ix.send(o,{target:peerId}).catch(()=>{});refresh()});
  room.onPeerLeave(({peerId})=>{const p=P.get(peerId);P.delete(peerId);if(p?.n&&!online().some(x=>x.w===p.w))toast(p.n+' طلع');refresh()});
  act.ix.onMessage((d,{peerId})=>{if(!d||typeof d!=='object')return;const o={};let n=0;for(const[k,e]of Store.entries())if(syn(k)&&!(d[k]>=e[1])){o[k]=e;n++}if(n)act.st.send(o,{target:peerId}).catch(()=>{})});
  act.st.onMessage((d,{peerId})=>{const ch=Store.merge(d,peerId);if(ch.length)news(ch,peerId);const p=P.get(peerId);if(p)p.ok=1});
  act.pr.onMessage((d,{peerId})=>{const o=P.get(peerId)||{},nw=!o.w;P.set(peerId,Object.assign(o,{w:str(d?.w,40),n:name(str(d?.w,40),str(d?.n,40)),v:str(d?.v,40),ty:!!d?.ty}));if(nw&&o.w!==me()){toast(o.n+' دخل على الغرفة');Snd.msg();Clay.hop()}setTimeout(()=>{o.ok=1},4000);refresh()});
  room.onError(e=>{if(e.code==='peer-connect-failed'&&!warned){warned=true;toast('في عضو قريب بس الشبكة منعت الاتصال. جرّبوا واي فاي ثاني')}});st='on'}
 catch(e){console.warn('room',e);st='err'}refresh()}
function leave(soft){try{room?.leave()}catch(e){}room=act=null;P.clear();st='off';code='';if(!soft){Store.set('~room',null);refresh()}}
async function start(c){const nw=!c;c=nw?gen():tidy(c);if(!c)return toast('الرمز 12 حرف ورقم. انسخوه زي ما هو');if(!await ensureMe(nw?'عشان الفريق يعرف مين كتب شو.':'شغلك وشغل الفريق رح يندمجوا مع بعض، والجواب الأحدث هو اللي بضل.'))return;
 Store.set('~room',c);go('room');join(c);if(nw)setTimeout(share,500)}
async function share(){if(!code)return;const u=link();dialog(`<div class="df qr"><h2>ادعوا الفريق</h2><p>ابعتوا الرابط، أو خلّوهم يصوّروا الرمز. أي حدا معه الرابط بقدر يدخل ويعدّل، فما تبعتوه برا الفريق.</p><div class="qrb"></div><p class="code" dir="ltr">${code}</p><div class="acts"><button class="btn" data-copy="${esc(u)}">انسخ الرابط</button><a class="mini" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('ادخلوا على غرفة فريق ستارت كاب: '+u)}">ابعته واتساب</a></div></div>`);
 try{const q=(await import('../vendor/qr.js')).default(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x} ${y}h1v1h-1z`;const b=$('.qrb');if(b)b.innerHTML=`<svg viewBox="-2 -2 ${n+4} ${n+4}" role="img" aria-label="رمز الدخول للغرفة"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${p}" fill="#4a2314"/></svg>`}catch(e){}}
async function enter(){const r=await form({t:'ادخل على غرفة',f:[{k:'c',l:'الرابط أو الرمز اللي وصلك',dir:'ltr',max:300,ph:'abcd-efgh-jkmn'}],ok:'ادخل'});if(r)start(r.c.split('room=').pop())}
Object.assign(ACT,{rnew:()=>start(),renter:enter,rshare:share,async rleave(){if(await sure('نطلع من الغرفة؟','اطلع','شغلك بضل عندك، بس ما رح توصلك تعديلات الفريق.'))leave()},async rwho(){if(await ensureMe('عشان الفريق يعرف مين كتب شو.'))ping()},rretry:()=>join(Store.get('~room'))});
function linkify(s){return esc(s).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener" dir="ltr">${u.length>46?u.slice(0,44)+'…':u}</a>`)}
function items(){const r=[],id=me(),on=online();
 if(st==='off')r.push({k:'r0',c:'m wide',h:'<h3>اشتغلوا مع بعض</h3><p>افتحوا غرفة وابعتوا الرابط للفريق. من هداك الوقت كل جواب، صورة، ومهمة بتطلع عند الكل بنفس اللحظة، ومعها هاي المحادثة.</p><p class="hintp">الاتصال مباشر ومشفّر بين أجهزتكم، بدون سيرفر بالنص. يعني لازم يكون على الأقل واحد من الفريق فاتح الموقع عشان يوصلك الجديد.</p><div class="acts"><button class="btn" data-act="rnew">افتح غرفة جديدة</button><button class="mini" data-act="renter">معي رابط أو رمز</button></div>'});
 else r.push({k:'r1',c:'m wide',h:`<h3>${st==='err'?'ما زبط الاتصال':'مين بالغرفة'}</h3>${st==='err'?'<p>تأكدوا من الإنترنت وجرّبوا كمان مرة.</p><div class="acts"><button class="btn" data-act="rretry">جرّب مرة ثانية</button></div>':`<p class="who">${ava(id,myName())}<b>${esc(myName())}</b> (إنت)</p>${on.map(p=>`<p class="who">${ava(p.w,p.n)}<b>${esc(p.n)}</b><small>${where(p.v)}</small></p>`).join('')||'<p class="hintp">لسا ما في حدا غيرك. ابعت الرابط للفريق.</p>'}<div class="acts"><button class="btn" data-act="rshare">${ico('link')}ادعوا الفريق</button><button class="mini" data-act="rwho">غيّر اسمي</button><button class="mini" data-act="rleave">اطلع من الغرفة</button></div>`}`});
 let pv='';for(const[k,x]of Store.ids('chat.').slice(-250)){const mine=x.w===id,d=new Date(x.t);r.push({k:'c'+k,c:'m '+(mine?'me':'oth')+(pv===x.w?' same':''),h:`${mine||pv===x.w?'':`<b class="nm">${ava(x.w,name(x.w,x.n))}${esc(name(x.w,x.n))}</b>`}${linkify(x.x)}<time>${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</time>${mine?`<button class="mo" data-act="cdel" data-id="${esc(k)}" aria-label="احذف الرسالة">${ico('x')}</button>`:''}`});pv=x.w}
 const t=on.filter(p=>p.ty).map(p=>p.n);if(t.length)r.push({k:'tyg',c:'m typing',h:`<span>${esc(t.join(' و'))} بكتب</span><i></i><i></i><i></i>`});return r}
ACT.cdel=b=>Store.set('chat.'+b.dataset.id,null);
const where=v=>({home:'بالرئيسية',board:'بلوح الشغل',file:'بالملف',list:'',show:'بالعرض'}[v]??(th(v)?'بمحادثة '+esc(th(v).t):''));
const seen=()=>Store.set('~seen',Date.now());
async function say(x){if(!Store.get('~me')&&!await ensureMe('عشان الفريق يعرف مين كتب.')){$('#box').value=x;return}ty=false;Store.set('chat.'+uid(),{w:me(),n:myName(),x,t:Date.now()});seen();draw('end');Snd.pop();ping()}
let pg=0;function ping(){if(!act||!P.size||pg)return;pg=setTimeout(()=>{pg=0;act?.pr.send(pres(),{target:[...P.keys()]}).catch(()=>{})},120)}
return{items,say,seen,ping,share,leave,on:()=>P.size>0,open:()=>st!=='off',
 chips:()=>'',label(){const o=online();return st==='off'?ROOM_T.s:st==='err'?'ما زبط الاتصال':o.length?'معك: '+o.map(p=>p.n).join('، '):'الغرفة مفتوحة، بنستنى الفريق'},
 unread(){const s=Store.get('~seen',0),m=me();return Store.ids('chat.').filter(([,x])=>x.w!==m&&x.t>s).length},
 at:t=>online().filter(p=>p.v===t).map(p=>ava(p.w,p.n,'xs')).join(''),
 typing(){if(cur!=='room')return;if(!ty){ty=true;ping()}clearTimeout(tyT);tyT=setTimeout(()=>{ty=false;ping()},2200)},
 paint(){const b=$('#roomb'),o=online(),u=(view==='chat'&&cur==='room')?0:Room.unread();const h=st==='off'?ico('talk')+'<span>غرفة الفريق</span>':`<span class="avs">${ava(me(),myName())}${o.slice(0,4).map(p=>ava(p.w,p.n)).join('')}</span><span>${o.length?'متصلين':'بنستنى'}</span>`;const x=h+(u?`<i class="un">${u}</i>`:'');if(b._h!==x){b.innerHTML=x;b._h=x}b.classList.toggle('live',o.length>0)},
 async invite(c){const t=tidy(c);if(!t)return toast('الرابط ناقص. اطلبوا رابط جديد من الفريق');if(Store.get('~room')===t&&Store.get('~me'))return st==='off'&&join(t);start(t)},
 boot(){const c=Store.get('~room');if(c&&st==='off')join(c)}}})();

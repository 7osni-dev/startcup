const $=s=>document.querySelector(s),KEY='startcup-v1';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const blank=()=>({a:{},skip:{},pass:{},pick:[],lists:{},checks:{},survey:Array.from({length:5},()=>({})),final:{},team:{},d:{},name:'',img:'',mem:[]});
let aiOn=false,busy=false,asking=false,stamped=null;
let S=blank(),cur='start',editing=null,extra={},toastT;
const imgs={};
function adopt(o){ // نقبل بس الشكل اللي بنعرفه، لأن النسخة ممكن تيجي من ملف
 const b=blank(),str=x=>typeof x==='string'?x:'',obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 for(const k of ['a','final','team','d'])for(const[i,v]of Object.entries(obj(o[k])))if(typeof v==='string')b[k][i]=v;
 for(const k of ['skip','pass','checks'])for(const[i,v]of Object.entries(obj(o[k])))b[k][i]=v?1:0;
 b.pick=(Array.isArray(o.pick)?o.pick:[]).filter(x=>AIQ.some(q=>q[0]===x)).slice(0,4);
 for(const[k,v]of Object.entries(obj(o.lists)))if(Array.isArray(v))b.lists[k]=v.map(x=>({t:str(x&&x.t),s:x&&x.s?1:0})).filter(x=>x.t);
 if(Array.isArray(o.survey)&&o.survey.length)b.survey=o.survey.slice(0,40).map(p=>({a:str(p&&p.a),b:str(p&&p.b),c:str(p&&p.c)}));
 b.mem=(Array.isArray(o.mem)?o.mem:[]).slice(0,7).map(m=>({n:str(m&&m.n),c:str(m&&m.c),p:str(m&&m.p)}));
 b.name=str(o.name);b.img=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(str(o.img))?o.img:'';
 return b}
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)S=adopt(s)}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('المتصفح ما حفظ. نزّلوا نسخة من الملف عشان ما يضيع الشغل')}}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2800)}
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();document.execCommand('copy');x.remove()}toast('انتسخ')}
const words=t=>(t.trim().match(/\S+/g)||[]).length;
const th=id=>T.find(x=>x.id===id);
const live=(st)=>!st.pick||S.pick.includes(st.ask);
const asks=t=>t.steps.filter(s=>s.ask&&live(s));
const surveyDone=()=>S.survey.filter(p=>p.a&&p.c);
function surveyText(){const d=surveyDone();if(d.length<5)return'';const y=k=>d.filter(p=>p[k]==='y').length;return `سألنا ${d.length} أشخاص من الفئة المستهدفة: ${y('a')} قالوا إن المشكلة بتزعجهم، و${y('c')} بهمّهم يكون في حل.`}
const val=k=>k==='_survey'?surveyText():(S.a[k]||'');
const derived=f=>f.from.filter(k=>!f.pick||S.pick.includes(k)).map(val).filter(Boolean).join('\n');
const text=f=>f.id in S.final?S.final[f.id]:derived(f);
const missing=f=>f.from.filter(k=>(!f.pick||S.pick.includes(k))&&!val(k));
const done=f=>!!text(f).trim()&&!missing(f).length&&(!f.img||!!S.img)&&(!f.pick||S.pick.length===4)&&(!f.max||words(text(f))<=f.max);

/* ---------- المحادثة ---------- */
function flow(t){ // بترجع الرسائل لحد أول وقفة
 const out=[];let stop=null;
 for(let i=0;i<t.steps.length;i++){const s=t.steps[i],id=t.id+i;
  if(s.ask){if(!live(s))continue;
   out.push({k:id,c:'m ask',h:esc(s.q)+(s.h?`<small>${esc(s.h)}</small>`:'')});
   if(S.a[s.ask])out.push({k:id+'a',c:'m me',h:esc(S.a[s.ask])+`<span class="eds"><button class="ed" data-edit="${s.ask}">عدّل</button>${aiOn?`<button class="ed" data-rate="${s.ask}">خلّي الـ AI يقيّمه</button>`:''}</span>`});
   else if(S.skip[s.ask])out.push({k:id+'s',c:'skip',h:`تركناه لبعدين. <button data-unskip="${s.ask}">جاوب هلأ</button>`});
   else{stop=s;break}
  }else if(s.n){if(S.pass[id])out.push({k:id,c:'m me',h:esc(s.n)});else{stop={n:s.n,id};break}}
  else if(s.end){stop={end:s.end}}
  else if(s.g)out.push({k:id,c:'m',h:s.g});
  else if(s.ai)out.push({k:id,c:'m wide',h:'<h3>برومبتات جاهزة للنسخ</h3>'+s.ai.map(p=>`<div class="row"><span>${esc(p)}</span><button class="mini" data-copy="${esc(p)}">انسخ</button></div>`).join('')});
  else if(s.vid)out.push({k:id,c:'m wide vid',h:`<h3>${s.h}</h3>`+s.vid.map(v=>`<a href="${v[1]}" target="_blank" rel="noopener">${v[0]}</a>`).join('')});
  else if(s.card){out.push({k:id,c:'m wide',h:CARD[s.card](s),card:1});
   if(s.card==='pick'&&S.pick.length<4){stop={wait:'اختاروا 4 أسئلة من البطاقة فوق عشان نكمّل'};break}}
 }
 return{out,stop}}
let shown=new Set(),pend=null;
function draw(jump){
 const t=th(cur),{out,stop}=flow(t),log=$('#log'),all=[...out,...(extra[cur]||[])];pend=stop;
 const top=log.scrollTop,first=all.find(o=>!shown.has(cur+o.k));
 log.innerHTML=all.map(o=>`<div class="${o.c}${jump&&!shown.has(cur+o.k)?' new':''}" data-k="${o.k}">${o.h}</div>`).join('');
 all.forEach(o=>shown.add(cur+o.k));log.scrollTop=top;
 if(jump==='end')log.scrollTop=log.scrollHeight;
 else if(jump&&first){const e=log.querySelector(`[data-k="${first.k}"]`);log.scrollTop=e.offsetTop-log.offsetTop-14}
 $('#ttl').textContent=t.t;$('#sub').textContent=t.s;
 let c='';
 if(editing)c='<button data-act="cancel">إلغاء التعديل</button>';
 else if(stop?.n)c=`<button class="go" data-act="next">${esc(stop.n)}</button>`;
 else if(stop?.ask)c=asking?'<button data-act="noq">رجوع للسؤال</button>':'<button data-act="skip">نتركه لبعدين</button><button data-act="q">عندي سؤال</button>';
 else if(stop?.end)c=`<button class="go" data-th="${stop.end}">المحادثة الجاي: ${th(stop.end).t}</button>`;
 $('#chips').innerHTML=c;
 $('#box').placeholder=editing?'عدّل الجواب':stop?.ask&&!asking?'اكتب جوابكم هون':stop?.wait||(aiOn?'اسأل الـ AI عن المشروع أو البطولة':'اسأل عن أي إشي بالبطولة');
 list();sheet()}
function list(){
 $('#threads').innerHTML=T.map(t=>{const q=asks(t),n=q.filter(s=>S.a[s.ask]).length,tot=t.id==='skill'?4:q.length;
  return `<li class="${t.id===cur?'on':''}"><button data-th="${t.id}"${t.id===cur?' aria-current="true"':''}><span class="av" style="--p:${tot?n/tot*100:0}%"><svg viewBox="0 0 24 24" aria-hidden="true">${t.ic}</svg></span><span class="tc"><b>${t.t}</b>${tot?`<i class="${n===tot?'ok':''}" title="أسئلة مجاوبة">${n} من ${tot}</i>`:'<span></span>'}<small>${t.s}</small></span></button></li>`}).join('');
 $('#fileprog').textContent=`${FIELDS.filter(done).length} من 5 بنود جاهزة`;
 const d=Math.ceil((new Date(2027,1,15,23,59)-Date.now())/864e5);
 $('#count').innerHTML=d>1?`باقي <b>${d} يوم</b> للتسليم، 15.2.27`:d===1?'اليوم آخر يوم للتسليم':'موعد التسليم خلص، 15.2.27'}
const norm=s=>s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ');
const toks=s=>norm(s).split(/\s+/).map(w=>w.replace(/^(وال|بال|لل|ال)/,'')).filter(w=>w.length>1);
const STOP=new Set('شو كيف وين مين ليش هل من على في عن هو هي لازم بدنا احنا نعمل اعمل ممكن هاي هاد ما كل'.split(' '));
function answer(q){const w=toks(q).filter(x=>!STOP.has(x));let best=null,bs=0;
 for(const e of KB){const ks=toks(e[0]);let s=0;for(const x of w)if(ks.some(k=>k===x))s+=2;else if(x.length>3&&ks.some(k=>k.length>3&&(k.startsWith(x)||x.startsWith(k))))s+=1;if(s>bs){bs=s;best=e}}
 return best}
function say(q,keep){if(aiOn)return askAI(q,keep);const e=answer(q),x=extra[cur]=extra[cur]||[],n=Date.now();
 x.push({k:'q'+n,c:'m me',h:esc(q)});
 let h=e?`<p>${e[1]}</p>${e[2]!==cur?`<p><button class="mini" data-th="${e[2]}">افتح محادثة «${th(e[2]).t}»</button></p>`:''}`
  :'<p>ما لقيت هالإشي بعرض البطولة. أنا بجاوب بس من العرض، والـ AI مش موصول هلأ. جرّبوا كلمة ثانية زي «مواعيد»، «استطلاع»، أو «صورة»، أو اسألوا المعلم المرافق.</p>';
 if(keep)h+=`<p>إذا هاد كان جوابكم على السؤال: <button class="mini" data-keep="${esc(q)}">احفظه كجواب</button></p>`;
 x.push({k:'r'+n,c:'m',h});draw('end')}
function setAns(k,v){S.a[k]=v;delete S.skip[k];const f=FIELDS.find(f=>f.from.includes(k));
 if(f&&f.id in S.final)toast('انحفظ. نص الملف معدّل بإيدكم، فما تغيّر');save()}
function send(){const b=$('#box'),v=b.value.trim();if(!v)return;b.value='';grow(b);
 if(editing){const k=editing;editing=null;setAns(k,v);return draw()}
 if(pend?.ask){if(asking){asking=false;return say(v)}if(/[؟?]\s*$/.test(v))return say(v,1);setAns(pend.ask,v);extra[cur]=[];return draw(1)}
 say(v)}

/* ---------- الـ AI ---------- */
const AI=(typeof AI_URL==='string'&&AI_URL?AI_URL:/github\.io$|^$/.test(location.hostname)?'':location.origin).replace(/\/$/,'');
const LABEL_Q=s=>LABEL[s.ask]||s.q;
function aiState(){const e=$('#ai');e.className=aiOn?'on':'';e.title=aiOn?'الأسئلة بتروح للـ AI على سيرفر الفريق':'الأجوبة من عرض البطولة';e.firstElementChild.textContent=aiOn?'AI شغّال':'AI مش موصول'}
async function ping(){let ok=false;if(AI)try{const r=await fetch(AI+'/api/health',{signal:AbortSignal.timeout(6000)});ok=r.ok&&(await r.json()).ok===true}catch(e){}
 if(ok!==aiOn){aiOn=ok;draw()}aiState()}
const fmt=t=>esc(t.trim()).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#+\s*/gm,'');
async function askAI(q,keep,label){if(busy)return toast('استنّوا الجواب اللي قبله يخلص');busy=true;
 const home=cur,x=extra[home]=extra[home]||[],n=Date.now(),hist=x.filter(o=>o.r).slice(-6).map(o=>({role:o.r,content:o.t}));
 x.push({k:'q'+n,c:'m me',h:esc(label||q),r:'user',t:q});const b={k:'r'+n,c:'m bot',h:'عم بفكّر…',r:'assistant',t:''};x.push(b);draw('end');
 const put=()=>{const e=cur===home&&$(`#log [data-k="${b.k}"]`);if(e){const l=$('#log'),near=l.scrollHeight-l.scrollTop-l.clientHeight<90;e.innerHTML=b.h;if(near)l.scrollTop=l.scrollHeight}};
 try{const r=await fetch(AI+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,stage:th(home).t,project:S.a.pr_what||'',solution:S.a.so_what||'',hist})});
  if(!r.ok)throw r.status;const rd=r.body.getReader(),dc=new TextDecoder();
  for(;;){const{done:d,value}=await rd.read();if(d)break;b.t+=dc.decode(value,{stream:true});b.h=fmt(b.t);put()}
  if(!b.t.trim())throw 0;b.h+='<small>جواب AI، ممكن يغلط. تأكدوا من مصدر.</small>'
 }catch(e){const k=answer(q);x.splice(x.indexOf(b)-1,2,{k:'q'+n,c:'m me',h:esc(label||q)},{k:b.k,c:'m',h:`<p>${e===429?'الـ AI مشغول هلأ. جرّبوا كمان دقيقة.':'الـ AI ما ردّ.'}</p>${k?`<p>من عرض البطولة: ${k[1]}</p>`:''}`});if(e!==429)ping()}
 if(keep){const o=x.find(o=>o.k===b.k);if(o)o.h+=`<p>إذا هاد كان جوابكم على السؤال: <button class="mini" data-keep="${esc(q)}">احفظه كجواب</button></p>`}
 busy=false;if(cur===home)draw('end')}

/* ---------- البطاقات ---------- */
const inp=(o,k,l,x='')=>`<label class="f">${l}<input data-in="${o}.${k}" value="${esc(S[o][k])}" ${x}></label>`;
const yn=(i,k,q)=>`<div class="yn"><span>${q}</span>${[['y','آه'],['n','لا']].map(o=>`<button data-sv="${i}.${k}.${o[0]}" aria-pressed="${S.survey[i][k]===o[0]}">${o[1]}</button>`).join('')}</div>`;
const CARD={
 dates:()=>'<h3>المواعيد</h3><div class="dates"><b>23.11.26 – 15.2.27</b><span>المرحلة المدرسية: تسجيل وتسليم</span><b>1.2.27</b><span>بنزل رابط التسليم ببوابة الطلاب</span><b>14.3 – 18.3.27</b><span>المرحلة اللوائية: هاكاثونات</span><b>6.5.27</b><span>معرض النهائيات القطري</span></div>',
 list:s=>{const l=S.lists[s.k]||[];return `<h3>${s.h}</h3>`+l.map((x,i)=>`<div class="row"><span>${esc(x.t)}</span><span style="flex:none"><button class="mini" data-star="${s.k}.${i}" aria-pressed="${!!x.s}" aria-label="علّم بنجمة"${x.s?' style="background:var(--lime)"':''}>${x.s?'★':'☆'}</button> <button class="mini" data-del="${s.k}.${i}">احذف</button></span></div>`).join('')+`<div class="row"><input data-list="${s.k}" placeholder="${s.ph}" aria-label="${s.h}"><button class="mini" data-add="${s.k}">ضيف</button></div>`},
 check:s=>`<h3>${s.h}</h3>`+s.items.map((x,i)=>`<label class="ck"><input type="checkbox" data-ck="${s.k}${i}" ${S.checks[s.k+i]?'checked':''}><span>${x}</span></label>`).join(''),
 survey:()=>`<h3>استطلاع الرأي: ${surveyDone().length} من ${S.survey.length}</h3>`+S.survey.map((p,i)=>`<div class="per"><b>شخص ${i+1}</b>${yn(i,'a','بتزعجك المشكلة؟')}<input data-in="survey.${i}.b" value="${esc(p.b)}" placeholder="شو بتعمل هلأ عشان تتعامل معها؟" aria-label="شو بعمل شخص ${i+1} هلأ">${yn(i,'c','بهمّك يكون في حل؟')}</div>`).join('')+`<div class="acts"><button class="mini" data-act="person">ضيف شخص</button><button class="mini" data-copy="1. هل بتزعجك هاي المشكلة؟&#10;2. شو بتعمل اليوم عشان تتعامل معها؟&#10;3. بهمّك يكون في حل؟ إذا آه، ليش؟">انسخ الأسئلة لواتساب</button></div>`,
 pick:()=>`<h3>اخترتوا ${S.pick.length} من 4</h3>`+AIQ.map(q=>`<label class="ck"><input type="checkbox" data-pick="${q[0]}" ${S.pick.includes(q[0])?'checked':''} ${S.pick.length>=4&&!S.pick.includes(q[0])?'disabled':''}><span>${q[1]}</span></label>`).join(''),
 merge:()=>`<h3>دمج قبل وبعد</h3><div class="imgs">${[['b','قبل'],['a','بعد']].map(x=>`<label class="drop">${imgs[x[0]]?`<img src="${imgs[x[0]].src}" alt="صورة ${x[1]}">`:`<span>اختاروا صورة «${x[1]}»</span>`}<input type="file" accept="image/*" data-img="${x[0]}" aria-label="صورة ${x[1]}"></label>`).join('')}</div>`+(S.img?`<img class="mrg" src="${S.img}" alt="صورة قبل وبعد مدموجة"><div class="acts"><a class="mini" download="before-after.jpg" href="${S.img}">نزّل الصورة المدموجة</a><button class="mini" data-act="noimg">احذفها</button></div>`:''),
 details:()=>`<h3>تفاصيل المبادرة</h3><div class="two">${inp('d','lead','رئيس الفريق')}${inp('d','leadp','تلفونه','inputmode="tel" dir="ltr"')}</div>${inp('d','leadm','إيميله','type="email" dir="ltr"')}${inp('d','members','أسماء أعضاء الفريق (2 لـ 7)',`placeholder="الأسماء الكاملة، وبينهم فاصلة"`)}<div class="two">${inp('d','tea','المعلم المرافق')}${inp('d','teap','تلفونه','inputmode="tel" dir="ltr"')}</div>${inp('d','team','إيميله','type="email" dir="ltr"')}<p style="font-size:13px;margin-top:10px">هاي التفاصيل بتضل على جهازكم وما بتنشاف بالموقع. بس انتبهوا: بتكون موجودة بالنسخة اللي بتنزّلوها.</p>`,
 auto:()=>{const n=(S.d.members||'').split(/[,،\n]/).filter(x=>x.trim()).length,w=id=>words(text(FIELDS.find(f=>f.id===id)));
  const L=[[S.name.trim(),'اسم المشروع مكتوب'],[done(FIELDS[0]),'وصف المشكلة كامل'],[done(FIELDS[1]),'الجمهور المستهدف كامل'],[surveyDone().length>=5,`استطلاع 5 أشخاص (عندكم ${surveyDone().length})`],[done(FIELDS[2]),`وصف الحل كامل ولحد 200 كلمة (عندكم ${w('solution')})`],[S.img,'صورة قبل وبعد مدموجة'],[S.a.ba_prompt&&S.a.ba_explain,'البرومبت والشرح موجودين'],[done(FIELDS[4]),`4 أسئلة كفاءة AI ولحد 200 كلمة (عندكم ${w('skill')})`],[n>=2&&n<=7,`2 لـ 7 أعضاء (كتبتوا ${n})`],[['lead','leadp','leadm','tea','teap','team'].every(k=>(S.d[k]||'').trim()),'تفاصيل رئيس الفريق والمعلم كاملة']];
  return `<h3>جاهزين للتسليم؟ ${L.filter(x=>x[0]).length} من ${L.length}</h3><ul class="auto">`+L.map(x=>`<li class="${x[0]?'y':''}"><span>${x[1]}${x[0]?'':' <span style="color:var(--mute)">(ناقص)</span>'}</span></li>`).join('')+'</ul>'},
 team:()=>`<h3>قائمة أعضاء الفريق</h3>`+TEAM.map((m,i)=>{const x=S.mem[i]||{};return `<div class="mem"><div class="cls">${x.c?`<small>الصف</small>${esc(x.c)}`:`<span style="font-size:24px">${i+1}</span>`}</div><div class="bd"><div>${esc(x.n||m[0])}<span>عضو ${i+1}</span></div><p><b>الوظيفة:</b> ${m[1]}${x.p?`<br><b>التلفون:</b> <a dir="ltr" href="tel:${esc(x.p.replace(/[^+\d]/g,''))}">${esc(x.p)}</a>`:''}</p><input data-in="team.${i}" value="${esc(S.team[i])}" placeholder="${m[2]}" aria-label="مهمة ${m[0]}"></div></div>`}).join('')+(S.mem.length?'':'<div class="acts"><button class="mini" data-act="open">افتح ملف الأعضاء</button></div>')
};
function redrawCards(){ // بدون ما نخرّب الحقل اللي عم ينكتب فيه
 const {out}=flow(th(cur));out.filter(o=>o.card).forEach(o=>{const e=$(`#log [data-k="${o.k}"]`);if(e&&!e.contains(document.activeElement))e.innerHTML=o.h})}
function pickImg(k,file){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{imgs[k]=im;if(imgs.a&&imgs.b)merge();draw()};im.onerror=()=>toast('الملف مش صورة بنقدر نفتحها. جرّبوا JPG أو PNG');im.src=r.result};r.readAsDataURL(file)}
function merge(){const H=720,W=720,g=8,c=document.createElement('canvas');c.width=W*2+g;c.height=H+76;const x=c.getContext('2d');
 x.fillStyle='#4a2314';x.fillRect(0,0,c.width,c.height);
 [['b',W+g,'قبل','#ecd5c6'],['a',0,'بعد','#ffffff']].forEach(([k,ox,l,col])=>{const im=imgs[k],s=Math.max(W/im.width,H/im.height),w=W/s,h=H/s;
  x.fillStyle='#fff';x.fillRect(ox,76,W,H);x.drawImage(im,(im.width-w)/2,(im.height-h)/2,w,h,ox,76,W,H);
  x.fillStyle=col;x.font='700 38px Alexandria,Tahoma,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(l,ox+W/2,40)});
 S.img=c.toDataURL('image/jpeg',.84);save();toast('الصورتين اندمجوا')}

/* ---------- الملف ---------- */
function grow(e){e.style.height='auto';e.style.height=e.scrollHeight+'px'}
const cnt=f=>{const w=words(text(f));return f.max?`<span class="${w>f.max?'over':''}">${w} من ${f.max} كلمة</span>`:`<span>${w} كلمة</span>`};
function sheet(force){const el=$('#sheet');if(!force&&el.contains(document.activeElement)&&/TEXTAREA|INPUT/.test(document.activeElement.tagName))return;
 const D=[['lead','رئيس الفريق'],['leadm','الإيميل'],['leadp','التلفون'],['members','الأعضاء'],['tea','المعلم المرافق'],['team','الإيميل'],['teap','التلفون']];
 const show=['goal','future','pitch'].filter(k=>S.a[k]);
 el.innerHTML=`<input data-in="name" value="${esc(S.name)}" placeholder="اسم المشروع" aria-label="اسم المشروع">
 <p class="lead">بتعبّى من أجوبتكم بالمحادثات. فيكم تعدّلوا هون مباشرة.</p>`+
 FIELDS.map(f=>{const m=missing(f),v=text(f);return `<section class="fld${done(f)?' dn':''}" data-f="${f.id}"><h3><em>${f.t}</em>${cnt(f)}</h3>${done(f)?`<span class="seal${stamped&&!stamped.has(f.id)?' hit':''}">تمام</span>`:''}<p class="he" dir="rtl" lang="he">${f.he}</p>
 ${f.img&&S.img?`<img src="${S.img}" alt="قبل وبعد">`:''}${v||f.id in S.final?`<textarea data-final="${f.id}" rows="1" aria-label="${f.t}">${esc(v)}</textarea><div class="pv">${esc(v)}</div>`:''}
 ${m.length||f.img&&!S.img||f.pick&&S.pick.length<4?`<p class="miss">ناقص: <button data-th="${f.th}">${f.pick?(S.pick.length<4?'اختيار 4 أسئلة':'أجوبة '+m.length+' من الأسئلة'):[...(f.img&&!S.img?['الصورة']:[]),...m.map(k=>LABEL[k])].join('، ')}</button></p>`:''}
 ${v||f.id in S.final?`<div class="acts"><button class="mini" data-copyf="${f.id}">انسخ</button>${f.id in S.final?`<button class="mini" data-reset="${f.id}">ارجع لأجوبة المحادثة</button>`:''}</div>`:''}</section>`}).join('')+
 `<section class="fld"><h3><em>تفاصيل المبادرة</em></h3><p class="he" lang="he">פרטי היוזמה</p>${D.some(d=>S.d[d[0]])?`<dl>${D.filter(d=>S.d[d[0]]).map(d=>`<dt>${d[1]}</dt><dd>${esc(S.d[d[0]])}</dd>`).join('')}</dl>`:'<p class="miss">ناقص: <button data-th="submit">تفاصيل الفريق والمعلم</button></p>'}</section>`+
 (show.length?`<section class="fld"><h3><em>للعرض قدّام اللجنة</em></h3><dl style="display:block">${show.map(k=>`<dt>${{goal:'صيغة النجاح',future:'المستقبل',pitch:'خطاب المصعد'}[k]}</dt><dd style="white-space:pre-wrap;margin-bottom:8px">${esc(S.a[k])}</dd>`).join('')}</dl></section>`:'')+
 `<div class="sacts"><button class="mini main" data-act="export">نزّل نسخة للفريق</button><button class="mini" data-act="open">افتح نسخة</button><button class="mini" data-act="print">اطبع أو PDF</button></div>
 <p class="note">محفوظ على هالجهاز بس. موقع فريق طلاب، مش الموقع الرسمي للبطولة. <button data-act="wipe">امسح كل الأجوبة</button></p>`;
 el.querySelectorAll('textarea').forEach(grow);stamped=new Set(FIELDS.filter(done).map(f=>f.id))}

/* ---------- تنقّل وأحداث ---------- */
function route(){const h=location.hash.slice(1),v=h==='file'?'file':th(h)?'chat':'list';
 if(v==='chat'&&h!==cur){cur=h;editing=null;asking=false;$('#box').value=''}
 document.body.dataset.view=v;draw();if(v==='chat')$('#log').scrollTop=pend?.end||pend===null?0:$('#log').scrollHeight}
const go=h=>{const x=h==='list'?'':h;if(location.hash.slice(1)===x)route();else location.hash=x};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.th)return go(d.th);if(d.go)return go(d.go);
 if(d.copy)return copy(d.copy);
 if(d.copyf)return copy(text(FIELDS.find(f=>f.id===d.copyf)));
 if(d.reset){if(confirm('بدنا نرجّع النص من أجوبة المحادثة؟ التعديل اللي عملتوه هون بنمحي.')){delete S.final[d.reset];save();sheet(1);list()}return}
 if(d.edit){editing=d.edit;const x=$('#box');x.value=S.a[d.edit];draw();grow(x);return x.focus()}
 if(d.rate){const s=th(cur).steps.find(s=>s.ask===d.rate);return askAI(`قيّم جوابنا على سؤال: ${s.q}\nجوابنا: ${S.a[d.rate]}\nاحكيلنا شو قوي وشو نحسّن، بدون ما تكتبه بدالنا.`,0,'قيّم جوابنا: '+LABEL_Q(s))}
 if(d.unskip){delete S.skip[d.unskip];save();draw('end');return $('#box').focus()}
 if(d.keep){if(pend?.ask){setAns(pend.ask,d.keep);extra[cur]=[];draw(1)}return}
 if(d.add)return addItem(d.add);
 if(d.del){const[k,i]=d.del.split('.');S.lists[k].splice(i,1);save();return draw()}
 if(d.star){const[k,i]=d.star.split('.');S.lists[k][i].s^=1;save();return draw()}
 if(d.sv){const[i,k,v]=d.sv.split('.');S.survey[i][k]=S.survey[i][k]===v?'':v;save();return draw()}
 switch(d.act){
  case'next':S.pass[pend.id]=1;save();extra[cur]=[];draw(1);break;
  case'skip':S.skip[pend.ask]=1;save();extra[cur]=[];draw(1);break;
  case'q':asking=true;draw();$('#box').focus();break;
  case'noq':asking=false;draw();break;
  case'cancel':editing=null;$('#box').value='';grow($('#box'));draw();break;
  case'person':S.survey.push({});save();draw();break;
  case'noimg':S.img='';delete imgs.a;delete imgs.b;save();draw();break;
  case'print':print();break;
  case'open':$('#openfile').click();break;
  case'export':{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.href=u;a.download='startcup-team.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('نزلت النسخة. ابعتوها للفريق');break}
  case'wipe':if(confirm('نمسح كل الأجوبة والصورة عن هالجهاز؟ ما بترجع.')){S=blank();extra={};shown.clear();delete imgs.a;delete imgs.b;save();go('start')}
 }});
function addItem(k){const i=$(`[data-list="${k}"]`),v=i.value.trim();if(!v)return i.focus();(S.lists[k]=S.lists[k]||[]).push({t:v,s:0});save();draw();$(`[data-list="${k}"]`).focus()}
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='box')return grow(t);
 if(d.in){const p=d.in.split('.');let o=S;while(p.length>1)o=o[p.shift()];o[p[0]]=t.value;save();if(t.closest('#log')){redrawCards();sheet()}else redrawCards()}
 if(d.final){const f=FIELDS.find(f=>f.id===d.final);S.final[f.id]=t.value;grow(t);t.nextElementSibling.textContent=t.value;t.closest('.fld').querySelector('h3').innerHTML=`<em>${f.t}</em>`+cnt(f);save();redrawCards();list()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.ck){S.checks[d.ck]=t.checked?1:0;save()}
 if(d.pick){S.pick=t.checked?[...S.pick,d.pick]:S.pick.filter(x=>x!==d.pick);save();draw(S.pick.length===4?1:0)}
 if(d.img&&t.files[0])pickImg(d.img,t.files[0]);
 if(t.id==='openfile'&&t.files[0]){t.files[0].text().then(x=>{let o;try{o=JSON.parse(x)}catch(e){}
  if(o&&o.kind==='startcup-members'&&Array.isArray(o.mem)){S.mem=adopt(o).mem;if(!S.d.members)S.d.members=S.mem.map(m=>m.n).join('، ');save();go('team');draw();sheet(1);return toast('انفتح ملف الأعضاء')}
  if(!o||typeof o!=='object'||!o.a)return toast('هاد مش ملف نسخة من الموقع');
  if(confirm('النسخة رح تحلّ محل الأجوبة اللي على هالجهاز. نكمّل؟')){S=adopt(o);save();shown.clear();draw();sheet(1);toast('انفتحت النسخة')}});t.value=''}});
document.addEventListener('focusout',e=>{if(e.target.closest('#sheet')&&!e.relatedTarget)setTimeout(()=>sheet(),0)});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;
 if(e.target.dataset.list){e.preventDefault();addItem(e.target.dataset.list)}
 if(e.target.id==='box'&&!e.shiftKey&&matchMedia('(hover:hover)').matches){e.preventDefault();send()}});
$('#form').addEventListener('submit',e=>{e.preventDefault();send()});
addEventListener('hashchange',route);addEventListener('resize',()=>document.querySelectorAll('#sheet textarea').forEach(grow));
route();aiState();ping();document.fonts?.ready.then(()=>document.querySelectorAll('#sheet textarea').forEach(grow));

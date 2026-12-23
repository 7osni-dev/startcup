/* المحادثات، الملف، التنقّل */
let cur='start',editing=null,asking=false,extra={},pend=null,busy=false,rv=[],rvT=0,stamped=null,rafP=0,judgeI=0,view='';
const shown=new Set(),imgCache={};
const fieldOf=k=>FIELDS.find(f=>f.from.includes(k));
const A=k=>Store.get('a.'+k,''),me=()=>Store.get('~me')||'me';
const SHIC={lump:'<path d="M5 14c-1.500-4 1-8.500 6-8.500s8.500 3 8 7.500-4 6-7.500 6-5.500-1.500-6.500-5z"/>',ask:I.ask,person:'<circle cx="12" cy="8" r="3.500"/><path d="M5 20c0-4 3-6.500 7-6.500s7 2.500 7 6.500"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.300 1 2.100h5c0-.8.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>',spark:'<path d="M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400"/>',check:I.ok,talk:I.talk,bars:I.board,rocket:'<path d="M12 3c3 2.500 4 5.500 4 9l-1.500 4h-5L8 12c0-3.500 1-6.500 4-9zM8 12l-3 4 3.500 0M16 12l3 4-3.500 0M12 8.500v.01M10.500 19h3"/>',cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H4c0 3 1 4.500 3.500 5M17 5.500h3c0 3-1 4.500-3.500 5M12 14v3.500M8.500 20.500h7"/>',team:I.users,seal:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="5.500"/>'};
const SHN={lump:'طينة',ask:'سؤال',person:'شخص',bulb:'فكرة',spark:'نجمة',check:'صح',talk:'كلام',bars:'أرقام',rocket:'صاروخ',cup:'كأس',team:'فريق',seal:'ختم'};
const own=()=>Store.ids('th.').map(([id,v])=>({id:'x-'+id,own:id,t:v.t,s:v.s,sh:v.sh,ic:SHIC[v.sh]||SHIC.lump,steps:[]}));
const thr=()=>[...T,ROOM_T,...own()],th=id=>thr().find(t=>t.id===id);
const blocks=t=>Store.ids(`bl.${t.id}.`);
const picked=()=>AIQ.filter(q=>Store.get('pick.'+q[0])).slice(0,4).map(q=>q[0]);
const live=s=>!s.pick||picked().includes(s.ask);
const asksOf=t=>[...t.steps.filter(s=>s.ask&&live(s)).map(s=>s.ask),...blocks(t).filter(([,b])=>b.k==='ask').map(([id])=>'q'+id)];
function prog(t){const q=asksOf(t),n=q.filter(A).length;return{n,tot:t.id==='skill'?4+q.length-picked().length:q.length}}
/* الأعضاء */
function members(){const o=new Map(TEAM.map((m,i)=>['m'+(i+1),{id:'m'+(i+1),n:m[0],r:m[1],j:'',ph:m[2]}]));
 for(const[id,v]of Store.ids('mem.')){if(v.x){o.delete(id);continue}o.set(id,{...(o.get(id)||{id,ph:'شو بعمل بالفريق؟'}),...v})}return[...o.values()]}
const HUE=['#b85d38','#2f6b62','#8a3b52','#7a6420','#3f5f86','#6a4b86','#5b4636'];
const hue=id=>{let h=0;const m=/^m([1-7])$/.exec(id);if(m)return HUE[m[1]-1];for(const c of String(id))h=h*31+c.charCodeAt(0)>>>0;return HUE[h%7]};
const ava=(id,n,c='')=>`<span class="ava ${c}" style="background:${hue(id)}" title="${esc(n)}">${esc([...(n||'؟')][0])}</span>`;
/* الاستطلاع */
const svIds=()=>['p1','p2','p3','p4','p5',...Store.keys('sv.').filter(k=>k.endsWith('.on')).map(k=>k.split('.')[1]).sort()];
const sv=(id,k)=>Store.get(`sv.${id}.${k}`,'');
const svDone=()=>svIds().filter(id=>sv(id,'a')&&sv(id,'c'));
function svText(){const d=svDone();if(d.length<5)return'';const y=k=>d.filter(p=>sv(p,k)==='y').length;return `سألنا ${d.length} أشخاص من الفئة المستهدفة: ${y('a')} قالوا إن المشكلة بتزعجهم، و${y('c')} بهمّهم يكون في حل.`}
/* الملف */
const val=k=>k==='_survey'?svText():A(k);
const from=f=>f.pick?picked():f.from;
const derived=f=>from(f).map(val).filter(Boolean).join('\n');
const text=f=>Store.get('final.'+f.id,null)??derived(f);
const missing=f=>from(f).filter(k=>!val(k));
const hasImg=()=>!!(Store.get('img.b')&&Store.get('img.a'));
const done=f=>!!text(f).trim()&&!missing(f).length&&(!f.img||hasImg())&&(!f.pick||picked().length===4)&&(!f.max||words(text(f))<=f.max);
const fdone=()=>FIELDS.filter(done).length;
const daysLeft=()=>Math.ceil((new Date(2027,1,15,23,59)-Date.now())/864e5);

/* ---------- المحادثة ---------- */
const pk=(t,s)=>`~pass.${t.id}.${s.n}`;
function flow(t){const out=[];let stop=null;
 for(let i=0;i<t.steps.length;i++){const s=t.steps[i],id=t.id+i;
  if(s.ask){if(!live(s))continue;out.push(...askItems(s.ask,s.q,s.h,id));if(!A(s.ask)&&!Store.get('~skip.'+s.ask)){stop=s;break}}
  else if(s.n){if(Store.get(pk(t,s)))out.push({k:id,c:'m me',h:esc(s.n)});else{stop=s;break}}
  else if(s.end)stop={end:s.end};
  else if(s.g)out.push({k:id,c:'m gd',h:s.g});
  else if(s.ai)out.push({k:id,c:'m wide',h:'<h3>برومبتات جاهزة للنسخ</h3>'+s.ai.map(p=>`<div class="row"><span>${esc(p)}</span><button class="mini" data-copy="${esc(p)}">انسخ</button></div>`).join('')});
  else if(s.vid)out.push({k:id,c:'m wide',h:`<h3>${s.h}</h3>`+thumbs(s.vid)});
  else if(s.card){out.push({k:id,c:'m wide card-'+s.card,h:CARD[s.card](s)});if(s.card==='pick'&&picked().length<4){stop={wait:'اختاروا 4 أسئلة من البطاقة فوق عشان نكمّل'};break}}}
 return{out,stop}}
function askItems(k,q,h,id,m=''){const v=A(k),r=[{k:id,c:'m ask',h:esc(q)+(h?`<small>${esc(h)}</small>`:'')+m}];
 if(v)r.push({k:id+'a',c:'m me',h:esc(v)+`<span class="eds"><button data-edit="${k}">عدّل</button>${AI.on()?`<button data-rate="${k}">خلّي الـ AI يقيّمه</button>`:''}</span>`});
 else if(Store.get('~skip.'+k))r.push({k:id+'s',c:'skip',h:`تركناه لبعدين. <button data-unskip="${k}">جاوب هلأ</button>`});return r}
function blockItems(t){const r=[];for(const[id,b]of blocks(t)){const k='b'+id,m=`<button class="mo" data-bl="${t.id}.${id}" aria-label="عدّل الإضافة">${ico('dots')}</button>`;
  if(b.k==='ask')r.push(...askItems('q'+id,b.t,b.h,k,m));
  else if(b.k==='link')r.push({k,c:'m wide',h:m+thumbs([[b.t,b.u]])});
  else if(b.k==='img')r.push({k,c:'m wide pic',h:m+`<img src="${b.img}" alt="${esc(b.t)}">${b.t?`<p>${esc(b.t)}</p>`:''}`});
  else if(b.k==='glb')r.push({k,c:'m wide pic',h:m+`<div class="g3" data-glb="${b.g}"></div>${b.t?`<p>${esc(b.t)}</p>`:''}`});
  else if(b.k==='list')r.push({k,c:'m wide',h:m+`<h3>${esc(b.t)}</h3>`+b.i.map((x,i)=>ck(`${id}_${i}`,esc(x))).join('')});
  else r.push({k,c:'m note',h:m+esc(b.t)})}return r}
const ck=(k,x)=>`<label class="ck"><input type="checkbox" data-ck="${k}" ${Store.get('check.'+k)?'checked':''}><span>${x}</span></label>`;
function items(t){if(t.id==='room'){pend=null;return Room.items()}
 const{out,stop}=flow(t),b=blockItems(t);let p=stop;
 if(!p||p.end){const q=blocks(t).find(([id,b])=>b.k==='ask'&&!A('q'+id)&&!Store.get('~skip.q'+id));if(q)p={ask:'q'+q[0],q:q[1].t}}
 pend=p;if(t.own&&!b.length)out.push({k:'empty',c:'m gd',h:`<p>هاي محادثة من عندكم. من زر <b>+</b> ضيفوا رسالة، سؤال، رابط، صورة، أو قائمة.</p>`});
 return[...out,...b,...(extra[t.id]||[])]}
function draw(mode){const t=th(cur);if(!t){cur='start';return draw(mode)}
 const log=$('#log'),all=items(t),K=i=>cur+'|'+i.k,first=!all.some(i=>shown.has(K(i)));
 if(mode==='next'&&!calm()){const f=all.filter(i=>!shown.has(K(i))&&!/ me/.test(i.c));rv.push(...f.map(K))}
 const near=log.scrollHeight-log.scrollTop-log.clientHeight<120;
 all.forEach(i=>shown.add(K(i)));const hid=new Set(rv),vis=all.filter(i=>!hid.has(K(i)));
 if(hid.size)vis.push({k:'typing',c:'m typing',h:'<i></i><i></i><i></i>'});
 const nw=patch(log,vis);if(mode||first)nw.filter(e=>e.dataset.k!=='typing').slice(0,9).forEach((e,i)=>popIn(e,first?i:0));
 if(mode==='next'&&nw.some(e=>e.matches('.me')))Snd.pop();
 if(rv.length){clearTimeout(rvT);const n=all.find(i=>K(i)===rv[0]);rvT=setTimeout(()=>{rv.shift();draw('step')},n?clamp(180+n.h.replace(/<[^>]+>/g,'').length*3.2,260,680):0)}
 if(mode==='next'||mode==='step')follow();else if(mode==='end'||(mode==='keep'&&near))log.scrollTo({top:log.scrollHeight,behavior:calm()?'auto':'smooth'});
 // الترويسة
 const p=prog(t);$('#ttl').textContent=t.t;$('#sub').textContent=t.id==='room'?Room.label():t.s;$('#thm').hidden=!t.own;
 if(view==='chat'){Clay.to(t.sh,.9);const x=p.tot?p.n/p.tot:.35;Clay.state(1-x*.85,x>=1?1:x*.25)}
 // الأزرار والكتابة
 const s=pend;let c='';
 if(rv.length)c='';else if(t.id==='room')c=Room.chips();
 else if(editing)c='<button data-act="cancel">إلغاء التعديل</button>';
 else if(s?.n)c=`<button class="go" data-act="next">${esc(s.n)}</button>`;
 else if(s?.ask)c=asking?'<button data-act="noq">رجوع للسؤال</button>':'<button data-act="skip">نتركه لبعدين</button><button data-act="q">عندي سؤال</button>';
 else if(s?.end)c=`<button class="go" data-go="${s.end}">المحادثة الجاي: ${th(s.end).t}</button>`;
 if($('#chips')._h!==c){$('#chips').innerHTML=c;$('#chips')._h=c}
 $('#box').placeholder=t.id==='room'?(Room.on()?'اكتب للفريق':'اكتب رسالة، بتوصل لما تتصلوا'):editing?'عدّل الجواب':s?.ask&&!asking?'اكتب جوابكم هون':s?.wait||(AI.on()?'اسأل الـ AI عن المشروع أو البطولة':'اسأل عن أي إشي بالبطولة')}
function follow(){const log=$('#log'),m=$$('.me',log).pop(),end=log.scrollHeight-log.clientHeight;const top=m?Math.min(end,m.offsetTop-14):end;log.scrollTo({top,behavior:calm()?'auto':'smooth'})}
function flushRv(){if(!rv.length)return;rv=[];clearTimeout(rvT);draw('step')}
function list(){const box=$('#threads'),its=[];for(const t of thr()){const{n,tot}=prog(t),un=t.id==='room'?Room.unread():0,who=Room.at(t.id);
  if(t.id==='room')its.push({k:'sep1',tag:'li',c:'sep',h:'<span>الفريق</span>'});if(t.own&&!its.some(i=>i.k==='sep2'))its.push({k:'sep2',tag:'li',c:'sep',h:'<span>من عندكم</span>'});
  its.push({k:t.id,tag:'li',c:t.id===cur?'on':'',h:`<button data-go="${t.id}"${t.id===cur?' aria-current="true"':''}><span class="cir" style="--p:${tot?n/tot*100:0}%">${ico(t.ic)}</span><span class="tc"><b>${esc(t.t)}</b>${un?`<i class="un">${un}</i>`:who?`<i class="who">${who}</i>`:tot?`<i dir="ltr" class="${n===tot?'ok':''}" title="أسئلة مجاوبة">${n}/${tot}</i>`:'<span></span>'}<small>${esc(t.s)}</small></span></button>`})}
 its.push({k:'add',tag:'li',c:'addt',h:`<button data-act="thread"><span class="cir">${ico('plus')}</span><span>محادثة جديدة</span></button>`});
 patch(box,its)}
/* أسئلة حرة */
const norm=s=>s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ');
const toks=s=>norm(s).split(/\s+/).map(w=>w.replace(/^(وال|بال|لل|ال)/,'')).filter(w=>w.length>1);
const STOP=new Set('شو كيف وين مين ليش هل من على في عن هو هي لازم بدنا احنا نعمل اعمل ممكن هاي هاد ما كل'.split(' '));
function answer(q){const w=toks(q).filter(x=>!STOP.has(x));let best=null,bs=0;
 for(const e of KB){const ks=toks(e[0]);let s=0;for(const x of w)if(ks.some(k=>k===x))s+=2;else if(x.length>3&&ks.some(k=>k.length>3&&(k.startsWith(x)||x.startsWith(k))))s+=1;if(s>bs){bs=s;best=e}}return best}
function say(q,keep){if(AI.on())return AI.ask(q,keep);const e=answer(q),x=extra[cur]=extra[cur]||[],n=uid();x.push({k:'q'+n,c:'m me',h:esc(q)});
 let h=e?`<p>${e[1]}</p>${e[2]!==cur?`<p><button class="mini" data-go="${e[2]}">افتح محادثة «${th(e[2]).t}»</button></p>`:''}`:'<p>ما لقيت هالإشي بعرض البطولة. أنا بجاوب بس من العرض، والـ AI مش شغّال هلأ. جرّبوا كلمة زي «مواعيد» أو «استطلاع»، أو <button class="mini" data-act="ai">شغّلوا الـ AI</button></p>';
 if(keep)h+=keepBtn(q);x.push({k:'r'+n,c:'m gd',h});draw('next')}
const keepBtn=q=>`<p>إذا هاد كان جوابكم على السؤال: <button class="mini" data-keep="${esc(q)}">احفظه كجواب</button></p>`;
function keep(k,v,adv){const old=A(k);Store.set('a.'+k,v);Store.set('~skip.'+k,null);if(adv)extra[cur]=[];draw(adv?'next':'keep');
 const f=fieldOf(k),fr=$(`#log [data-edit="${k}"]`)?.closest('.m');if(f&&f.id&&Store.get('final.'+f.id,null)!==null)toast('انحفظ. نص الملف معدّل بإيدكم، فما تغيّر');
 const vis=$('.file').offsetWidth,to=vis?$(`#sheet [data-k="${f?f.id:'more'}"]`):$('.tofile').offsetWidth?$('.tofile'):null;
 if(vis&&to&&f){const p=$('.file');const y=to.offsetTop-30;if(y<p.scrollTop||y>p.scrollTop+p.clientHeight-160)p.scrollTo({top:y,behavior:calm()?'auto':'smooth'})}
 if(v!==old)fly(v,fr,to).then(()=>{to?.classList.add('ink');setTimeout(()=>to?.classList.remove('ink'),900);Clay.hop(1.6)})}
function send(){const b=$('#box'),v=b.value.trim();flushRv();if(!v)return;b.value='';grow(b);
 if(cur==='room')return Room.say(v);
 if(editing){const k=editing;editing=null;return keep(k,v)}
 if(pend?.ask&&!asking){if(/[؟?]\s*$/.test(v))return say(v,1);return keep(pend.ask,v,1)}
 asking=false;say(v)}

/* ---------- البطاقات ---------- */
const inp=(k,l,x='')=>`<label class="f">${l}<input data-in="${k}" value="${esc(Store.get(k,''))}" ${x}></label>`;
const people=(n,tot)=>`<span class="ppl" role="img" aria-label="${n} من ${tot}">${Array.from({length:tot},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<n?'y':''}" style="--i:${i}"><circle cx="12" cy="7" r="4"/><path d="M4 22c0-5 3.500-8 8-8s8 3 8 8z"/></svg>`).join('')}</span>`;
const mcard=(m,i,edit)=>{const x=Store.get('~priv.'+m.id)||{};return`<div class="mem"><div class="cls">${x.c?`<small>الصف</small>${esc(x.c)}`:`<b>${i+1}</b>`}</div><div class="bd"><div><strong>${esc(x.n||m.n)}</strong><span>عضو ${i+1}</span></div><p><b>الوظيفة:</b> ${esc(m.r)||'لسا ما كتبنا'}${x.p?`<br><b>التلفون:</b> <a dir="ltr" href="tel:${esc(String(x.p).replace(/[^+\d]/g,''))}">${esc(x.p)}</a>`:''}</p>${edit?`<input data-in="mem.${m.id}#j" value="${esc(m.j)}" placeholder="${esc(m.ph)}" aria-label="مهمة ${esc(m.n)}"><button class="mo" data-mem="${m.id}" aria-label="عدّل ${esc(m.n)}">${ico('dots')}</button>`:m.j?`<p>${esc(m.j)}</p>`:''}</div></div>`};
const CARD={
 dates:()=>{const d=new Date().toISOString().slice(0,10);return'<h3>المواعيد</h3><ol class="tl">'+DATES.map((x,i)=>`<li class="${x[0]<=d?'past':''}${x[0]>d&&(i===0||DATES[i-1][0]<=d)?' nxt':''}"><b>${x[1]}</b><span>${x[2]}</span></li>`).join('')+'</ol>'},
 list:s=>{const l=Store.ids(`l.${s.k}.`),m=me();return`<h3>${s.h}</h3>`+l.map(([id,x])=>{const n=Store.keys(`v.${s.k}.${id}.`).length,my=Store.get(`v.${s.k}.${id}.${m}`);return`<div class="row idea"><span>${esc(x.t)}</span><span class="rb"><button class="mini vote${my?' on':''}" data-star="${s.k}.${id}" aria-pressed="${!!my}" aria-label="صوّت لها">${ico('star')}${n||''}</button><button class="mini ic" data-del="${s.k}.${id}" aria-label="احذف">${ico('x')}</button></span></div>`}).join('')+`<div class="row"><input data-list="${s.k}" placeholder="${esc(s.ph)}" aria-label="${esc(s.h)}"><button class="mini" data-add="${s.k}">ضيف</button></div>`},
 check:s=>`<h3>${s.h}</h3>`+s.items.map((x,i)=>ck(`${s.k}_${i}`,x)).join(''),
 survey:()=>{const ids=svIds(),d=svDone(),y=d.filter(p=>sv(p,'a')==='y').length;const q=(id,k,t)=>`<div class="yn"><span>${t}</span>${[['y','آه'],['n','لا']].map(o=>`<button data-sv="${id}.${k}.${o[0]}" aria-pressed="${sv(id,k)===o[0]}">${o[1]}</button>`).join('')}</div>`;
  return`<h3>استطلاع الرأي: ${d.length} من ${ids.length}</h3>${d.length?`<div class="svr">${people(y,d.length)}<p>${y} من ${d.length} بتزعجهم المشكلة</p></div>`:''}`+ids.map((id,i)=>`<div class="per"><b>شخص ${i+1}</b>${q(id,'a','بتزعجك المشكلة؟')}<input data-in="sv.${id}.b" value="${esc(sv(id,'b'))}" placeholder="شو بتعمل هلأ عشان تتعامل معها؟" aria-label="شو بعمل شخص ${i+1} هلأ">${q(id,'c','بهمّك يكون في حل؟')}</div>`).join('')+`<div class="acts"><button class="mini" data-act="person">ضيف شخص</button><button class="mini" data-copy="1. هل بتزعجك هاي المشكلة؟&#10;2. شو بتعمل اليوم عشان تتعامل معها؟&#10;3. بهمّك يكون في حل؟ إذا آه، ليش؟">انسخ الأسئلة لواتساب</button></div>`},
 pick:()=>{const p=picked();return`<h3>اخترتوا ${p.length} من 4</h3>`+AIQ.map(q=>`<label class="ck"><input type="checkbox" data-pick="${q[0]}" ${p.includes(q[0])?'checked':''} ${p.length>=4&&!p.includes(q[0])?'disabled':''}><span>${q[1]}</span></label>`).join('')},
 merge:()=>{const b=Store.get('img.b'),a=Store.get('img.a');return'<h3>صورة قبل وبعد</h3>'+(b&&a?ba(b,a):'')+`<div class="imgs${b&&a?' sm':''}">${[['b','قبل',b],['a','بعد',a]].map(x=>`<label class="drop">${x[2]?`<img src="${x[2]}" alt="صورة ${x[1]}">`:`<span>${ico('img')}اختاروا صورة «${x[1]}»</span>`}<input type="file" accept="image/*" data-img="${x[0]}" aria-label="صورة ${x[1]}"></label>`).join('')}</div>`+(b&&a?`<div class="acts"><button class="mini" data-act="merged">نزّل الصورة المدموجة</button><button class="mini" data-act="noimg">احذف الصورتين</button></div>`:'<p class="hintp">لما تختاروا الصورتين بندمجهم بصورة وحدة للاستمارة.</p>')},
 details:()=>`<h3>تفاصيل المبادرة</h3><div class="two">${inp('~d.lead','رئيس الفريق')}${inp('~d.leadp','تلفونه','inputmode="tel" dir="ltr"')}</div>${inp('~d.leadm','إيميله','type="email" dir="ltr"')}${inp('~d.members','أسماء أعضاء الفريق (2 لـ 7)','placeholder="الأسماء الكاملة، وبينهم فاصلة"')}<div class="two">${inp('~d.tea','المعلم المرافق')}${inp('~d.teap','تلفونه','inputmode="tel" dir="ltr"')}</div>${inp('~d.team','إيميله','type="email" dir="ltr"')}<p class="hintp">هاي التفاصيل بتضل على جهازك. ما بتنبعت بغرفة الفريق وما بتنشاف بالموقع، بس بتكون بالنسخة الاحتياطية اللي بتنزّلها.</p>`,
 auto:()=>{const d=k=>Store.get('~d.'+k,'').trim(),n=d('members').split(/[,،\n]/).filter(x=>x.trim()).length,w=id=>words(text(FIELDS.find(f=>f.id===id)));
  const L=[[Store.get('name','').trim(),'اسم المشروع مكتوب'],[done(FIELDS[0]),'وصف المشكلة كامل'],[done(FIELDS[1]),'الجمهور المستهدف كامل'],[svDone().length>=5,`استطلاع 5 أشخاص (عندكم ${svDone().length})`],[done(FIELDS[2]),`وصف الحل كامل ولحد 200 كلمة (عندكم ${w('solution')})`],[hasImg(),'صورة قبل وبعد مدموجة'],[A('ba_prompt')&&A('ba_explain'),'البرومبت والشرح موجودين'],[done(FIELDS[4]),`4 أسئلة كفاءة AI ولحد 200 كلمة (عندكم ${w('skill')})`],[n>=2&&n<=7,`2 لـ 7 أعضاء (كتبتوا ${n})`],[['lead','leadp','leadm','tea','teap','team'].every(d),'تفاصيل رئيس الفريق والمعلم كاملة']];
  return`<h3>جاهزين للتسليم؟ ${L.filter(x=>x[0]).length} من ${L.length}</h3><ul class="auto">`+L.map(x=>`<li class="${x[0]?'y':''}"><span>${x[1]}${x[0]?'':' <em>(ناقص)</em>'}</span></li>`).join('')+'</ul>'},
 team:()=>{const m=members();return'<h3>قائمة أعضاء الفريق</h3>'+m.map((x,i)=>mcard(x,i,1)).join('')+`<div class="acts">${m.length<7?`<button class="mini" data-act="member">ضيف عضو</button>`:''}${Store.keys('~priv.').length?'':'<button class="mini" data-act="open">افتح ملف الأعضاء</button>'}</div>`},
 show:()=>{const n=Show.count();return`<h3>العرض قدّام اللجنة</h3><p>أجوبتكم بتصير شرايح لحالها، مع مؤقّت 3 دقايق. ${n>2?`عندكم ${n} شرايح جاهزة.`:'كل ما تجاوبوا أكثر، بتزيد الشرايح.'}</p><div class="acts"><button class="btn" data-go="show">${ico('play')}شغّل العرض</button></div>`},
 model:()=>`<h3>للمصممين</h3><p>عندكم مجسم 3D للمشروع؟ ارفعوه هون، وبصير يلف بالمحادثة وبالعرض. وعلى التلفون بتقدروا تشوفوه بالغرفة قدّامكم.</p><div class="acts"><button class="mini" data-bk="glb">ضيف مجسم GLB</button></div>`,
 judge:()=>`<h3>لجنة التحكيم بتسأل</h3><p class="jq">${esc(JUDGE[judgeI%JUDGE.length])}</p><div class="acts"><button class="mini" data-act="judge">سؤال ثاني</button></div><p class="hintp">واحد بسأل وواحد بجاوب بصوت عالي، بدون ما يقرأ.</p>`,
 roomcta:()=>`<h3>غرفة الفريق</h3><p>${Room.on()?'الغرفة شغّالة. '+Room.label():'رابط واحد بتبعته للفريق، وبتصيروا كلكم على نفس الملف.'}</p><div class="acts"><button class="btn" data-go="room">${ico('talk')}افتح الغرفة</button></div>`
};

/* ---------- الملف ---------- */
const cnt=f=>{const w=words(text(f));return f.max?`<span class="${w>f.max?'over':''}">${w} من ${f.max} كلمة</span>`:`<span>${w} كلمة</span>`};
function sheet(){const el=$('#sheet');if(!el.offsetParent)return;const D=[['lead','رئيس الفريق'],['leadm','الإيميل'],['leadp','التلفون'],['members','الأعضاء'],['tea','المعلم المرافق'],['team','الإيميل'],['teap','التلفون']],g=k=>Store.get('~d.'+k,'');
 const its=[{k:'name',c:'nm',h:`<input data-in="name" value="${esc(Store.get('name',''))}" placeholder="اسم المشروع" aria-label="اسم المشروع"><p class="lead">بتعبّى من أجوبتكم بالمحادثات، وفيكم تعدّلوا هون مباشرة.</p>`}];
 for(const f of FIELDS){const m=missing(f),v=text(f),fin=Store.get('final.'+f.id,null)!==null,ok=done(f),np=f.pick&&picked().length<4;
  its.push({k:f.id,tag:'section',c:'fld'+(ok?' dn':''),h:`<h3><em>${f.t}</em>${cnt(f)}</h3><p class="he" lang="he">${f.he}</p>${ok?'<span class="seal">تمام</span>':''}${f.img&&hasImg()?ba(Store.get('img.b'),Store.get('img.a')):''}${v||fin?`<textarea data-final="${f.id}" rows="1" aria-label="${f.t}">${esc(v)}</textarea><div class="pv">${esc(v)}</div>`:''}${m.length||np||(f.img&&!hasImg())?`<p class="miss">ناقص: <button data-go="${f.th}">${np?'اختيار 4 أسئلة':f.pick?'أجوبة '+m.length+' من الأسئلة':[...(f.img&&!hasImg()?['الصورة']:[]),...m.map(k=>LABEL[k])].join('، ')}</button></p>`:''}${v||fin?`<div class="acts"><button class="mini" data-copyf="${f.id}">انسخ</button>${fin?`<button class="mini" data-reset="${f.id}">ارجع لأجوبة المحادثة</button>`:''}</div>`:''}`})}
 its.push({k:'det',tag:'section',c:'fld',h:`<h3><em>تفاصيل المبادرة</em></h3><p class="he" lang="he">פרטי היוזמה</p>${D.some(d=>g(d[0]))?`<dl>${D.filter(d=>g(d[0])).map(d=>`<dt>${d[1]}</dt><dd>${esc(g(d[0]))}</dd>`).join('')}</dl>`:'<p class="miss">ناقص: <button data-go="submit">تفاصيل الفريق والمعلم</button></p>'}`});
 const ex=[...['goal','future','pitch'].filter(A).map(k=>[{goal:'صيغة النجاح',future:'المستقبل',pitch:'خطاب المصعد'}[k],A(k)]),...thr().flatMap(t=>blocks(t).filter(([id,b])=>b.k==='ask'&&A('q'+id)).map(([id,b])=>[b.t,A('q'+id)]))];
 if(ex.length)its.push({k:'more',tag:'section',c:'fld',h:`<h3><em>للعرض، وإضافاتكم</em></h3><dl class="bl">${ex.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>`});
 its.push({k:'end',c:'sacts',h:`<button class="btn" data-go="show">${ico('play')}شغّل العرض</button><button class="mini" data-act="print">اطبع أو PDF</button><button class="mini" data-act="backup">نسخة احتياطية</button>`});
 patch(el,its);$$('textarea',el).forEach(grow);
 const now=new Set(FIELDS.filter(done).map(f=>f.id));if(stamped)for(const id of now)if(!stamped.has(id)){const s=$(`[data-k="${id}"] .seal`,el);if(s){s.scrollIntoView({block:'center',behavior:'auto'});slam(s,el)}if(now.size===5)setTimeout(party,700)}stamped=now}
function party(){Snd.win();toast('الملف كامل! خمس بنود من خمسة');if(calm())return;for(let i=0;i<7;i++)setTimeout(()=>crumbs(innerWidth*(.15+Math.random()*.7),innerHeight*(.2+Math.random()*.4),18),i*130);Clay.to('cup',1);Clay.spin(.5)}
async function merged(){const H=720,W=720,g=8,c=document.createElement('canvas');c.width=W*2+g;c.height=H+76;const x=c.getContext('2d');x.fillStyle='#4a2314';x.fillRect(0,0,c.width,c.height);
 for(const[k,ox,l,col]of[['b',W+g,'قبل','#ecd5c6'],['a',0,'بعد','#ffffff']]){const im=await loadImg(Store.get('img.'+k)),s=Math.max(W/im.width,H/im.height),w=W/s,h=H/s;x.fillStyle='#fff';x.fillRect(ox,76,W,H);x.drawImage(im,(im.width-w)/2,(im.height-h)/2,w,h,ox,76,W,H);x.fillStyle=col;x.font='700 38px Marhey,Alexandria,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(l,ox+W/2,40)}
 return c.toDataURL('image/jpeg',.88)}
function save(name,href){const a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove()}
function saveJson(name,o){const u=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));save(name,u);setTimeout(()=>URL.revokeObjectURL(u),3000)}

/* ---------- الإضافات ---------- */
const BK={msg:['رسالة',[{k:'t',l:'الرسالة',type:'area',ph:'ملاحظة، تذكير، أو فكرة'}]],ask:['سؤال للفريق',[{k:'t',l:'السؤال',ph:'شو بدكم تعرفوا؟'},{k:'h',l:'تلميح (اختياري)',opt:1}]],link:['رابط أو فيديو',[{k:'t',l:'العنوان'},{k:'u',l:'الرابط',type:'url',dir:'ltr',ph:'https://',max:600}]],img:['صورة',[{k:'img',l:'اختاروا صورة',type:'img'},{k:'t',l:'شرح (اختياري)',opt:1}]],glb:['مجسم 3D',[{k:'g',l:'اختاروا المجسم',type:'glb'},{k:'t',l:'اسم المجسم (اختياري)',opt:1}]],list:['قائمة',[{k:'t',l:'عنوان القائمة'},{k:'i',l:'كل سطر بصير خانة',type:'area',rows:4}]]};
async function block(tid,k,id){const key=`bl.${tid}.${id||uid()}`,b=id&&Store.get(key);k=b?b.k:k;const r=await form({t:(id?'عدّل ':'ضيف ')+BK[k][0],f:BK[k][1],v:b?{...b,i:(b.i||[]).join('\n')}:{},ok:id?'احفظ':'ضيف',del:id?'احذف':''});if(!r)return;
 if(r==='del'){if(b.g)Store.set('glb.'+b.g,null);return Store.set(key,null)}const o={k,o:b?b.o:Date.now(),...r};if(k==='glb'){if(r.nw){const g=uid();Store.set('glb.'+g,r.g);if(b?.g)Store.set('glb.'+b.g,null);o.g=g}delete o.nw}if(k==='list')o.i=r.i.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,20);
 Store.set(key,o);if(!id){draw('end');Snd.pop();Clay.hop()}}
async function thread(id){const v=id&&Store.get('th.'+id);const r=await form({t:id?'عدّل المحادثة':'محادثة جديدة',f:[{k:'t',l:'الاسم',max:40,ph:'مثلًا: اللوغو'},{k:'s',l:'وصف قصير',max:80,opt:1,ph:'عن شو بنحكي هون؟'},{k:'sh',l:'شكل الطينة',type:'pick',o:Object.keys(SHN).map(s=>[s,ico(SHIC[s])+SHN[s]])}],v:v||{},ok:id?'احفظ':'اعمل المحادثة',del:id?'احذف المحادثة':''});if(!r)return;
 if(r==='del'){if(!await sure('نحذف المحادثة وكل اللي فيها؟','احذف'))return;Store.keys(`bl.x-${id}.`).forEach(k=>Store.set(k,null));Store.set('th.'+id,null);return go('start')}
 const n=id||uid();Store.set('th.'+n,{o:v?v.o:Date.now(),...r});if(!id)go('x-'+n)}
async function member(id){const m=id&&members().find(x=>x.id===id);const r=await form({t:id?'عدّل العضو':'عضو جديد',p:'الاسم الأول بكفّي، لأنه الموقع مفتوح للكل.',f:[{k:'n',l:'الاسم',max:40},{k:'r',l:'الوظيفة',max:80,opt:1,ph:'مثلًا: مصمم'}],v:m||{},ok:id?'احفظ':'ضيف',del:id?'احذف من الفريق':''});if(!r)return;
 if(r==='del')return Store.set('mem.'+id,{x:1});Store.mix('mem.'+(id||uid()),{j:m?.j||'',...r,x:undefined});if(!id)Snd.pop()}

/* ---------- الإعدادات والنسخ ---------- */
const tog=(k,l,s,on)=>`<label class="tg"><span><b>${l}</b><small>${s}</small></span><input type="checkbox" role="switch" data-tog="${k}" ${on?'checked':''}></label>`;
function settings(){dialog(`<div class="df"><h2>الإعدادات</h2>${tog('night','وضع الليل','ألوان غامقة للعين',Store.get('~night'))}${tog('snd','الأصوات','صوت الختم والرسائل',Store.get('~snd'))}${tog('still','بدون حركة','بوقّف الأنيميشن والدوران',Store.get('~still'))}
 <h3>الـ AI</h3><p>${AI.label()}</p><div class="acts"><button class="mini" data-act="ai">إعدادات الـ AI</button></div>
 <h3>شغلكم</h3><div class="acts"><button class="mini" data-act="backup">نزّل نسخة احتياطية</button><button class="mini" data-act="open">افتح نسخة</button><button class="mini" data-act="publish">انشر على الموقع</button>${window._pwa?'<button class="mini" data-act="install">نزّله كتطبيق</button>':''}</div>
 <p class="hintp">النسخة بتندمج مع اللي عندك: الجواب الأحدث هو اللي بضل.</p>
 <div class="acts"><button class="ghost del" data-act="wipe">امسح كل إشي عن هالجهاز</button></div></div>`)}
async function publish(){const r=await form({t:'انشر على الموقع',p:'بينزل ملف اسمه <b dir="ltr">project.json</b> فيه الأجوبة، الصور، إضافاتكم، وأسماء الأعضاء. لما ترفعه على جيت هاب بصير يشوفه كل حدا بفتح الموقع. ما فيه تلفونات، إيميلات، مهمات، ولا محادثة الغرفة.',f:[],ok:'نزّل الملف وافتح جيت هاب',no:'مش هلأ'});if(!r)return;saveJson('project.json',Store.dump('public'));open('https://github.com/7osni-dev/startcup/upload/main','_blank','noopener')}
async function openFile(file){let o;try{o=JSON.parse(await file.text())}catch(e){}
 if(o&&o.kind==='startcup-members'&&Array.isArray(o.mem)){o.mem.slice(0,7).forEach((m,i)=>Store.set('~priv.m'+(i+1),{n:String(m.n||'').slice(0,60),c:String(m.c||'').slice(0,20),p:String(m.p||'').slice(0,24)}));if(!Store.get('~d.members'))Store.set('~d.members',o.mem.map(m=>m.n).join('، '));shut();go('team');return toast('انفتح ملف الأعضاء')}
 if(o&&/^startcup-(backup|public)$/.test(o.kind)){const n=Store.merge(o.data,'file').length;shut();return toast(n?`اندمجت النسخة: ${n} تعديل جديد`:'كل اللي بالنسخة موجود عندك')}
 if(o&&o.a&&typeof o.a==='object'){const n=Store.old(o).length;shut();return toast(n?'اندمجت النسخة القديمة':'كل اللي بالنسخة موجود عندك')}
 toast('هاد مش ملف نسخة من الموقع')}

/* ---------- قراءة بصوت وكتابة بصوت ---------- */
let voice=null,reading=false;
function findVoice(){try{const v=speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang));voice=v.find(x=>/natural|online|google/i.test(x.name))||v[0]||null}catch(e){}$('#read').hidden=!voice}
function stopRead(){reading=false;try{speechSynthesis.cancel()}catch(e){}$('#read').classList.remove('on');$$('.m.rd').forEach(e=>e.classList.remove('rd'))}
function readAloud(){if(reading)return stopRead();flushRv();const q=$$('#log .m').filter(e=>e.matches('.gd,.ask,.note,.oth,.bot'));if(!q.length)return;reading=true;$('#read').classList.add('on');
 const nx=()=>{const e=q.shift();$$('.m.rd').forEach(x=>x.classList.remove('rd'));if(!e||!reading)return stopRead();e.classList.add('rd');e.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});const u=new SpeechSynthesisUtterance(e.innerText);u.voice=voice;u.lang=voice.lang;u.rate=.98;u.onend=nx;u.onerror=()=>stopRead();speechSynthesis.speak(u)};nx()}
let rec=null;function dictate(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return;if(rec){rec.stop();return}const b=$('#box'),base=b.value?b.value.trim()+' ':'';rec=new R();rec.lang='ar-IL';rec.interimResults=true;rec.continuous=true;$('#mic').classList.add('on');
 rec.onresult=e=>{b.value=base+[...e.results].map(r=>r[0].transcript).join(' ');grow(b)};
 rec.onerror=e=>toast(e.error==='not-allowed'||e.error==='service-not-allowed'?'المتصفح مش سامح بالميكروفون. اسمحوا إله من القفل جنب الرابط':e.error==='no-speech'?'ما سمعت إشي. جرّبوا مرة ثانية':'الكتابة بالصوت ما اشتغلت هون');
 rec.onend=()=>{rec=null;$('#mic').classList.remove('on');b.focus()};try{rec.start()}catch(e){rec=null;$('#mic').classList.remove('on')}}

/* ---------- الرسم والتنقّل ---------- */
function mast(){const d=daysLeft();$('#count').innerHTML=d>1?`باقي <b>${days(d)}</b> للتسليم`:d===1?'<b>اليوم</b> آخر يوم للتسليم':'موعد التسليم خلص';
 $$('.tabs a').forEach(a=>{const h=a.hash.slice(1),on=h==='chats'?/chat|list/.test(view):h===view;a.toggleAttribute('data-on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const n=fdone();$$('.fn').forEach(e=>e.textContent=n+'/5');Room.paint()}
function paint(){rafP=0;mast();if(/chat|list|file/.test(view)){list();draw('keep');sheet()}if(view==='home')Home.paint();if(view==='board')Board.paint();if(view==='show')Show.paint()}
const refresh=()=>{if(!rafP)rafP=requestAnimationFrame(paint)};
function mode(){const h=document.documentElement.classList;h.toggle('night',!!Store.get('~night'));h.toggle('still',!!Store.get('~still'));Clay.night(Store.get('~night'));try{localStorage.setItem('night',Store.get('~night')?'1':'0')}catch(e){}$('meta[name=theme-color]').content=Store.get('~night')?'#1d0f09':'#fdfaf7'}
const VIEWS={home:'home',chats:'list',file:'file',board:'board',show:'show'};
function route(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
 if(h.startsWith('room=')){history.replaceState(null,'','#room');Room.invite(h.slice(5));h='room'}
 const v=VIEWS[h]||(th(h)?'chat':'home'),was=view;
 if(v==='chat'&&h!==cur){stopRead();cur=h;editing=null;asking=false;rv=[];clearTimeout(rvT);$('#box').value='';grow($('#box'));$('#log').replaceChildren();$('#chips')._h=null;for(const k of[...shown])if(k.startsWith(h+'|'))shown.delete(k)}
 const apply=()=>{view=v;document.body.dataset.view=v;if(was==='show'&&v!=='show')Show.close();
  if(v==='home')Home.mount();else if(v==='chat'||(v==='list'&&wide('(min-width:901px)'))){view=v==='list'?'chat':v;document.body.dataset.view=view;Clay.mount($('#pot'),{zoom:1.34})}
  else if(v==='board')Clay.mount($('#bpot'),{zoom:1.34}),Clay.to('bars',.9),Clay.state(.4,.2);else if(v==='show')Show.open();else Clay.off();
  paint();const t=v==='chat'?th(cur).t:{home:'',list:'المحادثات',file:'ملف التسليم',board:'لوح الشغل',show:'العرض'}[v];document.title=(t?t+' | ':'')+'فريق ستارت كاب';
  grow($('#box'));$('#threads .on')?.scrollIntoView({block:'nearest'});
  if(v==='chat'){const l=$('#log');l.scrollTop=pend&&(pend.ask||pend.n)&&was!=='chat'||cur==='room'?l.scrollHeight:pend&&pend.ask?l.scrollHeight:0}
  if(cur==='room'&&v==='chat')Room.seen();Room.ping()};
 if(document.startViewTransition&&!calm()&&was&&was!==v&&!document.hidden)document.startViewTransition(apply);else apply()}
const go=h=>{shut();if(decodeURIComponent(location.hash.slice(1))===h)route();else location.hash=h};
const menu=(on)=>{const m=$('#plus');m.hidden=!on;$('#addb').setAttribute('aria-expanded',!!on);if(on)$$('button',m).forEach((b,i)=>popIn(b,i*.6))};
const ACT={
 next(){const t=th(cur),s=pend;if(!s?.n)return;Store.set(pk(t,s),1);extra[cur]=[];draw('next')},
 skip(){const k=pend.ask;Store.set('~skip.'+k,1);extra[cur]=[];draw('next')},
 cancel(){editing=null;$('#box').value='';grow($('#box'));draw('keep')},q(){asking=true;draw('keep');$('#box').focus()},noq(){asking=false;draw('keep')},
 person(){Store.set(`sv.${uid()}.on`,'1')},async noimg(){if(await sure('نحذف الصورتين؟','احذف')){Store.set('img.b',null);Store.set('img.a',null)}},
 async merged(){save('before-after.jpg',await merged())},print(){shut();if(view!=='file'&&!$('.file').offsetWidth)go('file');setTimeout(()=>print(),350)},
 open(){$('#openfile').click()},async backup(){const r=await form({t:'نسخة احتياطية',p:'فيها كل إشي على هالجهاز، ومعها تفاصيل رئيس الفريق والمعلم والتلفونات. ما ترفعوها على الإنترنت.',f:[],ok:'نزّل النسخة',no:'مش هلأ'});if(r){saveJson('startcup-backup.json',Store.dump());toast('نزلت النسخة')}},
 publish,async wipe(){if(await sure('نمسح كل الأجوبة والصور عن هالجهاز؟','امسح','ما بترجع إلا إذا معك نسخة احتياطية.')){Room.leave();await Store.wipe();extra={};shown.clear();stamped=null;mode();go('home')}},
 thread(){thread()},member(){member()},judge(){judgeI++;refresh();Snd.tick()},ai(){AI.panel()},settings,install(){window._pwa?.prompt();window._pwa=null;shut()},
 read:readAloud,mic:dictate,plus(){menu($('#plus').hidden)},edth(){thread(th(cur).own)}};
document.addEventListener('click',e=>{const b=e.target.closest('button,a[data-go]');if(!e.target.closest('#plus,#addb'))menu(0);if(e.target===$('#dlg'))return shut();if(e.target.closest('#log')&&rv.length&&!b)return flushRv();if(!b)return;const d=b.dataset;
 if('shut'in d)return shut();if(d.go){e.preventDefault();return go(d.go)}if(d.yt)return cinema(d.yt,d.t);if(d.copy)return copy(d.copy);if(d.copyf)return copy(text(FIELDS.find(f=>f.id===d.copyf)));
 if(d.reset)return sure('نرجّع النص من أجوبة المحادثة؟','رجّعه','التعديل اللي عملتوه هون بنمحي.').then(r=>{if(r)Store.set('final.'+d.reset,null)});
 if(d.edit){editing=d.edit;const x=$('#box');x.value=A(d.edit);draw('keep');grow(x);return x.focus()}
 if(d.unskip){Store.set('~skip.'+d.unskip,null);draw('end');return $('#box').focus()}
 if(d.rate){const s=th(cur).steps.find(s=>s.ask===d.rate),q=s?s.q:Store.get(`bl.${cur}.${d.rate.slice(1)}`)?.t;return AI.ask(`قيّم جوابنا على سؤال: ${q}\nجوابنا: ${A(d.rate)}\nاحكيلنا شو قوي وشو نحسّن، بدون ما تكتبه بدالنا.`,0,'قيّم جوابنا: '+(LABEL[d.rate]||q))}
 if(d.keep){if(pend?.ask)keep(pend.ask,d.keep,1);return}
 if(d.add)return addItem(d.add);if(d.del){const[k,i]=d.del.split('.');return Store.set(`l.${k}.${i}`,null)}
 if(d.star){const k=`v.${d.star}.${me()}`;Store.set(k,Store.get(k)?null:1);return Snd.tick()}
 if(d.sv){const[i,k,v]=d.sv.split('.');Store.set(`sv.${i}.${k}`,sv(i,k)===v?null:v);return Snd.tick()}
 if(d.bk){menu(0);return d.bk==='thread'?thread():block(cur,d.bk)}if(d.bl){const i=d.bl.indexOf('.');return block(d.bl.slice(0,i),'',d.bl.slice(i+1))}if(d.mem)return member(d.mem);
 if(d.act&&ACT[d.act])ACT[d.act](b)});
function addItem(k){const i=$(`[data-list="${k}"]`),v=i.value.trim();if(!v)return i.focus();i.value='';Store.set(`l.${k}.${uid()}`,{t:v,by:me()});i.blur();draw('keep');Snd.pop();$(`[data-list="${k}"]`)?.focus()}
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if(t.id==='box'){grow(t);return Room.typing()}
 if(d.in){const[k,f]=d.in.split('#');if(f){const m=/^mem\.(.+)/.exec(k),b=m&&members().find(x=>x.id===m[1]);Store.set(k,{...(b?{n:b.n,r:b.r,j:b.j}:Store.get(k)||{}),[f]:t.value})}else Store.set(k,t.value||null)}
 if(d.final){const f=FIELDS.find(f=>f.id===d.final);Store.set('final.'+f.id,t.value);grow(t);const s=t.closest('.fld');t.nextElementSibling.textContent=t.value;$('h3',s).innerHTML=`<em>${f.t}</em>`+cnt(f)}});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
 if(d.ck){Store.set('check.'+d.ck,t.checked?1:null);if(t.checked)Snd.tick()}if(d.pick){Store.set('pick.'+d.pick,t.checked?1:null);draw(picked().length===4?'next':'keep')}
 if(d.tog){Store.set('~'+d.tog,t.checked?1:null);mode();if(d.tog==='snd')Snd.thud();Clay.wake()}
 if(d.img&&t.files[0]){try{Store.set('img.'+d.img,await readImg(t.files[0],1000));if(hasImg()){toast('الصورتين اندمجوا');setTimeout(()=>sweep($('#log .ba')),500)}}catch(x){toast('الملف مش صورة بنقدر نفتحها. جرّبوا JPG أو PNG')}}
 if(t.id==='openfile'&&t.files[0]){await openFile(t.files[0]);t.value=''}});
document.addEventListener('focusout',e=>{if(typing(e.target))setTimeout(refresh,0)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(0);if(e.key!=='Enter'||e.isComposing)return;const d=e.target.dataset;if(d?.list){e.preventDefault();addItem(d.list)}
 if(e.target.id==='box'&&!e.shiftKey&&wide('(hover:hover)')){e.preventDefault();send()}});

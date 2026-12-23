/* الصفحة الرئيسية: الطينة بتغيّر شكلها مع التمرير، وكل محطة بتفرجي وين وصلنا */
const Home=(()=>{
let built=false,secs=[],lay=[],tot=0;const H=()=>$('#home');
const next=()=>{const t=T.find(t=>{const p=prog(t);return p.tot&&p.n<p.tot});const st=FIELDS.some(f=>derived(f));return st&&t?{h:t.id,l:'كمّل: '+t.t}:{h:'start',l:'ابدأ أول محادثة'}};
const total=()=>{const k=FIELDS.flatMap(f=>f.pick?['ai1','ai2','ai3','ai4']:f.from);const n=FIELDS.reduce((s,f)=>s+from(f).filter(val).length,0);return n/k.length};
const cd=()=>{const ms=new Date(2027,1,15,23,59)-Date.now();if(ms<0)return null;const m=Math.floor(ms/6e4);return[Math.floor(m/1440),Math.floor(m/60)%24,m%60]};
function build(){built=true;const box=$('#steps');box.innerHTML=`<section class="st hero" data-sh="lump"><div id="hero"></div></section>`+HOME.map(s=>{const t=T.find(t=>t.id===s.th);return`<section class="st" data-sh="${t.sh}" data-th="${s.th}"><div class="pc"><span class="cir big">${ico(t.ic)}</span><div class="cd"></div></div></section>`}).join('')+`<section class="st" data-sh="team"><div id="crew"></div></section><section class="st" data-sh="cup"><div class="pc"><span class="cir big">${ico(SHIC.cup)}</span><div class="cd" id="tl"></div></div><footer class="ft"><p>موقع فريق طلاب، مش الموقع الرسمي للبطولة.</p><a href="https://github.com/7osni-dev/startcup" target="_blank" rel="noopener">الكود على جيت هاب</a></footer></section>`;
 secs=$$('.st',box);H().addEventListener('scroll',()=>{Clay.wake();fade()},{passive:true});new ResizeObserver(()=>{measure();Clay.wake()}).observe(box);
 H().addEventListener('squish',()=>{Snd.squish();$('#hint').classList.add('gone')});setInterval(()=>{if(view==='home'&&!document.hidden)paint()},20000)}
function measure(){lay=secs.map(s=>s.offsetTop)}
function where(){const h=H(),m=h.scrollTop+h.clientHeight*.5,z=h.clientHeight*.30;let i=0;while(i<lay.length-1&&m>lay[i+1]-z)i++;
 if(i===0)return[0,0,0];const p=clamp((m-(lay[i]-z))/(2*z),0,1);return[i-1,i,p]}
const sm=t=>t*t*(3-2*t);let lp=-1;
function drive(){const[a,b,p]=where();const k=p<.5?a:b;if(k!==lp){lp=k;const s=secs[k];const t=s?.dataset.th&&prog(th(s.dataset.th)),x=t&&t.tot?t.n/t.tot:k===0?tot:.4;Clay.state(1-x*.85,x>=1||k>=8?1:x*.25);$('#hint').style.opacity=k?0:''}
 if(a===0)return['lump','rocket',tot,secs[b].dataset.sh,b?sm(p):0];
 return a===b?[secs[a].dataset.sh,secs[a].dataset.sh,0]:[secs[a].dataset.sh,secs[b].dataset.sh,sm(p)]}
function fade(){if(wide('(min-width:901px)')){secs.forEach(s=>s.style.removeProperty('--o'));return}const h=H(),t=h.scrollTop,vh=h.clientHeight;secs.forEach(s=>{const c=s.firstElementChild,y=s.offsetTop+c.offsetTop-t;s.style.setProperty('--o',clamp((y-vh*.10)/(vh*.22),0,1))})}
function paint(){if(!built)return;tot=Math.pow(total(),.75);const nm=Store.get('name',''),lead=A('so_what')||A('pr_what'),n=next();
 patch($('#hero'),[{k:'h',tag:'h2',c:'h1'+(nm?' nm':''),h:nm?esc(nm):'فكرتنا لسا طينة، تعالوا نشكّلها'},{k:'p',tag:'p',c:'lp',h:nm&&lead?esc(lead.length>220?lead.slice(0,218)+'…':lead):'إحنا فريق ستارت كاب ببطولة StartCup للشبيبة. كل جواب بنكتبه هون بشكّل المشروع شوي، لحد ما يوصل جاهز للجنة التحكيم.'},{k:'b',c:'acts',h:`<a class="btn lg" href="#${n.h}">${n.l}</a><a class="ghost" href="#show">${ico('play')}شغّل العرض</a>`}]);
 HOME.forEach((s,i)=>{const e=$(`.st[data-th="${s.th}"]`),f=FIELDS.find(f=>f.id===s.th),t=th(s.th),p=prog(t),a=s.a&&A(s.a),ok=f&&done(f);let x='';
  if(s.th==='submit'){const c=cd(),n=fdone();x=c?`<div class="cdn">${[['يوم',c[0]],['ساعة',c[1]],['دقيقة',c[2]]].map(y=>`<span><b>${y[1]}</b>${y[0]}</span>`).join('')}</div>`:'';x+=`<footer><span>${n} من 5 بنود مختومة</span><a class="btn" href="#submit">شو ناقص؟</a></footer>`}
  else{if(s.th==='visual'&&hasImg())x+=ba(Store.get('img.b'),Store.get('img.a'));else if(a)x+=`<blockquote>${esc(a.length>180?a.slice(0,178)+'…':a)}</blockquote>`;if(s.th==='audience'&&svDone().length){const d=svDone(),y=d.filter(q=>sv(q,'a')==='y').length;x+=`<div class="svr">${people(y,d.length)}<p>${y} من ${d.length} بتزعجهم المشكلة</p></div>`}x+=`<footer><span>${ok?'مختومة':`جاوبنا ${p.n} من ${p.tot}`}</span><a class="btn" href="#${s.th}">${ok?'راجع المحادثة':p.n?'كمّل المحادثة':'افتح المحادثة'}</a></footer>`}
  $('.cir',e).style.setProperty('--p',(s.th==='submit'?fdone()*20:p.tot?p.n/p.tot*100:0)+'%');patch($('.cd',e),[{k:'x',c:'cdi',h:`<h2>${s.t}</h2><p>${s.x}</p>${x}`},...(ok?[{k:'sl',tag:'span',c:'seal',h:'تمام'}]:[])])});
 const m=members();patch($('#crew'),[{k:'h',tag:'h2',c:'h2',h:`${m.length===6?'ستة':m.length} بالفريق`},...m.map((x,i)=>({k:x.id,c:'mw',h:mcard(x,i,0)})),{k:'a',c:'acts',h:`<a class="btn" href="#room">افتح غرفة الفريق</a>${m.length<7?'<button class="ghost" data-act="member">ضيف عضو</button>':''}`}]);
 patch($('#tl'),[{k:'x',c:'cdi',h:CARD.dates().replace('<h3>المواعيد</h3>','<h2>الطريق للنهائي</h2>')}]);measure();fade()}
return{paint,mount(){if(!built)build();paint();const st=$('.stage'),w=st.clientWidth,h=st.clientHeight,m=Math.min(w,h);let o={zoom:1.32,drive};
  // على التلفون الطينة فوق والنص تحت: بنحسب حجمها ومكانها من مساحة الشاشة
  if(!wide('(min-width:901px)')){const av=Math.max(150,h-$('#hero').offsetHeight-24),s=clamp(Math.min(av*.78,h*.36,w*.66),110,420),cy=Math.max(s*.56,Math.min(av*.46,h*.24)),z=.825*m/s;o={zoom:z,y:(h/2-cy)/m*z,drive};st.style.setProperty('--hy',cy+s*.55+'px');$('#hint').hidden=av-cy-s*.55<26}
  Clay.mount($('#spot'),o);lp=-1;requestAnimationFrame(()=>{measure();fade()})}}})();

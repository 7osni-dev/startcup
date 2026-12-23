/* وضع العرض: شرايح بتتركّب من الأجوبة، مع مؤقّت وأسئلة تحكيم */
const Show=(()=>{
let i=0,demo=false,t0=0,acc=0,iv=0,ls=[],last='',jq=0,dir=1;const LIM=180;
const a=k=>demo?DEMO.a[k]||'':A(k);
const own=()=>demo?[]:Store.ids('sl.');
function slides(){const S=[],nm=demo?DEMO.name:Store.get('name',''),x=(id,sh,t,k,o={})=>{const v=!demo&&Store.get('show.'+id)||a(k);if(v)S.push({id,sh,t,x:v,ed:1,sub:(o.sub||[]).map(([l,k])=>[l,a(k)]).filter(y=>y[1]&&y[1].length<170),...o.x})};
 S.push({id:'title',sh:'seal',k:'title',t:nm||'فريق ستارت كاب',x:nm?'فريق ستارت كاب':'بطولة StartCup للشبيبة 2026–2027'});
 x('pr','ask','المشكلة','pr_what',{sub:[['ليش بتصير','pr_causes'],['شو بصير بسببها','pr_effects']]});x('au','person','لمين الحل','au_persona',{sub:[['بيومه العادي','au_daily']]});
 const d=demo?DEMO.sv:svDone().map(p=>[sv(p,'a'),sv(p,'c')]);if(d.length>2)S.push({id:'sv',sh:'team',k:'sv',t:'سألنا الناس',n:d.length,y:d.filter(p=>p[0]==='y').length,c:d.filter(p=>p[1]==='y').length,x:a('au_learn')});
 x('so','bulb','الحل','so_what',{sub:[['كيف بعالج المشكلة','so_how']]});x('ai','spark','وين بشتغل الـ AI','so_ai');
 if(!demo&&hasImg())S.push({id:'ba',sh:'split',k:'ba',t:'قبل وبعد'});x('be','cup','ليش إحنا','so_better');x('go','check','كيف بنعرف إننا نجحنا','goal');x('fu','rocket','لوين بنكبر','future');
 if(!demo)for(const t of thr())for(const[id,b]of blocks(t))if(b.k==='glb')S.push({id:'g'+id,sh:'lump',k:'glb',t:b.t||'المجسم',g:b.g});
 for(const[id,v]of own())S.push({id:'own'+id,own:id,sh:'lump',k:v.img?'img':'',t:v.t,x:v.x,img:v.img});
 S.push({id:'team',sh:'team',k:'team',t:'الفريق'});S.push({id:'judge',sh:'talk',k:'judge',t:'أسئلة لجنة التحكيم'});return S}
const size=n=>n<45?'xl':n<95?'lg':n<190?'md':'sm';
const body=s=>s.k==='title'?`<h2 class="big">${esc(s.t)}</h2><p class="by">${esc(s.x)}</p>${slides().length<5&&!demo?`<p class="tip">العرض بتعبّى من أجوبتكم. كل جواب بزيد شريحة.</p><button class="ghost" data-act="sdemo">شوفوا مثال جاهز</button>`:''}${demo?'<p class="tip">هاد مثال، مش مشروعكم.</p><button class="ghost" data-act="sdemo">ارجع لمشروعنا</button>':''}`:
 s.k==='sv'?`<h2>${s.t}</h2><div class="svb">${people(s.y,s.n)}<p><b>${s.y} من ${s.n}</b> بتزعجهم المشكلة</p></div><div class="svb">${people(s.c,s.n)}<p><b>${s.c} من ${s.n}</b> بهمّهم يكون في حل</p></div>${s.x&&s.x.length<200?`<p class="subs"><span>${esc(s.x)}</span></p>`:''}`:
 s.k==='ba'?`<h2>${s.t}</h2>${ba(Store.get('img.b'),Store.get('img.a'))}`:s.k==='img'?`<h2>${esc(s.t)}</h2><img class="pic" src="${s.img}" alt="${esc(s.t)}">${s.x?`<p class="by">${esc(s.x)}</p>`:''}`:
 s.k==='glb'?`<h2>${esc(s.t)}</h2><div class="g3" data-glb="${s.g}"></div>`:
 s.k==='team'?`<h2>${s.t}</h2><ul class="crew">${members().map(m=>`<li>${ava(m.id,m.n)}<b>${esc(m.n)}</b><small>${esc(m.r)}</small></li>`).join('')}</ul>`:
 s.k==='judge'?`<h2>${s.t}</h2><p class="tx md">${esc(JUDGE[jq%JUDGE.length])}</p><button class="btn" data-act="sjudge">سؤال ثاني</button>`:
 `<h2>${esc(s.t)}</h2><p class="tx ${size(s.x.length)}">${esc(s.x)}</p>${s.sub?.length?`<div class="subs">${s.sub.map(y=>`<span><b>${y[0]}</b>${esc(y[1])}</span>`).join('')}</div>`:''}`;
function render(anim){ls=slides();i=clamp(i,0,ls.length-1);const s=ls[i],b=$('#sbody'),h=body(s)+(anim?'':'');const wide=/^(ba|img|glb)$/.test(s.k);$('#show').classList.toggle('wide',wide);$('#show').classList.toggle('ttl',s.k==='title');
 if(h!==last||anim){last=h;b.innerHTML=h;if(!calm()&&anim)[...b.children].forEach((e,n)=>e.animate([{opacity:0,transform:`translateX(${dir*-46}px)`},{opacity:1,transform:'none'}],{duration:520,delay:90+n*110,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));sweep($('.ba',b))}
 Clay.to(s.sh,.95);Clay.state(s.k==='title'||s.k==='judge'?.25:.3,s.k==='title'?1:.3);if(anim)Clay.spin(dir*.13);
 $('#sdots').innerHTML=ls.map((x,n)=>`<button data-act="sgo" data-n="${n}" aria-label="${esc(x.t)}"${n===i?' aria-current="true"':''}></button>`).join('');$('#sprev').disabled=!i;$('#snext').disabled=i===ls.length-1;$('#sedit').hidden=!(s.ed||s.own)||demo;$('#sadd').hidden=demo}
function step(d){const n=clamp(i+d,0,ls.length-1);if(n===i)return;dir=Math.sign(d);i=n;if(!t0&&!acc&&i===1&&d>0)run();render(1);Snd.tick()}
const secs=()=>acc+(t0?(Date.now()-t0)/1000:0);
function clock(){const s=Math.floor(secs()),l=LIM-s,e=$('#stime');e.innerHTML=`${ico('clock')}<b dir="ltr">${Math.floor(Math.abs(l)/60)}:${String(Math.abs(l)%60).padStart(2,'0')}</b>${l<0?'<small>زيادة</small>':''}`;e.classList.toggle('late',l<0);e.classList.toggle('soon',l>=0&&l<=30);e.style.setProperty('--p',clamp(s/LIM*100,0,100)+'%');e.setAttribute('aria-pressed',!!t0)}
function run(){if(t0){acc=secs();t0=0;clearInterval(iv)}else{t0=Date.now();iv=setInterval(clock,250)}clock()}
async function edit(){const s=ls[i];if(s.own)return slide(s.own);const r=await form({t:'نص الشريحة',p:'الشريحة أحلى لما تكون قصيرة. التعديل هون ما بغيّر جواب الاستمارة.',f:[{k:'x',l:s.t,type:'area',rows:4,max:600,opt:1}],v:{x:s.x}});if(r)Store.set('show.'+s.id,r.x||null)}
async function slide(id){const v=id&&Store.get('sl.'+id);const r=await form({t:id?'عدّل الشريحة':'شريحة جديدة',f:[{k:'t',l:'العنوان',max:90},{k:'x',l:'النص',type:'area',opt:1,max:900},{k:'img',l:'صورة (اختياري)',type:'img',opt:1}],v:v||{},ok:id?'احفظ':'ضيف',del:id?'احذف':''});if(!r)return;if(r==='del')return Store.set('sl.'+id,null);const n=id||uid();Store.set('sl.'+n,{o:v?v.o:Date.now(),...r});if(!id){ls=slides();i=ls.findIndex(s=>s.own===n);dir=1;render(1)}}
Object.assign(ACT,{sprev:()=>step(-1),snext:()=>step(1),sgo:b=>step(+b.dataset.n-i),stime:run,sreset(){t0=acc=0;clearInterval(iv);clock()},sedit:edit,sadd:()=>slide(),sdemo(){demo=!demo;i=demo?1:0;last='';render(1)},sjudge(){jq++;last='';render(1)},sfull(){document.fullscreenElement?document.exitFullscreen():$('#show').requestFullscreen?.().catch(()=>{})}});
addEventListener('keydown',e=>{if(view!=='show'||$('#dlg').open||typing(document.activeElement))return;const k=e.key;if(k==='ArrowLeft'||k===' '||k==='PageDown'){if(document.activeElement?.matches('.ba input'))return;e.preventDefault();step(1)}else if(k==='ArrowRight'||k==='PageUp'){if(document.activeElement?.matches('.ba input'))return;step(-1)}else if(k==='Escape'&&!document.fullscreenElement)go('file');else if(k==='f'||k==='ب')ACT.sfull();else if(k==='t'||k==='ف')run()});
let sx=0;addEventListener('touchstart',e=>{sx=view==='show'&&!e.target.closest('.ba,.clay')?e.touches[0].clientX:0},{passive:true});addEventListener('touchend',e=>{if(!sx||view!=='show')return;const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>60)step(d>0?1:-1);sx=0});
return{count:()=>slides().length-1,open(){jq=Math.floor(Math.random()*JUDGE.length);last='';ls=slides();Clay.mount($('#spot2'),{zoom:1.22});clock();render(1)},close(){if(t0)run();demo=false;i=0;acc=0;if(document.fullscreenElement)document.exitFullscreen()},paint(){render(0)}}})();

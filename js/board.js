/* لوح الشغل: ثلاث أعمدة، سحب بالماوس أو باللمس، وأزرار لنفس الإشي */
const Board=(()=>{
const COL=['لازم نعمل','عم نشتغل عليها','خلصت'];let mine=false,drag=null;
const all=()=>Store.ids('task.').map(([id,v])=>({id,...v}));
const col=(c,a=all())=>a.filter(t=>t.col===c).sort((x,y)=>x.o-y.o||(x.id<y.id?-1:1));
const due=d=>{if(!d)return'';const n=Math.ceil((new Date(d+'T23:59')-Date.now())/864e5),[,m,x]=d.split('-');return`<span class="due${n<0?' late':n<4?' soon':''}">${ico('clock')}${+x}.${+m}${n<0?' تأخرت':n===0||n===1?' اليوم':''}</span>`};
const card=(t,ms)=>{const m=ms.find(x=>x.id===t.who);return`<span class="grip" aria-hidden="true">${ico('grip')}</span><div class="tb"><p>${esc(t.t)}</p><div class="tm">${m?ava(m.id,m.n)+`<small>${esc(m.n)}</small>`:'<small>لسا ما حدا أخذها</small>'}${t.col===2?'':due(t.due)}</div></div><div class="ta"><button data-act="tedit" data-id="${t.id}" aria-label="عدّل المهمة">${ico('edit')}</button>${t.col<2?`<button data-act="tnext" data-id="${t.id}" aria-label="${t.col?'خلصت':'بلّشنا فيها'}">${ico(t.col?'ok':'fwd')}</button>`:`<button data-act="tback" data-id="${t.id}" aria-label="رجّعها">${ico('back')}</button>`}</div>`};
async function edit(id,c=0){const t=id&&Store.get('task.'+id);const r=await form({t:id?'عدّل المهمة':'مهمة جديدة',f:[{k:'t',l:'شو المهمة؟',max:300},{k:'who',l:'مين عليها؟',type:'pick',o:[['','لسا ما قررنا'],...members().map(m=>[m.id,ava(m.id,m.n)+esc(m.n)])]},{k:'due',l:'لإيمتى؟ (اختياري)',type:'date',opt:1}],v:t||{},ok:id?'احفظ':'ضيف',del:id?'احذف':''});if(!r)return;
 if(r==='del')return Store.set('task.'+id,null);Store.set('task.'+(id||uid()),{col:t?t.col:c,o:t?t.o:Date.now(),...r});if(!id)Snd.pop()}
function move(id,c){const t=Store.get('task.'+id);if(!t)return;flip(()=>{Store.set('task.'+id,{...t,col:c,o:(col(c)[0]?.o??Date.now())-1});paint()});if(c===2)yay(id);else Snd.tick()}
function yay(id){const e=$(`[data-k="${id}"]`,$('#cols'));Snd.thud();if(e)setTimeout(()=>{crumbs(...mid(e),12);Clay.hop(3)},60)}
function flip(f){const els=()=>$$('.task',$('#cols')),a=new Map(els().map(e=>[e.dataset.k,e.getBoundingClientRect()]));f();if(calm())return;els().forEach(e=>{const o=a.get(e.dataset.k),n=e.getBoundingClientRect();if(!o)return;const x=o.left-n.left,y=o.top-n.top;if(x||y)e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})})}
function fill(){PLAN.forEach((p,i)=>Store.set('task.plan'+i,{t:p[0],who:'',due:p[1],col:0,o:Date.now()+i}))}
Object.assign(ACT,{tadd:b=>edit('',+b.dataset.c),tedit:b=>edit(b.dataset.id),tnext:b=>move(b.dataset.id,Store.get('task.'+b.dataset.id).col+1),tback:b=>move(b.dataset.id,1),tplan(){flip(()=>{fill();paint()})},tmine(){mine=!mine;paint()}});
function paint(){if(drag)return;const a=all(),ms=members(),id=me(),f=mine?a.filter(t=>t.who===id):a,dn=a.filter(t=>t.col===2).length;
 $('#bsub').textContent=a.length?`خلّصتوا ${dn} من ${a.length}`:'مين بعمل شو، ولإيمتى';$('#bbar').style.setProperty('--p',a.length?dn/a.length*100+'%':'0%');
 const fb=$('#bmine');fb.hidden=!a.some(t=>t.who===id);fb.setAttribute('aria-pressed',mine);
 $$('.col',$('#cols')).forEach((c,i)=>{const l=col(i,f);$('h3 span',c).textContent=l.length;const its=l.map(t=>({k:t.id,tag:'li',c:'task',h:card(t,ms)}));
  if(!l.length)its.push({k:'e'+i,tag:'li',c:'none',h:i===0&&!a.length?'<p>اللوح فاضي. عبّوه من مراحل البطولة، أو ضيفوا مهمة من عندكم.</p><button class="btn" data-act="tplan">عبّي مهمات البطولة</button>':`<p>${['ما في مهمات','اسحبوا مهمة لهون لما تبلشوا','اسحبوا لهون اللي خلص'][i]}</p>`});patch($('ul',c),its)});
 Clay.state(1-(a.length?dn/a.length:0)*.85,a.length&&dn===a.length?1:.15)}
function init(){const box=$('#cols');box.innerHTML=COL.map((c,i)=>`<section class="col"><h3><em>${c}</em><span>0</span></h3><ul></ul><button class="addt" data-act="tadd" data-c="${i}">${ico('plus')}ضيف مهمة</button></section>`).join('');
 box.addEventListener('pointerdown',e=>{const c=e.target.closest('.task');if(!c||e.button||e.target.closest('button'))return;if(e.pointerType!=='mouse'&&!e.target.closest('.grip'))return;const r=c.getBoundingClientRect();drag={c,x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,w:r.width,h:r.height,id:e.pointerId,on:false}});
 addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;d.on=true;d.g=d.c.cloneNode(true);d.g.classList.add('ghosty');d.g.style.cssText=`width:${d.w}px;height:${d.h}px`;document.body.append(d.g);d.c.classList.add('hole');document.body.classList.add('dragging');Snd.squish()}
  e.preventDefault();d.g.style.transform=`translate(${e.clientX-d.ox}px,${e.clientY-d.oy}px) rotate(${clamp((e.clientX-d.x)*.02,-4,4)}deg)`;
  const cols=$$('.col',box),t=cols.find(c=>{const r=c.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right})||cols.reduce((a,b)=>Math.abs(mid(a)[0]-e.clientX)+Math.abs(mid(a)[1]-e.clientY)<Math.abs(mid(b)[0]-e.clientX)+Math.abs(mid(b)[1]-e.clientY)?a:b);
  const ul=$('ul',t),after=[...ul.children].filter(x=>x!==d.c&&x.matches('.task')).find(x=>e.clientY<mid(x)[1]);if((after||null)!==d.c.nextElementSibling||d.c.parentNode!==ul)flip(()=>ul.insertBefore(d.c,after||null));
  const sc=$('#board');if(e.clientY>innerHeight-70)sc.scrollTop+=9;else if(e.clientY<110)sc.scrollTop-=9},{passive:false});
 const end=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;if(!d.on)return;document.body.classList.remove('dragging');const c=$$('.col',box).findIndex(x=>x.contains(d.c)),k=d.c.dataset.k,t=Store.get('task.'+k),sib=x=>x&&x.matches('.task')?Store.get('task.'+x.dataset.k)?.o:undefined,p=sib(d.c.previousElementSibling),n=sib(d.c.nextElementSibling);
  const o=p!=null&&n!=null?(p+n)/2:p!=null?p+1000:n!=null?n-1000:Date.now();const r=d.c.getBoundingClientRect(),fin=()=>{d.g.remove();d.c.classList.remove('hole');if(t&&e.type==='pointerup'){Store.set('task.'+k,{...t,col:c,o});if(c===2&&t.col!==2)yay(k)}paint()};
  if(calm())fin();else d.g.animate([{transform:d.g.style.transform},{transform:`translate(${r.left}px,${r.top}px)`}],{duration:170,easing:'ease-out'}).finished.then(fin,fin)};
 addEventListener('pointerup',end);addEventListener('pointercancel',end)}
return{paint,init}})();

/* الـ AI: يا على جهازك (WebGPU)، يا على سيرفر الفريق. إذا ولا واحد شغّال، الموقع بجاوب من عرض البطولة. */
const AI=(()=>{
let mode='',eng=null,w=null,st='',pct=0,err='';
const M=[{id:'gemma-4-E2B-it-q4f16_1-MLC',n:'Gemma 4',d:'أقوى بالعربي. تنزيل 2.8GB، وبده كمبيوتر بكرت شاشة 4GB أو أكثر'},{id:'Qwen3.5-2B-q4f16_1-MLC',n:'Qwen 3.5',d:'أخف وأسرع، وعربيته أضعف. تنزيل 1.1GB، وبده كرت شاشة 3GB أو أكثر'}];
const url=()=>(Store.get('~aiurl')||Store.get('cfg.ai')||(typeof AI_URL==='string'&&AI_URL)||(/github\.io$|^$/.test(location.hostname)?'':location.origin)).replace(/\/$/,'');
function ui(){const b=$('#ai');b.className=mode?'on':st==='load'?'ld':'';b.innerHTML=`<span>${mode?'AI شغّال':st==='load'?`AI ${Math.round(pct*100)}%`:'شغّل الـ AI'}</span>`;b.title=label();const p=$('#aip');if(p)p.innerHTML=body();refresh()}
const label=()=>mode==='local'?'شغّال على هالجهاز. الأسئلة ما بتطلع منه.':mode==='server'?'شغّال على سيرفر الفريق.':'مش شغّال هلأ. الموقع بجاوب من عرض البطولة بس.';
async function ping(){if(mode==='local')return;let ok=false;const u=url();if(u)try{const r=await fetch(u+'/api/health',{signal:AbortSignal.timeout(12000)});ok=r.ok&&(await r.json()).ok===true}catch(e){}mode=ok?'server':'';ui();return ok}
function body(){return`<p>${label()}</p>${err?`<p class="bad">${err}</p>`:''}
 ${st==='load'?`<div class="bar" style="--p:${pct*100}%"></div><p>${pct<1?`بنزّل الـ AI على جهازك: ${Math.round(pct*100)}%. خلّوا الصفحة مفتوحة.`:'بنحضّره…'}</p><div class="acts"><button class="ghost" data-act="aistop">وقّف</button></div>`:mode==='local'?'<div class="acts"><button class="ghost" data-act="aistop">سكّره</button></div>':`<h3>على هالجهاز</h3><p>بنزّل مرة وحدة وبضل محفوظ بالمتصفح. بدون سيرفر، بدون حساب، ومجاني.</p>${M.map((m,i)=>`<div class="row"><span><b>${m.n}</b><br><small>${m.d}</small></span><button class="mini" data-act="aigo" data-i="${i}">${Store.get('~aim')===m.id?'شغّل':'نزّل وشغّل'}</button></div>`).join('')}
 <h3>على سيرفر الفريق</h3><p>إذا شغّلتوا مجلد <b dir="ltr">server</b> على سيرفر اللينكس، حطّوا الرابط هون. بوصل لكل اللي بالغرفة.</p><div class="row"><input id="aiurl" dir="ltr" type="url" placeholder="https://" value="${esc(Store.get('cfg.ai',''))}" aria-label="رابط السيرفر"><button class="mini" data-act="aiurl">وصّل</button></div>`}`}
function panel(){dialog(`<div class="df"><h2>الـ AI</h2><div id="aip"></div></div>`);ui()}
async function start(i){if(st)return;err='';const m=M[i];if(!navigator.gpu){err='هالمتصفح ما بقدر يشغّل AI على الجهاز. جرّبوا كروم أو إيدج محدّث على كمبيوتر.';return ui()}
 st='load';pct=0;ui();try{const ad=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});if(!ad)throw new Error('gpu');
  const id=ad.features.has('shader-f16')?m.id:m.id.replace('q4f16_1','q4f32_1');navigator.storage?.persist?.();const W=await import('../vendor/webllm.js');if(!st)return;
  w=new Worker(new URL('js/ai-worker.js',document.baseURI),{type:'module'});let l=0;const e=await W.CreateWebWorkerMLCEngine(w,id,{initProgressCallback:p=>{pct=p.progress||0;const n=Date.now();if(n-l>250||pct>=1){l=n;if(st)ui()}}});
  if(!st)return;Store.set('~aim',m.id);eng=e;mode='local';st='';toast('الـ AI جاهز على جهازك');Snd.win()}
 catch(e){console.warn('ai',e);if(st){const s=String(e&&e.message||e);err=/gpu/i.test(s)&&!/memory|lost/i.test(s)?'ما لقينا كرت شاشة بقدر يشغّله على هالجهاز.':/memory|lost|buffer|allocat/i.test(s)?'ذاكرة كرت الشاشة ما كفّت. جرّبوا الأخف، أو سكّروا الألعاب المفتوحة.':/fetch|network|load/i.test(s)?'التنزيل انقطع. كمّلوا من نفس الزر، اللي نزل محفوظ.':'ما زبط التشغيل على هالجهاز.';w?.terminate();w=null}st=''}ui()}
function stop(){st='';w?.terminate();w=null;eng=null;mode='';err='';ui();ping()}
Object.assign(ACT,{aigo:b=>start(+b.dataset.i),aistop:stop,async aiurl(){const v=$('#aiurl').value.trim().replace(/\/+$/,'');if(v&&!/^https:\/\/[\w.-]+(:\d+)?$/.test(v)){err='الرابط لازم يبلش بـ https://';return ui()}Store.set('cfg.ai',v||null);err='';const ok=await ping();if(!ok&&v){err='ما ردّ السيرفر على هالرابط. تأكدوا إنه شغّال.';ui()}else if(ok)toast('الـ AI اتصل')}});
async function*server(q,hist,t){const r=await fetch(url()+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,stage:t.t,project:A('pr_what'),solution:A('so_what'),hist})});if(!r.ok)throw r.status;const rd=r.body.getReader(),dc=new TextDecoder();for(;;){const{done,value}=await rd.read();if(done)return;yield dc.decode(value,{stream:true})}}
async function*local(q,hist,t){const s=await eng.chat.completions.create({stream:true,max_tokens:500,temperature:.6,...(Store.get('~aim','').startsWith('Qwen')?{extra_body:{enable_thinking:false}}:{}),messages:[{role:'system',content:AI_SYSTEM+'\n\n'+aiContext(t.t,A('pr_what').slice(0,600),A('so_what').slice(0,600))},...hist,{role:'user',content:q}]});for await(const c of s)yield c.choices[0]?.delta?.content||''}
const fmt=t=>esc(t.replace(/<think>[\s\S]*?(<\/think>|$)/g,'').trim()).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#+\s*/gm,'').replace(/^\s*[*-]\s+/gm,'• ');
async function ask(q,kp,lb){if(!mode)return panel();if(busy)return toast('استنّوا الجواب اللي قبله يخلص');busy=true;flushRv();
 const home=cur,t=th(home),x=extra[home]=extra[home]||[],n=uid(),hist=x.filter(o=>o.r).slice(-6).map(o=>({role:o.r,content:o.t.slice(0,1500)}));
 x.push({k:'q'+n,c:'m me',h:esc(lb||q),r:'user',t:q});const b={k:'r'+n,c:'m bot typing',h:'<span>عم بفكّر</span><i></i><i></i><i></i>',r:'assistant',t:''};x.push(b);draw('step');let l=0;
 try{for await(const d of(mode==='local'?local:server)(q,hist,t)){b.t+=d;const h=fmt(b.t);if(!h)continue;b.c='m bot';b.h=h;const nw=performance.now();if(cur===home&&nw-l>60){l=nw;draw('keep')}}
  if(!fmt(b.t))throw 0;b.h+='<small>جواب AI، ممكن يغلط. تأكدوا من مصدر.</small>'}
 catch(e){console.warn('ai',e);const k=answer(q);b.c='m gd';b.r='';x.find(o=>o.k==='q'+n).r='';b.h=`<p>${e===429?'الـ AI مشغول هلأ. جرّبوا كمان دقيقة.':'الـ AI ما ردّ.'}</p>${k?`<p>من عرض البطولة: ${k[1]}</p>`:''}`;if(e!==429&&mode==='server')ping()}
 if(kp)b.h+=keepBtn(q);busy=false;if(cur===home)draw('step')}
return{on:()=>!!mode,ask,label,panel,ping,ui}})();

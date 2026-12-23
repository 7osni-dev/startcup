// سيرفر صغير بين الموقع وبين Ollama. بدون مكتبات. بشغّل الموقع كمان على نفس الرابط.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=+process.env.PORT||8090,OLLAMA=process.env.OLLAMA_URL||'http://ollama:11434',MODEL=process.env.MODEL||'gemma3:4b';
const ALLOW=(process.env.ALLOWED_ORIGINS||'https://7osni-dev.github.io').split(',').map(s=>s.trim());
const ROOT=process.env.SITE_DIR||path.join(__dirname,'..');
const FILES={'/':['index.html','text/html'],'/index.html':['index.html','text/html'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript'],'/content.js':['content.js','text/javascript'],'/config.js':['config.js','text/javascript']};
const SYSTEM=`أنت مرشد ودود لفريق طلاب إعدادية ببطولة StartCup 2026-2027. جاوب باللهجة الفلسطينية البسيطة، بجمل قصيرة، وبحد أقصى 120 كلمة إلا إذا طلبوا أكثر.
معلومات البطولة:
- لازم مشكلة حقيقية من حياتهم وحل مبتكر قابل للتنفيذ بعتمد على الذكاء الاصطناعي.
- الفريق 2 لـ 7 طلاب من نفس المدرسة مع معلم مرافق. مهارات الفريق: برمجة، تصميم 3D، سوفت وير وهارد وير.
- التسجيل والتسليم 23.11.26 لحد 15.2.27، ورابط الاستمارة بنزل 1.2.27. اللوائية 14.3 لـ 18.3.27. النهائي 6.5.27.
- بنود الاستمارة: 1 وصف المشكلة (أسباب، انعكاسات، عوائق). 2 الجمهور المستهدف (شخصية نموذجية، تقسيم، تأثير يومي، استطلاع 5 أشخاص). 3 وصف الحل لحد 200 كلمة وليش أحسن من البدائل. 4 صورة قبل وبعد مع البرومبت وشرح. 5 كفاءة AI: 4 أسئلة من 7 لحد 200 كلمة.
قواعد:
- أنت مرشد: ساعدهم يفكروا، اقترح، انتقد بلطف واسأل سؤال متابعة. ما تكتب أجوبة الاستمارة كاملة بدالهم.
- إذا مش متأكد احكي إنك مش متأكد. ما تخترع أرقام أو أبحاث أو روابط، وقلهم يفتحوا المصدر بنفسهم.
- المستخدمين قاصرين: محتوى مناسب للعمر فقط، وما تطلب معلومات شخصية.
- إذا حدا حكى إنه بخطر أو متضايق كثير، شجعه يحكي فورًا مع شخص كبير بيثق فيه أو مستشار المدرسة.
- إذا السؤال ما إله علاقة بالمشروع أو المدرسة، رجّعهم للمشروع بلطف.`;
const hits=new Map();let running=0,total=[];
setInterval(()=>{const t=Date.now()-6e4;for(const[k,v]of hits)if(!v.some(x=>x>t))hits.delete(k)},6e4).unref();
function limited(ip){const n=Date.now(),t=n-6e4,a=(hits.get(ip)||[]).filter(x=>x>t);total=total.filter(x=>x>t);
 if(a.length>=8||total.length>=30)return true;a.push(n);total.push(n);hits.set(ip,a);return false}
const cut=(s,n)=>typeof s==='string'?s.slice(0,n):'';
const okOrigin=q=>{const o=q.headers.origin;if(!o)return false;if(ALLOW.includes(o))return true;try{return new URL(o).host===q.headers.host}catch{return false}};
function body(q){return new Promise((ok,no)=>{let b='';q.setEncoding('utf8');q.on('data',d=>{b+=d;if(b.length>24000){no(413);q.destroy()}});q.on('end',()=>{try{ok(JSON.parse(b))}catch{no(400)}});q.on('error',()=>no(400))})}
const json=(r,c,o)=>{r.writeHead(c,{'Content-Type':'application/json'});r.end(JSON.stringify(o))};
http.createServer(async(q,r)=>{
 const u=q.url.split('?')[0];r.setHeader('X-Content-Type-Options','nosniff');
 if(u.startsWith('/api/')){
  if(okOrigin(q)){r.setHeader('Access-Control-Allow-Origin',q.headers.origin);r.setHeader('Vary','Origin');r.setHeader('Access-Control-Allow-Headers','Content-Type')}
  if(q.method==='OPTIONS'){r.writeHead(204);return r.end()}
  if(u==='/api/health'){try{const t=await(await fetch(OLLAMA+'/api/tags',{signal:AbortSignal.timeout(4000)})).json();return json(r,200,{ok:t.models.some(m=>m.name===MODEL||m.name===MODEL+':latest')})}catch{return json(r,200,{ok:false})}}
  if(u!=='/api/chat'||q.method!=='POST')return json(r,404,{});
  if(!okOrigin(q))return json(r,403,{});
  let d;try{d=await body(q)}catch(c){return r.writableEnded||r.destroyed?0:json(r,c,{})}
  const text=cut(d&&d.q,3000).trim();if(!text)return json(r,400,{});
  if(running>=2||limited(String(q.headers['cf-connecting-ip']||q.headers['x-real-ip']||q.socket.remoteAddress)))return json(r,429,{});
  const hist=(Array.isArray(d.hist)?d.hist:[]).slice(-6).filter(m=>m&&(m.role==='user'||m.role==='assistant')).map(m=>({role:m.role,content:cut(m.content,1500)}));
  const ctx=`المرحلة الحالية: ${cut(d.stage,60)}\nمشكلة الفريق لحد هلأ: ${cut(d.project,600)||'لسا ما اختاروا'}\nالحل لحد هلأ: ${cut(d.solution,600)||'لسا ما اختاروا'}`;
  running++;const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),18e4);r.on('close',()=>ac.abort());
  try{const a=await fetch(OLLAMA+'/api/chat',{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,stream:true,options:{num_predict:500,num_ctx:4096,temperature:.6},messages:[{role:'system',content:SYSTEM+'\n\n'+ctx},...hist,{role:'user',content:text}]})});
   if(!a.ok)throw new Error('ollama '+a.status);
   r.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Accel-Buffering':'no'});
   let buf='';const dc=new TextDecoder();
   for await(const c of a.body){buf+=dc.decode(c,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);if(l.trim())r.write(JSON.parse(l).message?.content||'')}}
   r.end()
  }catch(e){if(!ac.signal.aborted)console.error(e.message);if(!r.headersSent&&!r.destroyed)json(r,502,{});else r.end()}
  finally{clearTimeout(tm);running--}
  return}
 const f=FILES[u];if(!f||q.method!=='GET')return json(r,404,{});
 fs.readFile(path.join(ROOT,f[0]),(e,b)=>{if(e)return json(r,404,{});r.writeHead(200,{'Content-Type':f[1]+'; charset=utf-8','Cache-Control':'no-cache'});r.end(b)})
}).listen(PORT,()=>console.log('StartCap on',PORT,MODEL));

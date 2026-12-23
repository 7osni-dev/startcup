// سيرفر صغير بين الموقع وبين Ollama. بدون مكتبات. بشغّل الموقع كمان على نفس الرابط.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=+process.env.PORT||8090,OLLAMA=process.env.OLLAMA_URL||'http://ollama:11434',MODEL=process.env.MODEL||'gemma3:4b';
const ALLOW=(process.env.ALLOWED_ORIGINS||'https://7osni-dev.github.io').split(',').map(s=>s.trim());
const ROOT=process.env.SITE_DIR||path.join(__dirname,'..');
const {AI_SYSTEM:SYSTEM,aiContext}=require('../js/prompt.js');
const TYPES={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
// ملفات الموقع بس. مجلد السيرفر والنسخ الاحتياطية ما بينفتحوا من برا
const SITE=/^\/(?:(?:js|vendor|fonts|icons)\/)?[\w-]+(?:\.[\w-]+)*\.(html|css|js|json|webmanifest|png|jpg|woff2)$/;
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
  const ctx=aiContext(cut(d.stage,60),cut(d.project,600),cut(d.solution,600));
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
 const p=u==='/'?'/index.html':u,m=SITE.exec(p);if(!m||!/^(GET|HEAD)$/.test(q.method)||/^\/startcup-/.test(p))return json(r,404,{});
 fs.readFile(path.join(ROOT,p),(e,b)=>{if(e)return json(r,404,{});const t=TYPES[m[1]];r.writeHead(200,{'Content-Type':/^(text|application)/.test(t)?t+'; charset=utf-8':t,'Cache-Control':/^\/(vendor|fonts|icons)\//.test(p)?'public,max-age=86400':'no-cache'});r.end(q.method==='HEAD'?undefined:b)})
}).listen(PORT,()=>console.log('StartCap on',PORT,MODEL));

/* المخزن: كل معلومة مفتاح وقيمة ووقت. آخر تعديل هو اللي بمشي، وهيك النسخ بتندمج بدل ما تمحي بعض.
   المفاتيح اللي ببلشوا بـ ~ شخصية: بتضل على هالجهاز وما بتنبعت لحدا. */
const Store=(()=>{
const D=new Map(),subs=[];let db=null,clock=0,dirty=new Set(),ft=0,bc=null;
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const nm=v=>Number.isFinite(v)?v:0,bit=v=>v?1:null;
const img=v=>typeof v==='string'&&v.length<1.6e6&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:'';
const url=v=>/^https?:\/\/\S+$/i.test(v||'')?String(v).slice(0,600):'';
const SH=/^[a-z]{2,8}$/,ID=v=>/^\w{4,30}$/.test(v||'')?v:'';
const RULE={
 a:v=>str(v,6000),final:v=>str(v,9000),show:v=>str(v,1500),name:v=>str(v,80),sv:v=>str(v,600),
 pick:bit,check:bit,v:bit,img,glb:v=>typeof v==='string'&&v.length<11.5e6&&/^[A-Za-z0-9+/=]+$/.test(v)?v:'',
 l:o=>({t:str(o.t,600),by:str(o.by,40)}),
 task:o=>({t:str(o.t,300),who:str(o.who,40),due:/^\d{4}-\d\d-\d\d$/.test(o.due)?o.due:'',col:[0,1,2].includes(o.col)?o.col:0,o:nm(o.o)}),
 mem:o=>o.x?{x:1}:{n:str(o.n,40),r:str(o.r,80),j:str(o.j,200)},
 th:o=>({t:str(o.t,40),s:str(o.s,80),sh:SH.test(o.sh)?o.sh:'lump',o:nm(o.o)}),
 bl:o=>({k:['msg','ask','link','img','list','glb'].includes(o.k)?o.k:'msg',g:ID(o.g),t:str(o.t,1500),h:str(o.h,400),u:url(o.u),img:img(o.img),i:(Array.isArray(o.i)?o.i:[]).slice(0,20).map(x=>str(x,200)),o:nm(o.o)}),
 sl:o=>({t:str(o.t,90),x:str(o.x,900),img:img(o.img),g:ID(o.g),o:nm(o.o)}),
 chat:o=>({w:str(o.w,40),n:str(o.n,40),x:str(o.x,1500),t:nm(o.t)}),
 cfg:v=>/^https:\/\/[\w.-]+(:\d+)?$/.test(v)?v:''
};
const KEY=/^[a-z]{1,8}(\.[\w-]{1,48}){0,4}$/;
function clean(k,v){if(v===null)return null;const r=RULE[k.split('.')[0]];if(!r)return;try{return r(v)}catch(e){return}}
const newer=(v,t,c)=>!c||t>c[1]||(t===c[1]&&JSON.stringify(v)>JSON.stringify(c[0]));
function put(k,v,t){D.set(k,[v,t]);if(t>clock)clock=t;dirty.add(k);if(!ft)ft=setTimeout(flush,150)}
function flush(){clearTimeout(ft);ft=0;if(!dirty.size)return;const ks=[...dirty];dirty=new Set();
 if(db){try{const s=db.transaction('kv','readwrite').objectStore('kv');ks.forEach(k=>s.put(D.get(k),k));return}catch(e){}}
 try{localStorage.setItem('startcup-v2',JSON.stringify([...D]))}catch(e){subs.forEach(f=>f([], 'full'))}}
function emit(ks,src){subs.forEach(f=>f(ks,src))}
const pickKeys=ks=>Object.fromEntries(ks.map(k=>[k,D.get(k)]));
const api={
 get:(k,d)=>{const e=D.get(k);return e&&e[0]!==null&&e[0]!==undefined?e[0]:d},
 has:k=>{const e=D.get(k);return !!e&&e[0]!==null},
 set(k,v){if(v===undefined)v=null;const c=D.get(k);if(c?JSON.stringify(c[0])===JSON.stringify(v):v===null)return;
  put(k,v,Math.max(Date.now(),clock+1));emit([k],'me');bc?.postMessage(pickKeys([k]))},
 // تعديل حقل واحد جوا كائن
 mix(k,o){api.set(k,{...(api.get(k)||{}),...o})},
 merge(o,src){const ch=[];if(!o||typeof o!=='object')return ch;const lim=Date.now()+6e5;
  for(const[k,e]of Object.entries(o)){if(!Array.isArray(e)||!Number.isFinite(e[1]))continue;let v=e[0]===undefined?null:e[0];
   if(k[0]==='~'){if(src!=='tab'&&src!=='file')continue}else{if(!KEY.test(k))continue;v=clean(k,v);if(v===undefined)continue}
   const t=Math.min(e[1],lim);if(!newer(v,t,D.get(k)))continue;put(k,v,t);ch.push(k)}
  if(ch.length){emit(ch,src);if(src!=='tab')bc?.postMessage(pickKeys(ch))}return ch},
 ids(p){const r=[];for(const[k,e]of D)if(e[0]!==null&&k.startsWith(p)&&!k.slice(p.length).includes('.'))r.push([k.slice(p.length),e[0]]);
  return r.sort((a,b)=>((a[1]&&a[1].o)||0)-((b[1]&&b[1].o)||0)||(a[0]<b[0]?-1:1))},
 keys:p=>[...D].filter(([k,e])=>k.startsWith(p)&&e[0]!==null).map(([k])=>k),
 entries:()=>D.entries(),pickKeys,
 on:f=>subs.push(f),flush,
 dump(kind){const o={};for(const[k,e]of D){const p=k.split('.')[0];
   if(kind==='public'&&(k[0]==='~'||['chat','task','v'].includes(p)||e[0]===null))continue;
   if(k==='~room'||k==='~me')continue;o[k]=e}return{kind:kind==='public'?'startcup-public':'startcup-backup',v:2,data:o}},
 async wipe(){D.clear();dirty.clear();clearTimeout(ft);ft=0;try{db?.transaction('kv','readwrite').objectStore('kv').clear()}catch(e){}try{localStorage.removeItem('startcup-v2');localStorage.setItem('startcup-v1-old','1');localStorage.removeItem('startcup-v1')}catch(e){}emit([],'wipe')},
 async open(){
  await new Promise(ok=>{let t=setTimeout(ok,2500);try{const r=indexedDB.open('startcup',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>ok();
   r.onsuccess=()=>{db=r.result;db.onversionchange=()=>db.close();const s=db.transaction('kv').objectStore('kv'),a=s.getAllKeys(),b=s.getAll();
    b.onsuccess=()=>{a.result.forEach((k,i)=>{const e=b.result[i];if(Array.isArray(e)){D.set(k,e);if(e[1]>clock)clock=e[1]}});clearTimeout(t);ok()};b.onerror=()=>ok()}}catch(e){ok()}});
  if(!db)try{for(const[k,e]of JSON.parse(localStorage.getItem('startcup-v2')||'[]'))D.set(k,e)}catch(e){}
  if(!D.size)try{const o=JSON.parse(localStorage.getItem('startcup-v1'));if(o)api.old(o)}catch(e){}
  try{bc=new BroadcastChannel('startcup');bc.onmessage=e=>api.merge(e.data,'tab')}catch(e){}
  addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})},
 // نسخة الموقع القديمة ← الشكل الجديد
 old(o){const t=Date.now(),r={},S=(k,v)=>{if(v)r[k]=[v,t]},O=x=>x&&typeof x==='object'?x:{};
  for(const[k,v]of Object.entries(O(o.a)))S('a.'+k,v);for(const[k,v]of Object.entries(O(o.final)))S('final.'+k,v);
  for(const k of Array.isArray(o.pick)?o.pick:[])S('pick.'+k,1);for(const[k,v]of Object.entries(O(o.checks)))if(v)S('check.'+k.replace(/(\d)$/,'_$1'),1);
  for(const[k,l]of Object.entries(O(o.lists)))(Array.isArray(l)?l:[]).forEach((x,i)=>{S(`l.${k}.old${i}`,{t:str(x.t,600),by:''});if(x.s)S(`v.${k}.old${i}.me`,1)});
  (Array.isArray(o.survey)?o.survey:[]).forEach((p,i)=>{const id=i<5?'p'+(i+1):'old'+i;if(i>=5)S(`sv.${id}.on`,'1');for(const k of 'abc')S(`sv.${id}.${k}`,p&&p[k])});
  for(const[k,v]of Object.entries(O(o.d)))S('~d.'+k,v);for(const[i,v]of Object.entries(O(o.team))){const m=TEAM[+i];if(m&&v)S('mem.m'+(+i+1),{n:m[0],r:m[1],j:v})}
  (Array.isArray(o.mem)?o.mem:[]).forEach((m,i)=>S('~priv.m'+(i+1),m));S('name',o.name);S('img.m',o.img);
  const n={};for(const k of Object.keys(O(o.pass))){const id=(k.match(/^[a-z]+/)||[''])[0];n[id]=(n[id]||0)+1}
  for(const x of T)x.steps.filter(s=>s.n).slice(0,n[x.id]||0).forEach(s=>S(`~pass.${x.id}.${s.n}`,1));
  for(const k of Object.keys(O(o.skip)))S('~skip.'+k,1);
  return api.merge(r,'file')}
};
return api})();

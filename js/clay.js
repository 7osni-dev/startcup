/* الطينة: مشهد 3D مرسوم بالكامل بالكود (WebGL)، بدون مكتبات وبدون ملفات مجسمات.
   كل شكل معرّف كدالة مسافة. بنحسبها مرة وحدة وبنخزّنها بمكعّب صغير (3D texture)،
   وبعدها الرسم بقرأ من المكعّبات، والتحوّل من شكل لشكل هو مزج بين مكعّبين.
   (الطريقة القديمة كانت تحط كل الأشكال بكود الرسم، وعلى ويندوز كانت تاخذ نص دقيقة لتجهز) */
const Clay=(()=>{
const ID={lump:0,ask:1,person:2,bulb:3,split:4,spark:5,seal:6,team:7,check:8,talk:9,bars:10,rocket:11,cup:12};
const N=96,R=1.25; // دقة المكعّب ونص قطره
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
/* أدوات بناء الأشكال */
const LIB=`#version 300 es
precision highp float;precision highp int;
uniform float uZz;uniform vec2 uEn;out vec4 O;
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float wob(vec3 p){return sin(p.x*3.1+1.3*sin(p.y*2.7+.4))*sin(p.y*3.4+1.1*sin(p.z*3.1))+.6*sin(p.z*3.7+1.7*sin(p.x*2.9+1.))*sin(p.y*2.3+.7);}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float arc(vec3 q,float R,float r,float a,float hw){float c=cos(a),s=sin(a);vec2 v=vec2(q.x*c+q.y*s,abs(q.y*c-q.x*s));
 float d=atan(v.y,v.x)<hw?abs(length(v)-R):length(v-R*vec2(cos(hw),sin(hw)));return length(vec2(d,q.z))-r;}
float lump(vec3 p){
 float d=ell(p-vec3(0.,-.14,0.),vec3(1.02,.86,.92))+wob(p*.95)*.075;
 d=smax(d,-cap(p,vec3(-.42,.62,.62),vec3(-.12,.18,1.0),.17),.16);
 d=smax(d,-cap(p,vec3(-.02,.68,.58),vec3(.22,.22,.98),.16),.16);
 d=smax(d,-cap(p,vec3(.36,.60,.56),vec3(.54,.18,.84),.15),.16);
 d=smax(d,-(length(p-vec3(.98,-.2,.5))-.26),.2);
 return smin(d,ell(p-vec3(-.78,.34,.1),vec3(.30,.24,.3)),.25);}
`;
const SHP=[/*0*/`{return lump(p);}`,
/*1*/`{ // علامة سؤال عربية
  float d=arc(p-vec3(.02,.44,0.),.42,.18,2.27,2.09);
  d=smin(d,cap(p,vec3(-.12,.045,0.),vec3(.03,-.16,0.),.18),.05);
  d=smin(d,cap(p,vec3(.03,-.16,0.),vec3(.03,-.34,0.),.178),.05);
  return min(d,length(p-vec3(.03,-.80,0.))-.22);}`,
/*2*/`{ // شخص بطاقية
  float d=length(p-vec3(0.,.44,0.))-.37;
  float b=ell(p-vec3(0.,-.84,0.),vec3(.80,.78,.50));b=smax(b,-(p.y+1.0),.1);
  b=smin(b,cap(p,vec3(0.,.2,0.),vec3(0.,-.2,0.),.15),.16);
  d=smin(d,b,.10);
  float c=ell(p-vec3(0.,.55,-.01),vec3(.415,.36,.415));c=smax(c,.50-p.y,.05);
  float v=ell(p-vec3(0.,.53,.42),vec3(.30,.05,.30));
  c=smin(c,v,.06);c=min(c,length(p-vec3(0.,.92,0.))-.055);
  return min(d,c);}`,
/*3*/`{ // لمبة
  float d=length(p-vec3(0.,.32,0.))-.62;
  d=smin(d,cap(p,vec3(0.,-.16,0.),vec3(0.,-.36,0.),.29),.30);
  float a=atan(p.z,p.x);
  float s=cyl(p-vec3(0.,-.66,0.),.27+.022*sin(p.y*46.+a),.20,.05);
  d=min(d,s);return smin(d,ell(p-vec3(0.,-.90,0.),vec3(.16,.12,.16)),.05);}`,
/*4*/`{ // نص خام ونص جاهز
  vec3 q=p-vec3(0.,-.10,0.);
  float r=length(q-vec3(.13,0.,0.))-.88+wob(p*1.25)*.085;
  r=smax(r,-(length(p-vec3(.72,.42,.62))-.30),.12);r=smax(r,-(length(p-vec3(.62,-.42,.78))-.22),.1);r=smax(r,.13-p.x+wob(p*2.2)*.02,.06);
  float l=length(q+vec3(.13,0.,0.))-.88;l=smax(l,p.x+.13,.05);
  return min(r,l);}`,
/*5*/`{ // نجمة
  vec3 q=p-vec3(-.08,-.06,0.);
  float d=smin(ell(q,vec3(.20,.98,.20)),ell(q,vec3(.98,.20,.20)),.62);
  vec3 s=p-vec3(.70,.68,0.);
  return min(d,smin(ell(s,vec3(.075,.34,.09)),ell(s,vec3(.34,.075,.09)),.2));}`,
/*6*/`{ // الختم، بدون الكتابة (الكتابة بتنضاف بالرسم)
  float r=length(p.xy),a=atan(p.y,p.x);
  vec2 d=vec2(r-(.95+.030*cos(a*30.)),abs(p.z)-.15)+.05;
  return min(max(d.x,d.y),0.)+length(max(d,0.))-.05;}`,
/*7*/`{ // ستة مع بعض
  float d=length(p-vec3(0.,-.06,0.))-.34;
  for(int k=0;k<6;k++){float a=float(k)*1.0472+.5236;float s=.30+.035*sin(float(k)*2.3);
   d=smin(d,length(p-vec3(cos(a)*.64,sin(a)*.64-.06,.10*sin(float(k)*1.9)))-s,.20);}
  return d;}`,
/*8*/`{return smin(cap(p,vec3(-.66,-.12,0.),vec3(-.20,-.58,0.),.205),cap(p,vec3(-.20,-.58,0.),vec3(.70,.56,0.),.205),.05);}`,
/*9*/`{ // فقاعة كلام
  float d=box(p-vec3(0.,.12,0.),vec3(.98,.64,.30),.29);
  d=smin(d,cap(p,vec3(.42,-.34,0.),vec3(.66,-.84,0.),.11),.24);
  for(int k=-1;k<2;k++)d=smax(d,-(length(p-vec3(float(k)*.42,.14,.36))-.145),.05);
  return d;}`,
/*10*/`{return min(box(p-vec3(.66,.02,0.),vec3(.26,.98,.24),.13),min(box(p-vec3(0.,-.30,0.),vec3(.26,.68,.24),.13),box(p-vec3(-.66,-.12,0.),vec3(.26,.86,.24),.13)));}`,
/*11*/`{ // صاروخ
  float d=ell(p-vec3(0.,.12,0.),vec3(.40,1.02,.40));d=smax(d,-(p.y+.62),.08);
  float a=atan(p.z,p.x),s=2.0944;a=mod(a+.52+s*.5,s)-s*.5;vec3 q=vec3(length(p.xz)*cos(a),p.y,length(p.xz)*sin(a));
  float f=ell(q-vec3(.46,-.58,0.),vec3(.26,.40,.075));f=smax(f,-(p.y+.92),.05);
  d=smin(d,f,.08);
  d=smin(d,cyl(p-vec3(0.,-.72,0.),.22,.10,.04),.05);
  d=smin(d,tor(p-vec3(0.,.36,.37),.155,.045),.03);
  return smax(d,-(length(p-vec3(0.,.36,.46))-.14),.03);}`,
/*12*/`{float b=ell(p-vec3(0.,.50,0.),vec3(.62,.86,.62));b=smax(b,p.y-.66,.05);
 b=smax(b,-ell(p-vec3(0.,.62,0.),vec3(.50,.66,.50)),.05);
 vec3 h=vec3(abs(p.x)-.66,p.y-.30,p.z);
 b=smin(b,tor(h,.23,.068),.05);
 b=smin(b,cap(p,vec3(0.,-.34,0.),vec3(0.,-.70,0.),.10),.16);
 b=smin(b,cyl(p-vec3(0.,-.90,0.),.42,.12,.05),.05);
 return smin(b,length(p-vec3(0.,-.52,0.))-.15,.05);}`];
const bake=i=>LIB+'float S(vec3 p)'+SHP[i]+`\nvoid main(){vec3 p=vec3(gl_FragCoord.xy,uZz)*${(2*R/N).toFixed(8)}-${R.toFixed(4)};O=vec4(S(p)*uEn.x+uEn.y,0.,0.,1.);}`;
/* الرسم */
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
uniform vec2 uRes,uOff,uDe;uniform float uT,uKn,uRg,uBk,uZ,uNight,uSp,uLd,uTwo;uniform mat3 uRot;uniform vec3 uW,uSq,uCol;uniform int uO;uniform vec4 uDent;uniform sampler3D uA,uB,uC;uniform sampler2D uTx,uDt;
out vec4 O;
const float G=-1.02;
float wob(vec3 p){return sin(p.x*3.1+1.3*sin(p.y*2.7+.4))*sin(p.y*3.4+1.1*sin(p.z*3.1))+.6*sin(p.z*3.7+1.7*sin(p.x*2.9+1.))*sin(p.y*2.3+.7);}
vec3 loc(vec3 p){p.y-=G;p/=uSq;p.y+=G;return uRot*p;}
float map(vec3 w){
 vec3 p=loc(w),c=clamp(p,-1.235,1.235),u=c*.4+.5;float d=0.;
 if(uW.x>.001)d+=uW.x*textureLod(uA,u,0.).r;
 if(uW.y>.001)d+=uW.y*textureLod(uB,u,0.).r;
 if(uW.z>.001)d+=uW.z*textureLod(uC,u,0.).r;
 d=d*uDe.x+uDe.y+length(p-c);
 if(uSp>.01)d=(d-uSp*textureLod(uTx,vec2(p.z>0.?p.x:-p.x,p.y)*.5+.5,0.).r*.05*smoothstep(.06,.12,abs(p.z)))*(1.-.28*uSp);
 d+=wob(p*1.7)*(.016*uRg+.07*uKn);
 vec3 q=p-uDent.xyz;float s=dot(q,q);d+=uDent.w*(exp(-s*19.)-.26*exp(-s*4.));
 return d*min(uSq.x,min(uSq.y,uSq.z));}
float hgt(vec3 q,vec3 w){return dot(w,vec3(textureLod(uDt,q.yz*.5,uLd).r,textureLod(uDt,q.zx*.5+.37,uLd).r,textureLod(uDt,q.xy*.5+.71,uLd).r));}
// uO دايمًا صفر: بيمنع المترجم يفرد اللفّات
vec3 tet(int i){return .5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);}
vec3 nor(vec3 p){vec3 n=vec3(0.);for(int i=uO;i<4;i++){vec3 e=tet(i);n+=e*map(p+.016*e);}n=normalize(n);
 vec3 w=abs(uRot*n);w*=w*w;w/=w.x+w.y+w.z;vec3 b=vec3(0.);for(int i=uO;i<4;i++){vec3 e=tet(i);b+=e*hgt(loc(p+.0032*e),w);}
 b-=n*dot(b,n);return normalize(n+b*(.85+.55*uRg)*(1.-.45*uBk)*mix(1.,.45,uSp));}
float shadow(vec3 p,vec3 l){float r=1.,t=.05;for(int i=uO;i<20;i++){float h=map(p+l*t);r=min(r,9.*h/t);t+=clamp(h,.045,.22);if(r<.01||t>3.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=uO+1;i<5;i++){float h=.055*float(i);o+=(h-map(p+n*h))*s;s*=.72;}return clamp(1.-1.9*o,0.,1.);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y)*uZ-uOff;
 vec3 ro=vec3(0.,.80,5.0),ta=vec3(0.,-.04,0.),w=normalize(ta-ro),u=normalize(cross(w,vec3(0.,1.,0.))),v=cross(u,w);
 vec3 rd=normalize(uv.x*u+uv.y*v+2.05*w);
 vec3 L=normalize(vec3(.58,1.,.62));
 float px=uZ/min(uRes.x,uRes.y)/2.05,t=0.,mn=1e3,tm=0.;bool hit=false;
 float b=dot(ro,rd),c=dot(ro,ro)-2.35,q=b*b-c;
 if(q>0.){q=sqrt(q);t=max(-b-q,0.);float far=-b+q,sf=abs(uDent.w)>.01?.5:.86;
  for(int i=uO;i<140;i++){float d=map(ro+rd*t);if(d<.0009*t){hit=true;mn=0.;tm=t;break;}if(d/t<mn){mn=d/t;tm=t;}t+=d*sf;if(t>far)break;}}
 float al=hit?1.:1.-smoothstep(0.,px*1.4,mn);
 vec4 col=vec4(0.);
 float tg=(G-ro.y)/rd.y;
 // لفّتين: الورقة أول، وبعدها الطينة فوقها
 for(int i=uO;i<2;i++){
  bool ob=i==1;if(ob?al<=0.:(al>=1.||tg<=0.))continue;
  vec3 p=ro+rd*(ob?tm:tg),n=vec3(0.,1.,0.);float f=1.;
  if(ob)n=nor(p);else{f=smoothstep(2.5,.9,length(p.xz));if(f<=0.)continue;}
  float sh=shadow(p+n*(ob?.014:.006),L),oc=ao(p,n);
  if(!ob){vec2 eg=abs(gl_FragCoord.xy/uRes*2.-1.);float a=clamp((1.-sh)*.30+(1.-oc)*.46,0.,.62)*f*mix(1.,1.5,uNight)*smoothstep(1.,.78,max(eg.x,eg.y));
   col=vec4(mix(vec3(.29,.13,.06),vec3(.02,.008,.004),uNight)*a,a);continue;}
  float df=dot(n,L),wr=max((df+.28)/1.28,0.)*mix(.42,1.,sh);
  vec3 H=normalize(L-rd);float nh=max(dot(n,H),0.),sp=pow(nh,14.)*.10+pow(nh,70.)*.55*uBk;
  float fr=pow(1.-max(dot(n,-rd),0.),4.);
  vec3 qo=loc(p),al2=uCol*(1.+.10*wob(qo*2.1)+.05*wob(qo*11.));
  al2*=mix(1.,qo.x<0.?1.12:.84,uTwo);
  vec3 sky=mix(vec3(.62,.55,.50),vec3(.20,.15,.13),uNight),gr=mix(vec3(.62,.44,.33),vec3(.16,.08,.05),uNight);
  vec3 li=vec3(1.46,1.30,1.12)*wr+mix(gr,sky,n.y*.5+.5)*oc*.66;
  vec3 k=al2*li+vec3(1.,.93,.85)*(sp*sh+fr*.10*oc);
  k*=mix(vec3(1.),vec3(.78,.52,.42),(1.-oc)*.55);
  k=k/(1.+.22*k);k=pow(clamp(k,0.,1.),vec3(.4545));
  col=vec4(k*al+col.rgb*(1.-al),al+col.a*(1.-al));}
 O=col;}`;
let gl,cv,pr,U={},tex,dt2,host=null,ok=false,ready=false,raf=0,last=0,q=.75,seen=true,lazy=false,act=0;
const s={a:0,b:0,m:0,c:0,n:0,k:1,yaw:0,pit:0,vy:0,vp:0,sq:0,vs:0,dent:[0,0,0,0],dv:0,down:false,px:0,py:0,hx:0,hy:0,rg:1,rgT:1,bk:0,bkT:0,t:0,z:1.3,zT:1.3,ox:0,oy:0,oxT:0,oyT:0,night:0,tw:null,drv:null,kick:0};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('still');
function sealTex(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.translate(512,512);x.strokeStyle=x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.filter='blur(3px)';
 x.lineWidth=26;x.beginPath();x.arc(0,0,442,0,7);x.stroke();x.lineWidth=9;x.setLineDash([22,18]);x.beginPath();x.arc(0,0,398,0,7);x.stroke();x.setLineDash([]);
 x.font='800 172px Alexandria,Arial';x.fillText('START',0,-150);x.font='800 190px Alexandria,Arial';x.fillText('CAP',0,30);
 x.font='700 118px Marhey,Alexandria,Tahoma';x.direction='rtl';x.fillText('ستارت كاب',0,212);return c}
function upTex(){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sealTex());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
/* بصمات أصابع وخدوش، كصورة بتتكرّر */
function skin(){const n=512,d=new Uint8Array(n*n),P=[[.14,.18,.4],[.55,.10,1.9],[.85,.36,.9],[.34,.47,2.6],[.68,.63,.2],[.10,.72,1.4],[.42,.86,2.1],[.90,.88,2.9]],w=x=>x-Math.round(x),T=6.2832;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n;let h=Math.sin(T*(9*u+5*v)+2.2*Math.sin(T*(3*v-u)))*.16+Math.sin(T*(23*u-14*v)+2.6*Math.sin(T*(4*u+3*v)))*.13+Math.sin(T*(47*u+33*v)+3*Math.sin(T*(7*v-3*u)))*.08;
  for(const p of P){const a=w(u-p[0]),b=w(v-p[1]),l=a*a+b*b;if(l>.0176)continue;const m=Math.min(1,(.133-Math.sqrt(l))/.075),c=Math.cos(p[2]),s=Math.sin(p[2]),X=a*c+b*s,Y=(b*c-a*s)*.7+.02;h=h*(1-m*.4)+m*.62*Math.sin(Math.hypot(X,Y)*245+1.5*Math.sin(Y*34)+X*22)}
  d[y*n+x]=Math.max(0,Math.min(255,128+h*112))}
 dt2=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,dt2);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}
let par=null,fmt=null,fb,V=[],gen=0;
/* برنامج بيتجهّز بالخلفية: الصفحة بتضل شغّالة */
function prog3(fs,done){const g=gen,sh=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);return o},p=gl.createProgram(),v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
 const poll=()=>{if(g!==gen||gl.isContextLost())return;if(par&&!gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR))return void setTimeout(poll,16);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn('clay',gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p));return done(null)}done(p)};setTimeout(poll,par?8:40)}
function kill(){ok=false;cv.remove();document.documentElement.classList.add('noclay')}
/* حساب شكل وتخزينه بمكعّب */
function vol(i){if(V[i])return V[i]===1?null:V[i];V[i]=1;prog3(bake(i),p=>{if(!p)return kill();
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,1,fmt[0],N,N,N);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_3D,k,v);
  gl.useProgram(p);gl.uniform2f(gl.getUniformLocation(p,'uEn'),fmt[1],fmt[2]);const z=gl.getUniformLocation(p,'uZz');gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,N,N);
  for(let k=0;k<N;k++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,k);gl.uniform1f(z,k+.5);gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteProgram(p);V[i]=t;wake();if(ready)rest()});return null}
/* الأشكال الباقية بتجهز ورا بعض بهدوء */
function rest(){if(V.some?.(v=>v===1))return;for(let i=0;i<13;i++)if(!V[i])return void setTimeout(()=>{if(ok&&!V[i])vol(i)},30)}
function setup(){gen++;ready=false;V=[];fen=null;L0=null;t1=0;const t0=performance.now();par=gl.getExtension('KHR_parallel_shader_compile');fb=gl.createFramebuffer();
 const fl=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');fmt=fl?[gl.R16F,1,0]:[gl.RGB10_A2,.35,.5]; // إذا الجهاز ما بدعم أرقام عشرية: 10 بت
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 tex=gl.createTexture();upTex();skin();
 prog3(FS,p=>{if(!p)return kill();pr=p;for(const n of['uRes','uOff','uDe','uT','uKn','uRg','uBk','uZ','uNight','uSp','uLd','uTwo','uRot','uW','uO','uDent','uSq','uCol','uA','uB','uC','uTx','uDt'])U[n]=gl.getUniformLocation(p,n);
  ready=true;s.ms=Math.round(performance.now()-t0);s.sq=-.22;s.vs=2;wake()});
 vol(s.a);if(s.b!==s.a)vol(s.b)}
function init(){
 cv=document.createElement('canvas');cv.className='clay';cv.setAttribute('aria-hidden','true');
 try{gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!gl)throw 0;ok=true;setup()}catch(e){if(e)console.warn('clay',e);document.documentElement.classList.add('noclay');return false}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});
 cv.addEventListener('webglcontextrestored',()=>{ok=true;setup()});
 document.fonts?.ready.then(()=>{if(ok){upTex();wake()}});
 cv.addEventListener('pointerdown',e=>{s.down=true;s.px=e.clientX;s.py=e.clientY;s.moved=0;press(e);cv.dispatchEvent(new CustomEvent('squish',{bubbles:true}));wake()});
 addEventListener('pointermove',e=>{if(host&&e.pointerType==='mouse'){s.hx=e.clientX/innerWidth*2-1;s.hy=e.clientY/innerHeight*2-1}
  if(!s.down)return;const dx=e.clientX-s.px,dy=e.clientY-s.py;s.px=e.clientX;s.py=e.clientY;s.moved+=Math.abs(dx)+Math.abs(dy);s.vy=dx*.011;s.vp=dy*.006;s.yaw+=s.vy;s.pit+=s.vp;wake()});
 for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{s.down=false});
 for(const n of['pointermove','pointerdown','keydown','wheel','touchmove'])addEventListener(n,alive,{passive:true});act=performance.now();
 new IntersectionObserver(l=>{seen=l[l.length-1].isIntersecting;if(seen)wake()}).observe(cv);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
 new ResizeObserver(()=>wake()).observe(cv);
 return true}
function rot(){const y=s.yaw+s.idle,p=s.pit,cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p);
 // معكوس الدوران، لأنه بنحوّل النقطة لفضاء الشكل (أعمدة)
 return[cy,sy*sp,sy*cp, 0,cp,-sp, -sy,cy*sp,cy*cp]}
function press(e){const r=cv.getBoundingClientRect(),m=Math.min(r.width,r.height);let x=((e.clientX-r.left-r.width/2)/m)*s.z-s.ox,y=(-(e.clientY-r.top-r.height/2)/m)*s.z-s.oy;
 // تقاطع تقريبي مع كرة
 x*=2.42;y*=2.42;const R=.88,l=Math.hypot(x,y);if(l>1.25)return;const k=l>R*.96?R*.96/l:1;x*=k;y*=k;const z=Math.sqrt(R*R-x*x-y*y),M=rot();
 s.dent[0]=M[0]*x+M[3]*y+M[6]*z;s.dent[1]=M[1]*x+M[4]*y+M[7]*z;s.dent[2]=M[2]*x+M[5]*y+M[8]*z}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function step(dt,rl=dt){
 s.t+=dt;const still=calm();
 s.idle=still?.28:Math.sin(s.t*.55)*.42+(s.a===6?0:.12);
 s.idle+=s.hx*-.0+(still?0:s.hx*.16);
 if(!s.down){s.yaw+=s.vy*dt*60;s.pit+=s.vp*dt*60;s.vy*=Math.exp(-dt*2.6);s.vp*=Math.exp(-dt*5);
  const T=Math.round(s.yaw/(2*Math.PI))*2*Math.PI;if(Math.abs(s.vy)<.02)s.yaw+=(T-s.yaw)*(1-Math.exp(-dt*1.6));s.pit+=((still?0:s.hy*-.05)-s.pit)*(1-Math.exp(-dt*3))}
 s.pit=Math.max(-.75,Math.min(.75,s.pit));
 // الغمزة: نابض
 const tgt=s.down?.36:0,k=s.down?90:70,c=s.down?14:7;s.dv+=((tgt-s.dent[3])*k-s.dv*c)*dt;s.dent[3]+=s.dv*dt;
 s.vs+=(-s.sq*170-s.vs*9)*dt;s.sq+=s.vs*dt;
 for(const[a,b,r]of[['rg','rgT',3],['bk','bkT',2.5],['z','zT',4],['ox','oxT',4],['oy','oyT',4]])s[a]+=(s[b]-s[a])*(1-Math.exp(-dt*r));
 if(s.tw){s.tw.t+=rl/s.tw.d;const p=Math.min(s.tw.t,1);s.m=ease(p);if(p>=1){s.a=s.b;s.m=0;s.tw=null;s.vs+=1.5}}
 if(s.drv){const d=s.drv();if(d){s.a=ID[d[0]];s.b=ID[d[1]];s.m=d[2];s.c=ID[d[3]]??0;s.n=d[4]||0;s.k=d[3]?.3:1}}}
let L0=null;
function draw(){if(!ready)return;
 // إذا شكل لسا ما جهز، بنضل على آخر حالة جاهزة
 let A=s.a,B=s.b,C=s.c,m=s.m,n=s.n;const wa=(1-m)*(1-n),wb=m*(1-n);if(wa<=.001)A=wb>.001?B:C;if(wb<=.001)B=A;if(n<=.001)C=A;
 if(![A,B,C].every(vol)){[A,B,C].forEach(vol);if(!L0)return;[A,B,C,m,n]=L0}else{if(!L0)cv.animate?.([{opacity:0},{opacity:1}],{duration:calm()?0:320});L0=[A,B,C,m,n]}
 const r=cv.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,1.75)*q,w=Math.max(2,Math.round(r.width*dp)),h=Math.max(2,Math.round(r.height*dp));if(r.width<2)return;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const x=(1-m)*(1-n),y=m*(1-n),is=k=>(A===k?x:0)+(B===k?y:0)+(C===k?n:0),mi=Math.min(w,h),d=s.dent;
 gl.useProgram(pr);gl.viewport(0,0,w,h);[A,B,C].forEach((k,j)=>{gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_3D,V[k])});gl.uniform1i(U.uA,0);gl.uniform1i(U.uB,1);gl.uniform1i(U.uC,2);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(U.uTx,3);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,dt2);gl.uniform1i(U.uDt,4);
 gl.uniform2f(U.uRes,w,h);gl.uniform2f(U.uOff,s.ox,s.oy);gl.uniform2f(U.uDe,1/fmt[1],-fmt[2]/fmt[1]);gl.uniform1f(U.uT,s.t);gl.uniform1f(U.uKn,Math.max(m*(1-m)*s.k,n*(1-n))*4);gl.uniform1f(U.uRg,s.rg);gl.uniform1f(U.uBk,s.bk);gl.uniform1f(U.uZ,s.z);gl.uniform1f(U.uNight,s.night);
 gl.uniform1f(U.uSp,is(6));gl.uniform1f(U.uTwo,Math.max(0,Math.min(1,(is(4)-.4)*2)));gl.uniform1f(U.uLd,Math.max(0,Math.log2(s.z/mi/2.05*4.6*256)));gl.uniform3f(U.uW,x,y,n);gl.uniform1i(U.uO,0);
 gl.uniformMatrix3fv(U.uRot,false,rot());gl.uniform4f(U.uDent,d[0],d[1],d[2],d[3]);
 const sy=1+s.sq,sx=1/Math.sqrt(Math.max(.4,sy));gl.uniform3f(U.uSq,sx,sy,sx);gl.uniform3f(U.uCol,.455,.118,.047);
 gl.drawArrays(gl.TRIANGLES,0,3);if(!draw.f){draw.f=1;rest()}}
function busy(){return s.down||s.tw||s.drv||Math.abs(s.vy)>.001||Math.abs(s.dent[3])>.002||Math.abs(s.sq)>.002||Math.abs(s.vs)>.01||Math.abs(s.rg-s.rgT)>.01||Math.abs(s.z-s.zT)>.004||Math.abs(s.ox-s.oxT)>.003||Math.abs(s.oy-s.oyT)>.003}
let fen=null,bad=0,good=0,t1=0;
/* قديش كرت الشاشة مرتاح: بنحط علامة بعد كل رسمة، وبنشوف إذا خلصت قبل الإطار الجاي */
function gauge(real,idle){if(!t1)t1=performance.now();let g=0;
 if(fen){const r=gl.clientWaitSync(fen.o,0,0);if(r===gl.ALREADY_SIGNALED||r===gl.CONDITION_SATISFIED){g=fen.f;gl.deleteSync(fen.o);fen=null}else{fen.f++;g=fen.f}}
 if(performance.now()-t1<1200)return;const foc=document.hasFocus(),late=foc&&real>(idle?75:40);
 if(g>=2||late){good=0;if(++bad>=4){bad=0;if(q>.4)q=Math.max(.4,q*(g>3||real>120?.62:.86));else lazy=true}}
 else{bad=0;if(++good>=5){good=0;lazy=false;if(q<1)q=Math.min(1,q*1.08)}}}
function loop(n){raf=0;if(!ready||!ok||!host||!seen||document.hidden)return;
 const rl=Math.max(0,Math.min((n-last)/1000,.4)),dt=Math.min(rl,.05),idle=!busy();
 if(idle&&n-last<30){raf=requestAnimationFrame(loop);return} // خمول: 30 إطار بكفّي
 const real=loop.p?n-loop.p:0;loop.p=n;last=n;if(real)gauge(real,idle);step(dt,rl);draw();if(!fen)fen={o:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),f:0};gl.flush();
 // بدون حركة: بنوقف الرسم عشان البطارية. أول لمسة بترجّعه
 if(idle&&(calm()||lazy||n-act>25000)&&(q>=.99||lazy||calm())){loop.p=0;return}
 raf=requestAnimationFrame(loop)}
function wake(){if(!raf&&ready&&ok&&host){last=performance.now()-16;loop.p=0;raf=requestAnimationFrame(loop)}}
const alive=()=>{const t=performance.now(),z=t-act>25000;act=t;if(z||!raf)wake()};
return{
 ID,get q(){return q},get el(){return cv},get ok(){return ok},get ready(){return ready},has:i=>!!V[i]&&V[i]!==1,s,
 init,wake,draw,step,
 mount(el,o={}){if(!cv&&!init())return false;const nw=host!==el;if(nw){host=el;el.append(cv)}s.zT=o.zoom??1.3;s.oxT=o.x??0;s.oyT=o.y??0;if(nw||o.snap){s.z=s.zT;s.ox=s.oxT;s.oy=s.oyT}s.drv=o.drive||null;wake();return true},
 to(n,d=1){const i=ID[n]??0;if(s.drv){if(s.n>.5)s.a=s.b=s.c;else if(s.m>.5)s.a=s.b;s.m=s.n=0;s.k=1}s.drv=null;if((s.tw?s.b:s.a)===i)return;if(s.m>.5){s.a=s.b}s.b=i;s.m=0;s.tw={t:0,d:calm()?.01:d};wake()},
 state(rough,bake){s.rgT=rough;s.bkT=bake;wake()},
 hop(v=2.4){if(!calm()){s.vs+=v;wake()}},
 spin(v=.3){if(!calm()){s.vy=v;wake()}},
 night(v){s.night=v?1:0;wake()},
 off(){host=null}
}})();

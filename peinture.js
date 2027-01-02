// Le jardin est dessiné par la carte graphique. Les images y sont envoyées une seule fois,
// puis chaque vue ne coûte que quelques centaines de rectangles.
// L'objet reprend les commandes d'un contexte 2D utilisées par le vent, l'eau et les animaux.
function creerPeinture(clair){
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl2',{alpha:clair,antialias:false,depth:false,stencil:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true})
if(!gl)return null
const {PI,sin,cos,hypot,min,max,abs,ceil}=Math,TOTAL=4096,OCTETS=24
const sommets=new ArrayBuffer(TOTAL*4*OCTETS),F=new Float32Array(sommets),C=new Uint8Array(sommets)
const VS=`#version 300 es
layout(location=0) in vec2 p;layout(location=1) in vec2 q;layout(location=2) in float k;layout(location=3) in vec4 c;
uniform vec4 vue;out vec2 uv;out vec2 lieu;flat out int genre;out vec4 teinte;
void main(){uv=q;lieu=p;genre=int(k+.5);teinte=c;gl_Position=vec4(p*vue.xy+vue.zw,0.,1.);}`
const FS=`precision highp float;
in vec2 uv;in vec2 lieu;flat in int genre;in vec4 teinte;out vec4 sortie;
uniform sampler2D image;
#ifdef MASQUE
uniform sampler2D masque;uniform vec4 boite;
#endif
#if defined(EAU)||defined(COURANT)||defined(ONDE)||defined(JET)
uniform vec4 phase;uniform vec4 phase2;uniform vec3 force;
#endif
#ifdef BAIN
uniform sampler2D champ;uniform vec4 phase;uniform vec4 phase2;uniform vec3 force;
float hasard(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float grumeaux(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hasard(i),hasard(i+vec2(1,0)),f.x),mix(hasard(i+vec2(0,1)),hasard(i+1.),f.x),f.y);}
#endif
#ifdef JET
float grain(vec2 p){p=fract(mod(p,vec2(89.,61.))*vec2(.1234,.4562));p+=dot(p,p+45.32);return fract(p.x*p.y*13.7);}
float brin(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);}
#endif
void main(){
#ifdef COURANT
 // Repère du courant : uv.x suit la rivière vers l'aval, uv.y va d'une rive à l'autre.
 float s=uv.x,d=uv.y,t=phase.x,a=s-30.*t,n=d+2.4*sin(s*.031)+1.2*sin(a*.05);
 float z=sin(a*.13)+.6*sin(a*.071+d*.13)+sin(n*.31+a*.045+.6*sin(t*.6))+.7*sin((a+n*1.7)*.10)+.6*sin((a-n*1.9)*.143);
 float l=(1./(1.+z*z*22.)+.12*z)*.17;
 vec4 x=l>0.?vec4(.965,1.,.94,1.)*l:vec4(.016,.251,.255,1.)*(-l*1.6);
 // Filets clairs, chacun dans son couloir, tous emportés vers l'aval.
 for(int i=0;i<2;i++){
  float g=float(i),y=n/(6.5+2.5*g)+.5*g,c=floor(y),h=fract(sin(c*12.99+g*47.1)*4375.85);
  float q=(s-(33.+15.*h+9.*g)*t)/(95.+35.*g)+h*9.,k=floor(q),f=q-k,e=fract(sin(k*7.13+c*31.7+g*5.)*9143.7);
  float w=clamp((f-.18*e)/(.34+.3*e),0.,1.),b=.16*sin(3.1416*w)*w,o=abs(y-c-.5),r=max(fwidth(n)/(6.5+2.5*g),1e-3);
  float m=e>.42?min(1.,b/r)*(1.-smoothstep(max(0.,b-r*.7),b+r*.9,o)):0.;
  x+=vec4(1.,1.,.97,1.)*m*(.62-.2*g)*(1.-x.a);
 }
 x*=teinte.a;
#elif defined(JET)
 // Une lame d'eau qui tombe. uv.x est le temps de chute : le motif voyage avec l'eau et s'étire en accélérant.
 float v=uv.y,p=uv.x,a=p-phase.x,c=v+.10*sin(a*4.1)+.05*sin(a*9.7+2.);
 float n1=brin(vec2(c*2.3+9.,a*4.2)),n2=brin(vec2(c*5.2+31.,a*6.5)),n3=brin(vec2(c*11.+57.,a*9.)),h=.46*n1+.32*n2+.22*n3;
 vec3 x3=mix(vec3(.27,.39,.47),vec3(.60,.73,.80),smoothstep(.26,.50,h));
 x3=mix(x3,vec3(.95,.985,1.),smoothstep(.50,.74,h+.10*p*p));
 // Le bord de la lame accroche la lumière ; en bas, l'air s'y mêle et la blanchit.
 x3=mix(x3,vec3(.93,.975,1.),.55*smoothstep(.50,.86,abs(v))*(.55+.45*n2));
 x3=mix(x3,vec3(.93,.97,1.),.60*smoothstep(.55,1.,p));
 // À la lèvre, l'eau sort de l'ombre de la pierre.
 x3*=mix(vec3(.20,.25,.30),vec3(1.),smoothstep(.0,.26,p));
 float bord=.90-.17*brin(vec2(v>0.?4.5:11.5,a*5.))*(.35+.65*p),al=1.-smoothstep(bord-.24,bord+.04,abs(v));
 al*=(.80+.18*smoothstep(.3,.6,h))*smoothstep(0.,.07,p)*(1.-.85*smoothstep(.90,1.,p));
 vec4 x=vec4(x3,1.)*al*teinte.a;
#elif defined(ONDE)
 // L'image peinte de l'eau, vue à travers une surface qui bouge. Près des berges, elle se calme.
 vec2 o=(lieu-boite.xy)*force.z;float t=phase.x,a=force.x,loin=.55+.6*o.y/force.y;
 float cote=texture(masque,(lieu-boite.xy)/boite.zw).r;
 float p1=o.y*.31/loin-1.25*t+1.1*sin(o.x*.043+.37*t),p2=o.y*.57/loin+o.x*.052+1.9*t,p3=o.x*.094-o.y*.17+1.05*t,p4=o.x*.21+o.y*.83/loin-3.1*t;
 vec2 d=vec2(2.3*sin(p1)+1.25*sin(p2)+.45*(a-.6)*sin(p4),.75*sin(p3)+.4*sin(p2*.8+o.x*.06))*loin*a*cote;
 vec4 x=texture(image,uv+d*phase2.xy);
 float pente=(.6*cos(p1)+.4*cos(p2)+.22*sin(p3))*cote*min(1.,a*2.);
 float l=dot(x.rgb,vec3(.3,.55,.15));
 x.rgb*=1.+.17*pente;
 // Petits éclats là où le ciel se reflète.
 float e=smoothstep(.62,1.,sin(o.y*1.35/loin+1.3*sin(o.x*.05+.5*t)-1.7*t)*sin(o.x*.17+2.6*sin(o.y*.37+.6*t)+.9*t)*.62+.42*pente);
 x.rgb+=vec3(.80,.93,1.)*e*(.03+.5*l)*cote*min(1.,a);
 x.rgb=min(x.rgb,vec3(1.));x=vec4(x.rgb,1.)*teinte.a;
#elif defined(BAIN)
 // Le bain : pente de l'onde calculée, plus les rides du vent. Tout le reste en découle.
 vec2 o=(lieu-boite.xy)*force.z,q=o/vec2(force.y,phase.w);float t=phase.x,w=force.x;
 vec4 f=texture(champ,q),M=texture(masque,q);
 float loin=.62+.55*q.y,calme=M.g;
 vec2 n=(f.rg-.502)*2.,k1=vec2(.046,.19),k2=vec2(.088,-.15),k3=vec2(.15,.31),k4=vec2(-.06,.43);
 vec2 O=o/loin;
 n+=w*calme*(k1*1.05*cos(dot(k1,O)-1.35*t)+k2*.9*cos(dot(k2,O)-1.7*t+1.3*sin(O.x*.021))+k3*.42*cos(dot(k3,O)-2.5*t+sin(O.y*.05))+k4*.30*cos(dot(k4,O)+2.9*t+1.7*sin(O.x*.033-.4*t)))*.95;
 // Réfraction : la pierre du fond et les reflets se déplacent avec la pente, davantage là où c'est profond.
 vec2 d=n*vec2(15.,9.)*loin*(.30+.70*M.r);d.y=min(d.y,264.-o.y);
 d*=smoothstep(.55,1.,min(M.a,texture(masque,q+d*1.5/vec2(force.y,phase.w)).a));
 vec4 x=texture(image,uv+d*phase2.xy);
 // Une crête concentre la lumière sur le fond, un creux l'étale.
 x.rgb*=1.+clamp((f.b-.502)*1.5,-.20,.45)*(.35+.65*M.r);
 x.rgb*=1.+clamp(.62*n.y+.22*n.x,-.30,.34)*(.4+.6*M.r);
 float ciel=smoothstep(.16,.62,n.y*1.05-.35*n.x);
 x.rgb+=vec3(.36,.58,.66)*ciel*.20*(.3+.7*M.r);
 // Chaque lampe ne brille que sur les facettes tournées vers elle.
 for(int i=0;i<3;i++){
  vec2 L=i==0?vec2(-13.,818.):i==1?vec2(1020.,408.):vec2(618.,-70.);float g=i==0?phase2.z*.35:i==1?phase2.w:1.15;
  vec2 r=(L-o)/vec2(330.,250.),b=n-vec2(r.x*.42,r.y*.20);
  x.rgb+=vec3(1.,.60,.22)*exp(-dot(b,b)*60.)*g*.52/(1.+2.6*dot(r,r));
 }
 // Écume : des bulles fines qui s'effilochent.
 float e=f.a*1.35-.55*grumeaux(o*vec2(.28,.5)+n*3.)-.35*grumeaux(o*vec2(.75,1.3)-t*.35);
 x.rgb=mix(x.rgb,vec3(.80,.91,.94),.62*smoothstep(.0,.75,e));
 x=vec4(min(x.rgb,vec3(1.)),1.)*M.a;
#elif defined(EAU)
 vec2 o=(lieu-boite.xy)*force.z;float u=o.x,v=o.y,h=force.y;
 float B=sin(v*.241+phase.z)+.64*sin(.47*v+phase.w),K=sin((u+v)*.128+phase2.x),D=sin(.202*(u+h-v)+phase2.y);
 float z=sin(u*.139+phase.x)+.58*sin(u*.27+phase.y)+B+K+.68*D,s=K-D+.35*B;
 float l=((1./(1.+z*z*24.)+.62/(1.+23.*s*s))+.14*(z+.6))*force.x;
 vec4 x=l>0.?vec4(.965,1.,.898,1.)*min(1.,l):vec4(.016,.251,.255,1.)*min(1.,-l*1.75);
#else
 vec4 x=teinte;
 if(genre==0)x*=texture(image,uv);
 else if(genre==1){float d=length(uv);x*=clamp((1.-d)/max(fwidth(d),1e-4)+.5,0.,1.);}
 else if(genre==2){float d=abs(uv.y);x*=clamp(uv.x+.5-d,0.,1.)-clamp(.5-uv.x-d,0.,1.);}
 else if(genre==3)x*=max(0.,1.-length(uv));
 else if(genre==5)x*=texture(image,uv).a;
 else if(genre==6){float a=smoothstep(.42,.86,texture(image,uv).a);if(a<.5)discard;x*=a;}
 else if(genre==7){float d=max(0.,1.-length(uv));x*=d*d*(1.5-.5*d);}
 else if(genre==8){float a=texture(image,uv).a;x=vec4(.93,.95,1.,1.)*smoothstep(teinte.r-.02,teinte.r+.13,a)*teinte.a;}
#endif
#ifdef MASQUE
 x*=texture(masque,(lieu-boite.xy)/boite.zw).a;
#endif
 sortie=x;
}`
let progs,tampon,textures,perdu=false
function programme(defs){
 const p=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,'#version 300 es\n'+defs+FS]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(p,s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s))
 }
 gl.linkProgram(p)
 const u={};for(const n of ['vue','image','masque','boite','phase','phase2','force','champ'])u[n]=gl.getUniformLocation(p,n)
 gl.useProgram(p);gl.uniform1i(u.image,0);if(u.masque)gl.uniform1i(u.masque,1)
 return {p,u}
}
function init(){
 progs=[programme(''),programme('#define MASQUE\n'),programme('#define MASQUE\n#define EAU\n'),programme('#define MASQUE\n#define COURANT\n'),programme('#define MASQUE\n#define ONDE\n'),null]
 textures=new WeakMap()
 const ordre=new Uint16Array(TOTAL*6)
 for(let i=0;i<TOTAL;i++)ordre.set([4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3],6*i)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ordre,gl.STATIC_DRAW)
 tampon=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,tampon)
 gl.vertexAttribPointer(0,2,gl.FLOAT,false,OCTETS,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,OCTETS,8)
 gl.vertexAttribPointer(2,1,gl.FLOAT,false,OCTETS,16);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,OCTETS,20)
 for(let i=0;i<4;i++)gl.enableVertexAttribArray(i)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
}
try{init()}catch(e){return null}
// Une image devient une texture. Les réductions intermédiaires évitent le scintillement.
function texture(img,reduire=true){
 const t=gl.createTexture()
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t)
 const bitmap=typeof ImageBitmap!=='undefined'&&img instanceof ImageBitmap
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!bitmap)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,reduire?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
 if(reduire)gl.generateMipmap(gl.TEXTURE_2D)
 liee=t
 return t
}
// Grande image gardée seulement dans la carte graphique : la copie en mémoire est libérée.
async function garder(im,reduire){
 const w=im.naturalWidth,h=im.naturalHeight,cote=min((navigator.deviceMemory||4)>=8?4096:3072,gl.getParameter(gl.MAX_TEXTURE_SIZE)),z=min(1,cote/max(w,h))
 let source=im
 try{source=await createImageBitmap(im,z<1?{resizeWidth:Math.round(w*z),resizeHeight:Math.round(h*z),resizeQuality:'medium',premultiplyAlpha:'premultiply'}:{premultiplyAlpha:'premultiply'})}catch(e){}
 refus();const tex=texture(source,reduire)
 if(source!==im)source.close()
 if(refus()){gl.deleteTexture(tex);if(liee===tex)liee=null;throw Error('image refusée')}
 return {tex,width:w,height:h,close(){gl.deleteTexture(tex);if(liee===tex)liee=null}}
}
// Vrai si la carte graphique a refusé la dernière image envoyée.
function refus(){let oui=false;for(let i=0;i<8;i++){const e=gl.getError();if(!e||e===gl.CONTEXT_LOST_WEBGL)break;oui=true}return oui}
function trouver(img){
 if(img.tex)return img.tex
 let t=textures.get(img);if(!t)textures.set(img,t=texture(img))
 return t
}
let n=0,liee=null,courante=null,prog=0,vue=[1,1,0,0],px=1
function vider(){
 if(!n)return
 gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(sommets,0,n*4*OCTETS),gl.STREAM_DRAW)
 if(courante&&courante!==liee){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,courante);liee=courante}
 gl.drawElements(gl.TRIANGLES,n*6,gl.UNSIGNED_SHORT,0);n=0
}
function coin(i,x,y,u,v,k,r,g,b,a){
 const f=i*6,c=i*OCTETS+20
 F[f]=x;F[f+1]=y;F[f+2]=u;F[f+3]=v;F[f+4]=k;C[c]=r;C[c+1]=g;C[c+2]=b;C[c+3]=a
}
function place(t){if(n>=TOTAL||t&&courante&&t!==courante)vider();if(t)courante=t;return n++*4}
// Couleurs prémultipliées, valeurs de 0 à 255.
const cache=new Map()
function couleur(s){
 let c=cache.get(s);if(c)return c
 if(s[0]==='#'){
  let h=s.slice(1);if(h.length<5)h=[...h].map(x=>x+x).join('')
  c=[0,2,4,6].map(i=>i<h.length?parseInt(h.slice(i,i+2),16):255);c[3]/=255
 }else{c=s.match(/[\d.]+/g).map(Number);if(c.length<4)c[3]=1}
 if(cache.size>400)cache.clear()
 cache.set(s,c);return c
}
const melange=(c,alpha)=>{const a=c[3]*alpha;return [c[0]*a,c[1]*a,c[2]*a,255*a]}
let e={a:1,b:0,c:0,d:1,x:0,y:0,alpha:1,fill:'#000',stroke:'#000',width:1,noir:false,clip:false},pile=[],chemin=[],sous=null,rond=null
const echelle=()=>Math.sqrt(abs(e.a*e.d-e.b*e.c))
const X=(x,y)=>e.a*x+e.c*y+e.x,Y=(x,y)=>e.b*x+e.d*y+e.y
function quad(t,k,x,y,w,h,u0,v0,u1,v1,c){
 const i=place(t),[r,g,b,a]=c
 coin(i,X(x,y),Y(x,y),u0,v0,k,r,g,b,a);coin(i+1,X(x+w,y),Y(x+w,y),u1,v0,k,r,g,b,a)
 coin(i+2,X(x+w,y+h),Y(x+w,y+h),u1,v1,k,r,g,b,a);coin(i+3,X(x,y+h),Y(x,y+h),u0,v1,k,r,g,b,a)
}
function pointer(x,y){(sous||(chemin.push(sous=[]),sous)).push(X(x,y),Y(x,y));sous.fx=x;sous.fy=y}
const c={gpu:true,canvas,texture,garder,
 get globalAlpha(){return e.alpha},set globalAlpha(v){if(v>=0&&v<=1)e.alpha=v},
 set fillStyle(v){e.fill=v},set strokeStyle(v){e.stroke=v},set lineWidth(v){if(v>0)e.width=v},
 set lineCap(v){},set imageSmoothingQuality(v){},set filter(v){e.noir=v==='brightness(0)'},
 save(){pile.push({...e})},
 restore(){const o=pile.pop();if(!o)return;const change=e.clip&&!o.clip;if(change)vider();e=o;if(change)pochoir()},
 rotate(r){const s=sin(r),k=cos(r),{a,b}=e;e.a=a*k+e.c*s;e.b=b*k+e.d*s;e.c=e.c*k-a*s;e.d=e.d*k-b*s},
 scale(x,y){e.a*=x;e.b*=x;e.c*=y;e.d*=y},
 clearRect(){},
 beginPath(){chemin=[];sous=null;rond=null},
 moveTo(x,y){sous=null;pointer(x,y)},lineTo(x,y){pointer(x,y)},
 quadraticCurveTo(a,b,x,y){const {fx,fy}=sous;for(let i=1;i<=10;i++){const t=i/10,s=1-t;pointer(s*s*fx+2*s*t*a+t*t*x,s*s*fy+2*s*t*b+t*t*y)}},
 bezierCurveTo(a,b,p,q,x,y){const {fx,fy}=sous;for(let i=1;i<=14;i++){const t=i/14,s=1-t;pointer(s*s*s*fx+3*s*s*t*a+3*s*t*t*p+t*t*t*x,s*s*s*fy+3*s*s*t*b+3*s*t*t*q+t*t*t*y)}},
 rect(x,y,w,h){sous=null;pointer(x,y);pointer(x+w,y);pointer(x+w,y+h);pointer(x,y+h);sous=null},
 ellipse(x,y,rx,ry,r,d,f){
  const plein=f-d>6.28
  if(plein&&!chemin.length)rond=[x,y,rx,ry,r]
  sous=null;const N=max(8,ceil(26*(f-d)/6.283)),k=cos(r),s=sin(r)
  for(let i=0;i<=N;i++){const t=d+(f-d)*i/N,u=rx*cos(t),v=ry*sin(t);pointer(x+u*k-v*s,y+u*s+v*k)}
  sous.boucle=plein
 },
 closePath(){},
 fill(){
  const k=melange(couleur(e.fill),e.alpha)
  if(rond&&chemin.length===1){
   const [x,y,rx,ry,r]=rond,z=echelle()*px,u=1+1/max(.2,rx*z),v=1+1/max(.2,ry*z)
   const o={...e};c.translate(x,y);c.rotate(r);quad(null,1,-rx*u,-ry*v,2*rx*u,2*ry*v,-u,-v,u,v,k);e=o;return
  }
  for(const s of chemin)for(let j=2;j+3<s.length;j+=2){
   const i=place(null);coin(i,s[0],s[1],0,0,4,...k);coin(i+1,s[j],s[j+1],0,0,4,...k);coin(i+2,s[j+2],s[j+3],0,0,4,...k);coin(i+3,s[j+2],s[j+3],0,0,4,...k)
  }
 },
 // Ruban continu : pas de recouvrement aux jonctions, donc pas de points plus foncés.
 stroke(){
  const demi=e.width*echelle()/2,h=demi*px,bord=demi+1/px,H=bord*px
  let teinte
  if(e.stroke.lineaire){
   const [x0,y0,x1,y1]=e.stroke.lineaire,ax=X(x0,y0),ay=Y(x0,y0),dx=X(x1,y1)-ax,dy=Y(x1,y1)-ay,l=dx*dx+dy*dy,arrets=e.stroke.arrets.map(([o,s])=>[o,melange(couleur(s),e.alpha)])
   teinte=(x,y)=>{const t=min(1,max(0,((x-ax)*dx+(y-ay)*dy)/l));let i=1;while(i<arrets.length-1&&arrets[i][0]<t)i++;const [a,p]=arrets[i-1],[b,q]=arrets[i],f=min(1,max(0,(t-a)/(b-a)));return p.map((v,j)=>v+(q[j]-v)*f)}
  }else{const k=melange(couleur(e.stroke),e.alpha);teinte=()=>k}
  for(const s of chemin){
   const N=s.length/2;if(N<2)continue
   let av
   for(let j=0;j<N;j++){
    const p=j?j-1:s.boucle?N-2:0,q=j<N-1?j+1:s.boucle?1:j
    let dx=s[2*q]-s[2*p],dy=s[2*q+1]-s[2*p+1];const l=hypot(dx,dy)||1;dx/=l;dy/=l
    const x=s[2*j],y=s[2*j+1],pt=[x-dy*bord,y+dx*bord,x+dy*bord,y-dx*bord,teinte(x,y)]
    if(av){const i=place(null);coin(i,av[0],av[1],h,H,2,...av[4]);coin(i+1,pt[0],pt[1],h,H,2,...pt[4]);coin(i+2,pt[2],pt[3],h,-H,2,...pt[4]);coin(i+3,av[2],av[3],h,-H,2,...av[4])}
    av=pt
   }
  }
 },
 fillRect(x,y,w,h){
  const f=e.fill
  if(f.lineaire){
   const [x0,,x1]=f.lineaire
   for(let j=1;j<f.arrets.length;j++){
    const [o,s]=f.arrets[j-1],[p,q]=f.arrets[j],a=melange(couleur(s),e.alpha),b=melange(couleur(q),e.alpha),l=x0+(x1-x0)*o,r=x0+(x1-x0)*p,i=place(null)
    coin(i,X(l,y),Y(l,y),0,0,4,...a);coin(i+1,X(r,y),Y(r,y),0,0,4,...b);coin(i+2,X(r,y+h),Y(r,y+h),0,0,4,...b);coin(i+3,X(l,y+h),Y(l,y+h),0,0,4,...a)
   }
  }else if(f.rayon){const [a,b,r]=f.rayon;quad(null,3,a-r,b-r,2*r,2*r,-1,-1,1,1,melange(couleur(f.arrets[0][1]),e.alpha))}
  else quad(null,4,x,y,w,h,0,0,0,0,melange(couleur(f),e.alpha))
 },
 createRadialGradient(x,y,r0,x1,y1,r){return {rayon:[x1,y1,r],arrets:[],addColorStop(o,s){this.arrets.push([o,s])}}},
 createLinearGradient(...p){return {lineaire:p,arrets:[],addColorStop(o,s){this.arrets.push([o,s])}}},
 drawImage(img,...z){
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height;if(!W)return
  if(z.length<8){const [x,y,w=W,h=H]=z;z=[0,0,W,H,x,y,w,h]}
  const a=255*e.alpha,l=e.noir?0:a
  quad(trouver(img),e.noir?5:0,z[4],z[5],z[6],z[7],z[0]/W,z[1]/H,(z[0]+z[2])/W,(z[1]+z[3])/H,[l,l,l,a])
 },
 // Une toile souple : l'image entière, posée sur des sommets qui bougent. l et h : taille de l'image dans le repère.
 tissu(img,mailles,p,u,l,h,[r,g,b,a]=[255,255,255,255]){
  const t=trouver(img)
  for(let i=0;i<mailles.length;i+=4){const n=place(t);for(let j=0;j<4;j++){const v=2*mailles[i+j];coin(n+j,X(p[v],p[v+1]),Y(p[v],p[v+1]),u[v]/l,u[v+1]/h,0,r,g,b,a)}}
 },
 // Ombre nette : la silhouette de l'élément, décalée à l'opposé de la lumière.
 encre:'#3d2413',
 ombres(oui){vider();passe=oui;if(oui){gl.stencilMask(255);gl.clear(gl.STENCIL_BUFFER_BIT)}pochoir()},
 ombre(img,z,dx,dy,alpha){
  const W=img.width,H=img.height,k=melange(couleur(c.encre),e.alpha*alpha),x=e.x,y=e.y,q=1254/800;e.x+=dx*q;e.y+=dy*q
  quad(trouver(img),6,z[4],z[5],z[6],z[7],z[0]/W,z[1]/H,(z[0]+z[2])/W,(z[1]+z[3])/H,k);e.x=x;e.y=y
 },
 // Découpe par pochoir, règle pair-impair.
 clip(){
  vider();gl.enable(gl.STENCIL_TEST);gl.stencilMask(128);gl.clear(gl.STENCIL_BUFFER_BIT)
  gl.colorMask(false,false,false,false);gl.stencilFunc(gl.ALWAYS,0,255);gl.stencilOp(gl.INVERT,gl.INVERT,gl.INVERT)
  for(const s of chemin)for(let j=2;j+3<s.length;j+=2){const i=place(null);coin(i,s[0],s[1],0,0,4,0,0,0,0);coin(i+1,s[j],s[j+1],0,0,4,0,0,0,0);coin(i+2,s[j+2],s[j+3],0,0,4,0,0,0,0);coin(i+3,s[j+2],s[j+3],0,0,4,0,0,0,0)}
  vider();gl.colorMask(true,true,true,true);e.clip=true;pochoir()
 },
 // Tout ce qui suit reste dans l'eau peinte, jusqu'à masquer(null).
 masquer(img,x,y,w,h){
  vider();choisir(img?1:0);if(!img)return
  const t=trouver(img);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.activeTexture(gl.TEXTURE0)
  const k=echelle();boite=[X(x,y),Y(x,y),w*k,h*k];gl.uniform4fv(progs[1].u.boite,boite)
 },
 eau(h,t,sens,amp){
  vider();choisir(2);const u=progs[2].u,tour=2*PI,k=echelle()
  gl.uniform4fv(u.boite,boite);gl.uniform4f(u.phase,1.47*t%tour,-.93*t%tour,-1.6*t*sens%tour,1.1*t%tour)
  gl.uniform4f(u.phase2,.92*t%tour,-1.37*t%tour,0,0);gl.uniform3f(u.force,amp/255,h,1/k)
  const i=place(null),[x,y,w,H]=boite;coin(i,x,y,0,0,4,0,0,0,0);coin(i+1,x+w,y,0,0,4,0,0,0,0);coin(i+2,x+w,y+H,0,0,4,0,0,0,0);coin(i+3,x,y+H,0,0,4,0,0,0,0)
  vider();choisir(1)
 },
 // Une image d'eau qui ondule, découpée par le masque en cours.
 onde(img,sx,sy,sw,sh,x,y,w,h,t,amp,o=1){
  vider();trouver(img);choisir(4);const u=progs[4].u,W=img.width,H=img.height
  gl.uniform4fv(u.boite,boite);gl.uniform4f(u.phase,t%3600,0,0,0);gl.uniform4f(u.phase2,sw/W/w,sh/H/h,0,0);gl.uniform3f(u.force,amp,h,1/echelle())
  quad(trouver(img),0,x,y,w,h,sx/W,sy/H,(sx+sw)/W,(sy+sh)/H,[255,255,255,255*o]);vider();choisir(1)
 },
 // Un morceau d'image, tourné et teinté. Opacité nulle : la couleur s'ajoute comme une lumière.
 teindre(img,sx,sy,sw,sh,x,y,w,h,a,[r,g,b,o],lumiere){
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height;if(!W)return
  const k=cos(a),s=sin(a),t=trouver(img),i=place(t),z=lumiere?1:o,co=[r*z,g*z,b*z,lumiere?0:255*o]
  ;[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].forEach(([u,v],j)=>{const p=u*w,q=v*h,m=x+p*k-q*s,n=y+p*s+q*k;coin(i+j,X(m,n),Y(m,n),(sx+(u+.5)*sw)/W,(sy+(v+.5)*sh)/H,0,...co)})
 },
 // Le soleil : ce qui est peint ici multiplie ce qu'il touche, la matière reste visible.
 eclairer(f){vider();gl.blendFunc(gl.DST_COLOR,gl.ONE);f();vider();gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)},
 nappe(f,x,y,w,h,[r,g,b],o){
  vider();const l=Math.max(2,Math.ceil(canvas.width/3)),H=Math.max(2,Math.ceil(canvas.height/3))
  if(!voile||voile.l!==l||voile.h!==H||!gl.isTexture(voile.t)){
   if(voile&&gl.isTexture(voile.t)){gl.deleteTexture(voile.t);gl.deleteFramebuffer(voile.f)}
   voile={l,h:H,t:gl.createTexture(),f:gl.createFramebuffer()};gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,voile.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,l,H)
   for(const [p,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v)
   gl.bindFramebuffer(gl.FRAMEBUFFER,voile.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,voile.t,0);liee=voile.t
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,voile.f);gl.viewport(0,0,l,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.MAX)
  courante=null;f();vider();gl.blendEquation(gl.FUNC_ADD);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height)
  // De l'espace du décor à celui de la toile ; le bord est adouci par quelques passes décalées
  const U=x=>(x*vue[0]+vue[2]+1)/2,V=y=>(y*vue[1]+vue[3]+1)/2,k=echelle(),q=2.1*k,n=6
  for(let i=0;i<n;i++){const a=i*6.2832/n+.4,d=i%2?q:q*.45,dx=d*cos(a),dy=d*sin(a),p=o/(n-i*o*.5),j=place(voile.t),z=[r*p,g*p,b*p,255*p]
   ;[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].forEach(([m,t],e)=>coin(j+e,X(m,t),Y(m,t),U(X(m,t)+dx),V(Y(m,t)+dy),5,...z))}
  vider();courante=null
 },
 // Lumière douce qui s'ajoute au décor.
 lueur(x,y,rx,ry,[r,g,b],o){quad(null,7,x-rx,y-ry,2*rx,2*ry,-1,-1,1,1,[r*o,g*o,b*o,0])},
 // Neige au sol : la carte dit où elle tient en premier.
 givre(img,x,y,w,h,niveau,o){quad(trouver(img),8,x,y,w,h,0,0,1,1,[255*(1-niveau),0,0,255*o])},
 // Le bain : l'image de l'eau vue à travers la surface calculée.
 bain(img,masque,champ,nx,ny,x,y,w,h,[u0,v0,uw,vh],t,vent,lampes){
  vider();progs[5]??=programme('#define MASQUE\n#define BAIN\n');prog=-1;choisir(5);const u=progs[5].u,k=echelle()
  const tm=trouver(masque);if(!surface||surface.gl!==gl||!gl.isTexture(surface.t)){surface={gl,t:gl.createTexture()};gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,surface.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,nx,ny);for(const [p,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v)}
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,surface.t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,nx,ny,gl.RGBA,gl.UNSIGNED_BYTE,champ)
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tm);gl.activeTexture(gl.TEXTURE0)
  gl.uniform1i(u.champ,2);gl.uniform4f(u.boite,X(x,y),Y(x,y),w*k,h*k);gl.uniform4f(u.phase,t%3600,0,0,h);gl.uniform4f(u.phase2,uw/w,vh/h,lampes[0],lampes[1]);gl.uniform3f(u.force,vent,w,1/k)
  quad(trouver(img),0,x,y,w,h,u0,v0,u0+uw,v0+vh,[255,255,255,255]);vider();choisir(0)
 },
 // Une lame d'eau : points {x,y,w demi-largeur,s temps de chute de 0 à 1}, t en temps de chute.
 lame(r,t,o){
  vider();progs[6]??=programme('#define JET\n');choisir(6);gl.uniform4f(progs[6].u.phase,t%600,0,0,0)
  for(let j=1;j<r.length;j++){
   const n=place(null)
   ;[[r[j-1],-1],[r[j],-1],[r[j],1],[r[j-1],1]].forEach(([p,c],q)=>coin(n+q,X(p.x-p.v*c*p.w,p.y+p.u*c*p.w),Y(p.x-p.v*c*p.w,p.y+p.u*c*p.w),p.s,c,4,0,0,0,255*o))
  }
  vider();choisir(0)
 },
 // Ruban posé le long d'une rivière. Bords fondus pour rejoindre les rives.
 courant(rubans,t){
  vider();choisir(3);gl.uniform4fv(progs[3].u.boite,boite);gl.uniform4f(progs[3].u.phase,t%3600,0,0,0)
  for(const r of rubans)for(let j=1;j<r.length;j++)for(let i=0;i<3;i++){
   const n=place(null),bouts=[[r[j-1],i],[r[j],i],[r[j],i+1],[r[j-1],i+1]]
   bouts.forEach(([p,c],q)=>{const o=[-1,-.72,.72,1][c]*p.w;coin(n+q,X(p.x-p.v*o,p.y+p.u*o),Y(p.x-p.v*o,p.y+p.u*o),p.s,o,4,0,0,0,c%3?255*p.f:0)})
  }
  vider();choisir(1)
 },
 // Trait d'épaisseur variable : points [x, y, épaisseur].
 ruban(pts,teinte){
  const k=melange(couleur(teinte),e.alpha),z=echelle(),N=pts.length;let av
  for(let j=0;j<N;j++){
   const p=pts[max(0,j-1)],q=pts[min(N-1,j+1)],x=X(pts[j][0],pts[j][1]),y=Y(pts[j][0],pts[j][1])
   let dx=X(q[0],q[1])-X(p[0],p[1]),dy=Y(q[0],q[1])-Y(p[0],p[1]);const l=hypot(dx,dy)||1;dx/=l;dy/=l
   const h=pts[j][2]*z*px/2,H=h+1,b=H/px,pt=[x-dy*b,y+dx*b,x+dy*b,y-dx*b,h,H]
   if(av){const i=place(null);coin(i,av[0],av[1],av[4],av[5],2,...k);coin(i+1,pt[0],pt[1],pt[4],pt[5],2,...k);coin(i+2,pt[2],pt[3],pt[4],-pt[5],2,...k);coin(i+3,av[2],av[3],av[4],-av[5],2,...k)}
   av=pt
  }
 },
 // Début d'une image : zone visible en unités du jardin, puis le sol.
 debut(z,fond){
  if(perdu)return false
  gl.viewport(0,0,canvas.width,canvas.height);const q=800/1254
  vue=[2*q/(z.d-z.g),-2*q/(z.b-z.h),-1-2*z.g/(z.d-z.g),1+2*z.h/(z.b-z.h)];px=canvas.width/(z.d-z.g)*q
  pile=[];e={a:1,b:0,c:0,d:1,x:0,y:0,alpha:1,fill:'#000',stroke:'#000',width:1,noir:false,clip:false};n=0;courante=null;prog=-1
  passe=false;gl.disable(gl.STENCIL_TEST);choisir(0);gl.disable(gl.BLEND);c.drawImage(fond,0,0,1254,1254);vider();gl.enable(gl.BLEND)
  return true
 },
 // Toile libre et transparente, en unités w x h, avec un débord à gauche et à droite.
 libre(w,h,bord){
  if(perdu)return false
  gl.viewport(0,0,canvas.width,canvas.height);const L=w+2*bord
  vue=[2/L,-2/h,-w/L,1];px=canvas.width/L
  pile=[];e={a:1,b:0,c:0,d:1,x:0,y:0,alpha:1,fill:'#000',stroke:'#000',width:1,noir:false,clip:false};n=0;courante=null;prog=-1
  gl.disable(gl.STENCIL_TEST);choisir(0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return true
 },
 // Lecture en arrière-plan puis envoi par bandes : aucune image de l'animation n'est sautée.
 async charger(url,reduire){
  let b
  const grand=/hd_|fin_/.test(url),cote=min((navigator.deviceMemory||4)>=8?4096:3072,gl.getParameter(gl.MAX_TEXTURE_SIZE))
  try{const r=await fetch(url);b=await createImageBitmap(await r.blob(),grand&&cote<4096?{resizeWidth:cote,resizeQuality:'medium',premultiplyAlpha:'premultiply'}:{premultiplyAlpha:'premultiply'})}
  catch(e){const im=new Image;im.src=url;await im.decode();return c.garder(im,reduire)}
  const w=b.width,h=b.height,k=grand?4096/w:1,t=gl.createTexture(),lier=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);liee=t}
  refus();lier();gl.texStorage2D(gl.TEXTURE_2D,reduire?1+Math.floor(Math.log2(max(w,h))):1,gl.RGBA8,w,h)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,reduire?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
  for(let y=0;y<h;y+=384){
   const H=min(384,h-y),s=await createImageBitmap(b,0,y,w,H,{premultiplyAlpha:'premultiply'})
   lier();gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,w,H,gl.RGBA,gl.UNSIGNED_BYTE,s);s.close()
   await new Promise(r=>setTimeout(r,12))
  }
  b.close();if(reduire){lier();gl.generateMipmap(gl.TEXTURE_2D)}
  if(refus()){gl.deleteTexture(t);if(liee===t)liee=null;throw Error('image refusée')}
  return {tex:t,width:w*k,height:h*k,close(){gl.deleteTexture(t);if(liee===t)liee=null}}
 },
 jeter(img){const t=textures.get(img);if(t){gl.deleteTexture(t);textures.delete(img);if(liee===t)liee=null}},
 arc(x,y,r,d,f){c.ellipse(x,y,r,r,0,d,f>6.28?d+2*PI:f)},
 fin(){vider()},
 nom(){const x=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)).slice(0,60)},
 get perdu(){return perdu}
}
c.translate=(x,y)=>{const u=X(x,y);e.y=Y(x,y);e.x=u}
let boite=[0,0,1,1],passe=false,surface=null,voile=null
// Bit 128 : découpe. Bit 1 : point déjà à l'ombre, pour que deux ombres ne se cumulent jamais.
function pochoir(){
 if(passe){gl.enable(gl.STENCIL_TEST);gl.stencilMask(1);gl.stencilFunc(gl.EQUAL,e.clip?128:0,e.clip?129:1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR)}
 else if(e.clip){gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.NOTEQUAL,0,128);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP)}
 else gl.disable(gl.STENCIL_TEST)
}
function choisir(i){if(prog===i)return;prog=i;gl.useProgram(progs[i].p);gl.uniform4fv(progs[i].u.vue,vue)}
canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();perdu=true})
canvas.addEventListener('webglcontextrestored',()=>{init();liee=courante=null;perdu=false;c.rendre?.()})
return c
}
const peinture=creerPeinture(false)

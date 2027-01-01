// Les rouleaux du menu, dessinés par la carte graphique : images prêtes d'avance, seul leur emplacement change sous le doigt.
const rouleaux=(()=>{
 const toile=document.createElement('canvas');toile.id='tkGl';toile.setAttribute('aria-hidden','true')
 const BORD=14,FIL=42,HAUT=9,POIDS=16,HAUTEUR=50,MARGE=[50,26,40,44]
 let gl=null,prog,u,vide,monture=null,montureCle='',liste=[],vues=[],G=null,rafale=0,bouge=0,file=null,pos=0,cible=0,ressort=null,doigt=null,derniere=0,cran=0,temps=[]
 const FINESSES=[2.5,2,1.6]
 const e={vol:0,image:1,deroule:1,enVol:false,rang:0},anims=new Map()
 const zoom=()=>Math.min(FINESSES[cran],devicePixelRatio||1)
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
 function ouvrirGl(){
  if(gl)return !gl.isContextLost()
  gl=toile.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance'})
  if(!gl)return false
  const s=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o}
  prog=gl.createProgram()
  gl.attachShader(prog,s(gl.VERTEX_SHADER,`#version 300 es
uniform vec4 r;uniform vec2 t;out vec2 v;
void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 p=(r.xy+v*r.zw)/t;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`))
  gl.attachShader(prog,s(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D a,b;uniform float f,alpha;uniform vec3 teinte;uniform vec4 tissu,trou;
void main(){
 if(tissu.z>0.){
  vec4 m=texture(a,v);vec2 d=fwidth(v);
  vec2 i=smoothstep(tissu.xy-d*.5,tissu.xy+d*.5,v)*(1.-smoothstep(tissu.zw-d*.5,tissu.zw+d*.5,v)),h=smoothstep(trou.xy-d*.5,trou.xy+d*.5,v)*(1.-smoothstep(trou.zw-d*.5,trou.zw+d*.5,v));
  float c=i.x*i.y*(1.-h.x*h.y);o=m+vec4(teinte,1)*c*(1.-m.a);
 }else o=(f>=1.?texture(b,v):f<=0.?texture(a,v):mix(texture(a,v),texture(b,v),f))*alpha;
}`))
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){gl=null;return false}
  gl.useProgram(prog);u=n=>u[n]??=gl.getUniformLocation(prog,n)
  gl.uniform1i(u('a'),0);gl.uniform1i(u('b'),1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(gl.createVertexArray())
  return true
 }
 function texture(src){
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
  for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)
  return t
 }
 // Cordon, barre, motifs et ombre : une seule planche pour les neuf rouleaux, percée à la place du jardin ; la couleur de l'étoffe vient après.
 const motif=new Path2D('M28 0V97M0 16L56 81M56 16L0 81M0 48.5H56M0 16V81M56 16V81M28 0L0 16M28 0L56 16M28 97L0 81M28 97L56 81M28 0L0 48.5L28 97L56 48.5Z')
 function monter(){
  const {P,T,B,C}=G,cle=[P,T,B,C,zoom()].join();if(cle===montureCle&&monture)return;montureCle=cle
  const [mh,md,mb,mg]=MARGE,w=P+2*BORD,h=T+P+B,z=C/P*Math.min(2.2,zoom()),c=document.createElement('canvas'),a=c.getContext('2d')
  c.width=Math.round((w+mg+md)*z);c.height=Math.round((mh+HAUT+h+mb)*z);a.setTransform(z,0,0,z,mg*z,mh*z)
  const ombre=(x,y,b,o)=>{a.shadowOffsetX=x*z;a.shadowOffsetY=y*z;a.shadowBlur=b*z;a.shadowColor=o}
  a.fillStyle='#000';ombre(-11,15,24,'#2a130659');a.fillRect(0,HAUT,w,h);ombre(-3,4,6,'#2a130638');a.fillRect(0,HAUT,w,h);ombre(0,0,0,'#0000');a.clearRect(0,HAUT,w,h)
  a.strokeStyle='#6b2a20';a.lineWidth=1.8;a.lineJoin='round';a.beginPath();a.moveTo(w*.22,2);a.lineTo(w/2,4-FIL);a.lineTo(w*.78,2);a.stroke()
  let g=a.createRadialGradient(w/2-1.5,2-FIL,0,w/2,3-FIL,5);g.addColorStop(0,'#8b5a36');g.addColorStop(1,'#3a1f0f');a.fillStyle=g;a.beginPath();a.arc(w/2,3-FIL,4.6,0,7);a.fill()
  const t=document.createElement('canvas'),k=.5*z;t.width=Math.round(56*k);t.height=Math.round(97*k)
  const b=t.getContext('2d');b.scale(t.width/56,t.height/97);b.strokeStyle='#d8bf8657';b.lineWidth=1.6;b.stroke(motif)
  const m=a.createPattern(t,'repeat');m.setTransform(new DOMMatrix().scale(1/z));a.fillStyle=m;a.fillRect(0,HAUT,w,h)
  g=a.createLinearGradient(0,0,w,0);[[0,'#0003'],[.07,'#0000'],[.4,'#ffffff12'],[.9,'#0000'],[1,'#0003']].forEach(x=>g.addColorStop(...x));a.fillStyle=g;a.fillRect(0,HAUT,w,h)
  const y=HAUT+T,l=Math.min(9,T*.24)
  for(const v of [y-4-l,y+P+4]){g=a.createLinearGradient(0,v,0,v+l);g.addColorStop(0,'#c9a765');g.addColorStop(.5,'#ead6a0');g.addColorStop(1,'#b48f4f');a.fillStyle=g;a.fillRect(BORD-4,v,P+8,l)}
  a.fillStyle='#cdb277';a.fillRect(BORD-4,y-4,P+8,P+8);a.strokeStyle='#4a331a66';a.lineWidth=1;a.strokeRect(BORD-4.5,y-4.5-l,P+9,P+9+2*l)
  a.clearRect(BORD,y,P,P);a.strokeStyle='#4a331a80';a.strokeRect(BORD-.5,y-.5,P+1,P+1)
  g=a.createLinearGradient(0,0,0,HAUT);g.addColorStop(0,'#7d5030');g.addColorStop(1,'#2f1a0d')
  ombre(-4,5,6,'#2a130640');a.fillStyle=g;a.beginPath();a.roundRect?a.roundRect(-5,0,w+10,HAUT,4):a.rect(-5,0,w+10,HAUT);a.fill();ombre(0,0,0,'#0000')
  if(monture){gl.deleteTexture(monture.t);gl.deleteTexture(monture.p)}
  const L=w+mg+md,H=mh+HAUT+h+mb
  monture={t:texture(c),L,H,tissu:[mg/L,(mh+HAUT)/H,(mg+w)/L,(mh+HAUT+h)/H],trou:[(mg+BORD)/L,(mh+y)/H,(mg+BORD+P)/L,(mh+y+P)/H]}
  // La baguette du bas, à part : elle descend quand le rouleau s'ouvre.
  c.width=Math.round((w+64)*z);c.height=Math.round((POIDS+44)*z);a.setTransform(z,0,0,z,20*z,8*z)
  const R=(x,l)=>{a.beginPath();a.roundRect?a.roundRect(x,0,l,POIDS,8):a.rect(x,0,l,POIDS)}
  ombre(-7,10,12,'#2a130652');a.fillStyle='#5a341c';R(0,w+24);a.fill();ombre(0,0,0,'#0000');a.save();R(0,w+24);a.clip()
  g=a.createLinearGradient(9,0,w+15,0);g.addColorStop(0,'#7a4c2b');g.addColorStop(1,'#5a341c');a.fillStyle='#15100d';a.fillRect(0,0,w+24,POIDS);a.fillStyle=g;a.fillRect(9,0,w+6,POIDS)
  g=a.createLinearGradient(0,0,0,POIDS);g.addColorStop(0,'#fff3');g.addColorStop(.35,'#0000');g.addColorStop(1,'#0005');a.fillStyle=g;a.fillRect(0,0,w+24,POIDS);a.restore()
  monture.p=texture(c)
 }
 // ---- Images : un aperçu tout de suite, puis la grande, envoyée seulement quand rien ne bouge.
 const pause=n=>new Promise(ok=>setTimeout(ok,n))
 async function apercu(v){
  if(v.petit||!v.mini)return
  const im=await imageDe(v.mini).catch(()=>null)
  if(im&&!v.petit&&gl&&!gl.isContextLost()){v.petit=texture(im);vivre()}
 }
 async function imageDe(x){const im=new Image();im.src='data:image/webp;base64,'+x;await im.decode();return im}
 async function grande(v){
  if(v.grand||v.cours)return
  v.cours=true
  try{
   const n=Math.min(1200,Math.round((G?.C||Math.min(innerWidth*.9,innerHeight*.74))*zoom())),o={resizeWidth:n,resizeHeight:n,resizeQuality:'high'}
   let b;try{b=await createImageBitmap(await (await fetch(v.url)).blob(),o)}catch{const im=new Image();im.src=v.url;await im.decode();b=await createImageBitmap(im,o)}
   while(doigt||ressort||performance.now()-bouge<140||anims.size)await pause(40)
   if(gl&&!gl.isContextLost()){v.grand=texture(b);v.f=0;v.t=0;vivre()}
   b.close()
  }catch{}finally{v.cours=false}
 }
 function decrire(l){if(!vues.length)vues=l.map(x=>({...x,couleur:rgb(x.couleur),f:0}))}
 const ordre=()=>vues.map((v,i)=>[Math.abs(i-e.rang),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 async function charger(){
  if(file)return file
  return file=(async()=>{
   await Promise.all(ordre().map(apercu))
   for(let v;(v=ordre().find(v=>!v.grand&&!v.rate));){await grande(v);if(!v.grand)v.rate=true}
  })().finally(()=>{vues.forEach(v=>v.rate=false);file=null})
 }
 // ---- Dessin
 const quad=(x,y,w,h)=>{gl.uniform4f(u('r'),x,y,w,h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 const poserTex=(a,b)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b||a)}
 function couper(z,x,y,w,h){gl.scissor(Math.round(x*z),toile.height-Math.round((y+h)*z),Math.max(0,Math.round(w*z)),Math.max(0,Math.round(h*z)))}
 function un(v,cx,haut,z,ms){
  const {P,T,B,C,cy}=G,k=1+(C/P-1)*e.vol,X=cx+(innerWidth/2-cx)*e.vol,y0=haut+HAUT+T+P/2,Y=y0+(cy-y0)*e.vol
  const x=X-(P/2+BORD)*k,y=Y-(HAUT+T+P/2)*k,h=(HAUT+T+P+B)*k,bas=y+HAUT*k+(h-HAUT*k)*e.deroule
  if(!v.f0&&v.grand){v.f0=ms;}
  v.f=v.grand?(v.petit?Math.min(1,(ms-v.f0)/180):1):0
  if(e.deroule<1)couper(z,0,0,innerWidth,bas)
  gl.uniform4f(u('tissu'),0,0,0,0)
  if((v.grand||v.petit)&&e.image>0){poserTex(v.petit||v.grand,v.grand);gl.uniform1f(u('f'),v.f);gl.uniform1f(u('alpha'),e.image);quad(x+BORD*k-.6,y+(HAUT+T)*k-.6,P*k+1.2,P*k+1.2)}
  poserTex(monture.t);gl.uniform4f(u('tissu'),...monture.tissu);gl.uniform4f(u('trou'),...monture.trou);gl.uniform3f(u('teinte'),...v.couleur)
  quad(x-MARGE[3]*k,y-MARGE[0]*k,monture.L*k,monture.H*k)
  if(e.deroule<1)couper(z,...G.fenetre)
  poserTex(monture.p);gl.uniform4f(u('tissu'),0,0,0,0);gl.uniform1f(u('f'),0);gl.uniform1f(u('alpha'),1)
  quad(x-32*k,bas-8*k,(P+2*BORD+64)*k,(POIDS+44)*k)
  return v.grand&&v.f<1
 }
 function dessiner(ms){
  rafale=0
  if(!G||!gl||gl.isContextLost()||!toile.isConnected)return
  for(const [k,a] of anims){const q=Math.min(1,(ms-(a.t0??=ms))/Math.max(1,a.d));e[k]=a.de+(a.a-a.de)*a.c(q);if(q>=1){anims.delete(k);a.ok()}}
  const z=zoom(),w=Math.round(innerWidth*z),h=Math.round(innerHeight*z)
  if(toile.width!==w||toile.height!==h){toile.width=w;toile.height=h}
  // Ressort sans rebond, calculé sur le temps réel : une image sautée ne change pas la trajectoire.
  if(ressort){
   const t=(ms-(ressort.t0??=derniere&&ms-derniere<60?derniere:ms-8))/1000,x=Math.exp(-RAIDE*t);pos=cible*G.l+(ressort.A+ressort.B*t)*x
   if(t>.12&&Math.abs(pos-cible*G.l)<.35&&Math.abs(ressort.B)*x<14||t>1.6){pos=cible*G.l;ressort=null;arrive()}
  }
  if(doigt||ressort){if(derniere&&ms-derniere<200)temps.push(ms-derniere);derniere=ms}else derniere=0
  const g=pos,n=borne(Math.round(pos/G.l));if(n!==e.rang&&!e.enVol){e.rang=n;G.change?.(n)}
  gl.viewport(0,0,w,h);gl.uniform2f(u('t'),innerWidth,innerHeight);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
  G.fenetre=e.enVol?[0,0,innerWidth,innerHeight]:[G.x,0,G.l,innerHeight];gl.enable(gl.SCISSOR_TEST);couper(z,...G.fenetre)
  let encore=anims.size>0||!!ressort||!!doigt
  vues.forEach((v,i)=>{
   const cx=G.x+G.l/2+(e.enVol?i===e.rang?0:1e5:i*G.l-g)
   if(Math.abs(cx-G.x-G.l/2)<G.l*.5+G.P/2+60&&un(v,cx,G.y,z,ms))encore=true
  })
  if(encore)vivre()
 }
 // ---- Le doigt : géré ici, comme dans les jardins, pour que l'image et le geste restent ensemble.
 const RAIDE=13.5,borne=i=>Math.max(0,Math.min(vues.length-1,i))
 function lancer(i,v=0){
  cible=borne(i);const a=pos-cible*G.l;ressort={A:a,B:v*1000+RAIDE*a};bouge=performance.now();vivre()
 }
 function arrive(){
  bouge=performance.now()
  // Un téléphone qui peine reçoit une toile un peu moins fine, changée seulement à l'arrêt.
  if(temps.length>24){const s=temps.sort((a,b)=>a-b),lent=s[Math.floor(s.length*.8)];if(lent>21&&cran<FINESSES.length-1&&zoom()>1){cran++;montureCle='';monter();vivre()}temps=[]}
  G.repos?.()
 }
 function saisir(ev){
  if(!G||e.enVol||doigt||ev.button>0)return
  doigt={id:ev.pointerId,x:ev.clientX,x0:ev.clientX,pos0:pos,base:cible,pris:!!ressort,traces:[[ev.timeStamp,ev.clientX]]}
  if(ressort){ressort=null;doigt.repris=true}
  G.debut?.();vivre()
 }
 function suivre(ev){
  if(!doigt||ev.pointerId!==doigt.id)return
  const d=doigt,x=ev.clientX
  if(!d.pris&&Math.abs(x-d.x0)>7){d.pris=true;d.x0+=Math.sign(x-d.x0)*7}
  if(!d.pris)return
  if(!d.capture){d.capture=true;try{ev.currentTarget.setPointerCapture(d.id)}catch{}}
  d.traces.push([ev.timeStamp,x]);while(d.traces.length>2&&ev.timeStamp-d.traces[0][0]>90)d.traces.shift()
  const max=(vues.length-1)*G.l,p=d.pos0-(x-d.x0)
  pos=p<0?p*.32:p>max?max+(p-max)*.32:p;vivre()
 }
 function lacher(ev){
  if(!doigt||ev.pointerId!==doigt.id)return
  const d=doigt;doigt=null
  if(!d.pris){vivre();G.repos?.();return}
  const [t0,x0]=d.traces[0],[t1,x1]=d.traces.at(-1),v=ev.timeStamp-t1>70||t1===t0?0:-(x1-x0)/(t1-t0),q=pos/G.l
  if(d.capture)glisse=performance.now()
  let i=Math.abs(v)>.22?d.base+Math.sign(v):Math.abs(q-d.base)>.3&&Math.abs(q-d.base)<1?d.base+Math.sign(q-d.base):Math.round(q)
  // Repris en route vers le suivant : le geste repart de là où l'on allait.
  if(Math.abs(v)>.22&&Math.abs(i-q)>1.6)i=v>0?Math.floor(q)+1:Math.ceil(q)-1
  lancer(i,Math.max(-5,Math.min(5,v)))
 }
 let glisse=-1e9
 function brancher(z){z.addEventListener('pointerdown',saisir);z.addEventListener('pointermove',suivre);z.addEventListener('pointerup',lacher);z.addEventListener('pointercancel',lacher)}
 function vivre(){if(!rafale)rafale=requestAnimationFrame(dessiner)}
 // Courbe de Bézier, comme en CSS.
 const courbe=(a,b,c,d)=>x=>{if(x<=0||x>=1)return x<=0?0:1;let l=0,h=1,t=x;for(let i=0;i<18;i++){t=(l+h)/2;(3*(1-t)**2*t*a+3*(1-t)*t*t*c+t**3)<x?l=t:h=t}return 3*(1-t)**2*t*b+3*(1-t)*t*t*d+t**3}
 function animer(k,de,a,d,c){anims.get(k)?.ok();e[k]=de;return new Promise(ok=>{if(d<=0||!toile.isConnected||!gl||gl.isContextLost()){anims.delete(k);e[k]=a;vivre();return ok()}anims.set(k,{de,a,d,c,ok});vivre();setTimeout(ok,d+600)})}
 // Carte graphique reprise par Android : tout est renvoyé à la réouverture.
 toile.addEventListener('webglcontextlost',ev=>ev.preventDefault())
 toile.addEventListener('webglcontextrestored',()=>{
  gl=null;monture=null;montureCle='';for(const k in u)delete u[k];vues.forEach(v=>{v.petit=v.grand=null;v.f0=0})
  if(ouvrirGl()){if(G&&toile.isConnected)monter();charger();vivre()}
 })
 return {toile,etat:e,decrire,charger,vivre,animer,courbe,pret:ouvrirGl,
  placer(g){const large=G?.l;G=g;monter();if(large!==g.l&&!doigt){ressort=null;pos=cible*g.l;e.rang=cible;g.change?.(cible)}toile.style.width=innerWidth+'px';toile.style.height=innerHeight+'px';if(!ressort&&!doigt){pos=cible*G.l}vivre()},brancher,
  aller(i,sec){if(sec||!G||!gl||gl.isContextLost()){ressort=null;cible=borne(i);if(G){pos=cible*G.l;e.rang=cible;vivre()}}else lancer(i)},
  caler(i){cible=i;e.rang=i;ressort=doigt=null;pos=G?i*G.l:0},
  // Un glissement ne compte pas comme un toucher.
  get touche(){return performance.now()-glisse>350&&!ressort},get cible(){return cible},get cran(){return cran},get pos(){return G?pos/G.l:0},
  figer(k,v){anims.get(k)?.ok();anims.delete(k);e[k]=v;vivre()},
  get complet(){return vues.length>0&&vues.every(v=>v.grand)},get images(){return vues.map(v=>v.grand?2:v.petit?1:0).join('')}}
})()

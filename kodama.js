// Kodama, la souche millénaire : une nuit de sous-bois.
// Un seul vent traverse la scène, de gauche à droite. Chaque feuille est une pièce entière qui tourne sur son attache.
// La lumière vient des êtres : les lucioles et les champignons éclairent ce qui les entoure.
// Repère : l'image d'origine, 1254 unités de côté, plateau centré en (627, 596).
const kodama=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,exp,random,sqrt,floor}=Math,TAU=2*PI
 const A=1.052,CX=627,CY=596,K=1254/800
 const borne=(v,a=0,b=1)=>v<a?a:v>b?b:v,doux=v=>(v=borne(v),v*v*(3-2*v)),entre=(a,b)=>a+(b-a)*random()
 let tex=null,attente=null,temps=0,avant=0,reste=0
 const image=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=catalogAsset(src)})
 // ---- Chargement, gardé seulement pendant qu'on est dans ce jardin.
 function charger(){
  if(!peinture)return Promise.resolve()
  return attente??=(async()=>{
   const essai=u=>peinture.charger(catalogAsset(u),true).catch(()=>new Promise(r=>setTimeout(r,300)).then(()=>peinture.charger(catalogAsset(u),true))).catch(()=>null)
   const plantes=await essai('kodama_plantes.webp'),sousbois=await essai('kodama_sousbois.webp'),[ombre,lueurs,feuillage,volutes]=await Promise.all(['kodama_ombre.webp','kodama_lueurs.webp','kodama_feuillage.webp','onsen_volutes.webp'].map(image))
   tex={plantes,sousbois,ombre,lueurs,feuillage,volutes};if(!temps)for(let i=0;i<420;i++)avancer(PAS)
  })()
 }
 function liberer(){if(tex)for(const t of Object.values(tex))t?.close?.();tex=null;attente=null}
 function oublier(){tex=null;attente=null}
 // ---- Le vent de la nuit : une brise à peine sensible. De temps en temps, au hasard, un souffle ; plus rarement une rafale. Puis le calme revient.
 const PAS=1/60,CELERITE=380,trace=new Float32Array(256);let tete=0
 const vent={v:0,dans:entre(14,34),reste:0,pic:0,duree:1}
 function souffler(dt){
  vent.dans-=dt
  if(vent.dans<0&&vent.reste<=0){
   const fort=random()<.22;vent.duree=fort?entre(4,6):entre(5,9);vent.reste=vent.duree;vent.pic=fort?entre(.5,.75):entre(.16,.36);vent.dans=vent.duree+entre(20,62)
   // Le carillon est loin dans le vent : il tinte un peu après le passage de la rafale.
   if(random()<.8)soundscape.carillon?.(entre(1.2,3.2),min(1,.4+vent.pic))
  }
  let g=0;if(vent.reste>0){vent.reste-=dt;const p=1-vent.reste/vent.duree;g=vent.pic*doux(p/.3)*(1-doux((p-.45)/.55))}
  const but=.09+.035*sin(temps*.17)+.025*sin(temps*.41+2)+g
  vent.v+=(but-vent.v)*(1-exp(-dt*2.2));tete=(tete+1)&255;trace[tete]=vent.v
 }
 const ventEn=x=>trace[(tete-floor(borne(x/CELERITE/PAS,0,254))+256)&255]
 // ---- Le cadre visible, et la place du plateau : rien ne passe dessous.
 const vue={g:0,d:1254,h:0,b:1254}
 function regarder(){const z=zone;if(!z)return;const X=v=>(v*K-627)/A+CX,Y=v=>(v*K-627)/A+CY;vue.g=X(z.g);vue.d=X(z.d);vue.h=Y(z.h);vue.b=Y(z.b)}
 const demi=()=>(typeof emprise==='undefined'?190:emprise)*K/A,plateau=(x,y)=>max(abs(x-CX),abs(y-CY))-demi()
 const ecarter=(x,y,m)=>{const [a,b]=degager(400+(x-CX)*A/K,400+(y-CY)*A/K,m);return [CX+(a-400)*K/A,CY+(b-400)*K/A]}
 // ---- Les plantes : des ressorts poussés par le vent, qui plient à peine vers la pointe.
 const PLI={ombre:.5,feuille:.6,fronde:1.5,tige:.9,pousse:.7,fleur:.15,bouton:.15,champi:0}
 const nommees={},pieces=plantesKodama.map(([nom,par,sx,sy,sw,sh,e,a0,mi,ax,ay,x,y,genre,k])=>{
  const s=mi?-1:1,co=cos(a0),si=sin(a0),lx=(sw/2-ax)*e*s,ly=(sh/2-ay)*e,dx=lx*co-ly*si,dy=lx*si+ly*co,d=hypot(dx,dy)||1,long=2*d
  const W={ombre:3.2+50/(20+long)+random(),feuille:3.4+60/(20+long)+random(),fronde:1.7+70/(60+long)+.4*random(),tige:2.1+.4*random(),pousse:4.2+random(),fleur:3.7+.9*random(),bouton:4.8+random(),champi:3}[genre]
  const F={ombre:.10,feuille:.125,fronde:.068,tige:.056,pousse:.125,fleur:.17,bouton:.16,champi:.016}[genre]*k
  const nx=genre==='fronde'||genre==='tige'?7:2,ny=genre==='fronde'||genre==='tige'?7:genre==='fleur'?2:3,N=(nx+1)*(ny+1)
  const m={N,x:new Float32Array(N),y:new Float32Array(N),uv:new Float32Array(2*N),pos:new Float32Array(2*N),f:[]};let L=0
  for(let n=0,j=0;j<=ny;j++)for(let i=0;i<=nx;i++,n++){
   const u=(sw*i/nx-ax)*e*s,v=(sh*j/ny-ay)*e;m.x[n]=u*co-v*si;m.y[n]=u*si+v*co;L=max(L,hypot(u,v));m.uv[2*n]=sx+sw*i/nx;m.uv[2*n+1]=sy+sh*j/ny
   if(i<nx&&j<ny)m.f.push(n,n+1,n+nx+2,n+nx+1)
  }
  let bras=borne((-dy+.35*dx)/d*1.4,-1,1);if(abs(bras)<.4)bras=bras<0?-.4:.4
  const p={nom,par:nommees[par]||null,x,y,genre,W,F,bras,pli:PLI[genre],long:L,r:L+6,m,a:0,v:0,e:random()*TAU,cx:x+dx,cy:y+dy,clair:genre==='ombre'?.62:entre(.68,.84),t:[200,200,200,255]}
  return nommees[nom]=p
 })
 function plier(dt){
  for(const p of pieces){
   const u=ventEn(p.cx),pousse=1-exp(-1.2*max(0,u)),fr=p.W*.5
   const but=p.F*(p.bras*pousse*.95+(.055+.60*u)*(.62*sin(temps*fr+p.e)+.38*sin(temps*fr*1.63+p.e*2.3)))
   p.v+=(-p.W*p.W*(p.a-but)-p.W*.42*p.v)*dt;p.a+=p.v*dt
  }
 }
 function placer(p,fige){
  const m=p.m
  for(let k=0;k<m.N;k++){
   let x=m.x[k],y=m.y[k]
   if(!fige){let a=p.a;if(p.pli){const t=min(1,hypot(x,y)/p.long);a+=p.pli*(p.a-.5*p.v/p.W)*t*sqrt(t)}const u=cos(a),v=sin(a),z=x*u-y*v;y=x*v+y*u;x=z}
   x+=p.x;y+=p.y
   // Une fleur suit d'abord sa tige.
   if(p.par&&!fige){const q=p.par,dx=x-q.x,dy=y-q.y,d=hypot(p.x-q.x,p.y-q.y),t=min(1,d/q.long),a=q.a+q.pli*(q.a-.5*q.v/q.W)*t*sqrt(t),u=cos(a),v=sin(a);x=q.x+dx*u-dy*v;y=q.y+dx*v+dy*u}
   m.pos[2*k]=x;m.pos[2*k+1]=y
  }
 }
 // ---- La mousse frémit : son dessin reste cousu au bois, seul le dessus bouge d'un rien.
 const mousses=moussesKodama.map(([x,y,w,h,nx,ny,g])=>{
  const N=g.length,m={N,x:new Float32Array(N),y:new Float32Array(N),g,uv:new Float32Array(2*N),pos:new Float32Array(2*N),f:[],b:[x,y,x+w,y+h]}
  for(let n=0,j=0;j<=ny;j++)for(let i=0;i<=nx;i++,n++){m.x[n]=x+w*i/nx;m.y[n]=y+h*j/ny;m.uv[2*n]=627+(m.x[n]-CX)*A;m.uv[2*n+1]=627+(m.y[n]-CY)*A;if(i<nx&&j<ny&&(g[n]||g[n+1]||g[n+nx+1]||g[n+nx+2]))m.f.push(n,n+1,n+nx+2,n+nx+1)}
  return m
 })
 // ---- Les lucioles. Elles errent, se posent, s'allument et s'éteignent chacune à son rythme.
 const BOIS=[[262,368],[446,240],[912,838]]
 const nids=[[150,110],[270,60],[90,300],[60,860],[250,1050],[370,1150],[1000,990],[1228,770],[1198,365],[1182,172],[995,105],[912,40],[796,78],[620,40],[640,1190],[760,1160],[1120,1130],[500,1180]]
 const surBois=()=>{const h=demi(),c=random();return c<.42?[entre(360,900),CY-h-entre(28,120)]:c<.84?[entre(360,900),CY+h+entre(28,190)]:[c<.92?CX-h-entre(30,130):CX+h+entre(30,130),entre(360,840)]}
 const lucioles=Array.from({length:24},(_,i)=>{const [x,y]=i<3?BOIS[i]:i<12?surBois():nids[(i-12)*2%nids.length+(i>20?1:0)]||nids[i%18];return {i,x,y,hx:x,hy:y,vx:0,vy:0,b:random(),but:1,t:entre(0,4),h:entre(4,16),p:random()*9,r:i<3?1.1:entre(.7,1.2),o:0}})
 function voler(dt){
  for(const l of lucioles){
   if((l.h-=dt)<0){l.h=entre(9,24);[l.hx,l.hy]=l.i<3?[BOIS[l.i][0]+entre(-34,34),BOIS[l.i][1]+entre(-26,26)]:l.i<12?surBois():nids[random()*nids.length|0].map(v=>v+entre(-60,60))}
   if((l.t-=dt)<0){l.but=l.but>.5?entre(.0,.12):1;l.t=l.but>.5?entre(2.4,6):entre(1.2,l.i<3?2.4:5)}
   l.b+=(l.but-l.b)*(1-exp(-dt*(l.but>l.b?2.6:1.5)))
   const u=ventEn(l.x),dx=l.hx-l.x,dy=l.hy-l.y,d=hypot(dx,dy)||1,f=min(1,d/70)*11
   l.vx+=(dx/d*f+11*sin(temps*.6+l.p*5)+5*sin(temps*1.3+l.p*11)+u*9-l.vx*1.05)*dt;l.vy+=(dy/d*f+10*cos(temps*.52+l.p*7)+5*sin(temps*1.5+l.p*3)-l.vy*1.05)*dt
   l.x+=l.vx*dt;l.y+=l.vy*dt;[l.x,l.y]=ecarter(l.x,l.y,9)
   l.o=l.b*(.9+.1*sin(temps*7+l.p))
  }
 }
 // ---- Les champignons respirent, et sèment une poussière d'or.
 const CHAMP=[[1079,556,1],[1037,590,.55],[1111,606,.5],[1078,626,.45]]
 const souffleDe=i=>.84+.16*sin(temps*.9+i*1.3)+.05*sin(temps*2.1+i*2)
 let spores=[],poussieres=[],chutes=[],prochaine=entre(12,35)
 const brumes=Array.from({length:13},(_,i)=>({x:entre(-100,1350),y:i%3?entre(980,1260):entre(-10,190),r:entre(110,210),o:entre(.07,.13),i:i%3,a:random()*TAU,va:entre(-.03,.03),p:random()*TAU}))
 function semer(dt){
  if(random()<dt*5&&spores.length<46){const [x,y,t]=CHAMP[random()*4|0];spores.push({x:x+entre(-34,34)*t,y:y+6*t,vx:0,vy:-5,t:0,m:entre(4,9),r:entre(.55,1.35),p:random()*9})}
  for(const s of spores){s.t+=dt;const u=ventEn(s.x);s.vx+=(u*26+7*sin(temps*1.1+s.p)-s.vx)*dt;s.vy+=(-11+6*sin(temps*.8+s.p*2)-s.vy)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt}
  spores=spores.filter(s=>s.t<s.m)
  if(poussieres.length<34){const x=entre(vue.g,vue.d),y=entre(vue.h,vue.b);if(plateau(x,y)>6)poussieres.push({x,y,t:0,m:entre(6,13),r:entre(.5,1.1),p:random()*9})}
  for(const s of poussieres){s.t+=dt;const u=ventEn(s.x);s.x+=(u*20+5*sin(temps*.6+s.p))*dt;s.y+=(-3+5*cos(temps*.5+s.p*2))*dt;if(plateau(s.x,s.y)<3)s.t=s.m}
  poussieres=poussieres.filter(s=>s.t<s.m)
  for(const b of brumes){const u=ventEn(b.x);b.x+=(7+24*u)*dt;b.a+=b.va*dt;if(b.x>1254+b.r*1.6){b.x=-b.r*1.6;b.r=entre(110,210)}}
  // De temps en temps, une feuille se détache, tournoie et se pose.
  if((prochaine-=dt)<0){
   prochaine=entre(28,75);const h=demi(),haut=random()<.5,y=haut?CY-h-entre(26,110):CY+h+entre(40,170),x=entre(340,910),H=haut?entre(230,330):y-(CY+h)-8
   chutes.push({x,y,d:H,H,v:entre(24,34),p:random()*TAU,a:random()*TAU,va:entre(-1.2,1.2),f:petites[random()*petites.length|0],e:entre(.8,1.05),t:0,m:entre(6,12),c:entre(.8,1)})
  }
  for(const c of chutes){
   if(c.d>0){const u=ventEn(c.x);c.d-=c.v*dt*(1+.35*sin(temps*2.2+c.p));c.x+=(u*16+22*cos(temps*2.2+c.p))*dt;c.a+=c.va*dt*(1+u);c.p+=dt*.2;[c.x]=plateau(c.x,c.y)<8?ecarter(c.x,c.y,10):[c.x];if(c.d<0)c.d=0}
   else c.t+=dt
  }
  chutes=chutes.filter(c=>c.t<c.m)
 }
 const petites=plantesKodama.filter(p=>p[13]==='feuille'&&p[8]===0&&p[7]!==undefined&&p[6]>.3).slice(0,40)
 function avancer(dt){temps+=dt;souffler(dt);plier(dt);voler(dt);semer(dt)}
 // ---- La lumière reçue par une plante : la nuit, plus ce qui brille à côté d'elle.
 function eclairer(p,fige){
  let r=p.clair*.94,g=p.clair*.98,b=p.clair*1.04
  for(const l of lucioles){const o=fige?.7:l.o;if(o<.05)continue;const dx=l.x-p.cx,dy=l.y-p.cy,d=dx*dx+dy*dy;if(d<22000){const q=o*l.r*.62*exp(-d/5200);r+=q*1.15;g+=q*.85;b+=q*.25}}
  const dx=1078-p.cx,dy=575-p.cy,d=dx*dx+dy*dy;if(d<90000){const q=.5*exp(-d/22000)*(fige?1:souffleDe(0));r+=q;g+=q*.72;b+=q*.2}
  p.t[0]=255*min(1,r);p.t[1]=255*min(1,g);p.t[2]=255*min(1,b)
 }
 const OMBRE=[0,0,0,92]
 function peindre(c,t,fige){
  if(!tex){charger();return}
  regarder()
  if(!fige){let dt=avant?min(.05,max(0,t-avant)):0;avant=t;reste+=dt;let n=0;while(reste>=PAS&&n++<4){avancer(PAS);reste-=PAS}if(n>4)reste=0}
  const voit=(x0,y0,x1,y1)=>x1>vue.g&&x0<vue.d&&y1>vue.h&&y0<vue.b,la=(x,y,r)=>voit(x-r,y-r,x+r,y+r),P=tex.plantes
  c.save();c.translate(627-CX*A,627-CY*A);c.scale(A,A);c.globalAlpha=1
  // La mousse
  if(!fige)for(const m of mousses){
   const [x0,y0,x1,y1]=m.b;if(!voit(x0,y0,x1,y1))continue
   for(let k=0;k<m.N;k++){const u=ventEn(m.x[k]),g=m.g[k]*(.18+1.5*u);m.pos[2*k]=m.x[k]+g*(.55*u+.62*sin(temps*1.9+m.x[k]*.06+m.y[k]*.035));m.pos[2*k+1]=m.y[k]+g*.42*sin(temps*1.5+m.x[k]*.045-m.y[k]*.06)}
   c.tissu(fond(),m.f,m.pos,m.uv,1254,1254)
  }
  // Les lueurs posées sur le bois
  if(tex.lueurs)ZONES.forEach(([x0,y0,x1,y1],i)=>{if(!voit(x0,y0,x1,y1))return;const q=i<3?(fige?.8:.40+.62*lucioles[i].o):(fige?1:souffleDe(0)),k=255*borne(q);c.teindre(tex.lueurs,i*300,0,300,300,(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,0,[k,k,k,0],true)})
  // L'ombre des branches, là-haut, glisse sur le bois
  if(tex.feuillage)for(const [x,y,l,a,o,f] of BRANCHES){const u=ventEn(x),g=fige?0:.05*u+.035*(.15+u)*sin(temps*f+x),b=a+g,w=l/2;c.teindre(tex.feuillage,0,0,512,512,x+w*(cos(b)+sin(b)),y+w*(sin(b)-cos(b)),l,l,b,[10,8,34,o])}
  // Le sous-bois, derrière la souche
  if(P){
   if(tex.sousbois)c.masquer(tex.sousbois,0,0,1254,1254)
   for(let i=0;i<devantKodama;i++){const p=pieces[i];if(!la(p.x,p.y,p.r))continue;placer(p,fige);eclairer(p,fige);c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,p.t)}
   c.masquer(null)
  }
  if(tex.ombre)c.teindre(tex.ombre,0,0,627,627,627,627,1254,1254,0,[0,0,0,.9])
  // Les plantes qui passent devant : leur ombre d'abord, décalée à l'opposé de la lune
  if(P)for(let i=devantKodama;i<pieces.length;i++){
   const p=pieces[i];if(!la(p.x,p.y,p.r+10))continue
   placer(p,fige);eclairer(p,fige);if(p.genre==='champi'){const q=fige?1:.9+.1*souffleDe(0);p.t[0]=p.t[1]=p.t[2]=255*min(1,q)}
   if(p.genre!=='fleur'&&p.genre!=='bouton'&&p.genre!=='champi'){const s=p.genre==='fronde'?[5,9]:[2.5,4.5];c.save();c.translate(s[0],s[1]);c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,OMBRE);c.restore()}
   c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,p.t)
   // Le cœur des clochettes luit faiblement
   if(p.genre==='fleur'){const n=p.m.N-2,x=p.m.pos[2*n],y=p.m.pos[2*n+1];c.lueur(x,y-8,26,24,[190,170,255],.10+.05*(fige?0:sin(temps*.8+p.e)))}
  }
  CHAMP.forEach(([x,y,t],i)=>{if(!la(x,y,170))return;const q=fige?1:souffleDe(i);c.lueur(x,y,(70+60*t)*q,(64+56*t)*q,[255,150,40],.20*t*q);c.lueur(x,y+4,34*t,26*t,[255,205,110],.22*t*q)})
  // Une feuille qui tombe, avec son ombre qui la rejoint
  if(!fige&&P)for(const f of chutes){
   const [,,sx,sy,sw,sh,e0]=f.f,e=e0*f.e,o=(f.d>0?min(1,(f.H-f.d)/26):1-doux((f.t-f.m*.55)/(f.m*.45)))*doux((plateau(f.x,f.y-f.d)+2)/14),vole=min(1,f.d/30),w=sw*e*(1-.62*vole*abs(sin(temps*2.6+f.p))),q=255*f.c;if(o<.02)continue
   c.teindre(P,sx,sy,sw,sh,f.x+2+f.d*.10,f.y+4+f.d*.05,w,sh*e,f.a,[0,0,0,o*.34*(1-.6*min(1,f.d/160))]);c.teindre(P,sx,sy,sw,sh,f.x,f.y-f.d,w,sh*e,f.a+.3*vole*sin(temps*2.2+f.p),[q,q,q,o])
  }
  // La brume de la nuit
  if(tex.volutes&&!fige)for(const b of brumes)if(la(b.x,b.y,b.r*1.4))c.teindre(tex.volutes,b.i*256,0,256,256,b.x,b.y,2.8*b.r,1.5*b.r,b.a,[104,140,204,b.o*(.75+.25*sin(temps*.3+b.p))*borne((b.x+b.r*1.5)/160)*borne((1254+b.r*1.5-b.x)/160)])
  // La lune, entre les branches
  c.lueur(250,60,620,470,[92,130,220],.13+(fige?0:.025*sin(temps*.23)));c.lueur(1130,1180,420,330,[70,110,200],.07)
  if(!fige){
   for(const s of poussieres){const p=s.t/s.m,o=.5*doux(p/.25)*(1-doux((p-.7)/.3))*(.6+.4*sin(temps*1.7+s.p));c.lueur(s.x,s.y,3.4*s.r,3.4*s.r,[255,214,150],o)}
   for(const s of spores){const p=s.t/s.m,o=.85*doux(p/.12)*(1-doux((p-.45)/.55))*(.7+.3*sin(temps*2.6+s.p))*doux((plateau(s.x,s.y)-1)/10);c.lueur(s.x,s.y,4.6*s.r,4.6*s.r,[255,190,84],o)}
  }
  for(const l of lucioles){
   const o=fige?.85:l.o,r=l.r;if(o<.02||!la(l.x,l.y,90))continue
   c.lueur(l.x,l.y+10,76*r,60*r,[255,150,40],.17*o);c.lueur(l.x,l.y,23*r,23*r,[255,164,44],.62*o);c.lueur(l.x,l.y,8.5*r,8.5*r,[255,226,140],o);c.lueur(l.x,l.y,4.4*r,4.4*r,[255,250,225],o)
  }
  c.globalAlpha=1;c.restore()
 }
 const ZONES=[[150,270,380,470],[340,130,560,330],[800,700,1060,960],[880,420,1160,760]]
 // Ombres portées : x, y de l'attache, taille, angle, force, rythme
 const BRANCHES=[[290,345,330,.42,.27,.9],[1000,190,330,2.95,.26,.75],[985,1030,330,-1.15,.26,.83],[310,1000,300,.3,.24,1.02]]
 return {vent,lucioles,pieces,charger,liberer,oublier,peindre,avancer,rafale(p=1){vent.duree=4.6;vent.reste=4.6;vent.pic=p;vent.dans=16},feuille(){prochaine=0},get etat(){return {vent:vent.v,chutes:chutes.length,spores:spores.length,poussieres:poussieres.length,pieces:pieces.length}},get pret(){return !!tex}}
})()

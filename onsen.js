// Onsen sous la neige : un bain chaud dans le froid.
// Un seul vent traverse la scène : il pousse les branches, les feuilles, les flocons et la vapeur.
// L'eau est une vraie surface : chaque bouillon, chaque flocon y lance une onde qui voyage, ralentit
// sur les hauts-fonds et rebondit sur les pierres.
// Repère : l'image d'origine, 1254 unités de côté, plateau centré en (627, 598.5).
const onsen=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,exp,random,sqrt,floor}=Math,TAU=2*PI
 const A=1.0477,CX=627,CY=598.5,K=1254/800
 const borne=(v,a=0,b=1)=>v<a?a:v>b?b:v,doux=v=>(v=borne(v),v*v*(3-2*v)),entre=([a,b])=>a+(b-a)*random()
 let tex=null,attente=null,temps=0,avant=0
 const image=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=catalogAsset(src)})
 // ---- Chargement, gardé seulement pendant qu'on est dans ce jardin.
 function charger(){
  if(!peinture)return Promise.resolve()
  return attente??=(async()=>{
   const essai=u=>peinture.charger(catalogAsset(u),true).catch(()=>new Promise(r=>setTimeout(r,300)).then(()=>peinture.charger(catalogAsset(u),true))).catch(()=>null)
   const plantes=await essai('onsen_plantes.webp'),givre=await essai('onsen_givre.webp'),[eau,rayons,volutes]=await Promise.all(['onsen_eau.webp','onsen_rayons.webp','onsen_volutes.webp'].map(image))
   if(eau)sonder(eau)
   tex={plantes,givre,eau,rayons,volutes};reprendre()
  })()
 }
 function liberer(){if(tex)for(const t of Object.values(tex))t?.close?.();tex=null;attente=null}
 function oublier(){tex=null;attente=null}
 // ---- Le vent. Il avance de gauche à droite : ce qui est à droite le sent plus tard.
 const PAS=1/60,CELERITE=430,trace=new Float32Array(256);let tete=0
 const vent={v:0,but:0,base:.25,rafale:0,dans:5,reste:0,pic:0,duree:1}
 function souffler(dt){
  vent.dans-=dt
  if(vent.dans<0&&vent.reste<=0){vent.duree=2.6+random()*3;vent.reste=vent.duree;vent.pic=(.55+.55*random())*(.75+.5*force);vent.dans=vent.duree+entre(force>.7?[4,11]:[8,22])}
  let g=0;if(vent.reste>0){vent.reste-=dt;const p=1-vent.reste/vent.duree;g=vent.pic*doux(p/.28)*(1-doux((p-.45)/.55))}
  const but=.20+.16*force+.10*sin(temps*.23)+.07*sin(temps*.61+2)+.05*sin(temps*1.7+1)+g
  vent.v+=(but-vent.v)*(1-exp(-dt*3.2));tete=(tete+1)&255;trace[tete]=vent.v
 }
 const ventEn=x=>{const r=borne(x/CELERITE/PAS,0,254);return trace[(tete-floor(r)+256)&255]}
 // ---- La météo : accalmie, quelques flocons, une neige douce, une forte chute. Tout est tiré au hasard.
 const ciels={
  accalmie:{f:[0,.03],s:[30,75],puis:[['flocons',.75],['douce',.25]]},
  flocons:{f:[.12,.24],s:[60,150],puis:[['douce',.5],['forte',.2],['accalmie',.3]]},
  douce:{f:[.38,.56],s:[80,190],puis:[['forte',.42],['flocons',.43],['accalmie',.15]]},
  forte:{f:[.85,1],s:[75,170],puis:[['douce',.65],['flocons',.35]]}
 }
 const meteo={nom:'douce',but:.45,reste:40+random()*60,I:.42,p:[random()*9,random()*9]}
 let force=.42,givre=.55
 function changer(nom){
  if(!nom){let x=random();for(const [n,q] of ciels[meteo.nom].puis){nom=n;x-=q;if(x<0)break}}
  meteo.nom=nom;meteo.but=entre(ciels[nom].f);meteo.reste=entre(ciels[nom].s)
 }
 function evoluer(dt){
  if((meteo.reste-=dt)<0)changer()
  // Une chute de neige s'installe doucement et se retire plus doucement encore.
  meteo.I+=(meteo.but-meteo.I)*(1-exp(-dt/(meteo.but>meteo.I?9:14)))
  force=max(0,meteo.I*(1+.22*sin(temps*.19+meteo.p[0])+.12*sin(temps*.47+meteo.p[1])))
  // La neige au sol : elle tient un peu, puis fond sur la pierre tiédie par la source.
  givre=borne(givre+dt*(force*.019-.0065-.006*givre))
 }
 // ---- L'eau : équation des ondes sur une grille. La vitesse suit la profondeur.
 // On regarde le bain de biais : une case couvre 5 unités en largeur et 2,5 en hauteur.
 const NX=226,NY=108,EX=128,LX=1126,LY=270,n_=NX*NY
 const H=new Float32Array(n_),U=new Float32Array(n_),C2=new Float32Array(n_),perte=new Float32Array(n_),ecume=new Float32Array(n_),mouille=new Uint8Array(n_),champ=new Uint8Array(4*n_)
 let vG=new Int32Array(0),pret=false
 function sonder(img){
  const c=document.createElement('canvas');c.width=NX;c.height=NY;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,NX,NY)
  const d=g.getImageData(0,0,NX,NY).data,l=[]
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
   const k=j*NX+i,a=d[4*k+3]>120;mouille[k]=a?1:0;C2[k]=.05+.15*d[4*k]/255
   // En haut de l'image le bain continue : l'onde sort au lieu de rebondir.
   perte[k]=.9966-.05*max(0,1-j/7)**2-.02*max(0,1-(i-8)/10)**2*(j<40?1:0)
   if(a)l.push(k)
  }
  vG=Int32Array.from(l);pret=l.length>100
 }
 const caseDe=(x,y)=>{const i=(x-EX)/5|0,j=y/2.5|0;return i>0&&j>0&&i<NX-1&&j<NY-1?j*NX+i:-1}
 const dansEau=(x,y)=>{const k=caseDe(x,y);return k>=0&&mouille[k]===1}
 // Un choc : creux au centre, bourrelet autour. Le volume d'eau reste le même.
 function choc(x,y,r,f){
  const ci=(x-EX)/5,cj=y/2.5,R=r/5
  for(let j=floor(cj-2.2*R);j<=cj+2.2*R;j++)for(let i=floor(ci-2.2*R);i<=ci+2.2*R;i++){
   if(i<1||j<1||i>=NX-1||j>=NY-1)continue
   const q=((i-ci)**2+(j-cj)**2)/(R*R),k=j*NX+i;if(mouille[k])U[k]+=f*(1-q)*exp(-q)
  }
 }
 // Les remous : l'eau chaude remonte du fond, par poussées irrégulières.
 const sources=[{x:540,y:128,r:25,g:1},{x:842,y:156,r:21,g:.85},{x:690,y:62,r:17,g:.6},{x:400,y:205,r:15,g:.55}].map(s=>({...s,a:random(),but:.7,t:random()*4}))
 const CHUTE={x:268,y:234}
 let bulles=[]
 // L'écume se dépose en tache douce, pas case par case.
 function mousser(x,y,q){const k=caseDe(x,y);if(k<NX*2)return;for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){const c=k+j*NX+i;if(c<n_&&mouille[c])ecume[c]=min(1,ecume[c]+q*(1-.22*abs(i))*(1-.35*abs(j)))}}
 // Le bain a ses humeurs : il s'apaise un moment, puis se ranime.
 const bain={a:.22,but:.22,t:20+20*random(),calme:true}
 function bouillir(dt){
  if((bain.t-=dt)<0){bain.calme=!bain.calme;bain.but=bain.calme?.05+.13*random():.30+.20*random();bain.t=bain.calme?28+30*random():10+10*random()}
  bain.a+=(bain.but-bain.a)*(1-exp(-dt*.3))
  for(const s of sources){
   if((s.t-=dt)<0){s.t=1.5+5*random();s.but=random()<.22?.12:.45+.6*random()}
   s.a+=(s.but-s.a)*(1-exp(-dt*1.1));const f=s.a*s.g*bain.a
   if(random()<dt*19*f){const a=random()*TAU,q=s.r*sqrt(random());choc(s.x+q*cos(a),s.y+.5*q*sin(a),10+8*random(),-(.5+.7*random())*.42*(.55+.45*bain.a))}
   if(random()<dt*11*f&&bulles.length<90){const a=random()*TAU,q=s.r*1.25*sqrt(random());bulles.push({x:s.x+q*cos(a),y:s.y+.5*q*sin(a),t:0,m:.35+.8*random(),r:1.3+2.9*random()**2,dx:cos(a)*7,dy:sin(a)*3.5})}
   mousser(s.x+(random()-.5)*1.7*s.r,s.y+(random()-.5)*.85*s.r,dt*6.3*f)
  }
  // La source tombe de la pierre : des paquets d'eau frappent sans cesse la surface.
  if(random()<dt*16)choc(CHUTE.x+22+(random()-.5)*16,CHUTE.y-2+(random()-.5)*8,8+5*random(),-.16-.16*random())
  for(const b of bulles){b.t+=dt;b.x+=b.dx*dt;b.y+=b.dy*dt;if(b.t>b.m){b.fini=true;choc(b.x,b.y,6,.10*b.r/3)}}
  bulles=bulles.filter(b=>!b.fini)
 }
 function onduler(){
  // Deux temps : la pente tire la vitesse, la vitesse porte la hauteur. Une pierre renvoie l'onde.
  const l=vG,L=l.length
  for(let q=0;q<L;q++){
   const k=l[q],h=H[k],a=mouille[k-1]?H[k-1]:h,b=mouille[k+1]?H[k+1]:h,c=k>=NX&&mouille[k-NX]?H[k-NX]:h,d=mouille[k+NX]?H[k+NX]:h
   U[k]=(U[k]+C2[k]*(a+b+c+d-4*h))*perte[k]
  }
  let m=0;for(let q=0;q<L;q++){const k=l[q];const h=H[k]+U[k];H[k]=h*(.9992-min(.02,abs(h)*.0009));m+=H[k]}
  // Le niveau moyen du bain ne dérive pas.
  m/=L;for(let q=0;q<L;q++)H[l[q]]-=m*.05
 }
 let tour=0
 function diffuser(){
  // L'écume s'étale et se défait.
  const l=vG,L=l.length
  for(let q=(tour++)&1;q<L;q+=2){const k=l[q],m=(mouille[k-1]?ecume[k-1]:0)+(mouille[k+1]?ecume[k+1]:0)+(k>=NX&&mouille[k-NX]?ecume[k-NX]:0)+(mouille[k+NX]?ecume[k+NX]:0);ecume[k]=(ecume[k]+.045*(m-4*ecume[k]))*.968}
 }
 const oct=v=>v<0?0:v>255?255:v
 function encoder(){
  const l=vG,L=l.length
  for(let q=0;q<L;q++){
   const k=l[q],h=H[k],a=mouille[k-1]?H[k-1]:h,b=mouille[k+1]?H[k+1]:h,c=k>=NX&&mouille[k-NX]?H[k-NX]:h,d=mouille[k+NX]?H[k+NX]:h,i=4*k
   champ[i]=oct(128+150*(b-a));champ[i+1]=oct(128+150*(d-c));champ[i+2]=oct(128-170*(a+b+c+d-4*h));champ[i+3]=oct(255*ecume[k])
  }
 }
 // ---- La neige. Chaque flocon tombe vers un endroit précis, à sa vitesse limite, porté par le vent.
 let flocons=[],poses=[],poudre=[],reserve=0
 const vue={g:0,d:1254,h:0,b:1254}
 function regarder(){const z=zone;if(!z)return;const X=v=>(v*K-627)/A+CX,Y=v=>(v*K-627)/A+CY;vue.g=X(z.g);vue.d=X(z.d);vue.h=Y(z.h);vue.b=Y(z.b)}
 const plateau=(x,y)=>max(abs(x-CX),abs(y-CY))-emprise*K/A
 const LAMPES=[{x:115,y:818,sol:900,i:1,v:0,e:random()*9},{x:1148,y:408,sol:492,i:1,v:0,e:random()*9}]
 const chaleur=(x,y)=>{let m=0;for(const l of LAMPES)m=max(m,l.i*exp(-(((x-l.x)/135)**2+((y-l.y)/135)**2)));return m}
 function lacher(d){
  const q=random(),n=.45+1.05*q*q,x=vue.g-160+random()*(vue.d-vue.g+200),y=vue.h-10+random()*(vue.b-vue.h+120)
  const h=260+420*random();flocons.push({x,y,d:d===undefined?h:h*d,h,n,v:(30+44*n)*(.88+.24*random()),r:(1.75+2.35*n*n)*(.85+.3*random()),s:random()*3|0,a:random()*TAU,va:(random()-.5)*2.4,p:random()*TAU,w:1.1+1.5*random(),z:5+11*random(),o:n>1.2?.66:.8+.2*random()})
 }
 function neiger(dt){
  const aire=(vue.d-vue.g+200)*(vue.b-vue.h+130)/1.57e6,taux=(2+62*force+120*force*force)*aire
  reserve+=dt*taux;while(reserve>1){reserve--;if(flocons.length<780)lacher()}
  for(const f of flocons){
   const u=ventEn(f.x)
   f.d-=f.v*dt*(1-.16*min(1,u));f.x+=(u*(40+22*f.n)+f.z*sin(temps*f.w+f.p))*dt;f.a+=f.va*dt*(1+u)
   // Au-dessus du bain, l'air chaud monte : les flocons ralentissent et fondent.
   if(f.d<=0){f.fini=true;toucher(f)}
  }
  flocons=flocons.filter(f=>!f.fini)
  for(const p of poses)p.t+=dt*(1+5*p.c);poses=poses.filter(p=>p.t<p.m)
  for(const p of poudre){const u=ventEn(p.x);p.t+=dt;p.vy+=(p.lim-p.vy)*dt*3;p.vx+=(u*52-p.vx)*dt*2.2;p.x+=p.vx*dt;p.y+=p.vy*dt}
  poudre=poudre.filter(p=>p.t<p.m)
 }

 function toucher(f){
  const {x,y}=f
  if(dansEau(x,y)){choc(x,y,6,-.07*f.n);return}
  // Posé sur la pierre, il tient quelques secondes puis fond. Près d'une lampe, il fond bien plus vite.
  if(y>324&&x>80&&x<1190&&plateau(x,y)>4&&poses.length<420)poses.push({x,y,r:f.r*.92,s:f.s,a:f.a,t:0,m:9+12*random()+7*force,c:chaleur(x,y)})
 }
 // Une rafale fait tomber la neige des branches.
 function secouer(x,y,n,f){for(let i=0;i<n;i++)poudre.push({x:x+(random()-.5)*46,y:y+(random()-.5)*16,vx:0,vy:6,lim:26+46*random(),t:0,m:1.5+1.7*random(),r:.8+1.9*random()**2,o:.5+.45*random()});volute(x,y+6,18,.34*f,true)}
 // ---- La vapeur naît sur l'eau, monte, s'élargit et se défait dans le vent.
 let volutes=[],attenteV=0
 function volute(x,y,r,o,neige){volutes.push({x,y,vx:0,vy:neige?16:-7,r,o,i:random()*3|0,a:random()*TAU,va:(random()-.5)*.16,t:0,m:neige?2.4:5.5+4*random(),neige})}
 function fumer(dt){
  attenteV-=dt
  while(attenteV<0){
   attenteV+=.13+.08*random()
   if(volutes.length>60)break
   let x,y;if(random()<.42){const s=sources[random()*sources.length|0];x=s.x+(random()-.5)*60;y=s.y+(random()-.5)*26}else if(random()<.16){x=CHUTE.x+random()*40;y=CHUTE.y-6}else{x=250+random()*760;y=40+random()*215}
   if(x<vue.g-150||x>vue.d+110||!dansEau(x,y))continue
   volute(x,y,27+24*random(),.40+.26*random())
  }
  for(const v of volutes){
   const u=ventEn(v.x);v.t+=dt;v.vx+=(u*58-v.vx)*dt*1.1;v.vy+=((v.neige?20:-21+9*min(1,u))-v.vy)*dt*.8
   v.x+=v.vx*dt+5*sin(temps*.7+v.a*3)*dt;v.y+=v.vy*dt;v.a+=v.va*dt*(1+2*u);v.r+=dt*(v.neige?13:11+9*u)
  }
  volutes=volutes.filter(v=>v.t<v.m)
 }
 // ---- Les plantes : ressorts poussés par le vent. Une branche chargée de neige est lourde et lente, une feuille est vive.
 // Une marionnette : chaque pièce est rigide et tourne sur son attache. Rien ne s'étire.
 const pieces=plantesOnsen.map(([nom,par,sx,sy,sw,sh,x,y,w,h,px,py,genre,k])=>{
  const dx=x+w/2-px,dy=y+h/2-py,d=hypot(dx,dy)||1,r=random()
  // Une plaque chargée de neige est lourde et lente, une feuille est vive.
  const W={feuille:6.2+55/(10+d)+r,fleur:4.6+r,bouton:5.6+r,plaque:2.5+46/(20+d)+.5*r,arbre:1.9,linge:3.7,neige:2.4,cape:3}[genre]
  const F={feuille:.115,fleur:.06,bouton:.10,plaque:.030,arbre:.0085,linge:.17,neige:.012,cape:0}[genre]*k
  // Le vent pousse de gauche à droite : ce qui dépasse en haut penche à droite, ce qui pend est soulevé.
  return {nom,par,sx,sy,sw,sh,x,y,w,h,px,py,genre,W,F,bras:borne(.5+.5*((-dy+.3*dx)/d)*1.5)*2-1||1,e:random()*TAU,cx:x+w/2,cy:y+h/2,a:0,v:0,repit:2*random()}
 }),nommees={}
 for(const p of pieces){p.par=nommees[p.par]||null;nommees[p.nom]=p}
 for(const p of pieces)if(abs(p.bras)<.45)p.bras=p.bras<0?-.45:.45
 function plier(dt){
  for(const p of pieces){
   if(!p.F)continue
   const u=ventEn(p.cx),lent=p.genre==='plaque'||p.genre==='arbre'||p.genre==='neige'
   const pousse=1.0*(1-exp(-1.15*max(0,u))),fr=lent?p.W*.55:p.W*.62
   const but=p.F*(p.bras*pousse*(lent?.8:.7)+(.10+.62*u)*(.62*sin(temps*fr+p.e)+.38*sin(temps*fr*1.63+p.e*2.3)))
   p.v+=(-p.W*p.W*(p.a-but)-p.W*(lent?.42:.5)*p.v)*dt;p.a+=p.v*dt
   p.repit-=dt
   if(p.genre==='plaque'&&u>.72&&p.repit<0&&abs(p.v)>.014){p.repit=2.4+4*random();secouer(p.cx+(random()-.5)*p.w*.5,p.cy+p.h*.25,11,.9)}
  }
 }
 // Chaque pièce tourne sur son attache et plie à peine vers la pointe, qui arrive avec un léger retard.
 const SOUPLE={feuille:.5,linge:.6,plaque:.42,bouton:.25}
 for(const p of pieces){
  const nx=p.w>90?8:5,ny=p.h>90?6:4,N=(nx+1)*(ny+1),m=p.m={N,x:new Float32Array(N),y:new Float32Array(N),uv:new Float32Array(2*N),pos:new Float32Array(2*N),f:[]}
  for(let k=0,j=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){m.x[k]=p.x+p.w*i/nx;m.y[k]=p.y+p.h*j/ny;m.uv[2*k]=p.sx+p.sw*i/nx;m.uv[2*k+1]=p.sy+p.sh*j/ny;if(i<nx&&j<ny)m.f.push(k,k+1,k+nx+2,k+nx+1)}
  p.long=max(...[[p.x,p.y],[p.x+p.w,p.y],[p.x,p.y+p.h],[p.x+p.w,p.y+p.h]].map(([x,y])=>hypot(x-p.px,y-p.py)));p.pli=SOUPLE[p.genre]||0
 }
 function poser(c,p,fige){
  const m=p.m;c.globalAlpha=1
  for(let k=0;k<m.N;k++){
   let x=m.x[k],y=m.y[k]
   // Sa propre attache d'abord, puis la branche ou la feuille qui la porte.
   if(!fige)for(let q=p;q;q=q.par){const dx=x-q.px,dy=y-q.py;let a=q.a;if(q.pli){const t=min(1,hypot(dx,dy)/q.long);a+=q.pli*(q.a-.45*q.v/q.W)*t*sqrt(t)}const u=cos(a),v=sin(a);x=q.px+dx*u-dy*v;y=q.py+dx*v+dy*u}
   m.pos[2*k]=x;m.pos[2*k+1]=y
  }
  c.tissu(tex.plantes,m.f,m.pos,m.uv,tex.plantes.width,tex.plantes.height)
 }
 // ---- Les lampes : une flamme derrière du papier. Elle respire, et vacille quand le vent passe.
 function vaciller(dt){
  for(const l of LAMPES){
   const u=ventEn(l.x),but=1+.07*sin(temps*1.3+l.e)+.05*sin(temps*2.9+l.e*2)-.20*max(0,u-.45)*(1+sin(temps*11+l.e))
   l.v+=(46*(but-l.i)-7*l.v)*dt+(random()-.5)*(.5+2.2*max(0,u-.3))*sqrt(dt)*.55;l.i=borne(l.i+l.v*dt,.45,1.3)
  }
 }
 // ---- Le pied de la cascade : l'eau s'écrase, blanchit, roule vers le large et se défait.
 let gouttes=[],ecumes=[],cadence=0
 // Le galet du premier plan cache le bas de la mousse.
 const galet=x=>x<222?233:234+20*min(1,max(0,(x-232)/66))**2
 function jaillir(dt){
  cadence+=dt*95
  while(cadence>1){
   cadence--;if(ecumes.length>190)break
   const g=random()<.36,f=random(),x=CHUTE.x+(random()-.5)*26
   ecumes.push({x,y:CHUTE.y-2-5*random(),vx:g?-(12+95*f*f):14+88*f*f*f,vy:(random()-.5)*(g?12:26),z:0,vz:10+20*random(),t:0,m:.7+1.5*random(),r:1.7+2.3*random(),n:.72+.28*random(),e:random()*TAU})
  }
  for(const q of ecumes){
   q.t+=dt;const k=exp(-dt*1.9);q.vx*=k;q.vy*=k;q.vz-=78*dt;q.z+=q.vz*dt;if(q.z<0){q.z=0;q.vz*=-.25}
   q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.x<206)q.vx=abs(q.vx)*.3
  }
  ecumes=ecumes.filter(q=>q.t<q.m)
  if(random()<dt*26&&gouttes.length<40){const a=-PI/2+(random()-.5)*1.7,v=26+40*random();gouttes.push({x:CHUTE.x+(random()-.5)*22,y:CHUTE.y-3,vx:cos(a)*v+7,vy:sin(a)*v,t:0,r:.38+.5*random()*random(),sol:CHUTE.y+1+4*random()})}
  for(const g of gouttes){g.t+=dt;g.vy+=230*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;if(g.y>g.sol&&g.vy>0)g.fini=true}
  gouttes=gouttes.filter(g=>!g.fini&&g.t<1)
 }
 let bloc=0
 function avancer(dt){
  temps+=dt;evoluer(dt);souffler(dt);plier(dt);vaciller(dt);neiger(dt);fumer(dt)
  if(pret){bouillir(dt);jaillir(dt);onduler();bloc=(bloc+1)&1;if(bloc)diffuser()}
 }
 // À l'arrivée, le jardin vit déjà : le bain bouge, la neige est en l'air.
 function reprendre(){
  if(!pret)return
  regarder();flocons=[];const n=(10+300*force+560*force*force)*((vue.d-vue.g+200)*(vue.b-vue.h+130)/1.57e6)*.8;for(let i=0;i<n;i++)lacher(random())
  if(!volutes.length)for(let i=0;i<260;i++){temps+=PAS;souffler(PAS);fumer(PAS);plier(PAS);bouillir(PAS);jaillir(PAS);onduler();if(i&1)diffuser()}
 }
 // ---- Petite planche : trois flocons mous et une bulle.
 let planche=null
 function outils(){
  if(planche)return planche
  const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d')
  const tache=(x,y,r,o)=>{const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,'rgba(255,255,255,'+o+')');d.addColorStop(.55,'rgba(255,255,255,'+o*.72+')');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(x-r,y-r,2*r,2*r)}
  ;[[[32,32,22,1]],[[27,29,17,1],[39,35,14,.95],[31,41,11,.9]],[[32,27,15,1],[24,36,13,.95],[41,37,14,.95],[33,33,15,.9]]].forEach((t,i)=>t.forEach(([x,y,r,o])=>tache(i*64+x,y,r,o)))
  g.translate(192,0);g.strokeStyle='rgba(235,250,255,.95)';g.lineWidth=3.2;g.beginPath();g.arc(32,32,20,0,TAU);g.stroke();const d=g.createRadialGradient(32,36,2,32,32,20);d.addColorStop(0,'rgba(200,235,245,.10)');d.addColorStop(1,'rgba(225,245,252,.5)');g.fillStyle=d;g.beginPath();g.arc(32,32,20,0,TAU);g.fill();tache(25,24,7,1)
  return planche=c
 }
 const sprite=(c,i,x,y,r,a,t)=>c.teindre(planche,i*64,0,64,64,x,y,2.9*r,2.9*r,a,t)
 // La lame d'eau de la source, selon sa chute : lente à la lèvre de la pierre, rapide en bas.
 const LAME=(()=>{
  const P=[[219,170.6,8.6],[223.5,172.6,9.8],[231,176.6,11.4],[240,183.5,12.6],[249.5,195.5,13],[257,209.5,13],[263,223,12.8],[267.5,237,13.4]],L=[0]
  for(let i=1;i<P.length;i++)L.push(L[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
  const fin=L[L.length-1],lisse=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
  const en=s=>{let i=1;while(i<P.length-1&&L[i]<s*fin)i++;const t=(s*fin-L[i-1])/(L[i]-L[i-1]),a=P[max(0,i-2)],b=P[i-1],c=P[i],d=P[min(P.length-1,i+1)];return [0,1,2].map(k=>lisse(a[k],b[k],c[k],d[k],t))}
  const o=[];for(let j=0;j<=22;j++){const s=j/22,[x,y,w]=en(s),[x0,y0]=en(max(0,s-.01)),[x1,y1]=en(min(1,s+.01)),l=hypot(x1-x0,y1-y0)||1;o.push({x,y,w,u:(x1-x0)/l,v:(y1-y0)/l,s:(sqrt(.16+3.36*s)-.4)/1.476})}
  return o
 })()
 function source(c,fige){
  const boule=q=>{
   const p=q.t/q.m,y=q.y-q.z*.5,bas=borne((galet(q.x)-y)/3.2);if(bas<=0)return
   const o=min(1,p*7)*(1-doux((p-.35)/.65))*bas,r=q.r*(.8+.75*sqrt(p))*(1-.35*p),n=q.n
   // Au pied elle est ronde ; en s'éloignant elle s'étale à plat et devient transparente.
   const loin=doux((abs(q.x-CHUTE.x)-14)/34),l=2.9*r*(1+1.5*loin),h=2.9*r*(1-.55*loin),v=.9*o*(1-.72*loin)
   c.teindre(planche,64+64*(q.r*7&1),0,64,64,q.x,y+1,l*1.12,h*1.1,0,[146*n,180*n,204*n,.40*v]);c.teindre(planche,64+64*(q.r*9&1),0,64,64,q.x,y,l,h,0,[min(250,255*n+14),min(252,255*n+19),min(255,255*n+24),.66*v])
  }
  // La mousse du fond, la lame d'eau, puis la mousse qui roule devant.
  for(const q of ecumes)if(q.y<CHUTE.y-4.2)boule(q)
  c.lame(LAME,fige?0:temps*1.75,1)
  for(const q of ecumes)if(q.y>=CHUTE.y-4.2)boule(q)
 }
 // ---- Une image
 function peindre(c,t,fige){
  if(!tex){charger();return}
  regarder()
  if(!fige){let dt=avant?min(.05,max(0,t-avant)):0;avant=t;reste+=dt;let n=0;while(reste>=PAS&&n++<4){avancer(PAS);reste-=PAS}if(n>4)reste=0}
  outils();const voit=(x0,y0,x1,y1)=>x1>vue.g&&x0<vue.d&&y1>vue.h&&y0<vue.b
  c.save();c.translate(627-CX*A,627-CY*A);c.scale(A,A)
  if(tex.eau&&pret&&voit(EX,0,1254,LY)){
   if(!fige)encoder();else champ.fill(128).forEach((_,i)=>{if((i&3)===3)champ[i]=0})
   c.bain(fond(),tex.eau,champ,NX,NY,EX,0,LX,LY,[(627+(EX-CX)*A)/1254,(627-CY*A)/1254,LX*A/1254,LY*A/1254],fige?0:temps,fige?.2:.22+.34*min(1.1,vent.v),LAMPES.map(l=>l.i))
   if(!fige){
    for(const b of bulles){const p=b.t/b.m;c.globalAlpha=1;sprite(c,3,b.x,b.y,b.r*(.45+.55*min(1,p*2.2)),0,[225,245,250,.8*min(1,p*5)])}
   }
   if(voit(185,150,330,260)){source(c,fige);if(!fige)for(const g of gouttes)sprite(c,0,g.x,g.y,g.r,0,[236,248,253,.85])}
  }
  // La neige qui tient sur la pierre, puis les derniers flocons posés.
  if(tex.givre&&givre>.02)c.givre(tex.givre,70,320,1130,934,.32+.20*givre,.80*min(1,givre*4))
  for(const p of poses){const q=p.t/p.m,o=q<.04?q/.04:1-doux((q-.35)/.65);sprite(c,p.s,p.x,p.y,p.r*(1-.35*q),p.a,[238,243,253,.88*o])}
  // Les lampes éclairent le sol ; la neige dans l'air élargit leur halo.
  const brume=min(1,force*.9)
  if(tex.rayons)LAMPES.forEach((l,i)=>{const [x,y]=i?[930,290]:[60,690],k=255*borne((l.i-.45)*.95);c.teindre(tex.rayons,i*270,0,270,300,x+135,y+150,270,300,0,[k,k,k,0],true)})
  for(const l of LAMPES){if(!voit(l.x-330,l.y-330,l.x+330,l.y+330))continue
   c.lueur(l.x,l.sol-8,235*(.9+.12*l.i),120*(.9+.12*l.i),[255,138,42],.15*l.i);c.lueur(l.x,l.y,(200+90*brume)*(.86+.16*l.i),(200+90*brume)*(.86+.16*l.i),[255,146,56],(.15+.10*brume)*l.i*l.i);c.lueur(l.x,l.y,86,98,[255,180,92],.12*l.i*l.i)}
  const nue=v=>{const p=v.t/v.m,o=v.o*doux(p/.2)*(1-doux((p-.3)/.7)),w=chaleur(v.x,v.y),lum=v.neige?[240,245,255]:[214+30*w,228-4*w,238-60*w];c.teindre(tex.volutes,v.i*256,0,256,256,v.x,v.y,2.5*v.r,2.15*v.r,v.a,[...lum,o])}
  if(tex.volutes&&!fige)for(const v of volutes)if(!v.neige&&voit(v.x-v.r*1.3,v.y-v.r*1.3,v.x+v.r*1.3,v.y+v.r*1.3))nue(v)
  if(tex.plantes)for(const p of pieces)if(voit(p.x-14,p.y-14,p.x+p.w+14,p.y+p.h+14))poser(c,p,fige)
  // Les lampes sont devant les plantes proches : un dernier souffle de lumière sur tout ce qui les entoure.
  for(const l of LAMPES)if(voit(l.x-240,l.y-240,l.x+240,l.y+240))c.lueur(l.x,l.y,150+60*brume,160+60*brume,[255,150,66],(.07+.07*brume)*l.i*l.i)
  if(!fige){
   for(const v of volutes)if(v.neige)nue(v)
   for(const p of poudre)sprite(c,0,p.x,p.y,p.r,0,[246,249,255,p.o*(1-doux((p.t/p.m-.5)/.5))])
   for(const f of flocons){
    const y=f.y-f.d;if(!voit(f.x-9,y-9,f.x+9,y+9))continue
    const bord=doux((plateau(f.x,y)-1)/26),eau=f.d<46&&f.y<268?f.d/46:1,o=f.o*bord*min(1,(f.h-f.d)/50)*(.35+.65*eau)*(f.d<14&&f.y>324?.9:1);if(o<.02)continue
    // Un flocon qui passe devant une lampe prend sa couleur.
    const w=chaleur(f.x,y);sprite(c,f.s,f.x,y,f.r,f.a,[238+17*w,244-20*w,255-105*w,o])
   }
  }
  c.globalAlpha=1;c.restore()
 }
 let reste=0
 return {meteo,vent,changer,charger,liberer,oublier,peindre,avancer,pieces,bain,rafale(p=1){vent.duree=4.2;vent.reste=4.2;vent.pic=p;vent.dans=14},regler(f,g){meteo.I=meteo.but=f;if(g!==undefined)givre=g},get force(){return force},get givre(){return givre},get etat(){return {flocons:flocons.length,poses:poses.length,volutes:volutes.length,bulles:bulles.length,hmax:H.reduce((a,b)=>max(a,abs(b)),0),vent:vent.v,force,givre}},get pret(){return !!tex}}
})()

// Engawa sous la pluie : le jardin vu depuis la véranda.
// Chaque goutte a une destination. Une feuille plie et se redresse, une fleur sursaute, l'étang fait des ronds.
// Repère du dehors : 1254 unités de large, seuil de bois à 409.
const engawa=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,atan2,exp,random}=Math,TAU=2*PI
 const SEUIL=409,GAUCHE=170,DROITE=1084,PLANCHER=311
 let tex=null,attente=null,masque=null
 const image=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=catalogAsset(src)})
 // ---- Chargement : trois images, gardées seulement pendant qu'on est dans ce jardin.
 function charger(){
  if(!peinture)return Promise.resolve()
  return attente??=(async()=>{
   const essai=u=>peinture.charger(catalogAsset(u),true).catch(()=>new Promise(r=>setTimeout(r,300)).then(()=>peinture.charger(catalogAsset(u),true))).catch(()=>null)
   let [dehors,objets,m]=[await essai('engawa_dehors.webp'),await essai('engawa_objets.webp'),await image('engawa_etang.webp')]
   // Carte graphique saturée : le jardin s'affiche quand même, dans sa version légère.
   if(!dehors){const i=await image('papier_engawa_entier.webp');if(i){const c=document.createElement('canvas');c.width=1254;c.height=412;c.getContext('2d').drawImage(i,627*.19,0,1254*.81,412*.81,0,0,1254,412);dehors=c}}
   masque=m;tex={dehors,objets}
  })()
 }
 function liberer(){if(tex)for(const t of Object.values(tex))t?.close?.();tex=null;attente=null;vider()}
 function oublier(){tex=null;attente=null}
 // ---- Les feuilles : pivot, pointe, ressort.
 const F=feuillesEngawa.map(([u,v,w,h,x,y,l,g,px,py,tx,ty,r,fleur])=>{
  const dx=tx-px,dy=ty-py,long=max(5,hypot(dx,dy))
  // Le sens qui fait descendre la pointe ; une feuille déjà pendante se tord un peu.
  return {u,v,w,h,x:x-px,y:y-py,l,g,px,py,tx,ty,r,fleur,long,sens:dx>=0?1:-1,bras:min(1,.35+abs(dx)/long),a:0,va:0,e:random()*TAU,cx:x+l/2,cy:y+g/2,poids:0}
 })
 const G=[];for(const f of F)(G[f.r]??={f:[],y:0,v:0,e:random()*TAU}).f.push(f)
 // ---- La toile souple. La peinture n'est jamais découpée : chaque feuille tire sur les sommets qu'elle tient,
 // et la toile suit sans pli ni bord. Pierres, bois, lanterne et eau ne bougent pas.
 const T=tissuEngawa,NS=T.nx*T.ny,repos=new Float32Array(2*NS),toile=new Float32Array(2*NS),prises=[],mailles=[],mou=new Float32Array(NS)
 for(let i=0;i<NS;i++){repos[2*i]=T.x+i%T.nx*T.p;repos[2*i+1]=(i/T.nx|0)*T.p}
 {const tenu=new Uint8Array(NS)
  T.w.forEach((q,j)=>{let s=0;const l=[];for(let k=0;k<q.length;k+=2){s+=q[k];tenu[s]=1;mou[s]+=q[k+1]/100;l.push(s,q[k+1]/100)}prises.push(l)})
  for(let y=0;y<T.ny-1;y++)for(let x=0;x<T.nx-1;x++){const a=y*T.nx+x;if(tenu[a]||tenu[a+1]||tenu[a+T.nx]||tenu[a+T.nx+1])mailles.push(a,a+1,a+T.nx+1,a+T.nx)}
 }
 function tendre(){
  toile.fill(0)
  F.forEach((f,j)=>{
   const l=prises[j];if(!l.length)return
   const a=1.25*angle(f),y=G[f.r].y,k=cos(a)-1,s=sin(a)
   for(let i=0;i<l.length;i+=2){const v=2*l[i],w=l[i+1],dx=repos[v]-f.px,dy=repos[v+1]-f.py;toile[v]+=w*(dx*k-dy*s);toile[v+1]+=w*(dx*s+dy*k+y)}
  })
  // Une brise traverse le feuillage de gauche à droite, et monte par moments.
  const b=.5+.3*sin(temps*.21)+.3*sin(temps*.13+1.7)
  for(let i=0;i<NS;i++)if(mou[i]>.02){const v=2*i,x=repos[v],y=repos[v+1],m=min(1,mou[i])*b;toile[v]+=m*(1.7*sin(temps*1.05-x*.021+y*.012)+.7*sin(temps*2.2-x*.055-y*.03));toile[v+1]+=m*.6*sin(temps*1.3-x*.03+1)}
  // Un coup fort s'amortit : la toile ne se replie jamais.
  for(let v=0;v<2*NS;v+=2){const d=hypot(toile[v],toile[v+1]);if(d){const q=1/(1+d/11);toile[v]=repos[v]+toile[v]*q;toile[v+1]=repos[v+1]+toile[v+1]*q}else{toile[v]=repos[v];toile[v+1]=repos[v+1]}}
 }
 // Tirage : une feuille large reçoit plus de gouttes ; seules celles devant nous sont atteintes.
 let cumul=[],somme=0
 for(const f of F){f.poids=(f.l*f.g)**1.2*(f.cy>18&&f.cx>GAUCHE&&f.cx<DROITE?1:0);somme+=f.poids;cumul.push(somme)}
 const tirer=()=>{const x=random()*somme;let a=0,b=cumul.length-1;while(a<b){const m=a+b>>1;cumul[m]<x?a=m+1:b=m}return F[a]}
 // ---- Autres destinations, relevées sur l'image : pierres, planches mouillées, eau.
 const pierres=[[527,262,42,14],[595,132,28,10],[765,268,34,12],[778,226,34,10],[818,188,30,9],[847,157,26,7],[870,131,22,5],[868,114,20,4],[868,100,17,3],[434,88,44,14],[1013,291,24,7]]
 const etang=()=>{for(let i=0;i<12;i++){const x=535+random()*225,y=118+random()*158;if(dansEau(x,y))return [x,y]}return [640,200]}
 let eauData=null
 function dansEau(x,y){
  if(!eauData){if(!masque)return false;const c=document.createElement('canvas');c.width=125;c.height=89;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(masque,0,0,125,89);eauData=g.getImageData(0,0,125,89).data}
  const u=(x-514)/2|0,v=(y-103)/2|0;return u>=0&&v>=0&&u<125&&v<89&&eauData[4*(v*125+u)+3]>200
 }
 // ---- État de la pluie
 let pluie=[],ronds=[],eclats=[],eclairs=[],perles=[],loin=[],reserve=0,avant=0,temps=0
 function vider(){pluie=[];ronds=[];eclats=[];eclairs=[];perles=[];reserve=0;avant=0;for(const f of F)f.a=f.va=0;for(const g of G)if(g)g.y=g.v=0}
 for(let i=0;i<230;i++){const n=random();loin.push({x:random()*(DROITE-GAUCHE)+GAUCHE,y:random()*330,vu:i<75,v:560+n*380,l:20+n*24,o:.27+n*.33,e:.9+n*.95})}
 // Plus c'est loin, plus c'est petit.
 const recul=y=>.5+.62*min(1,max(0,y/320))
 // ---- La météo : quelques gouttes, une pluie douce, une averse de quelques minutes, un répit.
 // Rien n'est minuté d'avance : la durée, la force et la suite sont tirées à chaque fois.
 const temps_={
  gouttes:{f:[.05,.13],s:[70,170],puis:[['douce',.55],['averse',.25],['repit',.2]]},
  douce:{f:[.3,.48],s:[90,210],puis:[['averse',.45],['gouttes',.42],['repit',.13]]},
  averse:{f:[.8,1],s:[120,240],puis:[['douce',.62],['gouttes',.38]]},
  repit:{f:[0,.015],s:[25,60],puis:[['gouttes',.8],['douce',.2]]}
 }
 const entre=([a,b])=>a+(b-a)*random()
 const meteo={nom:'douce',but:.36,reste:40+random()*45,I:.3,egout:.5,p:[random()*9,random()*9,random()*9],son:0}
 function changer(nom){
  if(!nom){let x=random();for(const [n,q] of temps_[meteo.nom].puis){nom=n;x-=q;if(x<0)break}}
  meteo.nom=nom;meteo.but=entre(temps_[nom].f);meteo.reste=entre(temps_[nom].s)
 }
 let force=.3
 function evoluer(dt){
  if((meteo.reste-=dt)<0)changer()
  // Une averse monte en une dizaine de secondes ; elle se retire plus lentement.
  meteo.I+=(meteo.but-meteo.I)*(1-exp(-dt/(meteo.but>meteo.I?8:15)))
  const [a,b,c]=meteo.p,vague=.5*sin(temps*.31+a)+.3*sin(temps*.127+b)+.2*sin(temps*.83+c)
  force=max(0,min(1.1,meteo.I*(1+.3*vague)))
  // Le toit et les feuilles continuent de goutter bien après la pluie.
  meteo.egout+=(force-meteo.egout)*(1-exp(-dt/(force>meteo.egout?7:42)))
  if((meteo.son-=dt)<0){meteo.son=.3;soundscape.pluie?.(force,meteo.egout)}
 }
 function lacher(){
  const z=random();let c
  if(z<.60){const f=tirer(),q=.35+.5*random();c={k:f.fleur?'fleur':'feuille',f,x:f.fleur?f.cx+(random()-.5)*f.l*.5:f.px+(f.tx-f.px)*q,y:f.fleur?f.cy+(random()-.5)*f.g*.4:f.py+(f.ty-f.py)*q}}
  else if(z<.83){const [x,y]=etang();c={k:'eau',x,y}}
  else if(z<.94)c={k:'bois',x:GAUCHE+10+random()*(DROITE-GAUCHE-20),y:PLANCHER+6+random()*72}
  else{const p=pierres[random()*pierres.length|0],a=random()*TAU,q=Math.sqrt(random());c={k:'pierre',x:p[0]+p[2]*q*cos(a),y:p[1]+p[3]*q*sin(a)}}
  const n=recul(c.y);pluie.push({...c,n,d:c.y+30+random()*60,v:(760+random()*160)*(.75+.3*n),l:(26+20*random())*n*(.75+.6*force),o:.6+.32*random()})
 }
 function goutter(){
  // Au bord du toit, de grosses gouttes tombent toujours aux mêmes endroits.
  const x=[214,338,462,583,694,806,927,1041][random()*8|0]+random()*3
  pluie.push({k:'bois',x,y:PLANCHER+3+random()*5,n:1.35,d:PLANCHER+30,v:640,l:13,o:.85,grosse:true})
 }
 const jaillir=(x,y,n,nb,haut,large=1)=>{
  if(eclats.length>300)return
  for(let i=0;i<nb;i++){const a=-PI/2+(random()-.5)*2.1*large,v=(38+52*random())*haut*n;eclats.push({x,y,vx:cos(a)*v,vy:sin(a)*v,t:0,m:.26+.2*random(),r:(.85+.75*random())*n,sol:y+3*n})}
 }
 function pousser(f,i){f.va+=f.sens*i*f.bras*(17/(8+f.long));const g=G[f.r];g.v+=(f.fleur?26:9)*i/6;if(!f.fleur)for(const v of g.f)if(v!==f)v.va+=v.sens*i*.13*random()}
 function toucher(p){
  const {x,y,n,f}=p
  if(p.k==='feuille'){
   pousser(f,5.5+4*random());jaillir(x,y,n,3+random()*3|0,1)
   eclairs.push({x,y,t:0,n,f})
   // Une goutte sur quatre reste, glisse jusqu'à la pointe, puis tombe.
   if(f.long>13&&random()<.3)perles.push({f,q:hypot(x-f.px,y-f.py)/f.long,t:0,v:.25+random()*.3,r:1.5*n})
  }else if(p.k==='fleur'){pousser(f,6);f.va+=(random()-.5)*7;jaillir(x,y,n,3+random()*3|0,.9);eclairs.push({x,y,t:0,n,f:null})}
  else if(p.k==='eau')onde(x,y,n*(p.petite?.55:1))
  else{jaillir(x,y,n*(p.grosse?1.1:.85),p.grosse?6:3,p.grosse?1.05:.75,1.25);ronds.push({x,y,t:0,m:.42,r:(p.grosse?10:6)*n,sec:true})}
 }
 function onde(x,y,n){
  const r=(15+13*random())*n
  ronds.push({x,y,t:0,m:1.5+.5*random(),r});if(ronds.length>60)ronds.shift()
  jaillir(x,y,n,2,.95,.35);eclats.push({x,y,vx:0,vy:-72*n,t:0,m:.3,r:1.45*n,sol:y})
 }
 function avancer(dt){
  temps+=dt;evoluer(dt);reserve+=dt*(1.2+24*force+58*force*force)*(meteo.nom==='repit'?.35:1)
  while(reserve>1){reserve--;lacher()}
  if(random()<dt*(.5+5.5*meteo.egout))goutter()
  // Des feuilles encore mouillées lâchent une goutte de temps en temps.
  if(random()<dt*2.6*meteo.egout){const f=tirer();if(!f.fleur&&f.long>13)perles.push({f,q:.55+random()*.3,t:0,v:.12,r:1.4*recul(f.cy)})}
  for(const p of pluie){p.d-=p.v*dt;if(p.d<=0){p.fini=true;toucher(p)}}
  pluie=pluie.filter(p=>!p.fini)
  for(const l of loin){l.y+=l.v*dt;if(l.y>300+l.l){l.y=-l.l-random()*90;l.x=GAUCHE+random()*(DROITE-GAUCHE);l.vu=random()<max(0,force-.06)*1.05}}
  for(const e of eclats){e.t+=dt;e.vy+=560*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.t>e.m||e.vy>0&&e.y>e.sol+9)e.fini=true}
  eclats=eclats.filter(e=>!e.fini)
  for(const r of ronds)r.t+=dt;ronds=ronds.filter(r=>r.t<r.m)
  for(const e of eclairs)e.t+=dt;eclairs=eclairs.filter(e=>e.t<.2)
  for(const p of perles){
   p.t+=dt
   if(p.t>.16){p.v+=dt*.8;p.q+=p.v*dt}
   if(p.q>=1){
    p.fini=true;const f=p.f,[x,y]=bout(f,1);f.va-=f.sens*2.2*f.bras
    const bas=y+26+random()*46,eau=dansEau(x,bas)
    pluie.push({k:eau?'eau':'mousse',petite:true,x,y:bas,n:p.r/1.5*.8,d:bas-y,v:210,l:5,o:.8})
   }
  }
  perles=perles.filter(p=>!p.fini)
  // Ressorts : une feuille courte vibre plus vite qu'une longue.
  for(const f of F){const w=11+60/(4+f.long);f.va+=(-w*w*f.a-w*.5*f.va)*dt;f.a+=f.va*dt;if(f.a>.42)f.a=.42;else if(f.a<-.42)f.a=-.42}
  for(const g of G)if(g){g.v+=(-190*g.y-9*g.v)*dt;g.y+=g.v*dt}
 }
 const angle=f=>f.a+(f.fleur?.012:.02)*(.6+1.3*force)*sin(temps*1.15+G[f.r].e)+.011*sin(temps*2.3+f.e)
 function bout(f,q){const a=angle(f),x=(f.tx-f.px)*q,y=(f.ty-f.py)*q;return [f.px+x*cos(a)-y*sin(a),f.py+G[f.r].y+x*sin(a)+y*cos(a)]}
 // ---- Les koïs tournent dans l'étang, vus en perspective.
 const PLAT=.6,CX=646,CY=192
 const parcours=[[80,64,0,1],[68,76,.6,1]].map(([rx,ry,o,sens])=>{
  const pts=[],N=360;let l=0
  for(let i=0;i<=N;i++){const a=sens*i/N*TAU,p=[rx*cos(a)+13*sin(2*a+o)-6,ry*sin(a)+9*cos(3*a+o)];if(i)l+=hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);pts.push([...p,l])}
  return s=>{s=(s%1+1)%1*l;let a=0,b=N;while(b-a>1){const m=a+b>>1;pts[m][2]<=s?a=m:b=m}const q=(s-pts[a][2])/(pts[b][2]-pts[a][2]||1);return [pts[a][0]+(pts[b][0]-pts[a][0])*q,pts[a][1]+(pts[b][1]-pts[a][1])*q]}
 })
 const koi=[{img:'koi_blanc',L:43,o:0},{img:'koi_or',L:38,o:.44}]
 function nage(id){
  const k=koi[id],at=parcours[id],t=temps,tour=440,s=k.o+(t+1.3*sin(.37*t+id*2)+.5*sin(.83*t+id))/31,n=20,seg=k.L/n
  // La phase est la somme du rythme au fil du temps : l'élan accélère un peu la nage, sans jamais s'emballer.
  const elan=.55+.45*sin(.37*t+id*2+1.2),phase=4.48*t-1.6*.45/.37*cos(.37*t+id*2+1.2)+id*2,corps=[[...at(s),0]]
  for(let j=1;j<=n;j++){
   const u=j/n,p=corps[j-1],d=at(s-(k.L*u+4)/tour)
   const a=atan2(d[1]-p[1],d[0]-p[0])+(.1+.5*u*u)*(.35+.65*elan)*sin(phase-3.4*u)
   corps.push([p[0]+seg*cos(a),p[1]+seg*sin(a),a,0])
  }
  return {corps,elan}
 }
 function poissons(c){
  c.save();c.translate(CX,CY);c.scale(1,PLAT)
  for(let id=koi.length-1;id>=0;id--){
   const {corps,elan}=nage(id),img=faune[koi[id].img],prof=.5+.5*sin(temps*.23+id*2.4)
   // Au loin, l'étang se resserre : le poisson rapetisse un peu.
   const z=.8+.28*min(1,max(0,(corps[0][1]+80)/160));c.save();c.translate(corps[0][0],corps[0][1]);c.scale(z,z);c.translate(-corps[0][0],-corps[0][1])
   if(!img.naturalWidth){c.restore();continue}
   // Son ombre sur le fond de l'étang.
   c.globalAlpha=.3;c.save();c.translate(3,9+4*prof);c.filter='brightness(0)';bassin.swim(c,img,corps,temps,id,elan);c.filter='none';c.restore()
   c.globalAlpha=.97-.14*prof;bassin.swim(c,img,corps,temps,id,elan)
   c.restore()
  }
  c.restore()
 }
 // ---- Mise en place : une seule pièce, fixe, à l'échelle du monde. Jouer, dézoomer, se promener : seule la caméra bouge.
 // Mêmes réglages que les autres jardins : le décor est une image posée dans le monde, rien ne s'y déplace.
 // L'extérieur est à .81, entier : la véranda s'arrête au-dessus du plateau, qui reste toujours sur le tatami.
 const PIECE={A:.81,X:627*.19,Y:0,g:.8,gx:627,gy:996}
 // Petite planche de traits : une goutte allongée et un rond doux, pour tout dessiner d'un seul envoi.
 let traits=null
 function outils(){
  if(traits)return traits
  const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d'),l=g.createLinearGradient(0,4,0,124)
  l.addColorStop(0,'#dcefff00');l.addColorStop(.72,'#e4f3ffa0');l.addColorStop(.92,'#ffffff');l.addColorStop(1,'#ffffff00')
  g.fillStyle=l;g.fillRect(4,2,24,122)
  // Bords fondus : une goutte n'a ni côté ni bout coupé net, même vue de très près.
  g.globalCompositeOperation='destination-in';const o=g.createLinearGradient(3,0,29,0);o.addColorStop(0,'#0000');o.addColorStop(.5,'#000');o.addColorStop(1,'#0000');g.fillStyle=o;g.fillRect(0,0,40,128);g.globalCompositeOperation='source-over'
  const r=g.createRadialGradient(78,28,1,80,32,26);r.addColorStop(0,'#fff');r.addColorStop(.45,'#e8f5ff');r.addColorStop(.8,'#a9cfe8cc');r.addColorStop(1,'#8fbfdc00');g.fillStyle=r;g.fillRect(48,0,64,64)
  return traits=c
 }
 const filet=(c,x,y,l,e)=>c.drawImage(traits,2,2,28,122,x-e,y-l,2*e,l),bulle=(c,x,y,r)=>c.drawImage(traits,52,4,56,56,x-r*1.15,y-r*1.15,2.3*r,2.3*r)
 function rond(c,r){
  const p=r.t/r.m
  if(r.sec){c.globalAlpha=.6*(1-p);c.strokeStyle='#dcefff';c.lineWidth=.9;c.beginPath();c.ellipse(r.x,r.y,1+r.r*p,.4+r.r*.36*p,0,0,TAU);c.stroke();return}
  for(let j=0;j<3;j++){
   const q=(p-j*.13)/(1-j*.13);if(q<=0)continue
   const R=1.5+r.r*(1-(1-q)**1.7)*(1-j*.16),o=(1-q)**1.4*(.85-.22*j)
   c.lineWidth=1.25-.5*q
   c.globalAlpha=o*.5;c.strokeStyle='#05202f';c.beginPath();c.ellipse(r.x,r.y+.9,R,R*.4,0,0,TAU);c.stroke()
   c.globalAlpha=o;c.strokeStyle='#e6f5ff';c.beginPath();c.ellipse(r.x,r.y,R,R*.4,0,0,TAU);c.stroke()
  }
 }
 function vapeur(c,x,y,h,o){
  for(let i=0;i<13;i++){
   const p=((temps*.17+i/13+o)%1),r=2.5+8*p;c.globalAlpha=.17*sin(PI*min(1,p*1.25))*(1-p*.5)
   const X=x+(3+9*p)*sin(temps*.8+p*5+o*9),Y=y-h*p,g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'#fffdf4');c.fillStyle=g;c.fillRect(X-r,Y-r,2*r,2*r)
  }
 }
 function halo(c,x,y,r,teinte,o){c.globalAlpha=o;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,teinte);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 // ---- Une image
 function peindre(c,t,fige){
  // Carte graphique reprise par Android puis rendue : les images repartent d'elles-mêmes.
  if(!tex){charger();return}
  if(!tex.dehors)return
  if(!fige){const dt=avant?min(.05,max(0,t-avant)):0;avant=t;for(let r=dt;r>0;r-=.0125)avancer(min(.0125,r))}
  outils();const p=PIECE
  // La lampe respire doucement.
  halo(c,169,562,150,'#ffbe55',.13+(fige?0:.035*sin(temps*1.3)+.02*sin(temps*3.1)))
  for(let i=0;i<5;i++){c.globalAlpha=.09;c.fillStyle='#2a1406';c.fillRect(0,p.Y+(SEUIL-1)*p.A,1254,4+i*4)}
  c.globalAlpha=1
  c.save();c.translate(p.X,p.Y);c.scale(p.A,p.A)
  // Hors de l'écran large, le mur continue.
  c.drawImage(tex.dehors,0,0,tex.dehors.width,tex.dehors.height*409/412,0,0,1254,409)
  // Les cloisons continuent jusqu'aux bords de la pièce, deux carreaux à la fois ; chaque raccord tombe sur un montant.
  {const u=1254/4096,W=tex.dehors.width/4096,H=tex.dehors.height*409/412
   for(const [x,l,d] of [[54,298,-542],[54,298,-244],[3752,294,4340],[3752,294,4046]])c.drawImage(tex.dehors,x*W,0,l*W,H,d*u,0,(l+1)*u,409)}
  // Une seule ombre, continue, vers les coins de la pièce.
  halo(c,-190,190,330,'#1c0f06',.42);halo(c,1444,190,330,'#1c0f06',.42);c.globalAlpha=1
  if(!fige&&c.tissu){tendre();c.tissu(tex.dehors,mailles,toile,repos,1254,412)}
  if(masque){
   c.masquer(masque,514,103,250,178)
   // La surface peinte ondule sans cesse ; l'averse la rend plus nerveuse.
   {const W=tex.dehors.width,H=tex.dehors.height;c.onde(tex.dehors,514/1254*W,103/412*H,250/1254*W,178/412*H,514,103,250,178,fige?0:temps,fige?0:.85+.5*force)}
   poissons(c)
   // Les poissons sont sous la surface : un voile bleu, puis les reflets qui bougent.
   c.globalAlpha=.13;c.fillStyle='#0f3a56';c.fillRect(514,103,250,178)
   c.globalAlpha=1
   for(const r of ronds)if(!r.sec)rond(c,r)
   c.globalAlpha=1;c.masquer(null)
  }
  // La lanterne de pierre éclaire à travers la pluie.
  halo(c,435,132,62,'#ffb54a',.17+(fige?0:.03*sin(temps*2.3)+.02*sin(temps*5.1)))
  // Pendant l'averse, le jardin s'assombrit à peine et la lanterne ressort.
  const sombre=fige?0:max(0,force-.35)*.24
  if(sombre>.005){c.globalAlpha=sombre;c.fillStyle='#081a2b';c.fillRect(166,0,922,392);halo(c,435,132,80,'#ffb54a',sombre*.9)}
  if(!fige){
   for(const r of ronds)if(r.sec)rond(c,r)
   for(const e of eclairs){
    const q=e.t/.2,[x,y]=e.f?bout(e.f,min(1,hypot(e.x-e.f.px,e.y-e.f.py)/e.f.long)):[e.x,e.y]
    c.globalAlpha=.75*(1-q);c.strokeStyle='#f2fbff';c.lineWidth=1.1*(1-q)+.3;c.beginPath();c.ellipse(x,y,(1.5+6*q)*e.n,(.8+3*q)*e.n,0,0,TAU);c.stroke()
   }
   // Tout ce qui suit partage la même petite planche.
   for(const p of perles){const [x,y]=bout(p.f,min(1,p.q));c.globalAlpha=.95;bulle(c,x,y,p.r*(1+.25*p.q))}
   for(const e of eclats){c.globalAlpha=.95*(1-(e.t/e.m)**3);bulle(c,e.x,e.y,e.r)}
   for(const l of loin){const h=min(l.l,302-(l.y-l.l));if(!l.vu||l.y<4||h<=0)continue;c.globalAlpha=l.o;filet(c,l.x,min(302,l.y),h,l.e)}
   for(const p of pluie){const y=p.y-p.d;if(y<2)continue;c.globalAlpha=p.o;filet(c,p.x-p.d*.035,y,min(p.l,y),(p.grosse?3:p.petite?2.3:1.8)*p.n)}
  }
  c.globalAlpha=1;c.restore()
  if(tex.objets&&p.g>.02){
   const W=tex.objets.width,H=tex.objets.height
   c.save();c.translate(p.gx,p.gy);c.scale(p.g,p.g)
   for(const [u,v,w,h,x,y,l,g,r] of objetsEngawa){c.save();c.translate(x-627,y-955);if(r)c.rotate(r);c.drawImage(tex.objets,u*W,v*H,w*W,h*H,-l/2,-g/2,l,g);c.restore()}
   if(!fige){vapeur(c,795-627,966-955,64,0);vapeur(c,801-627,929-955,46,.4)}
   c.restore()
  }
  c.globalAlpha=1
 }
 return {F,meteo,simuler:avancer,changer,get force(){return force},charger,liberer,oublier,peindre,get pret(){return !!tex}}
})()

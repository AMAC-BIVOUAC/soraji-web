// Inari, la clairière du sanctuaire : un matin sous les grands cèdres.
// Le soleil est en haut à droite, derrière le feuillage. Quand le vent écarte les feuilles, les rayons s'ouvrent,
// les taches de lumière glissent sur la mousse et tout ce qu'ils touchent scintille.
// Repère : l'image d'origine, 1254 unités de côté, plateau au centre (627, 627).
const inari=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,exp,random,sqrt,floor,atan2}=Math,TAU=2*PI
 const C=627,K=1254/800,borne=(v,a=0,b=1)=>v<a?a:v>b?b:v,doux=v=>(v=borne(v),v*v*(3-2*v)),entre=(a,b)=>a+(b-a)*random()
 // Hasard fixe : la lumière tombe aux mêmes endroits d'une partie à l'autre.
 let graine=7;const sort=(a=0,b=1)=>{graine=(graine*16807)%2147483647;return a+(b-a)*(graine/2147483647)}
 let tex=null,attente=null,temps=0,avant=0,reste=0
 const image=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=catalogAsset(src)})
 function charger(){
  if(!peinture)return Promise.resolve()
  return attente??=(async()=>{
   const essai=u=>peinture.charger(catalogAsset(u),true).catch(()=>new Promise(r=>setTimeout(r,300)).then(()=>peinture.charger(catalogAsset(u),true))).catch(()=>null)
   const plantes=await essai('inari_plantes.webp'),[lumiere,rayons,taches,branches,volutes]=await Promise.all(['inari_lumiere.webp','inari_rayons.webp','inari_taches.webp','kodama_feuillage.webp','onsen_volutes.webp'].map(image))
   tex={plantes,lumiere,rayons,taches,branches,volutes};if(!temps)for(let i=0;i<420;i++)avancer(PAS)
  })()
 }
 function liberer(){if(tex)for(const t of Object.values(tex))t?.close?.();tex=null;attente=null}
 function oublier(){tex=null;attente=null}
 // ---- Une brise légère. Chaque souffle a sa propre force, tirée au hasard, et le calme revient toujours.
 const PAS=1/60,CELERITE=380,trace=new Float32Array(256);let tete=0
 const vent={v:0,dans:entre(8,20),reste:0,pic:0,duree:1}
 function souffler(dt){
  vent.dans-=dt
  if(vent.dans<0&&vent.reste<=0){vent.duree=entre(4,9);vent.reste=vent.duree;vent.pic=.08+.52*Math.pow(random(),1.7);vent.dans=vent.duree+entre(9,46)}
  let g=0;if(vent.reste>0){vent.reste-=dt;const p=1-vent.reste/vent.duree;g=vent.pic*doux(p/.35)*(1-doux((p-.45)/.55))}
  const but=.09+.035*sin(temps*.19)+.025*sin(temps*.43+2)+g
  vent.v+=(but-vent.v)*(1-exp(-dt*2.2));tete=(tete+1)&255;trace[tete]=vent.v
 }
 const ventEn=x=>trace[(tete-floor(borne(x/CELERITE/PAS,0,254))+256)&255]
 // ---- Le soleil : parfois un nuage le voile, puis la lumière revient d'un coup de pinceau.
 const soleil={v:1,but:1,dans:entre(25,60),feuille:0}
 function briller(dt){
  if((soleil.dans-=dt)<0){if(soleil.but>.8){soleil.but=entre(.34,.6);soleil.dans=entre(7,15)}else{soleil.but=entre(.95,1.18);soleil.dans=entre(28,75)}}
  soleil.v+=(soleil.but-soleil.v)*(1-exp(-dt*.55))
  // Le feuillage qui bouge laisse passer la lumière ailleurs : plus de vent, plus de scintillement.
  soleil.feuille+=dt*(.42+2.5*vent.v)
 }
 // ---- Les rayons partent tous du même point.
 const SX=1330,SY=-190
 const rayons=[[150,.030,1120],[157.5,.018,1010],[139,.050,1260],[131,.022,1280],[123.5,.055,1400],[116.5,.020,1330],[110,.040,1450],[103.5,.026,1400],[97,.045,1380],[164,.022,930],[127.5,.012,1300],[144.5,.014,1150]].map(([d,l,long],i)=>({a:d*PI/180,l,long,i:i%3,p:sort(0,9),w:sort(.5,.95),f:[1,.7,.9,.62,1,.6,.75,.5,.55,.62,.8,.7][i]}))
 const force=(r,fige)=>{if(fige)return .72*r.f;const t=soleil.feuille*r.w;return r.f*borne(.56+.30*sin(t+r.p)+.20*sin(t*1.83+r.p*2.7)+.10*sin(t*3.7+r.p*5),.05,1.15)}
 // Ce que reçoit un point : la somme des rayons qui le traversent.
 let forces=rayons.map(()=>.7)
 const eclat=(x,y)=>{const a=atan2(y-SY,x-SX),d=hypot(x-SX,y-SY);let s=0;for(let i=0;i<rayons.length;i++){const r=rayons[i],q=(a-r.a)/r.l;if(q>-2.4&&q<2.4&&d<r.long)s+=forces[i]*exp(-q*q*1.1)*(1-d/r.long*.55)}return s}
 // ---- Les taches de soleil sur la mousse : allongées dans le sens de la lumière.
 const PLAGES=[[560,300,130,24,7],[735,318,120,26,7],[650,345,190,30,9],[880,430,80,60,7],[330,420,70,60,6],[275,640,60,110,7],[965,620,55,90,7],[330,905,90,60,7],[470,985,120,60,7],[760,975,130,60,9],[905,880,70,70,6],[620,1120,190,50,10],[420,1130,90,50,5],[625,235,110,28,5],[240,210,110,60,6],[960,300,70,16,3]]
 const taches=PLAGES.flatMap(([x,y,l,h,n])=>Array.from({length:n},()=>{const t=sort(0,TAU),q=sqrt(sort()),X=x+l*q*cos(t),Y=y+h*q*sin(t),r=sort(13,40);return {x:X,y:Y,l:r*sort(1.5,2.5),h:r*sort(.72,1),a:atan2(Y-SY,X-SX)*.45+PI*.55+sort(-.1,.1),i:floor(sort(0,3.99)),p:sort(0,20),w:sort(.7,1.5),f:sort(.45,1)}}))
 // ---- Les éclats : une feuille, une goutte de rosée accroche le soleil une fraction de seconde.
 const CIMES=[[1120,60,120,70],[1210,150,50,90],[960,24,120,26],[70,70,70,60],[720,30,90,24]]
 const halos=Array.from({length:13},(_,i)=>{const [x,y,l,h]=CIMES[i%3];return {x:x+sort(-l,l),y:y+sort(-h,h)*.8,r:sort(9,25),p:sort(0,20),w:sort(.8,1.7)}})
 let eclats=[],pollens=[],chutes=[],prochaine=entre(14,40)
 const brumes=Array.from({length:7},(_,i)=>({x:entre(300,1000),y:entre(70,190),r:entre(90,150),o:entre(.05,.09),i:i%3,a:random()*TAU,va:entre(-.03,.03),p:random()*TAU}))
 const vue={g:0,d:1254,h:0,b:1254}
 function regarder(){const z=zone;if(!z)return;vue.g=z.g*K;vue.d=z.d*K;vue.h=z.h*K;vue.b=z.b*K}
 const demi=()=>(typeof emprise==='undefined'?180:emprise)*K,plateau=(x,y)=>max(abs(x-C),abs(y-C))-demi()
 function semer(dt){
  // Éclats : là où passe un rayon, dans les cimes ou sur la mousse
  if(random()<dt*(1.5+6*vent.v)*soleil.v&&eclats.length<12){
   let x,y;if(random()<.45){const c=CIMES[random()*CIMES.length|0];x=c[0]+entre(-c[2],c[2]);y=c[1]+entre(-c[3],c[3])}else{const t=taches[random()*taches.length|0];x=t.x+entre(-14,14);y=t.y+entre(-8,8)}
   if(plateau(x,y)>8)eclats.push({x,y,t:0,m:entre(.55,1.25),r:entre(.6,1.15)})
  }
  for(const e of eclats)e.t+=dt
  eclats=eclats.filter(e=>e.t<e.m)
  if(pollens.length<64){const x=entre(max(0,vue.g),min(1300,vue.d)),y=entre(vue.h,vue.b);if(plateau(x,y)>6)pollens.push({x,y,t:0,m:entre(7,15),r:entre(.55,1.25),p:random()*9})}
  for(const s of pollens){s.t+=dt;const u=ventEn(s.x);s.x+=(u*24+5*sin(temps*.55+s.p))*dt;s.y+=(2+5*cos(temps*.47+s.p*2))*dt;if(plateau(s.x,s.y)<3)s.t=s.m}
  pollens=pollens.filter(s=>s.t<s.m)
  for(const b of brumes){const u=ventEn(b.x);b.x+=(4+16*u)*dt;b.a+=b.va*dt;if(b.x>1080){b.x=230;b.r=entre(90,150)}}
  // De temps en temps, une feuille d'érable se détache et se pose.
  if((prochaine-=dt)<0){
   prochaine=entre(28,70);const h=demi(),haut=random()<.45,y=haut?C-h-entre(20,55):C+h+entre(40,190),x=entre(350,900),H=haut?entre(230,320):y-(C+h)-8
   chutes.push({x,y,d:H,H,v:entre(24,33),p:random()*TAU,a:random()*TAU,va:entre(-1.1,1.1),f:erables[random()*erables.length|0],e:entre(.8,1.05),t:0,m:entre(14,26)})
  }
  for(const c of chutes){if(c.d>0){const u=ventEn(c.x);c.d-=c.v*dt*(1+.35*sin(temps*2.2+c.p));c.x+=(u*16+22*cos(temps*2.2+c.p))*dt;c.a+=c.va*dt*(1+u);if(c.d<0)c.d=0}else c.t+=dt}
  chutes=chutes.filter(c=>c.t<c.m)
 }
 // ---- Les plantes : des ressorts poussés par le vent.
 const PLI={feuille:.55,fougere:1.2,bouquet:.5,fleur:0,shide:1.1,posee:0}
 const nommees={},pieces=plantesInari.map(([nom,par,sx,sy,sw,sh,e,a0,mi,ax,ay,x,y,genre,k,clair])=>{
  const s=mi?-1:1,co=cos(a0),si=sin(a0),lx=(sw/2-ax)*e*s,ly=(sh/2-ay)*e,dx=lx*co-ly*si,dy=lx*si+ly*co,d=hypot(dx,dy)||1,long=2*d
  const W={feuille:3.3+60/(20+long)+random(),fougere:2.3+60/(40+long)+.5*random(),bouquet:2.5+.3*random(),fleur:4.6+random(),shide:2.7+.5*random(),posee:3}[genre]
  const F={feuille:.115,fougere:.085,bouquet:.055,fleur:.10,shide:.17,posee:.05}[genre]*k
  const nx=genre==='fougere'?3:2,ny=genre==='fougere'||genre==='shide'?5:genre==='fleur'||genre==='posee'?1:3,N=(nx+1)*(ny+1)
  const m={N,x:new Float32Array(N),y:new Float32Array(N),uv:new Float32Array(2*N),pos:new Float32Array(2*N),f:[]};let L=0
  for(let n=0,j=0;j<=ny;j++)for(let i=0;i<=nx;i++,n++){
   const u=(sw*i/nx-ax)*e*s,v=(sh*j/ny-ay)*e;m.x[n]=u*co-v*si;m.y[n]=u*si+v*co;L=max(L,hypot(u,v));m.uv[2*n]=sx+sw*i/nx;m.uv[2*n+1]=sy+sh*j/ny
   if(i<nx&&j<ny)m.f.push(n,n+1,n+nx+2,n+nx+1)
  }
  let bras=borne((-dy+.35*dx)/d*1.4,-1,1);if(abs(bras)<.4)bras=bras<0?-.4:.4
  return nommees[nom]={par:nommees[par]||null,x,y,genre,W,F,bras,pli:PLI[genre],long:L,r:L+8,m,a:0,v:0,e:random()*TAU,cx:x+dx,cy:y+dy,clair,t:[200,200,200,255]}
 })
 const erables=plantesInari.filter(p=>p[13]==='posee')
 function plier(dt){
  for(const p of pieces){
   const u=ventEn(p.cx),pousse=1-exp(-1.2*max(0,u)),fr=p.W*.5,but=p.genre==='posee'?p.F*max(0,u-.3)*2*sin(temps*5+p.e):p.F*(p.bras*pousse*.95+(.06+.60*u)*(.62*sin(temps*fr+p.e)+.38*sin(temps*fr*1.63+p.e*2.3)))
   p.v+=(-p.W*p.W*(p.a-but)-p.W*.42*p.v)*dt;p.a+=p.v*dt
  }
 }
 function placer(p,fige){
  const m=p.m
  for(let k=0;k<m.N;k++){
   let x=m.x[k],y=m.y[k]
   if(!fige){let a=p.a;if(p.pli){const t=min(1,hypot(x,y)/p.long);a+=p.pli*(p.a-.5*p.v/p.W)*t*sqrt(t)}const u=cos(a),v=sin(a),z=x*u-y*v;y=x*v+y*u;x=z}
   x+=p.x;y+=p.y
   if(p.par&&!fige){const q=p.par,dx=x-q.x,dy=y-q.y,t=min(1,hypot(p.x-q.x,p.y-q.y)/q.long),a=q.a+q.pli*(q.a-.5*q.v/q.W)*t*sqrt(t),u=cos(a),v=sin(a);x=q.x+dx*u-dy*v;y=q.y+dx*v+dy*u}
   m.pos[2*k]=x;m.pos[2*k+1]=y
  }
 }
 // ---- Le foulard du renard : cousu à la pierre, libre en bas.
 const tissu=(([x,y,w,h,nx,ny,g])=>{const N=g.length,m={N,g,x:[],y:[],uv:new Float32Array(2*N),pos:new Float32Array(2*N),f:[]};for(let n=0,j=0;j<=ny;j++)for(let i=0;i<=nx;i++,n++){m.uv[2*n]=m.x[n]=x+w*i/nx;m.uv[2*n+1]=m.y[n]=y+h*j/ny;if(i<nx&&j<ny)m.f.push(n,n+1,n+nx+2,n+nx+1)}return m})(tissuInari)
 function avancer(dt){temps+=dt;souffler(dt);briller(dt);for(let i=0;i<rayons.length;i++)forces[i]=force(rayons[i]);plier(dt);semer(dt)}
 function eclairer(p,fige){
  const S=fige?1:soleil.v,e=min(.85,eclat(p.cx,p.cy))*S,q=p.clair*(.70+.10*S)
  p.t[0]=255*min(1,q+.30*e);p.t[1]=255*min(1,q+.27*e);p.t[2]=255*min(1,q*1.02+.06*e)
 }
 const OMBRE=[0,8,4,96]
 function peindre(c,t,fige){
  if(!tex){charger();return}
  regarder()
  if(!fige){let dt=avant?min(.05,max(0,t-avant)):0;avant=t;reste+=dt;let n=0;while(reste>=PAS&&n++<4){avancer(PAS);reste-=PAS}if(n>4)reste=0}
  else forces=rayons.map(r=>force(r,true))
  const voit=(x0,y0,x1,y1)=>x1>vue.g&&x0<vue.d&&y1>vue.h&&y0<vue.b,la=(x,y,r)=>voit(x-r,y-r,x+r,y+r),P=tex.plantes,S=fige?1:soleil.v
  c.save();c.globalAlpha=1
  // Le soleil déjà posé sur la mousse
  if(tex.lumiere){const k=255*borne(S*(fige?.74:.70+.10*sin(soleil.feuille*.7)+.06*sin(soleil.feuille*1.9)));c.teindre(tex.lumiere,0,0,1254,1254,C,C,1254,1254,0,[k,k,k,0],true)}
  // L'ombre des branches
  if(tex.branches)for(const [x,y,l,a,o,f] of BRANCHES){const u=ventEn(x),b=a+(fige?0:.05*u+.035*(.15+u)*sin(temps*f+x)),w=l/2;c.teindre(tex.branches,0,0,512,512,x+w*(cos(b)+sin(b)),y+w*(sin(b)-cos(b)),l,l,b,[0,14,8,o*min(1,S)])}
  // Les taches de soleil : elles glissent un peu, s'ouvrent et se ferment
  if(tex.taches){
   const poser=(f,cr,cg,cb)=>{for(const q of taches){
    if(!la(q.x,q.y,q.l*1.5))continue
    const t=soleil.feuille*q.w,u=fige?0:ventEn(q.x),b=fige?.6:doux(.5+.42*sin(t+q.p)+.26*sin(t*2.3+q.p*3)),k=255*min(1,S*q.f*b*f),z=1.15+.3*b;if(k<4)continue
    c.teindre(tex.taches,q.i*256,0,256,256,q.x+(4+20*u)*sin(t*.6+q.p),q.y+(2+9*u)*cos(t*.8+q.p),q.l*2*z,q.h*2*z,q.a,[cr*k,cg*k,cb*k,0],true)
   }}
   c.eclairer(()=>{poser(1,1,.74,.52);poser(.62,1,.58,.40)});poser(.15,1,.62,.16)
  }
  // Le sanctuaire : trois petites flammes
  for(const [x,y,r,i] of [[606.5,119,26,0],[645.5,119,26,1],[627,114,34,2]]){if(!la(x,y,r))continue;const k=fige?.85:.80+.12*sin(temps*6.1+i*2)+.10*sin(temps*9.7+i*5)*sin(temps*1.3+i);c.lueur(x,y,r,r*.9,[255,168,60],.42*k);c.lueur(x,y,r*.28,r*.34,[255,232,170],.55*k)}
  if(tex.volutes&&!fige)for(const b of brumes)if(la(b.x,b.y,b.r*1.4))c.teindre(tex.volutes,b.i*256,0,256,256,b.x,b.y,2.6*b.r,1.1*b.r,b.a*.3,[176,214,214,b.o*borne((b.x-230)/120)*borne((1080-b.x)/120)])
  if(!fige){const m=tissu;if(voit(880,100,1010,200)){for(let k=0;k<m.N;k++){const u=ventEn(m.x[k]),g=m.g[k];m.pos[2*k]=m.x[k]+g*(4.5*u+(.5+3.2*u)*sin(temps*2.3+m.y[k]*.07));m.pos[2*k+1]=m.y[k]+g*(.3+1.8*u)*sin(temps*1.9+m.x[k]*.09)}c.tissu(fond(),m.f,m.pos,m.uv,1254,1254)}}
  if(P)for(const p of pieces){
   if(!la(p.x,p.y,p.r+8))continue
   placer(p,fige);eclairer(p,fige)
   const s={fougere:[-3,6],bouquet:[-4,8],posee:[-2.5,4.5],shide:[-5,6],feuille:p.clair>.8?[-3,6]:0}[p.genre]
   if(s){c.save();c.translate(s[0],s[1]);c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,OMBRE);c.restore()}
   c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,p.t)
  }
  if(!fige&&P)for(const f of chutes){
   const [,,sx,sy,sw,sh,e0]=f.f,e=e0*f.e,vole=min(1,f.d/30),o=(f.d>0?min(1,(f.H-f.d)/26):1-doux((f.t-f.m*.6)/(f.m*.4)))*doux((plateau(f.x,f.y-f.d)+2)/14),w=sw*e*(1-.62*vole*abs(sin(temps*2.6+f.p)));if(o<.02)continue
   const q=255*min(1,.84+.16*eclat(f.x,f.y-f.d)*S)
   c.teindre(P,sx,sy,sw,sh,f.x-2-f.d*.25,f.y+4+f.d*.05,w,sh*e,f.a,[0,10,4,o*.4*(1-.6*min(1,f.d/160))]);c.teindre(P,sx,sy,sw,sh,f.x,f.y-f.d,w,sh*e,f.a+.3*vole*sin(temps*2.2+f.p),[q,q,q,o])
  }
  // Les rayons, par-dessus tout : l'air lui-même s'éclaire
  c.lueur(1254,-20,620,470,[255,196,104],.17*S);c.lueur(1262,-30,200,160,[255,226,170],.13*S)
  if(tex.rayons){
   const jet=(f,cr,cg,cb)=>rayons.forEach((r,i)=>{const k=255*min(1,forces[i]*S*f);if(k<2)return;const l=2*r.long*Math.tan(r.l)*1.6;c.teindre(tex.rayons,r.i*256,0,256,512,SX+cos(r.a)*r.long/2,SY+sin(r.a)*r.long/2,l,r.long,r.a-PI/2,[cr*k,cg*k,cb*k,0],true)})
   c.eclairer(()=>jet(.80,1,.88,.62));jet(.50,1,.82,.50)
  }
  // Le soleil entre les feuilles, en haut
  if(tex.taches)for(const h of halos){if(!la(h.x,h.y,h.r*2))continue;const t=soleil.feuille*h.w*1.5,b=fige?.5:doux(.42+.5*sin(t+h.p)+.3*sin(t*2.1+h.p*2)),k=255*S*b*.28;if(k<4)continue;c.teindre(tex.taches,0,0,256,256,h.x,h.y,h.r*3.2,h.r*3.2,0,[k,.88*k,.52*k,0],true);c.lueur(h.x,h.y,h.r*.5,h.r*.5,[255,246,214],.5*b*S)}
  if(!fige){
   for(const s of pollens){const p=s.t/s.m,e=min(1.2,eclat(s.x,s.y))*S,o=(.10+.95*e)*doux(p/.2)*(1-doux((p-.7)/.3))*(.65+.35*sin(temps*1.9+s.p));if(o>.03)c.lueur(s.x,s.y,4.2*s.r,4.2*s.r,[255,232,160],borne(o))}
   for(const e of eclats){const p=e.t/e.m,o=sin(PI*p)**2*min(1,S),r=e.r*(.8+.4*o);c.lueur(e.x,e.y,22*r,1.9*r,[255,240,190],o);c.lueur(e.x,e.y,1.9*r,22*r,[255,240,190],o);c.lueur(e.x,e.y,11*r,11*r,[255,226,130],.55*o);c.lueur(e.x,e.y,3.6*r,3.6*r,[255,255,240],o)}
  }
  c.globalAlpha=1;c.restore()
 }
 const BRANCHES=[[1010,190,420,2.75,.34,.75],[1000,1010,400,-1.5,.32,.83],[250,1080,380,.25,.28,.92],[300,330,330,.45,.28,.9]]
 return {vent,soleil,pieces,charger,liberer,oublier,peindre,avancer,rafale(p=.6){vent.duree=6;vent.reste=6;vent.pic=p;vent.dans=20},nuage(v=.4,d=6){soleil.but=v;soleil.dans=d},feuille(){prochaine=0},get etat(){return {vent:vent.v,soleil:soleil.v,eclats:eclats.length,pollens:pollens.length,chutes:chutes.length,pieces:pieces.length}},get pret(){return !!tex}}
})()

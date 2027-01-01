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
 const taches=[];for(const [x,y,l,h,n] of PLAGES)for(let i=0,e=0;i<n&&e<60;e++){
  const t=sort(0,TAU),q=sqrt(sort()),X=x+l*q*cos(t),Y=y+h*q*sin(t),r=sort(13,38);if(taches.some(o=>hypot((o.x-X)*.62,o.y-Y)<(o.r+r)*.80))continue
  taches.push({x:X,y:Y,r,l:r*sort(1.5,2.4),h:r*sort(.72,1),a:atan2(Y-SY,X-SX)*.45+PI*.55+sort(-.1,.1),i:floor(sort(0,3.99)),p:sort(0,20),w:sort(.7,1.5),f:sort(.5,1)});i++
 }
 // ---- Les éclats : une feuille, une goutte de rosée accroche le soleil une fraction de seconde.
 const CIMES=[[1120,60,120,70],[1210,150,50,90],[960,24,120,26],[70,70,70,60],[720,30,90,24]]
 const halos=Array.from({length:13},(_,i)=>{const [x,y,l,h]=CIMES[i%3];return {x:x+sort(-l,l),y:y+sort(-h,h)*.8,r:sort(9,25),p:sort(0,20),w:sort(.8,1.7)}})
 let eclats=[],pollens=[],prochaine=entre(14,40)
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
  remuer(dt)
 }
 // ---- Les plantes : des ressorts poussés par le vent.
 const PLI={feuille:.55,fougere:1.2,bouquet:.5,fleur:0,shide:1.1}
 const nommees={},pieces=plantesInari.filter(p=>p[13]!=='posee').map(([nom,par,sx,sy,sw,sh,e,a0,mi,ax,ay,x,y,genre,k,clair])=>{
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
 // ---- Les feuilles d'érable : légères, posées seulement. Chacune résiste jusqu'à une certaine force de vent,
 // puis elle tremble, glisse, se soulève, tournoie et se repose plus loin. Celles qui sortent sont remplacées par d'autres qui tombent.
 const modeles=plantesInari.filter(p=>p[13]==='posee')
 const erable=(f,x,y,h)=>({f,x,y,x0:x,y0:y,h,vx:0,vy:0,vh:0,a:f[7],a0:f[7],va:entre(-.8,.8),p:random()*TAU,e:entre(.85,1.1),s:entre(.17,.40),o:h?0:1,t:0,libre:!h})
 let erables=modeles.map(f=>erable(f,f[11],f[12],0))
 function tomber(){
  const h=demi(),cas=random();let x,y,H
  if(cas<.45){x=entre(330,930);y=C-h-entre(22,60);H=entre(230,330)}else if(cas<.8){x=entre(300,930);y=C+h+entre(45,200);H=y-(C+h)-8}else{x=random()<.5?entre(200,C-h-30):entre(C+h+30,1120);y=entre(380,900);H=entre(260,380)}
  erables.push(erable(modeles[random()*modeles.length|0],x,y,H))
 }
 function remuer(dt){
  if((prochaine-=dt)<0){prochaine=erables.length<9?entre(5,14):entre(26,60);if(erables.length<15)tomber()}
  const H=demi()
  for(const f of erables){
   const u=ventEn(f.x),q=max(0,u-f.s);f.t+=dt;if(f.o<1)f.o=min(1,f.o+dt*1.2)
   if(f.h>0){
    f.vx+=(u*150+20*cos(f.t*2.2+f.p)-f.vx*1.5)*dt;f.vy+=(5*sin(f.t*1.3+f.p)-f.vy)*dt
    f.vh+=(-30-9*sin(f.t*2.2+f.p)-f.vh)*min(1,dt*1.9);f.h+=f.vh*dt;f.va+=((f.vx*.045+1.1*sin(f.t*1.7+f.p))-f.va)*dt*1.6
    if(f.h<=0){f.h=0;f.vh=0;f.vx*=.35;f.va*=.2;f.libre=true}
   }else{
    // Au sol : le vent doit d'abord la décoller
    f.vx+=(q*210-f.vx*(q>0?1.7:5))*dt;f.vy+=(q*46*sin(f.t*1.1+f.p)-f.vy*3)*dt;f.va+=(f.vx*.03*(f.p>PI?1:-1)-f.va*4)*dt
    if(q>.03&&random()<dt*(1.1+9*q)){f.h=.1;f.vh=entre(26,46)+95*q;f.vx+=entre(12,34)+80*q;f.va+=entre(-3,3)}
   }
   f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt
   // Elle contourne le plateau, jamais dessous
   if(f.libre){const m=20,dx=f.x-C,dy=f.y-C;if(abs(dx)<H+m&&abs(dy)<H+m){if(H+m-abs(dx)<H+m-abs(dy)&&dx<0){f.x=C-H-m;f.vx*=.2;f.vy+=(dy<0?-60:60)*dt*(1+6*u)}else f.y+=(C+(dy<0?-1:1)*(H+m)-f.y)*min(1,dt*3)}}
  }
  erables=erables.filter(f=>f.x<1300&&f.y<1300&&f.y>-60)
 }
 function plier(dt){
  for(const p of pieces){
   const u=ventEn(p.cx),pousse=1-exp(-1.2*max(0,u)),fr=p.W*.5,but=p.F*(p.bras*pousse*.95+(.06+.60*u)*(.62*sin(temps*fr+p.e)+.38*sin(temps*fr*1.63+p.e*2.3)))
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
 const tissus=tissuInari.map(([x,y,w,h,nx,ny,g,t])=>{const N=g.length,m={N,g,t,b:[x,y,x+w,y+h],x:[],y:[],uv:new Float32Array(2*N),pos:new Float32Array(2*N),f:[]};for(let n=0,j=0;j<=ny;j++)for(let i=0;i<=nx;i++,n++){m.uv[2*n]=m.x[n]=x+w*i/nx;m.uv[2*n+1]=m.y[n]=y+h*j/ny;if(i<nx&&j<ny)m.f.push(n,n+1,n+nx+2,n+nx+1)}return m})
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
  // Ce qui est peint au fond et bouge d'abord, la lumière passe ensuite dessus
  if(!fige)for(const m of tissus){if(!voit(...m.b))continue
   for(let k=0;k<m.N;k++){const u=ventEn(m.x[k]),g=m.g[k],x=m.x[k],y=m.y[k];if(m.t){m.pos[2*k]=x+g*(4.5*u+(.5+3.2*u)*sin(temps*2.3+y*.07));m.pos[2*k+1]=y+g*(.3+1.8*u)*sin(temps*1.9+x*.09)}else{m.pos[2*k]=x+g*(2.6*u+(.35+3.4*u)*sin(temps*1.7+x*.11+y*.05));m.pos[2*k+1]=y+g*(.25+2*u)*sin(temps*1.4+x*.06-y*.10)}}
   c.tissu(fond(),m.f,m.pos,m.uv,1254,1254)}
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
   c.eclairer(()=>{poser(1,1,.74,.50);poser(.9,1,.66,.42)});poser(.15,1,.66,.20)
  }
  // Le sanctuaire : trois petites flammes
  for(const [x,y,r,i] of [[606.5,119,26,0],[645.5,119,26,1],[627,114,34,2]]){if(!la(x,y,r))continue;const k=fige?.85:.80+.12*sin(temps*6.1+i*2)+.10*sin(temps*9.7+i*5)*sin(temps*1.3+i);c.lueur(x,y,r,r*.9,[255,168,60],.42*k);c.lueur(x,y,r*.28,r*.34,[255,232,170],.55*k)}
  if(tex.volutes&&!fige)for(const b of brumes)if(la(b.x,b.y,b.r*1.4))c.teindre(tex.volutes,b.i*256,0,256,256,b.x,b.y,2.6*b.r,1.1*b.r,b.a*.3,[176,214,214,b.o*borne((b.x-230)/120)*borne((1080-b.x)/120)])
  if(P)for(const p of pieces){
   if(!la(p.x,p.y,p.r+8))continue
   placer(p,fige);eclairer(p,fige)
   const s={fougere:[-3,6],bouquet:[-4,8],shide:[-5,6],feuille:p.clair>.8?[-3,6]:0}[p.genre]
   if(s){c.save();c.translate(s[0],s[1]);c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,OMBRE);c.restore()}
   c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,p.t)
  }
  if(P)for(const f of fige?modeles.map(q=>({f:q,x:q[11],y:q[12],h:0,a:q[7],e:1,o:1,t:0,p:0})):erables){
   const [,,sx,sy,sw,sh,e0]=f.f,e=e0*f.e,u=fige?0:ventEn(f.x),vole=min(1,f.h/22),o=f.o*(f.h>0&&!f.libre?doux((plateau(f.x,f.y-f.h)+2)/14):1);if(o<.02||!la(f.x,f.y-f.h,50))continue
   // Posée, elle frissonne ; en l'air, elle montre tour à tour sa face et sa tranche
   const fr=fige||f.h?0:(.02+.30*u)*sin(temps*6.5+f.p),w=sw*e*(1-.62*vole*abs(sin(f.t*2.6+f.p))-.10*abs(fr)*4*(1-vole)),q=min(1,.80+.20*eclat(f.x,f.y-f.h)*S),b=f.a+fr+.3*vole*sin(f.t*2.2+f.p)
   c.teindre(P,sx,sy,sw,sh,f.x-2.5-f.h*.22,f.y+4.5+f.h*.05,w,sh*e,b,[0,10,4,o*.42*(1-.65*min(1,f.h/140))]);c.teindre(P,sx,sy,sw,sh,f.x,f.y-f.h,w,sh*e,b,[255*q,250*q,240*q,o])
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
 return {vent,soleil,pieces,charger,liberer,oublier,peindre,avancer,rafale(p=.6){vent.duree=6;vent.reste=6;vent.pic=p;vent.dans=20},nuage(v=.4,d=6){soleil.but=v;soleil.dans=d},feuille(){prochaine=0},get erables(){return erables},get etat(){return {vent:vent.v,soleil:soleil.v,eclats:eclats.length,pollens:pollens.length,feuilles:erables.length,envol:erables.filter(f=>f.h>0&&f.libre).length,pieces:pieces.length}},get pret(){return !!tex}}
})()

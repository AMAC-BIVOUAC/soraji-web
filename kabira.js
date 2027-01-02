// Kabira, la terrasse au-dessus du lagon. Le décor suit l'heure du téléphone : aurore, matin, midi, couchant, nuit.
// Les nuages gonflent, se défont et se reforment ; les bateaux passent près et loin ; la brise du large fait vivre les plantes.
// Repère : l'image d'origine (1254 px), agrandie : x de -180 à 1434, y de -150 à 1464, plateau centré en (627, 657).
const kabira=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,exp,random,sqrt,floor,atan2}=Math,TAU=2*PI
 const A=1254/1614,K=1254/800,OX=180,OY=150,CX=627,CY=657
 const borne=(v,a=0,b=1)=>v<a?a:v>b?b:v,doux=v=>(v=borne(v),v*v*(3-2*v)),entre=(a,b)=>a+(b-a)*random(),mel=(a,b,t)=>a+(b-a)*t
 let graine=11;const sort=(a=0,b=1)=>{graine=(graine*16807)%2147483647;return a+(b-a)*(graine/2147483647)}
 let tex=null,attente=null,temps=0,avant=0,reste=0
 // ---- L'heure. 0 aurore, 1 midi, 2 couchant, 3 nuit, 4 matinée.
 const NOMS=['aurore','midi','couchant','nuit','matinee']
 let forcee=null,repere=null
 function soleilDuJour(){
  const d=new Date(),a=d.getFullYear(),j=new Date(a,0,1).getTimezoneOffset(),e=new Date(a,6,1).getTimezoneOffset(),sud=j<e
  const n=(d-new Date(a,0,1))/864e5,duree=12.1+(sud?-1:1)*3.4*sin(TAU*(n-80)/365),ete=d.getTimezoneOffset()<max(j,e)?1:0,midi=12.5+ete
  const l=midi-duree/2,c=midi+duree/2
  return {jour:d.toDateString(),m:[[0,3],[l-.9,3],[l-.1,0],[l+.45,0],[l+1.5,4],[midi-1.7,4],[midi-.6,1],[c-1.9,1],[c-.45,2],[c+.3,2],[c+1.15,3],[24,3]]}
 }
 const heure=()=>{if(forcee!==null)return forcee;const d=new Date();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600}
 const jour={a:1,b:1,t:0}
 function regler(){
  if(!repere||repere.jour!==new Date().toDateString())repere=soleilDuJour()
  const h=heure(),m=repere.m;let n=1;while(n<m.length-1&&m[n][0]<h)n++
  const [l,a]=m[n-1],[r,b]=m[n];jour.a=a;jour.b=b;jour.t=a===b?0:doux((h-l)/(r-l))
  // La lumière suivante est chargée un peu avant d'être utile.
  jour.apres=a===b&&r-h<.06&&n<m.length-1?m[n+1]?.[1]:null
 }
 const de=t=>{const a=t[jour.a];if(!jour.t)return a;const b=t[jour.b];return typeof a==='number'?mel(a,b,jour.t):a.map((v,i)=>mel(v,b[i],jour.t))}
 const part=i=>(jour.a===i?1-jour.t:0)+(jour.b===i?jour.t:0)
 // ---- Les terrasses : deux en mémoire au plus.
 const sols={},enCours={}
 function sol(i){
  if(sols[i])return sols[i]
  if(!enCours[i]&&peinture){const u=catalogAsset('fin_kabira_'+NOMS[i]+'.webp');enCours[i]=peinture.charger(u,true).catch(()=>new Promise(r=>setTimeout(r,400)).then(()=>peinture.charger(u,true))).then(t=>{if(attente)sols[i]=t;else t.close()}).catch(()=>{}).finally(()=>{delete enCours[i]})}
  return null
 }
 let montre=null,tout=false
 function ranger(){if(tout)return;for(const i in sols)if(+i!==montre&&+i!==jour.a&&+i!==jour.b&&+i!==jour.apres){sols[i].close?.();delete sols[i]}}
 const image=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=catalogAsset(src)})
 function charger(){
  if(!peinture)return Promise.resolve()
  return attente??=(async()=>{
   regler();sol(jour.a);if(jour.t)sol(jour.b)
   const essai=u=>peinture.charger(catalogAsset(u),true).catch(()=>new Promise(r=>setTimeout(r,300)).then(()=>peinture.charger(catalogAsset(u),true))).catch(()=>null)
   const plantes=await essai('kabira_plantes.webp'),bateaux=await essai('kabira_bateaux.webp'),[mer,air,ciel,rive_]=await Promise.all(['kabira_mer.webp','kabira_air.webp','kabira_ciel.webp','kabira_rive.webp'].map(image))
   await Promise.allSettled(Object.values(enCours))
   tex={plantes,bateaux,mer,air,ciel,rive:rive_};if(!temps){for(let i=0;i<400;i++)avancer(PAS);}
  })()
 }
 function liberer(){if(tex)for(const t of Object.values(tex))t?.close?.();for(const i in sols){sols[i].close?.();delete sols[i]}tex=null;attente=null}
 function oublier(){tex=null;attente=null;for(const i in sols)delete sols[i]}
 const fond=()=>{if(sols[jour.a])montre=jour.a;return sols[jour.a]||sols[jour.b]||sols[montre]||null}
 // ---- La brise du large : toujours là, jamais pareille. Des souffles passent, puis tout se repose.
 const PAS=1/60,CELERITE=430,trace=new Float32Array(300);let tete=0
 const vent={v:.1,dans:entre(4,11),reste:0,pic:0,duree:1}
 function souffler(dt){
  vent.dans-=dt
  if(vent.dans<0&&vent.reste<=0){vent.duree=entre(4,10);vent.reste=vent.duree;vent.pic=.24+.62*Math.pow(random(),1.4);vent.dans=vent.duree+entre(4,17)}
  let g=0;if(vent.reste>0){vent.reste-=dt;const p=1-vent.reste/vent.duree;g=vent.pic*doux(p/.32)*(1-doux((p-.42)/.58))*(1+.12*sin(temps*2.1))}
  const but=.20+.06*sin(temps*.21)+.035*sin(temps*.47+2)+g
  vent.v+=(but-vent.v)*(1-exp(-dt*2.4));tete=(tete+1)%300;trace[tete]=vent.v
 }
 // Le vent vient de la mer, à droite.
 const ventEn=(x,y=600)=>trace[(tete-floor(borne((1434-x+.35*y)/CELERITE/PAS,0,298))+300)%300]
 const vue={g:0,d:1614,h:0,b:1614}
 function regarder(){const z=zone;if(!z)return;vue.g=z.g*K/A-OX;vue.d=z.d*K/A-OX;vue.h=z.h*K/A-OY;vue.b=z.b*K/A-OY}
 const demi=()=>(typeof emprise==='undefined'?140:emprise)*K/A
 const voit=(x0,y0,x1,y1)=>x1>vue.g&&x0<vue.d&&y1>vue.h&&y0<vue.b,la=(x,y,r)=>voit(x-r,y-r,x+r,y+r)
 // ---- Les nuages. Chacun est un groupe de bouffées : elles naissent, gonflent, glissent les unes sur les autres et s'effacent.
 const nuages=[]
 const bouffee=n=>({i:1+floor(random()*6),dx:entre(-.27,.27)*n.l,h:random(),e:entre(.62,1),t:0,m:entre(55,130),p:random()*TAU,mi:random()<.5,vx:entre(-.5,.5)})
 function nuage(x,base,l,v,o,nb){const n={x,base,l,v,o,b:[]};for(let i=0;i<nb;i++){const b=bouffee(n);b.t=random()*b.m;n.b.push(b)}nuages.push(n)}
 // Le ciel reste bleu : un seul nuage à la fois, léger, puis une longue pause sans rien.
 const ciel={dans:entre(2,14)}
 function naitre(){const loin=random()<.4,l=loin?entre(150,210):entre(250,360);nuage(entre(560,1380),loin?entre(6,20):entre(-28,-2),l,loin?2.6:4.6,loin?.85:.95,4);const n=nuages[nuages.length-1];n.t=0;n.m=entre(75,120);for(const b of n.b){b.m=entre(60,110);b.t=b.m*entre(.25,.45)}}
 const NX=5,NY=3,maille=(()=>{const N=(NX+1)*(NY+1),f=[];for(let n=0,j=0;j<=NY;j++)for(let i=0;i<=NX;i++,n++)if(i<NX&&j<NY)f.push(n,n+1,n+NX+2,n+NX+1);return {N,f,pos:new Float32Array(2*N),uv:new Float32Array(2*N)}})()
 const presence=n=>doux(n.t/16)*(1-doux((n.t-n.m+20)/20))
 function pousserNuages(dt){
  const k=.8+1.1*vent.v
  if(!nuages.length&&(ciel.dans-=dt)<0){ciel.dans=entre(35,110);naitre()}
  for(let i=nuages.length;i--;)if((nuages[i].t+=dt)>nuages[i].m)nuages.splice(i,1)
  for(const n of nuages){
   n.x-=n.v*k*dt
   for(const b of n.b){b.t+=dt;b.dx+=b.vx*dt*(n.l/300);if(b.t>b.m)Object.assign(b,bouffee(n))}
  }
 }
 const TEINTE_NUAGE=[[255,214,226],[255,255,255],[255,168,142],[62,84,142],[255,252,246]]
 function dessinerNuages(c,fige){
  const co=de(TEINTE_NUAGE),m=maille,ouvert=1-.34*part(3)
  for(const n of nuages){
   if(!la(n.x,n.base-n.l*.2,n.l*1.1))continue
   for(const b of n.b){
    const [sx,sy,sw,sh]=imagesKabira['n'+b.i],p=b.t/b.m,vie=doux(p/.30)*(1-doux((p-.66)/.34)),l=n.l*b.e*(.72+.36*doux(p/.75)),h=l*sh/sw*(.80+.34*doux(p/.55)),x=n.x+b.dx,y=n.base-b.h*n.l*.045
    if(vie<.02)continue
    for(let k=0,j=0;j<=NY;j++)for(let i=0;i<=NX;i++,k++){
     const u=i/NX,v=j/NY,q=b.mi?1-u:u,haut=1-v,s=fige?0:temps*.085
     m.uv[2*k]=sx+sw*q;m.uv[2*k+1]=sy+sh*v
     // Les têtes bourgeonnent, la base reste plate.
     m.pos[2*k]=x+(u-.5)*l+l*haut*(.020*sin(s*1.7+u*5+b.p)+.014*sin(s*2.9+v*4+b.p*2))
     m.pos[2*k+1]=y-h*haut*(1+.060*sin(s*2.2+u*7+b.p)+.040*sin(s*3.6-u*4+b.p*3))
    }
    const o=vie*n.o*ouvert*presence(n);c.tissu(tex.plantes,m.f,m.pos,m.uv,tex.plantes.width,tex.plantes.height,[co[0]*o,co[1]*o,co[2]*o,255*o])
   }
  }
 }
 // ---- La nuit : étoiles, lumières du port, une étoile filante de loin en loin.
 const etoiles=Array.from({length:110},()=>({x:sort(-180,1434),y:-150+168*Math.pow(sort(),1.25),r:sort(.7,1.9),p:sort(0,20),w:sort(.5,2.1),b:sort(.35,1)}))
 const port=Array.from({length:26},()=>({x:sort(690,1060),y:sort(42.5,46),p:sort(0,20),w:sort(.5,2.4)}))
 const filante={dans:entre(25,80),t:9,x:0,y:0}
 // ---- La mer : elle ondule, et le soleil ou la lune y sèment des éclats.
 const eclats=Array.from({length:150},(_,i)=>{const y=52+215*Math.pow(sort(),.8);return {x:sort(150,1434),y,r:.5+1.7*(y-42)/230,p:sort(0,40),w:sort(.8,2)}})
 const CHEMIN=[[905,70,.9],[700,520,.55],[996,48,1.35],[372,44,1.3],[300,95,1]]
 const COUL_MER=[[255,214,190],[226,250,255],[255,196,96],[196,222,255],[255,250,220]]
 // Le trait de côte : la pointe, l'anse, puis le rivage qui continue sous la rambarde.
 const rive=(()=>{
  const p=[[372,90],[345,95],[316,101],[286,108],[262,114],[240,122],[218,133],[200,146],[190,158],[189,169],[196,181],[209,193],[228,204],[252,216],[280,229],[310,241],[345,252],[392,263],[450,274],[530,285],[640,294],[780,300],[940,302],[1110,302],[1280,302],[1450,302]]
  // La ligne du large, en face de chaque point : la houle en vient, presque droite, et épouse l'anse en approchant.
  const g=[[430,106],[418,112],[405,118],[392,124],[380,130],[369,136],[359,142],[351,148],[345,154],[341,160],[341,166],[346,172],[355,177],[368,182],[385,187],[406,191],[432,195],[470,199],[520,202],[590,205],[680,207],[800,209],[950,210],[1110,210],[1280,210],[1450,210]]
  let l=0
  return p.map(([x,y],i)=>{if(i)l+=hypot(x-p[i-1][0],y-p[i-1][1]);const u=g[i][0]-x,v=g[i][1]-y,h=hypot(u,v);return {x,y,nx:u/h,ny:v/h,e:.34+.66*borne((y-88)/175),h,s:l}})
 })()
 const nappes=new Map()
 // Une bande posée le long d'une ligne : bord(i) donne [décalage du front, largeur]. La texture suit la longueur, en miroir, sans raccord visible.
 function longer(c,cle,pts,nom,bord,glisse,couleur,o){
  const N=pts.length;let m=nappes.get(cle);if(!m){m={f:[],pos:new Float32Array(4*N),uv:new Float32Array(4*N)};for(let i=0;i<N-1;i++)m.f.push(2*i,2*i+2,2*i+3,2*i+1);nappes.set(cle,m)}
  const [sx,sy,sw,sh]=imagesKabira[nom],L=sw-8
  for(let i=0;i<N;i++){const p=pts[i],[d,l]=bord(p,i),v=((p.s*1.15/(.55+.45*p.e)+glisse)%(2*L)+2*L)%(2*L),u=sx+4+(v>L?2*L-v:v)
   m.pos[4*i]=p.x+p.nx*d;m.pos[4*i+1]=p.y+p.ny*d;m.pos[4*i+2]=p.x+p.nx*(d+l);m.pos[4*i+3]=p.y+p.ny*(d+l);m.uv[4*i]=u;m.uv[4*i+1]=sy+1;m.uv[4*i+2]=u;m.uv[4*i+3]=sy+sh-1}
  c.tissu(tex.plantes,m.f,m.pos,m.uv,tex.plantes.width,tex.plantes.height,[couleur[0]*o,couleur[1]*o,couleur[2]*o,255*o])
 }
 const pieds=piedsKabira.map(l=>l.map(([x,y],i)=>{const a=l[max(0,i-1)],b=l[min(l.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],q=hypot(u,v);return {x,y,nx:-v/q*.5,ny:u/q,e:.30+.5*borne((y-60)/90),s:x}}))
 const ECUME=[[255,226,222],[255,255,255],[255,212,176],[138,168,222],[255,253,244]]
 // Une vague : elle se lève au large, avance en se gonflant, casse près du bord, monte sur le sable, puis se retire.
 const VAGUES=[0,1,2].map(k=>({k,T:13.5,d:k/3}))
 function vagues(c,T){
  const co=de(ECUME),vt=.8+.5*ventEn(500,200)
  c.masquer(tex.rive,...MASQ)
  for(const w of VAGUES){
   const n=floor(T/w.T+w.d),f0=(T/w.T+w.d)%1,force=.78+.22*sin(n*2.4+w.k*1.7),ph=n*97+w.k*41
   // Elle n'arrive pas partout au même instant
   const f=p=>borne(f0-.05*sin(p.s*.0046+ph)-.02*sin(p.s*.013+ph*2)),ou=(p,q)=>{const a=p.e*(1.6*sin(p.s*.045+ph)+1.1*sin(p.s*.11+ph*3));return (q<.58?p.h*(1-q/.58)**1.25:q<.72?-10*p.e*force*sin((q-.58)/.14*PI/2):-10*p.e*force+13*p.e*doux((q-.72)/.28))+a}
   const leve=doux((f0-.04)/.30)*(1-doux((f0-.50)/.12));if(leve>.02)longer(c,'h'+w.k,rive,'houle',p=>{const q=f(p),l=(24+14*doux(q/.5))*p.e;return [ou(p,q)-l*.4,l]},ph*3,co,min(.9,leve*.72*force*vt))
   const mousse=doux((f0-.40)/.16)*(1-doux((f0-.74)/.25));if(mousse>.02)longer(c,'e'+w.k,rive,'ecume',p=>{const q=f(p);return [ou(p,q),(7+32*doux((q-.44)/.3))*p.e]},ph*5,co,mousse)
   // Le rouleau : au moment où elle casse, le front est épais et blanc
   const casse=doux((f0-.44)/.10)*(1-doux((f0-.62)/.16));if(casse>.02)longer(c,'r'+w.k,rive,'ecume',p=>{const q=f(p);return [ou(p,q)-1*p.e,(9+9*doux((q-.5)/.2))*p.e]},ph*5+211,co,casse*force)
  }
  c.masquer(null)
  // Au pied des îles, l'eau bat les rochers
  c.masquer(tex.mer,...MASQ)
  pieds.forEach((l,k)=>{for(const j of [0,1]){const g=(T/6.4+j*.5+k*.31)%1,o=sin(PI*g)**1.2;if(o>.03)longer(c,'p'+k+j,l,'ecume',p=>[(-3+5.5*g+1.2*sin(p.s*.06+T*.5+j*3))*p.e,(6+9*g)*p.e],j*170+floor(T/6.4+j*.5)*53,co,o*.72)}})
  c.masquer(null)
 }
 // ---- Les bateaux : mêmes coques, à toutes les distances. Plus c'est loin, plus c'est petit et lent.
 const PROF=.34
 function trajet(teintes,decale,repos,chemin,allure=17){
  const s=[];let duree=0,av
  for(let k=0;k<chemin.length-1;k+=3){const [a,b,c,d]=chemin.slice(k,k+4)
   for(let i=k?1:0;i<=160;i++){const u=i/160,v=1-u,f=j=>a[j]*v**3+3*b[j]*v*v*u+3*c[j]*v*u*u+d[j]*u**3,g=j=>(b[j]-a[j])*v*v+2*(c[j]-b[j])*v*u+(d[j]-c[j])*u*u,x=f(0),y=f(1),an=atan2(g(1)/PROF,g(0)),e=.13+.0053*(y-42)
    if(av)duree+=hypot(x-av.x,(y-av.y)/PROF)/(allure*e*(1-.14*sin(an)**2));s.push(av={x,y,an,e,t:duree})}}
  return {teintes,decale,s,duree,periode:duree+repos}
 }
 const trajets=[
  trajet([0,2],430,20,[[1470,50.5],[1100,50],[700,50.5],[250,51]],22),
  trajet([1,0],260,30,[[270,68],[420,71],[560,64],[760,62],[960,60],[1180,63],[1470,61]]),
  trajet([2,1],30,26,[[1480,92],[1290,88],[1130,92],[1062,112],[1000,130],[1130,142],[1480,130]]),
  trajet([0,1],92,34,[[1480,168],[1180,163],[900,182],[640,176],[420,170],[345,150],[330,118],[322,98],[420,96],[470,96],[560,92],[700,88],[760,88]]),
  trajet([1,2,0],150,46,[[1500,252],[1180,244],[930,252],[760,241],[620,233],[598,213],[730,207],[900,201],[1180,214],[1500,206]],15)
 ]
 // Deux files : un bateau proche à la fois, et de temps en temps un autre, tout petit, sur l'horizon.
 for(const [suite,repos] of [[[4,3,2],95],[[0,1],620]]){const total=suite.reduce((a,i)=>a+trajets[i].duree+repos,0);let d=0;for(const i of suite){trajets[i].periode=total;trajets[i].decale=-d;d+=trajets[i].duree+repos}}
 function pose(r,t){
  const n=floor((t+r.decale)/r.periode),d=t+r.decale-n*r.periode;if(d>=r.duree)return null
  const s=r.s;let l=0,h=s.length-1;while(h-l>1){const m=(l+h)>>1;if(s[m].t>d)h=m;else l=m}
  const a=s[l],b=s[h],u=(d-a.t)/(b.t-a.t||1),q=b.an-a.an
  return {x:mel(a.x,b.x,u),y:mel(a.y,b.y,u),e:mel(a.e,b.e,u),an:a.an+u*atan2(sin(q),cos(q)),i:r.teintes[((n%r.teintes.length)+r.teintes.length)%r.teintes.length]}
 }
 const COQUE=[[1,.87,.86],[1,1,1],[1,.74,.56],[.62,.70,.92],[1,.97,.90]]
 function bateaux(c,t){
  const nuit=part(3),co=de(COQUE),l=84,h=56,T=tex.bateaux
  const file=trajets.map(r=>({r,p:pose(r,t)})).filter(q=>q.p).sort((a,b)=>a.p.y-b.p.y)
  for(const {r,p} of file){
   if(!la(p.x,p.y,130*p.e+20))continue
   const E=p.e,C=cos(p.an),S=sin(p.an),proche=borne((p.y-52)/60)
   // Le sillage s'ouvre et s'efface
   for(const j of [-1,0,1]){
    const N=18,pts=[];for(let i=0;i<=N;i++){const age=i*.5,q=pose(r,t-age);if(!q)break;const cq=cos(q.an),sq=sin(q.an),w=q.e,d=(j*(5+age*2.6)+.9*sin(3*age-1.6*t+j))*w;pts.push([q.x-29*cq*w-sq*d,q.y-PROF*29*sq*w+PROF*cq*d])}
    for(let k=0;k+3<pts.length;k+=3){const o=(1-k/N)**1.6*(j?.50:.24)*(1-.55*nuit)*(.35+.65*proche);c.globalAlpha=o;c.ruban(pts.slice(k,k+4).map(q=>[...q,E*(j?1.3:3.6)]),'#e9ffff')}
   }
   c.globalAlpha=1
   // Son ombre et son reflet tremblé
   for(let i=0;i<5;i++){const o=.17*(1-i/5.5),w=(10+21*abs(C))*E*(1-.07*i);c.globalAlpha=o;c.fillStyle=i%2?'#f4ecd2':nuit>.5?'#ffbf68':['#197bbb','#f08a2c','#c8432f'][p.i];c.beginPath();c.ellipse(p.x+1.6*E*sin(i+t*1.4),p.y+(3+i*2)*E,w,1.0*E+.25,0,0,7);c.fill()}
   c.globalAlpha=.24;c.fillStyle='#06303f';c.beginPath();c.ellipse(p.x,p.y+.5*E,(11+23*abs(C))*E,(4+8*abs(S))*E,0,0,7);c.fill();c.globalAlpha=1
   // La coque : deux vues voisines fondues, elle tourne sans à-coups
   const g=((p.an/TAU*64)%64+64)%64,n=floor(g),f=doux((g-n-.28)/.44),w=l*E,H=h*E,y=p.y+.5*E*sin(1.4*t+r.decale),ro=.016*sin(1.15*t+r.decale)
   const coque=(k,ligne,o,cl)=>{if(o<.01)return;const sx=p.i*1008+(k%8)*126,sy=ligne*672+(k>>3)*84;c.teindre(T,sx+.7,sy+.7,124.6,82.6,p.x,y-(39-28)*E,w,H,ro,[255*cl[0],255*cl[1],255*cl[2],o])}
   coque(n,0,1,co);coque((n+1)%64,0,f,co)
   if(nuit>.01){coque(n,1,nuit,[1,1,1]);coque((n+1)%64,1,nuit*f,[1,1,1]);c.lueur(p.x,p.y-9*E,26*E+2,15*E+2,[255,190,96],.34*nuit)}
  }
 }
 // ---- Les plantes : des ressorts. Chaque buisson bouge d'abord d'un bloc, puis chaque feuille selon sa taille.
 // Ce sont les plantes de l'image d'origine, pièce par pièce : au repos, elles la recomposent exactement.
 const groupes=groupesKabira.map(([x,y,k],i)=>({x,y,k,a:0,v:0,e:i*1.7,W:1.5+.22*(i%4)}))
 const GENRES={tige:['tige',0,0],feuil:['feuille',.085,.45],palme:['palme',.165,1.0],bouga:['fleur',.072,.26],frang:['fleur',.066,.2]}
 const pieces=plantesKabira.map(([nom,g,x,y,e,type,teintes,a0=0],n)=>{
  const [sx,sy,sw,sh,ax,ay]=imagesKabira[nom],[genre,F,pli]=GENRES[type],nx=3,ny=3,N=16
  const m={N,x:new Float32Array(N),y:new Float32Array(N),uv:new Float32Array(2*N),pos:new Float32Array(2*N),f:[]};let L=0,mx=0,my=0
  for(let q=0,j=0;j<=ny;j++)for(let i=0;i<=nx;i++,q++){
   const ca=cos(a0),sa=sin(a0),U=(sw*i/nx-ax)*e,V=(sh*j/ny-ay)*e,u=U*ca-V*sa,v=U*sa+V*ca;m.x[q]=u;m.y[q]=v;mx+=u/N;my+=v/N;L=max(L,hypot(u,v));m.uv[2*q]=sx+sw*i/nx;m.uv[2*q+1]=sy+sh*j/ny;if(i<nx&&j<ny)m.f.push(q,q+1,q+nx+2,q+nx+1)}
  const d=hypot(mx,my)||1,W={feuille:2.6+70/(30+L)+.6*random(),tige:3,fleur:3.2+random(),palme:2.3+.5*random()}[genre]
  // Le vent souffle vers la gauche : ce qui pend part à gauche, ce qui monte aussi
  let bras=borne((my*.9+.2*mx)/d*1.3,-1,1);if(abs(bras)<.45)bras=bras<0?-.45:.45
  return {g:groupes[g],x,y,genre,W,F,bras,pli,long:L,m,a:0,v:0,e:random()*TAU,cx:x+mx,cy:y+my,teintes,t:[200,200,200,255]}
 })
 function plier(dt){
  for(const g of groupes){const u=ventEn(g.x,g.y),but=-g.k*(.060*u+.040*(.15+u)*sin(temps*g.W*.9+g.e));g.v+=(-g.W*g.W*(g.a-but)-g.W*.8*g.v)*dt;g.a+=g.v*dt}
  for(const p of pieces){
   const u=ventEn(p.cx,p.cy),pousse=1-exp(-1.25*max(0,u)),fr=p.W*.5,but=p.F*(p.bras*pousse*.9+(.07+.70*u)*(.62*sin(temps*fr+p.e)+.38*sin(temps*fr*1.63+p.e*2.3)))
   p.v+=(-p.W*p.W*(p.a-but)-p.W*.42*p.v)*dt;p.a+=p.v*dt
  }
 }
 function placer(p,fige){
  const m=p.m,g=p.g,ca=fige?1:cos(g.a),sa=fige?0:sin(g.a),dx=p.x-g.x,dy=p.y-g.y,X=g.k?g.x+dx*ca-dy*sa:p.x,Y=g.k?g.y+dx*sa+dy*ca:p.y
  for(let k=0;k<m.N;k++){
   let x=m.x[k],y=m.y[k]
   if(!fige){const d=hypot(x,y),t=min(1,d/p.long),a=p.a+p.pli*(p.a-.5*p.v/p.W)*t*sqrt(t);const u=cos(a),v=sin(a),z=x*u-y*v;y=x*v+y*u;x=z}
   m.pos[2*k]=X+x;m.pos[2*k+1]=Y+y
  }
 }
 const LUMIERE=[[1,.86,.86],[1,1,1],[1,.74,.56],[.34,.46,.74],[1,.97,.90]]
 // La couleur de chaque pièce à chaque heure est mesurée sur les images d'origine
 function eclairer(p){const a=p.teintes[jour.a],b=p.teintes[jour.b],t=jour.t;for(let i=0;i<3;i++)p.t[i]=255*mel(a[i],b[i],t)}
 // ---- Le carillon de verre : il pend de la poutre du toit, le papier prend le vent et l'entraîne.
 const furin={x:150,y:-129,l:30,a:0,v:0,b:0,w:0,tinte:0}
 function balancer(dt){
  const f=furin,u=ventEn(f.x,100),p=(1-exp(-1.1*u)),but=.085*p+.035*(.1+u)*sin(temps*1.7),B=-.0+.52*p+(.05+.42*u)*(.6*sin(temps*2.3)+.4*sin(temps*3.9+1))
  f.v+=(-3.2*(f.a-but)-.55*f.v)*dt;f.a+=f.v*dt;f.w+=(-14*(f.b-B)-2.1*f.w)*dt;f.b+=f.w*dt
  if((f.tinte-=dt)<0&&u>.42&&abs(f.w)>.25){f.tinte=entre(3.5,11);if(typeof soundscape!=='undefined')soundscape.tinter?.(u)}
 }
 const LIM=i=>imagesKabira[i]
 function carillon(c,fige){
  const f=furin,a=fige?.02:f.a,b=fige?.10:f.b,P=tex.plantes,L=de(LUMIERE),n=part(3),q=[255*min(1,L[0]+.42*n),255*min(1,L[1]+.26*n),255*min(1,L[2]+.06*n),1],e=.84
  if(!la(f.x,f.y+140,190))return
  c.save();c.translate(f.x,f.y);c.rotate(a)
  c.strokeStyle=n>.5?'#5a3c20':'#8a5a2c';c.lineWidth=2.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,f.l);c.stroke()
  const [sx,sy,sw,sh,ax,ay]=LIM('verre'),[px,py,pw,ph,bx,by]=LIM('papier')
  // Le papier, d'abord : sa ficelle passe dans le verre
  const Y=f.l+(sh-8)*e,m=ruban;for(let k=0,j=0;j<=5;j++){const t=j/5,an=b*(.55+.75*t)+(fige?0:.16*(.2+ventEn(f.x,100))*sin(temps*5.2-t*3.2)),yy=ph*e*t;for(let i=0;i<2;i++,k++){const x=(pw*i-bx)*e*(1-.10*abs(b)*t),s=sin(an),o=cos(an);m.uv[2*k]=px+pw*i;m.uv[2*k+1]=py+ph*t;m.pos[2*k]=x*o+yy*s*.95;m.pos[2*k+1]=Y-x*s*.35+yy*o}}
  c.tissu(P,m.f,m.pos,m.uv,P.width,P.height,[q[0],q[1],q[2],255])
  c.teindre(P,sx,sy,sw,sh,(sw/2-ax)*e,f.l+(sh/2-ay)*e,sw*e,sh*e,0,q)
  // Un reflet glisse sur le verre
  c.lueur(-16*e*2+10*sin(a*9),f.l+52*e,12,20,[255,255,255],(.20+.16*sin(temps*.9))*(1-.6*n));if(n>.05)c.lueur(0,f.l+60*e,46,40,[255,190,110],.16*n)
  c.restore()
 }
 const ruban={f:[],pos:new Float32Array(24),uv:new Float32Array(24)};for(let j=0;j<5;j++)ruban.f.push(2*j,2*j+1,2*j+3,2*j+2)
 // ---- Les pétales. Ils tombent d'en haut en se balançant, la brise les pousse, ils se posent, glissent et repartent.
 let petales=[],prochain=1
 // Le plateau ne compte que s'il est là : dans le jardin sans plateau, ils se posent partout.
 const cache=()=>document.body.classList.contains('bare')
 function semer(){
  const g=max(-170,vue.g-20),d=min(1440,vue.d+260),sol=random()<.2?entre(400,440):entre(450,1330),x=entre(g,d)
  petales.push({x,y:sol,h:sol-(vue.h>-122?vue.h-entre(20,70):entre(-118,-80)),blanc:random()<.38,vx:-entre(6,20),vy:0,vh:-entre(38,58),chute:entre(40,62),a:random()*TAU,va:entre(-1,1),p:random()*TAU,w:entre(1.1,1.9),o:1,t:0,pose:0,e:entre(.72,1.12)})
 }
 function envoler(dt){
  const H=demi(),libre=cache();prochain-=dt*(.7+1.6*vent.v)
  if(prochain<0&&petales.length<16){prochain=entre(1.1,4.2);semer()}
  for(const f of petales){
   const u=ventEn(f.x,f.y-f.h);f.t+=dt
   if(f.h>0){
    // Feuille morte : elle part d'un côté, ralentit, repart de l'autre, et tombe plus vite entre les deux
    const b=sin(f.t*f.w+f.p),c=cos(f.t*f.w+f.p)
    f.vx+=(-u*150+34*c-f.vx)*min(1,dt*2.2);f.vh+=(-f.chute*(.62+.62*c*c)+max(0,u-.3)*70*sin(f.t*1.3+f.p)-f.vh)*min(1,dt*2.4);f.h+=f.vh*dt
    f.va+=(1.5*b-f.vx*.012-f.va)*min(1,dt*2);if(f.h<=0){f.h=0;f.vh=0;f.vx*=.3}
   }else{
    f.pose+=dt;f.vx+=(-max(0,u-.26)*260-f.vx*(u>.26?1.7:5))*dt;f.va+=(-f.vx*.05-f.va*4)*dt;if(u>.42&&random()<dt*1.3){f.h=.1;f.vh=entre(24,58)}
    if(f.pose>14)f.o-=dt/3
   }
   f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt
   // Posé, il contourne le plateau ; en l'air, il s'efface juste avant de passer derrière
   if(!libre&&f.h<8){const m=16,dx=f.x-CX,dy=f.y-CY;if(abs(dx)<H+m&&abs(dy)<H+m){if(H+m-abs(dx)<H+m-abs(dy)&&dx>0){f.x=CX+H+m;f.vx=max(0,f.vx);f.y+=(dy<0?-50:50)*dt}else f.y+=(CY+(dy<0?-1:1)*(H+m)-f.y)*min(1,dt*4)}}
   f.y=max(f.y,402)
  }
  petales=petales.filter(f=>f.x>-210&&f.o>0)
 }
 const visible=f=>{const o=borne(f.o)*borne(f.t/1.3);if(cache())return o;const H=demi();return o*doux((max(abs(f.x-CX),abs(f.y-f.h-CY))-H-3)/26)}
 // ---- Les ombres. Chaque plante projette SA silhouette, en direct : même forme, même mouvement.
 // Elle part du pied et s'éloigne de l'astre ; plus la feuille est haute au-dessus du bois, plus son ombre est loin.
 // [x de l'astre, longueur par unité de hauteur, force], dans l'ordre aurore, midi, couchant, nuit, matinée.
 const ASTRES=[[905,1.35,.30],[2600,1.15,.42],[996,1.6,.46],[462,.85,.36],[300,1.0,.38]]
 function verser(i,x,y,o){const [sx,L]=ASTRES[i],u=x-sx,v=max(60,sx>2000?520:y-42),d=hypot(u,v);o[0]=u/d*L;o[1]=v/d*L;return o}
 const va=[0,0],vb=[0,0],versOmbre=(x,y)=>{verser(jour.a,x,y,va);if(jour.t){verser(jour.b,x,y,vb);va[0]=mel(va[0],vb[0],jour.t);va[1]=mel(va[1],vb[1],jour.t)}return va}
 const NOIR=[0,0,0,255],projete=new Float32Array(200)
 function ombresAuSol(c,P,fige){
  c.nappe(()=>{
   for(const p of pieces){
    const haut=p.g.y<-50,pal=p.genre==='palme',h0=haut?330:pal?88:p.genre==='fleur'?44:26,h1=haut?350:pal?118:p.genre==='fleur'?48:44;if(p.g===groupes[7]||p.genre==='tige'&&haut)continue
    // Le palmier du haut est loin au-dessus : son ombre tombe au pied du garde-corps
    const o=versOmbre(p.cx,p.cy),ox=haut?o[0]*.55:o[0],oy=haut?o[1]*.25+1.62:o[1]
    if(!la(p.cx+ox*h1,p.cy+oy*h1,p.long+50))continue
    placer(p,fige);const m=p.m
    for(let k=0;k<m.N;k++){const t=min(1,hypot(m.x[k],m.y[k])/p.long),h=h0+(h1-h0)*t;projete[2*k]=m.pos[2*k]+ox*h;projete[2*k+1]=m.pos[2*k+1]+oy*h}
    c.tissu(P,m.f,projete,m.uv,P.width,P.height,NOIR)
   }
   if(!fige)for(const f of petales){if(f.h>170)continue;const [qx,qy,qw,qh]=LIM(f.blanc?'blanc':'petale'),[ox,oy]=versOmbre(f.x,f.y),h=2+f.h*.7,X=f.x+ox*h,Y=f.y+oy*h;c.teindre(P,qx,qy,qw,qh,X,Y,qw*.8*f.e,qh*.8*f.e,f.a,[0,0,0,borne(f.o)*(1-f.h/170)])}
  },-180,386,1614,1078,de([[46,22,40],[44,22,10],[52,16,22],[8,10,34],[46,24,14]]),de(ASTRES.map(a=>a[2])))
 }
 function avancer(dt){temps+=dt;souffler(dt);plier(dt);balancer(dt);envoler(dt);pousserNuages(dt);if((filante.dans-=dt)<0){filante.dans=entre(50,140);filante.t=0;filante.x=entre(640,1380);filante.y=entre(-140,-90)}filante.t+=dt}
 // Poutre, poteau et jambe de droite, en coordonnées du décor, et leur place dans la peinture
 const CHARPENTE=[[500,-150,1434,-150,1434,-128,500,-128],[1342,-129,1380,-129,1380,396,1342,396],[1280,-129,1314,-129,1343,-99,1343,-65]].map(q=>[q,q.map((v,i)=>v+(i%2?150:180))])
 const OMBRE=[0,6,10,60],MASQ=[-180,-150,1614,430.4]
 let image_=0
 function peindre(c,t,fige){
  regler();const fa=sol(jour.a)||(jour.t?null:sols[montre]),fb=jour.t||!fa?sol(jour.b):null;if(jour.apres!=null)sol(jour.apres);if(!(image_++%240))ranger()
  if(!tex){charger();return}
  if(!fa&&!fb)return
  regarder()
  if(!fige){const dt=avant?min(.05,max(0,t-avant)):0;avant=t;reste+=dt;let n=0;while(reste>=PAS&&n++<4){avancer(PAS);reste-=PAS}if(n>4)reste=0}
  const T=fige?0:temps,nuit=part(3),P=tex.plantes,jt=fa&&fb?jour.t:0
  c.save();c.globalAlpha=1
  if(jt){c.globalAlpha=jt;c.drawImage(fb,0,0,1254,1254);c.globalAlpha=1}
  c.scale(A,A);c.translate(OX,OY)
  const bas=vue.h<280
  if(bas&&tex.mer){
   // L'eau : la peinture elle-même ondule, et se calme près des rives
   if(!fige){
    c.masquer(tex.mer,...MASQ);const amp=.34+.42*ventEn(700,150),q=4096/1614
    const eau=(f,o)=>c.onde(f,(vue.g>-180?max(-180,vue.g-4)+180:0)*q,190*q,(min(1434,vue.d+4)-max(-180,vue.g-4))*q,234*q,max(-180,vue.g-4),40,min(1434,vue.d+4)-max(-180,vue.g-4),234,T,amp,o)
    eau(fa||fb,1);if(jt)eau(fb,jt);c.masquer(null)
   }
   // Le ciel
   c.masquer(tex.ciel,...MASQ)
   if(nuit>.02&&vue.h<30){
    for(const e of etoiles){if(!la(e.x,e.y,4))continue;const o=nuit*e.b*(.62+.38*sin(T*e.w+e.p))*borne((30-e.y)/40);c.lueur(e.x,e.y,e.r*2.1,e.r*2.1,[225,235,255],borne(o));}
    if(filante.t<1.1){const p=filante.t/1.1,x=filante.x-210*p,y=filante.y+74*p,o=sin(PI*p)*nuit;for(let i=0;i<14;i++)c.lueur(x+i*5.6,y-i*2,2.6-i*.13,2.6-i*.13,[235,242,255],o*(1-i/14)*.8)}
   }
   if(vue.h<44&&P)dessinerNuages(c,fige)
   c.masquer(tex.mer,...MASQ)
   // L'ombre des nuages passe sur le lagon
   if(P)for(const n of nuages){if(n.v<2)continue;const x=n.x*1.02-60,y=n.v>4?190:118,[sx,sy,sw,sh]=LIM('n'+(1+(n.l|0)%6));c.teindre(P,sx,sy,sw,sh,x,y,n.l*1.9,n.l*.20,0,[0,1.8,4,.09*presence(n)*(1-.7*nuit)])}
   // Éclats du soleil ou de la lune
   const ch=de(CHEMIN),co=de(COUL_MER);
   for(const e of eclats){
    const s=max(0,sin(T*e.w+e.p))**6,q=(e.x-ch[0])/(ch[1]*(1+.9*(e.y-42)/230)),x=q*q<9?e.x:e.x,o=s*(.13+ch[2]*.85*exp(-q*q*.8));if(o<.03||!la(x,e.y,16))continue
    c.lueur(x+3*cos(T*.7+e.p),e.y,e.r*(3+5*s),e.r*1.15,co,borne(o*.95))
   }
   // Le chemin de lumière scintille davantage
   if(ch[2]>.6)for(let i=0;i<46;i++){const y=50+217*((i*.6180339)%1),l=ch[1]*.62*(.5+.9*(y-42)/230),k=floor(T*.55+i*.37),a=(i*137.1+k*71.7)%1*0+sin(i*12.9+k*78.2)*43758.5,x=ch[0]+l*((a-floor(a))*2-1),f=(T*.55+i*.37)%1,o=sin(PI*f)**2*(ch[2]-.5)*.95;if(la(x,y,14))c.lueur(x,y,5+9*(y-42)/230,1+1.4*(y-42)/230,co,borne(o))}
   c.masquer(null)
   if(!fige)vagues(c,T)
   c.globalAlpha=1
   if(nuit>.05)for(const p of port)if(la(p.x,p.y,5))c.lueur(p.x,p.y,3.4,2.4,[255,190,104],nuit*borne(.34+.34*sin(T*p.w+p.p)))
   if(tex.bateaux&&tex.air){c.masquer(tex.air,...MASQ);bateaux(c,T+300);c.masquer(null)}
  }
  if(P){
   ombresAuSol(c,P,fige)
   carillon(c,fige)
   for(const f of fige?[]:petales){
    if(!la(f.x,f.y-f.h,40))continue;const o=visible(f);if(o<.02)continue
    // Il montre tour à tour sa face et sa tranche
    const [qx,qy,qw,qh]=LIM(f.blanc?'blanc':'petale'),v=min(1,f.h/20),w=qw*.8*f.e*(1-.66*v*abs(sin(f.t*f.w*1.3+f.p))),h=qh*.8*f.e*(1-.22*v*abs(cos(f.t*f.w*.9+f.p))),L=de(LUMIERE),z=.25*nuit,k=.90+.10*cos(f.t*f.w*1.3+f.p)
    c.teindre(P,qx,qy,qw,qh,f.x,f.y-f.h,w,h,f.a,[255*min(1,L[0]+z)*k,255*min(1,L[1]+z*.6)*k,255*L[2]*k,o])
   }
   const planter=p=>{
    if(!la(p.cx,p.cy,p.long*1.1+14))return
    placer(p,fige);eclairer(p)
    c.tissu(P,p.m.f,p.m.pos,p.m.uv,P.width,P.height,p.t)
   }
   // Le palmier est dehors : ses palmes passent derrière la poutre et le poteau de droite, que l'on repose devant elles
   for(const p of pieces)if(p.g===groupes[6])planter(p)
   const devant=(f,o)=>{const v=[255*o,255*o,255*o,255*o];for(const [q,u] of CHARPENTE)c.tissu(f,[0,1,2,3],q,u,1614,1614,v)}
   devant(fa||fb,1);if(jt)devant(fb,jt)
   for(const p of pieces)if(p.g!==groupes[6])planter(p)
  }
  // L'air : un voile chaud au couchant, rose à l'aurore
  const au=part(0),cs=part(2),ma=part(4);if(cs>.02)c.lueur(996,40,760,620,[255,140,50],.20*cs);if(au>.02)c.lueur(905,40,760,560,[255,170,170],.13*au);if(ma>.02)c.lueur(300,10,620,620,[255,236,180],.12*ma);if(nuit>.02)c.lueur(-120,330,430,520,[255,150,60],.10*nuit*(1+(fige?0:.05*sin(T*7.3)*sin(T*1.9))))
  c.globalAlpha=1;c.restore()
 }
 return {vent,pieces,nuages,trajets,charger,liberer,oublier,peindre,avancer,fond,rafale(p=.7){vent.duree=7;vent.reste=7;vent.pic=p;vent.dans=20},regler(h,t){forcee=h;if(t!==undefined)tout=t},pret_:()=>sols,get temps(){return temps},get etat(){return {heure:heure(),...jour,vent:vent.v,petales:petales.length,nuages:nuages.length,sols:Object.keys(sols).length,pieces:pieces.length}},get pret(){return !!tex&&!!fond()}}
})()

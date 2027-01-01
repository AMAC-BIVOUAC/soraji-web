// Les coordonnées de travail sont mesurées sur le carré de 800.
// Le plan d'origine est toujours affiché, les découpes ne portent que sur les extrémités.
const souffle=(()=>{
 function sheet(w,h=w){let e=document.createElement("canvas");e.width=w;e.height=h;return e}
 const {floor,sin,cos,PI,abs,max,min,round,exp}=Math
 const fract=x=>x-Math.floor(x),rnd=n=>fract(sin(29.78*n+41.51)*9123.16)
 const clamp=x=>max(0,min(1,x))
 let boat=null,tree=null,current=null,water=null
 function setup(img,k){
  boat=null;current=img;water=null
  tree=arbres.compile(k,img)
  water=bassin.prepare(img,k)
 }
 // Durée, force et direction des épisodes changent à chaque session.
 const salt=Math.random()*1278
 function variation(i){return rnd(i+salt)}
 function weather(t){
  const n=floor(t/13),u=t-13*n,peak=3.5+variation(n+70)*5.1
  const spread=1.38+variation(n+123)*1.31
  const v=(u-peak)/spread
  return .13+(.53+.33*variation(n+34))*exp(-v*v*.68)*min(1,u*.82,(13-u)*.82)
 }
 function wave(t){
  let a=weather(t)
  return .48*reactions.force(t)+(.38+.77*a)*(.85*sin(t*1.72+.65*sin(t*.4)+salt)+.31*sin(t*3.1)+.14*sin(t*4.43))+.24*a*sin(.62*t+salt)
 }
 // Secondary gusts belong to the canopy only, never the pond or boat.
 function canopy(t){
  const beat=floor(t/17),u=t/17-beat
  return wave(t)+.24*sin(PI*u)**2*sin(2.07*t+salt)*variation(beat+531)
 }
 function dot(c,x,y,w,h,color,angle=0){c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fillStyle=color;c.fill()}
 function stroke(c,x,y,u,v,col,width){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 function halo(c,x,y,r,p){
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba(255,230,149,'+p+')');g.addColorStop(1,'#ffb32100')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function fall(c,t,x,y,w,h,dx){
  for(let i=0;i<62;i++){
   const p=fract(t*(.98+rnd(i)*.67)+rnd(57+i)),xx=x+(rnd(i+50)-.5)*w+dx*(2*p-p*p),yy=y+h*p*p
   c.globalAlpha=.67*sin(PI*p)
   stroke(c,xx,yy,xx+dx*.2*(1-p),yy+2+p*4,'#fffff8',.6+rnd(i)*.9)
  }
  for(let i=0;i<37;i++){
   let p=fract(t*(1.71+rnd(i))+.637*i),a=x+dx+(rnd(i+75)-.5)*w*1.18
   c.globalAlpha=.76*(1-p)
   dot(c,a+8*p*sin(i),y+h-4*(5+6*rnd(i))*p*(1-p),.9,.95,'#fffefa')
  }
  c.globalAlpha=1
 }
 function pond(c,k,t){
  if(water)water(c,t,wave(t)+1.6*rafale.env(t))
  if(k===2){
   // Même recul que la cascade peinte, ancré en haut du décor.
   c.save();c.translate(53.9,0);c.scale(.87,.87)
   fall(c,t,447,28,43,35,2);fall(c,t,398,81,71,41,-5);fall(c,t,413,140,101,32,5)
   for(let j=0;j<44;j++){
    const p=fract(t*.9+rnd(93+j)),x=427+(rnd(j+23)-.5)*(103+35*p)
    c.globalAlpha=.62*sin(p*PI);dot(c,x,171+12*p+sin(j)*5,1.8+p*2,.76+p*.25,'#f9ffff')
   }
   c.globalAlpha=1;c.restore()
  }
  if(k===6){
   // Le jet suit la lèvre du bec, puis accélère avant le contact avec la vasque.
   c.save()
   c.lineCap='round'
   c.beginPath();c.moveTo(469,80);c.bezierCurveTo(466,85,463,91,462,116)
   c.strokeStyle='#e7ffff80';c.lineWidth=1.5;c.stroke()
   for(let j=0;j<9;j++){
    const u=fract(t*1.98+j/9),v=u*(.38+.62*u)
    dot(c,462+7*(1-u)**2,80+36*v,.56,1+1.5*u,'#fbfffbd9',.43*(1-u))
   }
   for(let j=0;j<3;j++){
    let p=fract(.87*t+j/3)
    c.beginPath();c.ellipse(462,117,25*p+1,7.3*p+.3,0,0,6.283);c.globalAlpha=.64*sin(PI*p);c.strokeStyle='#fffee6';c.lineWidth=.85;c.stroke()
   }
   c.restore()
   c.globalAlpha=1
  }
  if(k===7){
   for(let j=0;j<24;j++){
    let y=8+69*rnd(j+49),x=641+42*cos(j*71)+11*sin(t+.62*j)
    c.globalAlpha=.49*(.5+.5*cos(2.84*t+j*9))
    stroke(c,x,y,x+12+9*sin(j+t),y-.7,'#fff1c8',1.25)
   }
   c.globalAlpha=1

  }
  if(k===3){
   for(let [x,y,r] of [[623,660,36],[508,117,22],[139,103,23],[139,141,28],[142,187,37]]){
    const u=t+x
    halo(c,x,y,r,.31+.084*sin(3.4*u)+.054*sin(7.78*u)+.034*sin(11*u))
   }
  }
 }
 // Les pétales quittent leur plante, ralentissent et se posent dans la marge.
 const sources=[
 [[124,117],[445,167],[628,217],[230,144],[331,113],[555,183]],
 [[128,138],[303,132],[657,98],[503,115],[90,90]],
 [[118,95],[205,70],[262,88],[172,128]],[],
 [[132,640],[550,62],[681,563],[388,38],[413,48],[478,31],[325,42],[69,653],[258,689]],
 [[201,249],[98,185],[491,166],[334,184],[635,72],[570,56]],
 [[102,78],[690,79],[175,55]],[]]
 // Six illustrations transparentes. Le flou et le décalage sont exprimés
 // en pixels de rendu, donc convertis depuis les unités du jardin.
 const cutouts=new Image()
 cutouts.src=typeof images==='undefined'?'chutes.webp':images['chutes.webp']
 const widths=[12,16,13,0,16,12,14,0]
 const ombres={}
 function ombre(id,side){
  if(ombres[id])return ombres[id]
  const a=sheet(128),b=sheet(128),q=b.getContext('2d');a.getContext('2d').drawImage(cutouts,id%3*side,floor(id/3)*side,side,side,32,32,64,64)
  q.shadowColor='rgba(59,29,16,.56)';q.shadowBlur=9;q.shadowOffsetX=300;q.drawImage(a,-300,0)
  return ombres[id]=b
 }
 bassin.feuille=(c,k,x,y,angle,alpha)=>{
  if(!cutouts.naturalWidth)return
  const id=k>3?k-1:k,side=cutouts.naturalWidth/3,z=widths[k]*.92,o=ombre(id,side)
  c.save();c.translate(x-.8,y+1.4);c.rotate(angle);c.globalAlpha=.6*alpha;c.drawImage(o,-z,-z,2*z,2*z);c.restore()
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=alpha;c.drawImage(cutouts,id%3*side,floor(id/3)*side,side,side,-z/2,-z/2,z,z);c.restore()
 }
 function paper(c,k,item){
  if(!cutouts.naturalWidth)return
  const {X,Y,angle,u,opacity}=item
  const id=k>3?k-1:k,side=cutouts.naturalWidth/3,size=widths[k]
  const height=Math.pow(1-u,1.22)
  if(c.gpu){
   // Ombre préparée une fois, simplement posée plus ou moins loin selon la hauteur.
   const o=ombre(id,side),z=size*2
   c.save();c.translate(X-(.85+3.45*height),Y+1.35+6.6*height);c.rotate(angle);c.globalAlpha=Math.min(1,opacity*1.17)*(1-.32*height);c.drawImage(o,-z/2,-z/2,z,z);c.restore()
   c.save();c.globalAlpha=Math.min(1,opacity*1.17);c.translate(X,Y);c.rotate(angle);c.drawImage(cutouts,id%3*side,floor(id/3)*side,side,side,-size/2,-size/2,size,size);c.restore()
   return
  }
  const matrix=c.getTransform(),px=Math.hypot(matrix.a,matrix.b)
  c.save()
  c.globalAlpha=Math.min(1,opacity*1.17)
  c.translate(X,Y);c.rotate(angle)
  c.shadowColor='rgba(59,29,16,'+(.56-.18*height)+')'
  c.shadowOffsetX=-(.85+3.45*height)*px
  c.shadowOffsetY=(1.35+6.6*height)*px
  c.shadowBlur=(.85+2.35*height)*px
  c.imageSmoothingQuality='high'
  c.drawImage(cutouts,id%3*side,floor(id/3)*side,side,side,-size/2,-size/2,size,size)
  c.restore()
 }
 // Feuilles et pétales au sol. Un frisson au repos, un petit bond sous la rafale.
 // Une position par rafale : ils ne reviennent jamais en arrière et restent hors du plateau.
 const jonchee={
  0:[0,0,9,[[332,210],[390,224],[447,205],[210,191],[577,237],[644,268],[300,191],[165,340],[640,600]]],
  1:[1,0,11,[[191,268],[224,300],[268,223],[159,237],[357,205],[421,217],[549,191],[593,223],[176,357],[199,440],[620,470]]],
  2:[2,0,10,[[125,250],[148,267],[114,276],[167,245],[137,300],[191,237],[121,327],[156,285],[640,300]]],
  4:[0,1,12,[[408,210],[450,191],[357,191],[625,574],[597,609],[663,549],[542,628],[491,210],[702,523],[383,625],[180,560],[640,300]]],
  5:[1,1,9,[[210,210],[250,225],[191,262],[287,191],[357,210],[223,300],[167,300],[408,191],[447,205],[205,357],[620,400]]],
  6:[2,1,11,[[150,300],[176,360],[140,420],[610,250],[640,330],[190,560]]]
 }
 const feuilles={}
 function litter(c,k,t){
  const g=jonchee[k];if(!g||!cutouts.naturalWidth)return
  const [col,row,size,points]=g,side=cutouts.naturalWidth/3
  if(!feuilles[k]){
   const a=sheet(64),b=sheet(64),p=a.getContext('2d'),q=b.getContext('2d')
   p.drawImage(cutouts,col*side,row*side,side,side,12,12,40,40)
   q.shadowColor='rgba(59,29,16,.62)';q.shadowBlur=4;q.shadowOffsetX=100;q.drawImage(a,-100,0)
   feuilles[k]=[a,b]
  }
  const [leaf,shadow]=feuilles[k]
  for(let j=0;j<points.length;j++){
   const late=t-rafale.retard(points[j][0])-.35*rnd(j+3),n=rafale.total(late),i=floor(n),u=n-i,f=u*u*(3-2*u)
   const place=q=>{
    const s=((q*3+j*5)%7)*11+j
    return [points[j][0]+(rnd(s+200)-.5)*44,points[j][1]+(rnd(s+300)-.5)*20]
   }
   const [ax,ay]=place(i),[bx,by]=place(i+1),hop=4*f*(1-f)
   const [x,y]=degager(ax+(bx-ax)*f+hop*14,ay+(by-ay)*f-hop*11,9)
   const e=rafale.env(late),s=size*(.85+.3*rnd(j+60))
   const angle=rnd(j+91)*6.28+n*2.1+.07*sin(1.3*t+j)*(1+rnd(j))+e*.5*sin(9*t+j)
   const z=s*1.6
   c.save();c.translate(x-(.8+4*hop),y+1.2+8*hop);c.rotate(angle);c.globalAlpha=1-.45*hop;c.drawImage(shadow,-z/2,-z/2,z,z);c.restore()
   c.save();c.translate(x,y);c.rotate(angle);c.drawImage(leaf,-z/2,-z/2,z,z);c.restore()
  }
 }
 // Couloirs de chute du feuillage jusqu'au sable (repère 800).
 // Chaque point d'arrivée reste à distance du cadre, de l'eau et des rochers.
 const ground=[
 [[331,113,285,182,412,204],[445,167,420,188,515,206],[230,144,195,181,275,204],[628,217,609,274,659,332]],
 [[303,132,244,184,343,202],[503,115,365,185,470,202],[128,138,122,246,188,326],[657,98,608,211,646,304]],
 [[205,70,140,250,215,330],[118,95,125,340,215,380],[262,88,130,460,210,540],[172,128,585,400,660,480],[205,70,590,250,680,310]],[],
 [[688,48,605,196,716,297],[750,96,647,244,732,385],[388,38,331,153,469,220],[478,31,479,166,577,218],[550,62,584,217,651,299],[681,563,562,575,614,605]],
 [[201,249,150,281,190,374],[334,184,275,193,338,207],[491,166,412,186,507,209],[635,72,583,162,634,193]],
 [[175,55,219,173,307,201],[252,79,273,158,367,201],[690,79,659,199,721,222],[283,58,310,175,391,201]],[]]
 function particle(k,j,age,born,strength){
   const i=floor(variation(j+79)*sources[k].length),a=variation(j+40)*6.28
   // Toutes se posent, restent un moment, puis s'effacent lentement sur le sable. Aucune ne disparaît en vol.
   const flight=5.2+variation(j+2)*1.8
   const hold=(k===4?7:4)+variation(17.2*j+173)*7
   const fadeOut=6.5+variation(j+912)*3
   if(age<0||age>=flight+hold+fadeOut)return
   const u=clamp(age/flight),dir=sin(born*.47+salt)>0?1:-1
   const paths=ground[k],path=paths[floor(variation(j*4.4-209)*paths.length)],x=path[0],y=path[1]
   const dx=path[2]+(path[4]-path[2])*variation(j*7.3+4)-x
   const dy=path[3]+(path[5]-path[3])*variation(j*3.1+23)-y
   const q=1-(1-u)**1.37,env=sin(PI*u)**1.4
   const X0=x+dx*q+env*((10+strength*6)*sin(9*u+a)+2.8*sin(13*u+a))
   const Y0=y+dy*q+env*4*sin(u*7+a)
   const [X,Y]=degager(X0,Y0,14)
   const fade=clamp((flight+hold+fadeOut-age)/fadeOut)
   if(!fade)return
   const start=clamp(age/1.1),easeIn=start*start*(3-2*start)
   return {X,Y,i,u,angle:a+q*2.7+env*sin(u*10+a)*.49,opacity:.855*easeIn*fade*fade*(3-2*fade),flight,hold}
 }
 function leaves(c,k,t){
  if(k===3||k===7){
   for(let i=0;i<154;i++){
    let d=variation(i+77),y=fract(t*(.017+.034*d)+rnd(i))*846-18
    let x=(840*variation(i+301)+(120+90*d)*rafale.total(t-i*.004))%840-20+11*wave(t-y*.002-i*.011)+21*sin(.68*t+i)+8*sin(1.37*t+i*.7)+14*sin(y*.006+t*.42)
    let fade=clamp((max(abs(x-400),abs(y-400))-emprise-2)/30)
    if(!fade)continue
    c.globalAlpha=fade*(.34+.5*d)*(i<75?1:weather(t))
    if(d>.6)dot(c,x-.7,y+1.4,.74+1.18*d,.86+1.2*d,'#32284a32')
    dot(c,x,y,.57+1.18*d,.64+1.2*d,'#fffdf6')
   }
   c.globalAlpha=1;return
  }
  // Particules émises par le feuillage uniquement. La probabilité est fixée
  // au départ, donc la fin d’une rafale ne fait pas disparaître les pétales.
  const interval=k===4?6.6:(k===6||k===2)?10.5:8.6,epoch=floor(t/interval)
  c.save()
  for(let j=epoch-Math.ceil(36/interval);j<=epoch;j++){
   const born=j*interval+variation(j+29)*interval*.27
   const age=t-born,strength=weather(born)
   if(age<0||variation(j*5.7+102)> (k===4?.57:.40)+.52*strength*strength)continue
   const item=particle(k,j,age,born,strength)
   if(!item)continue
   paper(c,k,item)
  }
  // Une poignée de feuilles se détache au passage de la rafale.
  // Celles de la rafale précédente finissent de s'effacer à leur rythme.
  for(let g=floor(t/rafale.cycle),n=g-1;n<=g;n++)for(let j=0;j<(k===4?7:5);j++){
   const born=rafale.centre(n)-.3+j*.32,item=t>born&&particle(k,1700+n*13+j,t-born,born,1)
   if(item)paper(c,k,item)
  }
  c.restore()
 }
 // Escales en bord de jardin. L'allure varie à chaque traversée.
 const flights=[
 [[-25,244],[180,186],[330,141],[565,166],[705,-22]],
 [[222,824],[440,683],[591,663],[672,616],[824,515]],
 [[-22,198],[260,174],[415,164],[567,164],[822,234]],
 null,
 [[-22,580],[191,679],[376,661],[584,615],[822,377]],
 [[-24,263],[149,175],[309,121],[479,99],[572,-23]],
 [[824,474],[643,608],[493,686],[351,691],[225,822]],
 null]
 // Additional lanes around the edge of the clearing. Wing shadows stay off the board.
 const detours={
  0:[[[830,270],[626,180],[478,93],[341,151],[205,-30]],[[58,830],[110,621],[225,674],[414,731],[574,830]],[[-30,510],[94,563],[175,619],[337,654],[445,830]]],
  1:[[[-30,301],[123,169],[323,128],[527,144],[630,-30]],[[-30,577],[139,632],[236,692],[321,635],[473,830]],[[830,387],[699,308],[618,165],[478,90],[394,-30]]],
  2:[[[151,-30],[269,118],[394,165],[527,124],[604,-30]],[[830,98],[602,188],[415,138],[315,108],[-30,165]],[[293,-30],[392,107],[527,176],[653,206],[830,162]]],
  4:[[[830,319],[699,418],[640,560],[504,661],[434,830]],[[199,-30],[258,117],[431,91],[604,174],[830,230]],[[53,830],[126,678],[294,611],[450,697],[614,830]]],
  5:[[[830,383],[698,286],[595,164],[456,112],[346,-30]],[[-30,565],[137,620],[259,664],[424,625],[531,830]],[[203,-30],[303,105],[480,149],[622,186],[830,240]]]
 }
 const itineraries=flights.map((p,k)=>p?[p,...(detours[k]||[])]:null)
 function itinerary(k,n){
  const routes=itineraries[k]
  if(k===6)return flights[k]
  const path=routes[oiseaux.site(k,n,routes.length,true)]
  return variation(1201+n*51+k)<.5?path:path.slice().reverse()
 }
 const rigCache=new WeakMap()
 function wings(img,dart,x,y,r){
  if(rigCache.has(img))return rigCache.get(img)
  const W=img.naturalWidth,H=img.naturalHeight
  const rig=[-1,1,0].map(side=>{
   const v=sheet(W,H),g=v.getContext('2d')
   const hull=new Path2D()
   const points=dart?[[.077,0],[.077,.18],[.032,.22],[.031,.54],[.055,.61],[.06,1]]:
    [[.245,0],[.085,.27],[.045,.33],[.045,.49],[.038,.61],[.04,1]]
   for(const dir of [1,-1])for(const [w,h] of dir===1?points:points.slice().reverse())hull.lineTo(x+dir*w*W,h*H)
   hull.closePath()
   g.drawImage(img,0,0)
   if(side){
    g.clearRect(side===1?0:x,0,side===1?x:W,H)
    g.globalCompositeOperation='destination-out';g.fill(hull)
    g.globalCompositeOperation='source-over';g.beginPath();g.ellipse(x+side*r,y,r*.95,r*2.7,0,0,PI*2);g.clip();g.drawImage(img,0,0)
   }else{g.globalCompositeOperation='destination-in';g.fill(hull)}
   return v
  })
  rigCache.set(img,rig);return rig
 }
 function visitor(c,k,t){
  if(!flights[k]){
   for(let i=0;i<2;i++){
    const [x,y]=(k===3?[[722,540],[384,50]]:[[245,611],[106,137]])[i]
    const age=t-2-7*i,step=floor(age/18),a=age-step*18-variation(step+i)*2
    if(a<0||a>2.9)continue
    for(let j=0;j<29;j++){
     let s=a-rnd(j)*.65
     if(s<0||s>2.2)continue
     c.save();c.globalAlpha=.76*min(1,s*8,1-s/2.2)
     dot(c,x+23*(rnd(j+15)-.5)+s*(15*rnd(j)-6)+5*wave(t),y+s*s*(12+16*rnd(j+2)),.7+1.6*rnd(j),1.2,'#fffaf9',s+j)
     c.restore()
    }
   }
   return
  }
  const {n,age:u}=oiseaux.visit(k,t,true)
  if(u<0)return
  const dart=k===2||k===6,phase=u/(k===6?3.15+.68*variation(n+81):2.32+1.58*variation(n*27+k+81))
  if(phase>=4)return
  const path=itinerary(k,n)
  const drift=(variation(n+5)-.5)*20,trajet=p=>{
   p=min(3.9999,max(0,p));const i=floor(p),v=p-i,f=v*v*(3-2*v),[a,b]=path[i],[d,e]=path[i+1]
   return [a+(d-a)*f+drift,b+(e-b)*f+(dart?3:12)*sin(2*PI*v)+drift]
  }
  const i=floor(phase),v=phase-i,speed=4*v*(1-v)
  let [x,y]=trajet(phase);x+=sin(t*3)*3;y+=speed*6*sin(t*5)
  if(k!==6){
   x+=7*sin(PI*v)*sin(t*1.7+n)
   y+=6*sin(PI*v)*cos(t*1.92+k)
  }
  // Le trajet contourne le plateau, et l'insecte regarde où il va vraiment.
  ;[x,y]=degager(x,y,24)
  const [ax,ay]=degager(...trajet(phase-.16),24),[bx,by]=degager(...trajet(phase+.16),24)
  const h=Math.atan2(by-ay,bx-ax)+.11*sin(t*4)
  const flap=sin((dart?53:28)*t+1.6*sin(phase*PI*2)+n)
  for(let shadow of [1,0]){
   c.save();c.translate(x-shadow*(2+speed*3),y+shadow*(3+speed*6));c.rotate(h)
   c.globalAlpha=shadow?.17:.96
   const img=faune[dart?'libellule':k===1?'ivoire':k===4?'cuivre':'machaon']
   c.rotate(PI/2)
   if(shadow)c.filter='brightness(0)'
   if(img.naturalWidth){
    // Deux ailes rigides tournent sous le thorax. Le centre ne change jamais de taille.
    const W=img.naturalWidth,H=img.naturalHeight,w=(dart?32:25)*(k===6?1:.94+.00016*clamp(y/800)*800),ratio=w/W
    const joint=W*(dart?.526:.50),py=H*(dart?.317:.39),core=W*(dart?.022:.025)
    c.scale(ratio,ratio)
    const rig=wings(img,dart,joint,py,core)
    for(let i=0;i<2;i++){
     const side=2*i-1
     c.save();c.translate(side*core,0)
     c.rotate(side*(dart?.095:.173)*flap)
     c.drawImage(rig[i],-joint-side*core,-py);c.restore()
    }
    c.drawImage(rig[2],-joint,-py)
   }
   c.restore()
  }
 }
 // Le vent se voit : un fin trait blanc file vers la droite, fait une boucle et s'efface, comme dans un manga.
 // Un seul pour une brise, trois pour une rafale.
 const traces=new Map()
 function trace(cle,grand){
  if(traces.has(cle))return traces.get(cle)
  // Une longue ondulation, une vraie boucle, puis une fin qui s'enroule. Points à distance égale.
  const v=i=>variation(cle*7.7+i),R=(grand?15:11)+3*v(2),L1=(grand?120:84)+30*v(1),L2=(grand?62:44)+16*v(3),brut=[]
  let x=0,y=0,cap=.16*(v(4)-.5)
  const pas=1.1,avance=(l,tour)=>{for(let d=0;d<l;d+=pas){cap+=tour(d/l)*pas;x+=pas*cos(cap);y+=pas*sin(cap);brut.push([x,y])}}
  avance(L1,q=>.0125*cos(q*5.6+.5))
  const reste=-cap
  avance(2*PI*R*1.1,q=>(-2*PI+reste)/(2*PI*R*1.1)*(1+.35*cos(2*PI*q+PI)))
  avance(L2,q=>.010*cos(q*4))
  if(grand)avance(46,q=>-.022-.17*q*q)
  const cx=x/2,pts=[]
  for(let i=0;i<=120;i++){const p=brut[Math.round(i/120*(brut.length-1))];pts.push([p[0]-cx,p[1]])}
  if(traces.size>30)traces.clear()
  traces.set(cle,pts);return pts
 }
 function volute(c,cle,age,duree,x,y,grand){
  y=y<400?min(y,378-emprise):max(y,440+emprise)
  const p=age/duree;if(p<=0||p>=1)return
  const pts=trace(cle,grand),doux=u=>{u=clamp(u);return u*u*(3-2*u)}
  const tete=doux(p/.66),queue=doux((p-.36)/.64),n0=queue*120,n1=tete*120
  if(n1-n0<2)return
  const ligne=[],E=grand?2.3:1.8
  for(let i=Math.ceil(n0);i<=n1;i++){const q=(i-n0)/(n1-n0);ligne.push([pts[i][0],pts[i][1],E*sin(PI*q)**.7])}
  c.save();c.translate(x+26*p,y)
  const dessine=(couleur,alpha)=>{
   c.globalAlpha=alpha*min(1,p*7,(1-p)*5)
   if(c.ruban)c.ruban(ligne,couleur)
   else{c.beginPath();ligne.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.lineCap='round';c.lineWidth=E*.8;c.strokeStyle=couleur;c.stroke()}
  }
  c.translate(1,1.7);dessine('#4a2c1e',.2);c.translate(-1,-1.7);dessine('#ffffff',.95)
  c.restore()
 }
 // Au-dessus puis au-dessous du plateau, là où l'œil les voit sans gêner la grille.
 function breezeLine(c,k,t){
  const g=floor(t/rafale.cycle),debut=rafale.centre(g)-1.1
  for(let j=0;j<3;j++){
   const cle=g*3+j+500+k*91,haut=j!==1
   volute(c,cle,t-debut-j*.45,2.7,[330,400,480][j]+40*(variation(cle)-.5),[226,592,150][j]+[14,22,26][j]*variation(cle+.5),true)
  }
  const n=floor(t/13),cle=n+k*57,pic=13*n+3.5+variation(n+70)*5.1
  if(abs(pic-debut-1)<4.5||variation(cle*1.7+9)>.8)return
  volute(c,cle+.5,t-pic+1.4,2.9,300+200*variation(cle+20),variation(cle+44)<.6?195+42*variation(cle+3):580+36*variation(cle+3),false)
 }
 function light(c,k,t){
  for(let i=0;i<4;i++){
   let x=400+198*sin(t*.22+i*4+k),y=i%2?760:40,r=155+24*sin(.44*t+i)
   let g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,i<2?'#fff6b8':'#452342');g.addColorStop(1,i<2?'#fff6b800':'#45234200')
   c.save();c.globalAlpha=(i<2?.13:.075)*(.6+.4*sin(.84*t+i+k));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
  }
 }
 function paint(c,k,t,img,gauche,droite){
  if(!img.complete||!img.naturalWidth)return
  if(img!==current)setup(img,k)
  c.save();c.scale(1254/800,1254/800)
  pond(c,k,t);litter(c,k,t);tree(c,t,k===6?wave:canopy,gauche,droite);light(c,k,t)
  // Les particules météo et de complétion passent derrière les animaux.
  breezeLine(c,k,t);leaves(c,k,t);reactions.paint(c,k,t)
  visitor(c,k,t);oiseaux.paint(c,k,t)
  c.restore()
 }
 return {paint}
})()

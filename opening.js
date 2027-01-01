;(()=>{
const body=document.body, panel=el('opening'),overlay=el('overlay'),cls=body.classList
const asset=catalogAsset
const src=(id,f)=>el(id).src=asset(f+'.webp')
src('nearleft','nearleft');src('nearright','nearright')
// Each blade has its own rigid pivot on an existing branch joint.
const rustle=[],cotes={}
// Le décor du menu a sa propre toile, dessinée par la carte graphique.
const toile=peinture&&creerPeinture(true)
body.classList.toggle('gpumenu',!!toile)
function branches(id,blades){
 const image=el(id)
 function split(){
  const out=document.createElement('canvas'),ctx=out.getContext('2d')
  out.width=image.naturalWidth;out.height=image.naturalHeight
  const side=id==='nearleft'?1:-1,fin=image.naturalHeight/887
  const leaves=blades.map(([x,y,angle,length,width],i)=>{
   const tile=document.createElement('canvas')
   tile.width=(length+6)*3;tile.height=width*12
   const c=tile.getContext('2d'),L=length,W=width
   c.scale(3,3);c.translate(2,W*1.6)
   const profile=new Path2D('M0 0 Q'+.45*L+' '+(-W*1.55)+' '+L+' '+(.21*L)+' Q'+(.4*L)+' '+W+' 0 0Z')
   const paint=c.createLinearGradient(0,-W,L*.12,W)
   const tones=side>0?['#39441c','#80912f','#b0af49','#51611e']:['#51551a','#9b9f30','#d7c759','#777d29']
   tones.forEach((v,j)=>paint.addColorStop([0,.42,.49,1][j],v))
   c.fillStyle=paint;c.fill(profile);c.lineWidth=.5;c.strokeStyle='#eeda88';c.stroke(profile)
   c.clip(profile)
   for(let j=0;j<800;j++){c.fillStyle=j%2?'#31281626':'#feefad36';c.fillRect(rand()*L,rand()*3*W-W,.6,.7)}
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.45,-W*.28,L,.21*L);c.strokeStyle='#ffefa68c';c.stroke()
   return {x,y,angle,tile,width,phase:y*.029+x*.041+i*2.7,rate:1.55+i*.129}
  })
  cotes[id]={image,leaves,side,fin}
  if(toile)return
  out.id=id;image.replaceWith(out)
  function move(t){
   ctx.setTransform(fin,0,0,fin,0,0);ctx.clearRect(0,0,240,887)
   ctx.drawImage(image,0,0,image.naturalWidth/fin,887)
   for(const a of leaves){
    const time=t-a.y*.0015-side*.43, gust=.5+.5*Math.sin(.84*time+.6*Math.sin(.52*time))
    const angle=.04*Math.sin(time*1.12)+(.047+.085*gust)*Math.sin(time*a.rate+a.phase)+.032*gust*Math.sin(time*5.2+a.phase*2)
    ctx.save();ctx.translate(a.x,a.y);ctx.scale(side,1);ctx.rotate(a.angle+(t?angle:0))
    ctx.shadowColor='#17210973';ctx.shadowOffsetY=3;ctx.shadowBlur=4
    ctx.drawImage(a.tile,-2,-a.width*1.6,a.tile.width/3,a.tile.height/3);ctx.restore()
   }
  }
  move(0);rustle.push(move)
 }
 if(image.naturalWidth)queueMicrotask(split);else image.addEventListener('load',split,{once:true})
}
branches('nearleft',[
 [144,66,.31,68,12],[144,66,1.52,49,9],[88,96,.86,53,9],[76,135,.19,57,9],
 [58,263,.34,46,8],[46,484,.04,44,7],[39,687,.52,48,8],
 [40,779,-.6,72,12],[40,779,.13,74,14],[107,811,.2,69,11],[107,811,1.05,51,9]
])
branches('nearright',[
 [119,77,.53,87,14],[119,77,-.23,60,10],[161,144,.29,66,11],
 [182,296,.14,49,8],[179,681,.23,54,9],[148,733,.05,79,12],
 [148,733,.97,54,11],[129,827,-.07,80,13],[129,827,.65,71,13]
])
body.style.setProperty('--plaque','url('+asset('amac.webp')+')')
for(const key of ["green","pale","medallions"])body.style.setProperty('--'+key,'url('+asset(key+'.webp')+')')
el('scriptSrc').setAttribute('href',asset('enso.png'))
body.style.setProperty('--mark','url('+asset('mark.webp')+')')
panel.ariaLabel=msg(70)
overlay.inert=true
const rand=Math.random
function texture(paper){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=640;c.height=paper?480:132
 if(paper){
  for(let i=0;i<15500;i++){g.fillStyle=rand()<.5?'#74440d80':'#fff';g.fillRect(rand()*640,rand()*480,1+rand()*2,1)}
 }else for(let i=0;i<190;i++){
  const y=rand()*132
  g.strokeStyle=i%2?'#ffebc123':'#562a0e16';g.lineWidth=.25+rand()
  g.beginPath();g.moveTo(0,y);g.bezierCurveTo(180,y+8*rand(),380,y-11*rand(),640,y);g.stroke()
 }
 body.style.setProperty(paper?'--fibers':'--grain','url('+c.toDataURL()+')')
}
texture(true);texture(false)
for(let j=0;j<22;j++){
 const i=document.createElement('i'),r=rand()*3+.6
 i.style.cssText='left:'+rand()*100+'%;top:'+(j%2?rand()*33:70+rand()*32)+'%;width:'+r+'px;height:'+r*1.42+'px;opacity:'+rand()
 el('goldDust').append(i)
}
const tiles=ids.slice(0,9).map(i=>{
 const a=document.createElement('i'),x=i%3,y=Math.floor(i/3),edge=[0,35,64,100]
 const w=edge[x+1]-edge[x],h=edge[y+1]-edge[y]
 a.style.cssText='left:'+edge[x]+'%;top:'+edge[y]+'%;width:'+(w+.6)+'%;height:'+(h+.6)+'%;background-size:'+1e4/(w+.6)+'% '+1e4/(h+.6)+'%;background-position:'+100*edge[x]/(99.4-w)+'% '+100*edge[y]/(99.4-h)+'%'
 el('pieces').append(a);return a
})
let timer,raf,prev=0,t=0,animations=[],cache=!reduced(),panelVu=false
function reveal(){
 if(!cls.contains('accueil')||!$('article .brand')||reduced())return
 $('article').querySelectorAll('button').forEach((a,i)=>a.animate([{opacity:0,transform:'translateY(-13px)'},{opacity:1,transform:'translateY(2px)',offset:.75},{transform:'none'}],{duration:420,delay:i*68,fill:'backwards',easing:'ease-out'}))
}
function wake(){
 clearTimeout(timer);cls.remove('quiet')
 if(!panel.isConnected&&cls.contains('accueil')&&$('article .brand')&&!reduced())
 timer=setTimeout(()=>{if(cls.contains('accueil')&&$('article .brand')&&!reduced()&&!$('article :focus-visible'))cls.add('quiet')},16500)
}
function finish(){
 if(!panel.isConnected)return
 panel.remove();overlay.inert=false
 animations.forEach(a=>a.cancel())
 // Le titre glisse vers sa place par simple transformation, sans recalculer la page.
 const titre=el('titleArt'),de=titre.getBoundingClientRect()
 cls.add('entered');db.seenStudio=true;save()
 const vers=titre.getBoundingClientRect()
 if(!reduced()&&vers.width)titre.animate([{transform:'translate(-50%,-50%) translate('+(de.x+de.width/2-vers.x-vers.width/2)+'px,'+(de.y+de.height/2-vers.y-vers.height/2)+'px) scale('+de.width/vers.width+')'},{transform:'translate(-50%,-50%)'}],{duration:900,easing:'cubic-bezier(.35,0,.2,1)'})
 cache=false;ouverture=false
 setTimeout(()=>{if(!panelVu){panelVu=true;applyGarden()}},1500)
 reveal();wake();last=performance.now()
}
panel.onclick=finish
document.addEventListener('keydown',e=>{if(panel.isConnected&&['Enter','Escape',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();finish()}else wake()},true)
document.addEventListener('pointerdown',()=>{if(!cls.contains('quiet'))wake()},true)
document.addEventListener('click',e=>{if(cls.contains('quiet')){e.preventDefault();e.stopImmediatePropagation();wake()}},true)
overlay.addEventListener('click',e=>{if(cls.contains('accueil')&&$('article .brand')&&e.target.closest('button')){buzz(6);soundscape.wood()}},true)
let photo,extra=0
const airFin=HD?2:1
function layoutSky(){
 const land=el('land'),bg=el('panorama'),air=el('air')
 if(!land.clientWidth||!photo?.naturalWidth)return
 // Match the frame to the phone. Keep the moon, foliage and foreground at native aspect.
 extra=Math.max(0,Math.round(625*land.clientHeight/land.clientWidth)-1254)
 const w=photo.naturalWidth,h=photo.naturalHeight,space=Math.round(extra*w/625)
 bg.width=w;bg.height=h+space
 const g=bg.getContext('2d'),a=Math.round(h*.345),b=Math.round(h*.448)
 g.drawImage(photo,0,0,w,a,0,0,w,a)
 g.drawImage(photo,0,a,w,b-a,0,a,w,b-a+space)
 g.drawImage(photo,0,b,w,h-b,0,b+space,w,h-b)
 if(!toile&&air.height!==Math.round((1254+extra)*airFin)){air.width=625*airFin;air.height=Math.round((1254+extra)*airFin)}
 if(reduced())draw(performance.now())
}
new ResizeObserver(layoutSky).observe(el('land'))
function sky(){
 const h=new Date().getHours(),old=body.dataset.sky
 const mode=h<6||h>=21?'night':h<11?'morning':h<17?'day':'dusk'
 if(old!==mode){
  const next=new Image()
  next.onload=()=>{
   const bg=el('panorama')
   if(old&&cls.contains('accueil')&&!reduced()){
    el('outgoing')?.remove()
    const copy=bg.cloneNode()
    copy.getContext('2d').drawImage(bg,0,0)
    copy.id='outgoing';bg.after(copy)
    copy.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>copy.remove()
   }
   photo=next;layoutSky()
  }
  body.dataset.sky=mode
  next.src=asset(mode+'.webp')
 }
 if(cls.contains('accueil'))soundscape.sync()
}
sky();setInterval(sky,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sky()})
const c=el('air'),g=toile||c.getContext('2d')
let bord=0,taille=1,moy=16,vu=0,verif=0,chauffe=false
if(toile){toile.canvas.id='feuillage';toile.canvas.setAttribute('aria-hidden','true');el('nearright').after(toile.canvas);toile.rendre=()=>{peintes.mode='';refresh()}}
// Si l'appareil peine, la toile perd un peu de finesse, jamais son rythme.
function regler(ms){
 if(vu&&ms-vu<150)moy+=(ms-vu-moy)*.05
 vu=ms
 if(ms>verif){if(verif&&moy>21&&taille>.6)taille-=.2;moy=16;verif=ms+1500}
}
function cadreMenu(){
 const land=el('land'),W=land.clientWidth,H=land.clientHeight,k=toile.canvas;if(!W)return false
 // Débord latéral utile seulement quand l'écran est plus large que le tableau.
 const m=Math.min(.06*H,Math.max(0,(innerWidth-W)/2)),p=Math.min(3,devicePixelRatio)*taille,w=Math.round((W+2*m)*p),h=Math.round(H*p)
 if(k.width!==w||k.height!==h){k.width=w;k.height=h;k.style.cssText='left:'+-m+'px;width:'+(W+2*m)+'px;height:'+H+'px'}
 bord=m*625/W
 return toile.libre(625,1254+extra,bord)
}
// Bambous du premier plan : teinte et ombre posées une fois par lumière du jour.
const peintes={mode:''},SOLEIL={day:'hue-rotate(14deg) saturate(.91) brightness(1.05)',morning:'sepia(.44) saturate(.88) brightness(1.03)',dusk:'sepia(.5) hue-rotate(-24deg) saturate(1.38) brightness(.77)',night:'hue-rotate(119deg) saturate(.48) brightness(.62)'}
function teindre(source,w,h,marge,ombre){
 const o=document.createElement('canvas');o.width=w+2*marge;o.height=h+2*marge
 const a=o.getContext('2d');a.filter=SOLEIL[body.dataset.sky]+' '+ombre;a.drawImage(source,marge,marge,w,h);return o
}
function preparer(){
 if(!cotes.nearleft||!cotes.nearright)return false
 if(peintes.mode===body.dataset.sky)return true
 for(const id of ['nearleft','nearright']){
  const {image,leaves,fin}=cotes[id],old=peintes[id]
  if(old){toile.jeter(old.fond);old.feuilles.forEach(f=>toile.jeter(f))}
  peintes[id]={fond:teindre(image,image.naturalWidth,image.naturalHeight,16,'drop-shadow('+-2*fin+'px '+3*fin+'px '+2*fin+'px #24190947)'),feuilles:leaves.map(a=>teindre(a.tile,a.tile.width,a.tile.height,18,'drop-shadow(0 7px 5px #17210973)'))}
 }
 peintes.mode=body.dataset.sky;return true
}
const balance=(t,duree,pts)=>{const q=t/duree%1;let i=1;while(pts[i][0]<q)i++;const [a,x]=pts[i-1],[b,y]=pts[i];return x+(y-x)*(.5-.5*Math.cos(Math.PI*(q-a)/(b-a)))}
function rives(t){
 if(!preparer())return
 const H=1254+extra,k=1.06*H/887
 for(const id of ['nearleft','nearright']){
  const {image,leaves,side,fin}=cotes[id],p=peintes[id],w=image.naturalWidth/fin,gauche=side>0
  const r=gauche?balance(t,10.7,[[0,-.27],[.32,.4],[.54,.11],[.71,.35],[1,-.27]]):balance(t,13.1,[[0,.35],[.27,-.36],[.45,.04],[.79,-.22],[1,.35]])
  g.save();g.translate(gauche?-.0335*H:625+.029*H-w*k,(gauche?-.046:-.052)*H);g.scale(k,k)
  g.translate(w/2,.94*887);g.rotate(t?r*Math.PI/180:0);g.translate(-w/2,-.94*887)
  const d=16/fin;g.drawImage(p.fond,-d,-d,w+2*d,887+2*d)
  leaves.forEach((a,i)=>{
   const time=t-a.y*.0015-side*.43,gust=.5+.5*Math.sin(.84*time+.6*Math.sin(.52*time))
   const angle=.04*Math.sin(time*1.12)+(.047+.085*gust)*Math.sin(time*a.rate+a.phase)+.032*gust*Math.sin(time*5.2+a.phase*2)
   g.save();g.translate(a.x,a.y);g.scale(side,1);g.rotate(a.angle+(t?angle:0))
   g.drawImage(p.feuilles[i],-2-6,-a.width*1.6-6,a.tile.width/3+12,a.tile.height/3+12);g.restore()
  })
  g.restore()
 }
}
// Branch vertices are fixed to the canes. Each paper spray pivots as one piece.
const thickets=new Map()
function makeThicket(mode){
 const palette={
 morning:['#61562e','#84743a','#ae984c','#dfbd69','#ffde93'],
 day:['#20451e','#417322','#71a139','#a9ce4f','#e3ed97'],
 dusk:['#39232c','#54332b','#88502a','#be7333','#ffc363'],
 night:['#0b202c','#17323a','#32505b','#547078','#bac9b1']
 }[mode]
 let seed=341
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const list=[]
 const dark=mode==='night'||mode==='dusk'
 function spray(x,y,sign,size,tilt,layer){
  const tile=document.createElement('canvas')
  tile.width=540;tile.height=460
  const p=tile.getContext('2d')
  p.translate(86,262);p.scale(2,2)
  function leaf(a,b,angle,L,w,tone){
   p.save();p.translate(a,b);p.rotate(angle)
   const curve=L*(.05+rand()*.16)
   const fill=p.createLinearGradient(0,-w,0,w+curve)
   fill.addColorStop(0,palette[tone+1]);fill.addColorStop(.52,palette[tone]);fill.addColorStop(1,palette[Math.max(tone-1,0)])
   p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(.36*L,-w,L,curve);p.quadraticCurveTo(L*.39,w,0,0)
   p.fillStyle=fill;p.fill()
   p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(.39*L,-w,L,curve)
   p.strokeStyle=palette[4];p.globalAlpha=.65;p.lineWidth=.65;p.stroke()
   p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(.44*L,0,L*.92,curve*.87)
   p.globalAlpha=.36;p.stroke();p.restore()
  }
  function stem(x,y,l,angle,n){
   p.save();p.translate(x,y);p.rotate(angle)
   const arch=l*.21
   p.beginPath();p.moveTo(0,1.3);p.quadraticCurveTo(l*.48,-arch,l,0);p.quadraticCurveTo(l*.48,-arch-1.6,0,-1.3)
   p.fillStyle=palette[1];p.fill()
   for(let j=0;j<n;j++){
    const u=.18+j*.78/n,b=-2*arch*u*(1-u),L=30+rand()*22
    const a=rand()*.36
    leaf(l*u,b,.77+a+.24*u,L,6+rand()*3,1+Math.floor(rand()*2))
    leaf(l*u+1,b,-.85+a+.54*u,L*.93,5+rand()*4,1+Math.floor(rand()*(dark?1.7:2.35)))
   }
   leaf(l-2,0,.24,42,6.8,2);p.restore()
  }
  stem(0,0,129,-.2,6)
  stem(35,-16,75,-.76,4)
  stem(70,-27,64,.55,4)
  stem(1,0,68,1.35,4)
  list.push({tile,x,y,sign,size,tilt,phase:rand()*6.28,hz:.66+rand()*.64,layer})
 }
 const canes=document.createElement('canvas')
 canes.width=1250;canes.height=1380
 const q=canes.getContext('2d')
 q.scale(2,2)
 // Pied, hauteur du sommet, diamètre et inclinaison propres à chaque chaume.
 const poles=[
  [41,610,204,6,36],[580,649,267,5,-42],
  [21,624,82,10,38],[601,637,54,9,-25],
  [6,638,-65,15,19],[618,641,-57,18,-16],
  [55,597,342,4.2,32],[592,644,143,12,-14]
 ]
 for(const [x,base,top,w,lean] of poles){
  const sign=x<300?1:-1,H=base-top
  const point=y=>x+lean*(base-y)/H
  let y=base,index=0
  while(y>top){
   const next=Math.max(top,y-58-w*1.65-22*rand())
   const r=.5*w*(.46+.54*(y-top)/H),s=.5*w*(.46+.54*(next-top)/H)
   const a=point(y),b=point(next)
   q.save();q.translate(a,y);q.transform(1,0,(b-a)/(next-y),1,0,0)
   const paint=q.createLinearGradient(-r*sign,0,r*sign,0)
   paint.addColorStop(0,palette[0]);paint.addColorStop(.24,palette[1]);paint.addColorStop(.71,palette[2]);paint.addColorStop(.87,palette[3]);paint.addColorStop(1,palette[1])
   const dy=next-y
   q.fillStyle=paint;q.beginPath();q.moveTo(-r,1);q.lineTo(-s,dy);q.lineTo(s,dy);q.lineTo(r,1);q.fill()
   for(let f=0;f<6;f++){
    const u=rand()*2-1
    q.strokeStyle=f%2?'#ffffff24':'#1a120c33';q.lineWidth=.42
    q.beginPath();q.moveTo(u*r,0);q.lineTo(u*s,dy);q.stroke()
   }
   q.fillStyle=palette[0];q.fillRect(-s*1.18,dy,2.36*s,2.2)
   q.fillStyle=paint;q.fillRect(-s*1.19,dy-1,2.38*s,1.9)
   q.fillStyle=palette[4];q.fillRect(-s,dy-1,2*s,.62)
   q.restore()
   if(next===top&&top>0) spray(b,top,sign,.38+rand()*.16,-.58-rand()*.5,1)
   else if(index===1&&w>=10) spray(b,next,sign,.29+rand()*.09,-rand()*.55,1)
   index++;y=next
  }
 }
 list.wood=canes
 for(const sign of [1,-1]){
  const stems=poles.filter(p=>(p[0]<300)===(sign===1))
  const levels=sign===1?[402,287,194,139,56,23]:[361,294,228,121,78,32]
  levels.forEach((y,j)=>{
   const [x,base,top,w,lean]=stems[j%2?2:1]
   const py=y+rand()*22,px=x+lean*(base-py)/(base-top)
   const length=[.32,.39,.45,.52,.56,.63][j]
   spray(px,py,sign,length*(.8+rand()*.28),.04+rand()*.47,1)
   if(j===3) spray(px,py,sign,length*(.69+rand()*.24),-.48+rand()*.28,0)
  })
 }
 return list
}
function sway(mode,t){
 if(!thickets.has(mode)){thickets.clear();thickets.set(mode,makeThicket(mode))}
 g.save();g.translate(0,-extra)
 const wood=thickets.get(mode).wood
 g.drawImage(wood,0,0,1250,866,0,0,625,433)
 g.drawImage(wood,0,866,1250,258,0,433,625,129+extra)
 g.drawImage(wood,0,1124,1250,256,0,562+extra,625,128)
 for(const a of thickets.get(mode)){
  const wind=.035*Math.sin(t*.92+a.x*.004-a.y*.003)+.04*Math.sin(t*a.hz+a.phase)+.012*Math.sin(2.4*t+a.phase)
  g.save();g.translate(a.x,a.y+extra*Math.max(0,Math.min(1,(a.y/1254-.345)/.103)))
  g.scale(a.sign*a.size,a.size);g.rotate(a.tilt+wind)
  g.globalAlpha=a.layer?1:.89
  g.drawImage(a.tile,-43,-131,270,230);g.restore()
 }
 g.restore()
}

const dust=range(20).map(()=>[rand()*625,rand()*1254,rand()*6.28])
function glow(x,y,r,a){
 const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,'rgba(255,235,150,'+a+')');l.addColorStop(1,'rgba(255,170,41,0)')
 g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r)
}
const route=bassin.path([[117,577],[153,561],[194,574],[186,596],[151,602],[114,599]])
function draw(ms){
 if(!cls.contains('accueil')||document.hidden)return
 if(!reduced())raf=requestAnimationFrame(draw)
 // Sous l'écran du studio, le menu attend : rien n'est dessiné pour rien.
 if(cache&&!chauffe)return
 if(ms-prev<(toile?10:32)&&!reduced())return
 if(toile)regler(ms)
 t+=Math.min(.06,(ms-prev)/1000);prev=ms
 const mode=body.dataset.sky,night=mode==='night',dusk=mode==='dusk',am=mode==='morning',sin=Math.sin
 if(toile){if(!cadreMenu())return;g.translate(0,extra)}
 else{g.setTransform(airFin,0,0,airFin,0,0);g.clearRect(0,0,625,c.height);g.translate(0,extra)}
 for(const move of rustle)move(reduced()?0:t)
 if(reduced()){sway(body.dataset.sky,0);if(toile){g.translate(0,-extra);rives(0);g.fin()}return}
 glow(545,747,night?122:84,.32+.1*sin(t*4)+.04*sin(t*7))
 if(dusk)glow(314,651,94,.31+.06*sin(t*1.1))
 if(am){
  g.save();g.translate(451,0);g.rotate(.43+.033*sin(.62*t))
  for(let i=0;i<3;i++){const x=i*102-120,l=g.createLinearGradient(x,0,x+95,0);l.addColorStop(0,'#fffada00');l.addColorStop(.4,'#fffada56');l.addColorStop(1,'#fffada00');g.fillStyle=l;g.fillRect(x,-extra-280,95,extra+1020)}
  g.restore()
 }
 for(let j=0;j<dust.length;j++){
  const [x0,y0,p]=dust[j],x=x0+33*sin(p+t*.56),y=(y0+1254-t*14%1254)%1254
  const a=.48+.45*sin(p*6+t*1.6)
  if(night&&j%2){const z=530+y0*.4+31*sin(p+t*.7);glow(x,z,17,a);g.fillStyle='#ffec94';g.beginPath();g.arc(x,z,1.9*a,0,7);g.fill()}
  else if(night&&y0<550||!night&&j%2){
   g.fillStyle='rgba(255,251,211,'+a+')';g.beginPath();g.arc(x,night?y0:y,1.55,0,7);g.fill()
  }
 }
 // The two banks bound a narrow route in the foreground pond.
 const fish=faune.koi_blanc
 if(fish.naturalWidth){
  const {body:sp,power}=bassin.spine(route,t,0,0)
  const [noseX,noseY]=sp[0], koiScale=.85
  g.save();g.scale(2,2);g.globalAlpha=(night?.43:.77)+.1*sin(t*.9)
  g.translate(noseX,noseY);g.scale(koiScale,koiScale);g.translate(-noseX,-noseY)
  bassin.swim(g,fish,sp,t,0,power);g.restore()
 }
 g.save()
 for(let j=0;j<34;j++){
  const y=1106+((j*61+t*8)%113),x=322+sin(j*3.1+t*.9)*(y-1060)*.42
  g.strokeStyle=night?'#fff5cd':dusk?'#ffcd59':'#fff';g.globalAlpha=.46*(.5+.5*sin(j+t*3))
  g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,12+11*sin(t*2+j),1,0,0,6.29);g.stroke()
 }
 g.restore()
 sway(mode,t)
 if(toile){g.translate(0,-extra);rives(t);g.fin()}
}
function refresh(){
 cancelAnimationFrame(raf)
 if(cls.contains('accueil'))draw(performance.now()+40)
 wake()
}
new MutationObserver(records=>{if(records.some(r=>['accueil','still'].some(k=>r.oldValue?.split(' ').includes(k)!==cls.contains(k))))refresh()}).observe(body,{attributeFilter:['class'],attributeOldValue:true})
new MutationObserver(()=>{wake();if(!panel.isConnected)reveal()}).observe($('article'),{childList:true})
document.addEventListener('visibilitychange',refresh)
refresh()
// La marque conserve le même rythme aux ouvertures suivantes.
function play(node,frames,delay,duration,easing='cubic-bezier(.42,0,.2,1)'){
 animations.push(node.animate(frames,{duration,delay,easing,fill:'both'}))
}
// Le logo est découpé dans deux feuilles de papier, montées comme un livre qui s'ouvre.
const LETTRES=[[104,301],[318,611],[614,811],[817,994]]
function monter(img){
 const boite=el('maker'),W=boite.clientWidth,d=Math.min(3,devicePixelRatio),B=16,k=W/1100,H=1070*k
 const pans={noir:new Path2D('M380.500 0L550 339L338 762H0Z'),orange:new Path2D('M719.500 0L550 339L762 762H1100Z')}
 const toileDe=()=>{const e=document.createElement('canvas');e.width=Math.round((W+2*B)*d);e.height=Math.round((H+2*B)*d);return e}
 const poser=(e,id,ox,oy)=>{e.id=id;e.style.cssText='left:'+-B+'px;top:'+-B+'px;width:'+(W+2*B)+'px;height:'+(H+2*B)+'px;transform-origin:'+(B+ox*k)+'px '+(B+oy*k)+'px';boite.append(e);return e}
 const repere=a=>{a.imageSmoothingQuality='high';a.setTransform(k*d,0,0,k*d,B*d,B*d)}
 // Fibres très légères : la feuille se devine, la couleur du logo ne change pas.
 const fibre=document.createElement('canvas');fibre.width=fibre.height=256
 {const f=fibre.getContext('2d'),p=f.createImageData(256,256);for(let i=0;i<65536;i++){const v=Math.random();p.data[i*4]=p.data[i*4+1]=p.data[i*4+2]=v>.5?255:0;p.data[i*4+3]=Math.abs(v-.5)*22}f.putImageData(p,0,0)}
 function decouper(id,forme,ox,oy,portee){
  const net=toileDe(),a=net.getContext('2d');repere(a)
  a.save();forme(a);a.drawImage(img,0,0,1100,1070);a.restore()
  // Tranche claire, côté lumière.
  const bord=toileDe(),q=bord.getContext('2d');q.drawImage(net,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff4dd';q.fillRect(0,0,bord.width,bord.height);q.globalCompositeOperation='destination-out';q.drawImage(net,-.55*d,.75*d)
  a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-atop';a.fillStyle=a.createPattern(fibre,'repeat');a.fillRect(0,0,net.width,net.height);a.globalAlpha=.6;a.drawImage(bord,0,0)
  const e=toileDe(),z=e.getContext('2d')
  z.filter='drop-shadow('+-.5*d+'px '+.9*d+'px '+.5*d+'px #3a1d0a66) drop-shadow('+-portee*.55*d+'px '+portee*d+'px '+portee*.9*d+'px #4b270f3d)';z.drawImage(net,0,0)
  poser(e,id,ox,oy);return net
 }
 for(const [id,ox] of [['noir',169],['orange',931]]){
  // Ombre couchée sur la page, qui se rétracte quand la feuille se dresse.
  const sol=toileDe(),a=sol.getContext('2d');a.filter='blur('+5*d+'px)';repere(a);a.fillStyle='#5a3216';a.fill(pans[id]);poser(sol,'sol-'+id,ox,762).className='voileOmbre'
 }
 for(const [id,ox] of [['noir',169],['orange',931]]){
  decouper(id,a=>a.clip(pans[id]),ox,762,3)
  const nuit=toileDe(),b=nuit.getContext('2d');repere(b);b.fillStyle='#2a1206';b.fill(pans[id]);poser(nuit,'nuit-'+id,ox,762).className='voileOmbre'
 }
 LETTRES.forEach(([x,y],i)=>decouper('lettre'+i,a=>{a.beginPath();a.rect(x,870,y-x,200);a.clip()},(x+y)/2,975,2))
 const eclat=toileDe(),a=eclat.getContext('2d');repere(a)
 const l=a.createRadialGradient(550,339,0,550,339,210);l.addColorStop(0,'#fffbe6');l.addColorStop(.12,'#ffe2a0c8');l.addColorStop(.42,'#ffc46a42');l.addColorStop(1,'#ffb04a00');a.fillStyle=l;a.fillRect(340,129,420,420);poser(eclat,'contact',550,339)
 const voile=document.createElement('div');voile.id='voile';voile.innerHTML='<div id="gleam"></div>';boite.append(voile)
 return k
}
// Ouverture AMAC : le logo est d'abord gaufré à sec, révélé par une lumière rasante,
// puis l'encre monte du papier à la pointe et gagne ses fibres, noire d'un côté, orange de l'autre.
function encrer(img,carte){
 const boite=el('maker'),c=document.createElement('canvas'),d=Math.min(2.6,devicePixelRatio),W=boite.clientWidth*1440/1100
 c.width=Math.round(W*d);c.height=Math.round(W*1410/1440*d);c.id='encre'
 const g=c.getContext('webgl2',{alpha:true,antialias:false,depth:false,failIfMajorPerformanceCaveat:true});if(!g)return null
 const VS=`#version 300 es
in vec2 a;out vec2 P;void main(){P=vec2(a.x*.5+.5,.5-a.y*.5)*vec2(1440,1410);gl_Position=vec4(a,0,1);}`
 const FS=`#version 300 es
precision highp float;in vec2 P;out vec4 O;uniform sampler2D C,L;uniform float t;
const vec2 T=vec2(1440,1410),K=vec2(720,509);const float I=1.15;
float S(float a,float b,float x){return smoothstep(a,b,x);}
vec3 carte(vec2 p){return texture(C,p/T).rgb;}
float haut(vec2 p,float r){vec3 m=carte(p);float s=(m.r-.5)*32.,h=S(-6.,8.,s)*r*7.+(m.b-.5)*mix(.8,.16,S(3.05,4.,t));return h;}
void sur(vec3 c,float a){a=clamp(a,0.,1.);O=vec4(c*a,a)+O*(1.-a);}
void main(){O=vec4(0);
 vec3 m=carte(P);float sd=(m.r-.5)*32.;
 // À la fin, le logo sec se décolle de la page : il monte vers la lampe et prend de l'épaisseur.
 float x3=clamp((t-3.05)/.95,0.,1.),z=1.-pow(1.-x3,3.)*(1.-x3*1.1);
 vec2 mont=vec2(12.,-19.)*z,Q=P-mont;
 float relief=S(.15,.95,t)*(1.-z);
 // La lampe tourne autour de la page, du ras de la gauche jusqu'au haut à droite.
 float an=mix(3.5,5.35,S(.2,2.2,t));vec2 l=vec2(cos(an),sin(an));
 vec2 e=vec2(1.7,0);vec2 n=vec2(haut(P+e.xy,relief)-haut(P-e.xy,relief),haut(P+e.yx,relief)-haut(P-e.yx,relief))/3.4;
 float s=-dot(n,l);
 vec2 foyer=mix(vec2(150,820),vec2(900,520),S(.1,1.7,t));
 float bord=S(720.,430.,length((P-T*.5)*vec2(1,1.02)));
 float lampe=(.5+.5*S(640.,60.,length(P-foyer)))*bord;
 float ras=lampe*S(.1,.55,t)*(1.-.55*S(2.6,3.4,t));
 sur(vec3(1.,.93,.78),S(560.,0.,length(P-foyer))*bord*.38*S(.05,.5,t)*(1.-S(1.9,3.,t)));
 float dehors=1.-S(-1.,1.,sd);
 float om=S(-13.,7.,(carte(P+l*9.).r-.5)*32.)*dehors*relief;
 sur(vec3(.36,.2,.09),om*.30*ras);
 sur(vec3(.37,.21,.1),max(-s,0.)*.85*ras);
 sur(vec3(1.,.985,.95),max(s,0.)*.95*ras);
 if(z>0.){
  // Ombre portée : dense et nette au contact, plus large et plus douce avec la hauteur.
  vec2 so=vec2(-34.,52.)*z;float a=0.,b0=0.;
  for(int i=0;i<8;i++){float k=float(i)*2.4;vec2 o=vec2(cos(k),sin(k))*sqrt((float(i)+.5)/8.);
   a+=textureLod(L,(P-so+o*(4.+17.*z))/T,2.+1.2*z).a;b0+=textureLod(L,(P-so*.34+o*(2.+5.*z))/T,1.5).a;}
  sur(vec3(.27,.14,.06),a*.125*.36*S(0.,.35,z));sur(vec3(.22,.10,.04),b0*.125*.34*S(0.,.35,z));
  // Tranche : la même forme, empilée de la page vers le haut.
  for(int i=0;i<12;i++){vec4 v=texture(L,(P-mont*(.25+.75*float(i)/12.))/T);if(v.a>.01)sur(v.rgb/v.a*mix(.46,.70,float(i)/11.)+vec3(.17,.145,.13)*(1.-S(.18,.4,v.r/v.a))*(.55+.45*float(i)/11.),v.a);}
  m=carte(Q);sd=(m.r-.5)*32.;
  n=vec2(haut(Q+e.xy,1.)-haut(Q-e.xy,1.),haut(Q+e.yx,1.)-haut(Q-e.yx,1.))/3.4;s=-dot(n,l);
 }
 // Encre : l'instant d'arrivée est lu dans la carte, les fibres effrangent le front.
 float p=t<I?0.:1.2*(1.-pow(1.-clamp((t-I)/1.95,0.,1.),1.2));
 float q=p-m.g-(m.b-.5)*.13;
 float sec=S(2.75,3.5,t);
 float encre=t<I?0.:S(0.,.03,q);
 float halo=t<I?0.:S(-.055,.02,q)*S(-9.,-1.,sd)*(1.-sec)*(1.-z);
 sur(vec3(.55,.36,.2),halo*.20);
 vec4 b=texture(L,Q/T);vec3 col=b.a>.01?b.rgb/b.a:vec3(0);
 float noir=1.-S(.18,.4,col.r);
 float front=(1.-S(.0,.17,q))*(1.-sec);
 // Au front, l'encre est encore diluée ; juste derrière, elle se concentre et brille.
 vec3 dil=mix(col*.80,vec3(.30,.27,.30),noir*.55);
 vec3 ic=mix(col,dil,front);
 ic*=1.-(m.b-.5)*.16*(1.-.8*sec);
 sur(ic,b.a*encre*(1.-.22*front));
 float dans=b.a*encre;
 // Vernis humide : reflets de la lampe dans la nappe d'encre, puis elle sèche.
 float mouille=dans*S(.02,.1,q)*(1.-S(.25,.75,q)*.75)*(1.-sec);
 float w=sin(Q.x*.011+t*2.1+sin(Q.y*.017-t*1.3)*1.4)*34.+sin(Q.y*.023+Q.x*.006+t*1.7)*18.;
 float rf=(Q.x-170.)*.8-(Q.y-170.)*.6+w-mix(-120.,560.,S(I,3.3,t));
 float eclat=exp(-rf*rf/2600.)+.45*exp(-(rf+130.)*(rf+130.)/500.);
 sur(vec3(1.,.95,.86),mouille*eclat*.42);
 // Relief gardé sous l'encre sèche.
 sur(vec3(1.,.93,.82),dans*max(s,0.)*.42);
 sur(vec3(.1,.03,0.),dans*max(-s,0.)*.34);
 // Dernier passage de lumière : la tranche prend l'or.
 float x=(Q.x-170.)*.86+(Q.y-170.)*.5,gl=mix(-260.,1700.,S(3.,4.3,t));
 float trait=S(-1.4,.6,sd)*(1.-S(3.4,7.,sd));
 float raie=exp(-pow((x-gl)/150.,2.)),nappe=exp(-pow((x-gl)/85.,2.));
 sur(mix(vec3(.93,.66,.27),vec3(1.,.95,.76),raie),trait*b.a*min(1.,raie*1.5));
 sur(vec3(1.,.86,.6),b.a*nappe*(.20+.35*max(m.b-.55,0.)));
}`
 const sh=(y,s)=>{const o=g.createShader(y);g.shaderSource(o,s);g.compileShader(o);return o},pr=g.createProgram()
 g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr)
 if(!g.getProgramParameter(pr,g.LINK_STATUS)){if(!g.isContextLost())console.warn('encre',g.getProgramInfoLog(pr));return null}
 g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'a');g.vertexAttribPointer(g.getAttribLocation(pr,'a'),2,g.FLOAT,false,0,0);g.enableVertexAttribArray(g.getAttribLocation(pr,'a'))
 const marge=document.createElement('canvas');marge.width=1440;marge.height=1410;marge.getContext('2d').drawImage(img,170,170,1100,1070)
 const tex=(i,src,nom,mip,pm)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pm);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,mip?g.CLAMP_TO_EDGE:g.MIRRORED_REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,mip?g.CLAMP_TO_EDGE:g.MIRRORED_REPEAT);if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.uniform1i(g.getUniformLocation(pr,nom),i)}
 tex(0,carte,'C',false,false);tex(1,marge,'L',true,true)
 g.viewport(0,0,c.width,c.height);const ut=g.getUniformLocation(pr,'t')
 boite.append(c)
 const dessiner=s=>{g.uniform1f(ut,s);g.drawArrays(g.TRIANGLES,0,3)}
 dessiner(1.6);dessiner(0)
 // Sur un téléphone à la peine, la toile s'allège toute seule : la fluidité passe avant le détail.
 const X=c.width,Y=c.height,echelle=e=>{c.width=Math.round(X*e);c.height=Math.round(Y*e);g.viewport(0,0,c.width,c.height)}
 return {c,dessiner,echelle,fin:()=>g.getExtension('WEBGL_lose_context')?.loseContext()}
}
// Du studio au jeu : l'encre du logo repart dans le papier et peint le menu, d'abord en estampe, puis en couleur.
// Le vrai menu attend sous la feuille ; là où la couleur est montée, la feuille n'existe plus.
function estamper(carte,fibres){
 const papier=el('paper'),boite=el('maker'),W=papier.clientWidth,H=papier.clientHeight,d=Math.min(2.5,devicePixelRatio)
 const c=document.createElement('canvas'),g=c.getContext('webgl2',{alpha:true,antialias:false,depth:false,failIfMajorPerformanceCaveat:true});if(!g||!toile)return null
 c.id='estampe'
 const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`
 const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 O;uniform sampler2D F,M,C,B;uniform vec4 cadre;uniform vec2 gris;uniform float p,fond;
float S(float a,float b,float x){return smoothstep(a,b,x);}
void main(){
 vec2 P=v*cadre.zw+cadre.xy;
 vec3 f=texture(F,v).rgb*(1.+(texture(B,P/1440.).b-.5)*.035);
 if(p<=0.){O=vec4(f,1);return;}
 float b=texture(B,P/2300.).b-.5,b2=texture(B,P.yx/1500.+.3).b-.5;
 float a=texture(C,P/4600.+.5).r/fond-(b*.030+b2*.018);
 float q=p-a;
 float encre=.35*S(-.05,.03,q)+.65*S(0.,.10,q),coul=S(.08,.36,q);
 if(coul>=.999){O=vec4(0);return;}
 vec3 m=texture(M,v).rgb;float l=pow(clamp((dot(m,vec3(.299,.587,.114))-gris.x)/(gris.y-gris.x),0.,1.),.8);
 vec3 noir=vec3(.11,.13,.20),lavis=f*(l*.88+.12)+noir*(1.-l)*.35;
 float bord=S(0.,.05,q)*(1.-S(.02,.12,q));lavis=lavis*(1.-.22*bord)+noir*.10*bord;
 vec3 x=mix(f,lavis,encre);float o=1.-coul;O=vec4(x*o,o);
}`
 const sh=(y,s)=>{const o=g.createShader(y);g.shaderSource(o,s);g.compileShader(o);return o},pr=g.createProgram()
 g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(pr,0,'a');g.linkProgram(pr)
 if(!g.getProgramParameter(pr,g.LINK_STATUS)){if(!g.isContextLost())console.warn('estampe',g.getProgramInfoLog(pr),g.getShaderInfoLog(g.getAttachedShaders(pr)[1]));return null}
 g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)
 const u=n=>g.getUniformLocation(pr,n),up=u('p')
 const regle=(i,nom,rep)=>{for(const s of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,s,rep?g.MIRRORED_REPEAT:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.uniform1i(u(nom),i)}
 const poser=(i,nom,src,rep)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);regle(i,nom,rep)}
 // Instants d'arrivée, sur 16 bits : le front avance sans marches.
 const n=carte.naturalWidth,lu=document.createElement('canvas');lu.width=lu.height=n
 const z=lu.getContext('2d',{willReadFrequently:true});z.drawImage(carte,0,0);const px=z.getImageData(0,0,n,n).data,temps=new Float32Array(n*n);for(let i=0;i<n*n;i++)temps[i]=((px[4*i]<<8)+px[4*i+1])/65535
 const demi=new Uint16Array(n*n);{const f=new Float32Array(1),b=new Uint32Array(f.buffer);for(let i=0;i<n*n;i++){f[0]=temps[i]**2;const e=(b[0]>>23&255)-112;demi[i]=e<=0?0:e<<10|b[0]>>13&1023}}
 g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.R16F,n,n,0,g.RED,g.HALF_FLOAT,demi);regle(2,'C',false)
 poser(3,'B',fibres,true)
 const B=boite.getBoundingClientRect(),k=1100/B.width,x0=-(B.left+B.width/2)*k,y0=-(B.top+B.height/2)*k
 g.uniform4f(u('cadre'),x0,y0,W*k,H*k)
 // Le coin le plus lointain de cet écran arrive à 1, quelle que soit sa forme.
 let fond=.01;for(let i=0;i<=40;i++)for(const [x,y] of [[i/40,0],[i/40,1],[0,i/40],[1,i/40]]){const X=Math.min(n-1,Math.max(0,Math.round(((x0+x*W*k)/4600+.5)*n))),Y=Math.min(n-1,Math.max(0,Math.round(((y0+y*H*k)/4600+.5)*n)));fond=Math.max(fond,temps[Y*n+X]**2)}
 g.uniform1f(u('fond'),fond)
 // La feuille : le papier d'origine, réchauffé vers le sable du jardin.
 const f=document.createElement('canvas');f.width=Math.round(W*d);f.height=Math.round(H*d);const a=f.getContext('2d');a.scale(d,d)
 {const rx=.6*W*Math.SQRT2,ry=.59*H*Math.SQRT2;a.save();a.translate(.6*W,.41*H);a.scale(rx,ry);const l=a.createRadialGradient(0,0,0,0,0,1);l.addColorStop(0,'#fffdf3');l.addColorStop(.6,'#f9efd6');l.addColorStop(1,'#e0c397');a.fillStyle=l;a.fillRect(-9,-9,18,18);a.restore()
  // Vagues seigaiha, fondues en diagonale comme sur la feuille d'origine.
  const t=document.createElement('canvas');t.width=Math.round(96*d);t.height=Math.round(48*d);const e=t.getContext('2d');e.scale(t.width/96,t.height/48);e.strokeStyle='#b48b47';e.lineWidth=.8
  for(const [x,y] of [[48,48],[0,24],[96,24]])for(let r=48;r>0;r-=6){e.beginPath();e.arc(x,y,r,Math.PI,2*Math.PI);e.stroke()}
  const o=document.createElement('canvas');o.width=f.width;o.height=f.height;const b=o.getContext('2d');b.fillStyle=b.createPattern(t,'repeat');b.fillRect(0,0,o.width,o.height)
  const n=154*Math.PI/180,L=(Math.abs(W*Math.sin(n))+Math.abs(H*Math.cos(n)))/2,ux=Math.sin(n)*L,uy=-Math.cos(n)*L
  b.scale(d,d);b.globalCompositeOperation='destination-in';const m=b.createLinearGradient(W/2-ux,H/2-uy,W/2+ux,H/2+uy);m.addColorStop(0,'#000');m.addColorStop(.34,'#0000');m.addColorStop(.64,'#0000');m.addColorStop(1,'#000');b.fillStyle=m;b.fillRect(0,0,W,H)
  a.globalAlpha=.21;a.drawImage(o,0,0,W,H);a.globalAlpha=1
  a.globalCompositeOperation='multiply';a.fillStyle='rgb(255,235,208)';a.fillRect(0,0,W,H);poser(0,'F',f,false)}
 papier.classList.add('estampe');boite.before(c)
 const echelle=e=>{c.width=Math.round(W*d*e);c.height=Math.round(H*d*e);g.viewport(0,0,c.width,c.height)};echelle(1)
 // Le menu figé, tel qu'il vient d'être dessiné : modèle de l'estampe.
 const saisir=()=>{
  const s=document.createElement('canvas');s.width=Math.round(W*d);s.height=Math.round(H*d);const b=s.getContext('2d');b.scale(d,d)
  const l=b.createLinearGradient(0,0,W,0);l.addColorStop(0,'#17211b');l.addColorStop(.5,'#4e5731');l.addColorStop(1,'#17211b');b.fillStyle=l;b.fillRect(0,0,W,H)
  if(cls.contains('salon')&&salle?.naturalWidth){const c=Math.max(W,H);b.imageSmoothingQuality='high';b.drawImage(salle,(W-c)/2,(H-c)/2,c,c)}else{
  const pan=el('panorama'),r=pan.getBoundingClientRect(),q=Math.max(r.width/pan.width,r.height/pan.height),w=pan.width*q,h=pan.height*q
  b.save();b.beginPath();b.rect(r.left,r.top,r.width,r.height);b.clip();b.imageSmoothingQuality='high';b.drawImage(pan,r.left+(r.width-w)/2,r.top+(r.height-h)/2,w,h);b.restore()
  const t=toile.canvas.getBoundingClientRect();b.drawImage(toile.canvas,t.left,t.top,t.width,t.height)}
  const pt=document.createElement('canvas');pt.width=48;pt.height=96;const e=pt.getContext('2d');e.drawImage(s,0,0,48,96);const v=e.getImageData(0,0,48,96).data,L=[];for(let i=0;i<v.length;i+=4)L.push((v[i]*.299+v[i+1]*.587+v[i+2]*.114)/255);L.sort((x,y)=>x-y)
  poser(1,'M',s,false);g.uniform2f(u('gris'),L[L.length*.01|0],Math.max(L[L.length*.99|0],L[L.length*.01|0]+.05))
  dessiner(.5);dessiner(0)
 }
 const dessiner=x=>{g.uniform1f(up,x);g.drawArrays(g.TRIANGLES,0,3)}
 dessiner(0)
 return {c,dessiner,echelle,saisir,fin:()=>g.getExtension('WEBGL_lose_context')?.loseContext()}
}
// Tablette : l'encre du logo peint le jardin du joueur.
let salle=null;if(cls.contains('salon')){salle=new Image();salle.src=asset('rouleau_'+catalog.garden().asset+'.webp')}
const plaque=new Image();plaque.src=asset('amac.webp')
const carte=new Image();carte.src=asset('amac_encre.webp');let encrage=null
const tirage=new Image();tirage.src=asset('estampe.webp');let feuille=null
const pret=(...p)=>Promise.race([Promise.allSettled(p),new Promise(r=>setTimeout(r,2500))])
// Tout est décodé et préparé avant la première image : l'animation part d'un coup, sans à-coup.
el('maker').style.opacity=0
pret(salle?.decode(),plaque.decode(),carte.decode(),tirage.decode(),...['nearleft','nearright'].map(id=>el(id).decode?.()),new Promise(r=>{const f=()=>photo?r():setTimeout(f,30);f()})).then(async()=>{
 if(!panel.isConnected)return
 let k=1;if(plaque.naturalWidth&&carte.naturalWidth)try{encrage=encrer(plaque,carte)}catch(e){encrage=null}
 if(!encrage&&plaque.naturalWidth)k=monter(plaque)
 if(encrage&&tirage.naturalWidth)try{feuille=estamper(tirage,carte)}catch(e){feuille=null}
 if(encrage&&reduced())encrage.dessiner(4.45)
 if(reduced()){el('maker').style.opacity='';setTimeout(finish,1650);return}
 await new Promise(r=>setTimeout(r,0))
 chauffe=true;prev=0;draw(performance.now());chauffe=false
 if(feuille)try{feuille.saisir()}catch(e){feuille.c.remove();el('paper').classList.remove('estampe');feuille=null}
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 if(!panel.isConnected)return
 el('maker').style.opacity=''
 jouer(k)
})
// L'ouverture complète une fois par jour ; ensuite, le logo est déjà encré et peint le jardin aussitôt.
const JOUR=(d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate())(new Date())
const courte=()=>{try{const vu=localStorage.getItem('ouverture')===JOUR;localStorage.setItem('ouverture',JOUR);return vu}catch{return false}}
function jouer(k){
const bref=feuille&&courte(),SAUT=bref?3700:0,VITE=bref?1.4:1,delai=ms=>(ms-SAUT)/VITE
const DEPART=4350,PEINDRE=3000,retard=feuille?1250:0
if(encrage){
 // L'horloge est celle des autres animations : l'encre reste calée sur elles.
const fin=feuille?DEPART+PEINDRE:5400
 const h=encrage.c.animate([{opacity:1},{opacity:1}],{duration:fin,fill:'both'});animations.push(h)
 let avant=0,lentes=0,fois=0,pose=0,vide=0
 const taille=e=>{encrage.echelle(e);feuille?.echelle(e);feuille?.dessiner(0)}
 const image=m=>{
  const ms=h.currentTime??fin,s=ms/1000
  if(m&&avant){lentes=m-avant>21?lentes+1:Math.max(0,lentes-.34);if(lentes>5&&!fois){fois=1;taille(.75)}}avant=m
  if(!panel.isConnected||ms>=fin-10||h.playState==='idle'){encrage.fin();if(feuille){feuille.c.remove();feuille.fin()}return}
  if(s<4.45)encrage.dessiner(s);else if(!pose){pose=1;if(fois)encrage.echelle(1);encrage.dessiner(4.45)}
  if(feuille&&ms>DEPART){const x=(ms-DEPART)/PEINDRE;feuille.dessiner(1.42*x**1.3)}
  requestAnimationFrame(image)}
 image()
}else{
const lever=[{transform:'rotateX(89deg)',easing:'cubic-bezier(.3,.05,.25,1)'},{transform:'rotateX(-11deg)',offset:.62,easing:'ease-in-out'},{transform:'rotateX(4deg)',offset:.82,easing:'ease-in-out'},{transform:'none'}]
for(const [id,debut] of [['noir',420],['orange',760]]){
 play(el(id),[{opacity:0},{opacity:1}],debut,60)
 play(el(id),lever,debut,1250)
 play(el('nuit-'+id),lever,debut,1250)
 play(el('nuit-'+id),[{opacity:0},{opacity:.62,offset:.04},{opacity:0,offset:.6},{opacity:.1,offset:.72},{opacity:0}],debut,1250)
 play(el('sol-'+id),[{opacity:0,transform:'scaleY(-.62) skewX(16deg)'},{opacity:.34,offset:.12,transform:'scaleY(-.56) skewX(15deg)'},{opacity:0,transform:'scaleY(-.05) skewX(4deg)'}],debut,1050,'cubic-bezier(.3,.05,.3,1)')
}
// Les deux feuilles se touchent : un éclat à la pointe, puis les lettres se posent.
play(el('contact'),[{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.28},{opacity:0,transform:'scale(1.35)'}],1560,900,'ease-out')
LETTRES.forEach((_,i)=>{
 play(el('lettre'+i),[{opacity:0},{opacity:1}],1780+105*i,230)
 play(el('lettre'+i),[{transform:'translateY('+-34*k+'px) scale(1.16) rotate('+[-5,4,-4,6][i]+'deg)'},{transform:'none'}],1780+105*i,620,'cubic-bezier(.2,.9,.25,1)')
})
play(el('gleam'),[{opacity:1,transform:'translateX('+-420*k+'px)'},{opacity:1,transform:'translateX('+1560*k+'px)'}],2560,1250,'cubic-bezier(.4,.05,.5,.95)')
}
play(el('goldDust'),[{opacity:0,transform:'translateY(24px)'},{opacity:1,offset:.55},{opacity:feuille?0:.65,transform:'translateY(-28px)'}],0,4500)
if(feuille)play(el('maker'),[{opacity:1},{opacity:0}],DEPART+500,1000,'ease-in-out')
else play(el('paper'),[{opacity:1},{opacity:0}],4500,890)
setTimeout(()=>{cache=false},delai(feuille?DEPART+PEINDRE-60:4380))
tiles.forEach((a,i)=>play(a,[{opacity:0,transform:'translateY(-8%)'},{opacity:1,transform:'none'}],4900+retard+87*i,535))
// Deux glissements opposés découvrent le titre : le dessin lui-même n'est jamais recalculé.
play(el('rideau'),[{transform:'translateX(-100%)'},{transform:'none'}],5660+retard,1190)
play(el('rideau2'),[{transform:'translateX(100%)'},{transform:'none'}],5660+retard,1190)
if(bref){
 animations.forEach(a=>{a.playbackRate=VITE;a.currentTime=SAUT})
 encrage.c.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'})
}
setTimeout(finish,delai(7300+retard))
}
})()

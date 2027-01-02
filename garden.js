const world=el('world'),canvas=el('life'),ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>!db.motion||motion.matches||!!window.androidStill
// One common scale along and across each illustrated rail. Reflections
// extend the design at gaps in the ornament. Units refer to an 800px master.
function rim(a,img,i,n,d){
 const palette=[
 ['#451727','#8d424e','#421527'],['#781307','#ce4122','#770908'],
 ['#4e7754','#b9dca4','#719972'],['#131534','#253766','#141637'],
 ['#703014','#d89450','#924322'],['#5d2222','#b75d48','#792c25'],
 ['#6b681f','#ddd477','#858535'],['#222a3c','#626a79','#303744']
 ][i]
 const rect=(x,y,w,h,r,color)=>{a.fillStyle=color;a.beginPath();a.roundRect(x,y,w,h,r);a.fill()}
 const stroke=(x,y,u,v,c,w)=>{a.strokeStyle=c;a.lineWidth=w;a.beginPath();a.moveTo(x,y);a.lineTo(u,v);a.stroke()}
 const grad=(h,colors)=>{let g=a.createLinearGradient(0,0,0,h);colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g}
 a.save()
 a.scale(n/1200,n/1200)
 const H=d*1200/n
 a.beginPath();a.roundRect(0,0,1200,1200,18);a.clip()
 rect(0,0,1200,1200,18,palette[0])
 if(i<4&&img.naturalWidth){
  // top inset, left inset, equal unit size, end of first horizontal/vertical repeat
  const [y,x,s,ex,ey]=[[13,15,1.08,457,403],[10,10,.99,400,400],[0,0,.78,490,486],[16,16,1,400,484]][i]
  const k=img.naturalWidth/800
  for(let mx of [1,-1])for(let my of [1,-1]){
   a.save();a.translate(mx<0?1200:0,my<0?1200:0);a.scale(mx,my)
   a.beginPath();a.rect(0,0,600,600);a.clip()
   const W=Math.round((ex-x)*s),L=Math.round((ey-y)*s)
   const part=(w,h)=>{
    const bottom=i===3&&my<0
    a.save()
    if(bottom){a.translate(0,h);a.scale(1,-1)}
    a.drawImage(img,x*k,(bottom?782-h/s:y)*k,w*k/s,h*k/s,0,0,w,h)
    a.restore()
   }
   part(W,L)
   a.save();a.translate(2*W,0);a.scale(-1,1);part(W,H);a.restore()
   a.translate(0,2*L);a.scale(1,-1);part(H,L);a.restore()
  }
 }
 const gold=['#975017','#ffdf81','#d28b29'],gilt=grad(H,gold)
 function flower(x,y,r,rose){
  a.save();a.translate(x,y)
  a.shadowColor='#210e07a8';a.shadowBlur=n*.0025;a.shadowOffsetY=n*.0017
  for(let j=0;j<5;j++){
   a.rotate(2*Math.PI/5)
   a.beginPath();a.moveTo(0,0);a.bezierCurveTo(-r*.9,-r*.55,-r*.33,-r*1.14,0,-r*.86)
   a.bezierCurveTo(r*.33,-r*1.14,r*.9,-r*.55,0,0)
   let g=a.createLinearGradient(0,0,0,-r);g.addColorStop(0,rose?'#ad3942':'#a35c14');g.addColorStop(1,rose?'#fff0dd':'#ffe99b')
   a.fillStyle=g;a.fill()
  }
  rect(-r*.2,-r*.2,.4*r,.4*r,r*.2,'#ffcb59');a.restore()
 }
 for(let side=0;side<4;side++){
  a.translate(1200,0);a.rotate(Math.PI/2)
  if(i>=4){
   a.save();a.beginPath();a.moveTo(-2,0);a.lineTo(1202,0);a.lineTo(1202-H,H+1);a.lineTo(H-2,H+1);a.closePath();a.clip()
   rect(0,0,1200,H+1,0,grad(H,i===6?[palette[0],palette[1],palette[1],palette[2],palette[0]]:palette))
   let seed=127+side*49+i*17
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<210;j++){
    const x=rand()*1200,y=rand()*H,w=30+rand()*380
    a.beginPath();a.moveTo(x,y);a.bezierCurveTo(x+w*.28,y+rand()*7,x+w*.52,y-6*rand(),x+w,y+rand()*3)
    a.lineWidth=.6+rand()*2;a.strokeStyle=j%2?'#fff6b422':'#250d0426';a.stroke()
   }
   if(i===6)for(let x of [204,598,996]){
    for(let j=0;j<4;j++)stroke(x+j*3,0,x+j*3-3,H,['#343315','#f9ea9c','#a59745','#565527'][j],3)
   }
   if(i===7){
    for(let j=0;j<2600;j++)a.fillStyle=j%2?'#fff9e627':'#0a142033',a.fillRect(rand()*1200,rand()*H,rand()*5,rand()*3)
    for(let x=164;x<1150;x+=218){
     for(let j=0;j<3;j++){
      a.beginPath();a.arc(x,45,11+j*7,Math.PI,2*Math.PI);a.strokeStyle='#c2dae276';a.lineWidth=2;a.stroke()
     }
    }
   }
   if(i===5)for(let sign of [1,-1]){
    a.save();if(sign<0){a.translate(1200,0);a.scale(-1,1)}
    a.strokeStyle='#f1c081';a.lineWidth=2.8;a.beginPath();a.moveTo(40,34);a.bezierCurveTo(94,8,150,55,254,24);a.stroke()
    for(let j=0;j<6;j++){
     a.beginPath();a.ellipse(86+j*28,31+(j%2?9:-9),12,4,j%2?.6:-.6,0,Math.PI*2);a.fillStyle='#ffcb84';a.fill()
    }
    flower(126,31,16,true);flower(261,23,11,true);a.restore()
   }
   stroke(0,0,H,H,'#26141290',3)
   stroke(6,7,1194,7,'#fff6be90',2)
   stroke(H-8,H-7,1208-H,H-7,i===7?'#94a9b5':'#eec576',3)
   a.restore()
  }
 }
 for(let j=0;j<4;j++){
  a.translate(1200,0);a.rotate(Math.PI/2)
  if(i===4||i===5)flower(33,33,26,i===5)
  if(i===6||i===7){
   a.save();a.translate(32,32);a.rotate(.7854)
   rect(-16,-16,32,32,4,'#352219aa');rect(-14,-14,28,28,3,i===6?gilt:'#c5d0d5')
   rect(-9,-9,18,18,2,palette[0]);rect(-4,-4,8,8,2,'#ffe5a7');a.restore()
  }
 }
 // The light hits the upper right bevel. The inside lip faces the other way.
 for(let j=0;j<4;j++){
  a.translate(1200,0);a.rotate(Math.PI/2)
  const lit=j===0||j===3
  for(let k=0;k<8;k++){
   a.globalAlpha=(8-k)*.063
   stroke(12,k+.5,1188,k+.5,lit?'#fffbe2':'#170916',1.25)
   stroke(H-k,H-k-.5,1200-H+k,H-k-.5,lit?'#1e0a09':'#fff7c0',1.25)
  }
  a.globalAlpha=1
 }
 a.restore()
}
const surfaceAtlas=new Image()
surfaceAtlas.src=typeof images==='undefined'?'surfaces.webp':images['surfaces.webp']
const surfaceReady=surfaceAtlas.decode().catch(()=>null)
const wash=['#fff5ee','#fff1d6','#f3f8e9','#eef4fc','#fff0d6','#fff0e3','#faf3da','#f0f4f6','#fff8e9']
// Teinte et ombre du cadre : dessinées une fois dans l'image, au lieu d'un filtre recalculé sans cesse.
function cuireCadre(c){
 const a=c.getContext('2d');if(!('filter' in a))return
 const nuit=db.garden===3||db.garden===7,copie=document.createElement('canvas')
 copie.width=copie.height=c.width;copie.getContext('2d').drawImage(c,0,0)
 a.save();a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,c.width,c.height)
 a.filter=nuit?'saturate(.63) brightness(.97)':'saturate(.76) brightness(.98)'
 a.drawImage(copie,0,0);a.restore();c.classList.add('cuit')
}
function paintBoard(c,frame){
 const i=frame.profile??8
 const token=c.job=(c.job||0)+1,a=c.getContext('2d'),n=c.width
 const img=new Image()
 const file=frame.overlay?frame.overlay+'.webp':i<4?'papier_'+(frame.rail||['nacre','laque','pierre','nuit'][i])+'_fond.webp':null
 if(file)img.src=catalogAsset(file)
 const d=Math.round(n*.04955),size=n-2*d
 if(c.id==='skin')c.classList.remove('cuit')
 a.clearRect(0,0,n,n);a.fillStyle=(frame.wash||wash[i]);a.fillRect(d,d,size,size)
 return Promise.all([surfaceReady,!file?null:img.decode().catch(()=>null)]).then(()=>{
  if(c.job!==token)return
  a.save()
  a.imageSmoothingQuality='high'
  if(frame.overlay&&img.naturalWidth===img.naturalHeight&&img.naturalWidth)a.drawImage(img,0,0,n,n)
  else if(i!==8)rim(a,img,i,n,d)
  // Diffusion de la texture avant superposition pour limiter les détails fins.
  let edge=i===8?Math.round(.029*n):d,w=n-edge*2
  // Un plateau plein apporte sa propre surface.
  const plein=frame.plein&&img.naturalWidth
  if(plein)edge=d,w=n-edge*2
  else{a.fillStyle=(frame.wash||wash[i]);a.fillRect(edge,edge,w,w)}
  if(surfaceAtlas.naturalWidth&&!plein){
   const tile=document.createElement('canvas'),s=tile.width=tile.height=Math.min(206,w)
   const g=tile.getContext('2d'),unit=surfaceAtlas.width/3
   g.imageSmoothingQuality='high'
   g.drawImage(surfaceAtlas,i%3*unit+4,Math.floor(i/3)*unit+4,unit-8,unit-8,0,0,s,s)
   a.globalAlpha=[.36,.40,.39,.39,.36,.38,.32,.36,.45][i]
   a.drawImage(tile,edge,edge,w,w);a.globalAlpha=1
  }
  a.beginPath();a.rect(edge,edge,w,w);a.clip()
  a.lineWidth=n*.006;a.strokeStyle='#5e38222e'
  a.shadowColor='#49221b50';a.shadowBlur=n*.012;a.shadowOffsetY=n*.003
  a.strokeRect(edge,edge,w,w)
  a.restore()
  if(c.id==='skin')cuireCadre(c)
  c.dataset.ready=i
 })
}
let frame,prevTime=0,m,s,scene=new Image()
const inks=['#664054','#723e23','#465642','#3c4259','#6b3825','#744533','#554526','#464462','#604736']
// Demi-largeur réelle du plateau dans le repère du jardin (800), la plus grande entre le jeu et la vue d'ensemble.
// Tout ce qui vit dans le jardin s'y fie : rien ne passe dessous, à aucun zoom ni sur aucun écran.
let emprise=190
// Repousse un point hors du plateau, en douceur : plus il est près, plus il contourne. Aucun saut.
function degager(x,y,marge){
 const a=x-400,b=y-400,q=Math.max(Math.abs(a),Math.abs(b),.001),R=emprise+marge
 if(q>R*1.7)return [x,y]
 const n=q*((Math.abs(a)/q)**16+(Math.abs(b)/q)**16)**(1/16),k=(n**12+R**12)**(1/12)/n
 return [400+a*k,400+b*k]
}
// The board is always concentric with the square garden.
// Only the camera scale changes with the available floor.
function size(){
 const w=innerWidth,h=innerHeight,portrait=w<=h
 const phone=portrait&&w<=600
 s=phone?.824*w:portrait?Math.min(.824*w,.56*h):Math.min(.68*h,.51*w)
 // Le jardin garde son recul ; seul le plateau grandit, presque d'un bord à l'autre sur téléphone.
 const grand=Math.min(w,h)>=600&&catalog.garden().id==='engawa'
 if(grand)s=portrait?Math.min(s,h/2.42):Math.min(s,.6*h)
 const sj=s*RECUL
 s=phone?.859*w:s
 const gx=portrait?w/2:grand?w/2-(.094*s+Math.min(.36*w,.45*h))/2:w*.5-Math.min(w*.19,h*.265)
 const gy=portrait?Math.min(h*.5,h-160-s*.58):grand?h-22-.556*s:h*.514
 const {limit,wide=173}=catalog.garden()
 // Cover all four sides with the board centered at the player focus.
 // Certains décors viennent plus près du plateau : le jardin s'écarte alors juste assez pour ne rien recouvrir.
 const ecart={ginkgo:2.52,glycines:2.55,cascade:2.71,pagode:2.72,sakura:2.42,bambous:2.55,engawa:2.42,onsen:2.6,kodama:2.42,inari:2.5,kabira:3.115}[catalog.garden().id]||2.32
 m=Math.max(s*ecart,sj*1.065*512/limit,2*gx,2*(w-gx),2*gy,2*(h-gy))
 const cx=gx,cy=gy
 emprise=Math.max(1.11*s*400/m,wide*400/512)+3
 const z=Math.min(w,h)/m
 const vals={s:s+'px',m:m+'px',cx:cx+'px',cy:cy+'px',zoom:z,fit:wide*m/(512*1.11*s),focus:gx+'px'}
 for(const [key,val] of Object.entries(vals))document.body.style.setProperty('--'+key,val)
 toile()
 if(typeof syncCamera==="function")syncCamera()
}
// Deux toiles couvrent la partie visible du jardin, au pixel près : le sol, puis ce qui bouge.
// Le décor reste donc net à tous les niveaux de zoom, sans dessiner ce qui est hors de l'écran.
// Avec la carte graphique, une seule toile dessine tout. Sinon, deux toiles classiques.
const sol=peinture?peinture.canvas:document.createElement('canvas'),terre=peinture?null:sol.getContext('2d',{alpha:false})
document.body.classList.toggle('gpu',!!peinture)
sol.id='sol';sol.setAttribute('aria-hidden','true');canvas.before(sol)
let finesse=1,pas=peinture?10:30,cadence=16,juge=0,cout=6
let finPrete=Promise.resolve(),poses=null,posesK=-1,zone=null,vuePrec=null,modePrec='',passage=0,depart=null,fin=null,finUrl=''
const PIXELS=HD?5.4e6:2.4e6
function toile(){zone=null}
function chargerFin(terrain){
 const url=HD&&terrain.pack==='original'&&terrain.id!=='kabira'?'fin_'+terrain.asset+'.webp':''
 if(url===finUrl)return
 finUrl=url;fin?.close?.();fin=null;zone=null
 if(!url)return
 const im=new Image;if(!peinture)im.src=url
 finPrete=(peinture?Promise.resolve():im.decode()).then(()=>peinture?peinture.charger(url,true).catch(()=>new Promise(r=>setTimeout(r,350)).then(()=>finUrl===url?peinture.charger(url,true):null)):typeof createImageBitmap==='function'?createImageBitmap(im):im).catch(()=>null).then(b=>{if(finUrl!==url){b?.close?.();return}fin=b;zone=null})
}
function fenetre(mode){
 if(mode==='salon'){const c=Math.max(innerWidth,innerHeight),a=innerWidth*400/c,b=innerHeight*400/c;return [400-a,400+a,400-b,400+b]}
 if(mode==='reveal')return [0,800,0,800]
 if(mode==='overview')return syncCamera.vue()
 const box=document.body.style,x=parseFloat(box.getPropertyValue('--cx')),y=parseFloat(box.getPropertyValue('--cy')),k=800/m
 return [400-x*k,400+(innerWidth-x)*k,400-y*k,400+(innerHeight-y)*k]
}
function cadrer(ms){
 const body=document.body,mode=body.matches('.accueil.salon')?'salon':body.matches('.reveal')?'reveal':body.matches('.overview')?'overview':'jeu'
 const direct=mode==='overview'&&world.classList.contains('camera-direct'),glisse=ms<syncCamera.libre()
 const v=fenetre(mode).map(n=>Math.max(0,Math.min(800,n))),avant=vuePrec||v
 // Pendant une transition, la zone couvre à la fois le départ et l'arrivée.
 if(!direct&&(mode!==modePrec||v.some((n,j)=>Math.abs(n-avant[j])>.5))){depart=ms<passage&&depart?depart.map((n,j)=>j%2?Math.max(n,avant[j]):Math.min(n,avant[j])):avant;passage=ms+(mode==='reveal'?2300:1250)}
 if(direct)passage=0
 modePrec=mode;vuePrec=v
 const r=ms<passage?v.map((n,j)=>j%2?Math.max(n,depart[j]):Math.min(n,depart[j])):v
 const cote=mode==='salon'?Math.max(innerWidth,innerHeight):mode==='overview'?syncCamera.cote():mode==='reveal'&&ms>=passage?744*Math.min(innerWidth/887,innerHeight/1510):m
 const voulu=cote*Math.min(3,devicePixelRatio)/800
 if(zone){
  const dedans=r[0]>=zone.g-.01&&r[1]<=zone.d+.01&&r[2]>=zone.h-.01&&r[3]<=zone.b+.01
  const net=zone.p>=Math.min(voulu,zone.max)*.94&&zone.p<=voulu*1.7&&zone.d-zone.g<=(r[1]-r[0])*1.5+1
  if(dedans&&(net||glisse||ms<passage))return false
 }
 const bord=mode==='overview'?[.15,.08]:[.015,.01]
 const pose=(a,b,q,sens)=>{const l=Math.min(800,(b-a)*(1+2*q)),g=(a+b-l)/2+sens*(b-a)*q*.6;return [Math.max(0,Math.min(800-l,g)),l]}
 const [g,l]=pose(r[0],r[1],bord[0],direct?Math.sign(Math.round(v[0]-avant[0])):0),[h,L]=pose(r[2],r[3],bord[1],direct?Math.sign(Math.round(v[2]-avant[2])):0)
 const max=Math.sqrt(PIXELS/(l*L)),p=Math.min(voulu,max)
 zone={g,h,d:g+l,b:h+L,p,max}
 const toiles=!peinture?[sol,canvas]:catalog.garden().animate?[sol,canvas]:[sol]
 canvas.hidden=toiles.length<2
 for(const c of toiles){
  const f=c===canvas||peinture?finesse:1,w=Math.round(l*p*f),z=Math.round(L*p*f)
  if(c.width!==w)c.width=w
  if(c.height!==z)c.height=z
  c.style.left=g/8+'%';c.style.top=h/8+'%';c.style.width=l/8+'%';c.style.height=L/8+'%'
 }
 if(peinture&&toiles.length<2)return true
 const k=canvas.width/l*800/1254;ctx.setTransform(k,0,0,canvas.height/L*800/1254,-g*canvas.width/l,-h*canvas.height/L)
 if(peinture)return true
 const img=fin||scene,n=(img.naturalWidth||img.width||0)/800
 sol.hidden=!n||!img.width
 if(n&&(img!==scene||scene.complete)){terre.imageSmoothingQuality='high';terre.drawImage(img,g*n,h*n,l*n,L*n,0,0,sol.width,sol.height)}
 return true
}
function veiller(){
 if(document.hidden||!reduced()||horsJeu())return
 if(cadrer(performance.now()))stillLife()
 frame=requestAnimationFrame(veiller)
}
function fond(){return vivant_()?.fond?.()||fin||scene}
function plantes(){if(posesK!==db.garden){posesK=db.garden;poses=arbres.compile(db.garden)}return poses}
// Les jardins qui ont leur propre météo.
const vivant_=()=>({engawa,onsen,kodama,inari,kabira})[catalog.garden().id]
function stillLife(){
 if(peinture&&scene.naturalWidth){
  cadrer(performance.now());if(!zone||!peinture.debut(zone,fond()))return
  vivant_()?.peindre(peinture,0,true)
  if(db.garden>=0&&!catalog.garden().animate){peinture.save();peinture.scale(1254/800,1254/800);plantes()(peinture,0,()=>0);peinture.restore()}
  peinture.fin();return
 }
 if(scene.naturalWidth&&db.garden>=0&&!catalog.garden().animate){ctx.clearRect(0,0,1254,1254);ctx.save();ctx.scale(1254/800,1254/800);arbres.compile(db.garden)(ctx,0,()=>0);ctx.restore()}}
if(HD)el('skin').width=el('skin').height=1920
const RECUL=.935
// Ombre du plateau sur le sable ou la neige : attachée au plateau, donc à la même échelle sur tous les écrans.
for(const [id,first] of [['socle',true]]){
 const layer=document.createElement('img')
 layer.id=id;layer.alt='';layer.draggable=false;layer.setAttribute('aria-hidden','true')
 first?el('wood').prepend(layer):el('wood').append(layer)
}
// Rien du jardin ne se charge pendant l'ouverture : elle garde toute la puissance de l'appareil.
let ouverture=true
// Grand écran : l'accueil se passe dans le jardin lui-même (classe « salon »). Sur téléphone, rien de tout cela n'existe.
const mesurerSalon=()=>document.body.classList.toggle('salon',!!peinture&&Math.min(innerWidth,innerHeight)>=600)
mesurerSalon();addEventListener('resize',()=>{const a=document.body.classList.contains('salon');mesurerSalon();if(a!==document.body.classList.contains('salon'))applyGarden()})
const horsJeu=()=>document.body.matches('.training,.accueil:not(.salon)')
function applyGarden(){
 if(document.body.classList.contains('salon'))document.body.style.setProperty('--accueil','url("'+new URL(catalogAsset('rouleau_'+catalog.garden().asset+'.webp'),document.baseURI)+'")')
 if(ouverture){size();document.body.classList.toggle('still',reduced());return}
 // Les jardins sans dalle dessinée gardent simplement leur sol.
 for(const id of ['socle']){const layer=el(id),file=catalog.garden().pack==='original'?catalogAsset(id+'_'+catalog.garden().asset+'.webp'):'';layer.hidden=!file;if(file&&layer.getAttribute('src')!==file)layer.src=file}
 soundscape.sync()
 if(reduced()){clearWave();reactions.reset();document.getAnimations().filter(a=>el("grid").contains(a.effect?.target)||el("keys").contains(a.effect?.target)).forEach(a=>a.cancel())}
 size()
 const terrain=catalog.garden(),frameStyle=catalog.frame()
 if(terrain.id!=='engawa')engawa.liberer()
 if(terrain.id!=='onsen')onsen.liberer()
 if(terrain.id!=='kodama')kodama.liberer()
 if(terrain.id!=='inari')inari.liberer()
 if(terrain.id!=='kabira')kabira.liberer()
 document.body.classList.toggle('kabira',terrain.id==='kabira')
 document.body.classList.toggle('inari',terrain.id==='inari')
 document.body.classList.toggle('kodama',terrain.id==='kodama')
 document.body.classList.toggle('onsen',terrain.id==='onsen')
 document.body.classList.toggle('engawa',terrain.id==='engawa')
 chargerFin(terrain)
 const url=art(terrain),ink=frameStyle.ink||inks[db.material]
 document.body.dataset.season=db.garden
 document.body.dataset.board=db.material
 frameStyle.edge?el('wood').style.setProperty('--edge',frameStyle.edge):el('wood').style.removeProperty('--edge')
 document.body.classList.toggle('still',reduced())
 document.body.classList.toggle('plain',db.material===8&&!frameStyle.overlay)
 document.body.style.setProperty('--line',ink)
 document.body.style.setProperty('--fine',ink+'8c')
 if(scene.getAttribute('src')!==url){reactions.reset();document.body.classList.remove('vivant');const img=scene=new Image();world.style.visibility="hidden";img.onload=()=>Promise.allSettled([vivant_()?vivant_().charger():arbres.load(db.garden),finPrete]).finally(()=>{if(scene===img){zone=null;document.body.style.setProperty('--back','url("'+url+'")');world.style.visibility="";if(reduced())stillLife();if(document.body.classList.contains('salon'))setTimeout(()=>{if(scene===img)document.body.classList.add('vivant')},180)}});img.src=url}
 const teinteCadre=frameStyle.key+(db.garden===3||db.garden===7?'/nuit':'')
 if(el("skin").pending!==teinteCadre){el("skin").pending=teinteCadre;el("skin").dataset.ready="";paintBoard(el('skin'),frameStyle)}
 cancelAnimationFrame(frame);cadence=16;juge=performance.now()+4000;prevTime=performance.now();ctx.clearRect(0,0,1254,1254)
 if(reduced()){(vivant_()?vivant_().charger():arbres.load(db.garden)).then(stillLife);frame=requestAnimationFrame(veiller)}if(!reduced()&&!document.hidden&&!horsJeu())frame=requestAnimationFrame(animate)
}
let gardenTime=0,dernier=0
function stopGardenMotion(){
 cancelAnimationFrame(frame)
 ctx.clearRect(0,0,1254,1254)
}
function animate(ms){
 if(horsJeu())return
 if(document.hidden)return
 if(reduced()){applyGarden();return}
 frame=requestAnimationFrame(animate)
 // Le jardin continue de vivre sous le doigt. Si un appareil lent peine, l'animation espace
 // ses images pour laisser passer le déplacement, sans jamais s'arrêter.
 const glisse=performance.now()<syncCamera.libre()
 if(ms-dernier<200)cadence+=(ms-dernier-cadence)*.04
 dernier=ms
 if(ms>juge){
  // Trop lent : un cran de finesse en moins pour les plantes, puis une cadence plus calme.
  if(juge&&cadence>(peinture?21:25)&&(peinture||!glisse)){
   if(peinture&&pas<30)pas=30
   else if(finesse>.9){finesse=.85;toile()}else if(peinture&&finesse>.75){finesse=.7;toile()}else if(!peinture)pas=42
  }
  cadence=16;juge=ms+2500
 }
 const cadree=cadrer(performance.now())
 if(!cadree&&ms-prevTime<(glisse&&!peinture?Math.max(pas,Math.min(90,3.2*cout)):pas))return
 gardenTime+=Math.min(.08,(ms-prevTime)*.001)
 prevTime=ms
 const terrain=catalog.garden(),debut=performance.now()
 if(peinture)peinture.encre=db.garden===3||db.garden===7?'#2a2358':'#3d2413'
 if(peinture&&scene.naturalWidth&&zone&&peinture.debut(zone,fond())){
  if(vivant_())vivant_().peindre(peinture,gardenTime)
  else if(!terrain.animate&&db.garden>=0)souffle.paint(peinture,db.garden,gardenTime,scene,zone.g-8,zone.d+8)
  peinture.fin()
  if(!terrain.animate)return
 }
 ctx.clearRect(0,0,1254,1254)
 if(terrain.animate)terrain.animate(ctx,gardenTime,scene)
 else if(db.garden>=0&&!peinture)souffle.paint(ctx,db.garden,gardenTime,scene,zone.g-8,zone.d+8)
 cout+=(performance.now()-debut-cout)*.1
}
if(peinture)peinture.rendre=()=>{arbres.oublier();engawa.oublier();onsen.oublier();kodama.oublier();inari.oublier();kabira.oublier();fin=null;finUrl='';zone=null;chargerFin(catalog.garden());applyGarden()}
window.addEventListener('resize',size);document.addEventListener('visibilitychange',applyGarden);motion.addListener(applyGarden)
applyGarden()
home()

// Mesure de fluidité pour les essais : trois doigts posés sur l'écran l'affichent ou la masquent.
;(()=>{
 let boite=null,actif=false,avant=0,temps=[],prec=0
 const vu={paint:0};if(peinture){const f=peinture.fin;peinture.fin=()=>{vu.paint++;f()}}
 function tour(t){
  if(!actif)return
  requestAnimationFrame(tour)
  if(avant)temps.push(t-avant)
  avant=t
  if(t-prec<1000)return
  const duree=t-prec,tri=temps.slice().sort((a,b)=>a-b),carte=peinture&&peinture.nom()
  boite.textContent=['V143 '+Math.round(1000*temps.length/duree)+' images/s','jardin : '+Math.round(1000*vu.paint/duree)+'/s','pire image : '+Math.round(tri[tri.length-1]||0)+' ms',(peinture?'GPU : '+carte:'sans carte graphique'),'toile '+sol.width+'x'+sol.height+'  finesse '+finesse,'ecran '+innerWidth+'x'+innerHeight+' x'+devicePixelRatio.toFixed(2)+'  mem '+(navigator.deviceMemory||'?')].join('\n')
  temps=[];vu.paint=0;prec=t
 }
 addEventListener('touchstart',e=>{
  if(e.touches.length!==3)return
  actif=!actif
  if(!boite){boite=document.createElement('pre');boite.style.cssText='position:fixed;left:8px;top:8px;z-index:2000;margin:0;padding:8px 10px;background:#000b;color:#fff;font:12px/1.45 monospace;border-radius:8px;pointer-events:none';document.body.append(boite)}
  boite.hidden=!actif;boite.textContent='mesure…';avant=0;temps=[];prec=performance.now()
  if(actif)requestAnimationFrame(tour)
 },{passive:true,capture:true})
})()

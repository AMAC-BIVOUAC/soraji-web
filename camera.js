// Les coordonnées sont exprimées en pixels CSS de la fenêtre.
const syncCamera=(()=>{
 const plane=document.createElement('div')
 plane.id='garden-touch'
 plane.setAttribute('aria-hidden','true')
 el('viewbar').before(plane)
 const pointers=new Map()
 let calme=0,net=0,min=0,side=0,x=0,y=0,open=false,lastTap=null,down=null,lock=false
 const clamp=(n,limit)=>{limit=Math.max(0,limit);return Math.max(-limit,Math.min(limit,n))}
 // Depuis le menu des décors, le jardin entier tient dans le rouleau ; on peut s'en approcher.
 const chez=()=>open&&tokonoma.visite,bas=()=>chez()?tokonoma.cote():min
 const dec=()=>chez()?tokonoma.decale()*Math.max(0,Math.min(1,(min-side)/Math.max(1,min-bas()))):0
 function place(){
  side=Math.max(bas(),Math.min(min*2,side))
  if(chez())tokonoma.large(side>bas()*1.02)
  x=clamp(x,(side-innerWidth)/2)
  y=clamp(y,(side-innerHeight)/2)
  // Sous le doigt, seule la position change : ni la grille ni le fond ne sont redessinés.
  if(open&&world.classList.contains('camera-direct')){
   const box=document.body.style,cx=parseFloat(box.getPropertyValue('--cx')),cy=parseFloat(box.getPropertyValue('--cy'))
   world.style.transform='translate3d('+(innerWidth/2-cx-m/2+x)+'px,'+(innerHeight/2-cy-m/2+y+dec())+'px,0) scale('+side/m+')'
   return
  }
  world.style.transform=''
  world.style.setProperty('--pan-x',x+'px')
  world.style.setProperty('--pan-y',y+dec()+'px')
  world.style.setProperty('--garden-scale',side/m)
 }
 function reset(){
  min=Math.max(innerWidth,innerHeight)
  x=y=0
  side=bas()
  // Tablette à l'horizontale : on ouvre sur le jardin, en haut de la pièce.
  if(!chez()&&innerWidth>innerHeight&&innerHeight>=600&&document.body.classList.contains('engawa'))y=(side-innerHeight)/2
  place()
 }
 function sync(){
  // Ne pas interpoler entre deux fenêtres de tailles différentes.
  world.classList.add('camera-direct')
  reset()
  world.getBoundingClientRect()
  world.classList.remove('camera-direct')
 }
 function mode(){
  const next=document.body.classList.contains('overview')
  if(next===open)return
  open=next
  if(open)nettete(800)
  world.classList.remove('camera-direct')
  reset()
  if(!open){pointers.clear();down=null;lastTap=null;lock=false}
 }
 new MutationObserver(mode).observe(document.body,{attributes:true,attributeFilter:['class']})
 function direct(){
  if(!world.classList.contains('camera-direct')){
   // Saisir le jardin même au milieu de la transition.
   let rect=world.getBoundingClientRect()
   x=rect.left+rect.width/2-innerWidth/2
   side=rect.width
   y=rect.top+rect.height/2-innerHeight/2-dec()
   world.classList.add('camera-direct')
   place()
  }
 }
 // Après un zoom ou une ouverture, une seule mise au net du plateau, une fois le mouvement fini.
 function nettete(delai){clearTimeout(net);net=setTimeout(()=>{world.style.willChange='auto';requestAnimationFrame(()=>requestAnimationFrame(()=>world.style.willChange=''))},delai)}
 function zoom(factor,u,v){
  let s=Math.max(bas(),Math.min(2*min,side*factor))
  x+=(u-innerWidth/2-x)*(1-s/side)
  y+=(v-innerHeight/2-y)*(1-s/side)
  side=s
  place()
  nettete(260)
 }
 function pan(dx,dy){
  // Un glissement conserve toujours la distance de la caméra.
  x+=dx;y+=dy;place()
 }
 function pair(){
  const [a,b]=pointers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}
 }
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size>=2)return
  if(viewing?e.target!==plane:(!running||!world.contains(e.target)))return
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(viewing){
   if(pointers.size===2)lastTap=null
   plane.setPointerCapture(e.pointerId)
   down=pointers.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null
  }
 },true)
 document.addEventListener('pointermove',e=>{
  const a=pointers.get(e.pointerId)
  if(!a)return
  const dx=e.clientX-a.x,dy=e.clientY-a.y
  let old=pointers.size===2?pair():null
  a.x=e.clientX;a.y=e.clientY
  if(old){
   const cur=pair()
   if(!viewing){
    if(!running)return
    if(!pinch)pinch=old.d
    if(cur.d<pinch*.87){lock=true;seeAll()}
   }else if(!lock){
    direct();zoom(cur.d/old.d,old.x,old.y)
    x+=cur.x-old.x;y+=cur.y-old.y;place();calme=performance.now()+140
   }
  }else if(viewing&&!lock){
   if(down&&Math.hypot(a.x-down.x,a.y-down.y)>6){down=null;lastTap=null}
   if(dx||dy){direct();pan(dx,dy);calme=performance.now()+140}
  }
 },true)
 function end(e){
  if(!pointers.delete(e.pointerId))return
  pinch=0
  if(!pointers.size)lock=false
  if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6){down=null;lastTap=null}
  if(e.type==='pointerup'&&down&&e.timeStamp-down.t<320&&viewing){
   if(lastTap&&e.timeStamp-lastTap.t<365&&Math.hypot(lastTap.x-down.x,lastTap.y-down.y)<35){
    world.classList.remove('camera-direct')
    if(chez())entier()
    else if(side>min*1.02)reset()
    else zoom(1.4,e.clientX,e.clientY)
    lastTap=null
   }else lastTap=down
  }
  down=null
 }
 document.addEventListener('pointerup',end,true)
 document.addEventListener('pointercancel',end,true)
 window.addEventListener('blur',()=>{pointers.clear();pinch=0;lock=false;down=null})
 plane.addEventListener('wheel',e=>{
  e.preventDefault()
  direct()
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1)*.002,1)),e.clientX,e.clientY)
 },{passive:false})
 window.addEventListener('keydown',e=>{
  if(!viewing)return
  const delta={ArrowLeft:[50,0],ArrowRight:[-50,0],ArrowUp:[0,50],ArrowDown:[0,-50]}[e.key]
  if(delta)pan(...delta)
  else if(e.key==='+'||e.key==='='||e.key==='-')zoom(e.key==='-'?.87:1.15,innerWidth/2,innerHeight/2)
  else if(e.key==='0'||e.key==='Home')reset()
  else return
  e.preventDefault()
 })
 function entier(v=side>bas()*1.02){
  world.classList.remove('camera-direct');x=y=0;side=v?bas():min;place();nettete(800)
 }
 sync()
 sync.entier=entier
 // Place le jardin d'un coup, sans glissement.
 sync.poser=()=>{world.classList.add('camera-direct');reset()}
 sync.libre=()=>calme
 sync.cote=()=>side
 // Partie du jardin visible à l’écran, dans le repère de 800.
 sync.vue=()=>{const k=800/side,l=innerWidth/2+x-side/2,t=innerHeight/2+y+dec()-side/2;return [-l*k,(innerWidth-l)*k,-t*k,(innerHeight-t)*k]}
 return sync
})()

// The garden remains a live, independent square. Only the mounting is painted.
const kakemono=(()=>{
 const cloth=document.createElement('canvas'),source=new Image()
 cloth.id='silk';cloth.setAttribute('aria-hidden','true');world.before(cloth)
 source.src=catalogAsset('kakemono.png')
 const body=document.body
 const colors=[
  ['#53465e','#835888','#946294'],['#645632','#ba751f','#b57816'],
  ['#264d49','#297d79','#368681'],['#222e4c','#365382','#52435f'],
  ['#662d21','#ad4830','#b5441f'],['#706a42','#e2a04b','#b86a53'],
  ['#344b2e','#5b783d','#526728'],['#3e5164','#86a1bb','#517797']
 ]
 function embroidery(c,k,lower){
  const tone=colors[k][2]
  c.save()
  c.translate(lower?213:674,lower?1385:371)
  if(lower){if(k===2||k===3||k===0)c.scale(-1,1);else c.rotate(Math.PI)}
  c.lineCap=c.lineJoin='round'
  c.shadowColor='#50220862';c.shadowBlur=3;c.shadowOffsetY=2
  function stitch(s,fill,width=1.6){
   const p=new Path2D(s)
   if(fill){c.fillStyle=fill;c.fill(p)}
   c.lineWidth=width;c.strokeStyle='#e7b864';c.stroke(p)
  }
  function leaf(x,y,angle,l,w,color=tone){
   c.save();c.translate(x,y);c.rotate(angle)
   const silk=c.createLinearGradient(0,-w*.5,0,w*.5)
   silk.addColorStop(0,'#ffecaa');silk.addColorStop(.46,color);silk.addColorStop(.51,'#f8ce81');silk.addColorStop(1,color)
   stitch('M0 0 Q'+l*.34+' '+(-w)+' '+l+' 0 Q'+l*.43+' '+w+' 0 0Z',silk)
   c.restore()
  }
  function fan(x,y,angle,scale){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
   stitch('M0 0 Q-10 -32 -37 -48 Q-23 -66 -4 -65 L0 -53 L4 -66 Q24 -67 39 -48 Q11 -32 0 0Z','#e7ad43')
   for(let j=-4;j<=4;j++)stitch('M0 0 Q'+j*3+' -28 '+j*8+' '+(-63+Math.abs(j)*3),null,1)
   c.restore()
  }
  function star(x,y,r,maple){
   c.save();c.translate(x,y)
   if(maple){
    for(let i=-3;i<=3;i++)leaf(0,0,i*.7-1.6,r*(1-Math.abs(i)*.15),r*.30)
   }else{
    c.scale(r/46,r/46)
    for(let i=0;i<6;i++){
     c.rotate(Math.PI/3)
     stitch('M0 0V-46 M-11 -33L0 -23L11 -33 M-9 -16L0 -9L9 -16',null,4)
     c.fillStyle='#fffcde';c.beginPath();c.arc(0,-46,3,0,Math.PI*2);c.fill()
    }
   }
   c.restore()
  }
  if(k===2){
   for(let i=0;i<4;i++)stitch('M-135 '+(i*9+13)+' q36 -29 74 0 t74 0 t74 0 t68 0',null,3)
   leaf(39,-24,-.41,86,24);leaf(39,-24,2.95,69,21);leaf(39,-24,2.16,38,12)
   for(let i=0;i<3;i++)stitch('M'+(-96+i*33)+' -15 q14 -14 28 0 q-14 14 -28 0Z','#70a69c')
  }else if(k===7){
   star(60,-5,50);star(-34,17,28);star(-97,-18,14)
  }else if(k===3){
   c.fillStyle='#dca550';c.beginPath();c.arc(55,-7,42,0,2*Math.PI);c.fill()
   for(let i=0;i<3;i++){
    c.save();c.translate(-24,-37+27*i);c.scale(1+i*.17,1)
    stitch('M-28 23V5H28V23Z',tone)
    stitch('M-60 2 Q-32 7 0 -19 Q30 7 60 2 Q33 14 -60 7Z','#f4c578');c.restore()
   }
   stitch('M-24 -77V-54M-117 47H93M-84 56H24',null,3)
  }else{
   stitch('M141 -83 Q42 -9 -106 13 M42 -28Q23 -34 -29 -51 M-22 -4L-67 41',null,4)
   if(k===0){
    for(let j=0;j<3;j++){
     let x=j*49-68,y=7-j*12
     for(let i=0;i<6;i++)leaf(x,y+i*10,i%2?2.36:.78,26-i*2.7,16-i*1.6,i%2?'#8a67a1':'#c694c7')
    }
    leaf(44,-29,2.79,53,22);leaf(44,-29,.83,54,24)
   }else if(k===1){
    fan(-93,12,-.66,.86);fan(-62,35,3.8,.7);fan(53,-32,2.74,1.05);fan(-10,-47,1.16,.63)
   }else if(k===4){
    star(-92,12,56,true);star(28,-22,37,true);star(-64,34,32,true)
   }else{
    for(const [x,y,a,l] of [[56,-34,.48,75],[56,-34,1.25,85],[-16,-3,2.4,97],[-16,-3,1.64,68],[-29,-51,3.29,78],[-29,-51,2.8,64],[-97,11,2.97,73]])leaf(x,y,a,l,19)
   }
  }
  c.restore()
 }
 function paint(){
  const w=innerWidth,h=innerHeight,k=catalog.garden().scroll??(db.garden>=0?db.garden:5)
  const d=Math.min(3,devicePixelRatio||1,2600/Math.max(w,h))
  const u=Math.min(w/887,h/1510),v=Math.min(1.33*u,(h-744*u)/960)
  const side=744*u,margin=(h-side)/2
  const scale=side/m
  body.style.setProperty('--mount',scale)
  cloth.width=Math.round(w*d);cloth.height=Math.round(h*d)
  const c=cloth.getContext('2d')
  c.scale(d,d);c.fillStyle=colors[k][0];c.fillRect(0,0,w,h)
  if(!source.naturalWidth)return
  const q=source.naturalWidth/887
  // Extend the neutral silk, keeping all decorative elements upright.
  const [wall,trim]=colors[k]
  const wallTile=document.createElement('canvas')
  wallTile.width=32;wallTile.height=680
  const wc=wallTile.getContext('2d')
  wc.drawImage(source,0,440*q,16*q,680*q,0,0,16,680)
  wc.translate(32,0);wc.scale(-1,1);wc.drawImage(wallTile,0,0)
  c.fillStyle=c.createPattern(wallTile,'repeat');c.fillRect(0,0,w,h)
  c.globalCompositeOperation='color';c.fillStyle=wall;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'
  
  c.translate((w-u*887)/2,margin)
  // Use the real silk selvages along both sides of the live opening.
  c.save();c.scale(u,u)
  c.drawImage(source,0,471*q,887*q,814*q,0,-1,887,746)
  c.globalCompositeOperation='color';c.fillStyle=wall
  c.fillRect(0,0,67,744);c.fillRect(820,0,67,744)
  c.restore()
  for(const lower of [false,true]){
   c.save()
   c.translate(0,lower?side:0);c.scale(u,v)
   const y=lower?1285:471
   c.translate(0,-y)
   const sy=lower?1285:0,H=lower?489:471
   c.drawImage(source,0,sy*q,887*q,H*q,0,sy,887,H)
   function dye(x,y,b,l,col){
    c.globalCompositeOperation='color';c.fillStyle=col;c.fillRect(x,y,b,l)
    c.globalCompositeOperation='source-over'
   }
   for(const x of [0,820]){
    dye(x,lower?1285:140,67,lower?372:331,wall)
   }
   for(const x of [0,854])dye(x,lower?1657:103,33,lower?51:37,wall)
   dye(0,lower?1708:0,887,lower?66:103,wall)
   if(k!==5){
    const band=lower?1523:139,blank=lower?1291:276
    dye(68,band,751,lower?140:135,trim)
    c.globalCompositeOperation='multiply';c.fillStyle=trim+'70';c.fillRect(68,band,751,lower?140:135)
    c.globalCompositeOperation='source-over'
    // Opposite, unprinted halves of the original washi.
    c.drawImage(source,74*q,281*q,245*q,177*q,70,blank,748,lower?232:189)
    embroidery(c,k,lower)
   }
   c.restore()
  }
  // Fade the last few millimetres of textile into the surrounding wall.
  const pad=(w/u-887)/2,ky=v/u
  c.save();c.scale(u,u)
  const left=-pad,top=-margin/u
  const shade=c.createRadialGradient(443,313,0,443,372,.64*Math.max(w,h)/u)
  shade.addColorStop(0,'#fff5cd00');shade.addColorStop(.58,'#130d1600');shade.addColorStop(1,'#130d165e')
  for(const right of [false,true]){
   c.save()
   if(right){c.translate(887,0);c.scale(-1,1)}
   const fade=c.createLinearGradient(-1,0,31,0)
   fade.addColorStop(0,wall);fade.addColorStop(1,wall+'00')
   c.fillStyle=fade;c.fillRect(-pad,top,pad+31,h/u);c.restore()
  }
  for(const bottom of [false,true]){
   const y=bottom?744+489*ky:-471*ky
   const fade=c.createLinearGradient(0,y,0,y+(bottom?-45:15)*ky)
   fade.addColorStop(0,wall);fade.addColorStop(1,wall+'00')
   c.fillStyle=fade
   if(bottom)c.fillRect(left,y-45*ky,w/u,744-top-y+45*ky)
   else c.fillRect(left,top,w/u,y-top+15*ky)
  }
  c.fillStyle=shade;c.fillRect(left,top,w/u,h/u)
  c.restore()
 }
 let flight
 function show(){
  paint()
  body.classList.add('reveal')
  if(!reduced()){
   const z=m/(744*Math.min(innerWidth/887,innerHeight/1510))
   const pos=getComputedStyle(body)
   const x=parseFloat(pos.getPropertyValue('--cx'))-innerWidth/2
   const y=parseFloat(pos.getPropertyValue('--cy'))-innerHeight/2
   flight=cloth.animate([{transform:'translate('+x+'px,'+y+'px) scale('+z+')'},{transform:'translate(0,0) scale(1)'}],{delay:380,duration:1650,easing:'cubic-bezier(.45,0,.14,1)',fill:'backwards'})
  }
 }
 function update(){
  if(!body.classList.contains('reveal'))return
  flight?.cancel();world.classList.add('camera-direct');paint();world.getBoundingClientRect();world.classList.remove('camera-direct')
 }
 window.addEventListener('resize',update)
 source.onload=update
 return {show}
})()

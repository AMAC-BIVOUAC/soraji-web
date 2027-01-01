// Courbes mesurées directement dans les fonds V11, repère 800 × 800.
const bassin=(()=>{
const {sin,cos,PI,hypot,floor,max,min,atan2,abs}=Math,tau=2*PI
const rnd=i=>{let a=sin(i*79.3663+57)*16212.34;return a-floor(a)}
const frac=x=>x-floor(x),clamp=x=>max(0,min(1,x))
const routes={
 0:[[129,670],[161,665],[194,653],[215,655],[222,689],[238,709],[282,717],[321,728],[372,744],[392,764],[372,781],[310,777],[264,766],[222,746],[165,720],[126,701],[108,682]],
 6:[[524,660],[560,635],[598,624],[636,615],[659,585],[689,575],[726,576],[736,609],[719,653],[694,685],[641,706],[594,702],[552,682]]
}
const bounds=[[45,610,530,190],[110,74,690,670],[0,130,790,642],null,null,[295,460,505,340],[297,470,503,302],[95,0,705,201]]
const outlines=[
'M68 655 L93 648 126 643 155 641 190 631 Q213 621 236 638 Q230 677 278 689 Q320 696 357 697 Q421 704 432 749 Q451 786 502 799 H226 L196 755 151 735 101 717 80 694Z',
'M800 75 L743 99 702 143 714 195 750 185 751 161 800 117Z M800 260 L727 288 690 329 762 360 800 306Z M686 387 Q660 422 704 478 L720 519 709 541 689 554 637 576 650 620 714 602 791 523 773 481 737 446 743 421Z M109 731 L187 693 280 690 380 639 431 635 550 656 535 685 452 680 342 694 245 735 121 737Z',
'M217 185 L343 153 529 146 604 172 800 197 800 231 640 205 560 186 474 219 308 218Z',
'', '',
'M309 800 L322 755 419 703 541 661 625 621 697 545 800 465 800 551 757 578 728 653 740 696 548 800Z',
'M350 668 L404 657 451 651 493 639 531 609 598 599 621 582 644 538 783 509 800 513 800 671 751 720 673 754 567 757 531 708 496 685 452 682Z',
'M100 0 H800 V69 L748 113 692 81 646 114 624 129 588 106 529 85 521 96 537 131 624 155 637 133 657 157 711 190 598 178 534 191 419 155 293 158 240 130 188 118 216 85 171 51 115 51Z'
]
// Rivières : axe du courant, de l'amont vers l'aval, et demi-largeur.
const axes={
 1:[[[825,90,42],[768,112,42],[738,160,38],[742,225,32]],[[835,262,42],[770,300,46],[712,345,46],[705,400,42],[715,450,38],[742,510,38],[732,562,38],[692,608,40],[645,645,36],[575,664,30],[500,656,28],[425,658,28],[355,692,34],[290,726,34],[220,752,44],[165,792,46],[130,840,46]]],
 2:[[[400,165,46],[470,170,44],[540,166,34],[615,166,28],[690,172,26],[732,202,32],[752,260,36],[749,330,36],[736,400,36],[728,470,36],[718,530,36],[675,582,38],[600,614,40],[500,638,40],[400,646,42],[300,658,44],[200,692,48],[100,716,50],[-20,738,50]]],
 5:[[[850,455,72],[775,518,72],[705,578,70],[640,634,72],[560,690,74],[470,736,74],[380,772,72],[290,802,70],[190,842,70]]]
}
const courants={}
function rubans(k){
 return courants[k]||(courants[k]=axes[k].map(a=>{
  const r=[],n=a.length
  for(let j=0;j<n-1;j++)for(let i=0;i<10;i++){
   const t=i/10,q=[-1,0,1,2].map(z=>a[max(0,min(n-1,j+z))])
   const [x,y,w]=[0,1,2].map(m=>q[1][m]+.5*t*(q[2][m]-q[0][m]+t*(2*q[0][m]-5*q[1][m]+4*q[2][m]-q[3][m]+t*(3*q[1][m]-q[0][m]-3*q[2][m]+q[3][m]))))
   r.push({x,y,w})
  }
  let s=0
  r.forEach((p,j)=>{const b=r[max(0,j-1)],c=r[min(r.length-1,j+1)],l=hypot(c.x-b.x,c.y-b.y);p.u=(c.x-b.x)/l;p.v=(c.y-b.y)/l;s+=j?hypot(p.x-b.x,p.y-b.y):0;p.s=s})
  const bout=k===2?70:1
  for(const p of r)p.f=min(1,p.s/bout)
  r.longueur=s;return r
 }))
}
// Quelques feuilles posées sur l'eau descendent la rivière.
function derive(c,k,t){
 if(!api.feuille)return
 rubans(k).forEach((r,m)=>{
  const N=r.longueur>400?4:1
  for(let j=0;j<N;j++){
   const q=frac(t*31/r.longueur+j/N+.09*rnd(j+m*5)),s=q*r.longueur;let i=1;while(i<r.length-1&&r[i].s<s)i++
   const a=r[i-1],b=r[i],f=clamp((s-a.s)/(b.s-a.s)),o=(a.w*.42)*sin(s*.013+j*2.4)
   api.feuille(c,k,a.x+(b.x-a.x)*f-a.v*o,a.y+(b.y-a.y)*f+a.u*o,j*2+.9*sin(s*.021+j)+s*.006,min(1,s/90,(r.longueur-s)/130)*.95)
  }
 })
}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function path(points){
 const pts=[],n=points.length
 for(let j=0;j<n;j++){
  const [a,b,c,d]=[-1,0,1,2].map(z=>points[(j+n+z)%n])
  for(let i=0;i<80;i++){
   let t=i/80
   pts.push([0,1].map(m=>b[m]+.5*t*((c[m]-a[m])+t*((2*a[m]-5*b[m]+4*c[m]-d[m])+t*(3*b[m]-a[m]-3*c[m]+d[m])))))
  }
 }
 const list=[];let len=0
 for(let j=0;j<pts.length;j++){
  let a=pts[j],b=pts[(j+1)%pts.length],l=hypot(a[0]-b[0],a[1]-b[1])
  while(list.length*.25<len+l){
   const f=(list.length*.25-len)/l;list.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])
  }
  len+=l
 }
 const at=s=>{
  const q=(s*4%list.length+list.length)%list.length,i=floor(q),p=list[i],b=list[(i+1)%list.length]
  return [p[0]+(b[0]-p[0])*(q-i),p[1]+(b[1]-p[1])*(q-i)]
 }
 at.lengthArc=list.length*.25;return at
}
function dot(c,x,y,rx,ry,col,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fillStyle=col;c.fill()}
function trail(c,x,y,r,t,alpha){
 c.save();c.lineWidth=.85;c.globalAlpha=alpha*sin(t*PI)
 for(let j=0;j<2;j++){
  const w=r*(.04+t*(1-.18*j))
  c.beginPath();c.ellipse(x,y,w,w*.36,0,t*1.3+j*PI,2.4+t*1.3+j*PI)
  c.strokeStyle=j?'#dafff4':'#fffad7';c.stroke()
 }
 c.restore()
}
// Cycle d'impulsions irrégulières. Intégration de la vitesse avec traînée,
// raccord périodique après 96 s et même vitesse moyenne pour les deux carpes.
const rhythms=new Map()
function stroke(t,k,id){
 const key=k*2+id, hz=60,N=96*hz
 if(!rhythms.has(key)){
  const a=[],seed=k*694+93
  let i=0,v=0
  for(let n=0;i<N;n++){
   const period=min(N-i,roundTime(1.7+2.55*rnd(seed+n*7)))
   const beats=[.5,1,1,1.5,2][floor(5*rnd(seed+n*7+1))]
   const length=min(period,roundTime((beats+.46)/(.99+.4*rnd(seed+n*7+2))))
   const amp=.62+.37*rnd(seed+n*7+3),sign=rnd(seed+n*7+4)>.5?1:-1
   for(let j=0;j<period;j++,i++){
    const u=clamp(j/length),e=sin(PI*u)**1.4*amp
    const phase=u*(beats+.46)*tau-1.42
    a.push({push:e*(.42+.85*cos(phase)**2),sweep:sign*e*sin(phase)})
   }
  }
  let sum=0
  for(let pass=0;pass<2;pass++){
   sum=0
   for(const p of a){v+=(p.push*4.4-v*v)/hz;p.d=sum;sum+=v/hz}
  }
  for(const p of a)p.d*=96*20/sum
  rhythms.set(key,a)
 }
 function roundTime(q){return Math.round(q*hz)}
 const a=rhythms.get(key),z=t+id*3.79+k*1.04,i=floor(z*hz),f=frac(z*hz),j=(i%N+N)%N
 const p=a[j],b=a[(j+1)%N]
 return {d:floor(z/96)*1920+p.d+(j===N-1?1920-p.d:b.d-p.d)*f,
  sweep:p.sweep+(b.sweep-p.sweep)*f,push:p.push+(b.push-p.push)*f}
}
function progress(at,t,k,id){
 return (k===6?114:52)+id*at.lengthArc*.42+stroke(t,k,id).d-stroke(0,k,id).d
}
function spine(at,t,k,id=0){
 const s=progress(at,t,k,id),speed=(progress(at,t+.05,k,id)-progress(at,t-.05,k,id))*10
 const L=(k===0?43:45)*(id?.94:1),p=at(s),body=[[...p,0]]
 const flow=stroke(t,k,id),power=flow.push,beat=t*4.2+id*3
 // Le museau ouvre le virage. Les segments de longueur fixe suivent le ventre.
 for(let j=1;j<=20;j++){
  const u=(j-.5)/20,b=body[j-1],dest=at(s-L*u-9)
  const heading=atan2(dest[1]-b[1],dest[0]-b[0])
  const base=j===1?heading:b[2]+.16*atan2(sin(heading-b[2]),cos(heading-b[2]))
  const flex=(.045+.66*u*u)*stroke(t-.32*u,k,id).sweep
  const angle=base+flex-(j===1?0:.84*body[j-1][3])
  body.push([b[0]+L/20*cos(angle),b[1]+L/20*sin(angle),angle,flex])
 }
 return {body,beat,power,s,speed}
}
// Quatre pièces rigides glissent sous les bords du flanc.
const rigs=new WeakMap()
function rig(img){
 if(rigs.has(img))return rigs.get(img)
 const W=img.naturalWidth,H=img.naturalHeight
 const parts=[
  [293,73,-1,0,'M236 0H342V66 Q302 65 236 77Z'],
  [293,157,1,0,'M232 162Q276 159 340 150V230H232Z'],
  [198,88,-1,1,'M149 88L150 45H237V74Q200 84 162 89Z'],
  [199,150,1,1,'M148 145Q184 151 229 157V193H148Z']
 ]
 const skin=canvas(W,H),g=skin.getContext('2d')
 g.drawImage(img,0,0);g.scale(W/400,H/230)
 const fins=parts.map(([x,y,side,rear,path])=>{
  const mask=new Path2D(path),piece=canvas(W,H),p=piece.getContext('2d')
  p.scale(W/400,H/230);p.clip(mask)
  p.drawImage(img,0,0,400,230)
  g.globalCompositeOperation='destination-out';g.fill(mask)
  return {x,y,side,rear,piece}
 })
 const result={skin,fins};rigs.set(img,result);return result
}
function swim(c,img,body,t,id,power){
 const {skin,fins}=rig(img),W=img.naturalWidth,H=img.naturalHeight
 const w=20*hypot(body[0][0]-body[1][0],body[0][1]-body[1][1]),h=w*H/W
 const angle=(a,b)=>atan2(body[a][1]-body[b][1],body[a][0]-body[b][0])
 const a=angle(0,8),bend=sin(angle(8,15)-a)
 for(const {x,y,side,rear,piece} of fins){
  const i=rear?8:0,base=rear?angle(8,12):a
  const dx=w*(x/400-1+i/20),dy=h*(y/230-.5)
  const phase=t*(5.45+id*.53)+id*2.7+.61*sin(t*1.41+id)+side*(.29+.17*sin(t*1.72))+bend*.87*side-rear*1.14
  const sweep=sin(phase+.24*sin(phase))*(.44+.08*sin(.88*t+side)-.09*power)
  const roll=(rear?.64:1)*(side*(sweep+.12*power-.055)+.33*bend)
  c.save();c.translate(body[i][0],body[i][1]);c.rotate(base)
  c.translate(dx,dy);c.rotate(roll)
  // Racine enfouie dans le flanc même en fin de course.
  c.drawImage(piece,-x*w/400,-y*h/230-side*h*(rear?.025:.043),w,h)
  c.restore()
 }
 // Recouvrement sous les écailles, chaque morceau conserve sa taille.
 for(const [i,j] of [[15,20],[12,15],[8,12],[0,8]]){
  const u=max(0,i/20-.023),v=min(1,j/20+.028)
  c.save();c.translate(body[i][0],body[i][1]);c.rotate(angle(i,j))
  c.drawImage(skin,(1-v)*W,0,(v-u)*W,H,(i/20-v)*w,-h/2,(v-u)*w,h)
  c.restore()
 }
}
function carp(c,at,t,k,id){
 const {body,beat,power,s}=spine(at,t,k,id)
 const visit=reactions.watch,finish=reactions.ending
 // Réponse limitée aux abords de la trajectoire, sans téléportation à la victoire.
 const event=finish?.k===k?finish:visit?.id===id&&visit.k===k?visit:null
 if(event){
  const dt=t-event.t
  if(dt>0&&dt<5){
   const f=sin(PI*dt/5)**2,dx=event.u-body[0][0],dy=event.v-body[0][1]
   const scale=f*min(.32,3.8/max(1,hypot(dx,dy)))
   for(const q of body){q[0]+=dx*scale;q[1]+=dy*scale}
  }
 }
 const depth=.5+.5*sin(.59*t+id*3.1)
 c.save()
 c.globalAlpha=.22-.06*depth
 c.save();c.translate(-2-depth*1.5,4+depth*2.8)
 c.beginPath();for(let i=2;i<=17;i++)c.lineTo(body[i][0],body[i][1])
 c.lineCap='round';c.lineWidth=10;c.strokeStyle='#143932';c.stroke();c.restore()
 c.globalAlpha=.94-.13*depth
 const img=faune[id?'koi_or':'koi_blanc']
 if(img.naturalWidth)swim(c,img,body,t,id,power)
 c.restore()
 // Deux traces brèves par seconde seulement si la queue a battu.
 for(let j=0;j<2;j++){
  const q=frac(t*1.04+j*.5+id*.37),born=t-q/1.04
  const impulse=stroke(born-.31,k,id)
  if(abs(impulse.sweep)<.19)continue
  const b=spine(at,born,k,id).body[20]
  trail(c,b[0],b[1],8+6*abs(impulse.sweep),q,.21*abs(impulse.sweep))
 }
}
// Même décalage pour les deux poissons afin de garder leur séparation.
const pondStart=Array.from({length:8},()=>Math.random()*180)
function prepare(img,k){
 if(!bounds[k])return null
 const [x,y,w,h]=bounds[k],mask=canvas(w,h),m=mask.getContext('2d',{willReadFrequently:true})
 m.translate(-x,-y);if(k===7)m.fill(new Path2D(outlines[k]));else m.fillRect(x,y,w,h)
 const tex=canvas(w,h),g=tex.getContext('2d',{willReadFrequently:true})
 g.drawImage(img,-x,-y,800,800)
 const alpha=m.getImageData(0,0,w,h),src=g.getImageData(0,0,w,h).data
 for(let i=3;i<src.length;i+=4){
  if(!alpha.data[i])continue
  let r=src[i-3],b=src[i-1],z=src[i-2],X=x+((i-3)/4)%w,Y=y+floor(i/(4*w))
  let a=k===0?clamp((z-r-3)/8):k===7?clamp((b-r+16)/20):clamp((z-r-1)/10)*clamp((b-r+16)/13)
  alpha.data[i]*=a
 }
 m.putImageData(alpha,0,0)
 const scale=(k===0||k===6?1.9:k===2?1.2:1.4)*(HD?1.3:1),out=peinture?canvas(1,1):canvas(roundUp(w*scale),roundUp(h*scale)),c=out.getContext('2d')
 const W2=Math.ceil(w/2),H2=Math.ceil(h/2),field=canvas(W2,H2),f=field.getContext('2d'),im=peinture?null:f.createImageData(W2,H2),near=[]
 const idx=[],xx=[],yy=[]
 for(let i=0;i<w*h;i++)if(alpha.data[4*i+3]){
  const u=i%w,v=floor(i/w)
  idx.push(i*4);xx.push(u);yy.push(v)
 }
 const full=idx.length,mark=new Uint8Array(W2*H2)
 for(let j=0;j<full;j++){const u=xx[j]>>1,v=yy[j]>>1;for(const [a,b] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){const X=u+a,Y=v+b;if(X>=0&&Y>=0&&X<W2&&Y<H2)mark[Y*W2+X]=1}}
 mark.forEach((on,i)=>{if(on)near.push(i)})
 const pts=Int32Array.from(near),pu=Int16Array.from(near,i=>Math.min(w-1,i%W2*2)),pv=Int16Array.from(near,i=>Math.min(h-1,floor(i/W2)*2))
 const at=routes[k]?path(routes[k]):null
 const highlights=Array.from({length:Math.min(96,floor(idx.length/510))},(_,j)=>{
  let i=floor(rnd(j)*idx.length);return [xx[i]+x,yy[i]+y,rnd(12+j)]})
 const A=new Float32Array(w),B=new Float32Array(h),C=new Float32Array(w+h),D=new Float32Array(w+h)
 return (ctx,t,gust)=>{
  if(!idx.length)return
  const flow=k===5||k===1?-1:1
  if(im)for(let i=0;i<w;i++)A[i]=sin(i*.139+1.47*t)+.58*sin(i*.27-.93*t)
  if(im)for(let i=0;i<h;i++)B[i]=sin(i*.241-1.6*t*flow)+.64*sin(.47*i+1.1*t)
  if(im)for(let i=0;i<w+h;i++){C[i]=sin(i*.128+t*.92);D[i]=sin(.202*i-1.37*t)}
  const amp=k===7?29:41+17*abs(gust)
  if(!im){
   ctx.save();ctx.masquer(mask,x,y,w,h)
   if(at){carp(ctx,at,t+pondStart[k],k,0);carp(ctx,at,t+pondStart[k],k,1)}
   if(axes[k]){ctx.courant(rubans(k),t);derive(ctx,k,t);if(k===2)trail(ctx,427,155,79,frac(t*.48),.5);reactions.rings(ctx,k,t,true)}
   else{ctx.eau(h,t,flow,amp);details(ctx,t)}
   ctx.masquer(null);ctx.restore();return
  }
  const data=im.data
  for(let j=0;j<pts.length;j++){
   const u=pu[j],v=pv[j],i=4*pts[j]
   const z=A[u]+B[v]+C[u+v]+.68*D[u+h-v],s=C[u+v]-D[u+h-v]+.35*B[v]
   const glow=1/(1+z*z*24)+.62/(1+23*s*s)
   const light=glow*amp+.14*amp*(z+.6)
   if(light>0){data[i]=246;data[i+1]=255;data[i+2]=229;data[i+3]=light}
   else{data[i]=4;data[i+1]=64;data[i+2]=65;data[i+3]=-light*1.75}
  }
  f.putImageData(im,0,0)
  c.setTransform(scale,0,0,scale,-x*scale,-y*scale);c.clearRect(x,y,w,h)
  if(at){carp(c,at,t+pondStart[k],k,0);carp(c,at,t+pondStart[k],k,1)}
  c.drawImage(field,x,y,2*W2,2*H2)
  details(c,t)
  c.globalCompositeOperation='destination-in';c.drawImage(mask,x,y);c.globalCompositeOperation='source-over'
  ctx.drawImage(out,x,y,out.width/scale,out.height/scale)
 }
 function details(c,t){
  for(let [u,v,s] of highlights){
   let a=sin(t*(1.9+s)+s*64),b=cos(t*1.2+v)
   if(a<.14)continue
   c.globalAlpha=.51*a*a
   dot(c,u+6*b,v+2*sin(t+s*52),a*(3+7*s),.42+.48*s,k===7?'#fff0c1':'#fffddb',.07*b)
   if(a>.89&&s>.61)dot(c,u+6*b,v+2*sin(t+s*52),.65,(a-.89)*21,'#ffffff')
  }
  c.globalAlpha=1
  for(let [u,v,r] of [[[140,674,23],[353,749,32]],[[728,485,16],[374,688,17]],[[427,155,79]],[],[],[[620,719,21],[539,761,18]],[[755,570,21],[689,739,21]],[[361,103,34],[560,139,27]]][k]){
   for(let j=0;j<2;j++){
    const p=frac(t*(k===2?.48:.175)+j*.17+u*.247)
    if(p<.74)trail(c,u,v,r,p/.74,k===2?.65:.52)
   }
  }
  reactions.rings(c,k,t,true)
 }
}
function roundUp(x){return Math.ceil(x)}
const api={prepare,spine,path,swim,route:k=>path(routes[k])}
return api
})()

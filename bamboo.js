// Repères V11 en 1920. Chaque canne est articulée à son propre pied.
const bamboo=(()=>{
 let cut=null
 const W=1044,H=1462,P=24
 function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
 }
 // Les chaumes passent devant le massif vert. Leurs deux bords sont tracés
 // séparément jusqu'à leur pied, y compris les bagues de chaque entre-nœud.
 const stems=[
  [[346,49,108],[432,39,85],[530,24,76],[541,22,82],[558,23,71],[738,3,58],[741,0,61],[757,1,54],[866,-5,46],[880,-5,53],[893,-6,44],[995,-15,37],[1018,-15,32]],
  [[346,111,118],[410,102,108],[479,94,101],[552,79,85],[592,70,78]],
  [[320,135,187],[443,118,175],[476,116,177],[485,115,180],[505,116,172],[621,107,166],[633,103,170],[646,106,166],[800,90,153],[811,87,156],[829,86,149],[986,69,132],[1006,64,134],[1021,67,129],[1121,49,114],[1146,45,115],[1158,44,106],[1235,36,101],[1248,34,101],[1261,33,96],[1326,25,90],[1339,22,91],[1351,23,84],[1408,11,78],[1428,10,75],[1437,29,60]],
  [[346,194,228],[377,193,227],[392,193,226],[453,190,224],[458,189,226],[473,190,224],[522,187,224],[531,189,224],[602,184,222],[608,196,216]],
  [[310,282,331],[341,272,327],[351,272,324],[418,259,311],[469,245,299],[481,245,298],[493,245,292],[596,225,279],[609,221,279],[622,223,274],[730,207,262],[739,205,262],[746,205,258],[835,196,249],[847,191,251],[854,195,245],[902,189,239],[925,212,237],[938,231,236]],
  [[376,389,426],[442,373,409],[466,365,404],[477,365,400],[552,343,383],[559,342,385],[570,341,378],[594,337,373],[604,336,372],[647,325,360],[656,335,352]],
  [[337,448,470],[404,430,456],[415,431,455],[484,409,434],[495,408,432],[545,391,415],[553,399,409]]
 ]
 function prepare(img){
  if(cut?.img===img)return
  cut=null
  if(!img?.naturalWidth)return
  const fore=canvas(W+P,H+P),back=canvas(W,H),a=fore.getContext('2d',{willReadFrequently:true}),b=back.getContext('2d',{willReadFrequently:true})
  b.drawImage(img,0,0,1920,1920)
  let raw
  try{raw=b.getImageData(0,0,W,H)}catch(e){return}
  const out=a.createImageData(W+P,H+P),pixels=new Uint32Array(raw.data.buffer),front=new Uint32Array(out.data.buffer)
  const shape=new Uint8Array(W*H),q=new Int32Array(W*H)
  // Les interstices entre les feuilles laissent apparaître le sable et
  // l’ombre. Classification chromatique locale, limitée à la couronne.
  for(let y=0;y<540;y++){
   const limit=y<54?1006+Math.floor(y*.61):y<165?978:y<229?827:y<293?739:y<383?727:y<413?466:445
   for(let x=0;x<limit;x++){
    if(x>690&&y>282&&x>727-(y-282)*.29||x>506&&y>360&&x>677||y>493&&x>199)continue
    const j=y*W+x,r=raw.data[4*j],g=raw.data[4*j+1],v=raw.data[4*j+2]
    if(g-v>50&&r-g<13||g-v>65&&r-g<34||r-g<5&&g-v>30)shape[j]=1
   }
  }
  // Exclure les petites îles de couleur du gravier.
  for(let j=0;j<W*540;j++)if(shape[j]===1){
   let last=1
   q[0]=j;shape[j]=2
   for(let i=0;i<last;i++){
    const u=q[i]
    if(u%W<W-1&&shape[u+1]===1){shape[u+1]=2;q[last++]=u+1}
    if(u%W&&shape[u-1]===1){shape[u-1]=2;q[last++]=u-1}
    if(shape[u+W]===1){shape[u+W]=2;q[last++]=u+W}
    if(shape[u-W]===1){shape[u-W]=2;q[last++]=u-W}
   }
   if(last<55)for(let i=0;i<last;i++)shape[q[i]]=0
  }
  for(let j=0;j<W*540;j++)if(shape[j])shape[j]=1
  for(const path of stems)for(let k=1;k<path.length;k++){
   let [u,l,r]=path[k-1],[v,ll,rr]=path[k]
   for(let y=u;y<v;y++){
    const t=(y-u)/(v-u)
    shape.fill(1,y*W+Math.max(0,Math.round(l+t*(ll-l))-2),y*W+Math.round(r+t*(rr-r))+3)
   }
  }
  // Stabiliser les très fines pointes et garder l'anticrénelage d'origine.
  const mask=shape.slice()
  for(let j=0;j<W*H;j++)if(shape[j]){mask[j]=mask[j-W]=mask[j+W]=1;if(j%W)mask[j-1]=1;mask[j+1]=1}
  for(let j=0;j<W*H;j++)if(mask[j]){shape[j]=shape[j-W]=shape[j+W]=1;if(j%W)shape[j-1]=1;shape[j+1]=1}
  // Reconstruire la tranche de fond sous les bords par propagation
  // locale des couleurs extérieures, jusqu'au débattement maximal.
  let end=0,start=0
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const j=y*W+x
   if(!shape[j])continue
   front[(y+P)*(W+P)+x+P]=pixels[j]
   if((x&&!shape[j-1])||!shape[j+1]||(y&&!shape[j-W])||!shape[j+W])q[end++]=j
  }
  // Diffusion en couronnes de distance, avec une composante diagonale
  // pour éviter de répéter les stries du papier dans le même axe.
  for(let i=0;i<end;i++)shape[q[i]]=2
  for(let d=0;d<22;d++){
   const size=end
   for(;start<size;start++){
    const j=q[start],x=j%W
    let r=0,g=0,v=0,n=0
    for(let row=-W;row<=W;row+=W)for(let col=-1;col<=1;col++){
     const u=j+row+col
     if(u<0||u>=W*H||x+col<0||x+col>=W)continue
     if(!shape[u]||shape[u]>1&&shape[u]<=d+1){
      r+=raw.data[4*u];g+=raw.data[4*u+1];v+=raw.data[4*u+2];n++
     }else if(shape[u]===1){shape[u]=d+3;q[end++]=u}
    }
    if(n){raw.data[4*j]=r/n;raw.data[4*j+1]=g/n;raw.data[4*j+2]=v/n}
   }
  }
  for(let pass=0;pass<4;pass++)for(let idx=0;idx<end;idx++){
   const j=q[idx],x=j%W
   if(!x||x>=W-1||j<W)continue
   const z=j*4,S=W*4
   for(let i=z;i<z+3;i++){
    raw.data[i]=(raw.data[i-4]+raw.data[i+4]+raw.data[i-S]+raw.data[i+S]+raw.data[i]*2)/6
   }
  }
  // Texture légère sur les seuls pixels révélés par le déplacement.
  for(let i=0;i<end;i++){
   const j=q[i],n=(((j*1664525+1013904223)>>>7)%13)-6
   raw.data[j*4]+=n;raw.data[j*4+1]+=n;raw.data[j*4+2]+=n
  }
  // Marge hors champ en haut et à gauche, prolongée depuis le bord source.
  for(let y=P;y<H+P;y++)for(let x=0;x<P;x++)front[y*(W+P)+x]=front[y*(W+P)+P+(y<(430+P)?Math.floor((P-1-x)*.35):0)]
  for(let y=0;y<P;y++)front.copyWithin(y*(W+P),(2*P-y-1)*(W+P),(2*P-y)*(W+P))
  // Limitation au massif, en laissant une marge de raccord. Aucun cache
  // rectangulaire ne recouvre le sable de la zone réservée au plateau.
  const contour=[[0,W],[66,W],[190,916],[304,799],[416,760],[475,523],[659,450],[762,320],[969,292],[1060,195],[1380,168],[1462,153]]
  for(let k=1;k<contour.length;k++){
   const [u,a]=contour[k-1],[v,b]=contour[k]
   for(let y=u;y<v;y++){
    const limit=Math.round(a+(b-a)*(y-u)/(v-u))
    for(let x=limit-15;x<W;x++){
     raw.data[4*(y*W+x)+3]=Math.max(0,limit-x)*17
    }
   }
  }
  for(let y=H-14;y<H;y++)for(let x=0;x<153;x++)raw.data[(y*W+x)*4+3]=Math.min(raw.data[(y*W+x)*4+3],(H-1-y)*18)
  a.putImageData(out,0,0)
  b.putImageData(raw,0,0)
  cut={img,layers:separate(fore),back,last:null}
 }
 // Les limites suivent les nervures et les interstices. Les feuilles qui
 // recouvrent une autre canne appartiennent à leur propre point de départ.
 function separate(fore){
  const area=canvas(W+P,H+P),m=area.getContext('2d',{willReadFrequently:true})
  const width=W+P,height=H+P
  m.translate(P,P)
  function label(n,path){m.fillStyle='rgb('+n+',0,0)';m.fill(new Path2D(path))}
  // Tracé des nappes du fond vers le premier plan.
  label(7,'M511 -50H1090V430H441L451 335L475 251L506 150Z')
  label(6,'M404 -50H542L487 217L451 245L431 318L366 720H299L365 410L383 214Z')
  label(5,'M280 -50H430L364 152L379 279L410 420L358 383L336 429L306 505L293 760L258 988H165L173 790L226 616L239 414L254 310L275 213Z')
  label(4,'M198 -50H307L278 196L257 319L232 457L229 594L199 648L167 583L180 337L195 212Z')
  label(3,'M159 -50H218L205 153L187 326L182 407L164 669L87 1495H-25V1064L44 997L74 695L103 564L121 391Z')
  label(2,'M100 306L133 313L110 457L85 570L65 625L78 499Z')
  label(1,'M-40 -50H96L71 165L45 236L66 268L101 372L66 565L32 1050H-40Z')
  label(8,'M101 -50H172L122 271L102 407L44 440L51 343L77 210Z')
  // Feuilles recouvrant les chaumes du second plan.
  label(6,'M425 125Q465 57 540 25L458 -30H578L579 26Q654 23 752 143L613 69Q644 120 654 208L566 65Q566 141 538 214L523 59L488 86Z')
  label(7,'M440 291Q504 240 524 240L579 203L757 232L733 400H520L479 317L502 263Z')
  label(3,'M24 111Q54 57 112 -15H289L350 56L231 10L295 119L202 29L200 137L161 17Z')
  label(4,'M139 245Q162 161 226 128Q327 132 387 256L249 163L271 296L228 137Z')
  label(1,'M-33 136L33 174L45 160L154 219L98 241L54 270L-30 260Z')
  label(8,'M-32 233L91 246L73 186L111 222L126 197L117 246Q203 245 283 378L134 286Q182 355 185 452L105 291L55 455L52 406L19 468L39 286L-20 440Z')
  // Les frontières des pousses masquées descendent entre les chaumes,
  // sans section horizontale au droit des grandes feuilles en éventail.
  label(1,'M-40 367L83 350L92 396L79 502L57 665L49 794L38 1028L-35 1040Z')
  label(2,'M106 336L121 335L116 406L112 456L103 473L89 543L76 603L69 601L99 409Z')
  label(3,'M129 344L189 345L179 538L171 710L151 907L98 1400L89 1460H0V1300L52 1060L99 625Z')
  label(4,'M192 351L236 350L230 465L225 619L174 630Z')
  label(5,'M273 318L339 312L301 523L237 950H171L203 765L229 592L233 482Z')
  label(6,'M384 423L421 425L359 665H293Z')
  label(7,'M448 353L493 333L417 560L381 561Z')
  label(8,'M-23 251Q41 232 102 249L82 200L103 237L130 207L110 248C168 243 223 288 279 375L118 274Q172 310 184 446Q105 331 103 262Q103 330 61 391L59 481L52 405L28 449L46 302L68 262L-19 331Z')
  const ids=m.getImageData(0,0,width,height).data
  const src=fore.getContext('2d').getImageData(0,0,width,height)
  const original=new Uint32Array(src.data.buffer)
  // id, pied, excursion au sommet en px source, pulsation propre, amortissement.
  const specs=[[2,74,592,7,5.7,.76],[7,402,550,13,4.7,.68],[6,340,652,13.4,4.1,.72],[1,15,1010,11.8,3.8,.66],[4,202,602,12.3,4.8,.78],[5,215,927,14.8,3.75,.71],[3,45,1423,17.4,3.3,.73],[8,56,428,7.8,5.3,.78]]
  const layers=specs.map(([id,px,py,amp,w,z])=>({id,px,py,amp:amp/py,w,z,x:width,y:height,right:0,bottom:0,a:0,v:0}))
  const owner=[null];for(const o of layers)owner[o.id]=o
  const map=new Uint8Array(original.length)
  for(let j=0;j<original.length;j++)if(original[j]){
   const x=j%width,y=(j/width)|0
   let id=ids[4*j]
   if(y>P+460){
    const u=y-P,v=x-P
    if(u<1027&&v<Math.max(51,126-u*.082))id=1
    else if(v<99&&u<590)id=2
    else if(u>975||v<183&&u<680||v<172)id=3
    else if(v<=225&&u<605)id=4
    else if(v<(u<702?312:340))id=5
    else if(v<405+(475-u)*.28)id=6
    else id=7
   }
   if(!id)id=x-P<135?1:x-P<200?3:x-P<234?4:x-P<365?5:x-P<470?6:7
   map[j]=id
  }
  // Affecter les pixels d'anticrénelage à une des deux pièces adjacentes.
  // Une moyenne arithmétique des identifiants créerait un troisième objet.
  const guide=map.slice()
  const votes=new Uint8Array(9)
  for(let j=width+1;j<width*490;j++){
   const id=guide[j]
   if(!id||guide[j+1]===id&&guide[j-1]===id&&guide[j+width]===id&&guide[j-width]===id)continue
   votes.fill(0)
   for(let dy=-width;dy<=width;dy+=width)for(let dx=-1;dx<=1;dx++)votes[guide[j+dy+dx]]++
   let best=id
   for(let z=1;z<=8;z++)if(votes[z]>votes[best])best=z
   map[j]=best
  }
  for(let j=0;j<map.length;j++)if(map[j]){
   const x=j%width,y=(j/width)|0,o=owner[map[j]]
   if(x<o.x)o.x=x;if(y<o.y)o.y=y
   if(x>o.right)o.right=x;if(y>o.bottom)o.bottom=y
  }
  // Étendre les plans occultés à l'arrière des feuilles sur les seules
  // bandes d'articulation. Aucune interpolation des dessins en mouvement.
  const order=[0]
  layers.forEach((o,k)=>order[o.id]=k)
  for(const o of layers){
   const pad=25,x0=o.x-pad,y0=o.y-pad,l=o.right-o.x+1+2*pad,h=o.bottom-o.y+1+2*pad
   const tex=canvas(l,h),c=tex.getContext('2d'),buf=c.createImageData(l,h),words=new Uint32Array(buf.data.buffer)
   const queue=new Int32Array(l*h);let n=0,s=0
   for(let y=o.y;y<=o.bottom;y++)for(let x=o.x;x<=o.right;x++){
    let j=y*width+x
    if(map[j]!==o.id)continue
    const a=(y-y0)*l+x-x0
    words[a]=original[j]
    if(order[map[j+1]]>order[o.id]||order[map[j-1]]>order[o.id]||order[map[j+width]]>order[o.id]||order[map[j-width]]>order[o.id])queue[n++]=a
   }
   for(let r=1;r<=19;r++){
    let i=n
    while(s<i){
     const u=queue[s++]
     for(const a of [u-1,u+1,u-l,u+l]){
      if(words[a])continue
      const x=a%l+x0,y=((a/l)|0)+y0
      if(x<0||x>=width||y<0||y>=height||order[map[y*width+x]]<=order[o.id])continue
      words[a]=words[u];queue[n++]=a
     }
    }
   }
   c.putImageData(buf,0,0)
   const image=canvas(l,h),draw=image.getContext('2d')
   draw.shadowColor='rgba(57,44,14,.22)';draw.shadowBlur=6;draw.shadowOffsetX=-3;draw.shadowOffsetY=5
   draw.drawImage(tex,0,0)
   o.image=image;o.x0=x0-P;o.y0=y0-P
  }
  return layers
 }
 function paint(c,t,gust){
  if(!cut)return
  const reset=cut.last==null||t<cut.last||t-cut.last>.4
  const dt=reset?.016:Math.max(0,t-cut.last)
  cut.last=t
  if(t===0)return
  c.save()
  c.scale(800/1920,800/1920)
  c.drawImage(cut.back,0,0)
  for(const o of cut.layers){
   const p=o.id*1.14
   const air=.61*gust+.27*Math.sin(t*(1.9+.034*o.id)+p)+.14*Math.sin(t*3.13+p*.6)+.06*Math.sin(t*5.2+p*2)
   const target=o.amp*Math.tanh(air*1.12)*.97*Math.min(1,Math.max(0,t*3))
   if(reset){o.a=target;o.v=0}
   for(let rem=dt;rem>0;rem-=.012){
    const step=Math.min(.012,rem)
    o.v+=((target-o.a)*o.w*o.w-2*o.z*o.w*o.v)*step
    o.a=Math.min(o.amp,Math.max(-o.amp,o.a+o.v*step))
   }
   c.save();c.translate(o.px,o.py);c.rotate(o.a)
   c.drawImage(o.image,o.x0-o.px,o.y0-o.py);c.restore()
  }
  c.restore()
 }
 return {prepare,paint}
})()

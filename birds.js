// Passereaux de papier. Les coordonnées désignent les contacts au sol, sur 800.
const oiseaux=(()=>{
 const {sin,cos,PI,min,max,floor,pow}=Math, tau=2*PI
 const clamp=v=>min(1,max(0,v)),ease=v=>(v=clamp(v),v*v*(3-2*v))
 const bump=(u,w)=>Math.exp(-u*u/(w*w))
 // Endpoints lie on unobstructed sand or snow. Each pair is a short walk.
 const configs={
  1:{scale:.66,zones:[[322,214,411,194],[447,208,536,211],[177,212,256,216],[388,622,492,618],[203,633,303,622]]},
  5:{scale:.59,zones:[[370,215,439,224],[470,222,564,214],[205,222,266,221],[180,632,268,625],[508,617,567,617]]},
  7:{scale:.60,zones:[[283,195,361,203],[446,217,535,221],[343,227,433,230],[548,226,634,218],[199,228,269,215]]}
 }
 const seed=Math.random()*100
 const rand=i=>{let v=sin(i*45.82+seed)*7616.7;return v-floor(v)}
 // Horloges séparées par jardin et par type de visite, indépendantes du débit d’images.
 const events=new Map()
 function visit(k,t,insect=false){
  const key=k+(insect?8:0),jitter=n=>rand(2843+key*317+n*37.61)
  let state=events.get(key)
  if(!state||t<state.last){
   state={n:0,start:k===6?1.6+jitter(-1)*16:2.4+jitter(-1)*(insect?22:26),last:t}
   events.set(key,state)
  }
  state.last=t
  for(;;){
   const gap=k===6?21+jitter(state.n)*26+(jitter(state.n+.4)<.16?13:0)
    :19+36*jitter(state.n)**1.4+(jitter(state.n+.4)<.18?12+18*jitter(state.n+.7):0)
   if(t<state.start+gap)break
   state.start+=gap;state.n++
  }
  return {n:state.n,age:t-state.start}
 }
 // Draw from a shuffle bag. Never repeat a site across two bags.
 const bags=new Map()
 function site(k,n,count,insect=false){
  const key=k+(insect?8:0),block=floor(n/count)
  let bag=bags.get(key)
  if(!bag||bag.block!==block){
   const shuffle=b=>{
    const a=Array.from({length:count},(_,i)=>i)
    for(let i=count-1;i>0;i--){
     const j=floor(rand(key*527+b*97+i*7.9)* (i+1))
     ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
   }
   const order=shuffle(block)
   if(block&&order[0]===shuffle(block-1)[count-1])[order[0],order[1]]=[order[1],order[0]]
   bag={block,order};bags.set(key,bag)
  }
  return bag.order[n%count]
 }
 function pose(k,t){
  const {zones,scale:base}=configs[k],{n,age:time}=visit(k,t),r=i=>rand(91*n+3*k+i)
  const leave=6.5+5.9*r(7)
  if(time<0||time>leave+1.14)return
  const zone=site(k,n,zones.length)
  const [x0,y0,x1,y1]=zones[zone],dir=r(11)<.5?-1:1
  const count=2+floor(3*r(12)),span=count*(.19+.055*r(13))
  const start=(1-span)*r(14)+(dir<0?span:0)
  // Toute la promenade se tient hors du plateau : pattes au-dessus de lui, ou tête en dessous.
  const haut=(y0+y1)/2<400,recul=haut?min(0,391-emprise-max(y0,y1)):max(0,440+emprise-min(y0,y1))
  const yShift=6*(r(15)-.5)+recul
  const ground=[],stops=[]
  for(let i=0;i<=count;i++){
   const f=start+dir*span*(i+(i&&i<count?.24*(r(i+94)-.5):0))/count
   ground.push([x0+(x1-x0)*f,y0+(y1-y0)*f+yShift+4*(r(i+85)-.5)])
   if(i<count)stops.push(1.46+(i+.66*r(i+1))*(leave-2.4)/count)
  }
  let [x,y]=ground[0]
  const scale=base*(.975+.05*r(24)+.00022*(y-220))
  const low=y>400
  const enterDistance=dir>0?x+70:870-x
  const endX=ground[count][0],exitDistance=dir>0?870-endX:endX+70
  let z=0,crouch=0,tuck=0,flight=0,pitch=0,beat=0,fan=0
  for(let i=0;i<count;i++){
   let age=time-stops[i],duration=.186+.04*r(i+80),u=clamp(age/duration)
   x+=(ground[i+1][0]-ground[i][0])*u;y+=(ground[i+1][1]-ground[i][1])*u
   z+=(9+i)*.80*4*u*(1-u)
   crouch+=2.6*bump(age+.058,.047)+2.74*bump(age-duration-.043,.052)
   pitch+=.15*bump(age,.091)-.13*bump(age-duration,.06)
   tuck+=sin(PI*u)
  }
  if(time<1.1){
   let u=clamp((1.04-time)/1.04)
   x-=dir*enterDistance*(.32*u+.68*u*u);z=(116+36*r(17))*u+34*sin(PI*u)
   if(low)y+=z*1.52
   flight=ease(u*7.7);tuck=ease((u-.09)*6)
   fan=flight*(1-ease((u-.1)*4));beat=time*(8.1+.23*k)+.2*sin(time*12)
   pitch=.12*flight-.47*fan;crouch+=2.84*bump(time-1.08,.052)
  }else if(time>leave-.23){
   let u=clamp(time-leave)
   crouch+=4.5*bump(time-leave+.069,.072)
   x+=dir*exitDistance*(.37*u+.63*u*u);z=(272+45*r(18))*u-91*u*u
   if(low)y+=z*1.47
   flight=ease((time-leave+.04)*10);tuck=ease(u*7)
   pitch=-.55*flight+.32*ease(u*2);beat=u*(9.7+.13*k)+.25;fan=flight*(1-u)
  }
  let peck=0,chew=0
  for(let s of [3.15+.38*r(8),5.87+.34*r(9),...(k===1?[3.86,6.53]:k===5?[8.48]:[])]){
   if(s>leave-.49||stops.some(h=>s>h-.38&&s<h+.56)||r(100+s)<.22)continue
   let d=time-s
   peck+=ease((d+.16)/.14)*(1-ease((d-.014)/.177))
   chew+=bump(d-.33,.132)*(.5+.5*cos(d*49))
  }
  let look=0,blink=0,flick=0
  for(let i=0;i<11;i++){
   let a=time-(1.26+i*.94+r(26+i)*.38)
   look+=(-.45+.85*r(51+i))*ease(a/.069)*(1-ease((a-.18-.38*r(19+i))/.08))
   if(i%3===0)blink+=bump(a-.06,.043)
   if(i%2===1)flick+=.29*bump(a-.1,.076)-.13*bump(a-.23,.094)
  }
  return {zone,x,y,z,scale,dir,crouch,tuck,flight,pitch,beat,fan,peck,chew,look,blink,flick,time}
 }

 function paint(c,k,t){
  if(!configs[k])return
  const p=pose(k,t);if(!p)return
  const {x,y,z,scale,dir,crouch,tuck,flight,pitch,beat,fan,peck,look,flick,time}=p
  if(x< -55||x>855)return
  const name=({1:'moineau',5:'zosterops',7:'mesange'})[k]
  const fly=flight>.24,up=sin(tau*beat)>0,low=peck>.55
  const img=faune[name+(fly?(up?'_haut':'_bas'):low?'_sol':'')]
  if(!img.naturalWidth)return
  c.save();c.translate(x,y);c.scale(scale,scale)
  c.save();c.translate(-3-z*.27,1+z*.13);c.scale(1,.32)
  let shadow=c.createRadialGradient(0,0,1,0,0,23+z*.32)
  shadow.addColorStop(0,'#37212bad');shadow.addColorStop(.64,'#3f243450');shadow.addColorStop(1,'#39213100')
  c.globalAlpha=.9/(1+z*.15);c.fillStyle=shadow;c.fillRect(-90,-90,180,180);c.restore()
  c.scale(dir,1);c.translate(0,-z/scale)
  const w=fly?61:58,h=w*img.naturalHeight/img.naturalWidth
  if(fly){
   c.translate(0,-16+sin(beat*tau)*1.15);c.rotate(pitch*.68)
   c.drawImage(img,-w*.63,-h*(up?.75:.27),w,h)
  }else{
   c.rotate(pitch*.34+look*.135+flick*.12+(low?-.18*(1-peck):.36*peck)+.006*sin(time*6)+.012*crouch)
   // Le milieu des doigts sert de pivot dans chacune des six poses au sol.
   const anchor=low?({1:.535,5:.51,7:.546})[k]:({1:.664,5:.616,7:.645})[k]
   c.drawImage(img,-w*anchor,-h+.55,w,h)
  }
  c.restore()
 }
 return {pose,paint,visit,site}
})()

const faune={}
for(const name of ['moineau','mesange','zosterops'].flatMap(b=>['','_haut','_bas','_sol'].map(v=>b+v)).concat(['machaon','libellule','ivoire','cuivre','koi_blanc','koi_or'])){
 const a=faune[name]=new Image(),url='faune_'+name+'.webp'
 a.src=typeof images==='undefined'?url:images[url]
}
const reactions=(()=>{
 let events=[],watch=null,last=-99,ending=null
 function reset(){events=[];watch=ending=null;last=-99}
 function move(i,done,win){
  let k=db.garden,t=gardenTime,col=i%9,row=i/9|0,step=s*800/m/9
  let x=400+step*(col-4),y=400+step*(row-4)
  const horizontal=done.includes(units[row]),vertical=done.includes(units[9+col])
  const shores=[[[186,665],[221,704],[282,721],[333,741],[377,752]],[[259,700],[326,674],[376,661],[452,664],[690,579]],[[325,166],[366,172],[414,168],[457,167],[493,160]],null,null,[[367,766],[436,747],[504,721],[569,695],[622,666]],[[436,677],[505,667],[558,658],[636,669],[702,619]],[[248,88],[322,110],[398,116],[466,96],[513,135]]][k]
  let u=x,v=400+step*4.5+22
  if(shores){
   const q=col/2,a=shores[Math.floor(q)],b=shores[Math.ceil(q)]
   u=a[0]+(b[0]-a[0])*(q%1);v=a[1]+(b[1]-a[1])*(q%1)
  }
  const e={k,t,x,y,u,v,wet:!!shores,vertical,horizontal,win,strong:done.length>1,step}
  events.push(e)
  if(win)ending=e
  else if((k===0||k===6)&&t-last>=7){
   last=t;const at=bassin.route(k),d=[0,1].map(id=>{const [a,b]=bassin.spine(at,t,k,id).body[0];return Math.hypot(a-u,b-v)})
   watch={...e,id:d[0]<d[1]?0:1}
  }
 }
 function force(t){return events.reduce((n,e)=>Math.max(n,(e.win?1.5:e.strong?1.15:e.horizontal||e.vertical?.82:0)*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-e.t)/1.8)))),0)}
 function rings(c,k,t,wet){
  for(const e of events)if(e.k===k&&e.wet===wet){
   for(let j=0;j<(e.vertical&&wet?6:1);j++){
    let p=(t-e.t-(j?.44+j*.145:0))/1.28
    if(p<0||p>=1)continue
    c.save();c.globalAlpha=.91*Math.sin(Math.PI*p);c.strokeStyle=wet?'#fff6d2':'#c38339';c.lineWidth=1.35-p*.8
    c.beginPath();c.ellipse(e.u,e.v,3+31*p,1+12*p,0,0,Math.PI*2);c.stroke();c.restore()
   }
  }
 }
 function paint(c,k,t){
  events=events.filter(e=>e.k===k&&t-e.t<3.6)
  rings(c,k,t,false)
  for(const e of events){
   const count=(e.horizontal?5:0)+(e.vertical?5:0)+(e.strong?6:0)+(e.win?14:0)+(!e.wet?3:0)
   for(let j=0;j<count;j++){
    const local=!e.wet&&j>=count-3,down=e.vertical&&j%2===0||e.vertical&&!e.horizontal&&j<5
    let p=(t-e.t-j*.038)/(local?1.14:e.win?2.36:1.04)
    if(p<=0||p>=1)continue
    let phase=5.1*j+6*p,a=400+(p-.5)*e.step*10,b=7*Math.sin(phase)
    let x=local?e.u+Math.cos(j*2.1)*p*30:down?e.x+b:a,y=local?e.v-29*Math.sin(Math.PI*p):down?a:e.y+b
    if(e.win&&j>=count-14){x=400+360*Math.sin(j*19+p*1.6);y=60+690*p}
    c.save();c.translate(x,y);c.rotate(phase);c.globalAlpha=.89*Math.sin(p*Math.PI)
    c.fillStyle=['#a778bd','#e8a421','#94a541','#fff','#ba4623','#f69bad','#84a947','#fff'][k]
    c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(0,-5,5,0);c.quadraticCurveTo(-1,5,-5,0);c.fill();c.restore()
   }
  }
 }
 return {move,reset,force,paint,rings,get watch(){return watch},get ending(){return ending}}
})()

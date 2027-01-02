// Un seul jardin décodé. Les deux couches partagent le même tampon PCM.
const soundscape=(()=>{
 const kits={printemps:['goutte',6],crepuscule:['goutte',6],automne:['pas_feuilles',8],zen:['pas_gravier',8],neige:['pas_neige',6],pluie:['goutte',6],menu:['clochette',0],onsen:['goutte',0],kodama:['pas_feuilles',8],inari:['pas_feuilles',8],kabira:['pas_gravier',8]}
 const random=(a,b)=>a+(b-a)*Math.random(),previous={}
 let audio=null,active=null,unlocked=false,away=false
 function choose(key,n){
  const prior=previous[key]
  let i=1+Math.floor(Math.random()*(prior?n-1:n))
  if(prior&&i>=prior)i++
  previous[key]=i
  return key+'_'+i
 }
 function fetchBuffer(s,name){
  if(!s.bank.has(name)){
   const pending=(async()=>{
    let raw
    const inline=document.getElementById('snd-'+name)
    if(inline){
     const str=atob(inline.textContent),bytes=new Uint8Array(str.length)
     for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)
     raw=bytes.buffer
    }else{
     const response=await fetch('snd/'+name+'.mp3',{signal:s.cancel.signal})
     if(!response.ok)throw Error(name)
     raw=await response.arrayBuffer()
    }
    if(active!==s)return null
    return audio.decodeAudioData(raw)
   })().catch(err=>{s.bank.delete(name);if(s===active)console.warn('Audio',name,err);return null})
   s.bank.set(name,pending)
  }
  return s.bank.get(name)
 }
 function route(s,buffer,volume,pan){
  const node=audio.createBufferSource(),gain=audio.createGain(),p=audio.createStereoPanner()
  node.buffer=buffer;node.playbackRate.value=random(.92,1.08)
  gain.gain.value=volume*random(.93,1.07);p.pan.value=random(-pan,pan)
  node.connect(gain);gain.connect(p);p.connect(s.master)
  s.nodes.add(node)
  node.onended=()=>{s.nodes.delete(node);node.disconnect();gain.disconnect();p.disconnect()}
  return {node,gain}
 }
 function stop(doux){
  const s=active;if(!s)return
  active=null;clearTimeout(s.muet);s.cancel.abort();s.bank.clear();clearTimeout(s.timer)
  const t=audio.currentTime
  s.master.gain.cancelScheduledValues(t)
  s.master.gain.setTargetAtTime(0,t,doux?.16:.013)
  for(const n of s.nodes)n.stop(t+(doux?.9:.085))
  setTimeout(()=>s.master.disconnect(),doux?950:120)
 }
 // Deux nappes pour l'engawa : des gouttes isolées, et la pluie serrée qui monte avec l'averse.
 async function bedPluie(s){
  const [peu,fort]=await Promise.all([fetchBuffer(s,'amb_gouttes'),fetchBuffer(s,'amb_pluie')])
  if(!peu||!fort||active!==s)return
  const t=audio.currentTime+.02,filtre=audio.createBiquadFilter();filtre.type='lowpass';filtre.frequency.value=3000;filtre.connect(s.master)
  const nappe=(b,vers,debut)=>{const n=audio.createBufferSource(),g=audio.createGain();n.buffer=b;n.loop=true;g.gain.value=0;n.connect(g);g.connect(vers);n.start(t,debut*b.duration);s.nodes.add(n);n.onended=()=>{s.nodes.delete(n);n.disconnect();g.disconnect()};return g.gain}
  s.pluie={peu:nappe(peu,s.master,Math.random()),fort:nappe(fort,filtre,Math.random()),ton:filtre.frequency}
  pluie(etatPluie[0],etatPluie[1])
 }
 let etatPluie=[.3,.4]
 function pluie(f,egout){
  etatPluie=[f,egout];const p=active?.pluie;if(!p)return
  const t=audio.currentTime
  p.peu.setTargetAtTime(.13*(.35+.65*Math.min(1,egout*2.2)),t,.9)
  p.fort.setTargetAtTime(.17*Math.max(0,f-.03)**1.15,t,1.1)
  p.ton.setTargetAtTime(1900+8000*f,t,1.4)
 }
 async function bed(s){
  if(s.theme==='pluie')return bedPluie(s)
  if(s.theme==='menu'){
   const b=await fetchBuffer(s,'amb_menu');if(!b||active!==s)return
   const n=audio.createBufferSource(),g=audio.createGain();n.buffer=b;n.loop=true;g.gain.value=.1;n.connect(g);g.connect(s.master)
   s.nodes.add(n);n.onended=()=>{s.nodes.delete(n);n.disconnect();g.disconnect()};n.start(audio.currentTime+.35,.9);return
  }
  const buffer=await fetchBuffer(s,'amb_'+s.theme)
  if(!buffer||active!==s)return
  const t=audio.currentTime+.02
  for(let i=0;i<2;i++){
   const {node,gain}=route(s,buffer,.12*Math.SQRT1_2,.14)
   node.loop=true
   const lfo=audio.createOscillator(),depth=audio.createGain()
   lfo.frequency.value=1/random(4,9);depth.gain.value=gain.gain.value*.17
   lfo.connect(depth);depth.connect(gain.gain)
   const release=node.onended
   node.onended=()=>{lfo.stop();lfo.disconnect();depth.disconnect();release()}
   const target=gain.gain.value;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(target,t+1.6)
   depth.gain.setValueAtTime(0,t);depth.gain.linearRampToValueAtTime(target*.17,t+1.6)
   lfo.start(t);node.start(t,buffer.duration*(i?random(.34,.72):0))
  }
 }
 async function play(s,key,n,volume){
  const name=choose(key,n),buffer=await fetchBuffer(s,name)
  if(!buffer||s!==active||document.hidden)return
  const {node}=route(s,buffer,volume,key==='clochette'?.23:.12)
  node.start()
 }
 function visible(s){
  if((!running&&!viewing)||!el('overlay').hidden||document.hidden)return false
  let r=el('world').getBoundingClientRect()
  if(s.theme==="crepuscule")return true
  else{
   const shore=catalog.garden().shore
   if(!shore)return false
   const [x,y,w,h]=shore
   const z=r.width/800
   r={left:r.left+x*z,right:r.left+(x+w)*z,top:r.top+y*z,bottom:r.top+(y+h)*z}
  }
  return r.left<innerWidth&&r.right>0&&r.top<innerHeight&&r.bottom>0
 }
 function rare(s){
  const bell=s.theme==='crepuscule',menu=s.theme==='menu',loin=s.theme==='kodama',oiseau=s.theme==='inari'
  if(!bell&&!menu&&!loin&&!oiseau&&s.theme!=='printemps')return
  s.timer=setTimeout(()=>{
   if(s!==active)return
   if(loin)carillon(0,.5)
   else if(oiseau){if(!s.muet)play(s,'uguisu',5,.03)}
   else if(menu){if(!s.muet)play(s,'clochette',10,.04)}
   else if(visible(s)&&audio.currentTime-s.last>.95){
    if(bell)play(s,'clochette',10,.066)
    else play(s,'goutte',6,.072)
   }
   rare(s)
  },1000*(loin?random(22,55):oiseau?random(25,75):menu?random(18,40):bell?random(65,160):random(28,78)))
 }
 // Le carillon du Kodama : très loin, porté par le vent. Deux tintements ne se suivent jamais de trop près.
 function carillon(delai,f){
  const s=active;if(!s||s.theme!=='kodama'||s.muet||s.tinte&&audio.currentTime-s.tinte<9)return
  s.tinte=audio.currentTime+delai;setTimeout(()=>{if(s===active&&!s.muet)play(s,'carillon',8,.026+.020*f)},1000*delai)
 }
 // Le furin de Kabira : le verre tinte seulement quand le vent le balance vraiment.
 function tinter(u){
  const s=active;if(!s||s.theme!=='kabira'||s.muet||s.tinte&&audio.currentTime-s.tinte<5)return
  s.tinte=audio.currentTime;play(s,'furin',6,.018+.022*Math.min(1,u))
 }
 // L'alcôve où l'on choisit son décor et son plateau a sa propre musique : quelques notes de koto.
 const alcove=()=>{const a=el('tokonoma');return !!a&&!a.hidden&&!el('overlay').hidden}
 // Le son appartient au jardin : on l'entend en jouant, en le visitant ou au dojo. Dans les menus, il se tait.
 const jardin=()=>{const c=document.body.classList;return c.contains('training')||c.contains('reveal')||!c.contains('accueil')&&el('overlay').hidden}
 function taire(){
  const s=active;if(!s||s.muet)return
  s.muet=setTimeout(()=>{if(active===s)stop()},30000)
  const g=s.master.gain,t=audio.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.16)
 }
 function reprendre(s){
  if(!s.muet)return
  clearTimeout(s.muet);s.muet=0
  const g=s.master.gain,t=audio.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(1,t,.4)
 }
 function sync(){
  if(!unlocked||db.sound===false||away||document.hidden){stop();return}
  if(!audio)return
  const menu=alcove()
  if(!menu&&!jardin()){taire();return}
  const theme=menu?'menu':document.body.classList.contains("training")?"zen":(catalog.garden().sound||'zen')
  if(active?.theme===theme){reprendre(active);return}
  stop(true)
  const s=active={theme,master:audio.createGain(),bank:new Map(),nodes:new Set(),cancel:new AbortController(),last:-5}
  s.master.connect(audio.destination)
  const [key,count]=kits[theme]
  for(let i=1;i<=count;i++)fetchBuffer(s,key+'_'+i)
  if(theme==='kodama')for(let i=1;i<=8;i++)fetchBuffer(s,'carillon_'+i)
  bed(s);rare(s)
  if(theme==='crepuscule')for(let i=1;i<=10;i++)fetchBuffer(s,'clochette_'+i)
 }
 function unlock(){
  if(db.sound===false||document.hidden||away)return
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return
  try{
   if(!audio)audio=new AC({latencyHint:'interactive'})
   if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
   unlocked=true;sync()
  }catch(e){console.warn('Audio',e)}
 }
 function background(v){
  away=v;sync()
  if(v)audio?.suspend().catch(()=>{})
  else if(unlocked)unlock()
 }
 for(const evt of ['pointerdown','touchend','keydown','click'])document.addEventListener(evt,unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>background(document.hidden))
 window.addEventListener('pagehide',()=>background(true))
 window.addEventListener('pageshow',()=>background(false))
 const veilleur=new MutationObserver(sync)
 veilleur.observe(el('overlay'),{attributes:true,attributeFilter:['hidden']})
 veilleur.observe(document.body,{attributes:true,attributeFilter:['class']})
 return {tinter,carillon,pluie,sync,background,wood(){if(!audio||db.sound===false)return;const t=audio.currentTime;for(const f of [440,725,1160]){const n=audio.createOscillator(),g=audio.createGain();n.frequency.value=f*(.96+Math.random()*.08);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.021,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.078);n.connect(g).connect(audio.destination);n.start();n.stop(t+.08)}},toggle(){db.sound=db.sound===false;save();if(db.sound)unlock();else stop()},
 digit(){if(active){active.last=audio.currentTime;play(active,...kits[active.theme],.17)}}}
})()
function creditsDialog(prev=pause){
 dialog(msg(42),prev)
 info('<p>'+msg(71)+'</p>')
 for(const cc of ['CC BY 4.0','CC0 1.0']){
  const list=soundCredits.filter(a=>a.licence===cc)
  info('<div class="attributions"><h3>'+cc+'</h3><a href="'+list[0].licenceURL+'">'+list[0].licenceURL+'</a>'+list.map(a=>'<p><b>'+a.auteur+'</b><br>'+a.titre+'<br><a href="'+a.source+'">'+a.source+'</a></p>').join('')+'</div>')
 }
 info('<div class="attributions"><h3>SIL OFL 1.1</h3><a href="https://scripts.sil.org/OFL">https://scripts.sil.org/OFL</a><p><b>Cormorant Garamond</b><br>Copyright 2015 the Cormorant Project Authors<br><a href="https://github.com/CatharsisFonts/Cormorant">https://github.com/CatharsisFonts/Cormorant</a></p></div>')
 add(msg(72),prev)
}

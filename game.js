const $=s=>document.querySelector(s), el=id=>$('#'+id), range=n=>Array.from({length:n},(_,i)=>i),digits=range(9).map(i=>i+1),ids=range(81)
const paths={
 wide:'M10 4a6.8 6.8 0 1 1 0 13.6A6.8 6.8 0 1 1 10 4M7 11h6m2.5 5 5 5',
 home:'M3 11 12 3 21 11V21H15V14H9V21H3Z',
 prefs:'M9 3 10 1.8H14L15 5 18 5 20.5 8 19 11 21.5 13 20 17 17 17 16 21 12 22 10 19 7 20 4 17 5 14 2 12 3 8 6 8 7 5Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 pause:'M9 6v12M15 6v12',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 undo:'M9 5 3 11 9 17M3 11H15Q21 11 21 17V19',erase:'M3 15 14 4Q15 3 16 4L21 9 10 20H7ZM8 10 15 17M9 20H21',
 note:'M4 16 17 3Q18 2 19 3L22 6 9 19 3 21ZM14 6 19 11M5 15 10 20M14 21H21',
 hint:'M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17ZM10 21H14M12 16V11L10 9M12 11 14 9',
 maple:'M12 1 14 8 18 4 17 11 23 9 19 14 21 15 14 17 16 20 12 18 8 20 10 17 3 15 5 14 1 9 7 11 6 4 10 8Z M12 17V23',
 leaf:'M4 17Q0 5 13 5Q19 5 21 2Q23 22 6 19M3 22 15 10',
 down:'M5 9 12 16 19 9',heart:'M12 21C-8 9 7-2 12 7 17-2 32 9 12 21Z',close:'M6 6 18 18M6 18 18 6',check:'M4 12 9 17 20 6',
 tap:'M9 12V5a1.6 1.6 0 0 1 3.2 0v6Q20 9 20 15L18 21H10L4 13Q4 10 9 14M5 7A6 6 0 0 1 16 3'}
function icon(k,fill=k==='maple'){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3:k==='maple'?1:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
let db={stats:range(4).map(()=>({n:0,total:0,best:0,run:0})),garden:0,errors:true,limit:false,clock:true,showHud:true,vibration:true,motion:true,reverse:false,day:0,streak:0,tutorial:1,slot:'normal',seen:[[],[],[],[]]}
restoreLocal(db)
languageInit(db)
db.limit=false;delete db.chime;delete db.auto
let game=db[db.slot],screen='',running=false,last=0,toast='',toastId
const levels=()=>msg(0),total=()=>db.stats.reduce((a,s)=>a+s.n,0)
if(db.material==null){
 if(db.normal||db.daily){db.material=db.framed?db.garden+4:8;db.garden+=4}
 else db.material=0
}
catalog.restore()
function art(g,mini=false){return catalogAsset('papier_'+g.asset+(mini?'_mini.webp':(g.id==='engawa'||g.id==='onsen'||g.id==='kodama'||g.id==='inari'||g.id==='kabira')&&!peinture?'_entier.webp':'_fond.webp'))}
function today(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function save(){try{storeLocal(db)}catch{el('tip').textContent=msg(3)}}
const fmt=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')
function tick(){if(!running)return;let now=performance.now();if(!el("opening"))game.ms+=Math.min(5000,now-last);last=now;el("time").innerHTML=db.clock?fmt(game.ms):icon("clock")}
// L'heure s'affiche chaque seconde, mais la partie n'est réécrite que toutes les quinze secondes : chaque coup l'enregistre déjà.
let battement=0
setInterval(()=>{if(running){tick();if(++battement%15===0)save()}},1000)
const units=range(27).map(u=>range(9).map(j=>u<9?9*u+j:u<18?9*j+u-9:27*Math.floor((u-18)/3)+3*(u%3)+9*Math.floor(j/3)+j%3)),groups=ids.map(i=>units.filter(u=>u.includes(i))),peers=groups.map(us=>new Set(us.flat()))
// La grille suivante : jamais vue, et à peine plus difficile que ce qui vient d'être réussi.
function prochaine(l){
 const vues=new Set(db.seen[l]),[dedans,...o]=ordreGrilles[l]
 let reste=o.slice(0,dedans).map((i,r)=>[i,r]).filter(x=>!vues.has(x[0]))
 if(!reste.length)reste=o.slice(dedans).map((i,r)=>[i,r]).filter(x=>!vues.has(x[0]))
 if(!reste.length){db.seen[l]=[];return prochaine(l)}
 const vise=(db.aisance??=aisances())[l]*dedans
 reste.sort((a,b)=>Math.abs(a[1]-vise)-Math.abs(b[1]-vise))
 const i=reste[Math.floor(Math.random()*Math.min(reste.length,90))][0]
 db.seen[l].push(i);return i
}
// Un joueur déjà expérimenté ne repart pas de zéro.
const aisances=()=>db.stats.map(s=>Math.min(.6,.04+.03*s.n))
// Réussir sans aide fait avancer, buter fait reculer un peu. Le niveau choisi reste toujours celui du joueur.
function ajuster(g){
 const a=db.aisance??=aisances(),pas=g.hints===0&&g.errors<=2?.035:g.hints>3||g.errors>5?-.05:.015
 a[g.l]=Math.round(1000*Math.max(0,Math.min(1,a[g.l]+pas)))/1000
}
function start(l,daily=false,index){
 reactions.reset()
 db.slot=daily?'daily':'normal'
 if(index==null){
 if(daily)index=(today()*173+81)%500
 else index=prochaine(l)}
 clearTimeout(toastId);toast='';let raw=bank[l][index],base=raw.slice(0,81)
 game=db[db.slot]={l,index,day:daily?today():0,base,answer:raw.slice(81),v:[...base].map(Number),notes:ids.map(()=>0),solo:soloMode(),history:[],sel:-1,key:0,pencil:false,errors:0,hints:0,ms:0}
 resume()
}
function resume(){
 const fromMenu=document.body.classList.contains("accueil")
 document.getElementById('overlay').inert=false;document.body.classList.remove('accueil')
 document.getElementById('overlay').inert=false;document.body.classList.remove('reveal','bare');el('overlay').hidden=true;el('world').inert=false;$('main').inert=false;screen=''
 if(!game||game.won)return home()
 
 running=true;last=performance.now();tick();draw();save()
 if(fromMenu)applyGarden()
}
function notify(msg,duree=5100){toast=msg;clearTimeout(toastId);toastId=setTimeout(()=>{toast='';tip()},duree);tip()}
let tipId;function tip(){clearTimeout(tipId);tipId=setTimeout(()=>{if(!toast)el('tip').innerHTML=''},3500);let t=db.tutorial===3&&!aid(8)?0:db.tutorial;el('tip').innerHTML=toast||(t?icon(['','tap','note','hint'][t])+['',db.reverse?msg(4):msg(5),msg(6),msg(7)][t]:'')}
el('tip').onclick=e=>{const lien=e.target.closest('.tipLecon');if(lien){leconEnPartie(+lien.dataset.k);return}toast='';db.tutorial=0;tip();save()}

function select(i){
 if(game.sel!==i&&!+game.base[i]&&!(db.reverse&&game.key))buzz(6)
 game.sel=i
 if(db.tutorial===1)db.tutorial=2
 if(db.reverse&&game.key&&!keys[game.key-1].disabled&&!+game.base[i])enter(game.key)
 else{draw();save()}
}
function number(n){
 if(keys[n-1]?.disabled)return
 if(db.reverse){game.key=game.key===n?0:n;draw();save()}
 else if(game.sel<0||+game.base[game.sel])notify(msg(8))
 else enter(n)
}
function record(){effacerPiste();let g=game;g.history.push([g.sel,g.v.slice(),g.notes.slice()]);if(g.history.length>300)g.history.shift()}
// One wave per move, including intersections of two or three solved units.
let completionWave=null
function anim(){return !reduced()}
// Sur Android, regrouper les événements d’une même saisie en un geste.
let hapticPending=null
function buzz(pattern){
 if(!db.vibration)return
 const native=window.SorajiTouch
 if(!native){try{navigator.vibrate?.(pattern)}catch{};return}
 const kind=Array.isArray(pattern)?(pattern[0]===22?2:3):pattern===6?0:pattern===28?3:1
 if(hapticPending===null)Promise.resolve().then(()=>{
  const type=hapticPending;hapticPending=null
  if(db.vibration&&!document.hidden)native.pulse(type)
 })
 hapticPending=kind
}
function stamp(i){if(!anim())return;const el=cells[i],t=el.textContent;
 if(!t||el.querySelector('.stamp'))return;el.querySelector('.figure')?.classList.add('stamp')}
function shake(i){if(anim())cells[i].animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},
 {transform:'translateX(4px)'},{transform:'translateX(-2px)'},{transform:'translateX(0)'}],{duration:260})}
function digitDone(d){
 if(!keys[d-1].disabled)return
 if(game.key===d)game.key=0
 buzz(28)
 if(anim())keys[d-1].animate([{transform:'scale(1)'},{transform:'scale(1.18) rotate(-4deg)',filter:'brightness(1.12)'},
  {transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1.2)'})
}
function clearWave(){
 if(!completionWave)return
 clearTimeout(completionWave.timer)
 completionWave.animations.forEach(a=>a.cancel())
 completionWave=null
}
function celebrateUnit(g,i){
 const done=groups[i].filter(u=>aid(1)?u.every(j=>g.v[j]===+g.answer[j]):u.every(j=>g.v[j])&&new Set(u.map(j=>g.v[j])).size===9)
 const strong=done.length>1
 if(done.length)buzz(strong?[14,40,14,40,22]:[14,45,14])
 if(!anim())return
 reactions.move(i,done,g.v.join('')===g.answer)
 if(!done.length)return
 clearWave()
 const indices=new Set(),animations=[]
 if(done.includes(units[i/9|0])||done.includes(units[9+i%9])){
  for(const vertical of [false,true]){
   if(!done.includes(vertical?units[9+i%9]:units[i/9|0]))continue
   for(let j=0;j<(strong?6:3);j++){
    const leaf=document.createElement('i')
    leaf.className='airleaf'
    const d=(vertical?i%9:i/9|0)*100/9+(j%2?1:9)
    leaf.style[vertical?'left':'top']=d+'%'
    leaf.style[vertical?'top':'left']='0%'
    el('grid').appendChild(leaf)
    const f=vertical?'top':'left'
    const a=leaf.animate([{[f]:'0%',opacity:0,transform:'rotate(0deg)'},{opacity:.8,offset:.21},{[f]:'98%',opacity:0,transform:'rotate(315deg)'}],{duration:760,delay:j*56,easing:'ease-out'})
    a.onfinish=a.oncancel=()=>leaf.remove()
   }
  }
 }
 done.forEach(u=>u.forEach((j,k)=>{if(indices.has(j))return;indices.add(j)
  animations.push(cells[j].animate([
   {backgroundColor:'rgba(255,226,130,0)',boxShadow:'inset 0 0 0 0 rgba(214,160,40,0)'},
   {backgroundColor:'rgba(255,214,110,.9)',boxShadow:'inset 0 0 0 3px rgba(214,160,40,.75)',offset:.35},
   {backgroundColor:'rgba(255,226,130,0)',boxShadow:'inset 0 0 0 0 rgba(214,160,40,0)'}
  ],{duration:760,delay:k*45,easing:'ease-out'}))}))
 completionWave={g,indices,animations,timer:setTimeout(clearWave,1180)}
}
// Dire pourquoi ça ne va pas, en montrant le chiffre qui gêne, sans donner la réponse.
let gene=0
function expliquer(i,n){
 const j=[...peers[i]].find(j=>game.v[j]===n)
 clearTimeout(gene);cells.forEach(c=>c.classList.remove('gene'))
 if(j===undefined)return notify(dit('unsure',{d:n}),6500)
 cells[j].classList.add('gene');gene=setTimeout(()=>cells[j].classList.remove('gene'),3200)
 notify(dit('conflict',{i:dit('iZ').split(';')[raison.B(i)===raison.B(j)?0:raison.L(i)===raison.L(j)?1:2],d:n}),4500)
}
function enter(n,hint=false){
 let g=game,i=g.sel
 if(i<0||+g.base[i])return
 if(n&&g.pencil&&!hint){
  if(g.v[i])return notify(msg(9))
  record();g.notes[i]^=1<<n
  draw();save();return
 }
 if(g.v[i]===n&&(!g.notes[i]||n))return
 if(completionWave?.indices.has(i))clearWave()
 record();g.v[i]=n;g.notes[i]=0
 if(n&&aid(4))for(const j of peers[i])g.notes[j] &= ~(1<<n)
 if(n)soundscape.digit()
 if(n&&n!==+g.answer[i])g.errors++
 draw();save()
 if(n&&g.v[i]===n){
  if(!aid(1)||n===+g.answer[i]){stamp(i);buzz(12);digitDone(n);celebrateUnit(g,i)}
  else{shake(i);buzz([22,45,22]);expliquer(i,n)}
 }
 if(g.v.join('')===g.answer)return win()
 if(g.v.every(Boolean))notify(aid(1)?msg(10):aidText(11))
}
// Un indice se demande en trois touches : où regarder, pourquoi, puis la réponse. Il ne compte qu'une fois.
let piste=null
function effacerPiste(){if(piste)cells.forEach(c=>delete c.dataset.aide);piste=null}
function marquerPiste(l,nom){l.forEach(i=>cells[i].dataset.aide=nom)}
function chercherPiste(g){
 const S=raison.etat(g.v.join('')),nu=raison.etat(g.v.join(''))
 // D'abord ce qui se voit avec les seuls chiffres posés ; sinon, on dit que le coup vient des notes.
 const visible=m=>raison.motifs(m.k,nu,m.d).some(x=>x.c[0]===m.c[0]&&x.u===m.u)
 // Les notes du joueur comptent, sauf si elles ont perdu la bonne réponse.
 ids.forEach(i=>{const n=g.notes[i]>>1;if(!g.v[i]&&n&raison.bit(+g.answer[i]))S.c[i]&=n})
 for(const T of [nu,S])for(const k of [6,4,5,3]){const m=raison.motifs(k,T).find(x=>x.c[0]===g.sel);if(m)return {k,...m,S,selon:!visible({k,...m})}}
 for(const k of [6,4,5,3]){const m=raison.motifs(k,nu)[0];if(m)return {k,...m,S:nu}}
 const m=raison.coup(S,g.sel)
 return m&&{...m,S,selon:m.k<7}
}
function hint(){
 if(!aid(8))return
 game.solo=false
 const g=game;db.tutorial=0
 const faux=ids.find(i=>g.v[i]&&g.v[i]!==+g.answer[i])
 if(faux!=null){effacerPiste();g.sel=faux;g.hints++;notify(pistePos(faux,g)+msg(11));enter(+g.answer[faux],true);return}
 const cle=g.v.join('')+g.notes.join()
 if(!piste||piste.cle!==cle){
  const m=chercherPiste(g)
  effacerPiste()
  if(!m){const i=g.sel>=0&&!g.v[g.sel]?g.sel:ids.find(i=>!g.v[i]);g.sel=i;g.hints++;notify(pistePos(i,g)+msg(14));enter(+g.answer[i],true);return}
  g.hints++;piste={cle,m,pas:1}
  const zone=m.k<7&&m.k!==3?raison.Z[m.u]:ids.filter(i=>m.c.some(j=>raison.B(i)===raison.B(j)))
  marquerPiste(zone,'zone')
  notify('<span>'+(m.e?dit('hNone',{t:msg(73).split('|')[m.k]}):dit('hWhere'))+' <small>'+dit('hMore')+'</small></span>',14000)
  save();return
 }
 const m=piste.m
 if(piste.pas===1){
  piste.pas=2;let t
  if(m.e){marquerPiste(m.c,'motif');marquerPiste(m.e.map(x=>x[0]),'perd');t=dit('r'+(m.k===18?17:m.k),{d:m.d})}
  else{
   marquerPiste(m.c,'cle')
   if(m.k===3)t=dit(m.selon?'r3n':'r3')
   else{marquerPiste(raison.bloqueurs(m.S,m.u,m.d,m.c[0]).map(x=>x[0]),'motif');t=dit(m.selon?'onlyN':'only',{i:dit('iZ').split(';')[m.k===6?0:m.k===4?1:2],d:m.d})}
  }
  // Les techniques très rares gardent leur seule leçon, sans règle courte.
  if(!t)t=msg(73).split('|')[m.k]
  notify('<span>'+t+' <button type="button" class="tipLecon" data-k="'+m.k+'">'+dit('lesson')+' ›</button></span>',20000)
  return
 }
 const i=m.e?(g.sel>=0&&!g.v[g.sel]?g.sel:m.e[0][0]):m.c[0]
 effacerPiste();g.sel=i;notify(pistePos(i,g)+(m.e?msg(14):m.k===3?msg(12):msg(13)[m.k===6?2:m.k===4?0:1]));enter(+g.answer[i],true)
}
const pistePos=(i,g)=>msg(15)+(1+Math.floor(i/9))+' · '+msg(79)+(i%9+1)+' = '+g.answer[i]+' — '
// Aller voir la leçon et revenir à la partie, exactement où on l'a laissée.
function leconEnPartie(k){
 toast='';tip();running=false;save()
 dojo.lecon(k,()=>{resume();applyGarden();draw()})
}
function tool(k){let g=game
 if(k==='note'){g.pencil=!g.pencil;if(!g.pencil&&!db.astuce&&!db.reverse){db.astuce=1;notify(motJeu(6),6500)}if(db.tutorial)db.tutorial=3}
 if(k==='erase')return enter(0)
 if(k==='undo'){if(!g.history.length)return notify(msg(16));clearWave();[g.sel,g.v,g.notes]=g.history.pop()}
 if(k==='hint')return hint()
 draw();save()
}
function button(parent,fn){let b=document.createElement('button');b.onclick=fn;el(parent).append(b);return b}
const cells=ids.map(i=>button('grid',()=>select(i))),keys=digits.map(n=>button('keys',()=>number(n))),actions=['undo','erase','note','hint'],tools=actions.map(k=>button('tools',()=>tool(k)))
function syncHud(){
 const visible=db.showHud!==false, toggle=el('hudSwitch')
 document.body.classList.toggle('hudFolded',!visible)
 el('hudTop').inert=!visible
 toggle.setAttribute('aria-expanded',String(visible))
 toggle.title=visible?msg(17):msg(18)
 toggle.setAttribute('aria-label',toggle.title)
}
// Appui long sur un chiffre : une note, sans changer de mode.
keys.forEach((b,k)=>{
 let attente=0,fait=false
 const lacher=()=>clearTimeout(attente)
 b.addEventListener('pointerdown',()=>{fait=false;clearTimeout(attente);if(!running||db.reverse||game.pencil||game.sel<0||+game.base[game.sel]||game.v[game.sel])return
  attente=setTimeout(()=>{if(!running)return;fait=true;const g=game;g.pencil=true;enter(k+1);g.pencil=false;draw();save();buzz(12);if(!db.astuce)db.astuce=1},430)})
 for(const e of ['pointerup','pointercancel','pointerleave'])b.addEventListener(e,lacher)
 b.addEventListener('contextmenu',e=>e.preventDefault())
 b.addEventListener('click',e=>{if(fait){fait=false;e.stopImmediatePropagation();e.preventDefault()}},true)
})
el('hudSwitch').innerHTML=icon('down')
el('hudSwitch').onclick=()=>{
 if(!running||viewing)return
 db.showHud=!db.showHud
 syncHud()
 save()
}
syncHud()
function draw(){
 if(piste&&piste.cle!==game?.v.join('')+game?.notes.join())effacerPiste()

 syncHud()
 if(!game)return
 document.body.classList.toggle('annoter',!!game.pencil)
 if(completionWave&&completionWave.g!==game)clearWave()
 let g=game,s=g.sel,d=db.reverse&&g.key||g.v[s]

 $('.brand i').innerHTML=icon('maple')
 for(let [k,label] of Object.entries({home:msg(19),prefs:msg(20),pause:msg(21)})){el(k).innerHTML=icon(k);el(k).ariaLabel=label}
 el('wide').innerHTML=icon('wide');el('wide').ariaLabel=msg(22);el('time').ariaLabel=msg(23);el('season').innerHTML=icon('leaf')+'<span>'+catalog.title('gardens',catalog.garden())+'</span>';el('season').ariaLabel=msg(24)
 el('level').innerHTML=(g.day?msg(25):levels()[g.l])+icon('down')
 el('errors').hidden=!aid(1)
 tools[3].hidden=tools[3].disabled=!aid(8)
 el('errors').innerHTML=(db.limit?range(3).map(i=>icon('heart',i>=g.errors)).join(''):'<span>'+g.errors+'</span>')
 cells.forEach((b,i)=>{
 let v=g.v[i];b.className='cell'+(+g.base[i]?'':' mine')+(peers[s]?.has(i)?' peer':'')+(v&&d===v?' same':'')+(i===s?' active':'')+(v&&((aid(1)&&v!==+g.answer[i])||(aid(2)&&!+g.base[i]&&[...peers[i]].some(j=>j!==i&&g.v[j]===v)))?' bad':'')
 b.setAttribute('aria-invalid',String(b.classList.contains('bad')))
 b.ariaLabel=msg(15)+(1+Math.floor(i/9))+' '+msg(79)+(i%9+1)+' '+(v||msg(26))
 b.innerHTML=v?'<span class="figure">'+v+'</span>'+(b.classList.contains('bad')?'<i aria-hidden="true"></i>':''):(g.notes[i]?'<span class="pencil">'+digits.map(n=>'<span'+(n===d?' class="vif"':'')+'>'+((g.notes[i]>>n)&1?n:'')+'</span>').join('')+'</span>':'')})
 keys.forEach((b,i)=>{let n=i+1
 if(g.pencil){
  b.disabled=false
  b.className=db.reverse&&g.key===n?'chosen':''
  b.innerHTML='<span class="figure">'+n+'</span>'
  b.ariaLabel=msg(27)+' '+n
  return
 }
 let count=Math.max(0,9-g.v.filter((v,j)=>v===n&&(!aid(1)||+g.answer[j]===n)).length)
 b.disabled=aid(1)&&!count;b.className=b.disabled?'complete':db.reverse&&g.key===n?'chosen':'';b.innerHTML='<span class="figure">'+n+'</span><small>' +(count||(aid(1)?'✓':'0'))+'</small>';b.ariaLabel=n+msg(28)+count})
 tools.forEach((b,i)=>{b.innerHTML=painted[i]+msg(29)[i];b.className=i===2&&g.pencil?'chosen':''})
 tip()
}
let back=null
function dialog(title,close){
 tick();running=false;save();screen=title;back=close;el('overlay').hidden=false;el('world').inert=true;$('main').inert=true
 let a=$('article');a.innerHTML=title?'<h2>'+title+'</h2>':$('.brand').outerHTML
 if(close){let b=add(icon('close'),close,'close');b.ariaLabel=msg(30)}
 a.scrollTop=0
}
function add(label,fn,cls=''){let b=document.createElement('button');b.innerHTML=label;b.className=cls;b.onclick=fn;$('article').append(b);return b}
function info(html){$('article').insertAdjacentHTML('beforeend',html)}
function row(a,b){return '<span>'+a+'</span><span>'+b+'</span>'}
function playable(g){return g&&!g.won&&(!db.limit||g.errors<3)}
// Bouton retour d'Android : un écran en arrière. Répond « true » seulement sur l'accueil, pour quitter le jeu.
function retourAndroid(){
 if(el('opening'))return true
 try{
  if(running)pause()
  // En pause, la partie est déjà enregistrée : retour mène à l'accueil. La croix et « Reprendre » relancent.
  else if(back===resume)home()
  else if(back)back()
  else if(document.body.classList.contains('accueil'))return true
  else home()
 }catch{home()}
 return false
}
function home(){
 stopGardenMotion()
 document.body.classList.add('accueil')
 document.getElementById('overlay').inert=false;document.body.classList.remove('reveal','bare')
 dialog('',null)
 soundscape.sync()
 $('article .brand i').innerHTML='<img alt="" src="'+(typeof images==='undefined'?'mark.webp':images['mark.webp'])+'">'
 if(playable(db.normal))add(msg(31)+' · '+levels()[db.normal.l],()=>{game=db.normal;db.slot='normal';resume()},'primary')
 add(msg(32),()=>choose(home),playable(db.normal)?'':'primary')
 add(msg(33),()=>dojo.open(),'dojoEntry')
 const medallion=(key,label,action)=>add('<i aria-hidden="true"></i><span>'+label+'</span>',action,'medallion '+key)
 medallion('gardens',msg(34),()=>collection(home))
 medallion('records',msg(35),stats)
 medallion('settings',msg(20),()=>settings(home))
 if(document.body.classList.contains('salon'))applyGarden()
}
function choose(prev=home){
 dialog(msg(32),prev)
 levels().forEach((l,i)=>add('<span>'+l+(dojo.pret(i)?' <em class="pret">✓ '+motJeu(7)+'</em>':'')+'<small>'+motJeu(i)+'</small></span><span>'+(db.stats[i].best?fmt(db.stats[i].best):'')+'</span>',()=>{if(playable(db.normal)&&db.normal.history.length){
 dialog(msg(36),()=>choose(prev));add(msg(37)+' · '+l,()=>start(i),'primary');add(msg(38),()=>choose(prev))
 }else start(i)},'row niveau'))
 info('<small>'+motJeu(4)+(db.stats.some(s=>s.best)?'<br>'+msg(39):'')+'</small>')
}
function pause(){
 dialog(msg(21),resume);
 add(msg(45),resume,'primary')
 if(aid(16))add(aidText(10),checkGrid)
 add(row(aidText(0),profileName()+' ›'),()=>assistance(pause),'row')
 add(row(msg(40),db.sound===false?msg(41):icon('check')),()=>{soundscape.toggle();pause()},'row')
 add(msg(46),()=>restart(pause));add(msg(20),()=>settings(pause));add(msg(19),home)
}
function restart(prev){dialog(msg(47),prev);add(msg(46),()=>start(game.l,!!game.day,game.index),'primary');add(msg(38),prev)}
function lost(){dialog(msg(48));add(msg(49),()=>start(game.l,!!game.day,game.index),'primary');add(msg(19),home)}
function settings(prev){
 dialog(msg(20),prev)
 add(row(dataText(0),'›'),()=>dataMenu(prev),'row')
 add(row(msg(54),msg(55)+' ›'),()=>languageMenu(prev),'row languageButton')
 add(row(aidText(0),profileName()+' ›'),()=>assistance(()=>settings(prev)),'row')
 add(row(msg(40),db.sound===false?'—':icon('check')),()=>{soundscape.toggle();settings(prev)},'row')
 let opts={showHud:msg(50),clock:msg(52),vibration:msg(44),reverse:msg(53),motion:msg(43)}
 Object.entries(opts).forEach(([k,label])=>add(row(label,db[k]?icon('check'):'—'),()=>{db[k]=!db[k];save();applyGarden();draw();settings(prev)},'row'))
 add(row(msg(42),'›'),()=>creditsDialog(()=>settings(prev)),'row')
 info('<small>Soraji by AMAC · '+msg(56)+'</small>')
}
function stats(){
 dialog(msg(35),home)
 info('<p>'+total()+msg(57)+'</p>')
 db.stats.forEach((s,i)=>info('<p><b>'+levels()[i]+' · '+s.n+'</b><br><small>'+aidText(13)+' · '+(s.solo||0)+(s.solo?' · '+msg(58)+' '+fmt(s.soloBest):'')+'<br>'+msg(58)+' '+(s.n?fmt(s.best):'—')+' · '+msg(59)+' '+(s.n?fmt(s.total/s.n):'—')+'<br>'+msg(60)+' · '+(today()-s.day<=1?s.run:0)+'</small></p>'))
}
function collection(prev){tokonoma.open(prev)}
function win(){
 tick();running=false;game.won=true;ajuster(game);let s=db.stats[game.l],t=today()
 if(game.solo&&soloMode()&&!game.hints){s.solo=(s.solo||0)+1;s.soloBest=Math.min(s.soloBest||Infinity,game.ms)}
 s.n++;s.total+=game.ms;s.best=Math.min(s.best||Infinity,game.ms)
 if(s.day!==t){s.run=s.day===t-1?s.run+1:1;s.day=t}
 if(game.day&&db.day<game.day){db.streak=db.day===game.day-1?db.streak+1:1;db.day=game.day}
 save();el('world').inert=true;$('main').inert=true
 buzz([15,70,18,70,24,70,60])
 const moving=anim()
 if(moving){
  cells.forEach((c,i)=>c.animate([
   {backgroundColor:'rgba(255,226,130,0)'},{backgroundColor:'rgba(255,214,110,.8)'},{backgroundColor:'rgba(255,226,130,0)'}
  ],{duration:700,delay:((i/9|0)+i%9)*55}))
 }
 const finished=game
 const active=()=>game===finished&&!document.body.matches('.accueil,.training')
 const tap=document.createElement('button')
 tap.id='showResult';tap.ariaLabel=msg(65)
 let timer,reveal
 function results(){
  clearTimeout(timer);clearTimeout(reveal);tap.remove()
  if(!active())return
  if(!document.body.classList.contains('reveal'))kakemono.show()
  dialog(msg(65))
  info('<p>'+levels()[game.l]+' · '+fmt(game.ms)+'<br>'+game.errors+msg(66)+game.hints+msg(67)+'</p>')
  add(msg(32)+' · '+levels()[game.l],()=>start(game.l),'primary')
  add(motJeu(5),()=>choose(home))
  add(icon('wide')+msg(22),()=>{el('overlay').hidden=true;inspect()})
  add(msg(19),home)
 }
 function inspect(){
  back=results;tap.onclick=results;document.body.append(tap)
 }
 back=results
 reveal=setTimeout(()=>{
  if(!active())return
  kakemono.show();inspect()
  timer=setTimeout(results,moving?5000:1900)
 },moving?1580:0)
}
el('home').onclick=home;el('level').onclick=()=>choose(()=>resume());el('season').onclick=()=>collection(()=>resume());el('pause').onclick=pause;el('prefs').onclick=()=>settings(resume)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()})
window.addEventListener('pagehide',()=>{tick();save()})
window.onkeydown=e=>{
 if(el("opening"))return
 if(e.target===el('hudSwitch')&&(e.key==='Enter'||e.key===' '))return
 let k=e.key;if(viewing){if(k==='Escape')leaveView();return}if(!running){if(k==='Escape'&&back&&(!el('overlay').hidden||document.body.classList.contains('training')))back();return}
 if(k==='Escape'||k==='p')pause()
 if(/^[1-9]$/.test(k))number(+k)
 if(['Backspace','Delete','0'].includes(k))tool('erase')
 if(k==='n')tool('note')
 if(k==='z'&&e.ctrlKey)tool('undo')
 let offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[k]
 if(offset){e.preventDefault();game.sel=game.sel<0?0:(game.sel+offset+81)%81;draw();save()}
}
const painted=[
 '<path fill="#edc273" d="M17 3 3 15l14 11v-7q13-1 16 11 4-20-16-19Z"/>',
 '<path fill="#f3a295" d="m3 22 17-18q2-2 4 0l9 9-17 18H11Z"/><path fill="#fff1cd" d="m3 22 8-9 13 10-8 8H11Z"/><path d="M14 31h19"/>',
 '<path fill="#a64828" d="M14 21 29 3q4-3 5 2L19 25Z"/><path fill="#f5d384" d="m12 18 8 7 3-4-8-7Z"/><path fill="#fff3cd" d="M13 18Q6 17 6 25L2 31Q21 33 19 24Z"/><path fill="#42301e" d="m2 31 5-7 6 5Z"/>',
 '<path fill="#b34623" d="M12 6h12v24H12Z"/><rect x="7" y="8" width="22" height="20" rx="8" fill="#e86636"/><path d="M10 12h16M8 16h20M8 20h20M10 24h16M18 29v5M14 3h8"/><circle cx="18" cy="18" r="6" fill="#ffdc82"/><path d="M18 14v8m-3-4h6"/>'
].map(d=>'<svg aria-hidden="true" viewBox="0 0 36 36" stroke="#57321b" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" fill="none">'+d+'</svg>')
let viewing=false,pinch=0
function seeAll(){
 if(!running)return
 tick();running=false;viewing=true;save();back=leaveView
 document.body.classList.add('overview');$('main').inert=el('world').inert=true;el('viewbar').hidden=false
 el('return').textContent=msg(45)
 el('bare').textContent=msg(68)
}
function leaveView(){
 if(!viewing)return
 if(tokonoma.visite){tokonoma.sortir();return}
 viewing=false;document.getElementById('overlay').inert=false;document.body.classList.remove('overview','bare');el('viewbar').hidden=true;resume()
}
el('wide').onclick=seeAll;el('return').onclick=leaveView
el('bare').onclick=()=>el('bare').textContent=document.body.classList.toggle('bare')?msg(69):msg(68)
el('time').onclick=()=>{db.clock=!db.clock;tick();save()}

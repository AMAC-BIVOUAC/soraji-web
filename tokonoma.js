// Le menu « tokonoma » : une alcôve, un seul rouleau à la fois, puis l'étagère des plateaux.
const tokonoma=(()=>{
 const mots={
  fr:['Décors','Plateaux','Touche le rouleau pour entrer','Choisir','Jouer','Jouer ici','Ton décor actuel','Ton plateau actuel','Retour au rouleau','Montrer ou cacher le plateau','Voir le jardin en entier','Entrer dans le jardin'],
  en:['Gardens','Boards','Touch the scroll to step inside','Choose','Play','Play here','Your current garden','Your current board','Back to the scroll','Show or hide the board','See the whole garden','Step into the garden'],
  es:['Jardines','Tableros','Toca el rollo para entrar','Elegir','Jugar','Jugar aquí','Tu jardín actual','Tu tablero actual','Volver al rollo','Mostrar u ocultar el tablero','Ver todo el jardín','Entrar en el jardín'],
  it:['Giardini','Tavole','Tocca il rotolo per entrare','Scegli','Gioca','Gioca qui','Il tuo giardino attuale','La tua tavola attuale','Torna al rotolo','Mostra o nascondi la tavola','Vedi tutto il giardino','Entra nel giardino'],
  de:['Gärten','Bretter','Tippe auf das Rollbild, um einzutreten','Wählen','Spielen','Hier spielen','Dein aktueller Garten','Dein aktuelles Brett','Zurück zum Rollbild','Brett ein- oder ausblenden','Ganzen Garten sehen','Den Garten betreten'],
  pt:['Jardins','Tabuleiros','Toca no rolo para entrar','Escolher','Jogar','Jogar aqui','O teu jardim atual','O teu tabuleiro atual','Voltar ao rolo','Mostrar ou ocultar o tabuleiro','Ver o jardim inteiro','Entrar no jardim'],
  ru:['Сады','Доски','Коснитесь свитка, чтобы войти','Выбрать','Играть','Играть здесь','Ваш текущий сад','Ваша текущая доска','Назад к свитку','Показать или скрыть доску','Увидеть весь сад','Войти в сад']
 }
 const mot=i=>(mots[db.lang]||mots.fr)[i]
 // L'étoffe de chaque rouleau reprend une couleur de son jardin.
 const etoffes={glycines:'#5a4a70',ginkgo:'#6d5423',cascade:'#2c5450',pagode:'#28345c',erables:'#7a3422',sakura:'#74394c',bambous:'#3b5533',neige:'#475d74',engawa:'#4a3427',onsen:'#23404f',kodama:'#1d2f45',inari:'#1f4a34',kabira:'#0f5f73'}
 const trait=(d,w=2)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 const ICI={retour:trait('M15 5l-7 7 7 7'),grille:trait('M4.5 3.5h15a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17',1.8),entier:trait('M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',1.9),croix:trait('M6 6l12 12M18 6L6 18',1.9),coche:trait('M5 12.5l4.5 4.5L19 7.5',2.4)}
 const root=document.createElement('div')
 root.id='tokonoma';root.hidden=true
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true')
 document.body.append(root)
 for(const [k,f] of [['ombre','ombre_bambou.webp'],['bois','bois_sombre.webp']])root.style.setProperty('--'+k,'url("'+new URL(catalogAsset(f),document.baseURI)+'")')
 const q=s=>root.querySelector(s)
 let P=0,T=0,B=0,C=0,cy=0,lot=0,session=0,demi=false,prev=null,onglet=0,rang=0,serie='jardin',plateau=null,occupe=false,visite=false,choisi=null,avant=null,minuteur=0
 let carte=false
 const jardins=()=>catalog.groups('gardens').flatMap(p=>catalog.entries('gardens',p.id))
 const cadres=()=>catalog.groups('frames').flatMap(p=>catalog.entries('frames',p.id))
 const image=g=>g.pack==='original'?catalogAsset('rouleau_'+g.asset+'.webp'):art(g)
 const nom=(kind,x,plus='')=>'<b lang="ja-Latn">'+(x.jp||catalog.title(kind,x))+'</b><span>'+(x.jp?catalog.title(kind,x):'')+plus+'</span>'
 const coche=(oui,i)=>oui?'<i class="tkCoche" role="img" aria-label="'+mot(i)+'">'+ICI.coche+'</i>':''
 const lignes=(()=>{let fin='',fort='';for(let i=1;i<9;i++){const d='M'+i*10+' 0V90M0 '+i*10+'H90';i%3?fin+=d:fort+=d}return '<svg class="tkLignes" aria-hidden="true" viewBox="0 0 90 90" preserveAspectRatio="none" fill="none" stroke="currentColor"><path stroke-width=".9" opacity=".55" d="'+fin+'"/><path stroke-width="1.8" d="'+fort+'"/></svg>'})()
 const gardes=new Map()
 function planche(frame,taille,grille=true){
  if(!grille&&gardes.has(frame.key))return gardes.get(frame.key)
  const box=document.createElement('div'),c=document.createElement('canvas')
  box.className='tkPlateau';box.style.color=frame.ink||inks[frame.profile??8]
  c.width=c.height=taille;box.append(c);paintBoard(c,frame)
  if(grille)box.insertAdjacentHTML('beforeend',lignes)
  if(!grille)gardes.set(frame.key,box)
  return box
 }
 function construire(){
  root.setAttribute('aria-label',msg(61))
  root.innerHTML='<div id="tkMur"><i id="tkOmbre"></i></div>'
   +'<nav id="tkHaut"><div role="tablist"><button role="tab" data-o="0">'+mot(0)+'</button><button role="tab" data-o="1">'+mot(1)+'</button></div><button id="tkFermer" aria-label="'+msg(30)+'">'+ICI.croix+'</button></nav>'
   +'<section id="tkDecors"><div id="tkPiste"></div><div id="tkInfo"><h2 aria-live="polite"></h2><p></p><button class="tkRouge"></button><div id="tkPoints"></div></div></section>'
   +'<section id="tkPlateaux" hidden><div id="tkSeries"></div><div id="tkScene"></div><i class="tkBois" id="tkTablette"></i><div id="tkFiche"><div><h2 aria-live="polite"></h2><p></p></div><button class="tkRouge"></button></div><div id="tkRangee"></div></section>'
   +'<div id="tkVisite" hidden><button class="tkRond" id="tkRetour" aria-label="'+mot(8)+'">'+ICI.retour+'</button><div><button class="tkRond" id="tkEntier" aria-label="'+mot(10)+'">'+ICI.entier+'</button><button class="tkRond" id="tkGrille" aria-label="'+mot(9)+'">'+ICI.grille+'</button></div><h2></h2><button class="tkRouge" id="tkJouer">'+mot(5)+'</button></div>'
  root.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>montrer(+b.dataset.o))
  q('#tkFermer').onclick=fermer
  const piste=q('#tkPiste'),points=q('#tkPoints')
  decrire();carte=rouleaux.pret();root.classList.toggle('carte',carte)
  if(carte)q('#tkMur').after(rouleaux.toile)
  if(carte){
   // Un seul bouton pour le rouleau qu'on regarde ; les titres sont tous posés d'avance, seul leur voile change.
   piste.innerHTML='<div class="tkPage ici"><button class="tkRouleau" tabindex="0"></button></div>'
   piste.firstChild.firstChild.onclick=()=>{if(rouleaux.touche)entrer()}
   const h=q('#tkInfo h2');h.className='tkLu'
   h.insertAdjacentHTML('afterend','<div id="tkTitres" aria-hidden="true">'+jardins().map(()=>'<div></div>').join('')+'</div>')
   rouleaux.brancher(piste);rouleaux.caler(rang)
  }
  jardins().forEach((g,i)=>{
   if(carte){const p=document.createElement('button');p.setAttribute('aria-label',(g.jp?g.jp+', ':'')+catalog.title('gardens',g));p.onclick=()=>aller(i);points.append(p);return}
   const page=document.createElement('div');page.className='tkPage'
   page.innerHTML='<button class="tkRouleau"><span class="tkToile"><svg class="tkFil" aria-hidden="true" viewBox="0 0 100 42" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M22 42L50 2L78 42" fill="none" stroke="#6b2a20" stroke-width="1.8"/></svg><i class="tkClou"></i><i class="tkMonture"><i></i><i></i><i></i><i></i></i><i class="tkBarre"></i><i class="tkPeinture"></i><i class="tkLisere"></i></span><i class="tkPoids"></i></button>'
   const r=page.firstChild,vue=r.querySelector('.tkPeinture'),ap=typeof apercus!=='undefined'&&g.pack==='original'&&apercus[g.asset]
   r.style.setProperty('--etoffe',etoffes[g.id]||'#3f5a52')
   if(ap)vue.style.backgroundImage='url(data:image/webp;base64,'+ap+')'
   if(nettes.get(g.key)?.pret)vue.append(nettes.get(g.key))
   r.setAttribute('aria-label',(g.jp?g.jp+', ':'')+catalog.title('gardens',g)+'. '+mot(11))
   r.onclick=()=>{if(i!==rang)aller(i);else entrer()}
   piste.append(page)
   const p=document.createElement('button');p.setAttribute('aria-label',(g.jp?g.jp+', ':'')+catalog.title('gardens',g));p.onclick=()=>aller(i);points.append(p)
  })
  if(carte)points.insertAdjacentHTML('beforeend','<i></i>')
  if(!carte)piste.addEventListener('scroll',()=>{
   const n=Math.max(0,Math.min(jardins().length-1,Math.round(piste.scrollLeft/piste.clientWidth)))
   if(n!==rang&&!occupe&&!vol){rang=n;nommer(true);peindre()}
  },{passive:true})
  q('#tkInfo .tkRouge').onclick=()=>{
   lancer()
  }
  q('#tkFiche .tkRouge').onclick=()=>{
   lancer()
  }
  q('#tkRetour').onclick=sortir
  q('#tkJouer').onclick=()=>{retenir();jouer()}
  q('#tkGrille').onclick=()=>{const nu=document.body.classList.toggle('bare');q('#tkGrille').setAttribute('aria-pressed',String(!nu))}
  q('#tkEntier').onclick=()=>syncCamera.entier()
 }
 // Un toucher suffit : le décor et le plateau qu'on regarde, et la partie commence.
 function lancer(){
  if(occupe||vol)return
  if(carte){rang=rouleaux.cible;rouleaux.caler(rang)}
  catalog.select(jardins()[rang],plateau||catalog.frame());retenir();jouer()
 }
 // Le choix est enregistré tout de suite ; la partie, elle, n'est jamais touchée.
 function retenir(){choisi=[catalog.garden(),catalog.frame()];save();buzz(6)}
 function nommer(anime){
  const g=jardins()[rang],actuel=g.key===catalog.garden().key,info=q('#tkInfo')
  if(carte){
   const ici=catalog.garden().key,cle=ici+db.lang,tt=q('#tkTitres')
   if(tt.dataset.cle!==cle){tt.dataset.cle=cle;jardins().forEach((g,i)=>tt.children[i].innerHTML=nom('gardens',g,coche(g.key===ici,6)))}
   ;[...tt.children].forEach((x,i)=>x.classList.toggle('vu',i===rang))
   q('#tkPoints>i').style.transform='translateX('+rang*24+'px)'
   const b=info.querySelector('.tkRouge'),m=mot(4);if(b.textContent!==m)b.textContent=m
   const p=info.querySelector('p');if(p.textContent!==mot(2))p.textContent=mot(2)
   if(!anime)lire()
   return
  }
  info.querySelector('h2').innerHTML=nom('gardens',g,coche(actuel,6))
  info.querySelector('p').textContent=mot(2)
  const b=info.querySelector('.tkRouge');b.textContent=mot(4)
  root.querySelectorAll('#tkPoints button').forEach((p,i)=>i===rang?p.setAttribute('aria-current','true'):p.removeAttribute('aria-current'))
  root.querySelectorAll('.tkRouleau').forEach((r,i)=>r.tabIndex=i===rang?0:-1)
  if(anime&&!reduced())info.querySelector('h2').animate([{opacity:.35},{opacity:1}],{duration:160,easing:'ease-out'})
 }
 // Ce que lit le lecteur d'écran, une fois le mouvement fini.
 function lire(){
  if(!carte||root.hidden)return
  const g=jardins()[rang];q('#tkInfo h2').innerHTML=nom('gardens',g,g.key===catalog.garden().key?', '+mot(6):'')
  q('.tkRouleau').setAttribute('aria-label',(g.jp?g.jp+', ':'')+catalog.title('gardens',g)+'. '+mot(11))
  root.querySelectorAll('#tkPoints button').forEach((p,i)=>i===rang?p.setAttribute('aria-current','true'):p.removeAttribute('aria-current'))
 }
 const bambou=v=>q('#tkOmbre')?.getAnimations().forEach(a=>v?a.play():a.pause())
 function aller(i,sec){
  if(carte){
   if(occupe||vol)return
   i=Math.max(0,Math.min(jardins().length-1,i));bambou(false)
   rouleaux.aller(i,sec||reduced());if(sec||reduced()){rang=i;nommer();bambou(true)}return
  }
  const piste=q('#tkPiste');i=Math.max(0,Math.min(jardins().length-1,i))
  piste.scrollTo({left:i*piste.clientWidth,behavior:sec||reduced()?'instant':'smooth'})
  if(sec){rang=i;nommer()}
 }
 // Tailles : le jardin entier est carré ; l'étoffe prend la hauteur qui reste.
 const BORD=14,FIL=42,HAUT=9,POIDS=16
 document.fonts?.load('600 20px Titre','AŌ').catch(()=>{})
 const decrire=()=>rouleaux.decrire(jardins().map(g=>({url:image(g),mini:typeof apercus!=='undefined'&&apercus[g.asset],couleur:etoffes[g.id]||'#3f5a52'})))
 // Sur l'accueil, une fois l'ouverture finie, les rouleaux se préparent un par un.
 setTimeout(function avance(){
  if(rouleaux.complet)return
  if(root.hidden&&document.body.classList.contains('accueil')&&!el('opening')&&!document.hidden){
   decrire();if(!rouleaux.pret())return
   const l=jardins();rouleaux.etat.rang=Math.max(0,l.findIndex(g=>g.key===catalog.garden().key));rouleaux.charger();return
  }
  setTimeout(avance,700)
 },1500)
 function mesurer(){
  if(root.hidden||visite)return
  const piste=q('#tkPiste');if(!piste?.clientHeight)return
  const h=piste.clientHeight,W=innerWidth,H=innerHeight,p=Math.round(Math.max(120,Math.min(piste.clientWidth-2*BORD-36,h-FIL-8-HAUT-POIDS-16-58)))
  const reste=Math.max(58,Math.min(p*.62,h-FIL-8-HAUT-POIDS-16-p))
  P=p;T=Math.round(reste*.44);B=Math.round(reste*.56)
  C=Math.round(Math.min(W*.9,H*.74));cy=Math.round(W<=H?H*.455:H*.5)
  for(const [k,v] of Object.entries({P,T,B}))root.style.setProperty('--'+k,v+'px')
  root.style.setProperty('--air',Math.max(0,(h-FIL-8-HAUT-P-T-B-POIDS-16)/2)+'px')
  if(!carte)piste.scrollTo({left:rang*piste.clientWidth,behavior:'instant'})
  if(carte){const b=piste.getBoundingClientRect(),a=parseFloat(root.style.getPropertyValue('--air'));rouleaux.placer({P,T,B,C,cy,change(n){if(root.hidden||occupe||vol)return;rang=n;nommer(true)},debut(){bambou(false)},repos(){if(root.hidden)return;lire();bambou(true)},x:b.left,l:piste.clientWidth,y:b.top+50+a})}
 }
 // La grande image de chaque jardin est gardée d'une ouverture à l'autre. En attendant, son aperçu est déjà là.
 const nettes=new Map(),pause=(n=0)=>new Promise(ok=>setTimeout(ok,n))
 async function peindre(){
  if(carte){rouleaux.etat.rang=rang;rouleaux.charger();return}
  const moi=++lot,l=jardins(),vues=[...root.querySelectorAll('.tkPeinture')]
  const une=async i=>{
   const g=l[i];let im=nettes.get(g.key)
   if(!im){im=new Image();im.draggable=false;im.alt='';im.decoding='async';im.src=image(g);nettes.set(g.key,im)}
   try{await im.decode()}catch{if(!im.naturalWidth){nettes.delete(g.key);return}}
   const v=vues[i];if(!v.isConnected||v.contains(im))return
   im.pret=true;v.append(im);if(!reduced())im.animate([{opacity:0},{opacity:1}],{duration:160})
  }
  // Celui qu'on regarde, puis ses voisins, puis le reste ; un nouveau glissement remet l'ordre à jour.
  const reste=l.map((_,i)=>i).sort((a,b)=>Math.abs(a-rang)-Math.abs(b-rang))
  await une(reste.shift())
  while(reste.length){if(moi!==lot||root.hidden)return;await Promise.all(reste.splice(0,2).map(une))}
 }
 function derouler(){
  if(reduced())return
  if(carte){rouleaux.animer('deroule',0,1,480,rouleaux.courbe(.3,0,.15,1));return}
  const r=root.querySelectorAll('.tkRouleau')[rang],o={duration:480,easing:'cubic-bezier(.3,0,.15,1)',fill:'backwards'}
  r.querySelector('.tkToile').animate([{clipPath:'inset(-60px -50px 100% -50px)'},{clipPath:'inset(-60px -50px -50px -50px)'}],o)
  r.querySelector('.tkPoids').animate([{transform:'translateY('+-(T+P+B)+'px)'},{transform:'none'}],o)
 }
 function montrer(n){
  if(occupe)return
  onglet=n;root.classList.toggle('etagere',!!n)
  q('#tkDecors').hidden=!!n;q('#tkPlateaux').hidden=!n
  root.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.o===n)))
  if(n){
   plateau??=catalog.frame();serie=plateau.serie||'jardin';series_()
  }else{nommer();mesurer()}
  const s=q(n?'#tkPlateaux':'#tkDecors');if(!reduced())s.animate([{opacity:0},{opacity:1}],{duration:260})
 }
 function series_(){
  const tous=cadres(),box=q('#tkSeries');box.replaceChildren()
  for(const x of series.filter(x=>tous.some(f=>(f.serie||'jardin')===x.id))){
   const b=document.createElement('button');b.innerHTML='<b lang="ja-Latn">'+x.jp+'</b><small>'+catalog.text(x.name)+'</small>'
   b.setAttribute('aria-pressed',String(x.id===serie))
   b.onclick=()=>{if(serie===x.id)return;serie=x.id;const l=tous.filter(f=>(f.serie||'jardin')===serie);plateau=l.find(f=>f.key===catalog.frame().key)||l[0];series_()}
   box.append(b)
  }
  const rangee=q('#tkRangee');rangee.replaceChildren()
  for(const f of tous.filter(f=>(f.serie||'jardin')===serie)){
   const b=document.createElement('button');b.dataset.key=f.key;b.append(planche(f,176,false));b.insertAdjacentHTML('beforeend','<b lang="ja-Latn">'+(f.jp||catalog.title('frames',f))+'</b>')
   b.setAttribute('aria-label',(f.jp?f.jp+', ':'')+catalog.title('frames',f))
   b.onclick=()=>{if(plateau===f)return;plateau=f;scene_();fiche();petits(true)};rangee.append(b)
  }
  scene_();fiche();petits()
 }
 function scene_(){
  const grand=planche(plateau,Math.min(1100,Math.round(400*Math.min(3,devicePixelRatio))));q('#tkScene').replaceChildren(grand)
  if(!reduced())grand.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'})
 }
 function fiche(){
  const f=q('#tkFiche'),actuel=plateau.key===catalog.frame().key
  f.querySelector('h2').innerHTML=nom('frames',plateau,coche(actuel,7));f.querySelector('p').textContent=catalog.text(plateau.sens)||''
  f.querySelector('.tkRouge').textContent=mot(4)
 }
 function petits(doux){
  const l=q('#tkRangee');let vu
  l.querySelectorAll('button').forEach(b=>{const oui=b.dataset.key===plateau.key;b.setAttribute('aria-pressed',String(oui));b.classList.toggle('actuel',b.dataset.key===catalog.frame().key);if(oui)vu=b})
  if(vu)l.scrollTo({left:vu.offsetLeft-(l.clientWidth-vu.offsetWidth)/2,behavior:doux&&!reduced()?'smooth':'instant'})
 }
 // Le rouleau s'approche ; l'image occupe alors exactement la place du jardin vivant.
 function envol(sens){
  if(carte){
   const o={duration:reduced()?0:sens>0?520:460,easing:'cubic-bezier(.45,0,.15,1)',fill:'both',direction:sens>0?'normal':'reverse'},a=[]
   rouleaux.etat.enVol=true;rouleaux.etat.rang=rang
   for(const x of ['#tkHaut','#tkInfo'])a.push(q(x).animate([{opacity:1},{opacity:0,offset:.5},{opacity:0}],o))
   a.push(q('#tkVisite').animate([{opacity:0},{opacity:0,offset:.5},{opacity:1}],o))
   const c=rouleaux.courbe(.45,0,.15,1),g=rouleaux.animer('vol',sens>0?0:1,sens>0?1:0,o.duration,sens>0?c:q=>1-c(1-q))
   return {fini:Promise.all([g,...a.map(x=>x.finished)]).catch(()=>{}),annuler(){a.forEach(x=>x.cancel());rouleaux.figer('vol',0)}}
  }
  const r=root.querySelectorAll('.tkRouleau')[rang],b=r.getBoundingClientRect(),x=b.left+BORD+P/2,y=b.top+HAUT+T+P/2
  r.style.transformOrigin=(BORD+P/2)+'px '+(HAUT+T+P/2)+'px'
  const pres='translate('+(innerWidth/2-x)+'px,'+(cy-y)+'px) scale('+C/P+')'
  const o={duration:reduced()?0:sens>0?520:460,easing:'cubic-bezier(.45,0,.15,1)',fill:'both',direction:sens>0?'normal':'reverse'}
  const a=[r.animate([{transform:'none'},{transform:pres}],o)]
  for(const x of ['#tkHaut','#tkInfo'])a.push(q(x).animate([{opacity:1},{opacity:0,offset:.5},{opacity:0}],o))
  a.push(q('#tkVisite').animate([{opacity:0},{opacity:0,offset:.5},{opacity:1}],o))
  return {fini:Promise.all(a.map(x=>x.finished)).catch(()=>{}),annuler(){a.forEach(x=>x.cancel())}}
 }
 // L'image peinte laisse la place au jardin qui bouge, et inversement.
 async function reveil(vif){
  if(carte)return rouleaux.animer('image',vif?1:0,vif?0:1,reduced()?0:vif?600:280,rouleaux.courbe(.42,0,.58,1))
  const l=[...root.querySelectorAll('.tkPage.ici .tkPeinture')],d=reduced()?0:vif?600:280
  await Promise.all(l.map(x=>x.animate([{opacity:vif?1:0},{opacity:vif?0:1}],{duration:d,easing:'ease-in-out',fill:'both'}).finished)).catch(()=>{})
 }
 const calmer=()=>carte?rouleaux.figer('image',1):root.querySelectorAll('.tkPeinture').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))
 const pret=()=>new Promise(ok=>{const t0=performance.now();(function voir(){world.style.visibility===''||performance.now()-t0>4000?ok():setTimeout(voir,40)})()})
 let vol=null
 async function entrer(){
  if(occupe||visite)return
  occupe=true;demi=false;buzz(6)
  const g=jardins()[rang],v=q('#tkVisite')
  if(carte){rang=rouleaux.cible;rouleaux.caler(rang)}else root.querySelectorAll('.tkPage').forEach((p,i)=>p.classList.toggle('ici',i===rang))
  v.hidden=false;v.querySelector('h2').innerHTML=nom('gardens',g);q('#tkGrille').setAttribute('aria-pressed','false')
  root.classList.add('vol');vol=envol(1)
  await vol.fini
  if(demi){occupe=false;return sortir()}
  // Rien de lourd pendant le mouvement : le jardin ne se charge qu'une fois le rouleau arrivé.
  avant=[catalog.garden(),catalog.frame()];catalog.select(g,plateau||avant[1])
  visite=true;viewing=true;world.style.opacity='0'
  document.body.classList.add('overview','bare');el('overlay').hidden=true
  await pause();syncCamera.poser()
  applyGarden();draw()
  if(!game){
   el('wood').insertAdjacentHTML('beforeend',lignes)
   const t=el('wood').lastChild,k=el('grid'),f=getComputedStyle(k).transform
   t.style.cssText='color:var(--line);inset:auto;left:'+k.offsetLeft+'px;top:'+k.offsetTop+'px;width:'+k.offsetWidth+'px;height:'+k.offsetHeight+'px'+(f==='none'?'':';transform:'+f)
  }
  await pret();await pause(reduced()?80:220)
  world.style.opacity='';root.classList.add('dehors');document.documentElement.classList.add('tkDehors')
  await reveil(true)
  occupe=false
  if(demi)return sortir()
  q('#tkRetour').focus({preventScroll:true,focusVisible:false})
 }
 async function sortir(){
  if(occupe){demi=true;return}
  if(!vol)return
  occupe=true
  if(visite){
   document.body.classList.add('bare')
   if(root.classList.contains('large')){syncCamera.entier(true);await pause(reduced()?0:700)}
   await reveil(false)
   root.classList.remove('dehors');document.documentElement.classList.remove('tkDehors')
   quitter();catalog.select(...avant);avant=null
   stopGardenMotion();el('overlay').hidden=false
  }
  vol.annuler();vol=envol(-1)
  await vol.fini;vol.annuler();vol=null;calmer()
  q('#tkVisite').hidden=true
  root.classList.remove('vol');rouleaux.etat.enVol=false;mesurer();occupe=false;nommer()
  root.querySelectorAll('.tkRouleau')[carte?0:rang].focus({preventScroll:true,focusVisible:false})
 }
 function quitter(){el('wood').querySelector('.tkLignes')?.remove();root.classList.remove('large');world.style.opacity='';visite=false;viewing=false;document.body.classList.remove('overview','bare')}
 function ranger(){
  if(carte){rouleaux.etat.enVol=false;for(const [k,v] of [['vol',0],['image',1],['deroule',1]])rouleaux.figer(k,v)}
  lot++;session++;vol?.annuler();vol=null;occupe=demi=false;avant=null
  root.classList.remove('vol','dehors','large','parti');root.hidden=true;soundscape.sync();root.replaceChildren();document.documentElement.classList.remove('tkMural','tkDehors');root.classList.remove('etagere')
 }
 // Le menu ne s'efface qu'une fois l'écran suivant prêt : pas de vide entre les deux.
 async function partir(suite,jardin,vivant){
  const moi=session
  occupe=true
  if(jardin&&!vivant){applyGarden();draw();await pret();await pause(reduced()?0:60)}
  document.documentElement.classList.toggle('tkMural',!!vivant);back=()=>{}
  root.classList.add('parti');suite()
  if(!reduced())await root.animate([{opacity:1},{opacity:0}],{duration:vivant?260:320,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{})
  if(vivant)await pause(420)
  // Le menu a pu être rouvert entre-temps : on ne range alors que l'ancien.
  if(moi!==session)return
  ranger();root.getAnimations().forEach(a=>a.cancel())
 }
 // Fermer rend l'écran d'où l'on vient, avec le décor et le plateau retenus.
 function fermer(){
  if(visite||vol){sortir();return}
  if(occupe)return
  save();partir(prev,prev!==home)
 }
 function jouer(){
  if(occupe)return
  const vivant=visite,p=prev
  if(p===home&&!playable(db.normal)&&!db.normal){if(vivant){quitter();stopGardenMotion()}save();partir(()=>{home();choose(home)});return}
  // Grille finie : on repart sur une nouvelle, au même niveau.
  const neuve=p===home&&!playable(db.normal)
  if(p===home&&!neuve){game=db.normal;db.slot='normal'}
  if(vivant)quitter()
  save();partir(neuve?()=>start(db.normal.l):resume,!neuve||vivant,vivant)
 }
 function ouvrir(p){
  if(!root.hidden){root.getAnimations().forEach(a=>a.cancel());ranger()}
  prev=p;plateau=null
  dialog(msg(61),fermer)
  // Le menu animé et le jardin se reposent pendant que l'alcôve est ouverte.
  document.body.classList.remove('accueil','quiet');stopGardenMotion();el('overlay').inert=true
  rang=Math.max(0,jardins().findIndex(g=>g.key===catalog.garden().key));onglet=0;visite=occupe=false
  construire();root.hidden=false
  root.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.o==='0')))
  nommer();mesurer();peindre();derouler()
  if(!reduced())root.animate([{opacity:0},{opacity:1}],{duration:180})
  q('.tkRouleau[tabindex="0"]').focus({preventScroll:true,focusVisible:false})
 }
 addEventListener('resize',()=>{clearTimeout(minuteur);minuteur=setTimeout(mesurer,120)})
 // Au retour dans l'application, le jardin caché derrière le mur reste au repos.
 document.addEventListener('visibilitychange',()=>{if(!root.hidden&&!visite&&!occupe)stopGardenMotion()})
 // Une simple visite ne devient jamais un choix, même si l'application est fermée à ce moment-là.
 addEventListener('pagehide',()=>{if(avant)catalog.select(...avant)},true)
 root.addEventListener('keydown',e=>{
  if(visite)return
  const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return
  e.preventDefault();e.stopPropagation()
  if(!onglet)aller((carte?rouleaux.cible:rang)+d)
  else{const l=cadres().filter(f=>(f.serie||'jardin')===serie),f=l[l.indexOf(plateau)+d];if(f){plateau=f;scene_();fiche();petits(true)}}
 })
 return {open:ouvrir,sortir,large(v){if(v!==root.classList.contains('large'))root.classList.toggle('large',v)},cote:()=>C,decale:()=>cy-innerHeight/2,get visite(){return visite}}
})()

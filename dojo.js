// Le dojo : on regarde, on fait ensemble, on fait seul, puis on y revient quelques jours plus tard.
// Une seule question à la fois, toujours au même endroit ; l'aide se retire quand on réussit et revient quand on bute.
const dojo=(()=>{
const root=document.createElement('section')
root.id='dojo';root.hidden=true;document.body.append(root)
root.style.setProperty('--room','url('+catalogAsset('dojo.webp')+')')
const R=raison,titres=()=>msg(73).split('|'),liste=c=>dit(c).split(';')
const pos=i=>msg(15)+(1+Math.floor(i/9))+' '+msg(79)+(1+i%9),labels=s=>[...s].join(' · ')
const $$=q=>root.querySelector(q),tous=q=>[...root.querySelectorAll(q)]
function script(k,e){
 const [grid,t,d,a,z,p,q,x]=e,nums=labels(p),n=a.length
 const unit=msg(76)[k%3]
 const orient=x==='L'?msg(77):msg(78),cross=x==='L'?msg(78):msg(77)
 const coords=[...new Set(a.map(i=>x==='L'?Math.floor(i/9)+1:i%9+1))].sort().join(', ')
 

 if(k<3)return msg(80,unit,d).split('|')
 if(k===3)return msg(81,d).split('|')
 if(k<7){
 const u=msg(82)[k-4]
 return msg(83,d,u).split('|')
 }
 if(k===7)return msg(84,d).split('|')
 if(k===8)return msg(85,d).split('|')
 if(k<15)return k%2?msg(86,n,nums,d).split('|'):msg(87,nums,n,d).split('|')
 if([15,16,22,23].includes(k)){
 let m=k===16?3:k===22?4:2
 if(k===23)return msg(88,d,orient,coords).split('|')
 return msg(89,d,orient,coords,m,cross).split('|')
 }
 if(k<=18)return msg(90,d).split('|')
 if(k<=20)return msg(91,d,k===19?msg(209):msg(210,d)).split('|')
 if(k===21)return msg(92,nums,x,d).split('|')
 if(k<=25)return msg(93,d,msg(k===24?211:212),msg(k===24?213:214)).split('|')
 if(k===26||k===29)return msg(94,pos(x[0]),d,k===26?msg(215):msg(216,d)).split('|')
 if(k===27)return msg(95,nums,labels(q),x,d).split('|')
 return msg(96,d,x).split('|')
}

// ---- Progression. Les sceaux gagnés avant cette version restent acquis.
const state=()=>{const d=db.dojo49??={seen:{},solved:{}};d.seen??={};d.solved??={};d.rev??={};d.fait??=[];d.tours??=[0,0,0,0];return d}
const gagnes=k=>new Set([...(state().solved[k]||[]),...(db.pilots?.[k]?.wins||[])]).size
const su=k=>gagnes(k)>=3
const etapes=[['b0','b1','b2','b3','k6','g0','g1','g2'],['k4','k5','k3','g3'],['n','k7','k8','k9','k10'],['k11','k15','k17','k18','k19','k21','k20'],['k12','k13','k14','k16','k22','k23','k24','k25','k26','k27','k28','k29']]
const tout=etapes.flat(),num=s=>+s.slice(1)
const fait=s=>s==='n'?!!state().notesLearned:s[0]==='b'?firstChapter.progress().cleared.includes(num(s)):s[0]==='g'?state().fait.includes(num(s)):su(num(s))
const titre=s=>s==='n'?noteGuide.w(0):s[0]==='b'?firstChapter.w(5+num(s)):s[0]==='g'?dit('grid',{n:petites[num(s)][1]}):titres()[num(s)]
const suivante=()=>tout.find(s=>!fait(s))
// Révisions espacées : demain, puis dans 3, 7, 16 et 35 jours.
const ecarts=[1,3,7,16,35]
function noter(k,reussi){
 const r=state().rev,n=reussi?Math.min(ecarts.length,(r[k]?.n??0)+(r[k]?1:0)):0
 r[k]={n,j:today()+ecarts[Math.min(n,ecarts.length-1)]}
}
const apprises=()=>etapes.flat().filter(s=>s[0]==='k'&&su(num(s))).map(num)
const dues=()=>apprises().filter(k=>(state().rev[k]?.j??0)<=today())
let retour=null,ouverte=-1,defil=0
function entrer(vers){retour=vers;root.hidden=false;el('overlay').inert=true;document.body.classList.add('training');document.body.classList.remove('accueil');soundscape.sync()}
function exit(){
 const r=retour;retour=null
 root.hidden=true;root.innerHTML='';document.body.classList.remove('training');el('overlay').inert=false
 if(r)r();else home()
}
function page(title,prev,content,cls=''){
 back=prev;root.className=cls
 root.innerHTML='<div class="room"></div><div class="dWrap"><div class="dBar"><button aria-label="'+msg(72)+'">‹</button><strong>'+title+'</strong><span></span></div>'+content+'</div>'
 root.querySelector('.dBar button').onclick=prev
}
function open(){entrer(null);ouverte=-1;defil=0;accueil()}
// ---- Accueil : une seule grande action, le reste se déplie.
function accueil(){
 const s=suivante(),d=dues(),su_=apprises(),noms=liste('stages')
 if(ouverte<0)ouverte=s?etapes.findIndex(e=>e.includes(s)):0
 let h=''
 if(d.length)h+='<button class="aGrand'+(s?' aDoux':'')+'" data-rev><b>'+dit('rev')+'</b><small>'+dit('revSub')+'</small></button>'
 if(s)h='<button class="aGrand" data-s="'+s+'"><b>'+dit('cont')+'</b><small>'+titre(s)+' · '+dit('minutes',{n:s[0]==='g'?[3,5,8,10][num(s)]:s[0]==='b'?1:3})+'</small></button>'+h
 if(!d.length&&su_.length>1)h+='<button class="aGrand aDoux" data-rev><b>'+dit('mele')+'</b><small>'+dit('revSub')+'</small></button>'
 h+=etapes.map((e,i)=>{
  const n=e.filter(fait).length
  return '<details'+(i===ouverte?' open':'')+'><summary><i class="'+(n===e.length?'aSceau':'')+'">'+(n===e.length?'✓':i+1)+'</i><span>'+noms[i]+'<small>'+dit('learnt',{n,m:e.length})+'</small><u style="--p:'+n/e.length+'"></u></span></summary>'+
   e.map(s=>'<button class="aLigne'+(fait(s)?' aFait':s===suivante()?' aIci':'')+'" data-s="'+s+'"><span>'+titre(s)+'</span>'+(fait(s)?'<em aria-label="✓">✓</em>':s[0]==='k'&&gagnes(num(s))?'<em>'+gagnes(num(s))+'/3</em>':'<em>›</em>')+'</button>').join('')+'</details>'
 }).join('')
 page(msg(33),exit,'<div class="dPanel aAccueil">'+h+'</div>','accueilD')
 const p=$$('.aAccueil');p.scrollTop=defil
 tous('details').forEach((x,i)=>x.ontoggle=()=>{if(!x.open)return;ouverte=i;tous('details').forEach(y=>{if(y!==x)y.open=false})})
 tous('[data-s]').forEach(b=>b.onclick=()=>{defil=p.scrollTop;ouvrir(b.dataset.s)})
 if($$('[data-rev]'))$$('[data-rev]').onclick=()=>{defil=0;reviser()}
}
function revenir(){if(retour)return exit();ouverte=-1;defil=0;accueil()}
function ouvrir(s){
 if(s==='n')return noteGuide.run(root,page,revenir,()=>ouvrir('k7'),apprisNotes)
 const n=num(s)
 if(s[0]==='b')return firstChapter.run({root,page,index:n,leave:revenir,next:()=>n<3?ouvrir('b'+(n+1)):ouvrir('k6')})
 if(s[0]==='g')return grille(n)
 // Les notes ne sont demandées qu'aux techniques qui s'en servent.
 if(n>6&&!state().notesLearned)return noteGuide.run(root,page,revenir,()=>lecon(n),apprisNotes)
 lecon(n)
}
const apprisNotes=()=>{state().notesLearned=true;save()}
// ---- Le plateau du dojo
const simples=[3,4,5,6],unChiffre=[7,8,15,16,17,18,22,23,24,25,29]
const boites=[0,3,6,27,30,33,54,57,60]
function plateau(o){
 // o : S, marques{i:classe}, valeurs{i:n}, notes 'non'|d|'tout', perd[[i,m]], rayons[[i,j]], trace[], actives(fn), dit(i)
 const m=o.marques||{},perd=new Map(o.perd||[])
 const c=ids.map(i=>{
  const v=o.S.g[i],val=o.valeurs?.[i],n=o.S.c[i]
  let corps=v?v:val?'<b class="sPose">'+val+'</b>':''
  if(!v&&!val&&n&&o.notes!=='non'){
   if(typeof o.notes==='number')corps=n&R.bit(o.notes)?'<span class="sSeul'+(perd.has(i)?' sPerd':'')+'">'+o.notes+'</span>':''
   else corps='<span class="sNotes">'+digits.map(d=>'<i class="'+((perd.get(i)||0)&R.bit(d)?'sPerd':o.fort&&m[i]&&m[i]!=='sBon'&&n&o.fort&R.bit(d)?'sFort':'')+'">'+(n&R.bit(d)?d:'')+'</i>').join('')+'</span>'
  }
  const nom=pos(i)+' '+(v||val||(o.notes==='non'?msg(26):R.liste(n).join(' ')))
  return '<button class="sCase '+(m[i]||'')+(v?' sDonne':'')+'" data-i="'+i+'" aria-label="'+nom+'"'+(o.actif&&!v?'':' disabled')+'>'+corps+'</button>'
 }).join('')
 const xy=i=>(i%9*10+5)+' '+(Math.floor(i/9)*10+5)
 const traits=(o.rayons||[]).map(([a,b],j)=>'<path class="sRayon" pathLength="1" style="animation-delay:'+j*220+'ms" d="M'+xy(a)+'L'+xy(b)+'"/>').join('')+(o.trace?'<path class="sTrace" d="M'+o.trace.map(xy).join('L')+'"/>':'')
 return '<div class="dWood sBois"><div class="sPlateau">'+c+(traits?'<svg aria-hidden="true" viewBox="0 0 90 90">'+traits+'</svg>':'')+'</div></div>'
}
// Le bout d'un rayon : la dernière case de la zone que ce chiffre ferme.
const rayons=(S,u,d,cible)=>R.bloqueurs(S,u,d,cible).map(([j,v])=>[j,v.reduce((a,i)=>Math.abs(i%9-j%9)+Math.abs(R.L(i)-R.L(j))>Math.abs(a%9-j%9)+Math.abs(R.L(a)-R.L(j))?i:a)])
const zoneDe=(a,b)=>R.B(a)===R.B(b)?0:R.L(a)===R.L(b)?1:2
const dansZone=u=>liste('iZ')[u<9?1:u<18?2:0]
// Écran commun : consigne en haut, plateau au centre, réponses sous le pouce. Rien ne change de place.
function ecran({titre,quitter,point,total,mode,texte,sous='',plan,bas='',classe=''}){
 const pts=total?'<div class="sPoints" aria-hidden="true">'+range(total).map(i=>'<i class="'+(i<point?'plein':i===point?'ici':'')+'"></i>').join('')+'</div>':''
 page(titre,quitter,'<div class="sSeance"><div class="dPanel sTexte'+((texte+sous).replace(/<[^>]+>/g,'').length>105?' sLong':'')+'">'+pts+'<strong>'+mode+'</strong><div class="sDit" aria-live="polite">'+texte+(sous?'<small>'+sous+'</small>':'')+'</div></div>'+plan+'<div class="dPanel sBas">'+bas+'</div></div>','seance '+classe)
}
const bouton=(id,t,cls='')=>'<button data-b="'+id+'" class="'+cls+'">'+t+'</button>'
const clic=(id,f)=>{const b=$$('[data-b="'+id+'"]');if(b)b.onclick=f}
// ---- Exercices
function decoder(e){const S=R.etat(e[0]);for(let j=0;j<e[1].length;j+=4)S.c[parseInt(e[1].slice(j,j+2),36)-36]&=~parseInt(e[1].slice(j+2,j+4),36);return S}
// Pour les curiosités, le motif est montré : on calcule tout ce qu'il élimine.
function motifMontre(k,e){
 const S=R.etat(e[0]),d=+e[2],b=R.bit(d),a=e[3],z=e[4],x=e[7],a_=i=>S.c[i]&b
 let p,m
 const voitTout=l=>ids.filter(i=>a_(i)&&!l.includes(i)&&l.every(j=>R.voit(i,j)))
 if(k===12||k===14){m=[...e[5]].reduce((s,n)=>s|R.bit(+n),0);p=a.filter(i=>S.c[i]&~m).map(i=>[i,S.c[i]&~m])}
 else if(k===13){m=[...e[5]].reduce((s,n)=>s|R.bit(+n),0);p=ids.filter(i=>!a.includes(i)&&S.c[i]&m&&R.Z.some(u=>u.includes(i)&&a.every(j=>u.includes(j)))).map(i=>[i,S.c[i]&m])}
 else{
  let l
  if(k===16||k===22){const o=x==='L'?R.C:R.L,s=new Set(a.map(o));l=ids.filter(i=>a_(i)&&!a.includes(i)&&s.has(o(i)))}
  else if(k===23){const o=x==='L'?R.C:R.L,s=new Set(a.map(o));l=ids.filter(i=>a_(i)&&!a.includes(i)&&!z.includes(i)&&s.has(o(i))&&z.every(j=>R.B(i)===R.B(j)))}
  else if(k===24)l=ids.filter(i=>a_(i)&&!a.includes(i)&&!z.includes(i)&&a.some(j=>R.voit(i,j))&&z.some(j=>R.voit(i,j)))
  else if(k===25)l=a.filter(a_)
  else if(k===26||k===29)l=voitTout([x[0],x[x.length-1]])
  else if(k===27)l=voitTout([...a,...z].filter(a_))
  else l=[e[1]]
  if(!l.includes(e[1]))l.push(e[1])
  p=l.map(i=>[i,b])
 }
 return {S,d:unChiffre.includes(k)||k>22?d:0,inst:[{c:[...a],z,d:unChiffre.includes(k)||k>22?d:0,m,e:p,trace:Array.isArray(x)?x:null}]}
}
const montre=k=>!seances[k]
function exercice(k,j){
 if(montre(k))return {k,j,...motifMontre(k,lessons[k][j]),phase:'appliquer',choisi:0,sel:[],err:0,aide:0,brut:lessons[k][j]}
 // Sans notes à l'écran, seuls les chiffres visibles comptent : l'explication doit pouvoir se vérifier à l'œil.
 const e=seances[k][j],S=simples.includes(k)?R.etat(e[0]):decoder(e),d=e[2]
 return {k,j,S,d,inst:R.motifs(k,S,d),phase:'trouver',sel:[],err:0,aide:0}
}
const consigne=x=>{
 const k=x.k,d=x.d
 if(k===3)return [dit('c3'),'']
 if(simples.includes(k))return [dit('whereD',{d}),dit('c6',{u:liste('uZ')[[1,2,0][k-4]]})]
 return [dit('c'+k,{d}),'']
}
const regle=(x,m)=>{
 const k=x.k,d=m?.d||x.d
 if(k===3)return dit('r3')
 if(simples.includes(k))return dit('r6',{i:dansZone(m.u),d})
 if(montre(k)){const s=script(k,x.brut);return s[1]+' '+(k>22?'':s[2])}
 return dit('r'+(k===18?17:k),{d})
}
// Joue un exercice. fin(net) : net = trouvé sans aide.
function jouer(x,cadre,fin){
 const simple=simples.includes(x.k),montrer=montre(x.k)
 let message='',alerte={},rayon=[],toutes=false,attend=null,fini=null
 const motif=()=>x.choisi!=null?x.inst[x.choisi]:null
 const notes=()=>simple?'non':toutes?'tout':x.d&&unChiffre.includes(x.k)?x.d:'tout'
 function faute(t,m={},r=[]){x.err++;message=t;alerte=m;rayon=r;if(x.err===3&&!x.aide)x.aide=1;if(x.err>=5&&x.aide<2)x.aide=2;peindre()}
 function gagner(m,i,n){
  buzz(12);fini={m,i,n}
  const net=!x.aide&&x.err<=(simple||montrer?0:1)
  x.net=net;peindre()
 }
 function toucher(i){
  message='';alerte={};rayon=[]
  if(attend)attend=null
  const S=x.S
  if(x.phase==='trouver'&&simple){
   if(x.k===3){
    if(R.nb(S.c[i])===1){attend={i,d:R.liste(S.c[i])[0]};peindre();return}
    return faute(dit('many',{l:R.liste(S.c[i]).join(', ')}),{[i]:'sNon'})
   }
   const d=x.d,j=[...peers[i]].find(j=>S.g[j]===d)
   if(j!==undefined)return faute(dit('conflict',{i:liste('iZ')[zoneDe(i,j)],d}),{[i]:'sNon',[j]:'sBleu'},[[j,i]])
   const m=[6,4,5].flatMap(k=>R.uniques(S,k)).find(y=>y.c[0]===i&&y.d===d)
   if(m)return gagner(m,i,d)
   const u=[18+R.B(i),R.L(i),9+R.C(i)][[6,4,5].indexOf(x.k)],autres=Object.fromEntries(R.places(S,u,d).map(j=>[j,'sAussi']))
   return faute(dit('several',{i:dansZone(u),d}),{...autres,[i]:'sNon'})
  }
  if(x.phase==='trouver'){
   if(x.sel.includes(i)){x.sel=x.sel.filter(j=>j!==i);return peindre()}
   const s=[...x.sel,i],ok=x.inst.filter(m=>s.every(j=>m.c.includes(j)))
   if(!ok.length){
    const taille={9:2,11:3}[x.k]
    if(x.d&&!(S.c[i]&R.bit(x.d)))return faute(dit('noD',{d:x.d}),{[i]:'sNon'})
    return faute(taille&&R.nb(S.c[i])>taille?dit('many',{l:R.liste(S.c[i]).join(', ')}):dit('notPart'),{[i]:'sNon'})
   }
   x.sel=s;const m=ok.find(m=>m.c.length===s.length)
   if(m){x.choisi=x.inst.indexOf(m);x.phase='appliquer';buzz(8)}
   return peindre()
  }
  const m=motif()
  if(m.e.some(y=>y[0]===i))return gagner(m,i)
  if(m.c.includes(i)||m.z?.includes(i))return faute(dit('keep'),{[i]:'sNon'})
  const b=m.d?R.bit(m.d):m.m||0
  if(m.d&&!(x.S.c[i]&b))return faute(dit('noD',{d:m.d}),{[i]:'sNon'})
  faute(dit('notSee'),{[i]:'sNon'})
 }
 function aider(){
  message='';alerte={};rayon=[];x.aide++
  if(x.phase==='trouver'&&!simple&&x.aide>=2){x.choisi=0;x.phase='appliquer';x.aide=2}
  peindre()
 }
 function peindre(){
  const marques={},S=x.S,m=motif()||(fini?.m),cible=x.inst[0];let t='',sous='',ray=[...rayon],trace=null,perd=[],fort=0
  if(fini){
   if(simple){
    if(x.k!==3){R.Z[fini.m.u].forEach(i=>marques[i]='sZone');ray=rayons(S,fini.m.u,fini.n,fini.i);ray.forEach(r=>marques[r[0]]='sBleu')}
    else peers[fini.i].forEach(j=>{if(S.g[j])marques[j]='sZone'})
    marques[fini.i]='sBon'
   }else perd=m.e
   t='<b class="sBravo">'+msg(108)+'</b> '+regle(x,fini.m)
  }else{
   if(x.aide&&x.phase==='trouver'){
    const zone=simple&&x.k!==3?R.Z[cible.u]:ids.filter(i=>cible.c.some(j=>R.B(i)===R.B(j)))
    zone.forEach(i=>marques[i]='sZone')
    if(simple&&x.aide>1&&x.k!==3){ray=rayons(S,cible.u,x.d,cible.c[0]);ray.forEach(r=>marques[r[0]]='sBleu')}
    if(simple&&x.aide>(x.k===3?1:2))marques[cible.c[0]]='sCible'
   }
   [t,sous]=attend?[dit('digit'),'']:x.phase==='trouver'?consigne(x):[m.d?dit('loseD',{d:m.d}):dit('loseM'),x.explique?regle(x,m):'']
   if(x.phase==='appliquer'&&x.aide>2)m.e.forEach(y=>marques[y[0]]='sCible')
   if(x.phase==='trouver'&&x.aide&&!message)sous=simple&&marques[cible.c[0]]==='sCible'?dit('showCell'):dit('where')
  }
  if(!simple&&m){
   m.c.forEach(i=>marques[i]='sVert');(m.z||m.lien||[]).forEach(i=>marques[i]??='sBleu')
   if(!fini&&x.aide>2)m.e.forEach(y=>marques[y[0]]='sCible')
   trace=m.trace||null;fort=m.m||(m.d?R.bit(m.d):0)
   if(fini)m.e.forEach(y=>marques[y[0]]=(marques[y[0]]==='sVert'?'sVert ':'')+'sBon')
  }
  x.sel.forEach(i=>{if(!m)marques[i]='sVert'})
  if(attend)marques[attend.i]='sCible'
  Object.assign(marques,alerte)
  if(message){sous=t;t='<span class="sNonDit">'+message+'</span>'}
  let bas=''
  if(fini)bas=bouton('suite',msg(116),'sPlein')
  else if(attend)bas='<div class="sTouches">'+digits.map(n=>'<button data-n="'+n+'">'+n+'</button>').join('')+'</div>'
  else{
   const max=simple?(x.k===3?2:3):3
   bas=(cadre.bas||'')+(x.aide<max?bouton('aide',icon('hint')+' '+dit('help'),'sAide'+(x.err>1?' sAppel':'')):'')
  }
  ecran({...cadre,texte:t,sous,bas,plan:plateau({S,marques,notes:notes(),perd,rayons:ray,trace,fort,valeurs:fini?.n?{[fini.i]:fini.n}:null,actif:!fini})})
  if(!simple)noteGuide.toggle(root,notes()==='tout',()=>{toutes=!toutes;peindre()})
  if(!simple&&!(x.d&&unChiffre.includes(x.k)))$$('.nToggle')?.replaceWith(document.createElement('span'))
  tous('.sCase:not(:disabled)').forEach(b=>b.onclick=()=>toucher(+b.dataset.i))
  tous('[data-n]').forEach(b=>b.onclick=()=>{
   const n=+b.dataset.n
   if(n===attend.d)return gagner({u:0,d:n,c:[attend.i]},attend.i,n)
   const i=attend.i,j=[...peers[i]].find(j=>x.S.g[j]===n),a=attend
   x.err++;message=dit('conflict',{i:liste('iZ')[zoneDe(i,j)],d:n});alerte={[j]:'sBleu'};rayon=[[j,i]];attend=a;peindre()
  })
  clic('aide',aider);clic('suite',()=>fin(x.net,x));cadre.relie?.()
 }
 peindre()
}
// ---- Une leçon : regarder, faire ensemble, puis trois réussites seul.
function lecon(k){
 const s=state(),total=montre(k)?4:5,base=total-3
 let faits=0,appui=false,vus=[]
 const nom=titres()[k],quitter=()=>revenir()
 const pts=()=>base+Math.min(3,gagnes(k))
 function regarder(pas=0){
  const e=lessons[k][k===3?2:0],S=R.etat(e[0]),d=+e[2],cible=e[1],marques={},cache=simples.includes(k)
  let t=script(k,e),ray=[],perd=[],trace=null,fort=0
  if(cache&&k!==3){
   const u=[R.L(cible),9+R.C(cible),18+R.B(cible)][k-4]
   t=[dit('scan1',{d}),dit('scan2',{d}),dit('scan3',{d})]
   if(k<6)t[0]=dit('whereD',{d})
   R.Z[u].forEach(i=>marques[i]='sZone')
   if(pas){ray=rayons(S,u,d,cible);ray.forEach(r=>marques[r[0]]='sBleu')}
   if(pas>1)marques[cible]='sBon'
  }else if(k===3){marques[cible]=pas>1?'sBon':'sCible';if(pas)e[3].forEach(i=>marques[i]='sVert')}
  else{
   e[3].forEach(i=>marques[i]='sVert');if(pas)e[4].forEach(i=>marques[i]??='sBleu')
   if(Array.isArray(e[7])&&pas)trace=e[7]
   fort=[...e[5]].reduce((a,n)=>a|R.bit(+n),0)
   if(pas>1){marques[cible]='sBon';perd=[[cible,R.bit(d)]]}else marques[cible]??='sCible'
  }
  const notes=cache?'non':unChiffre.includes(k)?d:'tout'
  ecran({titre:nom,quitter,point:0,total,mode:dit('see')+' · '+(pas+1)+'/3',texte:t[pas],plan:plateau({S,marques,notes,rayons:ray,perd,trace,fort,valeurs:cache&&pas>1?{[cible]:d}:null}),
   bas:(pas?bouton('avant','‹','sCarre'):bouton('sais',dit('know')))+bouton('suite',msg(116),'sPlein')})
  $$('[data-b="avant"]')?.setAttribute('aria-label',msg(117))
  clic('avant',()=>regarder(pas-1));clic('sais',()=>seul());clic('suite',()=>pas<2?regarder(pas+1):montre(k)?seul():ensemble())
 }
 function ensemble(){
  const x=exercice(k,0);x.explique=true
  if(simples.includes(k))x.aide=k===3?1:2
  else{x.choisi=0;x.phase='appliquer';x.aide=1}
  jouer(x,{titre:nom,quitter,point:1,total,mode:dit('together')},()=>seul())
 }
 function seul(){
  s.seen[k]=(s.seen[k]||0)+1;save()
  const deja=s.solved[k]||[],libre=range(9).map(i=>i+1).filter(i=>!deja.includes(i)&&!vus.includes(i)),j=(libre.length?libre:range(9).map(i=>i+1))[0]
  vus.push(j)
  const x=exercice(k,j),av=su(k);if(appui)x.aide=1
  jouer(x,{titre:nom,quitter,point:pts(),total,mode:appui?dit('redo'):dit('alone')+' · '+Math.min(3,gagnes(k))+'/3',bas:bouton('revoir',dit('again')),relie:()=>clic('revoir',()=>{vus.pop();regarder()})},net=>{
   faits++
   if(net){const l=s.solved[k]??=[];if(!l.includes(j))l.push(j)}
   // Trop d'aide : l'exercice suivant commence avec un appui. Réussi : l'appui disparaît.
   appui=!net&&x.aide>1&&!appui
   if(su(k)&&!av)noter(k,true);save()
   if(su(k)&&(net||faits>2)||faits>5)bilan(!av);else seul()
  })
 }
 function bilan(){
  const ok=su(k)
  bilanCommun({titre:nom,sceau:ok,texte:ok?msg(107).replace('✓','').trim():dit('learnt',{n:Math.min(3,gagnes(k)),m:3}),sous:dit(ok?'tomorrow':'later'),cle:'k'+k,ok})
 }
 if(s.seen[k]||su(k))seul();else regarder()
}
// Fin de séance : un point d'arrêt net, et la suite seulement si on la veut.
function bilanCommun({titre:t,sceau,texte,sous,cle,ok}){
 const e=etapes.findIndex(x=>x.includes(cle)),plein=e>=0&&e<4&&ok&&etapes[e].every(fait),s=suivante()
 page(t,revenir,'<div class="dPanel fBilan"><div class="fSceau'+(sceau?'':' fPale')+'">'+(sceau?'道':'…')+'</div><h2>'+(plein?liste('stages')[e]:texte)+'</h2><p>'+sous+'</p>'+
  (plein?bouton('jouer',dit('playLv',{t:levels()[e]}),'sPlein'):'')+(s&&!retour?bouton('suite',(plein?'':msg(116)+' · ')+titre(s),plein?'':'sPlein'):'')+bouton('fin',retour?msg(31):msg(33))+'</div>','bilanD')
 clic('jouer',()=>{exit();choose(home)});clic('suite',()=>ouvrir(s));clic('fin',revenir)
}
// ---- Petites grilles : la marche entre la leçon et une vraie partie.
function grille(n){
 const [niv,vides,choixG]=petites[n],raw=bank[niv][choixG[(state().tours[n]||0)%choixG.length]],sol=[...raw.slice(81)].map(Number)
 const donne=[...raw.slice(0,81)].map(Number)
 // Cases rendues au joueur, toujours les mêmes pour une grille donnée.
 let g=choixG[0]+n*97+1;const alea=()=>(g=g*16807%2147483647)/2147483647
 const trous=ids.filter(i=>!donne[i]).sort((a,b)=>a-b);for(let i=trous.length-1;i>0;i--){const j=Math.floor(alea()*(i+1));[trous[i],trous[j]]=[trous[j],trous[i]]}
 while(trous.length>vides){const i=trous.pop();donne[i]=sol[i]}
 const S=R.etat(donne.join('')),joue={}
 let sel=-1,message='',alerte={},rayon=[],aide=0,indice=null
 const nom=dit('grid',{n:vides})
 function peindre(){
  const marques={},reste=S.g.filter(v=>!v).length
  if(sel>=0){R.Z.forEach(z=>{if(z.includes(sel))z.forEach(i=>marques[i]='sCroix')});marques[sel]='sCible'}
  let ray=[...rayon]
  if(indice){if(indice.u!==undefined)R.Z[indice.u].forEach(i=>marques[i]='sZone');if(aide>1){ray=indice.u!==undefined?rayons(S,indice.u,indice.d,indice.c[0]):[];ray.forEach(r=>marques[r[0]]='sBleu');marques[indice.c[0]]='sCible'}}
  Object.assign(marques,alerte)
  ecran({titre:nom,quitter:revenir,mode:dit('learnt',{n:vides-reste,m:vides}),texte:message||dit('gridAsk'),classe:'petite',plan:plateau({S,marques,notes:'non',rayons:ray,actif:true}),
   bas:'<div class="sTouches">'+digits.map(d=>'<button data-n="'+d+'"'+(S.g.filter(v=>v===d).length===9?' disabled':'')+'>'+d+'</button>').join('')+'</div>'+bouton('aide',icon('hint')+' '+dit('help'),'sAide')})
  tous('.sCase').forEach(b=>{const i=+b.dataset.i;if(joue[i])b.classList.add('sJoue');b.onclick=()=>{sel=i;message='';alerte={};rayon=[];if(!indice||indice.c[0]!==i){indice=null;aide=0}peindre()}})
  tous('[data-n]').forEach(b=>b.onclick=()=>ecrire(+b.dataset.n))
  clic('aide',()=>{
   message='';alerte={};rayon=[]
   if(!indice){indice=[6,4,5,3].reduce((a,k)=>a||(m=>m&&{k,...m})(R.motifs(k,S)[0]),null);aide=0}
   aide++;if(aide>1)sel=indice.c[0]
   message=aide===1?dit('where'):indice.k===3?dit('r3'):dit('only',{i:dansZone(indice.u),d:indice.d})
   peindre()
  })
 }
 function ecrire(d){
  if(sel<0||S.g[sel]){message=dit('gridAsk');return peindre()}
  alerte={};rayon=[]
  const j=[...peers[sel]].find(j=>S.g[j]===d)
  if(j!==undefined){message='<span class="sNonDit">'+dit('conflict',{i:liste('iZ')[zoneDe(sel,j)],d})+'</span>';alerte={[j]:'sBleu'};rayon=[[j,sel]];return peindre()}
  if(d!==sol[sel]){message='<span class="sNonDit">'+dit('unsure',{d})+'</span>';return peindre()}
  R.poser(S,sel,d);joue[sel]=1;buzz(12);sel=-1;message='';indice=null;aide=0
  if(S.g.every(Boolean)){
   const f=state().fait;if(!f.includes(n))f.push(n);state().tours[n]=(state().tours[n]||0)+1;save()
   return bilanCommun({titre:nom,sceau:true,texte:dit('gridDone'),sous:'',cle:'g'+n,ok:true})
  }
  peindre()
 }
 peindre()
}
// ---- Révision : techniques mélangées, sans dire laquelle. Reconnaître vient avant d'appliquer.
function reviser(){
 const d=dues(),libre=!d.length,sac=(libre?apprises():d).slice().sort(()=>Math.random()-.5).slice(0,5)
 let n=0,justes=0
 const total=sac.length,nom=dit(libre?'mele':'rev')
 function suite(){
  if(n===total)return bilanCommun({titre:nom,sceau:justes===total,texte:dit('revEnd',{n:justes,m:total}),sous:'',cle:'',ok:false})
  const k=sac[n],x=exercice(k,1+Math.floor(Math.random()*9)),autres=apprises().filter(j=>j!==k&&j>6)
  const cadre={titre:nom,quitter:revenir,point:n,total,mode:(n+1)+' / '+total}
  const fin=net=>{if(!libre||!net)noter(k,net);if(net)justes++;n++;save();suite()}
  if(k<7||autres.length<2)return jouer(x,cadre,fin)
  const opts=[k,...autres.sort(()=>Math.random()-.5).slice(0,2)].sort((a,b)=>a-b),m=x.inst[0],marques={}
  m.c.forEach(i=>marques[i]='sVert');(m.z||m.lien||[]).forEach(i=>marques[i]??='sBleu')
  let rate=false
  const poser=(t,choisi)=>{
   ecran({...cadre,texte:t,classe:'choix',plan:plateau({S:x.S,marques,notes:x.d&&unChiffre.includes(k)?x.d:'tout',trace:m.trace,fort:m.m||(m.d?R.bit(m.d):0)}),
    bas:choisi===undefined?'<div class="sChoix">'+opts.map(o=>bouton('t'+o,titres()[o])).join('')+'</div>':bouton('suite',msg(116),'sPlein')})
   opts.forEach(o=>clic('t'+o,()=>{
    if(o===k)return appliquer()
    rate=true;poser('<span class="sNonDit">'+dit('rather',{t:titres()[k]})+'</span>',o)
   }))
   clic('suite',appliquer)
  }
  const appliquer=()=>{x.choisi=0;x.phase='appliquer';if(rate)x.aide=1;jouer(x,cadre,fin)}
  poser(dit('which'))
 }
 suite()
}
return {open,pret:i=>etapes[i].every(fait),lecon(k,vers){entrer(vers);k>6&&!state().notesLearned?noteGuide.run(root,page,exit,()=>lecon(k),apprisNotes):lecon(k)}}
})()

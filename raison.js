// Le raisonnement du dojo : repère chaque technique dans une grille, sans jamais modifier une partie.
const raison=(()=>{
 const N=[...Array(81).keys()],NEUF=[1,2,3,4,5,6,7,8,9]
 const L=i=>Math.floor(i/9),C=i=>i%9,B=i=>3*Math.floor(L(i)/3)+Math.floor(C(i)/3)
 const Z=[];for(let u=0;u<27;u++)Z.push(N.filter(i=>u<9?L(i)===u:u<18?C(i)===u-9:B(i)===u-18))
 const voit=(a,b)=>a!==b&&(L(a)===L(b)||C(a)===C(b)||B(a)===B(b)),P=N.map(i=>N.filter(j=>voit(i,j)))
 const bit=n=>1<<n-1,nb=m=>{let n=0;for(;m;m&=m-1)n++;return n},liste=m=>NEUF.filter(n=>m&bit(n))
 const choix=(a,n)=>n?a.flatMap((x,i)=>choix(a.slice(i+1),n-1).map(c=>[x,...c])):[[]]
 const etat=g=>{g=[...g].map(Number);return {g,c:N.map(i=>g[i]?0:P[i].reduce((m,j)=>g[j]?m&~bit(g[j]):m,511))}}
 const poser=(S,i,n)=>{S.g[i]=n;S.c[i]=0;for(const j of P[i])S.c[j]&=~bit(n)}
 const places=(S,u,d)=>Z[u].filter(i=>S.c[i]&bit(d))
 // Unique caché : t = 6 bloc, 4 ligne, 5 colonne
 const debut={4:0,5:9,6:18}
 const uniques=(S,k)=>{const r=[];for(let u=debut[k];u<debut[k]+9;u++)for(const d of NEUF){const v=places(S,u,d);if(v.length===1)r.push({c:v,d,u})}return r}
 const seuls=S=>N.filter(i=>nb(S.c[i])===1).map(i=>({c:[i],d:liste(S.c[i])[0]}))
 const pertes=(S,l,m)=>l.filter(i=>S.c[i]&m).map(i=>[i,S.c[i]&m])
 function verrou(S,bloc){
  const r=[]
  for(let u=bloc?18:0;u<(bloc?27:18);u++)for(const d of NEUF){
   const v=places(S,u,d);if(v.length<2||v.length>3)continue
   for(const w of bloc?[L(v[0]),9+C(v[0])]:[18+B(v[0])])if(v.every(i=>Z[w].includes(i))){const e=pertes(S,Z[w].filter(i=>!v.includes(i)),bit(d));if(e.length)r.push({c:v,d,e,u})}
  }
  return r
 }
 const nus=n=>S=>Z.flatMap(z=>choix(z.filter(i=>S.c[i]&&nb(S.c[i])<=n),n).flatMap(q=>{const m=q.reduce((a,i)=>a|S.c[i],0);if(nb(m)!==n)return [];const e=pertes(S,z.filter(i=>!q.includes(i)),m);return e.length?[{c:q,m,e}]:[]}))
 const caches=n=>S=>Z.flatMap((z,u)=>choix(NEUF.filter(d=>{const x=places(S,u,d).length;return x&&x<=n}),n).flatMap(q=>{const m=q.reduce((a,d)=>a|bit(d),0),v=z.filter(i=>S.c[i]&m);if(v.length!==n)return [];const e=pertes(S,v,511&~m);return e.length?[{c:v,m,e}]:[]}))
 const poisson=n=>S=>{const r=[];for(const d of NEUF)for(const f of [0,9]){const l=NEUF.map(x=>x-1).filter(u=>{const x=places(S,u+f,d).length;return x>1&&x<=n}),o=f?L:C;for(const q of choix(l,n)){const v=q.flatMap(u=>places(S,u+f,d)),x=[...new Set(v.map(o))];if(x.length!==n)continue;const e=pertes(S,x.flatMap(y=>Z[y+(f?0:9)]).filter(i=>!v.includes(i)),bit(d));if(e.length)r.push({c:v,d,e})}}return r}
 const liens=(S,d)=>{const r=[];for(let u=0;u<27;u++){const v=places(S,u,d);if(v.length===2)r.push([v,u])}return r}
 const deuxLiens=cerf=>S=>{const r=[];for(const d of NEUF){const l=liens(S,d).filter(x=>x[1]<18);for(const [[a,ua],[b,ub]] of choix(l,2)){
  if(cerf!==(ua<9!==ub<9)||a.some(x=>b.includes(x)))continue
  for(const p of [0,1])for(const q of [0,1])if(voit(a[p],b[q])&&(!cerf||B(a[p])===B(b[q]))){const e=pertes(S,N.filter(i=>!a.includes(i)&&!b.includes(i)&&voit(i,a[1-p])&&voit(i,b[1-q])),bit(d));if(e.length)r.push({c:[...a,...b],d,e,bouts:[a[1-p],b[1-q]]})}
 }}return r}
 const ailes=trois=>S=>{const r=[],bv=N.filter(i=>nb(S.c[i])===2);for(const p of N){if(nb(S.c[p])!==(trois?3:2))continue;for(const [a,b] of choix(bv.filter(i=>voit(i,p)),2)){const z=S.c[a]&S.c[b];if(S.c[a]===S.c[b]||nb(z)!==1||nb(S.c[a]|S.c[b]|S.c[p])!==3||trois!==!!(S.c[p]&z))continue;const e=pertes(S,N.filter(i=>i!==p&&voit(i,a)&&voit(i,b)&&(!trois||voit(i,p))),z);if(e.length)r.push({c:[p,a,b],d:liste(z)[0],e,bouts:trois?[p,a,b]:[a,b],pivot:p})}}return r}
 const jumeaux=S=>{const r=[],bv=N.filter(i=>nb(S.c[i])===2);for(const [a,b] of choix(bv,2)){if(S.c[a]!==S.c[b]||voit(a,b))continue;for(const n of liste(S.c[a])){const z=S.c[a]&~bit(n);for(const [l] of liens(S,n))for(const [p,q] of [l,[l[1],l[0]]])if(![a,b].includes(p)&&![a,b].includes(q)&&voit(p,a)&&voit(q,b)){const e=pertes(S,N.filter(i=>voit(i,a)&&voit(i,b)),z);if(e.length)r.push({c:[a,b],d:liste(z)[0],e,lien:l,bouts:[a,b]})}}}return r}
 const chercher={3:seuls,4:S=>uniques(S,4),5:S=>uniques(S,5),6:S=>uniques(S,6),7:S=>verrou(S,true),8:S=>verrou(S,false),9:nus(2),10:caches(2),11:nus(3),12:caches(3),13:nus(4),14:caches(4),15:poisson(2),16:poisson(3),17:deuxLiens(false),18:deuxLiens(true),19:ailes(false),20:ailes(true),21:jumeaux,22:poisson(4)}
 // Deux motifs sur les mêmes cases n'en font qu'un : leurs effets s'additionnent.
 function motifs(k,S,d){
  const r=new Map()
  for(const x of chercher[k](S)){
   if(d&&x.d&&x.d!==d)continue
   const id=[...x.c].sort((a,b)=>a-b).join()+'/'+(x.d||''),y=r.get(id)
   if(!y)r.set(id,{...x,e:x.e?.slice()})
   else if(x.e)for(const [i,m] of x.e){const z=y.e.find(v=>v[0]===i);if(z)z[1]|=m;else y.e.push([i,m])}
  }
  return [...r.values()]
 }
 const ordre=[6,4,5,3,7,8,9,10,11,15,17,18,19,21,20,12,13,14,16,22]
 // Le coup logique le plus simple de la position.
 function coup(S,prefere=-1){
  for(const k of ordre){const l=motifs(k,S);if(l.length)return {k,...(l.find(x=>x.c[0]===prefere)||l[0])}}
 }
 // Les chiffres déjà posés qui ferment les autres cases d'une zone.
 function bloqueurs(S,u,d,cible){
  const vides=Z[u].filter(i=>i!==cible&&!S.g[i]),r=[]
  while(vides.length){
   let best=null
   for(const j of N)if(S.g[j]===d&&!Z[u].includes(j)){const v=vides.filter(i=>voit(i,j));if(v.length&&(!best||v.length>best[1].length))best=[j,v]}
   if(!best)break
   r.push(best);best[1].forEach(i=>vides.splice(vides.indexOf(i),1))
  }
  return r
 }
 return {Z,L,C,B,voit,bit,nb,liste,etat,poser,places,motifs,coup,bloqueurs,ordre,uniques}
})()
if(typeof module!=='undefined')module.exports=raison

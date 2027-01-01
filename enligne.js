// Version en ligne : mise à jour à l'ouverture, écran allumé pendant le jeu.
(()=>{
 const sw=navigator.serviceWorker
 if(sw){
  // Une nouvelle version sert au lancement suivant : jamais de rechargement sous les yeux du joueur.
  sw.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{})
 }
 let verrou=null,fin=0
 const veille=async()=>{if(Date.now()>fin||document.hidden){verrou?.release().catch(()=>{});verrou=null;return}if(!verrou&&navigator.wakeLock)try{verrou=await navigator.wakeLock.request('screen');verrou.addEventListener('release',()=>{verrou=null})}catch(e){}}
 const touche=()=>{fin=Date.now()+600000;veille()}
 addEventListener('pointerdown',touche,{passive:true});setInterval(veille,20000);document.addEventListener('visibilitychange',veille)
})()

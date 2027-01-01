// Device preferences are kept outside the portable game state.
const vault=window.SorajiVault, fileLimit=4*1024*1024
function storeLocal(value){
 const raw=JSON.stringify(value)
 localStorage.setItem('soraji1',raw)
 if(vault)vault.mirror(raw)
}
// Une sauvegarde abîmée ne doit jamais bloquer le jeu : on garde tout ce qui est lisible, on remet à neuf le reste.
function reparer(d){
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),nb=x=>Number.isFinite(x)&&x>=0?x:0,cases=(a,m)=>Array.isArray(a)&&a.length===81&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=m)
 d.stats=[0,1,2,3].map(i=>{const s=Array.isArray(d.stats)&&obj(d.stats[i])?d.stats[i]:{};return {...s,n:nb(s.n),total:nb(s.total),best:nb(s.best),run:nb(s.run)}})
 d.seen=[0,1,2,3].map(i=>Array.isArray(d.seen)&&Array.isArray(d.seen[i])?[...new Set(d.seen[i].filter(n=>Number.isInteger(n)&&n>=0&&n<bank[i].length))]:[])
 if(!Array.isArray(d.aisance)||d.aisance.length!==4||!d.aisance.every(n=>n>=0&&n<=1))delete d.aisance
 for(const k of ['normal','daily']){
  const g=d[k];if(g==null)continue
  if(!obj(g)||!bank[g.l]?.[g.index]||g.base+g.answer!==bank[g.l][g.index]||String(g.base).length!==81){delete d[k];continue}
  if(!cases(g.v,9)||[...g.base].some((c,i)=>+c&&+c!==g.v[i]))g.v=[...g.base].map(Number)
  if(!cases(g.notes,1022))g.notes=Array(81).fill(0)
  if(!Array.isArray(g.history)||!g.history.every(h=>Array.isArray(h)&&h.length===3&&cases(h[1],9)&&cases(h[2],1022)))g.history=[]
  for(const c of ['ms','errors','hints','key'])g[c]=nb(g[c])
  if(!Number.isInteger(g.sel)||g.sel<-1||g.sel>80)g.sel=-1
 }
 if(d.slot!=='daily')d.slot='normal'
 const b=d.basics;if(b!=null&&!(obj(b)&&Number.isInteger(b.at)&&Array.isArray(b.steps)&&b.steps.length===5&&Array.isArray(b.cleared)))delete d.basics
 const j=d.dojo49;if(j!=null&&!obj(j))delete d.dojo49
 else if(j)for(const c of ['seen','solved','rev'])if(j[c]!=null&&!obj(j[c]))j[c]={}
 if(j?.solved)for(const c in j.solved)if(!Array.isArray(j.solved[c]))delete j.solved[c]
 if(d.pilots!=null&&!obj(d.pilots))delete d.pilots
 return d
}
function restoreLocal(target){
 const raw0=localStorage.getItem('soraji1')
 try{
  const lu=raw0&&JSON.parse(raw0)
  if(lu&&typeof lu==='object'&&!Array.isArray(lu)){Object.assign(target,lu);reparer(target);return}
 }catch{}
 // Illisible : on en garde une copie avant de repartir de la sauvegarde du téléphone.
 try{if(raw0)localStorage.setItem('soraji_abime',raw0.slice(0,2e6))}catch{}
 try{
  const raw=vault?.read()
  if(raw){const restored=validateProgress(JSON.parse(raw));Object.assign(target,restored);localStorage.setItem('soraji1',JSON.stringify(restored))}
 }catch{}
}
function requireBackup(condition){if(!condition)throw Error('Invalid Soraji save')}
function validateProgress(state){
 const check=requireBackup
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const arr=(x,n)=>Array.isArray(x)&&x.length===n
 const integer=(n,max=Number.MAX_SAFE_INTEGER,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max
 const list=(a,max)=>Array.isArray(a)&&a.length<=max+1&&a.every(i=>integer(i,max))&&new Set(a).size===a.length
 const ms=n=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER
 const map=(m,max,fn)=>obj(m)&&Object.keys(m).every(k=>String(+k)===k&&integer(+k,max)&&fn(m[k]))
 check(obj(state)&&arr(state.stats,4)&&arr(state.seen,4))
 const clean={stats:[],seen:state.seen}
 for(const s of state.stats){
  check(obj(s)&&integer(s.n)&&ms(s.total)&&ms(s.best)&&integer(s.run)&&integer(s.day??0))
  if(s.solo!==undefined)check(integer(s.solo,s.n)&&ms(s.soloBest))
  clean.stats.push({solo:s.solo,soloBest:s.soloBest,n:s.n,total:s.total,best:s.best,run:s.run,day:s.day??0})
 }
 check(clean.seen.every((a,l)=>list(a,bank[l].length-1)))
 for(const name of ['gardenId','frameId']){
  const id=state[name];check(typeof id==='string'&&/^[a-z0-9_-]+\/[a-z0-9_-]+$/.test(id)&&id.length<=180);clean[name]=id
 }
 check(integer(state.garden,7,-1)&&integer(state.material,8))
 check(Object.prototype.hasOwnProperty.call(messages,state.lang)&&typeof state.lang==='string')
 check(['normal','daily'].includes(state.slot)&&integer(state.tutorial,3)&&integer(state.day)&&integer(state.streak))
 for(const name of ['garden','material','lang','slot','tutorial','day','streak'])clean[name]=state[name]
 for(const key of ['clock','showHud','errors','motion','vibration','reverse','sound','seenStudio']){
  if(state[key]===undefined)continue
  check(typeof state[key]==='boolean');clean[key]=state[key]
 }
 if(state.assist!==undefined){check(integer(state.assist,31));clean.assist=state.assist}
 if(state.aisance!==undefined){check(arr(state.aisance,4)&&state.aisance.every(n=>Number.isFinite(n)&&n>=0&&n<=1));clean.aisance=state.aisance}
 clean.limit=false
 for(const slot of ['normal','daily']){
  const g=state[slot];if(g==null)continue
  check(obj(g)&&integer(g.l,3)&&integer(g.index,bank[g.l].length-1)&&integer(g.day)&&integer(g.sel,80,-1)&&integer(g.key,9))
  check(g.base+g.answer===bank[g.l][g.index]&&typeof g.base==='string'&&g.base.length===81&&typeof g.answer==='string')
  const board=v=>arr(v,81)&&v.every((n,i)=>integer(n,9)&&(!+g.base[i]||+g.base[i]===n))
  const notes=v=>arr(v,81)&&v.every(n=>integer(n,1022)&&n%2===0)
  check(board(g.v)&&notes(g.notes)&&Array.isArray(g.history)&&g.history.every(r=>arr(r,3)&&integer(r[0],80)&&board(r[1])&&notes(r[2])))
  check(ms(g.ms)&&integer(g.errors)&&integer(g.hints)&&typeof g.pencil==='boolean'&&typeof (g.won??false)==='boolean')
  clean[slot]={}
  clean[slot].solo=g.solo===true&&!g.hints&&!(clean.assist&27)&&clean.assist!==undefined
  for(const key of ['l','index','day','base','answer','v','notes','history','sel','key','pencil','errors','hints','ms','won'])clean[slot][key]=g[key]
 }
 const d=state.dojo49
 if(d){
  check(map(d.seen,29,v=>integer(v))&&map(d.solved,29,a=>list(a,9)))
  check(d.fait===undefined||list(d.fait,3))
  check(d.tours===undefined||arr(d.tours,4)&&d.tours.every(v=>integer(v)))
  check(d.rev===undefined||map(d.rev,29,v=>obj(v)&&integer(v.n,5)&&integer(v.j)))
  clean.dojo49={notesLearned:d.notesLearned===true,seen:d.seen,solved:d.solved,fait:d.fait||[],tours:d.tours||[0,0,0,0],rev:Object.fromEntries(Object.entries(d.rev||{}).map(([k,v])=>[k,{n:v.n,j:v.j}]))}
 }
 if(state.pilots){
  check(map(state.pilots,29,v=>obj(v)&&list(v.wins,9)&&integer(v.turn,9)))
  clean.pilots={}
  for(const [k,v] of Object.entries(state.pilots))clean.pilots[k]={wins:v.wins,turn:v.turn,found:v.found===true,understood:v.understood===true}
 }
 const p=state.basics
 if(p){
  check(integer(p.at,4)&&arr(p.steps,5)&&p.steps.every(v=>integer(v,5))&&list(p.cleared,4))
  check(map(p.retries??{},4,v=>typeof v==='boolean'))
  if(p.holes!=null)check(list(p.holes,80)&&p.holes.every(i=>[5,19,40,61,75].includes(i))&&p.holes.length===5-p.steps[4])
  clean.basics={at:p.at,steps:p.steps,cleared:p.cleared,retries:p.retries,holes:p.holes}
 }
 return clean
}
async function digest(text){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
async function packProgress(state){
 const body={format:'Soraji',version:1,date:Date.now(),state:validateProgress(state)}
 const text=JSON.stringify({...body,sha256:await digest(JSON.stringify(body))})
 requireBackup(new TextEncoder().encode(text).length<fileLimit)
 return text
}
async function unpackProgress(raw){
 requireBackup(raw.length<=fileLimit)
 const {format,version,date,state,sha256}=JSON.parse(raw)
 requireBackup(format==='Soraji'&&version===1&&Number.isSafeInteger(date)&&date>0&&date<8640000000000000)
 requireBackup(sha256===await digest(JSON.stringify({format,version,date,state})))
 return {date,state:validateProgress(state)}
}
const dataLabels={
 fr:'Mes données|Exporter une sauvegarde|Importer un fichier|Copie pour Android|Selon les réglages de sauvegarde du téléphone. La partie reste enregistrée sur cet appareil.|Fichier enregistré|Fichier illisible, incomplet ou incompatible. Aucune modification.|Restaurer cette sauvegarde ?|Grilles terminées|Cette sauvegarde remplacera ta progression et tes réglages.|Restaurer|Annuler|Version précédente|Dernier export|Export impossible. Vérifie l’espace disponible.|Progression restaurée|Sauvegarde locale de secours',
 en:'My data|Export backup|Import file|Android backup copy|Subject to device backup settings. Your game stays saved locally.|File saved|Unreadable, incomplete or incompatible file. Nothing changed.|Restore this backup?|Puzzles completed|This will replace your progress and settings.|Restore|Cancel|Previous version|Last export|Export failed. Check free space.|Progress restored|Local recovery copy',
 es:'Mis datos|Exportar copia|Importar archivo|Copia para Android|Depende de los ajustes del teléfono. Tu partida se guarda en el dispositivo.|Archivo guardado|Archivo ilegible, incompleto o incompatible. Sin cambios.|¿Restaurar esta copia?|Sudokus completados|Se reemplazarán tu progreso y tus ajustes.|Restaurar|Cancelar|Versión anterior|Última exportación|No se pudo exportar. Comprueba el espacio disponible.|Progreso restaurado|Copia local de recuperación',
 it:'I miei dati|Esporta backup|Importa file|Copia per Android|Dipende dalle impostazioni del telefono. La partita resta salvata sul dispositivo.|File salvato|File illeggibile, incompleto o incompatibile. Nessuna modifica.|Ripristinare il backup?|Sudoku completati|I progressi e le impostazioni saranno sostituiti.|Ripristina|Annulla|Versione precedente|Ultima esportazione|Esportazione non riuscita. Controlla lo spazio libero.|Progressi ripristinati|Copia di recupero locale',
 de:'Meine Daten|Sicherung exportieren|Datei importieren|Android-Sicherung|Abhängig von den Geräteeinstellungen. Dein Spiel bleibt lokal gespeichert.|Datei gespeichert|Datei unlesbar, unvollständig oder inkompatibel. Keine Änderungen.|Sicherung wiederherstellen?|Gelöste Rätsel|Dein Fortschritt und deine Einstellungen werden ersetzt.|Wiederherstellen|Abbrechen|Vorherige Version|Letzter Export|Export fehlgeschlagen. Prüfe den Speicherplatz.|Fortschritt wiederhergestellt|Lokale Sicherungskopie',
 pt:'Meus dados|Exportar cópia|Importar arquivo|Cópia para Android|Depende das configurações do celular. O jogo continua salvo no dispositivo.|Arquivo salvo|Arquivo ilegível, incompleto ou incompatível. Nada mudou.|Restaurar esta cópia?|Sudokus concluídos|O progresso e as configurações serão substituídos.|Restaurar|Cancelar|Versão anterior|Última exportação|Falha ao exportar. Confira o espaço livre.|Progresso restaurado|Cópia de recuperação local',
 ru:'Мои данные|Экспорт копии|Импорт файла|Копия для Android|Зависит от настроек телефона. Игра сохраняется на устройстве.|Файл сохранён|Файл повреждён или несовместим. Изменений нет.|Восстановить копию?|Решено судоку|Прогресс и настройки будут заменены.|Восстановить|Отмена|Предыдущая версия|Последний экспорт|Ошибка экспорта. Проверьте свободное место.|Прогресс восстановлен|Локальная резервная копия'
}
const dataText=n=>dataLabels[db.lang].split('|')[n]
function dataMenu(prev,status=''){
 const cancel=()=>settings(prev),again=()=>dataMenu(prev)
 dialog(dataText(0),cancel)
 const a=$('article'),title=a.querySelector('h2')
 const active=()=>title.isConnected
 const date=x=>new Date(x).toLocaleString(db.lang,{dateStyle:'medium',timeStyle:'short'})
 if(status)info('<p role="status">'+status+'</p>')
 if(vault){
  add(row(dataText(3),vault.enabled()?icon('check'):'—'),()=>{
   vault.enabledState(!vault.enabled());save();again()
  },'row')
  info('<small>'+dataText(4)+'</small>')
 }
 function saved(){
  localStorage.setItem('exportTime',String(Date.now()))
  if(active())dataMenu(prev,dataText(5))
 }
 async function receive(raw){
  try{
   const item=await unpackProgress(raw)
   if(!active())return
   dialog(dataText(7),again)
   info('<p>'+date(item.date)+'<br>'+dataText(8)+' · '+item.state.stats.reduce((n,s)=>n+s.n,0)+'</p><small>'+dataText(9)+'</small>')
   const prompt=a.querySelector('h2')
   const yes=add(dataText(10),async()=>{
    yes.disabled=true
    try{
     const old=await packProgress(db)
     if(!prompt.isConnected)return
     localStorage.setItem('undoImport',old)
     storeLocal(item.state)
     db=reparer(item.state);game=db[db.slot];languageInit(db);catalog.restore()
     clearWave();reactions.reset();applyGarden();home()
     dialog(dataText(15),home);add(msg(19),home,'primary')
    }catch{dataMenu(prev,msg(3))}
   },'primary')
   add(dataText(11),again)
  }catch{if(active())dataMenu(prev,dataText(6))}
 }
 let operation=''
 window.sorajiDataResult=(event,base64)=>{
  if(!active())return
  const was=operation;operation=''
  if(event==='saved')saved()
  if(event==='error')dataMenu(prev,dataText(was==='export'?14:6))
  if(event==='read')receive(new TextDecoder().decode(Uint8Array.from(atob(base64),c=>c.charCodeAt(0))))
 }
 add(dataText(1),async()=>{
  try{
   const raw=await packProgress(db)
   if(!active())return
   if(vault){operation='export';vault.exportData(raw);return}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([raw],{type:'application/octet-stream'}))
   link.download='Soraji-'+new Date().toISOString().slice(0,10)+'.soraji'
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }catch{dataMenu(prev,dataText(14))}
 },'primary')
 const lastExport=Number(localStorage.getItem('exportTime'))
 if(lastExport)info('<small>'+dataText(13)+' · '+date(lastExport)+'</small>')
 add(dataText(2),()=>{
  if(vault){operation='import';vault.importData();return}
  const input=document.createElement('input');input.type='file'
  input.onchange=async()=>{
   try{const file=input.files[0];if(!file)return;requireBackup(file.size<=fileLimit);receive(await file.text())}
   catch{dataMenu(prev,dataText(6))}
  }
  input.click()
 })
 if(localStorage.getItem('undoImport'))add(dataText(12),()=>receive(localStorage.getItem('undoImport')))
}

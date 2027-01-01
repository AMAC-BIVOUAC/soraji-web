const supportText={
fr:"Assistance|Initiation|Classique|Maîtrise|Sur mesure|Erreurs de solution|Doublons|Nettoyage des notes|Indices|Vérification manuelle|Vérifier la grille|Une incohérence demeure dans le jardin.|Aucune erreur pour le moment.|Sans assistance|Validation à la fin de la grille uniquement. Le nettoyage des notes reste autorisé.|La difficulté de la grille reste inchangée.",
en:"Assistance|Beginner|Classic|Mastery|Custom|Wrong answers|Duplicates|Clear matching notes|Hints|Manual check|Check grid|Something is still out of place in the garden.|No mistakes so far.|Unassisted|Only check the finished grid. Note cleanup is still allowed.|Grid difficulty stays the same.",
es:"Ayudas|Iniciación|Clásico|Maestría|Personalizado|Respuestas incorrectas|Duplicados|Limpiar notas|Pistas|Revisión manual|Revisar cuadrícula|Algo no encaja en el jardín.|Sin errores por ahora.|Sin ayudas|Solo se comprueba al final. Se permite limpiar notas.|La dificultad no cambia.",
it:"Aiuti|Inizio|Classico|Maestria|Personalizzato|Risposte errate|Duplicati|Pulizia note|Suggerimenti|Verifica manuale|Verifica griglia|Qualcosa non torna nel giardino.|Nessun errore finora.|Senza aiuti|Verifica solo alla fine. La pulizia delle note è consentita.|La difficoltà non cambia.",
de:"Spielhilfen|Einstieg|Klassisch|Meister|Individuell|Falsche Zahlen|Doppelte Zahlen|Notizen bereinigen|Tipps|Manuelle Prüfung|Gitter prüfen|Im Garten stimmt etwas noch nicht.|Bisher keine Fehler.|Ohne Hilfe|Prüfung erst am Ende. Notizen dürfen bereinigt werden.|Der Schwierigkeitsgrad bleibt gleich.",
pt:"Ajuda|Iniciação|Clássico|Domínio|Personalizado|Respostas erradas|Duplicados|Limpar notas|Dicas|Verificação manual|Verificar grelha|Algo ainda não está certo no jardim.|Sem erros até agora.|Sem ajuda|Verificação só no fim. A limpeza de notas é permitida.|A dificuldade não muda.",
ru:"Помощь|Начало|Классика|Мастерство|Свои настройки|Неверные цифры|Повторы|Удаление заметок|Подсказки|Ручная проверка|Проверить поле|В саду что-то не сходится.|Пока ошибок нет.|Без помощи|Проверка только в конце. Удаление заметок допускается.|Сложность не меняется."
}
const aidText=i=>(supportText[db.lang]||supportText.fr).split('|')[i]
const mask=()=>db.assist??(db.errors===false?30:31)
const aid=bit=>!!(mask()&bit)
const soloMode=()=>!(mask()&27)
const presets=[31,30,4]
const profileName=()=>aidText(presets.includes(mask())?1+presets.indexOf(mask()):4)
function assistance(prev){
 const change=value=>{
  db.assist=value;db.errors=aid(1)
  if(!soloMode())for(const k of ['normal','daily'])if(db[k]&&!db[k].won)db[k].solo=false
  toast='';save();draw();assistance(prev)
 }
 const offset=screen===aidText(0)?$('article').scrollTop:0
 dialog(aidText(0),prev)
 info('<small>'+aidText(15)+'</small>')
 const box=document.createElement('div');box.className='aidModes';$('article').append(box)
 presets.forEach((v,i)=>{
  const b=add(aidText(i+1),()=>change(v))
  b.setAttribute('aria-pressed',String(mask()===v));box.append(b)
 })
 if(soloMode())info('<p class="aidHelp">'+aidText(14)+'</p>')
 else if(!presets.includes(mask()))info('<p class="aidHelp">'+aidText(4)+'</p>')
 ;[1,2,4,8,16].forEach((bit,i)=>{
  const b=add(row(aidText(i+5),aid(bit)?icon('check'):'—'),()=>change(mask()^bit),'row aidOption')
  b.setAttribute('aria-pressed',String(aid(bit)))
 })
 add(msg(30),prev,'primary')
 $('article').scrollTop=offset
}
function checkGrid(){
 if(!aid(16)||!game||game.won)return
 game.solo=false
 const wrong=game.v.some((v,i)=>v&&v!==+game.answer[i])
 resume();notify(aidText(wrong?11:12))
}

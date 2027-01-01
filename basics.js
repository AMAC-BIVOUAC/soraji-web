// The first chapter uses real completed grids and never writes to the game slot.
const firstChapter=(()=>{
 const words={
 fr:['Les fondamentaux','Apprendre à observer','Maîtriser les notes','Reconnaître les motifs','Développer son raisonnement','Une ligne','Une colonne','Un bloc','Croiser les indices','Ma première grille','Quel chiffre manque ?','De 1 à 9, sans répétition.','Et dans cette ligne ?','De haut en bas, quel chiffre manque ?','Chaque colonne contient les chiffres de 1 à 9.','Complète ce carré de neuf cases.','Chaque bloc contient les chiffres de 1 à 9.','Quel chiffre manque dans la zone éclairée ?','Deux chiffres manquent dans la ligne. Lequel va dans la case dorée ?','Regarde aussi la colonne bleue.','Regarde aussi le bloc bleu.','Complète la case dorée.','Touche une case vide.','{0} est déjà là. Essaie un autre chiffre.','Regarde. Chaque chiffre apparaît une seule fois.','Seul le {0} reste possible.','À toi, sur un autre exemple.','Ligne complète !','Colonne complète !','Bloc complet !','Bien vu !','Ta première grille est complète !','Leçon suivante','Rejouer','Parcours','Exercices au hasard','Choisir une technique','Leçon','Ateliers','Un pas à la fois','Retour au parcours','Les deux chiffres sont possibles dans la ligne. Le bleu en exclut un.'],
 en:['The basics','Learning to observe','Mastering notes','Recognising patterns','Logical reasoning','One row','One column','One box','Combine clues','My first grid','Which digit is missing?','Use 1 to 9, with no repeats.','What about this row?','From top to bottom, which digit is missing?','Each column contains 1 to 9.','Fill this square of nine cells.','Each box contains 1 to 9.','Which digit is missing in the lit area?','Two digits are missing from the row. Which fits the gold cell?','Check the blue column too.','Check the blue box too.','Fill the gold cell.','Tap an empty cell.','{0} is already here. Try another digit.','Watch. Each digit appears just once.','Only {0} fits.','Your turn with a fresh example.','Row complete!','Column complete!','Box complete!','Well spotted!','Your first grid is complete!','Next lesson','Replay','Learning path','Random exercises','Choose a technique','Lesson','Workshops','One step at a time','Back to the path','Both digits fit the row. Blue rules one out.'],
 es:['Fundamentos','Aprende a observar','Domina las notas','Reconoce patrones','Razonamiento lógico','Una fila','Una columna','Un bloque','Combina pistas','Mi primer sudoku','¿Qué cifra falta?','Del 1 al 9 sin repetir.','¿Y en esta fila?','De arriba abajo, ¿qué cifra falta?','Cada columna contiene del 1 al 9.','Completa este cuadrado de nueve casillas.','Cada bloque contiene del 1 al 9.','¿Qué cifra falta en la zona iluminada?','Faltan dos cifras en la fila. ¿Cuál va en la casilla dorada?','Mira también la columna azul.','Mira también el bloque azul.','Completa la casilla dorada.','Toca una casilla vacía.','El {0} ya está aquí. Prueba otra cifra.','Observa. Cada cifra aparece solo una vez.','Solo cabe el {0}.','Tu turno con otro ejemplo.','¡Fila completa!','¡Columna completa!','¡Bloque completo!','¡Bien visto!','¡Completaste tu primer sudoku!','Siguiente lección','Repetir','Recorrido','Ejercicios al azar','Elige una técnica','Lección','Talleres','Paso a paso','Volver al recorrido','La fila admite ambas cifras. El azul descarta una.'],
 it:['Le basi','Imparare a osservare','Usare le note','Riconoscere gli schemi','Ragionamento logico','Una riga','Una colonna','Un riquadro','Incrocia gli indizi','Il mio primo sudoku','Quale cifra manca?','Da 1 a 9, senza ripetizioni.','E in questa riga?','Dall’alto in basso, quale cifra manca?','Ogni colonna contiene le cifre da 1 a 9.','Completa questo quadrato di nove caselle.','Ogni riquadro contiene le cifre da 1 a 9.','Quale cifra manca nella zona illuminata?','Mancano due cifre nella riga. Quale va nella casella dorata?','Guarda anche la colonna blu.','Guarda anche il riquadro blu.','Completa la casella dorata.','Tocca una casella vuota.','Il {0} è già qui. Prova un’altra cifra.','Osserva. Ogni cifra appare una sola volta.','Va bene solo il {0}.','Ora prova con un altro esempio.','Riga completa!','Colonna completa!','Riquadro completo!','Ottimo!','Hai completato il tuo primo sudoku!','Prossima lezione','Ripeti','Percorso','Esercizi casuali','Scegli una tecnica','Lezione','Laboratori','Un passo alla volta','Torna al percorso','La riga ammette entrambe le cifre. Il blu ne esclude una.'],
 de:['Grundlagen','Genau hinsehen','Notizen meistern','Muster erkennen','Logisch denken','Eine Zeile','Eine Spalte','Ein Block','Hinweise verbinden','Mein erstes Sudoku','Welche Zahl fehlt?','Von 1 bis 9, ohne Wiederholung.','Und in dieser Zeile?','Von oben nach unten, welche Zahl fehlt?','In jeder Spalte stehen die Zahlen 1 bis 9.','Vervollständige das Quadrat aus neun Feldern.','Jeder Block enthält die Zahlen 1 bis 9.','Welche Zahl fehlt im hellen Bereich?','In der Zeile fehlen zwei Zahlen. Welche passt ins goldene Feld?','Prüfe auch die blaue Spalte.','Prüfe auch den blauen Block.','Fülle das goldene Feld.','Tippe auf ein leeres Feld.','Die {0} steht schon hier. Versuche eine andere Zahl.','Schau genau hin. Jede Zahl kommt einmal vor.','Nur die {0} passt.','Probiere es mit einem neuen Beispiel.','Zeile vollständig!','Spalte vollständig!','Block vollständig!','Gut erkannt!','Dein erstes Sudoku ist gelöst!','Nächste Lektion','Wiederholen','Lernpfad','Zufallsübungen','Technik wählen','Lektion','Übungen','Schritt für Schritt','Zum Lernpfad','Beide Zahlen passen in die Zeile. Blau schließt eine aus.'],
 pt:['Fundamentos','Aprender a observar','Dominar as notas','Reconhecer padrões','Raciocínio lógico','Uma linha','Uma coluna','Um bloco','Cruzar pistas','Minha primeira grade','Que número falta?','De 1 a 9, sem repetir.','E nesta linha?','De cima para baixo, que número falta?','Cada coluna contém os números de 1 a 9.','Complete este quadrado de nove casas.','Cada bloco contém os números de 1 a 9.','Que número falta na área iluminada?','Faltam dois números na linha. Qual vai na casa dourada?','Veja também a coluna azul.','Veja também o bloco azul.','Complete a casa dourada.','Toque em uma casa vazia.','O {0} já está aqui. Tente outro número.','Observe. Cada número aparece só uma vez.','Só o {0} cabe.','Agora tente outro exemplo.','Linha completa!','Coluna completa!','Bloco completo!','Muito bem!','Você completou sua primeira grade!','Próxima lição','Repetir','Percurso','Exercícios aleatórios','Escolha uma técnica','Lição','Oficinas','Um passo por vez','Voltar ao percurso','Os dois números cabem na linha. O azul exclui um.'],
 ru:['Основы','Учимся замечать','Работа с заметками','Поиск закономерностей','Логическое мышление','Строка','Столбец','Блок','Сочетаем подсказки','Моё первое судоку','Какой цифры не хватает?','От 1 до 9 без повторов.','А в этой строке?','Смотри сверху вниз. Какой цифры не хватает?','В каждом столбце есть цифры от 1 до 9.','Заполни квадрат из девяти клеток.','В каждом блоке есть цифры от 1 до 9.','Какой цифры не хватает в светлой области?','В строке нет двух цифр. Какая подойдёт для золотой клетки?','Проверь также синий столбец.','Проверь также синий блок.','Заполни золотую клетку.','Нажми на пустую клетку.','Цифра {0} уже есть. Попробуй другую.','Смотри. Каждая цифра встречается один раз.','Подходит только {0}.','Попробуй другой пример.','Строка заполнена!','Столбец заполнен!','Блок заполнен!','Верно!','Первое судоку решено!','Следующий урок','Повторить','Путь обучения','Случайные задания','Выбери приём','Урок','Занятия','Шаг за шагом','К урокам','В строку подходят обе цифры. Синий цвет исключает одну.']
 }
 const w=(i,x='')=>words[db.lang][i].replace('{0}',x)
 const progress=()=>db.basics??={at:0,steps:[0,0,0,0,0],cleared:[]}
 const unit=(t,u)=>groups[t][u]
 function task(l,s,retry=false,chosen=-1,holes=null){
  const shift=retry?61:0
  let solution=[...bank[0][l*10+s+shift].slice(81)].map(Number)
  let t=[0,24,40,59,80][s],u=l%3,shape=['row','col','box'][u],focus=unit(t,u),blue=[],empty=[t]
  let options=digits,ask=[s===0?10:s===1?11:12,s===0?13:14,s===0?15:16,18,21][l]
  if(l<3){
   if(!retry&&l===0&&s<2){
    t=s?3:8;focus=unit(t,0);empty=[t]
    solution.splice(0,9,...(s?[5,8,2,6,9,3,1,7,4]:digits))
   }
   if(!retry&&l===2&&s===0)[8,2,5,3,4,7,1,6,9].forEach((n,j)=>solution[focus[j]]=n)
   if(s===0){
    const a=solution[t]
    options=(!retry&&!l)?[3,7,9]:[a,a%9+1,(a+3)%9+1].sort((a,b)=>a-b)
   }
   if(s===4){shape='all';ask=17}
  }else if(l===3){
   shape='all';focus=unit(t,0)
   const other=focus[(t%9+4)%9]
   empty=[t,other];blue=unit(t,s%2?2:1)
   options=empty.map(i=>solution[i]).sort((a,b)=>a-b)
   ask=s===0?18:s%2?20:19
  }else{
   shape='all';solution=[...bank[0][88].slice(81)].map(Number)
   empty=holes||[5,19,40,61,75]
   t=s<3?empty[0]:chosen
   focus=t<0?[]:unit(t,s%3)
   ask=t<0?22:21
  }
  return {solution,t,focus,blue,empty,shape,options,ask}
 }
 function run({root,page,index:l,leave,next}){
  const p=progress()
  if(p.steps[l]>=5)p.steps[l]=0
  if(l===4&&!p.steps[l])p.holes=null
  p.at=l;p.retries??={};save()
  let timer=0,chosen=-1,errors=0,busy=false
  const exit=()=>{clearTimeout(timer);leave()}
  const dots=n=>range(5).map(j=>'<i class="'+(j<n?'filled':j===n?'current':'')+'"></i>').join('')
  function finish(){
   page(w(l+5),exit,'<div class="dPanel lessonEnd"><div class="bSeal">✓</div><h2>'+w(27+l)+'</h2><div class="bDots">'+dots(5)+'</div><button class="bNext">'+w(l===4?40:32)+'</button><button class="bAgain">'+w(33)+'</button></div>','basic')
   root.querySelector('.bNext').onclick=l===4?exit:next
   root.querySelector('.bAgain').onclick=()=>run({root,page,index:l,leave,next})
  }
  function paint(){
   const s=p.steps[l]
   if(s===5)return finish()
   busy=false
   const q=task(l,s,!!p.retries[l],chosen,p.holes)
   const {solution,t,focus,blue,empty,shape,options,ask}=q
   const cells=(shape==='all'?ids:focus).map(i=>{
    const blank=empty.includes(i),pick=t<0&&blank
    let style=i===t?'bGold':blue.includes(i)?'bBlue':focus.includes(i)?'bLit':t<0?'':'bDim'
    if(pick)style='bGold pickMe'
    return '<button class="bCell '+style+'" data-id="'+i+'" '+(pick?'':'disabled')+' aria-label="'+msg(15)+(1+Math.floor(i/9))+' '+msg(79)+(i%9+1)+' '+(blank?msg(26):solution[i])+'">'+(i===t||pick?'?':blank?'':solution[i])+'</button>'
   }).join('')
   const keys=t<0?'':options.map(n=>'<button data-n="'+n+'">'+n+'</button>').join('')
   const clue=p.retries[l]?w(26):w(ask)
   page(w(l+5),exit,'<div class="bScene '+shape+'"><div class="bHead dPanel"><div class="bDots">'+dots(s)+'</div><div class="bAsk" aria-live="polite">'+clue+'</div></div><div class="bBoard"><div class="bTiles">'+cells+'</div></div><div class="bKeys '+(options.length===9?'allDigits':'fewDigits')+'">'+keys+'</div></div>','basic')
   const one=sel=>root.querySelector(sel),key=n=>one('[data-n="'+n+'"]'),cell=i=>one('[data-id="'+i+'"]')
   const say=str=>one('.bAsk').textContent=str
   if(t<0){
    for(const i of empty)cell(i).onclick=()=>{chosen=i;paint()}
    return
   }
   const answer=solution[t],gold=cell(t)
   function explain(n){
    errors++
    const same=[...focus,...blue].find(i=>!empty.includes(i)&&solution[i]===n)
    if(same!==undefined)cell(same).classList.add('bEcho')
    key(n).classList.add('bRuled');key(n).disabled=true
    say(w(23,n))
    if(errors<2&&options.length>2)return
    busy=true
    timer=setTimeout(()=>{
     if(l<4&&!p.retries[l]){
      const scan=l===3?[same]:focus.filter(i=>i!==t).sort((a,b)=>solution[a]-solution[b])
      scan.forEach((i,j)=>{
       const v=solution[i],node=cell(i)
       node.style.animationDelay=(j*165)+'ms'
       node.classList.add('bCount')
       if(key(v)){key(v).style.animationDelay=(j*165)+'ms';key(v).classList.add('bCount')}
      })
      say(l===3?w(41):w(24))
      for(const v of options)if(v!==answer)key(v).classList.add('bRuled')
      timer=setTimeout(()=>{
       say(w(25,answer));gold.textContent=answer;gold.classList.add('bPlaced')
       p.retries[l]=true;save()
       timer=setTimeout(()=>{errors=0;paint()},1500)
      },1750)
     }else{
      for(const v of options)if(v!==answer)key(v).classList.add('bRuled')
      say(w(25,answer));key(answer).classList.add('bHint');busy=false
     }
    },1050)
   }
   function pick(n){
    if(busy)return
    if(n!==answer){explain(n);return}
    busy=true
    const a=key(n).getBoundingClientRect(),b=gold.getBoundingClientRect()
    gold.textContent=n;gold.classList.add('bPlaced')
    if(!reduced()){
     const token=key(n).cloneNode(true)
     token.className='bFlight'
     token.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.width+'px;height:'+a.height+'px'
     root.append(token)
     const dx=b.x-a.x+(b.width-a.width)/2,dy=b.y-a.y+(b.height-a.height)/2
     token.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(1,b.width/a.width)+')'}],{duration:420,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'}).onfinish=()=>token.remove()
    }
    buzz(12);key(n).classList.add('bHint')
    if(l===4)p.holes=empty.filter(i=>i!==t)
    delete p.retries[l];p.steps[l]++
    if(p.steps[l]===5){
     if(!p.cleared.includes(l))p.cleared.push(l)
     p.at=Math.min(l+1,3)
    }
    save()
    one('.bDots').innerHTML=dots(p.steps[l])
    timer=setTimeout(()=>{errors=0;chosen=-1;paint()},reduced()?440:850)
   }
   for(const n of options)key(n).onclick=()=>pick(n)
  }
  paint()
 }
 return {run,w,progress,task}
})()

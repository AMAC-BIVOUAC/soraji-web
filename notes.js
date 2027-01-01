const noteGuide=(()=>{
const copy={
fr:"Mes premières notes|Il manque 2 et 7. Tu hésites sur leur place ? Une note garde une possibilité en mémoire sans remplir la case.|Active Notes, puis touche 2 et 7 pour les écrire en petit dans la case dorée.|Tu viens de trouver le 7 dans l’autre case. Il ne peut pas apparaître deux fois sur la ligne.|Touche encore 7 pour effacer cette note.|Il ne reste qu’une possibilité. Quel chiffre peux-tu maintenant écrire en grand ?|Désactive Notes, puis pose le chiffre.|Bravo ! En partie, note seulement les possibilités utiles. Le nettoyage automatique peut retirer les notes devenues impossibles quand tu poses un chiffre.|Regarde les chiffres déjà sur la ligne.|Revoir|Notes ciblées|Toutes les notes|L’autre case contient déjà le 7.|Les petits chiffres sont des possibilités. Seules les notes utiles ici sont affichées.",
en:"My first notes|2 and 7 are missing. Unsure where they go? A note saves a possibility without filling the cell.|Turn on Notes, then tap 2 and 7 to pencil them into the gold cell.|You found 7 in the other cell. It cannot appear twice in the row.|Tap 7 again to erase that note.|One possibility remains. Which digit can you write in full now?|Turn off Notes and place the digit.|Well done! Only note useful possibilities. Automatic cleanup can clear conflicting notes when you place a digit.|Check the digits already in the row.|Replay|Focused notes|All notes|The other cell already has 7.|Small digits are possibilities. Only relevant notes are shown.",
es:"Mis primeras notas|Faltan el 2 y el 7. ¿Dónde van? Una nota recuerda una posibilidad sin llenar la casilla.|Activa las notas y toca 2 y 7 para anotarlos en la casilla dorada.|Has encontrado el 7 en la otra casilla. No puede repetirse en la fila.|Toca otra vez el 7 para borrar la nota.|Solo queda una opción. ¿Qué cifra puedes escribir en grande?|Desactiva las notas y coloca la cifra.|¡Bien! Anota solo las opciones útiles. La limpieza automática puede borrar notas incompatibles al colocar una cifra.|Fíjate en las cifras de la fila.|Repetir|Notas clave|Todas las notas|La otra casilla ya tiene un 7.|Las cifras pequeñas son opciones. Solo se muestran las notas útiles.",
it:"Le prime note|Mancano 2 e 7. Dove vanno? Una nota ricorda una possibilità senza riempire la casella.|Attiva le note e tocca 2 e 7 per annotarli nella casella dorata.|Hai trovato il 7 nell’altra casella. Non può ripetersi nella riga.|Tocca di nuovo 7 per cancellare la nota.|Resta una possibilità. Quale cifra puoi scrivere in grande?|Disattiva le note e inserisci la cifra.|Bene! Annota solo le possibilità utili. La pulizia automatica può eliminare le note incompatibili quando inserisci una cifra.|Guarda le cifre già nella riga.|Ripeti|Note mirate|Tutte le note|L’altra casella contiene già il 7.|Le cifre piccole sono possibilità. Vedi solo le note utili.",
de:"Erste Notizen|2 und 7 fehlen. Wohin gehören sie? Eine Notiz hält eine Möglichkeit fest, ohne die Zahl einzutragen.|Aktiviere die Notizen und tippe auf 2 und 7, um sie im goldenen Feld zu notieren.|Im anderen Feld steht jetzt die 7. Sie darf in der Zeile nur einmal vorkommen.|Tippe erneut auf 7, um die Notiz zu löschen.|Nur eine Möglichkeit bleibt. Welche Zahl kannst du groß eintragen?|Schalte die Notizen aus und setze die Zahl.|Gut gemacht! Notiere nur hilfreiche Zahlen. Beim Eintragen kann die automatische Bereinigung unpassende Notizen löschen.|Schau auf die Zahlen in der Zeile.|Nochmal|Im Fokus|Alle Notizen|Im anderen Feld steht schon die 7.|Kleine Zahlen sind Möglichkeiten. Hier siehst du nur die relevanten Notizen.",
pt:"Primeiras notas|Faltam 2 e 7. Onde ficam? Uma nota guarda uma possibilidade sem preencher a casa.|Ativa as notas e toca em 2 e 7 para os anotar na casa dourada.|Encontraste o 7 na outra casa. Não pode repetir-se na linha.|Toca novamente em 7 para apagar a nota.|Só resta uma opção. Que algarismo podes colocar agora?|Desativa as notas e coloca o algarismo.|Muito bem! Anota só as opções úteis. A limpeza automática pode apagar notas incompatíveis quando colocas um algarismo.|Vê os algarismos que já estão na linha.|Repetir|Notas em foco|Todas as notas|A outra casa já tem o 7.|Os números pequenos são opções. Só aparecem as notas úteis.",
ru:"Первые заметки|Не хватает 2 и 7. Куда их поставить? Заметки помогают запомнить варианты, оставляя клетку пустой.|Включи заметки и нажми 2 и 7, чтобы записать их в золотой клетке.|В другой клетке нашлась 7. В строке она не может повторяться.|Нажми 7 ещё раз, чтобы стереть заметку.|Остался один вариант. Какую цифру можно вписать крупно?|Выключи заметки и впиши цифру.|Отлично! Записывай только полезные варианты. Автоочистка может убирать несовместимые заметки при вводе цифры.|Посмотри на цифры в строке.|Повторить|По теме|Все заметки|В другой клетке уже стоит 7.|Мелкие цифры — варианты. Видны только нужные заметки."
}
const w=i=>(copy[db.lang]||copy.fr).split('|')[i]
function run(root,page,leave,next,finish){
 let step=0,on=false,marks=new Set()
 function paint(){
 const end=step===3
 page(w(0),leave,`<div class="dPanel nCard"><strong>${end?'✓':(step+1)+' / 3'}</strong>
 <p aria-live="polite">${w(1+2*step)}</p>
 <div class="nRow">${[1,6,0,9,4,5,step?7:0,3,8].map((v,i)=>i===2?'<span class="nGold">'+(end?'2':digits.map(d=>'<i>'+ (marks.has(d)?d:'')+'</i>').join(''))+'</span>':'<span class="'+(i===6&&step?'nNew':'')+'">'+(v||'')+'</span>').join('')}</div>
 ${end?'':`<div class="nPrompt" role="status">${w(2+step*2)}</div><button class="nSwitch" aria-pressed="${on}">${icon('note')} ${msg(29)[2]} ${on?'✓':''}</button><div class="nKeys">${[2,4,7].map(d=>'<button>'+d+'</button>').join('')}</div>`}
 <div class="nNav"><button class="nReset">↺ ${w(9)}</button>${end?'<button class="nNext">'+msg(116)+'</button>':''}</div></div>`,'noteClass')
 const one=q=>root.querySelector(q)
 one('.nReset').onclick=()=>run(root,page,leave,next,finish)
 if(end){one('.nNext').onclick=next;return}
 const hint=i=>one('.nPrompt').textContent=w(i)
 one('.nSwitch').onclick=()=>{on=!on;paint()}
 root.querySelectorAll('.nKeys button').forEach(b=>b.onclick=()=>{
 const n=+b.textContent
 if(on!==(step<2))return hint(2+2*step)
 if(n===4)return hint(8)
 if(!step){
 if(marks.has(n))marks.delete(n);else marks.add(n)
 if(marks.size===2)step++
 }else if(step===1){if(n!==7)return hint(4);marks.delete(7);step++}
 else{if(n!==2)return hint(12);step++;finish()}
 buzz(10);paint()
 })
 }
 paint()
}
function toggle(root,all,fn){
 const b=document.createElement('button');b.className='nToggle';b.textContent=w(all?11:10)+' ⇄';b.ariaPressed=String(all);b.onclick=fn
 root.querySelector('.dBar').lastElementChild.replaceWith(b)
}
return {w,run,toggle}
})()

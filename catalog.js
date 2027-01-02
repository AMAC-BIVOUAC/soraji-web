// Permanent IDs, independent of display order, translation and rendering profiles.
const collections=[
 {id:'original',name:'Soraji',
  gardens:[
   {id:'glycines',jp:'Fuji',profile:0,asset:'glycine',limit:210,sound:'printemps',shore:[107,666,287,100]},
   {id:'ginkgo',jp:'Ichō',profile:1,asset:'or',limit:224,sound:'automne'},
   {id:'cascade',jp:'Taki',profile:2,asset:'jade',limit:216,sound:'zen'},
   {id:'pagode',jp:'Tō',profile:3,asset:'grue',limit:205,sound:'neige'},
   {id:'erables',jp:'Kaede',profile:4,asset:'automne',limit:184,sound:'automne'},
   {id:'sakura',jp:'Sakura',name:{"fr": "Cerisiers", "en": "Cherry trees", "es": "Cerezos", "it": "Ciliegi", "de": "Kirschen", "pt": "Cerejeiras", "ru": "Вишни"},profile:5,asset:'printemps',limit:218,sound:'printemps',shore:[411,700,315,94]},
   {id:'bambous',jp:'Chikurin',profile:6,asset:'ete',limit:224,sound:'crepuscule'},
   {id:'neige',jp:'Yuki',profile:7,asset:'hiver',limit:196,sound:'neige'},
   {id:'engawa',jp:'Engawa',name:{fr:'Véranda sous la pluie',en:'Veranda in the rain',es:'Veranda bajo la lluvia',it:'Veranda sotto la pioggia',de:'Veranda im Regen',pt:'Varanda à chuva',ru:'Веранда под дождём'},asset:'engawa',limit:210,sound:'pluie',scroll:3},
   {id:'onsen',jp:'Onsen',name:{fr:'Bain chaud sous la neige',en:'Hot spring in the snow',es:'Baño termal bajo la nieve',it:'Bagno termale sotto la neve',de:'Heiße Quelle im Schnee',pt:'Banho termal sob a neve',ru:'Горячий источник в снегу'},asset:'onsen',limit:210,sound:'onsen',scroll:3},
   {id:'kodama',jp:'Kodama',name:{fr:'La souche millénaire',en:'The thousand-year stump',es:'El tocón milenario',it:'Il ceppo millenario',de:'Der tausendjährige Baumstumpf',pt:'O cepo milenar',ru:'Тысячелетний пень'},asset:'kodama',limit:210,sound:'kodama',scroll:3},
   {id:'inari',jp:'Inari',name:{fr:'La clairière du sanctuaire',en:'The shrine clearing',es:'El claro del santuario',it:'La radura del santuario',de:'Die Lichtung des Schreins',pt:'A clareira do santuário',ru:'Поляна святилища'},asset:'inari',limit:210,sound:'inari',scroll:3},
   {id:'kabira',jp:'Kabira',name:{fr:'La terrasse du lagon',en:'The lagoon terrace',es:'La terraza de la laguna',it:'La terrazza sulla laguna',de:'Die Terrasse an der Lagune',pt:'O terraço da lagoa',ru:'Терраса над лагуной'},asset:'kabira',limit:210,sound:'kabira',scroll:3}
  ],
  frames:[
   {id:'nacre',jp:'Raden',sens:{"fr": "Incrustation de nacre", "en": "Mother-of-pearl inlay", "es": "Incrustación de nácar", "it": "Intarsio di madreperla", "de": "Perlmutteinlage", "pt": "Incrustação de madrepérola", "ru": "Инкрустация перламутром"},profile:0,rail:'nacre'}, {id:'laque',jp:'Urushi',sens:{"fr": "Laque rouge et feuilles d’or", "en": "Red lacquer and golden leaves", "es": "Laca roja y hojas doradas", "it": "Lacca rossa e foglie d’oro", "de": "Roter Lack und goldene Blätter", "pt": "Laca vermelha e folhas douradas", "ru": "Красный лак и золотые листья"},profile:1,rail:'laque'},
   {id:'jade',jp:'Hisui',sens:{"fr": "Jade veiné d’or", "en": "Jade veined with gold", "es": "Jade con vetas de oro", "it": "Giada venata d’oro", "de": "Jade mit Goldadern", "pt": "Jade com veios de ouro", "ru": "Нефрит с золотыми прожилками"},profile:2,rail:'pierre'}, {id:'grues',jp:'Tsuru',sens:{"fr": "Grues dans la nuit étoilée", "en": "Cranes in the starry night", "es": "Grullas en la noche estrellada", "it": "Gru nella notte stellata", "de": "Kraniche in der Sternennacht", "pt": "Grous na noite estrelada", "ru": "Журавли в звёздной ночи"},profile:3,rail:'nuit'},
   {id:'cedre',jp:'Sugi',sens:{"fr": "Cèdre du Japon", "en": "Japanese cedar", "es": "Cedro japonés", "it": "Cedro giapponese", "de": "Japanische Zeder", "pt": "Cedro-japonês", "ru": "Японский кедр"},profile:4}, {id:'rosier',jp:'Bara',sens:{"fr": "La rose du jardin", "en": "The garden rose", "es": "La rosa del jardín", "it": "La rosa del giardino", "de": "Die Gartenrose", "pt": "A rosa do jardim", "ru": "Садовая роза"},profile:5}, {id:'bambou',jp:'Take',sens:{"fr": "Bambou jeune et souple", "en": "Young, supple bamboo", "es": "Bambú joven y flexible", "it": "Bambù giovane e flessibile", "de": "Junger, biegsamer Bambus", "pt": "Bambu jovem e flexível", "ru": "Молодой гибкий бамбук"},profile:6},
   {id:'ardoise',jp:'Suzuri',sens:{"fr": "La pierre à encre du calligraphe", "en": "The calligrapher’s inkstone", "es": "La piedra de tinta del calígrafo", "it": "La pietra da inchiostro del calligrafo", "de": "Der Tuschstein des Kalligrafen", "pt": "A pedra de tinta do calígrafo", "ru": "Тушечница каллиграфа"},profile:7}, {id:'washi',serie:'atelier',profile:8,jp:'Washi',name:{"fr": "Papier", "en": "Paper", "es": "Papel", "it": "Carta", "de": "Papier", "pt": "Papel", "ru": "Бумага"},sens:{"fr": "Papier fait main", "en": "Handmade paper", "es": "Papel hecho a mano", "it": "Carta fatta a mano", "de": "Handgeschöpftes Papier", "pt": "Papel feito à mão", "ru": "Бумага ручной работы"}},
   // Cadres dessinés en une image ; le profil donne la matière du plateau et l'encre des lignes.
   {id:'kintsugi',serie:'atelier',profile:0,overlay:'cadre_kintsugi',wash:'#fdf5e6',edge:'#17120f',ink:'#5a4634',jp:'Kintsugi',name:{"fr": "Or", "en": "Gold", "es": "Oro", "it": "Oro", "de": "Gold", "pt": "Ouro", "ru": "Золото"},sens:{"fr": "Céramique réparée à l’or", "en": "Pottery mended with gold", "es": "Cerámica reparada con oro", "it": "Ceramica riparata con l’oro", "de": "Mit Gold geflickte Keramik", "pt": "Cerâmica reparada com ouro", "ru": "Керамика, склеенная золотом"}},
   {id:'vagues',serie:'atelier',profile:3,overlay:'cadre_vagues',wash:'#edf5f6',edge:'#0d2a42',jp:'Seigaiha',name:{"fr": "Vagues", "en": "Waves", "es": "Olas", "it": "Onde", "de": "Wellen", "pt": "Ondas", "ru": "Волны"},sens:{"fr": "Les vagues de la mer bleue", "en": "Waves of the blue sea", "es": "Olas del mar azul", "it": "Onde del mare blu", "de": "Wellen des blauen Meeres", "pt": "Ondas do mar azul", "ru": "Волны синего моря"}},
   {id:'cerisier',serie:'atelier',profile:5,overlay:'cadre_cerisier',wash:'#fff4f0',edge:'#b98f8a',jp:'Hanami',name:{"fr": "Cerisier", "en": "Cherry", "es": "Cerezo", "it": "Ciliegio", "de": "Kirsche", "pt": "Cerejeira", "ru": "Вишня"},sens:{"fr": "Contempler les cerisiers en fleurs", "en": "Admiring the cherry blossoms", "es": "Contemplar los cerezos en flor", "it": "Ammirare i ciliegi in fiore", "de": "Die Kirschblüte betrachten", "pt": "Contemplar as cerejeiras em flor", "ru": "Любование цветущей сакурой"}},
   {id:'erable',serie:'atelier',profile:4,overlay:'cadre_erable',wash:'#fbeed8',edge:'#1c110d',jp:'Momiji',name:{"fr": "Érable", "en": "Maple", "es": "Arce", "it": "Acero", "de": "Ahorn", "pt": "Bordo", "ru": "Клён"},sens:{"fr": "Les feuilles rouges de l’automne", "en": "Red leaves of autumn", "es": "Hojas rojas del otoño", "it": "Foglie rosse d’autunno", "de": "Rotes Herbstlaub", "pt": "Folhas vermelhas do outono", "ru": "Красные листья осени"}},
   {id:'kumiko',serie:'atelier',profile:6,overlay:'cadre_kumiko',wash:'#fff3d8',edge:'#8a5e30',jp:'Kumiko',name:{"fr": "Treillis", "en": "Lattice", "es": "Celosía", "it": "Graticcio", "de": "Gitter", "pt": "Treliça", "ru": "Решётка"},sens:{"fr": "Treillis de bois assemblé sans clou", "en": "Wooden lattice joined without nails", "es": "Celosía de madera sin clavos", "it": "Graticcio di legno senza chiodi", "de": "Holzgitter ohne Nägel", "pt": "Treliça de madeira sem pregos", "ru": "Деревянная решётка без гвоздей"}},
   {id:'lotus',serie:'atelier',profile:2,overlay:'cadre_lotus',wash:'#f1f7ec',edge:'#0f352f',jp:'Hasu',name:{"fr": "Lotus", "en": "Lotus", "es": "Loto", "it": "Loto", "de": "Lotos", "pt": "Lótus", "ru": "Лотос"},sens:{"fr": "Le lotus sur l’étang", "en": "Lotus on the pond", "es": "El loto en el estanque", "it": "Il loto sullo stagno", "de": "Lotos auf dem Teich", "pt": "O lótus no lago", "ru": "Лотос на пруду"}},
   {id:'naguri',serie:'bois',profile:4,overlay:'cadre_naguri',wash:'#eccf9f',edge:'#3a2110',plein:1,ink:'#4a2a14',jp:'Naguri',name:{"fr": "Herminette", "en": "Adze", "es": "Azuela", "it": "Ascia", "de": "Dechsel", "pt": "Enxó", "ru": "Тесло"},sens:{"fr": "Bois taillé à l’herminette", "en": "Wood hewn with an adze", "es": "Madera labrada con azuela", "it": "Legno sbozzato con l’ascia", "de": "Mit dem Dechsel behauenes Holz", "pt": "Madeira talhada com enxó", "ru": "Дерево, тёсанное теслом"}},
   {id:'poutre',serie:'bois',profile:8,overlay:'cadre_poutre',wash:'#e6d3b0',edge:'#241b15',plein:1,ink:'#46341f',jp:'Minka',name:{"fr": "Poutre", "en": "Beam", "es": "Viga", "it": "Trave", "de": "Balken", "pt": "Viga", "ru": "Балка"},sens:{"fr": "Vieille poutre de maison paysanne", "en": "Old farmhouse beam", "es": "Vieja viga de casa rural", "it": "Vecchia trave di casa contadina", "de": "Alter Balken eines Bauernhauses", "pt": "Velha viga de casa rural", "ru": "Старая балка сельского дома"}},
   {id:'houle',serie:'bois',profile:5,overlay:'cadre_houle',wash:'#f3c8a3',edge:'#4a1f12',plein:1,ink:'#6a2d18',jp:'Nami',name:{"fr": "Houle", "en": "Swell", "es": "Oleaje", "it": "Flutti", "de": "Dünung", "pt": "Marola", "ru": "Прибой"},sens:{"fr": "Vagues creusées à la gouge", "en": "Waves carved with a gouge", "es": "Olas talladas con gubia", "it": "Onde scavate con la sgorbia", "de": "Mit dem Hohleisen geschnitzte Wellen", "pt": "Ondas talhadas com goiva", "ru": "Волны, вырезанные стамеской"}},
   {id:'feuillage',serie:'bois',profile:4,overlay:'cadre_feuillage',wash:'#f6dfb4',edge:'#5a3514',plein:1,ink:'#63401a',jp:'Karakusa',name:{"fr": "Feuillage", "en": "Foliage", "es": "Follaje", "it": "Fogliame", "de": "Laub", "pt": "Folhagem", "ru": "Листва"},sens:{"fr": "Liane sculptée en relief", "en": "Vine carved in relief", "es": "Enredadera tallada en relieve", "it": "Rampicante scolpito in rilievo", "de": "Geschnitzte Ranke", "pt": "Trepadeira talhada em relevo", "ru": "Резная вьющаяся лоза"}},
   {id:'corde',serie:'bois',profile:8,overlay:'cadre_corde',wash:'#e2d3ba',edge:'#120e0c',plein:1,ink:'#3f352b',jp:'Yakisugi',name:{"fr": "Corde", "en": "Rope", "es": "Cuerda", "it": "Corda", "de": "Seil", "pt": "Corda", "ru": "Верёвка"},sens:{"fr": "Bois brûlé, lié de corde", "en": "Charred wood bound with rope", "es": "Madera quemada, atada con cuerda", "it": "Legno bruciato, legato con corda", "de": "Verkohltes Holz, mit Seil gebunden", "pt": "Madeira queimada, atada com corda", "ru": "Обожжённое дерево, связанное верёвкой"}},
   {id:'temple',serie:'bois',profile:4,overlay:'cadre_temple',wash:'#e6c08c',edge:'#33211a',plein:1,ink:'#5a3018',jp:'Nikkō',name:{"fr": "Temple", "en": "Temple", "es": "Templo", "it": "Tempio", "de": "Tempel", "pt": "Templo", "ru": "Храм"},sens:{"fr": "Boiserie peinte d’un vieux temple", "en": "Painted woodwork of an old temple", "es": "Madera pintada de un viejo templo", "it": "Legno dipinto di un antico tempio", "de": "Bemaltes Holz eines alten Tempels", "pt": "Madeira pintada de um velho templo", "ru": "Расписное дерево старого храма"}},
   {id:'ecorce',serie:'bois',profile:4,overlay:'cadre_ecorce',wash:'#f0d6a8',edge:'#2a1d15',plein:1,ink:'#4a3420',jp:'Mori',name:{"fr": "Écorce", "en": "Bark", "es": "Corteza", "it": "Corteccia", "de": "Rinde", "pt": "Casca", "ru": "Кора"},sens:{"fr": "La forêt : écorce et mousse", "en": "The forest: bark and moss", "es": "El bosque: corteza y musgo", "it": "Il bosco: corteccia e muschio", "de": "Der Wald: Rinde und Moos", "pt": "A floresta: casca e musgo", "ru": "Лес: кора и мох"}}
  ]}
]
// Rangement des plateaux à l'écran. Les identifiants enregistrés ne changent pas.
const series=[
 {id:'jardin',jp:'Niwa',name:{"fr": "Jardin", "en": "Garden", "es": "Jardín", "it": "Giardino", "de": "Garten", "pt": "Jardim", "ru": "Сад"},sens:{"fr": "Le jardin : un plateau pour chaque décor", "en": "The garden: one board for each scene", "es": "El jardín: un tablero para cada escena", "it": "Il giardino: una tavola per ogni scena", "de": "Der Garten: ein Brett für jede Szene", "pt": "O jardim: um tabuleiro para cada cenário", "ru": "Сад: своя доска для каждого пейзажа"}},
 {id:'atelier',jp:'Takumi',name:{"fr": "Artisan", "en": "Craft", "es": "Artesano", "it": "Artigiano", "de": "Handwerk", "pt": "Artesão", "ru": "Мастер"},sens:{"fr": "Le maître artisan : matières et motifs", "en": "The master craftsman: materials and patterns", "es": "El maestro artesano: materiales y motivos", "it": "Il maestro artigiano: materie e motivi", "de": "Der Meister: Materialien und Muster", "pt": "O mestre artesão: materiais e padrões", "ru": "Мастер: материалы и узоры"}},
 {id:'bois',jp:'Kodama',name:{"fr": "Bois", "en": "Wood", "es": "Madera", "it": "Legno", "de": "Holz", "pt": "Madeira", "ru": "Дерево"},sens:{"fr": "L’esprit des arbres : le bois façonné à la main", "en": "The spirit of trees: wood shaped by hand", "es": "El espíritu de los árboles: madera labrada a mano", "it": "Lo spirito degli alberi: legno lavorato a mano", "de": "Der Geist der Bäume: von Hand geformtes Holz", "pt": "O espírito das árvores: madeira talhada à mão", "ru": "Дух деревьев: дерево ручной работы"}}
]
function makeCatalog(packs){
 const maps={gardens:new Map(),frames:new Map()},ids=new Set()
 const valid=id=>typeof id==='string'&&/^[a-z0-9_-]+$/.test(id)
 for(const pack of packs){
  if(!valid(pack.id)||ids.has(pack.id))throw Error('Collection '+pack.id)
  ids.add(pack.id)
  for(const kind of Object.keys(maps))for(const item of pack[kind]||[]){
   const key=pack.id+'/'+item.id,terrain=kind==='gardens'
   if(!valid(item.id)||maps[kind].has(key))throw Error('ID '+key)
   if(terrain&&(!valid(item.asset)||!(item.limit>0&&item.limit<=512)))throw Error('Garden '+key)
   if(!terrain&&item.overlay&&!valid(item.overlay))throw Error('Frame '+key)
   if(item.profile!=null&&(!Number.isInteger(item.profile)||item.profile<0||item.profile>(terrain?7:8)))throw Error('Profile '+key)
   if(item.scroll!=null&&(!Number.isInteger(item.scroll)||item.scroll<0||item.scroll>7))throw Error("Scroll "+key)
   if(item.sound&&!['printemps','automne','neige','zen','crepuscule','pluie','onsen','kodama','inari','kabira'].includes(item.sound))throw Error('Sound '+key)
   maps[kind].set(key,{...item,key,pack:pack.id})
  }
 }
 const groups=kind=>packs.filter(p=>p[kind]?.length)
 const entries=(kind,pack)=>Array.from(maps[kind].values()).filter(x=>x.pack===pack)
 const text=label=>typeof label==='string'?label:label?.[db.lang]||label?.fr||label?.en
 const title=(kind,item)=>text(item.name)||msg(kind==='gardens'?1:2)[item.profile]||item.id
 const original=(kind,n)=>entries(kind,'original').find(x=>x.profile===n)
 function resolve(kind,key,legacy){
  return maps[kind].get(key)||original(kind,legacy)||original(kind,0)||maps[kind].values().next().value
 }
 function select(g,f){
  db.gardenId=g.key;db.frameId=f.key
  // Numeric fields remain compatible with older installations and animation engines.
  db.garden=g.profile??-1;db.material=f.profile??8
 }
 const garden=()=>resolve('gardens',db.gardenId,db.garden)
 const frame=()=>resolve('frames',db.frameId,db.material)
 function restore(){
  const g=garden(),f=frame()
  db.garden=g.profile??-1;db.material=f.profile??8
  // Preserve missing pack IDs if a pack is temporarily unavailable.
  db.gardenId ||= g.key;db.frameId ||= f.key
 }
 return {garden,frame,groups,entries,text,title,select,restore}
}
const catalog=makeCatalog(collections)
// Écrans fins : visuels en haute définition. Les petits appareils gardent la version légère.
const HD=!!peinture&&Math.min(screen.width,screen.height)*devicePixelRatio>=900&&(navigator.deviceMemory||4)>=4
const enHD=new Set(['day.webp', 'dusk.webp', 'morning.webp', 'night.webp', 'nearleft.webp', 'nearright.webp', 'dojo.webp', 'kakemono.png'])
const catalogAsset=file=>typeof images==='undefined'?(HD&&enHD.has(file)?'hd_'+file.replace('.png','.webp'):file):images[file]

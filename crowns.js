// Un seul vent pour tout le jardin. Il souffle toujours vers la droite.
// Entre deux rafales, seule l'ondulation douce de wind.js agit.
const rafale=(()=>{
 const cycle=38,salt=Math.random()*97
 const rnd=n=>{const v=Math.sin(n*12.9898+salt)*43758.5453;return v-Math.floor(v)}
 const centre=n=>n*cycle+10+rnd(n)*17
 const force=n=>.72+.28*rnd(n+.5)
 // Montée en une seconde, retombée plus lente. Zéro la plupart du temps.
 function env(t){
  const n=Math.floor(t/cycle),u=t-centre(n),w=u<0?1.05:2.1
  return force(n)*Math.exp(-(u*u)/(w*w))
 }
 // Nombre de rafales déjà passées, en continu : sert à déplacer sans jamais revenir en arrière.
 function total(t){
  const n=Math.floor(t/cycle)
  return n+1/(1+Math.exp(-(t-centre(n))/.5))
 }
 // Le front traverse les 800 unités du jardin en un peu plus de deux secondes.
 const retard=x=>x*.0028
 return {env,total,retard,centre,cycle,rnd}
})()
// Soraji 69. Les coordonnées sont celles des pièces entières sur les planches.
// Chaque ligne définit le rectangle transparent et le pivot absolu dans la planche.
const arbres=(()=>{
// Une seule planche en mémoire à la fois, déjà à la taille d'affichage.
const noms=['glycine','or','jade','grue','automne','printemps','ete','hiver']
let feuille=null,feuilleK=-1,attente=null
function load(k){
 if(!(k in planches)||feuilleK===k)return Promise.resolve()
 if(attente?.k===k)return attente.fin
 const mine=attente={k}
 const im=new Image,url=catalogAsset((HD?'planche_hd_':'planche_')+noms[k]+'.webp')
 if(!peinture)im.src=url
 return mine.fin=(peinture?Promise.resolve():im.decode()).then(()=>peinture?peinture.charger(url,false):typeof createImageBitmap==='function'?createImageBitmap(im):im).catch(()=>im).then(sheet=>{
  if(attente!==mine){sheet.close?.();return}
  const old=feuille;feuille=sheet;feuilleK=k;attente=null;old?.close?.()
 })
}
const rect=[
[0,0,415,478,201,356],[415,0,825,478,609,356],[825,0,1254,478,1030,356],
[0,480,415,780,35,691],[415,480,825,780,459,690],[825,480,1254,780,877,691],
[0,790,415,1254,54,1189],[415,790,825,1254,459,1188],[825,790,1254,1254,875,1188],
[0,0,418,415,183,353],[418,0,836,415,634,355],[836,0,1254,415,1006,356],
[0,418,418,780,224,710],[418,418,836,780,622,710],[836,418,1254,780,1030,727],
[0,780,418,1254,220,830],[418,780,836,1254,628,848],[836,780,1254,1254,1027,839],
[0,0,418,420,214,402],[418,0,836,420,781,58],[836,0,1254,420,933,395],
[0,420,418,836,102,808],[418,420,836,836,619,812],[836,420,1254,836,1029,777],
[0,836,418,1254,99,1211],[418,836,836,1254,532,1203],[836,836,1254,1254,1019,1168],
[0,0,418,410,222,227],[418,0,836,410,629,259],[836,0,1254,410,1034,224],
[0,420,418,809,215,624],[418,420,836,809,616,629],[836,420,1254,809,1048,621],
[0,810,418,1254,178,1177],[418,810,836,1254,463,1061],[836,810,1254,1254,1046,1050],[0,0,627,625,134,524],[628,0,1254,625,1104,527],[0,628,627,1254,222,1154],[628,628,1254,1254,1113,1151]]
rect.push(...[[0,0,418,418,212,393],[418,0,836,418,627,393],[836,0,1254,418,1023,393],[0,418,418,836,224,791],[418,418,836,817,615,790],[836,418,1254,836,1033,791],[0,836,418,1254,218,1202],[418,817,836,1254,611,1203],[836,836,1254,1254,1023,1202],[0,0,418,418,221,381],[418,0,836,418,617,380],[836,0,1254,418,1033,381],[0,418,418,836,219,771],[418,418,836,836,619,772],[836,418,1254,836,1034,771],[0,836,418,1254,221,1165],[418,836,836,1254,619,1165],[836,836,1254,1254,1037,1164]])
rect.push([0,0,1536,1024,211,909],[0,0,1536,1024,211,891],[0,0,1774,887,1515,850],[0,0,1536,1024,1378,934],
[0,0,627,550,340,324],[627,0,1254,550,921,514],[0,550,812,1254,145,1069],[812,550,1254,1254,1012,1180],
[0,0,670,545,38,453],[670,0,1254,545,918,490],[0,545,627,1254,239,1152],[627,545,1254,1254,930,1125],
[0,0,627,627,514,563],[627,0,1254,627,948,566],[0,627,627,1254,303,1134],[627,627,1254,1254,939,1108])
rect.push(...[[0,0,2172,724,2140,62],[0,0,1024,1536,205,1410],[0,0,733,650,548,523],[733,0,1254,650,973,610],[0,650,664,1254,324,1133],[664,650,1254,1254,916,1129],[0,0,615,617,326,513],[615,0,1254,617,922,530],[0,617,618,1254,318,1070],[618,617,1254,1254,918,1087]]
)
rect.push([0,0,887,887,700,7],[887,0,1774,887,1055,7])
for(let j=0;j<9;j++){
 const x=(j%3)*418,y=Math.floor(j/3)*418
 rect.push([x,y,x+418,y+418,x+209,y+249])
}
const tips=[[[546,39],[479,243],[242,433],[1134,377],[190,215],[698,381],[1059,204],[1437,233],[915,149],[203,727],[384,311],[302,126],[794,71],[1259,151],[1458,354],[933,309],[1248,269],[646,107],[336,571],[82,347],[578,300],[110,500],[299,238],[438,89],[167,98],[750,179],[1230,434],[192,945],[589,427],[811,286],[211,325],[1320,370],[800,437],[77,220],[222,554],[1021,401],[391,908]],[[1019,97],[361,403],[546,39],[134,444],[479,243],[242,433],[558,186],[996,329],[1082,256],[698,381],[396,78],[547,542],[1196,318],[302,126],[119,235],[836,146],[1259,151],[1443,292],[1303,276],[551,390],[899,314],[358,225],[1064,411],[741,274],[638,110],[198,175],[474,610],[153,920],[955,177],[220,279],[705,497],[735,176],[1379,211],[1106,157],[52,343],[906,68],[399,515],[259,900],[1151,65],[941,423],[476,133],[356,937],[194,817],[317,660],[72,543],[235,530]],[[1476,344],[1031,527],[1310,327],[1339,502],[773,790],[884,654],[470,599],[239,526],[885,520],[1150,456],[1200,570],[1712,207],[621,637],[590,754],[1682,70],[1574,397],[67,558],[1391,168],[1555,160],[1188,222],[369,528],[1462,243],[1190,339],[340,723],[1607,259],[1699,316],[723,528],[183,636],[1310,230],[1510,71],[784,684],[1549,750],[1005,740],[1089,635],[498,820],[1461,481],[1675,438],[874,757]],[[524,151],[1467,235],[92,212],[1148,267],[1088,97],[234,83],[1259,151],[950,161],[698,172],[349,308],[359,146],[829,46],[1414,73],[820,249]]]
const fix={...{"74_-1852_250":[-1851,250],"74_-1680_307":[-1658,330],"74_-1340_381":[-1356,372]},...{"67_-60_-208":[-52,-215],"67_120_-265":[120,-266],"68_-137_-329":[-143,-340]},"39_-399_-399":[-399,-397],"39_-325_-426":[-324,-423],"39_31_-425":[26,-430],"39_51_-449":[53,-446],"39_77_-412":[77,-414],"39_-120_-410":[-128,-409],"39_-413_-236":[-412,-235],"39_-367_-247":[-371,-241],"39_-319_-282":[-321,-286],"39_-269_-286":[-270,-284],"39_-177_-223":[-168,-216],"39_-127_-230":[-127,-229],"7_210_-269":[211,-269],"7_293_-310":[296,-307],"7_260_-192":[259,-184],"7_168_-79":[167,-77],"7_277_-301":[279,-295],"7_286_-309":[292,-303],"7_155_-82":[155,-78],"36_-78_-283":[-77,-282],"36_-15_-303":[-13,-303],"36_-32_-374":[-13,-377],"36_10_-385":[10,-384],"36_43_-391":[42,-384],"36_110_-461":[113,-456],"36_136_-437":[141,-431],"36_186_-450":[187,-449],"36_144_-409":[144,-410],"36_73_-300":[72,-304],"36_257_-434":[257,-435],"36_300_-417":[300,-416],"36_333_-418":[333,-417],"36_244_-325":[244,-322],"36_362_-367":[362,-368],"36_410_-349":[412,-344],"36_357_-320":[345,-318],"36_306_-287":[310,-286],"36_406_-213":[406,-211],"36_170_-234":[170,-233],"36_200_-201":[200,-202],"36_262_-191":[261,-189],"36_390_-260":[389,-261],"7_274_-303":[276,-294],"38_-133_-209":[-130,-201],"38_270_-271":[270,-272],"38_16_-442":[20,-442],"38_91_-417":[89,-419],"38_-98_-388":[-95,-385],"4_300_-158":[300,-161],"4_300_-90":[301,-90],"8_55_-121":[53,-121],"8_140_-173":[142,-172],"8_161_-258":[155,-255],"8_210_-282":[218,-282],"8_300_-312":[304,-306],"8_207_-82":[209,-78],"37_-409_-306":[-401,-297],"37_-343_-314":[-342,-312],"37_-303_-325":[-303,-324],"37_-234_-392":[-231,-397],"37_-167_-441":[-167,-444],"37_-117_-436":[-117,-432],"37_-91_-448":[-98,-445],"37_2_-372":[3,-371],"37_29_-413":[32,-411],"37_67_-360":[66,-360],"37_64_-275":[62,-278],"37_-433_-187":[-424,-189],"37_-389_-202":[-386,-199],"37_-374_-107":[-369,-111],"37_-254_-110":[-254,-111],"37_-191_-198":[-191,-197],"37_-410_-204":[-404,-194],"7_277_-299":[279,-295],"38_232_-276":[232,-274],"8_198_-270":[209,-262],"8_300_-303":[301,-302],"8_203_-77":[204,-75],"8_288_-310":[295,-297],"8_149_-238":[150,-239],"8_185_-79":[185,-70]}
const {sin,cos,PI}=Math,rad=PI/180
// Fougères, herbes et buissons : quatre tiges découpées en éventail depuis le pied.
// Chaque tige est un morceau entier du dessin, tourné sans étirement.
const souples=new Set([24,55,56,57,63,67,69,70,71,72,73,78,79,80,81,82,83])
// Grandes ramures : le feuillage peint est séparé du bois, puis partagé en bouquets entiers.
// Chaque bouquet pivote sur son attache. Le bois ne bouge qu'avec l'arbre.
const ramures={58:['or',18],59:['rose',18],60:['rouge',20],61:['grappe',17],64:['pin',12],65:['pin',7],68:['pin',9],76:['pin',7],74:['rouge',9],84:['rouge',8],85:['rouge',8]}
const troncs=new Set([36,38,58,59,60,64,68,75,76])
// Premier passage : toutes les ombres, en une seule couche. Second passage : les plantes.
let passe=false
const poser=(c,r)=>passe?c.ombre(feuille,r,-1.7,2.6,.25):c.drawImage(feuille,r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7])
function compile(k){
 let nodes=[],seed=457+k*61
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function piece(p,i,x,y,s,a=0,amp=1,flip=1,float=0){
 if(p){let snap=fix[p.i+"_"+x+"_"+y];if(snap)[x,y]=snap}
 let q={i,x,y,s,a,amp,flip,float,phase:6.28*rnd(),freq:1.45+rnd(),children:[],wx:p?p.wx+x*p.side*p.ws:x,ws:(p?p.ws:1)*s,side:(p?p.side:1)*flip}
 ;(p?p.children:nodes).push(q);return q
 }
 function tree(i,x,y,s,a){
 const root=piece(null,58+i,x,y,s,a,.51)
 let [,,,,ox,oy]=rect[root.i]
 for(let [j,[u,v]] of tips[i].entries()){
 if(v>[470,614,777,360][i])continue
 let size=[.31,.19,.24,.16][i]+[.14,.11,.14,.18][i]*rnd()
 if(i<3&&j%3===1&&j%2)continue;let id=i===3?17:86+i*3+j%3
 piece(root,id,u-ox,v-oy,size,i===3?rnd()*72-36:rnd()*90-45,4+rnd()*3,rnd()<.5?1:-1)
 if(i===3&&j%3===0)piece(root,15,u-ox,v-oy,.21+rnd()*.19,rnd()*12-6,5)
 }
 return root
 }
 function plant(i,x,y,w,dir=1,a=0){
 return piece(null,i,x,y,w/(rect[i][2]-rect[i][0]),a,i===68?.74:2.2,dir)
 }
 function bank(x,y,w){
 plant(71,x,y,w)
 tuft(x,y,w*.55,21,3)
 }
  function tuft(x,y,h,type=20,n=7){
 for(let j=0;j<n;j++){
 let dir=j%2?1:-1
 piece(null,type,x+dir*rnd()*h*.12,y+rnd()*h*.04,h*(.58+rnd()*.48)/370,dir*(j/n*63-35),type===20?5.7:3.3,dir)
 }}
 function flowers(x,y,h,type){
 tuft(x,y,h*.66)
 for(let j=-1;j<2;j++)piece(null,type,x+j*h*.08,y,h*(j?.76:1)/380,j*22,3.8,j===1?-1:1)
 }
 function water(i,x,y,s,a=0){piece(null,i,x,y,s,a,1.65,1,1)}
 function snow(x,y,w){piece(null,35,x,y,w/284,0,0)}
 function cane(x,y,w,a){
 const q=piece(null,18,x,y,w/50,a,.84)
 let parent=q
 for(let j=0;j<Math.ceil(y/(w*7.3));j++){
 if(j)parent=piece(parent,18,0,-367,1,0,.14)
 for(let u of [-290,-180,-72]){
 if(y+(u-367*j)*w/50>y*.53||rnd()<.17)continue
 let dir=rnd()<.5?1:-1
 piece(parent,19,0,u,(2.3+rnd()*1.7)/w*4,dir*(rnd()*38-14),4.4,dir)
 }}
 }
 if(k===0){
 tree(3,744,414,.49,0)
 plant(80,734,452,92);plant(71,778,565,84);
 // îlot aux pierres, à gauche
 plant(73,160,262,46);plant(72,32,262,46,-1);tuft(124,300,20,21,3)
 // berge et bassin
 plant(81,46,537,104);plant(73,107,576,84);plant(72,196,606,56);tuft(158,622,26,20,4)
 flowers(252,636,42,22)
 plant(72,96,760,70,-1);plant(71,40,772,62)
 // groupe du premier plan
 plant(81,570,684,88,-1);plant(72,640,668,40);plant(71,694,690,58);plant(55,744,684,72);tuft(604,696,24,21,3)
 water(29,160,681,.11);water(29,215,716,.086);water(29,260,730,.075);water(28,196,752,.12);water(29,330,762,.07)
 }
 if(k===1||k===5){
 if(k===1){
 tree(0,25,389,.49,0)
 plant(72,104,412,52);tuft(132,440,22,21,3)
 plant(67,765,231,84,-1);plant(24,745,231,56,1,-17);
 // petit érable rouge en contrepoint du jaune
 let rouge=piece(null,60,30,612,.125,0,.8,-1)
 for(let [u,v,id] of [[1310,327,92],[885,520,93],[470,599,94],[1031,527,92]])piece(rouge,id,u-1515,v-850,.8,rnd()*60-30,4)
 plant(83,196,690,62);plant(72,38,650,58,-1);tuft(92,618,24,21,3)
 plant(82,604,706,92,-1,-7);plant(83,470,716,56);plant(72,540,722,44,-1);tuft(420,728,22,21,3)
 plant(83,772,530,58,-1);plant(72,780,474,44,-1)
 }else{
 tree(1,36,377,.49,-6)
 plant(67,748,126,104);plant(72,700,176,44);plant(55,704,130,58)
 plant(73,770,366,50,-1);plant(72,716,362,34)
 plant(73,782,452,58);plant(73,639,610,76);tuft(612,622,22,21,3)
 plant(72,398,688,52);plant(73,476,672,62);plant(83,270,741,80);plant(55,346,668,66);plant(81,196,772,62,-1)
 plant(72,736,708,74,-1);tuft(158,452,26,21,3);plant(72,42,470,48,-1)
 plant(72,36,694,46,-1);plant(83,166,698,48);tuft(114,702,22,21,3)
 }
 }
 if(k===2){
 // Le sable domine. Chaque plante pousse sur une touche de mousse ou au pied d'une pierre.
 let erable=piece(null,36,66,262,.50,0,.5)
 for(let [j,[x,y]] of [[-77,-282],[-13,-303],[-13,-377],[42,-384],[113,-456],[187,-449],[144,-410],[72,-304],[257,-435],[333,-417],[244,-322],[412,-344],[310,-286],[170,-233],[389,-261]].entries()){
 piece(erable,14,x,y,.27+rnd()*.15,rnd()*80-40,3.6,rnd()<.5?1:-1)
 }
 plant(71,34,282,66);plant(72,98,272,52,-1);tuft(124,268,22,21,3)
 plant(73,712,214,46);plant(72,782,318,54,-1)
 plant(72,150,430,30);tuft(192,426,16,21,3)
 flowers(262,634,44,22);plant(72,345,622,48,-1)
 plant(73,524,624,44);tuft(562,618,19,21,3)
 plant(68,74,672,200);plant(71,132,682,66)
 plant(69,706,752,120,-1);plant(72,648,752,60);plant(71,752,764,58,-1)
 }
 if(k===3){
 // Forêt lointaine : petite et groupée, pour que la pagode domine.
 for(let [x,y,w,id,dir] of [[24,96,74,77,1],[66,74,58,77,-1],[262,60,64,77,1],[300,78,82,77,-1],[340,64,60,77,1],[384,82,70,76,1],[640,58,54,77,1],[676,72,70,77,-1],[716,94,90,77,1],[770,84,76,77,-1]]){
 let p=plant(id,x,y,w,dir);p.amp=.75
 }
 plant(63,40,210,84);plant(79,178,214,40);plant(78,212,208,42);plant(79,28,236,36,-1)
 plant(79,372,172,32);plant(79,596,212,34);plant(78,732,290,40);plant(79,690,304,32,-1)
 // bosquet de gauche
 let petit=plant(76,56,452,150);petit.amp=.7
 plant(63,104,478,54);plant(78,34,492,54);plant(79,142,492,42);plant(79,12,500,38)
 plant(76,792,628,236)
 plant(79,770,624,46);plant(78,712,716,84,-1);plant(79,668,722,44);plant(63,766,722,62,-1)
 plant(79,268,658,46);plant(79,338,684,36,-1);plant(78,146,634,52);plant(79,644,232,40);plant(79,480,694,36)
 }
 if(k===4){
 tree(2,721,794,.375,0)
 // Une seule ramure entre par le haut, au-dessus du mur.
 let right=piece(null,85,470,-14,.165,-8,1.9)
 let arm=plant(74,640,-12,270);arm.amp=1.25
 for(let [x,y,j,a] of [[460,369,10,140],[1053,547,45,165],[1780,225,44,132]]){
 piece(arm,92+j%3,x-2140,y-62,.42+rnd()*.2,a*.28,4.2)
 }
 piece(null,84,742,-14,.15,-5,2)
 plant(72,200,170,48);plant(83,262,150,44);tuft(56,252,28,21,3);plant(73,34,206,44,-1);tuft(168,196,22,21,3)
 plant(83,678,214,40);tuft(736,216,20,21,3)
 // îlot du bas à gauche
 plant(82,52,668,74);plant(83,112,682,66);plant(72,158,672,40);tuft(84,690,24,21,3)
 plant(72,742,786,66);plant(83,668,776,58,-1);tuft(610,784,24,21,3)
 }
 if(k===6){
 for(let a of [[86,498,13,6],[52,506,15,-3],[74,728,15,-3],[34,740,18,2]])cane(...a)
 plant(71,26,500,66);plant(72,96,508,54,-1);plant(73,132,504,40);plant(72,30,742,70,-1);plant(71,96,748,50);tuft(120,734,30,20,4)
 plant(72,264,706,84);plant(71,300,664,60);plant(81,338,640,58);tuft(376,632,20,21,3)
 plant(69,286,746,62);plant(72,350,756,56,-1);plant(73,470,776,60)
 piece(null,18,544,25,.265,55,0)
 plant(70,664,124,132);plant(71,612,146,76);plant(72,690,146,52);plant(72,322,146,40,-1);plant(73,716,168,46);tuft(560,152,18,21,3)
 plant(72,728,306,40,-1);plant(73,790,310,50);tuft(712,312,18,21,3)
 plant(73,768,465,66);plant(71,700,470,56);plant(81,734,450,50)
 water(28,683,635,.14);water(28,569,686,.104);water(29,620,664,.07);water(29,726,676,.08)
 }
 if(k===7){
 water(62,589,100,.201,-6)
 for(let [x,y,w,id,dir] of [[49,126,112,63,1],[126,166,66,78,1],[204,202,38,79,1],[28,434,64,79,1],[64,446,46,79,-1],[52,248,52,63,1],[770,373,88,63,-1],[648,420,42,79,1],
 [690,664,66,78,1],[742,660,84,63,-1],[776,676,52,79,1],[624,684,40,79,-1]]){
 plant(id,x,y,w,dir,rnd()*16-8)
 }
 piece(null,64,36,763,.63,1,.75)
 plant(79,62,770,40);plant(79,300,776,48);plant(79,336,784,36,-1)
 }
  function draw(c,q,t,wind){
 let u=t-q.wx*.0013-q.phase*.048
 let r=1.15*q.amp*Math.tanh(wind(u)+.23*sin(q.freq*u+q.phase)+.13*sin(3.62*u+q.phase*2))
 if(souples.has(q.i))r*=.6
 // Sous la rafale, tout penche du même côté : les tiges vers la droite, les grappes suspendues aussi.
 const e=rafale.env(t-rafale.retard(q.wx)-q.phase*.05)
 if(e>.01){
  const [,top,,low,,py]=rect[q.i],pend=(py-top)/(low-top)<.4
  r+=e*(pend?-1:1)*q.side*q.flip*Math.min(14,q.amp*3)*(.76+.24*sin(6.4*t+q.phase))
 }
 if(troncs.has(q.i))r*=.35
 const piece=planche[q.side<0?q.i+'m':q.i]
 if(!piece)return
 c.save()
 // Le sol reste fixe pendant le balancement. Les racines passent derrière le relief existant.
 if(q.i===58||q.i===59||q.i===75){
 c.beginPath();c.moveTo(-50,-150);c.lineTo(900,-150);c.lineTo(900,800)
 if(q.i===58){c.lineTo(116,406);c.bezierCurveTo(89,387,76,395,61,392);c.bezierCurveTo(35,387,24,413,-20,412)}
 if(q.i===59){c.lineTo(154,361);c.bezierCurveTo(123,389,97,372,81,378);c.bezierCurveTo(55,373,38,406,-20,401)}
 if(q.i===75){c.lineTo(220,394);c.bezierCurveTo(155,380,73,343,-10,349)}
 c.closePath();c.clip()
 }
 c.translate(q.x,q.y)
 if(!passe&&(q.i===76||q.i===77||q.i===65)){
 let radius=q.i===76?24:29
 c.save();c.scale(radius,7);let shade=c.createRadialGradient(0,0,0,0,0,1)
 shade.addColorStop(0,'#1c184690');shade.addColorStop(1,'#28205b00');c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore()
 }
 if(q.float){c.translate(1.35*sin(.75*t+q.phase),.94*sin(1.42*t+q.phase));r+=.68*sin(1.63*t+q.phase)}
 if(!passe&&q.i===62){
 c.save();c.beginPath();c.moveTo(43,9);c.quadraticCurveTo(53,14,66-1.35*sin(.75*t+q.phase),10-.94*sin(1.42*t+q.phase));c.strokeStyle='#79563c';c.lineWidth=1.6;c.stroke();c.restore()
 }
 c.rotate((q.a+r)*rad);c.scale(q.s*q.flip,q.s)
 const f=piece.t,m=piece.p&&piece
 if(f){
  // Le fond reste posé, assombri, puis chaque tige tourne autour du pied. Aucune déformation.
  poser(c,piece.b)
  f.forEach((s,j)=>{
   const v=t-q.wx*.0013-j*.31-q.phase,a=q.amp*(.62*sin(1.35*v+j*1.9)+.38*sin(2.3*v+j*4.1))+e*q.side*q.flip*q.flip*(1.4*sin(7.2*t+j*1.7+q.phase)+.9*j*.3)
   c.save();c.rotate(Math.max(-4.5,Math.min(4.5,a))*rad);poser(c,s);c.restore()
  })
 }else if(m){
  if(m.b)poser(c,m.b)
  const dir=q.side*(m.pend?-1:1)
  for(const [r,px,py,pwx] of m.p){
   // Phase liée à la position : l'onde passe d'un bouquet au suivant.
   const place=q.wx+pwx*q.side*q.s,v=t-place*.0062
   const z=rafale.env(t-rafale.retard(place)),force=m.pend?1.35:1
   const a=force*(1.25*sin(1.25*v)+.7*sin(2.3*v+py*.01))+dir*z*(m.pend?13:7.5)*(.74+.26*sin(6.2*v+py*.01))
   c.save();c.translate(px,py);c.rotate(a*rad);poser(c,r);c.restore()
  }
 }else if(piece.b)poser(c,piece.b)
 for(let child of q.children)draw(c,child,t,wind)
 c.restore()
 }
 const planche=(HD?planchesHD:planches)[k]||{}
 // Une plante entièrement hors de l'écran n'est pas dessinée.
 const portee=new Map(nodes.filter(q=>!q.children.length).map(q=>{const [x,y,r,b]=rect[q.i];return [q,Math.hypot(r-x,b-y)*q.s+14]}))
 let paint=(c,t,wind,gauche=-1e9,droite=1e9)=>{
  if(feuilleK!==k){load(k);return}
  const tour=()=>{for(let q of nodes){const z=portee.get(q);if(z&&(q.x+z<gauche||q.x-z>droite))continue;draw(c,q,t,wind)}}
  if(c.gpu){passe=true;c.ombres(true);tour();passe=false;c.ombres(false)}
  tour()
 }
 paint.nodes=nodes;return paint
}
function oublier(){feuille=null;feuilleK=-1;attente=null}
return {compile,load,oublier}
})()

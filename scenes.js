// Plan de redessin, repères sur 1254 unités
const gardens=[
{name:'Glycines',parts:[['pergola',1145,121,'fixe'],['grappes',727,67,'balance'],['liane',1167,336,'fixe'],['iris',171,832,'balance'],['bambou',1132,740,'fixe'],['bassin',410,1188,'eau'],['nenuphars',287,1101,'flotte']],rings:[[184,1051,31],[537,1154,38]],fish:[[431,1210,112,17]]},
{name:'Ginkgo',parts:[['tronc',78,573,'fixe'],['branches',324,81,'balance'],['feuilles',450,175,'chute'],['pont',1116,609,'fixe'],['ruisseau',605,1085,'eau'],['erable',938,997,'balance']],rings:[[1152,785,26],[596,1082,25]],glints:[[1165,728,18,42]]},
{name:'Cascade',parts:[['rochers',475,50,'fixe'],['chute_haute',696,49,'eau'],['chute_mediane',639,135,'eau'],['chute_basse',668,222,'eau'],['ecume',660,285,'eau'],['pin',66,948,'fixe'],['branches',136,790,'balance'],['hortensias',711,1158,'balance']],falls:[[696,48,78,52,1],[636,134,126,56,-8],[667,228,176,49,9]],rings:[[667,289,107],[487,282,30],[1192,316,26]]},
{name:'Pagode',parts:[['temple',219,325,'fixe'],['fenetres',220,292,'lumière'],['sapins',819,214,'balance'],['lanterne',975,1012,'lumière'],['pin',1178,958,'balance'],['baies',1159,1084,'balance']],lights:[[975,1012,78],[220,292,70],[217,217,54],[216,158,43]]},
{name:'Érables',parts:[['pierres',197,276,'fixe'],['mousse',306,249,'fixe'],['mur',1020,167,'fixe'],['tronc',1111,1095,'fixe'],['branche',736,1115,'balance'],['feuilles',545,985,'chute']]},
{name:'Sakura',parts:[['cerisier',80,634,'fixe'],['fleurs',408,187,'balance'],['petales',325,253,'chute'],['roseaux',747,967,'balance'],['berge',1015,925,'fixe'],['ruisseau',965,1159,'eau']],rings:[[982,1131,28],[805,1179,25]]},
{name:'Bambous',parts:[['chaumes',123,565,'balance'],['feuilles',287,125,'balance'],['vasque',724,203,'fixe'],['bec',738,118,'fixe'],['jet',730,130,'eau'],['fougeres',560,1147,'balance'],['lotus',983,1031,'flotte']],drop:[732,127,64],fish:[[1056,1100,91,23]],rings:[[1161,913,41],[1116,1174,38]]},
{name:'Neige',parts:[['lac',582,136,'eau'],['ponton',1103,218,'fixe'],['amarre',998,190,'fixe'],['barque',899,173,'fixe'],['pin',102,1093,'fixe'],['rameaux',651,1059,'balance'],['baies',1149,596,'balance']],glints:[[935,70,94,46],[758,112,58,56]],rings:[[542,162,49]]}
]
const sprites={}

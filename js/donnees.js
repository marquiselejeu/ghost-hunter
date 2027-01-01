/* =====================================================================
   DONNÉES
   ===================================================================== */
const RAR={'Commun':'#c9c1e8','Peu commun':'#7cffb2','Rare':'#36d6ff','Très rare':'#c38bff','Légendaire':'#ffcf4a'};

const TYPES={
  bob:{name:'Bob le Drap',rar:'Commun',g:0,val:10,size:14,alpha:.82,spd:7,w:.7,cap:1.2,col:'#f4f1ff',glow:'#b9a8ff',el:[-4,18],w8:30,
    line:'Il a dit « Bouh ». Sans grande conviction.',says:['Bouh ?','Bouh.','C’est pour un sondage'],
    info:{hab:'Partout, mais surtout sous les draps fraîchement lavés.',aime:'Faire « Bouh ». Les machines à 30°.',deteste:'L’adoucissant parfum lavande.',astuce:'Le plus facile. Si tu le rates, on ne dira rien. Enfin si, un peu.',bio:'Fantôme d’entrée de gamme livré sans option. Il hante par habitude, comme on va au bureau.'}},
  gerard:{name:'Gérard du Placard',rar:'Commun',g:0,val:15,size:20,alpha:.8,spd:4,w:.45,cap:2,col:'#ffe0a8',glow:'#ffb35c',el:[-6,12],w8:22,
    line:'Gérard réclame son avocat. Spectral, l’avocat.',says:['Occupé !','Fermez la porte !','J’ai mes droits'],
    info:{hab:'Placards, dressings, derrière les manteaux d’hiver.',aime:'Les cintres en bois. Sa moustache.',deteste:'Le rangement minimaliste.',astuce:'Lent mais costaud : il faut tenir l’aspiration longtemps.',bio:'Hante le même placard depuis 1974. Refuse catégoriquement d’en sortir. Du placard.'}},
  mamie:{name:'Mamie Courant d’Air',rar:'Peu commun',g:0,val:25,size:13,alpha:.66,spd:5,w:.55,cap:1.5,col:'#d9c8ff',glow:'#a58bff',el:[0,22],w8:16,
    line:'Elle voulait juste savoir si tu mangeais assez.',says:['Tu as mangé ?','Mets un pull !','Tu as maigri'],
    info:{hab:'Courants d’air, fenêtres mal fermées.',aime:'Te resservir. Tricoter (voir Chaussettophage).',deteste:'Les portes qui claquent. Que tu sortes sans pull.',astuce:'Elle flotte haut : lève le téléphone.',bio:'Elle traverse les murs pour vérifier que tu as bien mangé. Ça part d’un bon sentiment.'}},
  bebe:{name:'Bébé Bouh',rar:'Peu commun',g:0,val:20,size:8,alpha:.85,spd:6,w:1.2,cap:.9,col:'#fff4e0',glow:'#ffd48a',el:[-8,14],w8:14,
    line:'Il a fait un rot ectoplasmique. Félicitations.',says:['Bouh-bouh !','Areuh','Pas sieste !'],
    info:{hab:'Chambres d’enfants, coffres à jouets.',aime:'Sa tétine. Faire « Bouh-bouh ».',deteste:'La sieste. Les adultes qui disent « gouzi-gouzi ».',astuce:'Il rebondit dans tous les sens : attends qu’il redescende dans le viseur.',bio:'Il essaie de faire peur, mais il est beaucoup trop mignon. Il le vit très mal.'}},
  wifi:{name:'Spectre Wi-Fi',rar:'Rare',g:1,val:40,size:12,alpha:.7,spd:6,w:.9,cap:1.5,col:'#a8f4ff',glow:'#36d6ff',el:[2,24],w8:12,
    line:'Déconnecté. Il cherche encore le mot de passe.',says:['404 !','Connexion…','Mot de passe ?'],
    info:{hab:'Près de la box internet, de préférence en pleine visio.',aime:'La fibre. Les mots de passe à rallonge.',deteste:'« Vous avez essayé d’éteindre et de rallumer ? »',astuce:'Il se téléporte en grésillant : anticipe le saut.',bio:'Esprit numérique né d’un téléchargement bloqué à 99 %. Il bugue, mais avec style.'}},
  frigo:{name:'Frigo-Fantôme',rar:'Peu commun',g:1,val:30,size:15,alpha:.75,spd:3,w:.4,cap:1.6,col:'#d8f1ff',glow:'#7fd0ff',el:[-2,10],w8:14,
    line:'Il a laissé la porte ouverte. Ta facture d’électricité pleure.',says:['Brrr','Plus de beurre','Je regarde juste'],
    info:{hab:'Frigos, congélateurs, rayon surgelés.',aime:'Ouvrir le frigo à 3 h du matin juste pour regarder dedans.',deteste:'Qu’on referme la porte trop vite.',astuce:'Lent, il traîne à hauteur des yeux. Une proie parfaite.',bio:'Il ne mange rien. Il regarde. Longtemps. Comme toi, en fait.'}},
  comptable:{name:'Jean-Mi le Comptable',rar:'Rare',g:2,val:45,size:13,alpha:.78,spd:5,w:.5,cap:1.6,col:'#e8e6f0',glow:'#9aa0b8',el:[0,16],w8:10,
    line:'Il demande un reçu pour sa capture. En trois exemplaires.',says:['Justificatif ?','TVA !','Case 4B'],
    info:{hab:'Bureaux, tiroirs à factures, déclarations d’impôts.',aime:'Les tableurs. Les trombones bien alignés.',deteste:'Les notes de frais sans justificatif.',astuce:'Il avance en ligne droite et fait demi-tour, très régulier. Prévisible comme un bilan annuel.',bio:'Mort en remplissant une note de frais. Toujours pas remboursée. Il attend.'}},
  timide:{name:'La Timide',rar:'Rare',g:2,val:60,size:9,alpha:.26,spd:2,w:.4,cap:1.2,col:'#ffd0e6',glow:'#ff8cc0',el:[-12,28],w8:9,
    line:'Elle s’excuse d’avoir dérangé. Trois fois.',says:['Pardon…','Désolée…','…'],
    info:{hab:'Derrière les rideaux, dans les coins, n’importe où sauf sous les projecteurs.',aime:'Le silence. Les excuses.',deteste:'Être regardée. Donc toi, là, maintenant.',astuce:'Presque invisible, et elle s’écarte du viseur. Approche doucement, sans la fixer.',bio:'Elle hante sur la pointe des pieds. Elle n’a pas de pieds, c’est dire si elle est discrète.'}},
  selfie:{name:'Lady Selfie',rar:'Rare',g:3,val:55,size:12,alpha:.8,spd:8,w:1,cap:1.4,col:'#ffe3f5',glow:'#ff6fd0',el:[0,20],w8:9,
    line:'Elle a voulu une photo avec toi. Elle n’apparaît pas dessus.',says:['#hanté','Mon bon profil','Story !'],
    info:{hab:'Miroirs, salles de bain bien éclairées, couchers de soleil.',aime:'Les filtres. Son profil gauche.',deteste:'Les photos floues. Les fantômes ne sortent jamais sur les photos, et ça la rend folle.',astuce:'Elle bouge vite, mais quand elle prend la pose (flash), elle s’immobilise : aspire à ce moment-là.',bio:'1,2 million d’abonnés dans l’au-delà. Elle n’a jamais vu son reflet, mais elle a confiance.'}},
  raleur:{name:'Le Râleur',rar:'Très rare',g:3,val:70,size:12,alpha:.75,spd:5,w:.6,cap:1.8,col:'#d0d6c4',glow:'#9fb08a',el:[-6,16],w8:7,
    line:'« C’est scandaleux. » Il a raison, mais c’est ton bocal maintenant.',says:['Pfff','N’importe quoi','Lâche-moi !'],
    info:{hab:'Partout où il y a quelque chose à critiquer. Donc partout.',aime:'Rien.',deteste:'Tout. Et surtout qu’on le vise.',astuce:'Il fuit le viseur en soufflant. Une fois qu’il est pris dans le rayon, ne lâche plus.',bio:'Hante les gens qui mettent le rouleau de papier toilette dans le mauvais sens. Il a beaucoup de travail.'}},
  chaussette:{name:'Le Chaussettophage',rar:'Très rare',g:4,val:80,size:5,alpha:.8,spd:20,w:1.8,cap:1,col:'#c6ffd9',glow:'#4dff95',el:[-20,-6],w8:7,
    line:'34 chaussettes gauches dans l’estomac. Mystère résolu.',says:['Miam !','Gauche !','Slurp'],
    info:{hab:'Sous les meubles, au ras du sol, dans les machines à laver.',aime:'Les chaussettes gauches. Exclusivement.',deteste:'Les chaussettes droites (« c’est pas pareil »).',astuce:'Minuscule et très rapide, il rase le sol : baisse le téléphone.',bio:'Responsable de 97 % des disparitions de chaussettes dans le monde. Les 3 % restants : le Râleur, par vengeance.'}},
  roi:{name:'Sa Majesté Drap Ier',rar:'Légendaire',g:5,val:300,size:22,alpha:.88,spd:3,w:.3,cap:4,col:'#fff7d6',glow:'#ffcf4a',el:[4,20],w8:2,
    line:'Sa Majesté exige un bocal en cristal. Elle aura un bocal à cornichons.',says:['À genoux !','Insolent !','Nous sommes ravi'],
    info:{hab:'Les greniers des châteaux. Faute de château : ton grenier.',aime:'Les révérences, le velours, qu’on l’appelle « Votre Majesté ».',deteste:'Les roturiers armés d’un aspirateur.',astuce:'Il résiste très longtemps et se débat comme un beau diable. Améliore ton moteur d’abord, ou utilise l’Appât royal.',bio:'Monarque absolu de l’au-delà depuis 1643. Personne ne l’a couronné : il a mis la couronne et personne n’a osé rien dire.'}},
  // --- Esprits de la nuit, des lieux et du matériel spécial ---
  // night : sort dans le noir ou après 20 h · place : ne vit que dans ce lieu · ir : invisible sans vision infrarouge
  lulu:{name:'Lulu la Veilleuse',rar:'Commun',g:0,night:true,val:20,size:10,alpha:.85,spd:4,w:.6,cap:1.2,col:'#fff3b8',glow:'#ffe14a',el:[-6,16],w8:22,
    line:'Elle s’est éteinte. Puis rallumée. Puis éteinte.',says:['Clic','Dors bien !','J’éclaire, moi'],
    info:{hab:'Tables de nuit et couloirs sombres. Ne sort que la nuit ou dans le noir.',aime:'Rassurer les enfants. Attirer les papillons.',deteste:'Les ampoules basse consommation.',astuce:'Elle clignote : repère sa lueur, même hors du faisceau de ta lampe.',bio:'Seul fantôme qui a peur du noir. C’est pour ça qu’elle s’allume.'}},
  somnambule:{name:'Le Somnambule',rar:'Peu commun',g:1,night:true,val:35,size:14,alpha:.75,spd:4,w:.3,cap:1.9,col:'#cdd6ff',glow:'#7f92ff',el:[-4,10],w8:16,
    line:'Il dort encore. Ne le réveille pas, il est du matin.',says:['Zzz…','Cinq minutes…','Ron pschitt'],
    info:{hab:'Couloirs, quais déserts, escaliers. La nuit uniquement.',aime:'Son oreiller. Les matelas à mémoire de forme (il n’en a plus, de forme).',deteste:'Les réveils. Surtout ceux qui font coin-coin.',astuce:'Très lent tant qu’il dort. Il se réveille en pleine aspiration et panique : ne lâche rien.',bio:'Il ignore qu’il est mort. Personne n’ose lui dire, il dort si bien.'}},
  incognito:{name:'L’Incognito',rar:'Rare',g:1,ir:true,val:75,size:13,alpha:.045,spd:4,w:.5,cap:1.5,col:'#cfc4b0',glow:'#8a7a5a',el:[-4,16],w8:9,
    line:'Il nie être un fantôme. Il nie aussi la moustache.',says:['Je suis un lampadaire','Ne me regardez pas','Quel fantôme ?'],
    info:{hab:'Juste là. Non, là. Raté.',aime:'Les imperméables, les fausses moustaches, les journaux troués.',deteste:'La vision infrarouge. C’est de la triche.',astuce:'Invisible à l’œil nu : il faut une vision infrarouge, une lampe UV, ou beaucoup de chance avec le radar.',bio:'Agent secret si secret que son agence a oublié de l’embaucher.'}},
  baron:{name:'Baron de Courtepaille',rar:'Rare',g:1,place:'manoir',val:65,size:16,alpha:.8,spd:5,w:.5,cap:2,col:'#e6d8ff',glow:'#b06bff',el:[-2,16],w8:14,
    line:'Il a perdu la tête. Elle est sous son bras, tout va bien.',says:['En garde !','Manant !','Ma tête…'],
    info:{hab:'Le manoir, et uniquement le manoir. Il a un bail.',aime:'Les duels, les bals masqués, sa propre voix.',deteste:'Les chapeaux. Il ne sait plus où les mettre.',astuce:'À mi-aspiration, il esquive d’un bond sur le côté. Retrouve-le vite, la jauge ne remonte pas toute seule.',bio:'A perdu la tête en 1789, l’a retrouvée en 1790 aux objets trouvés.'}},
  caddie:{name:'Le Caddie Fou',rar:'Peu commun',g:0,place:'supermarche',val:35,size:13,alpha:.82,spd:13,w:.6,cap:1.1,col:'#ffe1c9',glow:'#ff8a3d',el:[-10,6],w8:20,
    line:'Il avait une roue qui tirait à gauche. Comme tous les caddies.',says:['Pardon, pardon !','Vroum','Caisse 4 !'],
    info:{hab:'Le supermarché, rayon « tout droit sans freins ».',aime:'Les lignes droites. Les pieds des gens.',deteste:'La roue avant gauche.',astuce:'Il fonce et repart dans l’autre sens : vise devant lui, pas dessus.',bio:'Mort dans une bousculade un premier jour de soldes. Il y retourne chaque année.'}},
  controleur:{name:'Le Contrôleur',rar:'Peu commun',g:1,place:'metro',val:40,size:14,alpha:.8,spd:6,w:.5,cap:1.5,col:'#c9e0d8',glow:'#3fbf9a',el:[-4,12],w8:18,
    line:'Ton ticket n’était pas composté. Le sien non plus.',says:['Ticket !','C’est 50 €','Vos papiers'],
    info:{hab:'Le métro, pile quand tu n’as plus de ticket.',aime:'Les amendes. Le petit bruit du composteur.',deteste:'Les sauteurs de tourniquet et les excuses du type « j’ai perdu ma carte ».',astuce:'Il fait sa ronde en ligne droite, puis demi-tour. Attends-le au bout.',bio:'Il contrôle le même wagon depuis 1983. Le wagon a été détruit en 1991.'}},
  croque:{name:'Croque-Mortadelle',rar:'Rare',g:1,place:'cimetiere',val:55,size:14,alpha:.82,spd:3,w:.4,cap:1.7,col:'#f3c9cf',glow:'#e06a80',el:[-10,6],w8:16,
    line:'Il enterre les gens le jour et les sandwichs la nuit.',says:['Un creux ?','C’est mortel','Avec cornichons'],
    info:{hab:'Le cimetière, entre la tombe 12 et la glacière.',aime:'La charcuterie. Les minutes de silence (pour mâcher).',deteste:'Les végétariens et les enterrements sans buffet.',astuce:'Il disparaît sous terre et ressort un peu plus loin : aspire pendant qu’il est dehors.',bio:'Croque-mort et gourmet. Son corbillard fait aussi food-truck.'}},
  moustique:{name:'Le Moustique Fantôme',rar:'Rare',g:2,place:'camping',val:45,size:5,alpha:.85,spd:17,w:2.4,cap:.7,col:'#e4ffc4',glow:'#b6ff3d',el:[-6,22],w8:16,
    line:'Écrasé en 2003. Revenu en 2003 aussi.',says:['Bzzz','Bzz ?','BZZZZ'],
    info:{hab:'Le camping, à deux centimètres de ton oreille, à 3 h du matin.',aime:'Ton sang. Enfin, l’idée de ton sang.',deteste:'La citronnelle, les claquettes.',astuce:'Minuscule et nerveux. Le canon à filet fait des miracles, le sablier aussi.',bio:'Il ne peut plus piquer, alors il se venge avec le bruit.'}},
  poltergros:{name:'Le Poltergros',rar:'Légendaire',g:3,boss:true,place:'manoir',only:true,val:400,size:26,alpha:.9,spd:5,w:.4,cap:34,col:'#b79cff',glow:'#ff4fd8',el:[0,14],w8:0,
    line:'Il a cassé 46 vases. Le 47e, c’était ton bocal. Presque.',says:['C’EST À MOI !','PAF LE VASE','J’AI FAIM','GROOOS'],
    info:{hab:'L’aile ouest du manoir. Toute l’aile ouest.',aime:'Jeter la vaisselle. Le rangement par le vide.',deteste:'Les services à thé encore entiers.',astuce:'Quand il lance un objet, ton aspirateur cale un instant. Viens avec un moteur amélioré et un bon gadget.',bio:'Un poltergeist ordinaire qui a mangé d’autres poltergeists. Régime très déconseillé.'}}
};
const KEYS=Object.keys(TYPES);

const GRADES=[
  {n:'Stagiaire du placard',xp:0,ic:'🧹',txt:'Badge en carton fourni.'},
  {n:'Chasseur·se du dimanche',xp:150,ic:'🧦',txt:'Tu as le droit de dire « je m’en occupe » d’un air sûr de toi.'},
  {n:'Aspirateur agréé',xp:500,ic:'🔦',txt:'Certifié conforme par personne, mais certifié quand même.'},
  {n:'Exorciste de palier',xp:1200,ic:'🕯️',txt:'Les voisins t’appellent pour les bruits bizarres.'},
  {n:'Ectoplasmologue',xp:2500,ic:'🧪',txt:'Tu sais épeler « ectoplasmologue ». Sans regarder.'},
  {n:'Légende du grenier',xp:5000,ic:'🏚️',txt:'Les fantômes racontent ton nom à leurs enfants pour leur faire peur.'},
  {n:'Grand Maître du Drap',xp:9000,ic:'👑',txt:'Plus rien à débloquer, à part le respect de Mamie.'}
];
const gradeOf=xp=>{let g=0;GRADES.forEach((G,i)=>{if(xp>=G.xp)g=i});return g};

const MODES={
  libre:{name:'Balade hantée',ic:'🚶',g:0,desc:'Chasse tranquille, sans chrono ni pression. Idéal pour remplir le bocal en pyjama.',go:'Prends ton temps, ils ne vont nulle part. Enfin si, mais lentement.',spawn:[6,14],max:4,life:[35,65]},
  chrono:{name:'Chrono-Frousse',ic:'⏱️',g:1,time:90,desc:'90 secondes pour aspirer un max de points. Les esprits débarquent en rafale.',go:'90 secondes. Pas une de plus. Go go go !',spawn:[2,4],max:5,life:[18,28],unit:'pts'},
  invasion:{name:'Invasion !',ic:'🚨',g:2,desc:'Des vagues d’esprits de plus en plus nombreuses. Trois fuites et la maison est à eux.',go:'Défends la maison ! Trois fuites et c’est perdu.',life:[14,20],unit:'vagues'},
  panne:{name:'Panne de courant',ic:'🔦',g:3,time:120,desc:'Tout est noir, seule ta lampe éclaire. Points et XP doublés.',go:'Quelqu’un a oublié de payer l’électricité. Points ×2.',spawn:[4,8],max:4,life:[25,40],unit:'pts'},
  mission:{name:'Mission',ic:'💼',g:-1,hidden:true,spawn:[2,4.5],max:5,life:[24,38],unit:''}
};

const ITEMS={
  lure:{name:'Croissant tiède',ic:'🥐',dur:60,price:60,desc:'Les esprits adorent l’odeur : ils arrivent deux fois plus vite pendant 60 s.'},
  glasses:{name:'Lunettes 3D de cinéma',ic:'🕶️',dur:60,price:80,desc:'Rend bien visibles les esprits transparents pendant 60 s. Marche aussi pour les films.'},
  slow:{name:'Sablier ralentisseur',ic:'⏳',dur:30,g:0,rec:{energy:100,bob:1},desc:'Les esprits bougent au ralenti pendant 30 s.',quip:'Bob sert de sable. Il est d’accord, on croit.'},
  spray:{name:'Laque Reste-Là',ic:'💨',dur:45,g:1,rec:{energy:120,mamie:1},desc:'Fixation extra-forte : aucun esprit ne s’enfuit pendant 45 s.',quip:'Mamie l’utilisait déjà en 1962.'},
  turbo:{name:'Turbo ecto-nitro',ic:'⚡',dur:30,g:1,rec:{energy:150,wifi:1},desc:'Aspiration deux fois plus rapide pendant 30 s.',quip:'Le Spectre Wi-Fi fournit le débit. Enfin, il essaie.'},
  trap:{name:'Piège à ressort',ic:'🪤',dur:0,g:2,rec:{energy:220,gerard:2},desc:'Le prochain esprit qui passe dans le viseur est aspiré d’un coup (Sa Majesté résiste à moitié).',quip:'Gérard a signé une décharge. Deux fois.'},
  bait:{name:'Appât royal',ic:'🎂',dur:0,g:4,rec:{energy:500,chaussette:1,timide:1},desc:'Fait apparaître Sa Majesté Drap Ier. Prévoir une révérence.',quip:'Une chaussette gauche et des excuses : le roi adore.'}
};
const ITEM_KEYS=Object.keys(ITEMS);

const UPS={
  aspi:{name:'Moteur d’aspirateur',ic:'🌀',costs:[120,300,600,1000,1600],desc:l=>`Aspiration +25 % par niveau. Actuellement : +${l*25} %.`},
  bocal:{name:'Bocal XXL',ic:'🫙',costs:[150,400,900,1600],desc:l=>`Contient ${jarCap(l)} esprits. Au-delà, ils sont recyclés d’office en énergie, au rabais.`},
  radar:{name:'Radar longue portée',ic:'📡',costs:[200,700],desc:l=>['Niveau 1 : couleurs de rareté sur le radar, et La Timide ne peut plus s’y cacher.','Niveau 2 : une flèche au bord de l’écran indique l’esprit le plus proche.','Radar au maximum. Il capte même la radio des voisins.'][l]}
};
const SKINS={
  ecto:{name:'Ecto-vert',c:'#7cffb2',price:0},
  rose:{name:'Rose bonbon',c:'#ff5fa8',price:250},
  or:{name:'Or massif (plaqué)',c:'#ffcf4a',price:800},
  arc:{name:'Arc-en-ciel disco',c:null,price:2000}
};
const jarCap=(l=S.up.bocal)=>10+l*10;

const TROPHIES=[
  {id:'premier',ic:'👻',name:'Premier « Bouh »',desc:'Capturer ton tout premier esprit.',rw:50,ok:()=>S.stats.caps>=1},
  {id:'base',ic:'🧺',name:'Collection de base',desc:'Capturer Bob, Gérard, Mamie et Bébé Bouh.',rw:120,ok:()=>['bob','gerard','mamie','bebe'].every(k=>S.seen[k])},
  {id:'cent',ic:'🌪️',name:'Aspirateur fou',desc:'Capturer 100 esprits au total.',rw:300,ok:()=>S.stats.caps>=100},
  {id:'timide',ic:'🫣',name:'Ne sois pas timide',desc:'Capturer La Timide 3 fois.',rw:150,ok:()=>(S.caught.timide||0)>=3},
  {id:'chaussettes',ic:'🧦',name:'Opération chaussettes',desc:'Capturer 5 Chaussettophages.',rw:250,ok:()=>(S.caught.chaussette||0)>=5},
  {id:'roi',ic:'👑',name:'Lèse-majesté',desc:'Mettre Sa Majesté en bocal.',rw:500,ok:()=>(S.caught.roi||0)>=1},
  {id:'complet',ic:'📖',name:'Spectropédie complète',desc:`Découvrir les ${KEYS.length} esprits.`,rw:1000,ok:()=>KEYS.every(k=>S.seen[k])},
  {id:'riche',ic:'💰',name:'Fortune spectrale',desc:'Gagner 2 000 crédits en vendant des esprits.',rw:200,ok:()=>S.stats.earned>=2000},
  {id:'chimiste',ic:'⚗️',name:'Petit chimiste',desc:'Fabriquer 5 gadgets au labo.',rw:150,ok:()=>S.stats.crafts>=5},
  {id:'shopping',ic:'🛍️',name:'Accro au shopping',desc:'Faire 5 achats chez Raymond.',rw:150,ok:()=>S.stats.buys>=5},
  {id:'chrono',ic:'⏱️',name:'Main de feu',desc:'Marquer 400 points en Chrono-Frousse.',rw:200,ok:()=>(S.stats.best.chrono||0)>=400},
  {id:'survie',ic:'🛡️',name:'Dernier rempart',desc:'Tenir 6 vagues en Invasion.',rw:250,ok:()=>(S.stats.best.invasion||0)>=6},
  {id:'noir',ic:'🔦',name:'Même pas peur du noir',desc:'Marquer 500 points en Panne de courant.',rw:250,ok:()=>(S.stats.best.panne||0)>=500},
  {id:'client',ic:'💼',name:'Le client est roi',desc:'Réussir ta première mission.',rw:100,ok:()=>S.stats.missions>=1},
  {id:'agence',ic:'🏢',name:'Agence cinq étoiles',desc:'Obtenir 20 étoiles en mission.',rw:600,ok:()=>starCount()>=20},
  {id:'toutes',ic:'🗂️',name:'Dossiers classés',get desc(){return`Réussir les ${MISSIONS.length} missions de clients.`},rw:1200,ok:()=>MISSIONS.every(m=>S.missions[m.id])},
  {id:'arsenal',ic:'🧰',name:'Collectionneur de gadgets',desc:'Posséder 8 équipements.',rw:300,ok:()=>Object.keys(S.own).length>=8},
  {id:'livreur',ic:'📦',name:'Livraison express',desc:'Honorer 5 commandes.',rw:250,ok:()=>S.stats.orders>=5},
  {id:'infra',ic:'🕵️',name:'Je t’ai vu',desc:'Capturer 3 Incognitos.',rw:250,ok:()=>(S.caught.incognito||0)>=3},
  {id:'nuit',ic:'🌙',name:'Oiseau de nuit',desc:'Capturer 10 esprits nocturnes.',rw:200,ok:()=>(S.caught.lulu||0)+(S.caught.somnambule||0)>=10},
  {id:'boss',ic:'🏺',name:'La casse, c’est fini',desc:'Mettre le Poltergros en bocal.',rw:800,ok:()=>(S.caught.poltergros||0)>=1}
];

const TICKER=[
  ['Spectro-Info','un fantôme surpris dans un magasin de meubles suédois. Il cherche la sortie depuis 2009.'],
  ['Météo','brouillard ectoplasmique en fin de journée. Pensez au parapluie (inutile, mais ça rassure).'],
  ['Social','le syndicat des fantômes réclame le droit au « Bouh » à mi-temps.'],
  ['Astuce','les petits fantômes valent plus cher. Comme les petits pois, mais en moins vert.'],
  ['Justice','le Râleur a porté plainte contre ce jeu. Plainte classée.'],
  ['Courrier','« Mon Wi-Fi me hante. » Gérard, 52 ans, placard.'],
  ['Science','8 chaussettes sur 10 disparaissent un mardi. Coïncidence ? Oui.'],
  ['Sécurité','ne pas aspirer le chat. Il n’est pas (encore) un fantôme.'],
  ['Bourse','le cours de l’ectoplasme grimpe de 3 %. Mamie a tout misé.'],
  ['Conseil RH','donnez un prénom à votre aspirateur, il aspire mieux.'],
  ['People','Lady Selfie annonce sa rupture avec son reflet. « Il n’était jamais là. »'],
  ['Pub','Raymond solde ses croissants tièdes. Ils sont froids, mais l’odeur reste.'],
  ['Immobilier','manoir 14 pièces, 9 fantômes, vue sur brume. Faire offre, et vite.'],
  ['Transports','trafic interrompu ligne 13 bis : un voyageur a traversé le conducteur.'],
  ['Conso','rappel de produits à l’Hyper Moumoute : des raviolis auraient dit « Bouh ».'],
  ['Astuce','regarde la cote du jour avant de vendre. Un Gérard en hausse, ça ne se refuse pas.']
];


/* =====================================================================
   ÉQUIPEMENT (se garde pour toujours, s'équipe dans l'Arsenal)
   ===================================================================== */
const SLOTS={arme:{name:'Arme',ic:'🔫'},vision:{name:'Vision',ic:'🥽'},lampe:{name:'Lampe',ic:'🔦'},gadget:{name:'Gadgets',ic:'🧰'}};
// Armes : kind suck = jet continu, shot = un coup toutes les cd secondes ; pow/dmg = puissance, r = largeur du viseur, heat = surchauffe par seconde
const GEAR={
  aspi:{slot:'arme',name:'Aspirateur de Mamie',ic:'🌀',price:0,g:0,kind:'suck',pow:1,r:1,heat:0,btn:'ASPIRER',verb:'Maintiens Aspirer !',bars:[2,3,5],desc:'Increvable, sent la lavande. Ne surchauffe jamais.'},
  ventouse:{slot:'arme',name:'Pistolet à ventouse',ic:'🔫',price:350,g:0,kind:'shot',dmg:1,cd:.65,r:1,btn:'TIRER',verb:'Maintiens Tirer !',bars:[3,3,4],desc:'Tire des débouche-éviers. Plouf, plouf, et la jauge redescend très lentement.'},
  filet:{slot:'arme',name:'Canon à filet',ic:'🕸️',price:900,g:1,kind:'shot',dmg:1.5,cd:1.5,r:1.55,multi:true,btn:'LANCER',verb:'Maintiens Lancer !',bars:[3,5,2],desc:'Attrape tout ce qui passe dans un énorme viseur. Oui, tout. Même ce qu’il ne fallait pas.'},
  laser:{slot:'arme',name:'Ectoblaster',ic:'⚡',price:1800,g:2,kind:'suck',pow:2.3,r:.8,heat:.34,btn:'BLASTER',verb:'Maintiens Blaster !',bars:[5,2,3],desc:'Deux fois plus puissant, mais viseur étroit et gros coup de chaud : relâche avant la surchauffe.'},
  proton:{slot:'arme',name:'Proton de poche 9000',ic:'☄️',price:6000,g:4,kind:'suck',pow:2.8,r:1.35,heat:.2,multi:true,btn:'PROTONNER',verb:'Maintiens Protonner !',bars:[5,4,4],desc:'Ne croise surtout pas les effluves. Raymond n’a pas su expliquer pourquoi.'},
  besicles:{slot:'vision',name:'Bésicles d’apothicaire',ic:'👓',price:250,g:0,min:.5,desc:'Les esprits trop transparents deviennent lisibles. Toi aussi, tu fais plus sérieux.'},
  infra:{slot:'vision',name:'Lunettes infrarouges',ic:'🥽',price:800,g:1,ir:12,desc:'Bouton 🥽 en chasse : vision thermique 12 s, même dans le noir. Révèle l’Incognito. Se recharge toute seule.'},
  thermo:{slot:'vision',name:'Casque Thermo-Spectral',ic:'🪖',price:2800,g:3,ir:40,min:.5,desc:'L’infrarouge avec une vraie batterie (40 s), et les bésicles intégrées. Un peu lourd pour le dimanche.'},
  poche:{slot:'lampe',name:'Lampe de poche',ic:'🔦',price:120,g:0,l:2.1,desc:'Éclaire mieux que ton écran. Peut aussi allumer la vraie lampe du téléphone, s’il le permet.'},
  frontale:{slot:'lampe',name:'Lampe frontale',ic:'🔆',price:600,g:1,l:3.1,desc:'Faisceau bien plus large, mains libres, allure de spéléologue.'},
  uv:{slot:'lampe',name:'Lampe UV',ic:'🟣',price:1100,g:2,l:2.5,uv:true,desc:'Tout ce qui passe dans le faisceau se révèle, même l’Incognito. Et les taches sur le canapé.'},
  projo:{slot:'lampe',name:'Projecteur de stade',ic:'🏟️',price:2600,g:3,l:4.6,desc:'La nuit ? Quelle nuit ? Les voisins ont porté plainte.'},
  semelles:{slot:'gadget',name:'Chaussons silencieux',ic:'🥿',price:450,g:1,desc:'La Timide et le Râleur ne t’entendent plus venir : ils ne fuient plus le viseur.'},
  gilet:{slot:'gadget',name:'Gilet fluo réglementaire',ic:'🦺',price:500,g:1,desc:'Une fuite de plus en Invasion et une erreur de plus en mission. Inspire confiance.'},
  talkie:{slot:'gadget',name:'Talkie-walkie',ic:'📻',price:650,g:1,desc:'Tu négocies 25 secondes de plus à chaque mission. « À vous. »'},
  aimant:{slot:'gadget',name:'Aimant à pièces',ic:'🧲',price:900,g:2,desc:'+15 % sur toutes les ventes d’esprits. Raymond ne s’est aperçu de rien.'},
  grigri:{slot:'gadget',name:'Grigri de tante Zelda',ic:'🧿',price:1600,g:2,desc:'Les esprits rares viennent deux fois plus souvent. Sent très fort le camphre.'}
};
const GEAR_KEYS=Object.keys(GEAR);

/* =====================================================================
   CLIENTS, MISSIONS, CONTRATS
   ===================================================================== */
const CLIENTS={
  comtesse:{name:'Comtesse de Vieilleporte',ic:'👵'},
  gerant:{name:'M. Moumoute, gérant',ic:'👨‍💼'},
  campeur:{name:'Jacky, roi du camping',ic:'🧔'},
  gardien:{name:'Anselme, gardien de cimetière',ic:'🧓'},
  cheffe:{name:'Yvette, cheffe de gare',ic:'👩‍✈️'},
  kevin:{name:'Kévin, petit-fils de Mamie',ic:'🧑'},
  collec:{name:'Lady Bocalina, collectionneuse',ic:'🧐'},
  raymond:{name:'Raymond, receleur',ic:'🕴️'},
  medium:{name:'Madame Irma-Lin, voyante',ic:'🔮'}
};
// goal : {esprit:nombre} et/ou any:nombre · ban : interdits · only : toute autre capture est une erreur · dark : dans le noir · gift : objets offerts la 1re fois
const MISSIONS=[
  {id:'manoir1',client:'comtesse',place:'manoir',g:0,title:'Ça grince au manoir',time:150,goal:{any:8},rw:150,xp:60,gift:{lure:2},
    brief:'Mon manoir est hanté, c’est très gênant : j’ai un thé dansant ce soir. Débarrassez-moi de huit esprits, n’importe lesquels. Et essuyez vos pieds.',win:'Le thé dansant est sauvé. Il n’y avait que deux invités, dont un vivant.'},
  {id:'super1',client:'gerant',place:'supermarche',g:0,title:'Caddies en folie',time:140,goal:{caddie:4,bob:2},rw:180,xp:70,
    brief:'Mes caddies roulent tout seuls et foncent sur la clientèle ! Attrapez quatre Caddies Fous. Et aussi les deux Bob installés au rayon literie, ils ne consomment rien.',win:'Le magasin rouvre. Un client a déjà demandé à être remboursé de sa frayeur.'},
  {id:'camp1',client:'campeur',place:'camping',g:0,dark:true,title:'Qui a éteint la lune ?',time:150,goal:{lulu:5},rw:220,xp:80,hint:'lampe',
    brief:'Plus de courant au camping, et y a des loupiotes qui se baladent entre les tentes. Mes campeurs croient à une animation. Chope-m’en cinq, et prends une lampe, hein.',win:'Jacky t’offre une merguez. Froide, mais sincère.'},
  {id:'mamie1',client:'kevin',place:'',g:1,title:'Touchez pas à Mamie',time:150,goal:{any:11},ban:['mamie'],rw:260,xp:90,
    brief:'Faut vider le salon avant que mes parents rentrent. Mais ATTENTION : Mamie Courant d’Air, c’est MA mamie. Si vous l’aspirez, elle me prive de gaufres.',win:'Mamie t’a trouvé très poli. Elle t’a tricoté quelque chose. C’est long. Très long.'},
  {id:'cim1',client:'gardien',place:'cimetiere',g:1,title:'Repos éternel, mais pas ce soir',time:150,goal:{croque:4,any:9},rw:300,xp:100,
    brief:'D’habitude, mes pensionnaires sont calmes. Mais Croque-Mortadelle organise des pique-niques sur les tombes. Il laisse des miettes. Des MIETTES.',win:'Le silence est revenu. Anselme a pleuré un peu. Puis balayé.'},
  {id:'metro1',client:'cheffe',place:'metro',g:1,title:'Fraude sur la ligne 13 bis',time:130,goal:{controleur:6},ban:['bob'],rw:320,xp:110,
    brief:'Six faux contrôleurs verbalisent mes voyageurs depuis 1983. Arrêtez-les ! Mais laissez Bob tranquille : lui, il a un abonnement valide.',win:'Trafic rétabli. Avec seulement 40 ans de retard.'},
  {id:'super2',client:'raymond',place:'supermarche',g:1,title:'L’homme qui n’était pas là',time:150,goal:{incognito:4},rw:420,xp:130,hint:'ir',
    brief:'Y a une bande de types louches qui pique dans MON stock. Personne les a jamais vus, et pour cause. Il te faut de l’infrarouge ou des UV. Ça tombe bien, j’en vends.',win:'Raymond récupère son stock volé, qu’il avait lui-même volé. La boucle est bouclée.'},
  {id:'manoir2',client:'collec',place:'manoir',g:2,title:'Bal masqué à l’aile est',time:130,goal:{baron:4},only:true,rw:480,xp:150,
    brief:'Il me faut quatre Barons de Courtepaille, assortis, pour tenir mes étagères. Et RIEN d’autre, je vous prie : chaque erreur vous coûtera dix secondes.',win:'Les Barons sont sur l’étagère. Ils se disputent pour savoir qui tient Proust.'},
  {id:'camp2',client:'campeur',place:'camping',g:2,title:'Ça pique aux Flots Gris',time:110,goal:{moustique:8},rw:520,xp:160,
    brief:'Des moustiques fantômes ! Tu les écrases, ils s’en fichent, ils sont DÉJÀ morts ! Huit, et vite, j’ai un tournoi de pétanque.',win:'Jacky a gagné le tournoi. Il était seul inscrit, mais quand même.'},
  {id:'metro2',client:'cheffe',place:'metro',g:3,dark:true,title:'Le dernier métro',time:160,goal:{somnambule:4,controleur:3,lulu:3},rw:680,xp:200,hint:'lampe',
    brief:'Panne générale, quai plongé dans le noir. Des Somnambules marchent sur les voies et les Contrôleurs les réveillent pour leur mettre une amende. C’est le bazar.',win:'Tout le monde est rentré se coucher. Yvette t’a donné un ticket. Un seul.'},
  {id:'cim2',client:'medium',place:'cimetiere',g:3,dark:true,title:'La séance a mal tourné',time:170,goal:{croque:3,raleur:3,any:13},ban:['timide'],rw:800,xp:240,hint:'lampe',
    brief:'J’ai demandé « Esprit, es-tu là ? » Ils ont TOUS répondu. Rangez-les, mais ne touchez pas à La Timide : elle avait enfin osé venir.',win:'Madame Irma-Lin l’avait prévu. Elle aurait pu prévenir.'},
  {id:'manoir3',client:'comtesse',place:'manoir',g:3,after:'manoir2',title:'Le Poltergros de l’aile ouest',time:180,goal:{poltergros:1},rw:1500,xp:400,gift:{turbo:2,trap:1},boss:true,
    brief:'Il a mangé les autres fantômes. Il a cassé le service de tante Hortense. Il ne reste qu’une soucoupe. Sauvez la soucoupe.',win:'La soucoupe est sauve ! La comtesse l’a fait tomber juste après, d’émotion.'}
];
const starCount=()=>Object.values(S.missions).reduce((a,b)=>a+b,0);

// Contrats du jour : tirés au sort à partir de ces modèles
const CONTRACT_TXT={
  only:['Je fais un élevage. Il me faut %n × %k et rien que ça. Chaque erreur coûte dix secondes.','C’est pour un mariage à thème : %n × %k. Un intrus dans le lot et la mariée pleure.'],
  rush:['J’ai des invités dans une minute. %n esprits, n’importe lesquels, et PLUS VITE QUE ÇA.','On me rend l’appartement à l’état des lieux. Virez-en %n, et courez.'],
  dark:['Le disjoncteur a sauté et ça ricane dans le noir. Attrapez-en %n, je reste dans la voiture.','Je n’ai pas payé l’électricité, et eux en profitent. %n esprits, à la lampe.'],
  ban:['Virez-moi %n esprits, mais pas touche à %k : on est en colocation.','%n esprits à sortir. Sauf %k : on est très liés depuis les vacances.']
};
const CONTRACT_NAMES=['Le duo du désordre','Une affaire de draps','Bouh en trop','Dossier brumeux','Urgence ectoplasme','Ça ricane au fond','Hantise et vieilles dentelles','Le grand nettoyage','Une présence, des présences'];

/* =====================================================================
   ILLUSTRATIONS PRÉSENTES DANS LE DÉPÔT
   Ajouter le chemin ici quand une image est déposée : sinon le jeu garde son dessin ou l'emoji.
   ===================================================================== */
const ART_LIST=[
  ...KEYS.map(k=>`img/ghosts/${k}.png`),
  ...[...Object.keys(GEAR),...ITEM_KEYS].map(k=>`img/gear/${k}.png`),
  ...Object.keys(CLIENTS).map(k=>`img/clients/${k}.png`),
  ...['manoir','supermarche','camping','metro','cimetiere'].map(k=>`img/decor/${k}.jpg`),
  ...['inventaire','boutique','labo','spectropedie','defis','missions','arsenal','commandes'].map(k=>`img/ui/${k}.png`)
];

Pilotez vos volets roulants DiO 1.0 (433 MHz) depuis Homey avec montée, pause et descente, exactement comme l'interrupteur sans fil pour volet DiO.

POURQUOI CETTE APP
L'app DiO officielle voit les modules de volet comme de simples prises allumé / éteint et ignore la touche pause. Ici, chaque volet est un vrai volet : montée, pause, descente. Le module DiO ignore la trame de pause ; il s'arrête quand il reçoit une seconde fois l'ordre de son sens de marche. La pause de Homey renvoie donc la dernière commande, et quand vous appuyez sur la pause de la commande murale, Homey la relaie : la touche pause arrête enfin le volet.

AJOUTER UN VOLET
Ajouter un appareil, DiO Volets, Volet DiO. Homey demande si le module et la commande murale sont déjà appairés.

Oui, déjà appairés (la commande murale fait déjà monter et descendre le volet) :
1. Appuyez sur la flèche haut de la commande murale pendant que Homey écoute.
2. Donnez un nom et ajoutez le volet. Homey reprend le code de la commande, le module n'est pas touché.

Non, pas encore appairés (module neuf ou réinitialisé) :
1. Mettez le module en mode apprentissage (bouton du module, voir la notice DiO), puis appuyez sur « Envoyer le code ». Le voyant du module confirme ; le volet ne bouge pas à ce moment-là.
2. Testez avec les boutons haut et bas de l'écran (un second appui dans le même sens arrête le volet).
3. Remettez le module en mode apprentissage et appuyez sur la flèche haut de la commande murale : ce seul appui l'apprend au module et à Homey. Vérifiez qu'elle pilote le volet, puis « Ajouter ce volet avec sa commande murale ». Sans commande murale, choisissez « Pas de commande murale, ajouter quand même ».

UN SEUL APPAREIL PAR VOLET
Les commandes murales ne sont pas des appareils à part : elles sont associées au volet. L'état du volet suit Homey comme la commande murale. Pour ajouter une autre commande plus tard : réglages du volet, Réparer, Associer une commande murale. Commande déjà appairée au module : appuyez sur sa flèche haut. Commande neuve : mettez d'abord le module en apprentissage, puis appuyez sur sa flèche haut. Le même écran permet d'oublier les commandes associées. Supprimer un volet efface aussi ce que Homey a retenu de ses commandes.

RÉINITIALISER UN MODULE
Maintenez le bouton d'apprentissage du module 6 à 10 secondes jusqu'à ce que le voyant clignote vite, puis appuyez brièvement : le module oublie toutes ses commandes (procédure Chacon).

DANS HOMEY ET AILLEURS
Volet standard (haut / pause / bas), reconnu comme volet par Apple Home via les ponts HomeKit, Google et Alexa. Flows : action « Commander le volet » (monter, pause, descendre), déclencheur « Le volet monte / s'arrête / descend » et déclencheur « Une trame DiO est reçue » pour utiliser n'importe quelle touche DiO. Réglages : durée de course (60 s par défaut, après quoi le volet est considéré arrêté) et relais de la pause murale.

MATÉRIEL
Testé avec l'interrupteur sans fil pour volet DiO Connected Home (réf. 54714, chacon.com) et des micromodules de volet DiO 1.0, dont la réf. 54754 (modèle EJLR-1000). Nécessite le 433 MHz : Homey Pro, ou Homey Bridge avec Homey Self-Hosted Server. App communautaire indépendante, sans lien avec DiO ou Chacon. Code source et explications : github.com/ptiyannou/homey-dio-volets

# DiO Volets — Homey / SHS

App Homey SDK 3 pour piloter les **micromodules de volet DiO 1.0 (433 MHz)** avec les trois commandes de la commande murale : **montée, pause, descente**.

L'app officielle DiO ne connaît que « allumé / éteint » : Homey ne peut ni recevoir ni envoyer le bouton pause. Cette app :

1. écoute toutes les trames DiO 1.0, y compris celles qui utilisent le 3ᵉ symbole du protocole (utilisé par les variateurs, et probablement par la touche pause) ;
2. crée un appareil « volet » par couple adresse / canal de la commande murale ;
3. renvoie les trames **en se faisant passer pour la commande murale** : montée = allumé, descente = éteint, pause = trame de pause apprise.

## Fonctionnement

- **Déclencheur de flow « Une trame DiO est reçue »** avec les jetons adresse, canal, groupe, commande et trame brute. Sert à voir ce que chaque touche envoie.
- **Appareil « Volet DiO (commande murale) »**, classe `windowcoverings`, contrôle propre `volet_commande` (monter / pause / descendre) : la valeur `stop` affiche une vraie icône pause, contrairement à « inactif » du contrôle standard.
  - Flows : action « Commander le volet » (monter / mettre en pause / descendre) et déclencheur « Le volet monte / s'arrête / descend ».
  - Le micromodule DiO 1.0 **ignore la trame de pause** : il s'arrête quand il reçoit une seconde fois la commande de son sens de marche. « Pause » renvoie donc la dernière commande si le volet est en marche.
  - Quand ⏸ est pressé sur la commande murale, Homey renvoie la dernière commande : la touche pause arrête enfin le volet (réglage « Relayer la pause »).
  - L'app suit le mouvement supposé (pas de retour d'état du module) ; après la « durée de course » (60 s par défaut), le volet est considéré arrêté.

Trames observées (commande murale réelle) : ▲ = trame 32 bits état 1, ▼ = état 0, ⏸ = trame 36 bits avec le 3ᵉ symbole à la place de l'état et niveau 8.

- **Plusieurs commandes murales** : un appareil par commande (adresse + canal). Pour en ajouter une, appuyer sur ▲ de cette commande puis *Ajouter un appareil* ; seules les nouvelles sont proposées. La touche de groupe d'une télécommande agit sur tous ses canaux.

## Installation sur SHS

```sh
npm install --global homey@4.5.2
homey login
homey select          # choisir le serveur SHS
npm test
homey app validate --level debug
homey app install
```

Ajout d'un volet : appuyer sur ▲ puis ⏸ de la commande murale, puis *Ajouter un appareil* → *DiO Volets* → *Volet DiO (commande murale)*.

Aucune dépendance npm : le module `homey` est fourni par Homey.

## Licence

MIT

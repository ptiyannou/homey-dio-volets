# DiO Volets — Homey / SHS

App Homey SDK 3 pour piloter les **micromodules de volet DiO 1.0 (433 MHz)** avec les trois commandes de la commande murale : **montée, pause, descente**.

L'app officielle DiO ne connaît que « allumé / éteint » : Homey ne peut ni recevoir ni envoyer le bouton pause. Cette app :

1. écoute toutes les trames DiO 1.0, y compris celles qui utilisent le 3ᵉ symbole du protocole (utilisé par les variateurs, et probablement par la touche pause) ;
2. crée un appareil « volet » par couple adresse / canal de la commande murale ;
3. renvoie les trames **en se faisant passer pour la commande murale** : montée = allumé, descente = éteint, pause = trame de pause apprise.

## Fonctionnement

- **Déclencheur de flow « Une trame DiO est reçue »** avec les jetons adresse, canal, groupe, commande et trame brute. Sert à voir ce que chaque touche envoie.
- **Appareil « Volet DiO (commande murale) »**, classe `windowcoverings`, capacité `windowcoverings_state` (haut / inactif / bas).
  - Appui sur la commande murale : l'état de l'appareil suit.
  - Appui sur ⏸ : la trame de pause est apprise et réutilisée quand Homey met le volet sur « inactif ».
  - Tant que la pause n'est pas apprise, « inactif » renvoie la dernière commande (le module s'arrête).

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

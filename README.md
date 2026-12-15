# DiO Volets — Homey / SHS

App Homey SDK 3 pour piloter les **micromodules de volet DiO 1.0 (433 MHz)** avec les trois commandes de la commande murale : **montée, pause, descente**.

L'app officielle DiO ne connaît que « allumé / éteint » : Homey ne peut ni recevoir ni envoyer le bouton pause. Cette app :

1. écoute toutes les trames DiO 1.0, y compris celles qui utilisent le 3ᵉ symbole du protocole (utilisé par les variateurs, et probablement par la touche pause) ;
2. crée un appareil « volet » par couple adresse / canal de la commande murale ;
3. renvoie les trames **en se faisant passer pour la commande murale** : montée = allumé, descente = éteint, pause = trame de pause apprise.

## Fonctionnement

- **Déclencheur de flow « Une trame DiO est reçue »** avec les jetons adresse, canal, groupe, commande et trame brute. Sert à voir ce que chaque touche envoie.
- **Appareil « Volet DiO (commande murale) »**, classe `windowcoverings`, contrôle standard des volets `windowcoverings_state` (haut / inactif / bas, inactif = pause), reconnu comme volet par Apple Home via les ponts HomeKit.
  - Flows : action « Commander le volet » (monter / mettre en pause / descendre) et déclencheur « Le volet monte / s'arrête / descend ».
  - Le micromodule DiO 1.0 **ignore la trame de pause** : il s'arrête quand il reçoit une seconde fois la commande de son sens de marche. « Pause » renvoie donc la dernière commande si le volet est en marche.
  - Quand ⏸ est pressé sur la commande murale, Homey renvoie la dernière commande : la touche pause arrête enfin le volet (réglage « Relayer la pause »).
  - L'app suit le mouvement supposé (pas de retour d'état du module) ; après la « durée de course » (60 s par défaut), le volet est considéré arrêté.

Trames observées (commande murale réelle) : ▲ = trame 32 bits état 1, ▼ = état 0, ⏸ = trame 36 bits avec le 3ᵉ symbole à la place de l'état et niveau 8.

- **Plusieurs commandes murales** : un appareil par commande (adresse + canal). Supprimer le volet efface aussi ce qui a été mémorisé de ses commandes. La touche de groupe d'une télécommande agit sur tous ses canaux.

## Ajouter un volet : deux modes

*Ajouter un appareil* → *DiO Volets* → *Volet DiO (commande murale)*, puis choisir :

1. **« Oui, ma commande murale pilote déjà le volet »** : le module et la commande murale sont **déjà appairés** (la commande murale fait monter et descendre le volet). Appuyer sur ▲ de la commande murale pendant que la fenêtre écoute : Homey reprend son code. Une commande déjà ajoutée est signalée.
2. **« Non, volet et commande murale pas encore appairés »** : à utiliser quand le module n'a encore **aucune commande appairée** (module neuf ou réinitialisé). Homey crée son propre code et l'apprend au module :
   - mettre le module en mode apprentissage (voir sa notice, en général bouton du module ou coupure / remise du courant) ;
   - dans les secondes qui suivent, appuyer sur « Envoyer le code » : Homey émet son code ;
   - le **voyant du module** confirme l'apprentissage (le volet ne bouge pas à ce moment-là) ;
   - tester avec les boutons ▲ et ▼ de l'écran (un 2ᵉ appui dans le même sens arrête le volet) ;
   - « Ça marche, ajouter ce volet » crée l'appareil ; sinon « Ça ne marche pas, réessayer ».

### Associer une commande murale plus tard

Sur un volet créé avec le mode 2, la commande murale peut être appairée au module ensuite (procédure DiO habituelle), puis associée dans Homey : réglages de l'appareil → *Réparer* → *Associer une commande murale*, appuyer sur ▲ de la commande, puis « Associer cette commande ». L'état du volet suit alors la commande murale et ⏸ est relayé. « Oublier les commandes associées » les retire.

## Matériel testé

![Interrupteur sans fil pour volet DiO, réf. 54714](docs/dio-54714.png)

- **Commande murale** : [DiO Connected Home « Interrupteur sans fil pour volet », réf. 54714](https://chacon.com/fr/products/interrupteur-sans-fil-dio-17) (433 MHz, DiO 1.0, montée / arrêt / descente, pile CR2032), compatible avec tous les récepteurs DiO. Fabricant : [Chacon / DiO](https://chacon.com/fr).
- **Récepteur** : micromodule DiO 1.0 pour volet roulant, encastré dans la boîte murale.
- **Homey** : Homey SHS + Homey Bridge (radio 433 MHz), décembre 2026.

## Le problème de la pause et sa résolution

1. **Symptôme** : dans Homey, l'app DiO officielle ne voit les modules que comme des prises allumé / éteint (montée / descente). Aucune commande de pause : pour arrêter le volet, il fallait renvoyer la même commande. Appairée comme « Télécommande DiO 1.0 », la commande murale ne déclenchait rien sur ⏸.
2. **Cause côté Homey** : ⏸ envoie une trame de **36 bits** où l'état est remplacé par le **3ᵉ symbole** du protocole DiO (celui des variateurs), avec un niveau 8. Le pilote télécommande de l'app DiO ne décode que les trames allumé / éteint de 32 bits et ignore celle-ci. Trames réelles (adresse 8462, canal 0) :
   - ▲ `00000000000010000100001110010000`
   - ⏸ `000000000000100001000011100200001000`
   - ▼ `00000000000010000100001110000000`
3. **Cause côté module** : en rejouant la trame de pause depuis Homey, le volet ne s'arrêtait pas. Le micromodule **ignore la trame de pause** ; il s'arrête quand il reçoit **une seconde fois la commande de son sens de marche**.
4. **Résolution** : cette app décode les trois trames, suit le sens de marche du volet et, pour mettre en pause, **renvoie la dernière commande**. Elle relaie aussi la touche ⏸ de la commande murale : quand Homey l'entend, il renvoie la dernière commande, et la touche pause arrête enfin le volet. Testé et validé le 15 décembre 2026.

## Installation sur SHS

```sh
npm install --global homey@4.5.2
homey login
homey select          # choisir le serveur SHS
npm test
homey app validate --level debug
homey app install
```

Ajout d'un volet : voir « Ajouter un volet : deux modes » ci-dessus.

Aucune dépendance npm : le module `homey` est fourni par Homey.

## Visuels

Photo de l'interrupteur DiO 54714 ci-dessus : [fiche produit Chacon](https://chacon.com/fr/products/interrupteur-sans-fil-dio-17).

## Licence

MIT

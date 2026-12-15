Control your DiO 1.0 (433 MHz) roller shutters from Homey with up, pause and down, exactly like the DiO wireless shutter wall switch.

WHY THIS APP
The official DiO app sees shutter modules as simple on/off plugs and ignores the pause button. Here each shutter is a real window covering: up, pause, down. The DiO module ignores the pause frame; it stops when it receives the command of its current direction a second time. Homey's pause therefore resends the last command, and when you press pause on the wall switch, Homey relays it: the pause button finally stops the shutter.

ADDING A SHUTTER
Add device, DiO Volets, Volet DiO. Homey asks whether the module and the wall switch are already paired.

Yes, already paired (the wall switch already moves the shutter):
1. Press up on the wall switch while Homey is listening.
2. Name the shutter and add it. Homey takes over the wall switch's code; the module is not touched.

No, not paired yet (new or reset module):
1. Put the module in learning mode (module button, see the DiO manual), then press "Envoyer le code" (send code). The module's LED confirms; the shutter does not move at this point.
2. Test with the up and down buttons on screen (pressing the same direction again stops the shutter).
3. Put the module in learning mode again and press up on the wall switch: this single press teaches it to the module and to Homey. Check that it controls the shutter, then add the shutter with its wall switch. Without a wall switch, choose to add the shutter anyway.

ONE DEVICE PER SHUTTER
Wall switches are not separate devices: they are linked to the shutter. The shutter state follows Homey and the wall switch. To link another wall switch later: shutter settings, Repair, Associer une commande murale (link a wall switch). Already paired to the module: press its up button. New switch: put the module in learning mode first, then press its up button. The same screen can forget linked switches. Deleting a shutter also forgets what Homey stored about its switches.

RESETTING A MODULE
Hold the module's learn button for 6 to 10 seconds until the LED flashes quickly, then press it briefly: the module forgets all its remotes (Chacon procedure).

IN HOMEY AND BEYOND
Standard window covering (up / pause / down), recognised as a shutter by Apple Home through HomeKit bridges, Google and Alexa. Flows: action "control the shutter" (up, pause, down), trigger "the shutter goes up / stops / goes down", and trigger "a DiO frame is received" to use any DiO button. Settings: travel time (60 s by default, after which the shutter is considered stopped) and relaying of the wall pause.

HARDWARE
Tested with the DiO Connected Home wireless shutter switch (ref. 54714, chacon.com) and DiO 1.0 roller shutter micro-modules, including ref. 54754 (model EJLR-1000). Requires 433 MHz: Homey Pro, or Homey Bridge with Homey Self-Hosted Server. Independent community app, not affiliated with DiO or Chacon. Source code and details: github.com/ptiyannou/homey-dio-volets

Control your DiO 1.0 (433 MHz) roller shutters from Homey with up, pause and down, exactly like the DiO wireless shutter wall switch.

The official DiO app sees shutter modules as simple on/off plugs and ignores the pause button. This app listens to your DiO wall switch: press ▲ while adding a device and the shutter is created. Homey then sends the same codes as the wall switch. Pause resends the last command, which is how DiO shutter modules stop. When the pause button of the wall switch is pressed, Homey relays it, so the pause button finally stops the shutter. The shutter state follows the wall switch, and it appears as a standard window covering (Apple Home via HomeKit bridges, Google, Alexa).

Tested with the DiO Connected Home wireless shutter switch (ref. 54714, chacon.com) and a DiO 1.0 roller shutter micro-module. Independent community app, not affiliated with DiO or Chacon. Requires 433 MHz (Homey Pro, or Homey Bridge with Homey Self-Hosted Server).

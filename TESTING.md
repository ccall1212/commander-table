# Station count as a plain Charge counter — v0.92.1 test copy

To check this copy, extract the ZIP and double-click **index.html**.

1. Put Inspirit, Flagship Vessel (or any Spacecraft) on the battlefield. Along the bottom you see only the parts (**1+**, **8+**); there is **no ⚡ number**. The Charge counters show as a normal counter chip ("1 Charge") once it has some.
2. Add Charge counters by hand (right-click → Counters): the parts light up (1+ at 1, 8+ at 8) and the 8+ effects work as before.
3. Right-click it → **Station: tap a creature…**. All your other creatures are listed; a tapped one is greyed out ("already tapped"); a 0-power creature says "adds no counters". Pick an untapped creature with power: it is tapped, a message says how many Charge counters were added, and the card now shows "N Charge".
4. **If Station still does nothing for you, tell me exactly what you see** (does the menu item appear? what does the list show? any message?) and which creature you picked.

## Assistant verification
- Browser test `test_station_browser` (two real players) now reads the ordinary Charge counter chip and checks the ⚡ element is gone; all earlier checks (parts, Station tap and counters, 8+ effects on and off, Class levels, Horsemanship) still pass.
- I also tried the live site (v0.92.0) in a solo game with the real Scryfall Inspirit and Grizzly Bears: the Station item appeared, listed "Grizzly Bears — power 2", tapped the Bears and gave Inspirit 2 Charge counters; adding Charge counters by hand turned the parts on (8: hexproof and indestructible on another artifact, Flying, Creature).
- **Not tested:** your own deck's creatures; I could not reproduce a case where Station fails.

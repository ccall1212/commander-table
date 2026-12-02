# Versus sound removed, dice result stays longer (v0.104.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.103.0. Turn the new look on first: **⚙ Preferences → Beta look**.

## What changed since v0.103.0
1. **Versus screen:** no sound any more (and no sound switch in Preferences).
2. **Dice roll:** the dice look and tumble exactly as in v0.103.0. What changed is the timing after they land: you now get about two seconds to read every number before the winner is picked out (crown, gold glow, "Name goes first!"), and the whole roll stays up for about seven more seconds. Tell me if that is too long or still too short.

To try it: host in one browser, join from a second one, both keep a hand, host presses **Start**.

(Everything from v0.103.0 still applies: notices now appear at the top left with a ✕, versus screen about four seconds.)

## Assistant verification
- `test_opening_window_browser` (two players, real relay) passes: versus intro, the dice roll naming the right player, notices above the hand and closable; it now also checks that the intro has no sound function.
- All unit checks pass; Preferences, start screen, auto-action, victory and dice pop-up browser tests pass.
- The dice CSS is byte-for-byte what it was in v0.103.0 (I tried a 3D tumble in between; you did not like it, so it is not in this copy).
- **Not tested by an assistant:** how the longer hold feels in a real game.

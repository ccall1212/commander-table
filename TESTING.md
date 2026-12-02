# Notices moved, longer versus intro with sound, new dice roll (v0.103.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.102.0.

## Notices (either look)
1. In a game, play a land that says "As this land enters, you may reveal…" (a Temple or a reveal land), or switch Auto-Draw on and off.
2. The notice now appears at the **top left of the table**, just under the top bar, not over your hand.
3. Click the **✕** on it (or the notice itself): it closes at once. Left alone, it still fades by itself.
4. Check it is not in the way of anything you use up there (Reminders button, your life total).

## Versus intro and dice roll (Beta look on; needs at least two players)
1. Host in one browser, join from a second browser or private window, both keep a hand, then the host presses **Start**.
2. **Versus screen:** it now stays about four seconds. You should hear a short **clash of swords** with a low thump. Tell me if it is too loud, too quiet, too sharp, or not sword-like enough; I cannot hear it myself.
3. **Dice roll:** each player has a twenty-sided die in their color over their commander art. The dice tumble, slow down and land one after another; then the winner's tile gets a crown and gold glow, the others dim, and the title says "Name goes first!".
4. **Preferences → Animations → Versus intro sound:** switch it off and start another game: no sound.
5. **Animations Minimal:** no tumbling, results shown at once. **Off:** no versus screen.
6. A player on the normal look sees the old roll, as before.

## Assistant verification
- `test_opening_window_browser` (two players, real relay) now also checks: the intro is still up after three seconds; the sound function runs and is silent when switched off; the Beta roll has twenty-sided dice for both players, ends with the winner highlighted and "Name goes first!" naming the player who really goes first, then goes away; a notice appears above the hand, just under the top bar, and its ✕ closes it.
- Tests that use notices or the roll still pass: day/night, pass turn, big power, dice pop-up, Start button, victory, Preferences, start screen, pre-cons, auto-actions. All unit checks pass.
- `test_card_placement_browser` fails, and it fails the same way on the published v0.95.2, so it is not caused by this work. I have not investigated it yet.
- I looked at screenshots of the rolling dice, the result, and a notice in its new place in a real game.
- **Not tested by an assistant:** the sound itself (nobody can hear the test browser), the feel of the dice animation in motion, notices in the Grid layout and on an iPad.

# Fancier dice and a random player with commander art (v0.111.2 test copy)

To check this copy, extract the ZIP and double-click **index.html**. This copy starts from the published v0.110.0. For the dice and coin, turn on **⚙ Preferences → Beta look**. Two players makes it more fun (the result pops up for both), but Practice solo shows the pop-up too.

## Dice and coin (Beta look)
1. In a game click **🎲 Dice** at the top and choose **Roll d20**. The pop-up has the gold-edged look and your commander's portrait; the die tumbles, lands with a bounce and a ring, and the number sits on its face.
2. Try **Roll d6**, **Other dice → d4 / d8 / d10 / d12 / d100**: each die has its own shape (triangle, square, diamond, kite, kite, pentagon).
3. **Flip a coin**: a gold coin; heads shows a crown, tails shows a star.
4. The pop-up stays about a second longer than before. Click it to close it.
5. With the Beta look off you get the original pop-up.

## Choose a random player (either look)
1. **🎲 Dice → Pick a random player** (needs at least two players for it to be interesting).
2. A tile for every player appears with their commander artwork. A gold highlight runs along them, slows down and stops on one: that tile gets a crown and a glow, the others dim, and the name appears below.
3. A player whose deck has no commander shows a plain colored tile with their name.
4. **Animations → Minimal / Off**: the result appears at once without the running highlight.

Tell me: is the dice shape/size right, is the roulette too slow or too fast, and should the d20 look like the one in the first-player roll?

## Opening hand no longer "reloads" (Beta look, needs two players)
1. Host a game and look at your opening hand in the window. Do not keep yet.
2. From a second browser or private window, join the room, and keep that hand.
3. On the host's screen the cards should **stay exactly where they are**: no flicker, no cards flying in again. Only the "1 of 2 players ready" line changes.
4. Drag a card left or right: **the card itself follows your pointer**, a gap opens where it will land, and when you let go only that card moves (the hand is not dealt in again). This works in Practice solo too.
5. Press Mulligan: this is a real new hand, so the cards are dealt in.

## Assistant verification
- `test_roll_arrow_browser` (two players, real relay) now also checks: the random-player pop-up has a tile for each player, the winner tile is the player the log names and the other is dimmed; with the Beta look the pop-up is the Beta version and a d20 is drawn with a many-sided clip shape; with it off the original pop-up returns.
- I looked at screenshots of a four-player game: the d20 spinning and landed, a d6, the coin, and the random-player highlight running and landing.
- `test_opening_window_browser` now marks the host's seven cards before the second player joins and checks the very same card elements are still there afterwards (so nothing was redrawn), that moving a card does not replay the deal animation, and that a mulligan does deal in.
- The same test now checks, in the middle of a drag, that the dragged card is drawn under the pointer and a gap shows where it will land. It fails on v0.111.1 (the card stayed at its old position) and passes on v0.111.2.
- All unit checks pass.
- **Not tested by an assistant:** every die shape (d4, d8, d10, d12 and d100 were not looked at, only d20 and d6), the portrait in the pop-up (shown in the screenshots, but not asserted by a test), and how the motion feels.

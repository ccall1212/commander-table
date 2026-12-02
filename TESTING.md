# Stage view, commander portraits, stronger turn highlight (v0.106.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.105.0. The Stage view needs at least one other player to show the top row (a second browser or private window); Practice solo shows the docked log and piles.

## Stage view (either look)
1. In a game, click the third layout button (**▤**) at the top right.
2. **Opponents** are in a row across the top, all the same width. Try it with 1, 2 and 3 opponents if you can.
3. **Your board** fills the space below. Your hand is along the bottom as before.
4. **Right column:** the game log is always open. Under it are your **Library, Graveyard, Exile and Command zone** in a row, commander on the far right.
5. Use the piles as usual: click the Library to draw, drag a hand card onto the Graveyard or Exile, right-click a pile, hover + S / X on the Library, cast your commander from the Command zone.
6. Click an opponent's tile: their board shows large, and a **YOU** tile appears in the top row. Click it to come back.
7. Make the window bigger and smaller: the row, your board and the right column should all resize together with nothing overlapping.
8. Switch to **Sidebar** and **Grid** and back: each looks as it did.
9. Tell me what should change: how tall the opponents' row is, how wide the right column is, where your life total sits, anything Moxgate does that you still miss.

## Portraits and turn highlight (Beta look on)
1. Each player's name has a small round **commander portrait** ringed in their color (your name bar and every opponent's tile).
2. The player whose turn it is has a brighter **gold frame with a slow glow**, a gold name bar and a glowing portrait. Pass the turn and watch it move.
3. Preferences → Animations → Minimal or Off: the glow stands still.

## Assistant verification
- New two-player test `test_stage_view_browser` (real relay; one Beta player, one normal look), run for both players: three layout buttons; in Stage the opponent is above my board, my board gets most of the height, the log is open in a right-hand column, the piles are under the log and reach the bottom, each pile fits inside the column with the Command zone last; a hand card dragged onto the docked Graveyard goes to the graveyard; clicking the opponent's tile shows their board big with a YOU tile to return; Grid and Sidebar work again afterwards; the choice is remembered and accepted by the backup. Beta shows commander portraits (cropped art), the normal look shows none.
- I looked at screenshots of Stage with 2 and 3 opponents at 1920×1000 and 1440×860, viewing another player, and in Practice solo.
- All unit checks and the other browser tests listed in the pull request pass.
- **Not tested by an assistant:** real play in Stage with a mouse (hover keys over the docked Library), 4 or 5 opponents, small laptop screens below about 1280 pixels wide, an iPad, and how the glow looks in motion.

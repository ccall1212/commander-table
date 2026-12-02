# Defeated players collapse (v0.110.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.109.1. You need three players (three browsers or private windows) to see it properly.

1. Host a game with three players, keep hands, Start.
2. One player opens **☰ → Concede game…** and confirms.
3. On the other two screens:
   - The conceded player's board disappears, and the remaining opponent's tile **grows** to fill the space (Sidebar column, Grid and Stage rows).
   - A small **☠** chip with their name crossed through appears in the top bar, after "Round 1 · Alex's turn".
4. Click the chip: their board shows large. Click it again: back to your board and their tile is put away again.
5. Right-click the **name** on the chip: the usual player menu opens. Choose **Restore to game (undo concede)**: their tile comes back for everyone and the chip goes.
6. **⚙ Preferences → Table → Hide defeated players**: switch it off and the old grayed-out tile returns (no chip); on again: it collapses.
7. As the player who conceded: nothing is hidden on your own screen (you keep your board as before).
8. With only two players, when one concedes the game is over: nothing is hidden (the victory screen still shows).
9. Check Sidebar, Grid and Stage, and both looks (Beta look on and off).

Not built: a "Mark X as out?" prompt when life reaches 0 or a commander deals 21. You have not said whether you want it, so conceding is still the only way a player goes out.

## Assistant verification
- New three-player test `test_defeated_collapse_browser` (real relay): before anyone is out both opponents have tiles and there are no chips; after a concede both other players see only the remaining opponent's tile (about twice as tall) plus the chip for the conceded player, in Sidebar, Grid and Stage; clicking the chip shows that board large and clicking again returns; the Preferences switch off brings back a grayed-out tile and no chip, and is saved and accepted by the backup; Restore to game brings a normal tile back for everyone. No page errors.
- I looked at screenshots of a four-player game after one concede in Sidebar and Stage.
- All unit checks and the Stage, Preferences, victory and concede-clear browser tests pass.
- **Not tested by an assistant:** four-player Grid after a concede, a spectator, the table with several people out, and the iPad.

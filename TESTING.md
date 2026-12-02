# In-game Beta look (v0.105.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.104.0. Turn the new look on first: **⚙ Preferences → Beta look**. Practice solo is enough for most of this; a second player shows the opponent tiles.

## Top bar
1. Start a game. The top bar should be much quieter: room code, a green dot (connected), "Round 1 · Your turn", **Untap All**, **Pass turn**, then on the right the layout switch, four icon buttons, **In response!**, Undo and ☰.
2. Point at each icon: **Log**, **Chat**, **Dice**, **Undo** show their names. Click each one: they do what they did before.
3. The **Auto-Draw / Auto-Untap** switches are no longer in the top bar. Open **☰ → On my turn** and switch them there. Tell me if you miss them in the top bar; I can put one compact switch back.
4. Shrink the window: nothing in the top bar should overlap.

## The table
1. Zones have thin gold frames and engraved labels; your hand and pile labels match.
2. Your life total (top right of your board) and the opponents' name bars have the new style.
3. Open the **Log**, the **Chat** and the **☰ menu**: gold-edged dark panels.
4. Pass the turn: the turn banner uses the engraved lettering.
5. Switch between **Sidebar** and **Grid**.
6. Play as usual for a few turns (drag, tap, hover hotkeys, right-click menus). Nothing should behave differently. Tell me anything that is harder to read than before.
7. Beta look off: the table looks exactly as it did.

## Assistant verification
- `test_opening_window_browser` (two players, real relay; one Beta, one normal look) now also checks in the game: the Auto switches are hidden in the Beta top bar and still shown in the normal look; "Connected" is a dot; Log, Chat, Dice and Undo are icon-sized, keep their tooltips and show an icon; Log opens the panel; Auto-draw can be switched from ☰ → On my turn; Pass turn and Untap All are still there.
- All unit checks and the Preferences, start screen, auto-action, Host/Join, victory and dice pop-up browser tests pass.
- I looked at screenshots of a four-player game in Sidebar and Grid, with the log and the menu open.
- **Not tested by an assistant:** real play with a mouse (hover hotkeys, dragging), readability on your screen, an iPad, and very narrow windows.

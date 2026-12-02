# Opening-hand window and versus intro (v0.102.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.101.0. Turn the new look on first: **⚙ Preferences → Beta look**.

## Opening-hand window
1. Start **Practice solo** (or host a game). Your seven cards appear large in the middle of the screen with **Keep 7** and **Mulligan**.
2. **Drag a card** left or right and let go: it moves there. After you keep, your hand at the bottom is in that order.
3. **Point at a card:** it shows full size so you can read it.
4. Click **💡 Hand check:** a short opinion and the numbers appear (lands, cards costing three or less, cards that make mana). Click **Hide hand check** to put it away. Your choice is remembered next game. Tell me if an opinion seems wrong for a hand you would keep or throw back.
5. **Mulligan:** a new hand is dealt into the window. After the free one, **Keep** asks which cards go on the bottom, as before.
6. **Look at the table** puts the window away; the small Opening hand bar has **Open hand window** to bring it back.
7. Try the other rules as host (**Opening: …** in the top bar): **At least 3 lands** and **Draw 10, bottom 3** (ten cards in the window).
8. With the Beta look off, the small bar works exactly as before.

## Versus intro (needs at least two players)
1. Host a game in one browser and join from a second browser or private window. Both keep a hand, then the host presses **Start**.
2. A player using the Beta look sees **"The table is set"**: each player's name in their color with their commander artwork, with **VS** between them. About two seconds later the roll for first player starts as usual.
3. Click or press any key to skip the intro. Pressing **Space** to skip must not pass the turn.
4. A player using the normal look goes straight to the roll.
5. **Preferences → Animations → Off:** no intro. **Minimal:** the intro shows without movement.

## Assistant verification
- New two-player test `test_opening_window_browser` (real relay; one Beta player, one normal look): seven cards in the window, small bar hidden; no window in the normal look; Hand check off until asked, counts the lands, remembered, and six sample hands give the expected opinions; dragging the first card to the far right moves it to the end of the real hand and the other player still only sees a hand of 7; put away and reopen; mulligan; keep closes the window; versus intro shows both players and commanders, Space skips to the roll without passing the turn, the normal look goes straight to the roll, no intro with Animations Off or one player. No page errors.
- I looked at screenshots of a real four-player game: the window, the versus screen (including a two-commander player) and the roll that follows.
- `test_start_hub_browser`, `test_prefs_browser`, `test_entry_auto_browser`, `test_host_opening_prompt_browser`, `test_opening_readiness_browser` and all unit checks pass.
- **Not tested by an assistant:** dragging with a finger on an iPad, the "Draw 10" window on a small screen, the feel and timing of the intro, and whether the Hand check opinions match your judgment.

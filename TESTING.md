# Stage view name bars and commander damage chips (v0.107.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.106.0. You need a second player (another browser or a private window) to see an opponent.

## Stage view: opponents' name bars
1. In a game with at least one other player, choose the **Stage** layout (third button, ▤).
2. Each opponent's bar now reads: portrait, name, life, then **HAND n · LIB n · GY n · EXILE n · CMD** with their commander card. Their tile below it is all battlefield: no hand fan or piles under their board.
3. Click **GY** or **EXILE** on an opponent's bar: that pile opens to look through. Clicking a chip does not switch to their board.
4. Point at the small commander card after **CMD** to read it.
5. Have the opponent draw a card: the HAND and LIB numbers change.
6. Have the opponent reveal their hand (☰ → My hand → Reveal my hand to everyone): the strip under their board comes back for that player so you can see the cards.
7. With three opponents on a smaller window the chips drop to a second line in the bar. Tell me if that is acceptable or if you would rather have shorter labels or icons.
8. Sidebar and Grid: unchanged.

## Commander damage chips (Beta look on)
1. Take commander damage from two different commanders (use the ▾ beside your life, or an opponent's + button).
2. Beside your life total there is now one small portrait per commander with its number, ringed in that player's color. 21 or more turns red.
3. The ▾ list with + and − is the same as before.
4. With the Beta look off you still get the single ⚔ number.

## Assistant verification
- `test_stage_view_browser` (two players, real relay, both looks) now also checks: the opponent's bar shows HAND, LIB, GY, EXILE and CMD with their commander card; no strip under their board; clicking GY opens that graveyard without switching boards; in Sidebar the strip is back. Commander damage: the Beta player sees a portrait chip with the amount and a tooltip naming the commander and its owner; the normal-look player still sees the single ⚔ badge.
- All unit checks pass, plus the opening-hand, Preferences, start screen, land placement, pass turn and victory browser tests.
- I looked at screenshots of Stage with three opponents (including one with two commanders) and of the damage chips with four commanders.
- **Not tested by an assistant:** the draw animation flying to the hand chip in the bar (needs eyes), an opponent revealing their hand in Stage, five opponents, and small laptop screens.

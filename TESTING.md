# Beta start screen redesign, deck rename (v0.99.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.98.0. Nothing here needs a second player.

Turn the new look on first: **⚙ Preferences → Beta look**.

## What to look at
1. **Top of the page:** a crest, the engraved gold title with a slow sheen, a tagline, and three small steps. A few embers drift slowly upward.
2. **Backdrop:** it is the play-area background you chose. Go to **✦ Your look**, pick another background, and the start screen backdrop changes with it. Check that text is still easy to read on a bright one (Celestial Realm, Tranquil Shores).
3. **Deck tiles:** commander artwork, deck name, color identity gems. **The commander's name should no longer appear twice.** A deck with its automatic name shows only "100 cards" under it.
4. **Rename:** point at a tile and click **✎** (it is always visible on a touch screen). Type a name, press Enter. The tile and the banner update, and now the commander's name is listed under your new name. Reload: the name is kept. The normal look (Beta off) has the ✎ button on each deck row too.
5. **Play panel:** a wide "You are playing" banner with the selected deck's commander art; click another tile and it changes. Then your name, **Host a game**, the room code with **Join** beside it, and **Practice solo**. Try all three.
6. **Animations:** set Preferences → Animations to **Minimal** or **Off**: embers, sheen and hover lifts stop.
7. Narrow window or phone: one column, no sideways scrolling.
8. Beta look off: the original start screen is back.

Tell me what you would change: too much or too little decoration, the crest, the tagline wording, colors, sizes.

## Assistant verification
- Browser test `test_start_hub_browser` (desktop and phone width): normal look unchanged plus rename button; Beta tabs; name box in the Play panel and saved as typed; deck tiles with cropped commander art (two for partners); an automatically named deck does not repeat the commander names; rename from the tile saves, trims spaces and then lists the commanders; the banner names the selected deck; gems; Preferences; Practice solo; no sideways scrolling; no page errors.
- `test_prefs_browser`, all automatic unit checks, and a real two-player host / join / Start test with the Beta look on pass.
- I looked at screenshots with real commander artwork (Atraxa, Lathril, Isshin, Rograkh + Silas Renn) at 1440 and 390 pixels wide, on a dark and a bright background.
- **Not tested by an assistant:** your real screen and taste, iPad touch, real full-screen mode, a custom uploaded background as the backdrop.

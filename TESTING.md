# Beta start screen, deck tiles + Preferences (v0.98.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. This copy includes everything from v0.96.0 and v0.97.0 as well. Nothing here needs a second player.

## The new start screen
1. On the start screen click **⚙ Preferences**, switch **Beta look** on, and close the window.
2. You should see a large gold title over the moonlit ruins, and a tab bar: **▶ Play**, **✦ Your look**, **⚙ Preferences**.
3. **Play** tab: your decks on the left as picture tiles showing each commander's artwork (two commanders share a tile; the deck you will play says **✓ Playing this**; click a tile to pick it; point at it to see the ✕ to delete). On the right is the Play panel: your name first, then **Host a game**, the room code box with **Join**, and **Practice solo**. Check they all still work (try Practice solo, then leave the game and come back).
   - **Name:** type your name, then close the tab without clicking anywhere and reopen the game: it should still be there.
   - A deck with no commander picked shows a plain dark tile; add a commander in the Deck Builder and the artwork appears.
   - The artwork comes from Scryfall (it needs the internet); with no connection the tile just stays plain.
4. **Your look** tab: card backs and play-area backgrounds. Pick one; it works as before.
5. Reload the page: the tab you were on is remembered. Use the left/right arrow keys on the tab bar to switch.
6. Make the window narrow (or open it on a phone/iPad): everything stacks in one column with no sideways scrolling.
7. Switch Beta look off: the original single-page start screen comes back.

Tell me what you would change: bolder or calmer, different colors, different background artwork, tab names, which things should be bigger.

## Preferences (from v0.96.0)
Animations Full / Minimal / Off, Full screen, and the Beta look switch (see the guide). In a game: ☰ → Display & layout → Preferences….

## Assistant verification
- Browser tests `test_start_hub_browser` (normal look unchanged; Beta tabs show and hide the right sections; name box inside the Play panel and saved as typed, still there after reload; deck tiles use the commander's cropped artwork, two for partners, clicking selects; tab remembered after reload; arrow keys; Preferences opens; Practice solo starts a game; desktop and phone width, no sideways scrolling) and `test_prefs_browser` pass; no page errors.
- All automatic unit checks pass.
- I looked at screenshots at 1366 and 390 pixels wide (artwork in the screenshot was stand-in colored pictures, because the test browser cannot show real Scryfall art; real artwork on the live-style page is for you to judge).
- **Not tested by an assistant:** how it looks on your real screen and your taste; hosting and joining a real game with the Beta look on (Host and Join use the same buttons as before, only restyled); iPad touch.

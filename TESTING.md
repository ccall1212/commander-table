# 3D dice (v0.117.0 test copy)

This copy uses the second set of dice models you sent (cleaner, smaller numbers). The numbers on the dice are now bigger, in the middle of each triangle, dark on light dice and cream on dark ones; the white player's die is white with dark numbers.

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. Host a game and join with a second window. Keep hands, then click **Start** as host.
2. After the versus screen, each player's **3D d20** should tumble, slow down and land square on (not tilted) with their number facing you, and the number should also appear big under each die. Each die should be in that player's color. Check that **two-digit numbers (like 10 or 20) sit inside their triangles** and that there are **no smudges** on the faces.
3. Open **🎲 Dice** in the top bar and roll a **d20**: a 3D die in your color should tumble and land square on, with the number written out under it. Other dice and the coin should look as before.
4. In ⚙ Preferences set **Animations** to Minimal or Off: flat dice, no 3D.
5. Try 3-4 players (colors should differ, red clearly red) and a small window.
6. Switch to Legacy view (Preferences): the old dice, unchanged.

## What was checked by the assistant
Automated: new real-browser test (`tests/test_dice3d_browser.cjs`): a 3D die appears for each player in the right color, it lands, closing frees it, d6 and coin stay flat, Minimal animations and a browser without WebGL fall back to flat dice, no page errors. All 20 faces were looked at in screenshots, each number upright. The browser used software drawing, so the real speed and smoothness on your computer, sound-free feel, and the commander portrait behind the die (test decks have no art) were not seen. Not tested: touch, 3-4 players online.

# Don't ask again, pre-con gallery and the Host / Join setup window (v0.101.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.100.0. Turn the new look on first: **⚙ Preferences → Beta look**.

## Remembered auto-options and "Don't ask again" (works with either look)
1. Click **Host a game**. Turn **Auto-Draw** on and press **Continue**. Leave the game, click **Host a game** again: Auto-Draw is already on.
2. This time tick **Don't ask again** and continue. Leave and host again: the window now only shows the opening-hand rules, with one line "Auto-Draw On · Auto Untap All Off" and a **Change…** button (which brings the question back).
3. With Don't ask again on, **Join** a room from this browser: there is no setup window; you go straight to the color choice and the game, with a short note saying what is on.
4. **⚙ Preferences → When I host or join a game:** the same three switches. Turn **Don't ask each time** off and the question comes back.
5. Inside a game the Auto-Draw / Auto-Untap switches work as before (they do not change your saved starting choice).

## Pre-con decks with pictures
1. On the **Play** tab, under your decks, click **Browse pre-con decks…**.
2. A gallery opens: every pre-con as a picture tile (commander artwork, product name, commander, color gems), grouped by set, newest first.
3. Type in the search box: a set ("final fantasy"), a commander ("atraxa") or a deck name. The list narrows as you type.
   - **Point at a tile** (mouse): the commander card appears full size next to the pointer so you can read it; two commanders show both cards. Move away and it disappears. Your own deck tiles on the Play tab do the same.
4. Click a tile: the window closes and the deck is added and selected (it needs the internet for a few seconds, as before). Open the gallery again: that deck now says **✓ In your decks**.
5. Scroll the whole gallery once and tell me if any picture is missing or wrong.
6. **🎲 Surprise me** still works. With the Beta look off, the old dropdown is still there.

## Host / Join setup window
1. Click **Host a game**. The window shows a banner with your commander art, "Hosting a new room", your name and deck.
2. The three opening-hand rules are cards side by side; click each one (the gold check mark moves). Your last choice is remembered next time.
3. **Auto-Draw** and **Auto Untap All** are switches. Turn one on, press **Continue**, and check in the game that it is on.
4. The **player color** window that follows has bigger glowing swatches.
5. From a second browser or private window, **Join** with the room code: the window says "Joining room ABCDE" with that player's deck art and the two switches.
6. Other windows (Preferences, rename, confirmations) now have the same gold-edged style. Tell me if any window in the game looks wrong with it.

## Assistant verification
- `test_start_hub_browser` (desktop and phone): gallery has one tile per pre-con (158) with lazily loaded cropped artwork, search by set narrows to that set's four decks, an empty search says so; plus everything from v0.99.0.
- Hovering a pre-con tile shows the full commander card on screen and hides again when the pointer leaves; a two-commander deck tile shows both cards (desktop width, real pointer movement in the test browser).
- New two-player test `test_entry_auto_browser` (real relay): choices applied and saved; a player with Don't ask again joins straight in with the remembered choices; hosting again shows only the opening rules and the summary; Change… restores the question; Preferences switches; backup accepts the setting and refuses a bad one.
- `test_precons` now also checks every pre-con has a product name, valid artwork id(s) and color identity; the 158 deck lists are byte-for-byte the same as before.
- `test_host_opening_prompt_browser` (Host and Join windows, cancel, the four auto-action combinations, three opening rules, Sidebar and Grid) passes; a real two-player host / join / Start test with the Beta look on passes; `test_precons_browser`, `test_prefs_browser`, all unit checks pass.
- I looked at screenshots of the Host window, the color picker and the gallery (first 22 decks with real artwork).
- **Not tested by an assistant:** all 158 pictures (only the first 22 were looked at; the first deck's address was checked against Scryfall), adding a pre-con from the gallery against the real Scryfall service, iPad touch, in-game windows with the new dialog style (card viewer, token picker and so on).

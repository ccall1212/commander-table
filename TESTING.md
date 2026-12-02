# Preferences panel and Beta look (v0.96.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. Nothing here needs a second player: these settings only change what you see.

1. On the start screen click **⚙ Preferences** (top right). A window opens with **Beta look**, **Animations** and **Full screen**.
2. Switch **Beta look** on. The title becomes gold lettering, the panels get softer gold-edged borders, and the top bar in a game gets a gold line. Switch it off: everything goes back to normal. Reload the page: your choice is remembered.
3. Pick **Minimal**, then play solo: draw a card, shuffle (S over your Library), roll the dice from **🎲 Dice**. Minimal: cards do not fly to your hand and nothing keeps looping. Pick **Off**: everything is instant. Pick **Full**: everything moves as before.
4. Press **Go full screen**; the browser bars disappear. **Esc** leaves it.
5. Start a Practice solo game and open ☰ → **Display & layout → Preferences…** (same window). It also has **Display settings…** for magnifier and hand size.
6. Check **In response!** (press **R**) still shows its banner on **Off**.
7. In Deck Builder → backup, save a backup and restore it: the Beta and Animations choices come back.

## Assistant verification
- New browser test `test_prefs_browser` (lobby and a practice game): the panel opens, Beta look and Animations apply at once, are remembered after reload, bad saved values fall back to Full / normal look, Off removes transitions and confetti, and the backup file accepts the new settings and refuses bad ones. No page errors.
- All 41 automatic unit checks pass (including the backup and saved-data upgrade tests).
- **Not tested by an assistant:** the real full-screen mode on your computer (headless Chromium cannot enter it), how Minimal / Off feel next to a real game on a slow computer, and the Beta look on the in-game table beyond the top bar.

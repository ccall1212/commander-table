# New look is the main look (v0.114.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. **Fresh start.** Open `index.html` in a browser window that has never used the game (a private/incognito window works). You should see the new look right away: the logo, the tab bar (Play / Your look), no flash of the old page first.
2. **Preferences → Legacy view.** Click **Preferences** and turn on **Legacy view**. The start screen and table go back to the original look at once. Reload the page: it stays in the Legacy view. Turn the switch off and the new look returns.
3. **A game in each look.** Host a game (or Practice solo) in the new look, keep your opening hand, and play a few cards. Then switch to Legacy view from ☰ → Display & layout → Preferences… in the middle of the game: everything on the table should still be there.
4. **One-time note.** In a browser that already has your name and decks saved but never chose a look, the first visit shows a short note about the new look, with a **Use Legacy view** button. It should not come back after that.
5. **Two players.** Join from a second window; one can use the new look while the other uses the Legacy view, and nothing breaks.
6. **iPad / phone:** please try the new look there too. Touch has not been tested by the assistant.

## What was checked by the assistant
Automated checks pass (unit tests, the new default-look browser test, and the Preferences browser test). A few older browser tests fail in this work environment (ports or menu timing) and fail the same way on the previous release; they are not caused by this change.

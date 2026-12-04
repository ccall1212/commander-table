# Opening-hand fixes (v0.117.1 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. Host a game with a second window, keep hands, play until someone wins or concedes, then (as host) click **Start a new game** on the Victory screen.
2. On the new **Keep this hand?** window there should be **no Reminders panel or tab** on top of it. After you keep, the Reminders tab comes back.
3. The **Hand check** (the green or amber "Looks healthy..." box) should always be there, with no "Hide hand check" button.
4. Open the page as a returning player (one that already has a name and decks saved): no "Commander Table has a new look" notice at the top. The Legacy view is still in Preferences.

## What was checked by the assistant
The two-browser opening-window test (hand check always shown, no hide button, no reminders panel or tab over the window) and the default-look test (no notice) pass, along with the unit checks. I did not run the full Start a new game flow by hand in a browser; the reminders fix is the same hiding rule that applies at the first game start.

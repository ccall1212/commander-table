# Versus screen flows into the dice roll (v0.116.0 test copy)

This copy also contains the redesigned Victory screen (v0.115.0), which is still waiting for your OK.

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. Host a game and join with a second window. Keep hands. As host, click **Start**.
2. The **versus** screen shows both players' commander portraits.
3. Click or press any key (or wait about four seconds): the portraits **slide together and grow into the dice tiles**, then the dice start rolling on the same spot. The VS and the names fade out while they move.
4. Try with 3 and 4 players, and with a small window.
5. In ⚙ Preferences set **Animations** to Minimal or Off: no versus screen or slide, the roll appears directly.
6. Skip: pressing Space during the versus screen must not pass the turn.

## What was checked by the assistant
The existing two-browser opening-window test was extended: after skipping, the portraits are moving (the dice have not started), nearly reach their dice tiles, the versus screen is then removed and the dice roll. Screenshots mid-slide looked right. Test decks have no commander artwork, so the real pictures were not seen. Not tested: 3-4 players, touch.

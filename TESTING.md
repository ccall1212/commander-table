# New Victory screen (v0.115.1 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. Host a game and join with a second window (3 players is better). Keep hands and start.
2. Have every player except one concede (☰ → Concede game).
3. Everyone now sees the new **Victory** screen: gold **VICTORY**, the winner's commander artwork large in the middle (use decks with commanders to see real artwork), the winner's name and "Everyone else conceded".
4. **Host:** buttons **Start a new game** and **Leave game**. **Guests:** only **Leave game**, plus "Waiting for the host to start a new game".
5. **Leave game** goes straight to the start screen with no question. **Start a new game** asks once, then everyone gets a new hand.
6. **Esc** hides the screen so you can look at the table.
7. Make the window smaller (even phone-narrow): there should be **no scroll bar** anywhere on the Victory screen.

## What was checked by the assistant
The existing three-browser Victory test was updated and passes (buttons for host and guests, no stats, tile centered and large, fits without scrolling, Leave game returns to the start screen and does not change who is out). The test decks have no commander artwork, so the real picture was not seen by the assistant. Not tested: touch devices, 4 players.

# Victory screen statistics (v0.115.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. **Two or more players.** Host a game, join from a second window, keep hands and start.
2. **Play some cards** as one player: a creature, an artifact, a land, and an instant or sorcery (drag it to the graveyard). Cast your commander from the command zone.
3. **Commander damage:** give the other player some commander damage from your commander (the commander damage box on their life total).
4. **Concede** with the other player (☰ → Concede game). Everyone now sees the **Victory** screen. It should show the winner's commander picture and name, "The game lasted N turns", and a row per player with **Commander damage dealt** and **Cards played** by type.
5. **What should NOT count:** discarding a creature to the graveyard, and moving a card from the graveyard onto the battlefield. **Ctrl+Z** takes a play back.
6. **Fit:** on a laptop screen the whole Victory panel should be visible without scrolling. Try with 3 and 4 players too.

## What was checked by the assistant
Automated checks (unit tests for the counting rules; a two-browser test that plays cards, gives commander damage, concedes and reads the screen). Not tested by the assistant: 3-4 player layouts of the panel, touch devices.

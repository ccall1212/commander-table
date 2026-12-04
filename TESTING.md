# Changing view no longer changes your board for others (v0.114.1 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. Host a game and join with two other browser windows (3 players). Keep hands and start.
2. Put a few cards on the battlefield in each window.
3. In one window, look closely at how the other two see that player's board (the zone rows: Creatures, Lands, Artifacts).
4. In that player's window, click the three view buttons at the top right (Sidebar, Grid, then the third, Stage) and back.
5. The other two windows should look **exactly the same** the whole time: nothing resizes or shifts on their side.

## What was checked by the assistant
A two-browser automated test records what the second player sees of the first player's board (height, zone rows, card positions) and switches the first player's view Sidebar, Stage, Grid, Sidebar, Stage, Sidebar. It failed before the fix (Stage changed the height) and passes now. Not covered: a window that was first opened in Stage and then switched to Sidebar may adjust once, because its screen shape was never measured in Sidebar.

# Emoji reactions: now over the board (v0.123.1 test copy)

To check this copy, extract the ZIP and double-click **index.html**. Use two browser windows (host in one, join in the other) to see what the other player sees.

## What changed
Reactions now float over the **middle of the sender's battlefield** and follow it if the view changes.

## What to look at
1. Two players. In one window press **😀 React** and pick an emoji. In **both** windows it should float over the sender's board (not over the name bar), with their name under it, for about two seconds.
2. While it is showing, click a different layout (Sidebar, Grid, Stage) in the other window. The emoji should move to wherever the sender's board is drawn now, not stay behind.
3. Try with three players and in each layout. Try the new 😴 too.
4. Nothing appears in the game log, and Undo does not change.
5. Preferences → Animations → **Minimal** or **Off**: the emoji just appears and fades.

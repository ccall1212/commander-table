# Stage view: one-line name bars, life off the battlefield, stacked commander damage (v0.108.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.107.0. You need a second player (another browser or a private window) to see an opponent.

## Opponents' name bars in Stage
1. Choose the **Stage** layout (third button, ▤) in a game with one to three opponents.
2. Each opponent's bar is now **one line**: portrait, name, life, then a rounded strip with a small picture and number for **hand**, **library**, **graveyard**, **exile**, and their **commander card**.
3. Point at each small picture: it says what it is. Click the graveyard or exile to look through it.
4. Their tile below is all battlefield. Compare with v0.107.0: the board should be bigger.
5. Tell me if the small pictures are clear enough to read at a glance, or if you would like letters (H / L / G / E) instead.
6. With four or five opponents the tiles are narrow, so the bar is allowed a second line.

## Your life in Stage
1. Your name, life total and commander damage are no longer on your battlefield. They are in the right-hand column, between the game log and your piles.
2. Click **▾**: the list (commander damage, poison and so on) opens upward.
3. Click an opponent's tile to view their board: your life stays visible in the column.
4. Sidebar and Grid: your life is where it was (top right of your board), but narrower when you have commander damage.

## Commander damage stacked (Beta look on)
1. Take damage from one, two, three and four commanders (▾ → + buttons).
2. One or two: a single narrow column. Three or four: a 2 × 2 block. The life box should be much shorter than in v0.107.0.

## Assistant verification
- `test_stage_view_browser` (two players, real relay, both looks) now checks: the opponent's bar lists Hand, Library, Graveyard, Exile and Command zone (by their screen-reader names), each with its small picture; the bar is one line (40 pixels tall or less); my name bar sits in the right-hand column between the log and the piles and covers none of my battlefield; plus everything from v0.107.0 (click graveyard, no strip, commander damage chip).
- All unit checks and the opening-hand, Preferences, start screen, life-in-name-bar, pass turn and victory browser tests pass.
- I looked at screenshots of Stage with three opponents (one with two commanders) and four commanders' damage, and of Sidebar with the stacked chips.
- **Not tested by an assistant:** how readable the small pictures are on your screen, four or five opponents, the draw animation flying to the hand picture, small laptop screens.

# Changelog

All notable changes to Commander Table are listed here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/). Each release is tagged `vX.Y.Z` in git.

## [Unreleased]

## [0.130.0] - 2026-12-18

### Added
- **Play Jumpstart** lets you pick two 20-card packs, keep your combinations separately and play a friend at 20 life. Practice solo with a stand-in or share an invite to a two-player room.
- **Ten custom Beginner packs** use simple creatures, flying and one-time effects. Mix any two for a 40-card deck.
- **My first game** teaches a predictable opening and **Practice vs bot** gives you shuffled games. Choose attackers and blockers, preview damage and let the game handle life, mana and cards. Bot turns are confined to Jumpstart practice. The practice table uses full card faces, your selected playmat and card back, and a bottom hand beside your library and graveyard.

- Bot practice uses the Commander table, hand, piles and adjustable divider. Choose Top or Sidebar on desktop. Combat and bot turns move faster. Double-click to confirm plays or manual mana. Combat highlights one attacker at a time and shows life loss per hit.
- Review each land or spell, use Auto-pay or select the lands yourself, and follow orange attacks and teal blocks. Attackers strike blockers or the defending life total, with floating damage numbers. Cards animate as they enter play, turn sideways, untap, draw and move to the graveyard.

### Changed
- **Play Commander** stays first on the start screen. The tutorial card and lesson links are hidden for now.

## [0.129.0] - 2026-12-18

### Added
- **Deck Builder: "Remove as commander (keep in deck)".** Right-click or click a commander and choose it to turn the card back into an ordinary card in the deck. Before, the only choice was "Remove from deck", which deleted the card.
- **Deck Builder: commanders stand out.** A commander has a gold outline and glow, a gold "COMMANDER" ribbon on its picture, and a gold name. Commanders always stay at the front of the list, whatever the sort.

### Changed
- A commander's menu no longer offers "Set as commander", and an ordinary card's menu no longer offers "Remove as commander".

## [0.128.0] - 2026-12-16

### Changed
- **Hide hand now slides your cards down** instead of making them vanish. Only a thin strip of them stays at the bottom of the screen, and the strip under the board gets smaller (smaller piles too), so your battlefield grows taller. Point at the strip and the whole hand rises again, much larger than the everyday hand, and may cover the bottom of your zones while you look at it. It drops back when you move away. Your choice is remembered between turns and games, so the board keeps its room without you pressing anything. (It still stays up while you decide on your opening hand.)
- **Stage view: drag the left edge of the game log column** to make the log narrower or wider. The boards, which sit beside it, grow and shrink to match. Double-click the edge to put it back. The width is remembered.
- **Scry, Surveil and Cascade windows now show the enlarged card** when you point at a picture, just like the table does, and the magnifier (hold V) works over those pictures too. The enlarged card is removed when the window closes.
- **Current P/T under the enlarged card.** The picture only shows the printed (base) power/toughness, so a "Current P/T" badge now sits right under it, adding up counters, Equipment and other bonuses the same way the badge on the board does. It turns gold when something changed it. Under it, a small line says WHAT changed the numbers (for example "2 +1/+1 counters" or the name of the card giving the bonus). Every reason is listed (a repeat is folded into "×2"), in small chips, and the enlarged card is kept fully on screen.
- **Stage view: the piles (Library, Graveyard, Exile, Command) now grow and shrink with the log column.** Make the log narrower and the piles get bigger, arranged two by two, instead of staying tiny.
- **Grid: a raised hand is drawn in front of your lands and creatures**, not behind them.
- **The enlarged card for a hand card is centered over the card you point at**, instead of sitting at the far left of the screen. If it is too tall to fit above the hand (a short Grid tile), it appears beside the hand instead of on top of it.
- **Opponents' Graveyard and Exile in Sidebar and Grid:** point at the top card to see it enlarged, and click it to open that pile, without switching to their board (Stage already worked this way).
- **The Current P/T number now looks like the printed power/toughness box:** white with black lettering. A changed value gets a gold ring.
- **Stage: an opponent's name and life total sit together in the middle of their bar** (like Grid), instead of the life total being pushed to the right edge.
- **Every pile gets the yellow hover highlight in Grid and in the opponents' small boards** (Library, Graveyard and Exile, yours and theirs), the same as the Sidebar piles and the cards.
- **Empty zones only shrink on opponents' small boards.** Your own board keeps its Lands and Artifacts / Enchantments zones at their normal size even when one is empty, so nothing jumps around when you play your first card.
- **Attached cards (Equipment, Auras) stay in their place when you point at them.** They no longer jump in front of the stack, so you can move up and down the stack without leaving it. The one you point at gets a bright, dashed yellow outline with a soft glow (drawn around the whole card, even the part hidden behind its host) and the enlarged card shows as usual. Pressing it still brings it to the front so it can be picked up.
- **The enlarged card no longer covers a raised hand.** When your hand is folded, the enlarged card appears above where the hand will rise. In Grid, pointing at a card now lifts the whole folded hand together instead of leaving the other cards flying upward.
- **Learn to play:** the attack step now draws an arrow from your creature to the opponent, instead of sliding a copy of the card across the table, because aiming an arrow does not move the card.

## [0.127.0] - 2026-12-16

### Changed
- The Reminders button and targeting arrow controls now sit on the top bar, clear of the cards and Library. Scroll sideways when space is tight. The menu stays visible.
- The game log opens the newest turn in gold and folds completed turns. Click any heading to review it.
- Grid and Sidebar fit automatic zones to each board. Empty zones give more space to occupied ones. Hide and restore your hand in all three layouts.
- Rapid life changes update the number directly and keep the buttons in place during redraws.
- A shorter desktop title area brings the deck and room controls higher on the start screen.
- Stationary arrows stop repainting when the table settles. Deck lookups and Reminders read the collection fewer times.

## [0.125.0] - 2026-12-16

### Added
- **New: a "Learn to play" area for first-time players (new look).** A gold card at the top of the Play tab ("New to Magic? Learn the game") opens its own screen, separate from Saved decks. **Nothing made there is added to your Saved decks.**
  - **Five one-color starter decks** (White, Red, Green, Black, Blue), 30 cards each, built from the simple lists Wizards prints for new players. The cards are plain names; pictures load live like any deck.
  - **A stand-in opponent:** a second seat with 20 life and an empty board that passes its own turns a second after they start, so there is someone to aim arrows at and take life from.
  - **A staged guided lesson in four parts** (the table, a first turn, creatures, attacking) that uses the real terms: all seven turn steps (Untap, Upkeep, Draw, Main 1, Combat, Main 2, End) shown in a row that lights the current one, **summoning sickness**, tapping, mana, attacking, aiming an arrow at the opponent, and taking life. The next tip appears when the player does the real action, a **shadow** of the card slides from where to start to where to drop, and a cyan ring (not gold, which the game already uses for areas) points at the target. Each tip has **Skip this step**, and there is **Skip all tips**. The lesson's turn-step row is for learning only; it does not change the game.
  - **A friendly opening hand:** the lesson's hand is kept automatically (no mulligan question) and always has at least 3 lands and a cheap creature. Draw and untap are manual so each tip matches what the player does.
  - **Then a Jumpstart game:** pick two small 20-card packs, shuffled into one 40-card deck at 20 life with no commander, and play the stand-in or host a game for a friend. The pack picker opens on a short **Beginner picks** list of ten packs chosen because their cards have the shortest rules text in each color (Jumpstart packs are written for experienced players, so the rest are still there under **All Foundations** and **Jumpstart 2022**). Search, hover a pack to see its cards, **Pick for me**, and copyable **pair codes** such as `angels1_j25+elves1_j25` let a friend build the same deck.
- **"Ignore, don't show this again"** hides the card for good in this browser. A small line under the Play buttons then reads "New to Magic? Learn the game in 5 minutes · Show the beginner card again".
- **Invite links for newcomers.** Someone with no deck who opens a friend's invite link sees **No deck yet? Use a starter deck**, which adds the White starter deck as a normal saved deck.
- **A "Jumpstart" deck format.** A deck can be marked Jumpstart: 20 starting life, no commander. A deck can also be marked hidden, which keeps it out of the Saved decks list (the Learn area uses this).
- **New tools and data.** `tools/build-jumpstart.py` builds `js/jumpstart.js` (363 twenty-card packs from MTGJSON, plain names only, loaded only when needed) and `tools/build-starter-decks.py` builds `js/starter-decks.js` (the five starter decks).

## [0.124.1] - 2026-12-16

### Fixed
- **Guardian Augmenter now gives your commander hexproof.** The card's "Commander creatures you control get +2/+2" already worked, but its second line, "Commanders you control have hexproof", was read as a creature type called "Commanders", so nothing ever matched. The game now understands "Commanders you control" as your commander, and it shows the granted Hexproof icon on it.
- **About 35 more cards' "… you control have/get …" lines now work.** Reading every card's text turned up other words the game mistook for creature types, so those lines never matched anything. Now understood: **Vehicles, Treasures, Clues, Food, Blood, Spacecraft** and land types like **Forests** (these are not creatures), **Multicolored creatures** (two or more colors), **Equipped creatures** (has an Equipment attached) and **Enchanted creatures** (has an Aura attached). "Two groups, one ability" lines such as "Planeswalkers you control and Humans you control have hexproof" are read as two groups, and a leading "You" (Sigarda, Heron's Grace) is left out since players are not cards. **Attacking** creatures and tokens are still left alone because the table does not track who is attacking.

## [0.124.0] - 2026-12-16

### Added
- **Cascade…** in the Library menu (after Start game). Type the mana value of the spell with cascade. The game looks down your library for the first nonland card with a lower mana value and shows the cards it passed over with the found card highlighted. Choose **Cast it free** (permanents go to the battlefield, instants and sorceries to the graveyard) or **Don't cast it**. Everything exiled that you didn't cast goes to the bottom of your library in random order, as the rules say, and the log names the cards. It is one Undo. For a Sliver or a card with more than one cascade, run it once for each trigger: the mana value is remembered, or tick **Cascade again afterward** to start the next one right away.

## [0.123.1] - 2026-12-16

### Fixed
- **Emoji reactions now appear over the sender's board and follow it when the view changes.** Before, a reaction was placed near the top of the player's tile when it started and stayed there, so on some layouts it sat over the name bar, and switching between Sidebar, Grid and Stage left it hanging in the wrong place. It now floats over the middle of that player's battlefield, on their own screen and on everyone else's, and moves with the board if you switch views while it is showing.

## [0.123.0] - 2026-12-15

### Fixed
- **Stage layout: an opponent's name bar is now two tidy rows at any screen width.** Row 1 has the color dot, portrait and name, with life and commander damage at the right. Row 2 is one full-width strip with Hand, Library, Graveyard, Exile and Command spread evenly. Before, a commander damage chip could make the bar wider than the tile, so Exile and Command disappeared; the first fix wrapped them awkwardly. Every opponent's tile now looks the same.

### Added
- **Emoji reactions.** A **😀 React** button in the top bar, next to Chat, opens a small palette: happy, laugh, surprised, sad, angry, love, thinking, thumbs up and 😴 (for someone taking a very long turn). Pick one and it floats up over your own side of the table for a couple of seconds, with your name under it, on everyone's screen. Like **In response!**, it is a quick signal: nothing goes in the log, nothing can be undone, and you can only use it while you have a seat at the table. With Minimal or Off animations it simply appears and fades.

## [0.122.0] - 2026-12-13

### Changed
- **New: Surveil X…** in the Library menu, following the rules: you sort the top cards into **Keep on top** and **Put in the graveyard** (no bottom). Click a card to move it to the other group; ← → set the order of the cards that stay. The log names the cards that go to the graveyard, since that pile is public.
- **Scry X now shows two groups: "Keep on top" and "Put on the bottom" (scry never uses the graveyard).** Click a card to move it to the other group, so you never have to slide a card past the others. ← → still set the order inside each group (top group: leftmost is the top card; bottom group: the rightmost ends up at the very bottom).

## [0.121.0] - 2026-12-13

### Added
- **Scry X…** in the Library menu. Pick how many cards, see them in a row, click the ones that go to the **bottom**, and use ← → to put the rest back on top in the order you want. **Done** moves them; closing the window leaves your library alone. The log says only how many went to the bottom, never which cards.
- **Quick grab basic land now has no-shuffle choices:** *To battlefield, no shuffle* and *To battlefield tapped, no shuffle* (useful after you have set up the top of your library), and **To hand & shuffle** / **To hand, no shuffle** for cards that fetch a basic land into your hand. The log does not name a land that goes to your hand.

### Changed
- The old "Look at top X (scry)…" is now just **Look at top X…** (it still lets you send cards to the hand, graveyard, exile or battlefield one at a time).

## [0.120.0] - 2026-12-09

### Added
- **You can now pick a different deck without leaving the game.** Before a game starts, **☰ → Game & room → Change my deck…** lists your saved decks, each with its commander's artwork like the start screen; choosing one shuffles it and deals a new opening hand right away. On the **Victory** screen every player (not just the host) has a **Choose my deck** button; the deck you pick is used when the host starts the next game.

## [0.119.0] - 2026-12-04

### Added
- **Cards with a Saga on their back now work as Sagas when flipped.** Flipping Dion, Bahamut's Dominant to Bahamut, Warden of Light (and every other double-faced card with a Saga side) gives it its first lore counter, the chapter dots, and the current chapter in Reminders, for you and for the other players.
- **Chapters that give creatures an ability until end of turn are done for you.** Bahamut's chapters I and II give each of your other creatures flying until end of turn (as a temporary marker); the same happens when you move the chapter by hand or a lore counter is added at your turn. The chapter's +1/+1 counters are still added by hand.
- **Bahamut's own Flying turns on when you flip Dion**, and turns off again when you flip back. In general, the abilities printed on a double-faced card's face are switched on or off as you flip it.

## [0.118.0] - 2026-12-04

### Added
- **Paste the invite link straight into the Join box.** Copy the room code at the top left of a game, then paste it into **Join** on the start screen of another browser or window: the box picks the 5-character room code out of the link for you. Typing the code still works.

## [0.117.1] - 2026-12-04

### Changed
- **The Hand check is always shown** in the opening-hand window, with no button to hide it.
- **The one-time "new look, switch to Legacy view?" notice is gone.** The Legacy view is still in Preferences.

### Fixed
- **The Reminders panel no longer sits on top of the "Keep this hand?" window** after starting a new game. It comes back once you keep your hand.

## [0.117.0] - 2026-12-04

### Added
- **Real 3D twenty-sided dice.** In the new look, the roll for first player and the 🎲 Dice pop-up (d20) now show a real 3D d20 that tumbles, slows down and lands square on with the rolled number facing you, upright, and the number is also written out big under the die. Each die is in its player's color (the ten player colors; red is now clearly red, not orange), and the player's faded commander portrait stays behind it. The dice use the painted colors and smaller numbers of the second model set, so two-digit numbers sit inside their triangles with no smudges. The numbers are drawn bigger and in the middle of each triangle, dark on light dice and cream on dark ones, so they are easy to read. The pale highlight lines along the painted edges (most noticeable on the red die) are softened.
- If the browser cannot draw 3D, or Animations is Minimal/Off, the flat dice from before are used. Other dice (d4, d6, ...) and the coin are unchanged.

## [0.116.0] - 2026-12-04

### Changed
- **The versus screen now flows into the dice roll.** After the players' portraits are shown, they slide together and grow into the dice tiles, and the dice start rolling right there, instead of one screen being replaced by another. Skipping with a click or key still works. With Animations on Minimal or Off the old quick switch is used.

## [0.115.1] - 2026-12-04

### Fixed
- **No scroll bar on the Victory screen.** The panel now always fits the window (from a phone up to a big monitor), and the page's own scroll bars are hidden behind the screen while it is open.

## [0.115.0] - 2026-12-04

### Changed
- **The Victory screen has a new look that matches the start screen:** gold lettering, the winner's commander artwork large in the middle, and two clear buttons. The host gets **Start a new game** and everyone gets **Leave game**.
- **Leave game from the Victory screen** goes straight back to the start screen without asking, and does not mark you as out again. (From the menu in the middle of a game it still asks first.)
- The old trophy picture and the Close button are gone; **Esc** still hides the screen so you can look at the table.

## [0.114.1] - 2026-12-04

### Fixed
- **Changing your own view (for example to the third, Stage view) no longer changes how other players see your board.** Before, switching view could resize your board's height for everyone else, so your zones looked slightly different on their screens.

## [0.114.0] - 2026-12-04

### Changed
- **The new look is now the look everyone gets** (start screen, opening-hand window, versus intro, dice and the table). Nothing changes for other players: it is still only what your own screen shows.
- **Preferences has a "Legacy view" switch** to go back to the original look any time (and switch the new look back on). If you had already chosen a look, that choice is kept.
- Players who come back to the site get a one-time note about the new look, with a button to use the Legacy view.
- The page no longer flashes the old look for a moment while it loads.

## [0.113.2] - 2026-12-04

### Changed
- **The tab icon, the small logo in the top bar and the Admin page mark are now transparent** (no black square behind the cards), so they look right on light and dark tab bars. The tab icons are made from the large transparent picture, so every size is sharp; the cards fill the icon from edge to edge.
- The phone home-screen icon puts the same fan on a dark square (phones fill transparent icons with black).

## [0.113.1] - 2026-12-04

### Added
- **A small logo in the game's top bar**, just left of the room code (both looks, Practice solo and online). It is only a picture, not a button. It steps aside whenever the top bar is too full to hold it (a narrow window, or the busy bar before a game starts on a laptop screen) so it never pushes a button off the edge of the screen.

## [0.113.0] - 2026-12-04

### Changed
- **A new logo above "Commander Table"** (start screen, Beta look): a fan of five gold-framed cards in the five Magic colors with a crown on the red card, a gold halo and wings.
- **A new browser tab icon** (also used for bookmarks and when you save the page to a phone's home screen): the same fan of five cards without the crown, so it stays readable at 16 pixels. Older browsers get a three-size `.ico` file, and phones and tablets get a 180-pixel version.
- **The tab flashes the new icon too.** When the page flashes your tab for "your turn" or "In response!", the icon now shows the new fan with a small red dot (it used to show the old gold card). The flashing now works with every icon the page declares, not just the first one.
- **The Admin page** has the logo mark in its header, and desktop pop-up notifications (if you turned them on) show the logo.
- Browsers hold on to tab icons for a long time. If you still see the old one after the update, close and reopen the tab.

## [0.112.0] - 2026-12-04

### Added
- **The start-screen tagline can be changed by the site admin.** The line under the title ("Gather your friends. Shuffle up. Play Commander.") now has a **Start screen** card on the Admin page: type the new line, press **Save**, and everyone sees it the next time they open the page. Leave it empty (or press **Back to the built-in text**) to return to the original line. Up to 120 characters; extra spaces are tidied up.
  - Only someone with the admin passphrase can change it; anyone can read it. It is shown as plain text, so nothing typed there can run as code.
  - The last line the relay gave is remembered in each browser, so it appears at once on the next visit. If the relay cannot be reached the remembered or built-in line stays.
  - This needs the updated relay (Cloudflare Worker, feature `site-text-v1`). Until that is deployed, the Admin page says "the relay has not been updated" and the start screen keeps the built-in line; nothing else is affected.
  - The line is shown with the Beta look (it is not part of the normal look's start screen).

## [0.111.2] - 2026-12-02

### Fixed
- **Dragging a card in the opening-hand window now shows the card moving** (Beta look). The card used to stay frozen in its place while you dragged (only the gap moved), and then the whole hand was dealt in again when you let go. Now the card follows your pointer, a gap shows where it will land, and on release only that card moves.

## [0.111.1] - 2026-12-02

### Fixed
- **Your opening hand no longer "reloads" when another player joins** (Beta look). The cards were never re-dealt, but the opening-hand window was redrawn from scratch, with its deal animation, every time someone joined or kept their hand, which looked like a new hand arriving. Now only the "players ready" line changes; your cards stay put. Moving a card no longer replays the deal animation either. A real new hand (a mulligan or a new game) is still dealt in.

## [0.111.0] - 2026-12-02

### Added
- **Choose a random player shows the commanders.** The pop-up now has a tile for every player at the table with their commander artwork and name in their color. A gold highlight runs along the tiles, slows down and lands on the chosen player: that tile steps forward with a crown, the others dim, and the name is shown below. It stays up a little longer so everyone can read it. Works with the normal look and the Beta look.
- **A fancier dice, coin and pop-up (Beta look).** The pop-up from **🎲 Dice** has the gold-edged style and the roller's commander portrait. Each die is drawn in the shape of the real thing (a triangle for d4, a square for d6, a diamond for d8, a kite for d10 and d100, a pentagon for d12, a many-sided shape for d20) in the roller's color; it tumbles, lands with a bounce and a ring, and the number is engraved on its face. The coin is a gold coin with a crown for heads and a star for tails. It stays up about a second longer. The normal look keeps the original pop-up.

## [0.110.0] - 2026-12-02

### Added
- **Defeated players give up their space.** When a player concedes (is out of the game), their board is put away so the players still in the game get the room: in Sidebar the remaining opponents' tiles grow to fill the column, in Grid and Stage the remaining tiles spread out. The player who is out stays in the top bar as a small **☠** chip with their name crossed through.
  - **Click the chip** to look at their board large (for example to check what they had); click it again to go back.
  - **Right-click** the name on the chip for the usual player menu, including **Restore to game (undo concede)**, which brings their tile back for everyone.
  - If you are the one who is out, or only one player is left, nothing is hidden.
  - **Preferences → Table → Hide defeated players** (on by default) turns this off, and the old grayed-out tile stays in place. It works with the normal look and the Beta look, and the choice is kept in the backup.

## [0.109.1] - 2026-12-02

### Fixed
- **Stage view: a shown hand said "REVEALED SHOWN"** and was so wide that it pushed the Library, Graveyard and Exile numbers off the bar. The words are gone: a hand that is being shown (one card or all of it) just has a gold highlight around its count, and everything fits on the line again. Point at it for the details; click it to look.

## [0.109.0] - 2026-12-02

### Fixed
- **Stage view: a revealed top card of the Library could not be seen.** With the piles moved into the name bar, an opponent playing with the top card of their Library revealed showed only a number. The revealed card now appears as a small card with a gold ring beside the Library count; point at it to see it full size.
- **Stage view: cards shown from an opponent's hand.** When an opponent shows their whole hand, a single card, or shares their hand with you, their hand count lights up gold and becomes clickable: click it to open those cards in a window and look through them, like the Graveyard and Exile. A hand that is not being shown is not clickable. Before, the old strip under their board came back for that player; now their tile stays all battlefield and the bar stays on one line.
- The top card of an opponent's **Graveyard** and **Exile** is shown the same way.

## [0.108.0] - 2026-12-02

### Changed
- **Stage view: opponents' name bars fit on one line.** The words HAND, LIB, GY, EXILE and CMD are replaced by a small picture and a number for each (point at one to see its name), followed by the commander card, in a rounded strip at the right of the bar. With up to three opponents the bar stays on a single line; a long name is shortened with "…" first. The **TURN** tag is left out of these bars because the gold frame already shows whose turn it is.
- **Stage view: your own name, life and commander damage moved off the battlefield.** They now sit in the right-hand column, between the game log and your piles, so nothing covers the space for your creatures. The ▾ list opens upward from there, and your life stays visible while you look at another player's board.
- **Commander damage chips are stacked two high** (Beta look). One or two commanders make a single narrow column, three or four make a 2 × 2 block, so the life total box is much shorter than before in every layout.

## [0.107.0] - 2026-12-02

### Changed
- **Stage view: opponents' hand and piles moved into their name bar.** Each opponent's bar now shows **HAND**, **LIB**, **GY**, **EXILE** and **CMD** (with their commander) beside their name and life, so their whole tile is battlefield and their cards have more room. Click **GY** or **EXILE** to look through that pile. If an opponent is showing you cards from their hand, the strip under their board comes back for that player so the cards can be seen. Sidebar and Grid are unchanged.
- In Stage view the **Reminders** button now starts below the opponents' row (it can still be dragged anywhere).

### Added
- **Commander damage shows every commander (Beta look).** Beside your life total (and each opponent's), every commander that has dealt damage has its own small portrait, ringed in its owner's color, with the amount next to it. It used to show only the single highest number. A commander at 21 or more is shown in red. The ▾ menu with the full list and the + and − buttons is unchanged. The normal look keeps the single highest number.

## [0.106.0] - 2026-12-02

### Added
- **Stage view: a third layout.** The layout switch in the top bar has a third button (▤). In Stage:
  - your **opponents sit in a row across the top**, each the same width, however many there are;
  - **your board fills the space below** them;
  - the **game log is always open** in a column on the right (no Log button needed);
  - your **Library, Graveyard, Exile and Command zone sit in a row under the log**, with the commander on the far right. They are the same piles as before, so dragging a card onto one, the hover keys and the right-click menus all work the same.
  - Click an opponent's tile to see their board large; a **YOU** tile appears in the top row to come back.
  - It works with the normal look and the Beta look, and in Practice solo. Sidebar and Grid are unchanged, and your choice is remembered.
- **Commander portraits (Beta look).** A small round portrait of each player's commander, ringed in their player color, sits beside their name on your name bar and on every opponent's tile.
- **A stronger highlight for the active player (Beta look).** The board of whoever's turn it is has a brighter gold frame with a slow glow, a gold name bar and a glowing portrait. The glow stands still when Animations is Minimal or Off.

## [0.105.0] - 2026-12-02

### Added
- **The Beta look now reaches the table.** Nothing is moved, so dragging, hover shortcuts and hotkeys work exactly as before; only how things are drawn changes.
  - **A calmer top bar.** **Log**, **Chat**, **Dice** and **Undo** are small icon buttons (point at one to see its name). "Connected" is a small green dot, and words appear only when something is wrong (Reconnecting…, Offline). The room code, the round and whose turn it is use the engraved gold lettering, and **Pass turn** stands out when it is your turn.
  - **The Auto-Draw and Auto-Untap switches leave the top bar.** They are still one click away in **☰ → On my turn**, and your starting choices are in **Preferences**.
  - **The battlefield:** thin gold frames around the zones with engraved labels (Creatures / Planeswalkers, Lands, Artifacts / Enchantments), matching labels for your hand and piles, and gold-edged life totals and name bars.
  - **Panels:** the game log, chat, menus, notices and the turn banner match the start screen's style.
- Works in the Sidebar and Grid layouts. The normal look is unchanged.

## [0.104.0] - 2026-12-02

### Removed
- **The versus intro sound** (and its switch in Preferences). The versus screen is now silent.

### Changed
- **The result of the dice roll stays up much longer** (Beta look). After the last die lands, everyone now has about two seconds to read every number before the winner is picked out, and the roll stays on screen for about seven more seconds (it used to be under four). The dice themselves tumble exactly as in 0.103.0.

## [0.103.0] - 2026-12-02

### Changed
- **Notices no longer sit on your hand.** The small pop-up notices (for example "As this land enters, you may reveal a card from your hand…") used to appear at the bottom of the screen over your hand, and could not be closed. They now appear at the top left of the table, just under the top bar, and every notice has a **✕** (or click the notice) to close it at once. The "As … enters" notice also stays for 10 seconds instead of 15. This applies to the normal look and the Beta look.
- **The versus intro stays longer** (about four seconds instead of two); click or press any key to skip as before.

### Added
- **Versus intro sound (Beta look).** A short clash of swords with a low thump when the versus screen appears. It is made by the browser itself, so no sound file is downloaded. Switch it off in **Preferences → Animations → Versus intro sound**.
- **A new roll for first player (Beta look).** Each player has a twenty-sided die in their color over their commander artwork. The dice tumble, slow down and land one after another with a small bounce and a ring; then the winner's tile steps forward with a crown and a gold glow, the others dim, and the title says who goes first. The normal look keeps the existing roll.

## [0.102.0] - 2026-12-02

### Added
- **Opening-hand window (Beta look).** Until you keep a hand, your cards are shown large in the middle of the screen instead of only in the small bar. **Drag a card left or right to arrange your hand** (that order stays in your hand), point at a card to read it full size, and use the big **Keep** and **Mulligan** buttons. It also shows how many players are ready. **Look at the table** puts the window away so you can see the board; **Open hand window** in the small bar brings it back. Every opening-hand rule works in it, including choosing cards for the bottom.
- **Hand check hint.** Click **💡 Hand check** in that window for a short, plain opinion on the hand ("Looks healthy: a good number of lands and something to play early", "Risky: very few lands") with the facts behind it: lands, other cards, how many cost three or less, cards that make mana besides lands, and the average cost. It is only a hint and is off until you ask; your choice is remembered.
- **Versus intro (Beta look).** When the host starts the game, everyone using the Beta look sees a short "The table is set" screen with each player's name, color and commander artwork, then the usual roll for first player. Click, tap or press any key to skip it. It is not shown when **Animations** is Off, and it stands still when Animations is Minimal.

## [0.101.0] - 2026-12-02

### Added
- **Auto-Draw and Auto Untap All are remembered.** The two boxes on the Host / Join setup window now start the way you left them last time, instead of off every time.
- **Don't ask again.** Tick it on the setup window and the game stops asking: hosting then only asks for the opening-hand rule (with a one-line summary and a **Change…** button), and joining goes straight to the game with a short note of what is on.
- **Preferences → When I host or join a game** has the same three switches (Auto-Draw, Auto Untap All, Don't ask each time), so you can change the starting choices or turn the question back on. You can still switch either one inside a game as before.
- These choices work with the normal look and the Beta look, and are included in the collection backup.

## [0.100.0] - 2026-12-02

### Added
- **Pre-con decks with pictures (Beta look).** **Browse pre-con decks…** opens a gallery of every pre-con deck as a picture tile with its commander artwork, its real product name ("Landing Party", "Counter Blitz"), its commander and its color identity gems, grouped by set with a search box (deck name, commander or set). Click a tile to add the deck; decks you already have are marked **✓ In your decks**. Pictures load only as you scroll to them. The normal look keeps the dropdown.
- **Point at a deck to read its commander.** Hovering a pre-con tile in the gallery, or one of your own deck tiles, shows the commander card full size (both cards for two commanders), so you can see what it does before choosing.
- **A better-looking Host / Join setup window (Beta look).** It opens with a banner of your commander artwork ("Hosting a new room" or "Joining room ABCDE", your name and deck). The three opening-hand rules are picture cards side by side with a little fan of cards showing 7, 3+ or 10, and Auto-Draw and Auto Untap All are on/off switches.
- **Dialogs match the Beta look:** gold-edged dark windows with engraved titles, and a color picker with larger glowing swatches.

### Changed
- The pre-con list now also stores each deck's product name, commander artwork id and color identity (`tools/build-precons.py`). The deck lists themselves are unchanged.

## [0.99.0] - 2026-12-02

### Added
- **Rename a deck from the start screen.** Each deck has a **✎** button (on the tile with the Beta look, on the row with the normal look). Type the new name and press Enter; the cards are not touched.
- **A richer Beta start screen.** A crest above an engraved gold title with a slow sheen, a tagline, and three small "how it works" steps. The backdrop is now **the play-area background you chose** in Your look (darkened so text stays readable), with a few slow drifting embers. Panels have gold corner flourishes.
- **"You are playing" banner.** The Play panel shows the deck you are about to play as a wide banner of its commander artwork, with the deck name, card count and color identity gems.
- **Color identity gems** on every deck tile (white, blue, black, red, green; gray for colorless).
- The Play panel buttons say what they do ("Open a room and send your friends the code", "Try a deck by yourself, no room needed"), and the room code box and **Join** sit side by side.
- Embers, the title sheen, the entrance fade and the hover lifts all stop when **Animations** is Minimal or Off, or when your computer asks for reduced motion.

### Fixed
- **The commander's name no longer shows twice on a deck.** A deck that still has its automatic name (its commander's name) now shows only the card count underneath; once you rename it, the commander is listed under your name for it.

## [0.98.0] - 2026-12-02

### Added
- **Deck tiles with commander artwork (Beta look).** Your decks on the start screen are now picture tiles showing each deck's commander artwork, with the deck name and commander over a dark fade. Two commanders (partners) share the tile side by side, and the deck you will play is marked **✓ Playing this**. Click a tile to choose it; the ✕ to delete a deck appears when you point at the tile.

### Changed
- **Your name moved into the Play panel (Beta look).** The separate "Your name" box is gone; the name field is now the first thing in the Play panel, so the steps are just **1 Your deck** and **2 Play**. Switching the Beta look off puts it back where it was.

### Fixed
- **Your name is saved as you type.** It used to be saved only when you clicked out of the box (or pressed Enter), so closing the tab right after typing could lose it.

## [0.97.0] - 2026-12-02

### Added
- **Bolder Beta start screen.** With **Preferences → Beta look** on, the start screen becomes a hub: a large gold title over the moonlit ruins artwork, a tab bar (**▶ Play**, **✦ Your look**, **⚙ Preferences**) and frosted-glass panels. **Play** shows your name and deck on the left and a large Play panel on the right with a big **Host a game** button, the room code box with **Join**, and **Practice solo**. **Your look** shows the card backs and play-area backgrounds without the long scroll. The tab you picked is remembered while the page stays open, the arrow keys move between tabs, and it fits phone screens.
- Nothing else changes: every button keeps working the same way, and with the normal look the start screen is the same single page as before.

## [0.96.0] - 2026-12-02

### Added
- **Preferences panel.** A new **⚙ Preferences** button on the start screen (and ☰ → **Display & layout → Preferences…** in a game) opens one small window for the settings that only change what you see. Nothing in it is sent to other players.
- **Beta look (preview).** A switch in Preferences that turns on the new look as it is built: a more finished start screen title, softer panels and a gold accent line under the top bar. This first version is deliberately small; the start screen, opening hand, versus screen and deck builder are restyled behind the same switch in later versions. Switch it off any time to get the normal look back.
- **Animations: Full, Minimal or Off.** Full keeps everything as it was. Minimal skips cards flying across the table and anything that keeps looping (confetti, bouncing trophy, pulsing tags). Off also removes the short fades. Alert banners such as "In response!" and turn notices still appear on every setting, so they are never missed. Your computer's own "reduce motion" setting is still respected.
- **Full screen** button in Preferences (the F11 key works too).
- These choices are saved in this browser and included in the collection backup file.

## [0.95.2] - 2026-12-02

### Fixed
- **With Great Power... works.** "Enchanted creature gets +2/+2 for each Aura and Equipment attached to it" counted the things attached to the Aura itself (none) instead of the enchanted creature, so the creature got nothing. It now counts every Aura and Equipment attached to the enchanted creature (the Aura itself included): the creature gets +2/+2 for each, live as Equipment is attached and removed, for both players. The same wording on other Auras and Equipment ("for each … attached to it") works the same way.

## [0.95.1] - 2026-12-02

### Fixed
- **A God could stay "Not a creature" when its devotion was really high.** The game counts devotion from the mana costs of the God controller's permanents. A player who has not reloaded the page since v0.94.0 publishes their permanents **without** mana costs, so the other players counted devotion 0 for that player's God. Now, when a player's devotion cannot be known, the God is left a creature instead of being hidden as "Not a creature".
- **You can say the devotion is enough.** Right-click your God → **Count as a creature (devotion met)** (it also shows what the game counted, for example "6 of seven"). Click it again to go back to counting. Other players see the result.

## [0.95.0] - 2026-12-02

### Added
- **"Choose a creature type / a color / a basic land type" when a card enters.** A card that says "As this enters, choose a creature type" (Vanquisher's Banner, Obelisk of Urd, Metallic Mimic, Adaptive Automaton, Door of Destinies, Cavern of Souls…), "…choose a color" (Heraldic Banner, Painter's Servant…) or "…choose a basic land type" (Thran Portal) now asks you as it enters the battlefield. A color gets five color buttons, a basic land type five land buttons, and a creature type a box with a list of the creature types in your deck (or type any other, spelled as on the cards; letters are tidied to a capital). **Decide later** leaves it open.
- **The choice is kept on the card** and shown as a **Chosen: Elf** tag for everyone. Right-click the card → **Chosen: Elf — change…** (or **Choose a creature type…** if you skipped it) to set or change it.
- **Lines that use the choice work:** "Creatures you control of the chosen type get +1/+1" (Vanquisher's Banner, +2/+2 for Obelisk of Urd), "…of the chosen color get +1/+0" (Heraldic Banner), "X is the chosen type in addition to its other types" (Adaptive Automaton, Metallic Mimic, Thran Portal's land type), also for the other players. Nothing applies until something is chosen. Lines about spells of the chosen type (Cavern of Souls) appear in Reminders with the chosen type in brackets.

## [0.94.0] - 2026-12-02

### Added
- **The game knows each card's colors.** Cards imported from now on keep their real colors from Scryfall (so a Devoid card is colorless even though it costs colored mana). Cards from decks imported earlier work out their colors from the mana cost, and fetch the real ones from Scryfall once if a color anthem is on the table. Other players see the same colors.
- **Color anthems are automated.** "White creatures get +1/+1" (Crusade), "Black creatures get +1/+1" (Bad Moon), "Nonblack creatures you control get +1/+1", "Other white creatures you control…", "Colorless creatures…" and the like apply to every matching creature, for both players, live.
- **The Gods are creatures only at their devotion.** "As long as your devotion to red and white is less than seven, Iroas isn't a creature" (and the other Gods) now works: below the number the God shows a **Not a creature** tag, no power/toughness and no summoning-sickness icon; at the number it becomes a creature again. Devotion is counted from the mana costs of your own permanents (a symbol of any of the named colors counts once), also on the other players' screens. Its other lines ("Creatures you control have menace") keep working.

### Changed
- **"Color" is spelled the American way everywhere** in the game, the guide and the notes.

## [0.93.0] - 2026-12-01

### Added
- **Count devotion…** (in the table menu, under Tokens…): shows your devotion to each color: the mana symbols of that color in the mana costs of the permanents you control right now. Hybrid symbols count for each of their colors, Phyrexian and {2/W}-style symbols count for their color; tokens, face-down permanents and turned-over double-faced permanents have none. It is a count for you to use (Gray Merchant, Nykthos, Purphoros…): press **Count again** after things change. Nothing is changed by it.
- **Humility is automated.** "All creatures lose all abilities and have base power and toughness 1/1" makes every creature on the table a base 1/1 with its printed ability icons hidden (counters, Auras and other bonuses still add), for both players, and lifts when Humility leaves. Similar "lose all abilities" lines (without the base 1/1) work too.
- **Urborg, Tomb of Yawgmoth ("Each land is a Swamp in addition to its other land types")** and similar cards: every land on the table, both players', gets the extra Swamp type (shown as a type tag) and counts as a Swamp for other cards.
- **Lords that also give a walk ability** (Lord of Atlantis: "Other Merfolk get +1/+1 and have islandwalk") now give their +1/+1 (the walk ability has no icon, so it is skipped).

## [0.92.5] - 2026-12-01

### Added
- **Coat of Arms is automated.** "Each creature gets +1/+1 for each other creature on the battlefield that shares at least one creature type with it" is worked out for every creature on the table, for both players' creatures together: each creature's own count of other creatures that share a type with it. A Changeling (or a creature set to All types) shares with every creature that has a creature type, a type added by another card or by hand counts, two Coats stack, and the other players see the same numbers. It follows the table live as creatures come and go and is never saved.

## [0.92.4] - 2026-12-01

### Fixed
- **Keywords printed at the end of a card now get their icons.** Hideous Taskmaster prints "Devoid" first and "Trample, haste, annihilator 1" last, and the game only read keywords at the very start of the text, so Trample and Haste had no icons. A line made only of keywords at the **end** of a card is now read too, so Trample and Haste switch on when it enters (and Haste clears summoning sickness). Annihilator and Devoid still have no icon (annihilator already appears in Reminders). Cards with parts that switch abilities on later (Level up creatures, Station parts, Class levels) are left alone, because their last keyword line belongs to a part.

## [0.92.3] - 2026-12-01

### Added
- **Click a creature to Station.** After you choose **Station: tap a creature…** on a Spacecraft, you can click one of your untapped creatures on the table (instead of picking it from the list). The cursor becomes a crosshair and your creatures are outlined when you point at them; clicking a card that is not a creature you can tap keeps waiting; **Esc** (or a right-click or a click on empty table) stops. The list in the menu still works.

## [0.92.2] - 2026-12-01

### Fixed
- **A card someone gives you now works like your own.** When another player gave you control of a card (or exiled one and gave it to you to play), only a trimmed copy of the card travelled, without its rules text. Everything the game works out from that text was missing for you: a Spacecraft's parts and the **Station** menu, Saga chapters, Class levels, abilities the card gives, its trigger reminders, counted power/toughness. The rules text now travels with the card. A card that already reached you without it asks Scryfall once for the text and recovers by itself.
- **The Station parts moved to the left side of the card**, in a column like a Saga's chapters, so they no longer sit over the 5/5 when a Spacecraft becomes a creature.

## [0.92.1] - 2026-12-01

### Changed
- **The Station count is the ordinary Charge counter.** The extra ⚡ number next to a Spacecraft's parts is gone; the card shows its Charge counters like any other counter ("3 Charge"), and the parts (1+, 8+) still light up by that number.
- **Station: tap a creature…** now lists all your other creatures: ones already tapped are greyed out ("already tapped"), a creature with 0 power says it adds no counters, and after stationing a message says what was tapped and how many Charge counters were added.

## [0.92.0] - 2026-12-01

### Added
- **Station cards (Spacecraft) work by their Charge counters.** The parts of a Spacecraft ("1+ | …", "8+ | …") now switch on only once the card has that many **Charge** counters, which are ordinary counters you add and remove like any other. Along the bottom of the card you see the parts (for example **1+** and **8+**, lit once they work) and the **station count** (⚡ and the number of Charge counters). Until a part is reached, nothing from it applies: Inspirit, Flagship Vessel no longer makes your other artifacts hexproof and indestructible, or gives itself Flying, until it has 8 Charge counters, and its combat trigger appears in Reminders only from 1+. At its last part it becomes an artifact creature with its printed power and toughness (and gets a Creature tag). This covers all 64 Spacecraft.
- **Station: tap a creature…** in a Spacecraft's right-click menu: pick one of your other untapped creatures; it is tapped and the Spacecraft gets Charge counters equal to its power (counting counters and bonuses).
- **Class levels work the same way.** The lines under a Class's higher levels ("{1}{B}: Level 2 …") now apply only once the Class has reached that level, for the card's own owner and for the other players.
- **Horsemanship** has its own icon (a horseshoe) and is read from cards that have it or give it.

## [0.91.2] - 2026-11-30

### Changed
- **A big Start button in the middle of the screen.** Once every player has kept an opening hand, the host sees a large **Start game** button in the middle of the screen (the small one in the top bar steps aside), and the other players see "Everyone is ready · Waiting for the host to start the game…". It goes away as soon as the game starts.

## [0.91.1] - 2026-11-30

### Fixed
- **Short connection blips are no longer visible.** Some networks cut a connection for about half a second every few minutes and it comes straight back. The game used to flash **Reconnecting…**, show the top banner and grey out the player on everyone's screen each time. It now only shows a drop that lasts longer than 3 seconds. Nothing about the recovery changed: the game still reconnects at once, and actions made during a drop are still delivered when it returns.

## [0.91.0] - 2026-11-23

### Added
- **Tab alerts.** If you are playing slowly in the background, the browser tab now tells you when you are needed. While the game page is hidden (another tab, or another window in front), the **tab title flashes** ("🔔 It's your turn!") and the **tab icon gets a red dot** when:
  - it becomes **your turn**,
  - another player presses **In response!** (the title shows who),
  - another player aims an **arrow at you or one of your cards**.

  Nothing happens while you are looking at the game, for your own actions, or in Practice or when watching. Everything goes away as soon as you come back to the tab. **Menu → Display & layout → Tab alerts** lets you turn the flashing off, add a **soft chime**, or show a **desktop pop-up** (your browser asks permission first). These settings stay in your own browser.

## [0.90.4] - 2026-11-19

### Changed
- **Knight's Vigil uses the sharper helmeted-knights picture you chose** (the kneeling knight in blue and the red knight with a sword, in front of a castle at sunset). The small preview is made from the same picture.

### Fixed
- **The new Knight's Vigil picture shows right away.** A browser that had already loaded the redrawn one kept showing it from its own saved copy (the file name was the same). The game now asks for the Knight's Vigil picture and its small preview under a new address, so every browser fetches the new one.

## [0.90.3] - 2026-11-19

### Changed
- **The older Knight's Vigil background is back.** The softer redraw from v0.78.2 is replaced by the original Knight's Vigil picture (and its small preview). The other nine backgrounds keep their redraws, and anyone who chose Knight's Vigil keeps it selected.

## [0.90.2] - 2026-11-19

### Fixed
- **A card in your graveyard no longer shows up as "playable from graveyard" just because its text moves another card out of the graveyard.** Evolution Witness ("…return target permanent card from your graveyard to your hand") appeared under **Playable from graveyard / exile** with a Play button. The list now only includes a card whose own text lets you cast, play, return or exile **that card** from the graveyard (Flashback, Escape, "You may cast this card from your graveyard", "Return Bloodghast from your graveyard…").

## [0.90.1] - 2026-11-19

### Fixed
- **Pointing at a land no longer brings it in front of its pile.** Lands pile top to bottom, and pointing at the one above used to cover the ones below it, so you had to move the mouse away and back to reach them. Now a land stays in place while you point at it; pressing it (a click or a grab) brings it to the front. The preview that appears for a land is also smaller, so it covers less of the pile.
- **A transformed card shows its own power/toughness and its own counted power.** Flipping Exdeath, Void Warlock did nothing: the game kept the front's 3/3 and never read Neo Exdeath's "power is equal to the number of permanent cards in your graveyard". It now shows the face that is up. **Permanent cards** in a graveyard are counted correctly (instants and sorceries do not count). Decks saved before this ask Scryfall once for the other face's power/toughness the first time a card is flipped; new imports keep it from the start.

## [0.90.0] - 2026-11-19

### Added
- **Connection log.** **Menu → Display & layout → Connection log…** lists what this browser saw of its connection to the game server (connected, closed with a code, no data from the server, the browser going offline, the tab being hidden). It is kept only in your browser and never sent to anyone. If the game disconnects, press **Copy** and send it to Chris: it shows whether the wifi dropped, the tab was asleep, or the server closed the connection.

### Fixed
- **Fewer false disconnects.** A background tab or a sleeping laptop slows the page's timers, and the game used to read that silence as "the server is gone" and reconnect even though the connection was fine. When the timer runs late, the game now asks the server again and keeps the connection if it answers.

## [0.89.0] - 2026-11-19

### Added
- **Lands stack.** When you double-click a land it now piles onto lands that tap for the same mana (Tangled Islet and Temple of Mystery, both Green or Blue, stack together). **Basic lands stack with basic lands first.** Piles go **top to bottom**, like real lands: each card sticks out a little below the one above, so you can see and point at every card's title strip. About six lands make a pile, then a new pile starts. Tapped (enters-tapped) lands stack too.
- **Overflow snaps to other lands.** If the Lands area is full, the next land snaps onto the most alike land already there (a basic on a basic, then the same mana, then any land). It is only piled on it, not attached, so you can drag it away at any time.

### Fixed
- **Lands never go behind your hand or into the Artifacts / Enchantments area.** Placement only counts the part of the board you can see, and a last-resort spot covers as little as possible, so every land stays clickable. This also applies to Tidy and to a card that is un-attached.

## [0.88.1] - 2026-11-19

### Fixed
- **"During your turn, <this card> and other Knights you control have flying" (Dion, Bahamut's Dominant)** did not give the Knights flying. The game now reads a line that names the card itself plus a group ("Dion and other Knights you control", "this Spacecraft and creatures you control"), on your turn or always, and gives it to both. "During your turn" also works for a whole group (K'Vort-Class Raider's hexproof) and for bonuses ("During your turn, creature tokens you control get +1/+4", Prava of the Steel Legion).

## [0.88.0] - 2026-11-19

### Added
- **Add types by hand.** **Statuses & abilities** has a new **Types** section. Type a creature type (for example Frog, Wizard, Time Lord) and press Add, or tick **All types (like a Changeling)**. The type shows in the Types row for everyone and counts for "Elves you control", "the number of Elves you control" and the like, exactly like a type another card gave. It works on a whole selection at once, can be removed again, is kept while the card stays on the battlefield and forgotten when it leaves. The same section lists the types other cards give to this card. Use it for the cases the game cannot read: "chosen type" cards, copy effects ("enters as a copy, except it's a Wall"), one-shot effects, and anything unusual.

### Changed
- **A "Types" row for card types and creature types.** The type tags that other cards give (Frog, Island, Angel, All types…) no longer sit in the middle of the card with the statuses. They now form one small row **over the card's printed type line**, so the middle stays free for Suspected, Prepared and the other statuses. The row **never goes past the card and never cuts a word off**: the more tags (and letters) it holds, the smaller the text gets (the page measures the row after every redraw and keeps shrinking until every word fits), several tags wrap onto a second line, and beyond four it shows "+N" (hover for the full list).

## [0.87.0] - 2026-11-19

### Added
- **Card types and creature types change automatically.** When a card changes what another card is, the card shows a **type tag** (like Suspected, on the card) and is treated as that type everywhere: tribal effects such as "Elves you control get +1/+1", and counts such as "the number of Elves you control" or "artifacts you control", follow the new types for every player.
  - **Auras and Equipment that set a type:** a blue Frog (Frogify-style), Kenrith's Transformation (Elk), Lignify (Treefolk), Darksteel Mutation (Insect artifact creature), and permanent-changers such as Imprisoned in the Moon (a land), Minimus Containment (a Treasure), In Too Deep (a Clue) and Swift Reconfiguration (a Vehicle). A creature turned into a Frog loses its old creature types (an Elf turned Frog stops being an Elf) but keeps its supertypes and card type, and a permanent turned into a land is no longer a creature.
  - **"…in addition to its other types":** Angelic Destiny (Angel), Stormtide Leviathan (all lands are Islands), Dune Chanter (Deserts), Biotransference and The Flesh Is Weak (artifacts), Secret Arcade (enchantments), Arterial Alchemy (Blood tokens are Equipment), Hero of Bretagard (a God at ten counters).
  - **Changeling** (26 pre-con cards) and Omo's everything counter: an **"All types"** tag; such a card counts as every creature type, so it gets "Elves you control" bonuses and is counted as an Elf, a Goblin, a Wizard and so on.
- 49 pre-con cards are read. Left manual: the "chosen type" cards (they need a choice), copies ("enters as a copy… except it's a Wall"), one-shot effects ("returns… as a 1/1 Spirit"), "until end of turn" animation (manlands), and effects that depend on mana value or a count (Bello, Starfield of Nyx).

## [0.86.1] - 2026-11-19

### Fixed
- **"Gets +1/+1 for each …" cards.** Moon-Vigil Adherents (a 0/0 that "gets +1/+1 for each creature you control and each creature card in your graveyard") did not change at all. Cards that pump themselves per counted thing now work out the bonus for you and keep it current, on top of whatever the base is: Moon-Vigil Adherents, Multani, Jarad, Wight of the Reliquary, Borderland Behemoth ("+4/+4 for each other Giant"), Akiri and Storm-Kiln Artist (artifacts), Aura Gnarlid, Yavimaya Enchantress, Rolling Hamsphere and "gets +X/+X, where X is the number of …". **Auras and Equipment** that do this count too: Crown of Skemfar (Elves), Ethereal Armor and Tempest Technique (enchantments), Cranial Plating and Adaptive Omnitool (artifacts), Lashwrithe (Swamps), Blackblade Reforged (lands), Empyrial Plate (cards in your hand), Kemba's Banner and Crown of Gondor (creatures), Nettlecyst and All That Glitters, Bonehoard (creature cards in all graveyards).
- **More things it can count:** the counters on the card itself (Mace of the Valiant, Lion Sash, Gavel of the Righteous, Rose Tyler), the Auras and Equipment attached to it (Kor Spiritdancer, Gunner Conscript, Strong Back), the number of opponents you have (Blazing Sunsteel), and creatures with a counter on them (High Sentinels of Arashin). Names that the card text shortens to the first word ("Tuvasa the Sunlit" is "Tuvasa") now match.
- This covers 36 of the 66 such pre-con cards; the rest need things the game cannot see (colors, experience or poison counters, mana value, "greatest power", exiled cards) and stay manual.

## [0.86.0] - 2026-11-19

### Added
- **Power/toughness counted from the card's own text.** A card whose power and/or toughness is "equal to the number of …" now works it out for you and keeps it up to date as the game changes, for every player. Examples: **Bronze Guardian** (artifacts you control), **Master of Etherium**, **Avalanche of Sector 7** (artifacts your opponents control), land and creature counters (Rubblehulk, Wayfaring Temple, Adeline), **graveyard counters** (Mortivore, Splinterfright, Lord of Extinction, Consuming Aberration, Spellheart Chimera), the **Goyfs** ("number of card types among cards in all graveyards", toughness one more), cards in your hand (Psychosis Crawler), your life total (Serra Avatar), "twice the number of creatures", Elves plus Elf cards in your graveyard, differently named lands and more: 53 of the 70 pre-con cards that define their own power or toughness this way. The rest (mana value, colors, devotion, the party, a chosen player, exile, "noted" numbers) stay manual.
- **The count is the base.** Counters, Equipment, Auras and manual changes still add on top, and a base power/toughness set by an Aura (a frog) or by hand replaces the count. Hover the badge: it says the number was counted from the card's own text.
- Counts the game cannot see stay manual: mana value, colors ("green permanents"), the party, a chosen player, noted numbers.

## [0.85.0] - 2026-11-19

### Added
- **Automatic power/toughness from other cards.** Auras and Equipment now change the number on the creature they are attached to: "Enchanted creature gets +2/+2, has flying, and can't attack you" (the Vows, Angelic Destiny, Assault Suit…), and **base power and toughness** effects such as an Aura that makes a creature a 0/1 or 1/1 Frog (Darksteel Mutation, Almost Perfect, Hulkbuster Armor). The new base replaces the printed one and **+1/+1 / −1/−1 counters still count on top**, as do other Auras and your own manual changes. Hover the power/toughness badge to see which cards it comes from. Other players see the same.
- **Plain anthems** ("Elves you control get +1/+1", "All Elves get +1/+1", "Other creatures you control get +1/+1", "Creatures your opponents control get −1/−1") and group lines with both a bonus and an ability.
- **More wordings for given abilities:** "…with counters on them" (any counter, like Sphere Grid's cousins Tesak and Nev), long ability names, two creature types in one line ("Orcs and Goblins"), "Zombie tokens you control", "outlaws", "modified creatures"; Auras and Equipment with extra clauses after the ability ("…, and can't attack you"); and simple conditions on the card itself: "During your turn…", "…as long as it's untapped", "as long as you control your commander" (Lieutenant) and "as long as this creature has N or more counters".
- **"Loses" abilities.** An Equipment or Aura that says "loses flying" (Colossus Hammer), "loses all abilities" (frog Auras) or "loses all other abilities" (Darksteel Mutation), and "Creatures your opponents control lose flying", now **hide those ability icons** on the creature (what is saved on the card is untouched, so they come back when the Equipment comes off). An ability the same effect gives (Darksteel Mutation's indestructible) stays.
- **"As long as equipped creature is legendary".** Champion's Helm now gives hexproof to a legendary creature only (and +2/+2 to any), Hero's Heirloom gives trample and haste, and Tenza's extra +2/+2 for a legendary creature is read too.
- **Counters a permanent enters with.** When the number is fixed, the counters are added for you when the card enters the battlefield: "This creature enters with a +1/+1 counter on it" (Hexavus, Kalonian Hydra, Ghave…), the Vivid lands' two charge counters (and they enter tapped), Dark Depths' ten ice counters, stun, time, shield counters and so on, plus **Graft N**, **Vanishing N** and **Fading N**. 57 cards in the pre-cons. The log says what was added. **X counters** ("enters with X +1/+1 counters"), "for each", "equal to", kicker and "if you didn't cast it" stay manual because the game does not count mana.
- Things that depend on other game state (artifact count, life total, number of creatures, being equipped, attacking) stay manual on purpose.

## [0.84.0] - 2026-11-19

### Added
- **Lands that enter tapped are tapped for you.** When you put a land onto the battlefield and its rules say it enters tapped, the game taps it: "This land enters tapped." (also with "choose a color" or charge counters after it), and the conditional versions it can check by itself: **slow lands** (unless you control two or more other lands), **fast lands** (two or fewer other lands), **battle lands** (two or more basic lands), **check lands** (unless you control a Plains or an Island, or a single type like a Castle's), "three or more other Forests" and the like, "unless you have two or more opponents", "unless your opponents control eight or more lands", and Lair of the Hydra's backwards wording. The activity log says "played … tapped". **Lands that need a choice are left alone**: "you may reveal a card", "you may pay 3 life", "you may have it enter tapped" (the "As … enters" notice still appears for those). **Lands with an Adventure** (Zanarkand, Ancient Metropolis) are left alone too. A land that changes hands (Give control / Return control) keeps its state. This covers 296 of the land faces in the pre-con decks.

## [0.83.0] - 2026-11-19

### Added
- **Sideways cards are shown upright.** Split cards like Wear // Tear and Fire // Ice, Room cards like Dazzling Theater // Prop Room, and the front of Battles like Invasion of Zendikar are printed sideways in their pictures, so you had to tilt your head. They now lie upright on the battlefield (turned like a tapped card, so **tapping one shows the plain picture instead**), in the hover preview (a landscape frame, with a Battle's upright back face beside it), and in the V magnifier. Other players see the same. Aftermath cards (Commit // Memory), Adventures, Pathways and other double-faced cards are left as they were, since their pictures are not sideways. Cards in your hand and piles keep the plain picture; hover them to read them upright.

## [0.82.0] - 2026-11-18

### Added
- **Day / Night marker** for Daybound / Nightbound cards (werewolves). Open the **☰ menu → Start Day / Night marker**: the real **Day // Night** card appears on **your** battlefield with a ☀ and a ☾ button, and you are the one who keeps it up to date: clicking the moon **flips the card to its Night side** (and the sun flips it back to Day), for everyone. You can also right-click it or press the flip key. Everyone at the table sees a small **☀ Day / ☾ Night** chip next to the round number while the marker exists; the chip is not there otherwise. Other players can see the marker but not change it, and nobody can start a second one while it exists. The keeper can remove it (☰ menu → Day / Night marker → Remove) so someone else can take over; the log records every change. When a Daybound or Nightbound permanent enters and nobody keeps a marker, a notice offers to start it (once per game).
- **Day / Night sounds.** Everyone hears a short, quiet wolf howl when it turns to night and a rooster when it turns to day (about 5 and 2.5 seconds, turned well down and played at 60%). Nothing plays when the marker first appears, and each player can switch the sounds off from the ☰ menu (**Day / Night sounds**).

## [0.81.0] - 2026-11-18

### Added
- **More triggers in the Reminders panel,** found by reading every card in the 158 pre-con decks. Newly listed: named-ability triggers whose name has punctuation ("Bring it Down! —", "Allons-y! —", "ED-E My Love —"); the **Siege** modes and other bulleted modes ("• Khans — At the beginning of your upkeep…"); **Auras and Equipment that give a creature a trigger** ("Enchanted creature has "Whenever this creature attacks…""), placed by the trigger inside the quotes; and the keywords **Mobilize**, **Graft**, **Umbra armor**, **Daybound**, **Nightbound** and **Cumulative upkeep** with a cost. 52 cards in the pre-cons gain a reminder. Saga chapter lines stay with the Saga tracker.
- **Mayhem** is recognised as a "cast it from the graveyard" keyword even without its reminder text.

### Changed
- The **Summoning sick** Zz icon now sits on the card, in the middle where Suspected and Prepared sit, instead of hanging outside it. The other ability icons still hang outside.

## [0.80.0] - 2026-11-18

### Added
- **Summoning sickness icon.** A creature (or Vehicle) that enters the battlefield, or comes under a new controller (Give control, Return control), now gets a small **Zz** "Summoning sick" status that everyone can see. It is only a reminder, so it never stops you from tapping or attacking. It **clears by itself when its controller's next turn begins** (so it also covers using a {T} ability during an opponent's turn right after you cast it). The icon is **hidden while the creature is tapped or has haste**: printed haste, Temporary haste, or haste given by a card such as Lightning Greaves; the status stays on the card underneath, so the icon comes back if the creature untaps or loses haste. Lands and other non-creatures are never marked. You can tick or untick it for any creature (or a selection) in **Statuses & abilities**; it is not offered under Temporary.
- **Summoning sickness never lingers.** Whatever way it was added (automatically or ticked by hand), it comes off when its controller's next turn begins.
- **Take an extra turn.** A small **▾** beside **Pass turn** opens a menu with *Take an extra turn*: the same player goes again (no new round, they untap/draw, and summoning sickness clears). Only the player whose turn it is, or the host, can use it.
- Two more "have haste" wordings are understood by the granted-abilities reader: **"Creature tokens you control have haste"** and **"Commander creatures you control get +2/+2 and have haste"** (only the ability part is applied). "Creatures you control get +1/+1 and have flying" now shows Flying as well.

## [0.79.0] - 2026-11-18

### Added
- **Pre-con decks for new players.** Under **Your deck**, a **Choose a pre-con deck…** dropdown holds every Commander pre-con deck from 2016 on: **158 decks**, each a complete 100-card deck with its commander(s) (two for partner decks), grouped by set and year, newest first (for example **Final Fantasy: 2025** holds its four decks). Pick one to add it to your saved decks, or click **🎲 Surprise me** for a random one you haven't added yet. It is selected for you and behaves like any imported deck (open it in the Deck Builder, edit it, delete it). Picking one you already have just selects it. **No duplicates:** Collector's Edition versions and reprints of an older deck (the Commander Anthology decks) are left out, found by comparing the real card lists, not just the names. The lists come from MTGJSON (MIT License) and `tools/build-precons.py` rebuilds them when new pre-cons are released. If a card can't be found the deck is still added and the missing card is named; with no internet the game says so and saves nothing.
- **Links to Moxfield and Archidekt** under Your deck (and in the import help) so a new player can find a deck, then paste it with **+ Import a deck**. They open in a new tab.

### Changed
- The empty deck list now says "No decks yet — choose a pre-con deck or import one below."

## [0.78.2] - 2026-11-17

### Changed
- **All ten play-area backgrounds were redrawn in a softer, less detailed style:** Dragon's Lair, Knight's Vigil, Into Nature, Arcane Study, Mage Duel, Necromancer's Dominion, Celestial Realm, Haunted Ruins, Tranquil Shores and Eldritch Horizon. They keep the same names and scenes, so anyone who already picked one keeps it. Eldritch Horizon now has a tentacled horror looming over its ruined castle.

## [0.78.1] - 2026-11-16

### Fixed
- "As this card enters" instructions, including Sin, Unending Cataclysm's counter choice, now appear as one-time notices when the card enters your battlefield instead of lingering under **Always on**.

## [0.78.0] - 2026-11-16

### Added
- **Move a selected group from the card menu.** When several battlefield cards are selected, right-click one of them and choose any **Move to** destination to move the whole group in one Undo step. **Shuffle library, then put on bottom** shuffles the library first and then places the chosen card or selected group underneath it, also in one Undo step. This action is available for cards in your graveyard and exile viewers too.

### Changed
- Passing the turn now clears all targeting arrows for everyone at the table.

### Fixed
- Right-clicking empty space on your own battlefield in Grid now opens the table menu, as it does in Sidebar.

## [0.77.0] - 2026-11-07

### Added
- **Granted abilities for other kinds of permanents.** Cards like **Shroud of Protection** ("Other enchantments you control have shroud") now work: the reader understands enchantments, artifacts, lands, planeswalkers, "permanents" and "nonland permanents" as well as creatures (for example "Artifacts you control have hexproof", "Other permanents you control have indestructible"). "Other" never includes the card itself, and an Enchantment Creature counts as an enchantment.

### Changed
- **New Shroud icon:** a hooded figure whose face is hidden in shadow with just two eyes showing, instead of the eye with a slash.

### Fixed
- "Artifacts you control have hexproof" (and Lands, Enchantments…) was read as if Artifacts were a creature type. Card types are now recognised as card types.

## [0.76.0] - 2026-11-07

### Added
- **Shroud** is now an ability in **Statuses & abilities**, with its own icon (an eye with a slash through it; the open icon set the other abilities come from has no Shroud, so this one is drawn for this game). It also works everywhere the other abilities do: it is turned on automatically when printed at the start of a card, and granted Shroud appears on creatures, so **Lightning Greaves** ("Equipped creature has haste and shroud") now shows Haste and Shroud on the creature it is attached to. Before, the whole Lightning Greaves line was ignored because Shroud was not on the list.

## [0.75.0] - 2026-11-06

### Changed
- **The "My reminders" heading and its hint are hidden until you add a reminder.** The panel starts with just the table's reminders; use **+ Add reminder** at the bottom.
- **The "From the table" part of Reminders is sorted by the turn.** Under small headings, in the order of a turn: **Upkeep, Draw step, Main phase 1, Beginning of combat, Declare attackers and blockers, Combat damage, Main phase 2, End step**, then **When spells are cast**, **Other triggers**, **Playable from graveyard / exile** and **Always on** (replacement effects, cost changes and permissions). All "At the beginning of combat…" lines sit together, and lines that read alike (for example "…combat on your turn" and "…each combat") are next to each other. A card with triggers at different times appears once under each heading, with only the lines for that time. A Saga's current chapter is listed under Main phase 1.

## [0.74.1] - 2026-11-06

### Fixed
- **Temporary effects now always end with the turn they were placed in.** Each card remembers which turn a temporary effect (+1/+1, power/toughness, temporary statuses and abilities) was placed in, and it is cleared as soon as the table is on a different turn. Before, the first turn change after you reloaded the page, rejoined or reconnected was missed, so the effect lasted until the turn came back around. An effect placed during another player's turn ends when that turn ends. A new three-player browser test covers it.

## [0.74.0] - 2026-11-06

### Added
- **Granted abilities now also cover Equipment, Auras, "all creatures" and opponents.** The same dotted-ring icons (and the same untick-to-remove in Statuses & abilities) now appear for:
  - **Equipment and Auras:** "Equipped creature gets +2/+2 and has trample", "Enchanted creature has flying and lifelink". The icons appear on whatever the card is attached to, even on another player's creature, and disappear when it is unattached or leaves. (Only the ability part is used; the +N/+N part is not applied yet.)
  - **Everyone's creatures:** "All creatures have haste", "Each creature has trample", "Other creatures have vigilance", "All Sliver creatures have flying".
  - **Opponents' creatures:** "Creatures your opponents control have defender" (and "you don't control"), applied only to the other players' creatures.
  When several cards grant different abilities they are listed in the same order on every screen.
- **Who owns it, in their color.** Hovering a granted icon shows the ability, the card that grants it and its **owner's name in their player color**. In the **Reminders** panel the owner's name next to an opponent's card is now in their color too.

## [0.73.0] - 2026-11-06

### Added
- **Abilities granted by other permanents (phase 1).** Cards such as Sphere Grid ("Each creature you control with a +1/+1 counter on it has reach and trample") now automatically show the abilities they give. The granted icons appear on every matching creature of that player, for everyone at the table, with a **dotted green ring** and a "Granted by <card>" tooltip, and they go away by themselves when the condition stops (for example when the counter is removed). They are never saved on the card, so nothing you turned on by hand is changed or duplicated. Understood wording: "Creatures / Each creature / Other creatures / a creature type (Elves, Other Dragons) / Legendary or tapped or token creatures you control [with a +1/+1 (or other) counter on them] have <abilities>", for the abilities that have an icon. **In Statuses & abilities, a granted ability shows as ticked** (with a dotted ring); untick it to switch it off for that one creature even though the granting card is still there (for example an effect that removes trample), tick it again to bring it back. This also removes an ability the creature had printed. Anything else (power/toughness anthems, targets, "until end of turn", abilities without an icon) is left alone for now.

## [0.72.0] - 2026-11-06

### Changed
- **The ☰ menu is grouped into smaller menus**: **Arrows**, **My hand**, **Display & layout** (Display settings, Arrange my zones, Tidy up my cards, Touch mode, Hotkeys, Choose / recover a board), **On my turn** (Auto-untap, Auto-draw) and **Game & room** (Room access, Start a new game, Copy invite link, Connection details). Draw a card, Untap all, Tokens, Concede and Leave stay at the top level.
- **Printed abilities and Saga lore counters are simply automatic**: the two on/off switches for them in the menu were removed.

### Added
- **Step trackers for Sagas, Classes, Rooms and Battles.** Cards that go through stages now show a row of numbered dots along the bottom of the card, visible to everyone: **Sagas** show their chapters (I, II, III…), **Classes** their levels (1, 2, 3…) and **Rooms** their two doors (🔒 locked / 🔓 unlocked). Lit dots are reached, the ringed one is current. **Click a dot** on your own card to move there (click the current dot to step back one; for a Room, click a door to lock or unlock it). The right-click menu also has **Add a lore counter / Remove a lore counter**, **Next level / Previous level**, **Go to chapter…** and **Doors**. Battles get **Defense +1 / −1** and enter with their printed Defense.
- **Saga lore counters are automatic.** A Saga enters with its first lore counter and gets another after your draw step each turn, up to its last chapter (it is never sacrificed for you). They are ordinary Lore counters, so effects that move counters, like Tidus, Yuna's Guardian, work and the dots follow. 
- **A Saga's chapter dots run down the left side of the card** so they never cover its power and toughness,.
- **Saga reminders show only the current chapter.** In the Reminders panel a Saga lists just the chapter text for the lore count it is on now (for example "II, III — …" when it has 2 or 3 lore counters), not every chapter.

## [0.71.1] - 2026-11-06

### Fixed
- **Word tags on cards are no longer cut off.** Long status tags such as **Unblockable** and **Monstrous** were clipped at the sides of the card ("nblockab"). They now show in full, and only an extremely long custom status is shortened with "…". A new browser test fails on the old layout.

## [0.71.0] - 2026-11-06

### Fixed
- **Reminders now include replacement effects and cost changes.** Hardened Scales ("If one or more +1/+1 counters would be put on a creature you control, that many plus one are put on it instead") was missing because the panel only looked for triggers. It now also lists, for your own permanents, "If … would … instead" effects (Hardened Scales, Doubling Season, Winding Constrictor, Rest in Peace…), extra-trigger effects (Panharmonicon: "…triggers an additional time") and cost changes ("Spells you cast cost {1} less", Thalia-style "cost {1} more"). An opponent's card is only listed when its line mentions opponents or players, as before.

## [0.70.2] - 2026-11-06

### Changed
- **Statuses & abilities window:** a status that is shown as a word tag (Prepared, Suspected, Monstrous, Renowned, Exerted, Saddled, Unblockable…) no longer repeats its name in plain text next to the tag. The name is only written out for icons (Goaded and the abilities). Hovering a row still shows what it means.

## [0.70.1] - 2026-11-06

### Changed
- **Statuses:** added **Unblockable** ("Can't be blocked") and removed **Blocked**. A card that had the old Blocked marker simply loses it when its game or deck is opened; nothing else changes.

## [0.70.0] - 2026-11-06

### Fixed
- **Reminders now include keyword abilities that are really triggers.** Gyre Sage's **Evolve** was missing because the panel only looked for "Whenever…" and "At the beginning of…" lines. It now also lists, for your own permanents: Evolve, Exalted, Prowess, Battle cry, Annihilator, Myriad, Melee, Mentor, Training, Extort, Bushido, Flanking, Dethrone, Afflict, Provoke, Rampage, Soulbond, Persist, Undying, Afterlife, Renown, Poisonous, Enlist, Cascade, Storm, Exploit, Decayed, Ingest, Cumulative upkeep, Echo, Fading and Vanishing. A keyword on its own line is quoted as printed on the card (with its reminder text); when it shares a line with others ("Flying, prowess") it is listed by name with the standard rules reminder. The keyword is highlighted in blue. Plain keywords with nothing to remember (Flying, Vigilance, Ward…) are not listed.

## [0.69.0] - 2026-11-06

### Added
- **Printed abilities switch on automatically.** When a card enters the battlefield (played, from the graveyard or exile, a token, or a copy), the ability icons printed at the very start of its rules text are turned on for you: for example Vigilance on Kimarhri, Valiant Guardian, or "Flying, lifelink" and then "Trample" on the next line. Saga creatures such as Summon: Ixion list their abilities at the end, so those are read from the bottom. Only the abilities with an icon are used (Deathtouch, Defender, Double strike, First strike, Flying, Haste, Hexproof, Indestructible, Lifelink, Menace, Reach, Trample, Vigilance); "Hexproof from black" or "Protection from…" never turn on the plain ability, abilities that appear later in the text (after a trigger) are left alone, and face-down cards get nothing. You can still add or remove icons by hand. Turn this off with **Turn on printed abilities automatically** in the table menu (right-click your board).

## [0.68.0] - 2026-11-06

### Added
- **Exile, and give to player.** For effects like "exile the top cards of target opponent's library; you may play them". Right-click (or hover and right-click) your **Library** and choose **Exile, and give to…** or **Exile face down, and give to…**, pick the player, then how many cards from the top. The cards go into **that player's exile**, marked as playable by them, and stay their owner's cards (they go back to the owner's zones if they later leave exile for anywhere but the battlefield). Face down, only the player it is given to can see what each card is; everyone else sees a card back. Your Library window (Search library) has matching **Exile, give to <player>** buttons for a chosen card.
- **Quick play from Reminders.** Cards you can play from your graveyard or exile (given to you, or with text like Quilled Greatwurm's) get a **Play** button in their Reminders box. Hover the box to see the card, **double-click it** (or press Play) to put it onto the battlefield, like Forge's quick actions.
- The receiver's **Reminders** panel lists "You may play this card from exile (owned by …)" for each such card, so nothing is forgotten.

## [0.67.0] - 2026-11-06

### Added
- **Trigger reminders panel.** A small 📝 **Reminders** tab on your board opens a panel (drag it, collapse it back to the tab). **My reminders** are your own typed notes (with an optional "when" tag), saved with each deck and included in backups and the sync code. **From the table** quotes, word for word, the lines worth remembering of the cards in play (repeating triggers, permissions to play from another zone, "enters with" effects), one box per card with the key words highlighted (ability words like Landfall, and conditions like "At the beginning of combat"): all of yours, and an opponent's only when the line mentions opponents or players (such as Rhystic Study). The add form and options stay hidden until you open them; opponent triggers can be switched off and any card's lines can be hidden. Your own cards in the **graveyard or exile** are listed too when their text works from there (for example "You may cast this card from your graveyard…", Flashback, Foretell), marked "(in graveyard)" or "(in exile)".

## [0.66.0] - 2026-11-05

### Added
- **Temporary Set power/toughness.** Right-click a card or a selection → **Temporary (until end of turn)** → **Set power/toughness until end of turn…** and type the new values (for "change their power and toughness until end of turn" cards). It ends when the turn passes, like the other temporary effects, and counters and other changes still apply on top.

### Fixed
- **Power and toughness could not be set above 999.** You can now type values up to 999999 (for example 10000/7) when setting power/toughness, and the P/T badge widens so big numbers are no longer cut off.

## [0.65.2] - 2026-11-05

### Fixed
- **Copies and cards returned from the graveyard could appear where you could not click them** (in the bottom-left corner under your hand). A copy now appears right beside the card it copies, and a card brought back from your graveyard or exile appears in the middle of your board. Cards that would land under the hand and piles strip are moved to a reachable spot.

## [0.65.1] - 2026-11-05

### Changed
- **Conceding now puts your cards back.** The concede box has a tick box, **Also put my cards back**, ticked by default: your hand, battlefield, graveyard and exile go back into your (shuffled) library and your commander returns to the command zone. Tokens and copies disappear, and cards you only control go back to their owners. Untick it to keep your cards so you can look through them; the death screen is then not drawn over your own board, while everyone else still sees you marked as out.

## [0.65.0] - 2026-11-04

### Added
- **Death screens.** A player who concedes has their own board turn dark and grey with a skull and crossbones over it (the rest of the screen stays normal so they can keep watching), and everyone else sees the skull over that player's board. Restoring the player removes it.
- **Victory screen.** When every player but one has conceded, everyone at the table sees a celebration with a trophy, confetti and the winner's name in their color. Close it with the button or Esc (it is per player); the host also gets **Start a new game**. Only concessions count, restoring a conceded player takes the screen away, and the log records the win.

## [0.64.0] - 2026-11-04

### Added
- **Temporary effects.** Right-click a battlefield card (or a selection of cards) → **Temporary (until end of turn)** to give +1/+1, −1/−1, or power or toughness changes, or to switch on statuses and keyword abilities such as Vigilance, until the turn passes. Temporary effects show with a light-blue outline (and a clock on markers), are kept separate from permanent changes and counters, are visible to every player, and clear automatically when the turn passes to the next player. **Clear temporary effects** removes them early.
- The **Statuses & abilities…** window now works on every selected card at once.

## [0.63.0] - 2026-11-04

### Added
- **Hotkeys act on every selected card.** Select several battlefield cards, hover one of them and press a hotkey: **T** taps or untaps all of them, **Z** face down/up, **F** transform, **G**, **E** and **H** move them, and the counter and power/toughness keys change all of them. **W** then a click sends one arrow from every selected card to the target, so seven attackers can point at one player. Right-click **Tap** and **Send arrows from N cards to…** do the same. Each group action is one Undo step, and a card outside the selection still acts alone.

## [0.62.2] - 2026-11-04

### Fixed
- **Targeting arrows could not be aimed at opponents' small boards.** Pressing the mouse button redrew the table, which replaced the miniature boards under the pointer, so the browser never delivered the click (your own cards were not affected). The target is now picked when you release the button, and pressing no longer redraws the table. A slightly moving mouse, or an update arriving mid-click, no longer breaks it.

### Changed
- **Only the host can pass someone else's turn.** Players can still pass their own turn, but **Pass turn** is greyed out on another player's turn (and Space explains why). The host can still pass for anyone, after a confirmation. The host now also ignores a pass that comes from anyone else.

## [0.62.1] - 2026-11-03

### Fixed
- A gold oval from the built-in card back was drawn on top of the card back you chose, tinting the artwork of your Library and face-down cards in the middle. Your chosen back now covers it completely; the built-in design only shows if the picture cannot load.

## [0.62.0] - 2026-11-03

### Added
- **Statuses and abilities on cards.** Right-click a battlefield card you control → **Statuses & abilities…** to switch on markers such as Goaded, Prepared, Suspected, Monstrous, Renowned, Exerted, Saddled and Blocked, keyword icons (deathtouch, defender, double strike, first strike, flying, haste, hexproof, indestructible, lifelink, menace, reach, shield, trample, vigilance), or your own custom status. Icons hang in a column just outside the card's top-right corner (about six down the side of a card) and word tags sit across the middle of the card, visible to every player and kept apart from counters. Hover a marker to read what it means (they cannot be clicked). Hovering a card shows the markers enlarged beside the big preview, off the card image so the card stays readable. The keyword icons come from the open-licensed Mana font (credited in the guide). Markers disappear when the card leaves the battlefield. Players on older versions will not see them.

## [0.61.0] - 2026-11-03

### Added
- **Use one set for the whole deck.** In **Deck Builder → Use one set…**, pick a set by name or code and every card in the deck that was printed in it switches to that set's artwork. Cards with several versions in the set (like basic lands) get a random version, picked separately for each copy. Cards that are not in the set are left alone, you confirm first, and an **Undo** notice appears afterwards.

## [0.60.0] - 2026-11-02

### Added
- **Sync across computers** in Deck Builder: make a short sync code (like `K7M-4QX-9TD`) on one computer and type it on another to get the same decks, with no account. Your browser remembers the code. Your decks are scrambled in your browser before they are saved on the game's server. Downloading adds decks without deleting anything, uploading warns before it would drop decks, **Make a new code…** moves your decks and stops the old code working, and you can stop syncing or delete the synced copy at any time. Your card back and background choices, and the pictures you uploaded in **Your look**, are included. See the new **Sync your decks between computers** section of the guide.

## [0.59.0] - 2026-11-02

### Added
- **Dice, coin flips and random player picks now appear on screen for everyone.** A spinning coin lands on HEADS or TAILS, a die tumbles and settles on its number, and a random pick shows the chosen player's name, all in the roller's color. Click it to dismiss; it also disappears by itself. The log still records every result. Players on older versions only see the log line.
- **Targeting arrows now outline the target card** as well as the starting card, in the color of whoever drew the arrow. With several arrows on one card, the newest arrow's outline is on top.

## [0.58.1] - 2026-11-02

### Fixed
- On the small boards (the right-hand column in Sidebar, every quadrant in Grid) the life total used to sit on top of the board's top-left corner and hide any card placed there, so you could not point an arrow at it. The life total (− / + , set life, counters and commander damage) now sits in the name bar above each board, so every card is visible and clickable.

## [0.58.0] - 2026-11-02

### Added
- **Share your hand with one player.** From **☰ → Share my hand with one player…** (or right-click a card in your hand → **Show to …**) you can let a single other player see your hand, without showing the rest of the table. Choose **My whole hand** or **Only the cards I pick**, then click **Start sharing** (nothing is shared until you do). It stays live (new draws, played cards and mulligans follow along) until you pick **Nobody**, you change player, or either of you leaves. The other player sees your cards face-up in your miniature hand (dashed outline, "shared with you") and in the big view. Everyone else only sees card backs, and the log says that you are showing a hand or a card without naming it. Only one player can be chosen at a time.

### Changed
- Everyone's own hand now reminds you who you are showing it to (`· showing to NAME`).

## [0.57.0] - 2026-10-30

### Added
- **Room access** for the host (☰ → **Room access…**): **Lock room** stops anyone new from joining (seated players can still reconnect), and **Ask me before anyone joins** makes each new player wait until the host chooses **Let in** or **Decline**. Turned-away players see why and are sent nothing from the table.
- Removing a player with **Kick from game…** now also blocks their display name in that room, so they cannot rejoin from a new browser or private window with the same name. The host can **Unblock** a name from the Room access dialog.

### Changed
- Kicking a player now closes their connection instead of only asking their page to leave.

### Fixed
- A browser that had connected to a room but was not seated (including a removed player) used to be sent the table's public information and later updates. The host now sends the table only to seated or admitted players.

## [0.56.1] - 2026-10-29

### Fixed
- Accessibility pass: every dialog now has a name for screen readers, the saved-deck list can be used with the keyboard (Tab to the list, arrow keys to choose a deck) and each deck is named, and the start screen is marked as the page's main content.

### Changed
- The player guide now lists which browsers are most tested and has an **Accessibility** section describing what works with a keyboard or screen reader and what doesn't yet.

## [0.56.0] - 2026-10-29

### Added
- **Report a bug** and **Privacy** links at the bottom of the start screen. The player guide has a new **Privacy** section explaining what stays in your browser and what is sent to Scryfall, the game relay and the direct-connection fallback, and the README links to GitHub Issues for bug reports.
- Automatic checks now run on every proposed change and every update to `main`: script syntax, the version number matching everywhere, and the unit tests that do not need a browser.

### Changed
- The direct-connection library (PeerJS 1.5.4) now ships inside the game instead of loading from a public CDN, so a CDN problem can no longer break or tamper with online play, and the game has one less outside dependency.

### Fixed
- Two out-of-date unit tests (power/toughness and targeting arrows) were updated to match the game; they had been failing since newer features were added.

## [0.55.2] - 2026-10-27

### Changed
- The ☰ menu item is now labelled **Touch mode (Beta)**, because touch support is still being tested on real iPads and iPhones.

## [0.55.1] - 2026-10-22

### Fixed
- Opening Auto-Draw now waits until the first-player dice results have fully closed before drawing. The two-player first-turn draw skip and later automatic draws keep their existing behavior.

## [0.55.0] - 2026-10-22

### Added
- Add counters to a group: box-select battlefield cards you control, right-click one of them and use **Counters · N selected**. Quick additions, named counters and custom quantities apply to each selected card and undo together.
- Reuse the **Most recent** counter type on any card or selected group without retyping it. The choice is remembered in this browser.

## [0.54.1] - 2026-10-22

### Fixed
- Starting a targeting arrow from a hovered battlefield card with W, or from a card/player menu, now immediately attaches the preview to your pointer. Move to the destination and click once; selecting the source again or holding a mouse button is no longer required.

## [0.54.0] - 2026-10-22

### Added
- W starts targeting by default. Draw an arrow by dragging between battlefield cards or players while targeting; the existing click-to-pick controls still work. Existing custom hotkeys are preserved.

### Changed
- Arrows aimed at players now end at their visible names instead of the middle of their boards, including focused and miniature views. Life-point placement is unchanged.

## [0.53.0] - 2026-10-22

### Added
- Quick grab basic land below Search library lists remaining basic lands with counts. Choose one to put onto the battlefield tapped or untapped, then shuffle automatically. Available after Start game; one Undo restores the land move and shuffle together.

## [0.52.1] - 2026-10-22

### Changed
- Background thumbnails now enlarge on double-click, replacing the separate Preview buttons for a cleaner picker. Single-click still selects; Shift+Enter previews a focused thumbnail with a keyboard.

## [0.52.0] - 2026-10-22

### Added
- Backgrounds on the opening screen have separate Preview buttons to inspect the complete image without the gameplay dark overlay or changing your selection. Saved custom backgrounds can be previewed too.

## [0.51.0] - 2026-10-22

### Added
- Press C over a visible card to create a token copy using the existing Copy action, including when viewing an opponent's board. The usual game-start and face-down restrictions still apply.
- The in-game **Hotkeys** dialog now lets each player assign, clear or reset every listed shortcut. Choices stay in that browser; assigning an occupied key moves it to the new action. Browser-reserved shortcuts are rejected. **`** opens Chat with typing focus and closes it after Enter sends a message; Tab stays available for navigation.

## [0.50.1] - 2026-10-22

### Fixed
- When the live relay has not yet deployed Spectate, the admin view explains the missing update instead of showing a blank table and “Not found.” It checks again automatically and displays the boards once the relay is ready.
- When viewing another player's board, the own-board sidebar miniature now keeps its cards and playmat in both live games and admin Spectate. Spectate no longer labels the host as “YOU.”

## [0.50.0] - 2026-10-22

### Added
- A hidden Admin link appears on the lobby after selecting the Tree of Life, Dragon Flame, Obsidian Gem and Gilded Knight card backs in that order. The link still requires the private admin passphrase.
- Admins can spectate relay-connected games without taking a player seat or alerting the table. The read-only view uses the normal Sidebar/Grid board renderer and shows public boards, log and chat; unrevealed hands and libraries remain hidden.

## [0.49.0] - 2026-10-22

### Added
- Private admin dashboard for relay-connected rooms: see active room count, host, players and whether play has started. An admin may request to join; the host must approve before the dashboard reveals its normal join link. An admin may also close a relay room, ending its connections and blocking that code from reconnecting for 24 hours.

## [0.48.0] - 2026-10-22

### Added
- Targeting arrows now outline their starting card and mark the line's origin in the arrow owner's color, making the source clearer on crowded boards.

## [0.47.0] - 2026-10-22

### Added
- Four more entry-time player colors: Orange, Pink, Lime and White. Each chosen color also carries through to In response! cues and targeting arrows.

### Changed
- Host and Join now ask “Would you like to turn on auto-actions?” above their Auto-Draw and Auto Untap All choices.

### Fixed
- The Undo button shows its complete yellow border on hover or keyboard focus, including the edge beside its history dropdown.

## [0.46.1] - 2026-10-22

### Fixed
- Keep the ☰ table menu visible on narrow iPhone screens in portrait and landscape, so Touch mode can be turned on. Move the portrait landscape tip below the top bar so it does not cover the menu after activation.

## [0.46.0] - 2026-10-22

### Added
- Two new card backs in **Your look**: Gilded Knight (an armored knight in front of a stained-glass window) and Obsidian Gem (a dark faceted gem wrapped in silver smoke inside a gothic silver frame). There are now twelve card-back presets.

## [0.45.1] - 2026-10-22

### Removed
- Arcane Star and Shadow Black card-back presets and their images. Players who used either preset now see Ruby Sigil; other card backs and custom uploads remain available.

## [0.45.0] - 2026-10-22

### Changed
- The opening screen's collection backup and restore control now lives inside Deck Builder. Deck Builder also opens when the collection is empty, so a backup can restore the first deck.
- Hosting and joining now offer separate Auto-Draw and Auto Untap All choices for your board. The host chooses these alongside the opening-hand rule; turn options can still be changed during the game and survive a pregame redeal.

## [0.44.1] - 2026-10-22

### Removed
- Unused LAN launchers, Python server and LAN-only browser updater. Open the website or extract a ZIP and double-click `index.html` to play through the existing online relay.

## [0.44.0] - 2026-10-22

### Changed
- Host a game now asks you to choose the opening-hand rule in a separate dialog before creating the room. The start screen is simpler, your last confirmed choice is remembered, and you can still change the rule before the game starts.

## [0.43.0] - 2026-10-22

### Changed
- A compact **Hands ready: 2/4** button replaces the pre-game status sentences. Open it to see each player marked Ready or Choosing; the roster updates as hands are kept. The host still starts only after everyone is ready.

## [0.42.0] - 2026-10-21

### Added
- **In response!** button and **R** shortcut: flash a turn-banner-style cue with your name and chosen player color on everyone's screen. Each separate press repeats the cue, which fades away after a short pause. Alerts are live and are not replayed after reconnecting.

## [0.41.0] - 2026-10-21

### Added
- Open the dropdown beside Undo to restore your board to before a recent personal action or to a saved phase checkpoint. Save named checkpoints during your turn; the shared turn and other players' boards stay where they are.

### Fixed
- Reset personal history at turn, card-transfer, incoming-effect and automatic board-resize boundaries, preventing Undo from duplicating transferred cards or reversing another player's effects. Restores retain unique card IDs and current room-save metadata.

## [0.40.0] - 2026-10-21

### Changed
- The host can start only after every seated player who is still in the game has kept an opening hand from the current deal. The lobby names players still choosing; battlefield moves, tokens and copies remain blocked until the game starts.
- The opening-hand rule is shown during the lobby and hidden after Start, including when no player is active. It returns for a new game. Tested by Chris: Objective #37 looks good.

## [0.39.0] - 2026-10-21

### Added
- Back up and restore saved decks, chosen printings, linked tokens, appearance and display preferences in one file. Preview restores, keep existing decks, skip exact matches, and add changed versions as restored copies. Preference restore is optional and includes the floating chat panel’s position, transparent/fade mode and size, plus the host’s selected opening-hand rule. Active games, room and seat assignments, seat keys and network identities stay out of the backup.

## [0.38.0] - 2026-10-21

### Added
- Show dismissible, collapsible informational checks in Deck Builder for total cards including commander(s), a missing commander, cards beyond the combined commander color identity, and likely singleton duplicates. Basic lands and printed any-number / up-to-N copy exceptions are accounted for; this is not a full legality validator.

## [0.37.0] - 2026-10-21

### Added
- The host can grant/revoke moderator permissions. Moderators can restore conceded players, kick a seat, or force a non-host board handoff into an empty replacement seat, including its private hand/library and saved deck. Complete private boards are saved to the room server for 24 hours on a compatible relay. A moderator can approve a fresh browser’s request to recover a disconnected board, including hidden cards and library order. Save status is visible in the board chooser. Handoffs retain the original board’s locked color and release the recipient’s previous color. Handoffs preserve the recipient’s previous board locally and clear undo/arrow history at the transfer boundary.

### Fixed
- Dismissing the resume reminder keeps the saved session. Joining a room with a local saved seat offers to resume it; a matching player name opens a moderator-approved board claim instead of creating a second seat. Closing an active online tab asks for browser confirmation. Reconnecting to a confirmed new opening deal resets an older kept hand even if that browser missed the new-game message.

## [0.36.0] - 2026-10-21

### Added
- Choose a unique player color immediately after hosting or joining a room. The picker labels available and taken colors, including red; the host locks your choice to your seat. Colors persist through reconnects and new games, and a removed player's color becomes available again.

## [0.35.0] - 2026-10-21

### Added
- Let the host choose London, **At least 3 lands**, or **Draw 10, bottom 3** opening hands before hosting. London keeps its seven-attempt limit and first free mulligan. The alternate rules allow one mulligan by default; before a player keeps, the host can grant that player another attempt. The host's rule carries through new games and reconnects, and can be changed with a confirmed redeal. Land selection uses front-face Land types and handles decks that cannot meet the three-land target.

- Add optional `room-vault-v1` support to the Cloudflare relay for host-authenticated private board backups, with 24-hour expiry and stale-save protection. Existing clients remain compatible; player-facing recovery is still a separate test proposal.

## [0.33.1] - 2026-10-21

### Fixed
- Keep targeting arrows connected to your cards and player marker in the read-only YOU miniature when viewing another player’s board in Sidebar. Switching boards no longer leaves arrows counted but missing.

## [0.33.0] - 2026-10-21

### Added
- Pop room chat out into a movable panel over the game. Drag its heading, choose a completely transparent background with readable messages, reset its position, or dock it again. Drag the bottom-right corner to resize the panel. Position, size and presentation are saved locally; the panel stays on screen after resizing. Transparent mode hides helper labels and fades after eight idle seconds, leaving a small Chat button to resume typing. Incoming messages reveal chat, and unsent drafts keep it visible.

## [0.30.0] - 2026-10-21

### Added
- Browse deck-linked and related tokens in an image gallery matching token search. Choose a token picture, enter a quantity from 1 to 60, and use **Create X Tokens**. Creating tokens returns directly to the battlefield; each batch undoes as one action. Token search uses the same flow, and single-token suggestions keep their quick **+ Token** action. Matching artwork versions share one entry; different printed stats, rules, colors and reverse faces remain separate. Choose token artwork from the gallery or use **Switch printing** on a battlefield token.

## [0.29.0] - 2026-10-20

### Added
- Draw multiple shared targeting arrows between battlefield cards or players, including several attackers pointing at one player. Click empty battlefield space to target that player, with their name available as a fallback. Click any arrow line to remove just that arrow, or use **Clear all**. Hide the floating controls with **×** without clearing arrows; reopen them from the table menu. Start from a card/player menu or the touch-accessible table menu, and cancel picking with Escape or Cancel. Arrows follow the displayed cards across layouts; only arrows whose endpoints leave the battlefield or table disappear.

## [0.28.2] - 2026-10-20

### Fixed
- Treat symbolic power/toughness values as a starting value of 0 for the battlefield's adjustment controls. For example, `*/5` starts at `0/5` and `*/*` at `0/0`. Either stat can be raised or lowered normally; numeric stats, counters, manual base overrides and reset keep working. The printed card value remains available in the tooltip and card details.

[Unreleased]: https://github.com/ccall1212/commander-table/compare/v0.130.0...HEAD
[0.130.0]: https://github.com/ccall1212/commander-table/compare/v0.129.0...v0.130.0
[0.129.0]: https://github.com/ccall1212/commander-table/compare/v0.128.0...v0.129.0
[0.128.0]: https://github.com/ccall1212/commander-table/compare/v0.127.0...v0.128.0
[0.127.0]: https://github.com/ccall1212/commander-table/compare/v0.125.0...v0.127.0
[0.125.0]: https://github.com/ccall1212/commander-table/compare/v0.124.1...v0.125.0
[0.124.1]: https://github.com/ccall1212/commander-table/compare/v0.124.0...v0.124.1
[0.124.0]: https://github.com/ccall1212/commander-table/compare/v0.123.1...v0.124.0
[0.123.1]: https://github.com/ccall1212/commander-table/compare/v0.123.0...v0.123.1
[0.123.0]: https://github.com/ccall1212/commander-table/compare/v0.122.0...v0.123.0
[0.122.0]: https://github.com/ccall1212/commander-table/compare/v0.121.0...v0.122.0
[0.121.0]: https://github.com/ccall1212/commander-table/compare/v0.120.0...v0.121.0
[0.120.0]: https://github.com/ccall1212/commander-table/compare/v0.119.0...v0.120.0
[0.119.0]: https://github.com/ccall1212/commander-table/compare/v0.118.0...v0.119.0
[0.118.0]: https://github.com/ccall1212/commander-table/compare/v0.117.1...v0.118.0
[0.117.1]: https://github.com/ccall1212/commander-table/compare/v0.117.0...v0.117.1
[0.117.0]: https://github.com/ccall1212/commander-table/compare/v0.116.0...v0.117.0
[0.116.0]: https://github.com/ccall1212/commander-table/compare/v0.115.1...v0.116.0
[0.115.1]: https://github.com/ccall1212/commander-table/compare/v0.115.0...v0.115.1
[0.115.0]: https://github.com/ccall1212/commander-table/compare/v0.114.1...v0.115.0
[0.114.1]: https://github.com/ccall1212/commander-table/compare/v0.114.0...v0.114.1
[0.114.0]: https://github.com/ccall1212/commander-table/compare/v0.113.2...v0.114.0
[0.113.2]: https://github.com/ccall1212/commander-table/compare/v0.113.1...v0.113.2
[0.113.1]: https://github.com/ccall1212/commander-table/compare/v0.113.0...v0.113.1
[0.113.0]: https://github.com/ccall1212/commander-table/compare/v0.112.0...v0.113.0
[0.112.0]: https://github.com/ccall1212/commander-table/compare/v0.111.2...v0.112.0
[0.111.2]: https://github.com/ccall1212/commander-table/compare/v0.111.1...v0.111.2
[0.111.1]: https://github.com/ccall1212/commander-table/compare/v0.111.0...v0.111.1
[0.111.0]: https://github.com/ccall1212/commander-table/compare/v0.110.0...v0.111.0
[0.110.0]: https://github.com/ccall1212/commander-table/compare/v0.109.1...v0.110.0
[0.109.1]: https://github.com/ccall1212/commander-table/compare/v0.109.0...v0.109.1
[0.109.0]: https://github.com/ccall1212/commander-table/compare/v0.108.0...v0.109.0
[0.108.0]: https://github.com/ccall1212/commander-table/compare/v0.107.0...v0.108.0
[0.107.0]: https://github.com/ccall1212/commander-table/compare/v0.106.0...v0.107.0
[0.106.0]: https://github.com/ccall1212/commander-table/compare/v0.105.0...v0.106.0
[0.105.0]: https://github.com/ccall1212/commander-table/compare/v0.104.0...v0.105.0
[0.104.0]: https://github.com/ccall1212/commander-table/compare/v0.103.0...v0.104.0
[0.103.0]: https://github.com/ccall1212/commander-table/compare/v0.102.0...v0.103.0
[0.102.0]: https://github.com/ccall1212/commander-table/compare/v0.101.0...v0.102.0
[0.101.0]: https://github.com/ccall1212/commander-table/compare/v0.100.0...v0.101.0
[0.100.0]: https://github.com/ccall1212/commander-table/compare/v0.99.0...v0.100.0
[0.99.0]: https://github.com/ccall1212/commander-table/compare/v0.98.0...v0.99.0
[0.98.0]: https://github.com/ccall1212/commander-table/compare/v0.97.0...v0.98.0
[0.97.0]: https://github.com/ccall1212/commander-table/compare/v0.96.0...v0.97.0
[0.96.0]: https://github.com/ccall1212/commander-table/compare/v0.95.2...v0.96.0
[0.95.2]: https://github.com/ccall1212/commander-table/compare/v0.95.1...v0.95.2
[0.95.1]: https://github.com/ccall1212/commander-table/compare/v0.94.0...v0.95.1
[0.95.0]: https://github.com/ccall1212/commander-table/compare/ca2ff92f54db2ed1ce270cf73fe67bef3a4dd40e...df8450349cc70af3ab369f33f658a9dd48fc16b7
[0.94.0]: https://github.com/ccall1212/commander-table/compare/v0.93.0...v0.94.0
[0.93.0]: https://github.com/ccall1212/commander-table/compare/v0.92.5...v0.93.0
[0.92.5]: https://github.com/ccall1212/commander-table/compare/v0.92.4...v0.92.5
[0.92.4]: https://github.com/ccall1212/commander-table/compare/v0.92.2...v0.92.4
[0.92.3]: https://github.com/ccall1212/commander-table/compare/5853c0008e01dc7ad179d8182dd5f656319c32d5...8299fcba540d5445e366f432e1a37e640c2cbfbc
[0.92.2]: https://github.com/ccall1212/commander-table/compare/v0.92.1...v0.92.2
[0.92.1]: https://github.com/ccall1212/commander-table/compare/v0.92.0...v0.92.1
[0.92.0]: https://github.com/ccall1212/commander-table/compare/v0.91.2...v0.92.0
[0.91.2]: https://github.com/ccall1212/commander-table/compare/v0.91.1...v0.91.2
[0.91.1]: https://github.com/ccall1212/commander-table/compare/v0.91.0...v0.91.1
[0.91.0]: https://github.com/ccall1212/commander-table/compare/v0.90.4...v0.91.0
[0.90.4]: https://github.com/ccall1212/commander-table/compare/v0.90.3...v0.90.4
[0.90.3]: https://github.com/ccall1212/commander-table/compare/v0.90.2...v0.90.3
[0.90.2]: https://github.com/ccall1212/commander-table/compare/v0.90.1...v0.90.2
[0.90.1]: https://github.com/ccall1212/commander-table/compare/v0.90.0...v0.90.1
[0.90.0]: https://github.com/ccall1212/commander-table/compare/v0.89.0...v0.90.0
[0.89.0]: https://github.com/ccall1212/commander-table/compare/v0.88.1...v0.89.0
[0.88.1]: https://github.com/ccall1212/commander-table/compare/v0.88.0...v0.88.1
[0.88.0]: https://github.com/ccall1212/commander-table/compare/v0.87.0...v0.88.0
[0.87.0]: https://github.com/ccall1212/commander-table/compare/v0.86.1...v0.87.0
[0.86.1]: https://github.com/ccall1212/commander-table/compare/v0.86.0...v0.86.1
[0.86.0]: https://github.com/ccall1212/commander-table/compare/v0.85.0...v0.86.0
[0.85.0]: https://github.com/ccall1212/commander-table/compare/v0.84.0...v0.85.0
[0.84.0]: https://github.com/ccall1212/commander-table/compare/v0.83.0...v0.84.0
[0.83.0]: https://github.com/ccall1212/commander-table/compare/v0.82.0...v0.83.0
[0.82.0]: https://github.com/ccall1212/commander-table/compare/v0.81.0...v0.82.0
[0.81.0]: https://github.com/ccall1212/commander-table/compare/v0.80.0...v0.81.0
[0.80.0]: https://github.com/ccall1212/commander-table/compare/v0.79.0...v0.80.0
[0.79.0]: https://github.com/ccall1212/commander-table/compare/v0.78.2...v0.79.0
[0.78.2]: https://github.com/ccall1212/commander-table/compare/v0.78.1...v0.78.2
[0.78.1]: https://github.com/ccall1212/commander-table/compare/v0.78.0...v0.78.1
[0.78.0]: https://github.com/ccall1212/commander-table/compare/v0.77.0...v0.78.0
[0.77.0]: https://github.com/ccall1212/commander-table/compare/v0.76.0...v0.77.0
[0.76.0]: https://github.com/ccall1212/commander-table/compare/v0.75.0...v0.76.0
[0.75.0]: https://github.com/ccall1212/commander-table/compare/v0.74.1...v0.75.0
[0.74.1]: https://github.com/ccall1212/commander-table/compare/v0.74.0...v0.74.1
[0.74.0]: https://github.com/ccall1212/commander-table/compare/v0.73.0...v0.74.0
[0.73.0]: https://github.com/ccall1212/commander-table/compare/v0.72.0...v0.73.0
[0.72.0]: https://github.com/ccall1212/commander-table/compare/v0.71.1...v0.72.0
[0.71.1]: https://github.com/ccall1212/commander-table/compare/v0.71.0...v0.71.1
[0.71.0]: https://github.com/ccall1212/commander-table/compare/v0.70.2...v0.71.0
[0.70.2]: https://github.com/ccall1212/commander-table/compare/v0.70.1...v0.70.2
[0.70.1]: https://github.com/ccall1212/commander-table/compare/v0.70.0...v0.70.1
[0.70.0]: https://github.com/ccall1212/commander-table/compare/v0.69.0...v0.70.0
[0.69.0]: https://github.com/ccall1212/commander-table/compare/v0.68.0...v0.69.0
[0.68.0]: https://github.com/ccall1212/commander-table/compare/v0.67.0...v0.68.0
[0.67.0]: https://github.com/ccall1212/commander-table/compare/v0.66.0...v0.67.0
[0.66.0]: https://github.com/ccall1212/commander-table/compare/v0.65.2...v0.66.0
[0.65.2]: https://github.com/ccall1212/commander-table/compare/v0.65.1...v0.65.2
[0.65.1]: https://github.com/ccall1212/commander-table/compare/v0.65.0...v0.65.1
[0.65.0]: https://github.com/ccall1212/commander-table/compare/v0.64.0...v0.65.0
[0.64.0]: https://github.com/ccall1212/commander-table/compare/v0.63.0...v0.64.0
[0.63.0]: https://github.com/ccall1212/commander-table/compare/v0.62.2...v0.63.0
[0.62.2]: https://github.com/ccall1212/commander-table/compare/v0.62.1...v0.62.2
[0.62.1]: https://github.com/ccall1212/commander-table/compare/v0.62.0...v0.62.1
[0.62.0]: https://github.com/ccall1212/commander-table/compare/v0.61.0...v0.62.0
[0.61.0]: https://github.com/ccall1212/commander-table/compare/v0.60.0...v0.61.0
[0.60.0]: https://github.com/ccall1212/commander-table/compare/v0.59.0...v0.60.0
[0.59.0]: https://github.com/ccall1212/commander-table/compare/v0.58.1...v0.59.0
[0.58.1]: https://github.com/ccall1212/commander-table/compare/v0.58.0...v0.58.1
[0.58.0]: https://github.com/ccall1212/commander-table/compare/v0.57.0...v0.58.0
[0.57.0]: https://github.com/ccall1212/commander-table/compare/v0.56.1...v0.57.0
[0.56.1]: https://github.com/ccall1212/commander-table/compare/v0.56.0...v0.56.1
[0.56.0]: https://github.com/ccall1212/commander-table/compare/v0.55.2...v0.56.0
[0.55.2]: https://github.com/ccall1212/commander-table/compare/v0.55.1...v0.55.2
[0.55.1]: https://github.com/ccall1212/commander-table/compare/v0.55.0...v0.55.1
[0.55.0]: https://github.com/ccall1212/commander-table/compare/v0.54.1...v0.55.0
[0.54.1]: https://github.com/ccall1212/commander-table/compare/v0.54.0...v0.54.1
[0.54.0]: https://github.com/ccall1212/commander-table/compare/v0.53.0...v0.54.0
[0.53.0]: https://github.com/ccall1212/commander-table/compare/v0.52.1...v0.53.0
[0.52.1]: https://github.com/ccall1212/commander-table/compare/v0.52.0...v0.52.1
[0.52.0]: https://github.com/ccall1212/commander-table/compare/v0.51.0...v0.52.0
[0.51.0]: https://github.com/ccall1212/commander-table/compare/v0.50.1...v0.51.0
[0.50.1]: https://github.com/ccall1212/commander-table/compare/v0.50.0...v0.50.1
[0.50.0]: https://github.com/ccall1212/commander-table/compare/v0.49.0...v0.50.0
[0.49.0]: https://github.com/ccall1212/commander-table/compare/v0.48.0...v0.49.0
[0.48.0]: https://github.com/ccall1212/commander-table/compare/v0.47.0...v0.48.0
[0.47.0]: https://github.com/ccall1212/commander-table/compare/v0.46.1...v0.47.0
[0.46.1]: https://github.com/ccall1212/commander-table/compare/v0.46.0...v0.46.1
[0.46.0]: https://github.com/ccall1212/commander-table/compare/v0.45.1...v0.46.0
[0.45.1]: https://github.com/ccall1212/commander-table/compare/v0.45.0...v0.45.1
[0.45.0]: https://github.com/ccall1212/commander-table/compare/v0.44.1...v0.45.0
[0.44.1]: https://github.com/ccall1212/commander-table/compare/v0.44.0...v0.44.1
[0.44.0]: https://github.com/ccall1212/commander-table/compare/v0.43.0...v0.44.0
[0.43.0]: https://github.com/ccall1212/commander-table/compare/v0.42.0...v0.43.0
[0.42.0]: https://github.com/ccall1212/commander-table/compare/v0.41.0...v0.42.0
[0.41.0]: https://github.com/ccall1212/commander-table/compare/v0.40.0...v0.41.0
[0.40.0]: https://github.com/ccall1212/commander-table/compare/v0.39.0...v0.40.0
[0.39.0]: https://github.com/ccall1212/commander-table/compare/v0.38.0...v0.39.0
[0.38.0]: https://github.com/ccall1212/commander-table/compare/v0.37.0...v0.38.0
[0.37.0]: https://github.com/ccall1212/commander-table/compare/v0.36.0...v0.37.0
[0.36.0]: https://github.com/ccall1212/commander-table/compare/v0.35.0...v0.36.0
[0.35.0]: https://github.com/ccall1212/commander-table/compare/v0.33.1...v0.35.0
[0.33.1]: https://github.com/ccall1212/commander-table/compare/v0.33.0...v0.33.1
[0.33.0]: https://github.com/ccall1212/commander-table/compare/v0.30.0...v0.33.0
[0.30.0]: https://github.com/ccall1212/commander-table/compare/v0.29.0...v0.30.0
[0.29.0]: https://github.com/ccall1212/commander-table/compare/v0.28.2...v0.29.0
[0.28.2]: https://github.com/ccall1212/commander-table/compare/v0.28.1...v0.28.2

## [0.28.1] - 2026-10-19

### Changed
- Replace the Knight's Vigil table background (and its picker thumbnail) with new artwork.

## [0.28.0] - 2026-10-19

### Added
- Add a visual pre-game **Deck Builder** using the in-game card gallery: search and add cards, remove copies, change printings for one or ALL copies, sort/filter by name, type, color identity and mana value, and export through options to copy for Moxfield or plain text, or download a `.txt` file. Changes save to the deck in the browser.

### Fixed
- Keep saved printing changes isolated to the selected copy when switching one card's artwork during a game; choosing all copies still updates the full card name.



## [0.27.0] - 2026-10-19

### Added
- Make **Reveal to everyone** show just the selected card face-up in its normal spot in the opponent's hand fan, while the rest of the hand stays face-down.

### Fixed
- Clear a stale floating card preview when the pointer moves from a revealed card to a face-down card in an opponent's hand.


## [0.26.0] - 2026-10-19

### Added
- Add room chat with synchronized messages, recent history, pulsing/unread visual notifications, in-panel new-message highlights, and an optional quiet two-note sound that is off by default.
- Show a brief “YOUR TURN” or “NAME’S TURN” banner over the active player’s board when each new turn begins.

## [0.24.0] - 2026-10-18

### Added
- Open the existing Token menu by pressing **T** over empty space on your own battlefield, while preserving **T** for tapping/untapping cards and playing a hand card tapped.

## [0.23.0] - 2026-10-18

### Added
- Let players click a life total and set it directly, with the same life-change logging and multiplayer synchronization as the existing controls.
- Highlight poison totals in red at 10 or more counters, clearing the warning below 10 in both Sidebar and Grid views.
- Prompt the player to concede when their poison total first reaches 10 or more, matching the existing lethal-life and commander-damage prompts.


## [0.22.4] - 2026-10-18

### Changed
- Add a compact white battlefield P/T badge with individually clickable power and toughness values, no slash separator, and left/right-click adjustments for only the selected stat.


## [0.22.3] - 2026-10-18

### Fixed
- Restore the Concede confirmation when life reaches 0 or below or one commander deals 21 damage.
- Warn again when a player attempts to draw from an empty library, and highlight the zero library count in red.

## [0.22.2] - 2026-10-18

### Fixed
- Fix Grid view drops so battlefield cards can be moved to the Library, Graveyard, Exile, and Command zone instead of being repositioned on the battlefield.

## [0.22.1] - 2026-10-17

### Fixed
- Prevent Safari from taking over touch drags started around the overflowing hand and tabletop edges.
- Fit Touch mode to Safari's visible viewport and respect the device safe area without adding extra height.
- Keep menus, the game log and dialogs independently scrollable while the page stays fixed.

## [0.22.0] - 2026-10-17

### Added
- Add optional Touch mode from the hamburger menu for iPad, iPhone, and other touch screens, saved locally per browser/device.
- Let touch players tap cards to inspect them and open an **Actions** menu, or press and hold cards and piles to open their context menu.
- In Touch mode, prevent accidental page scrolling during card drags, use the dynamic mobile viewport height, and recommend landscape on narrow phones without blocking portrait play.
- Keep the standard desktop interaction path unchanged when Touch mode is off.

[0.28.1]: https://github.com/ccall1212/commander-table/compare/v0.28.0...v0.28.1
[0.28.0]: https://github.com/ccall1212/commander-table/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/ccall1212/commander-table/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/ccall1212/commander-table/compare/v0.24.0...v0.26.0
[0.24.0]: https://github.com/ccall1212/commander-table/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/ccall1212/commander-table/compare/v0.22.4...v0.23.0
[0.22.4]: https://github.com/ccall1212/commander-table/compare/v0.22.3...v0.22.4
[0.22.3]: https://github.com/ccall1212/commander-table/compare/v0.22.2...v0.22.3
[0.22.2]: https://github.com/ccall1212/commander-table/compare/v0.22.1...v0.22.2
[0.22.1]: https://github.com/ccall1212/commander-table/compare/v0.22.0...v0.22.1
[0.22.0]: https://github.com/ccall1212/commander-table/compare/v0.21.4...v0.22.0

## [0.21.4] - 2026-10-17

### Added
- Add custom card-back and play-area uploads behind a compact, collapsed control so the appearance picker stays uncluttered.
- Show saved custom images as selectable tiles with a clear selected state; keep uploads in browser storage for later reuse even when switching back to a preset.
- Validate formats, dimensions, and file sizes; optimize images to WebP and keep custom files local to the player's browser.

### Fixed
- Dismiss context menus when clicking or tapping outside them.
- Prevent browser text and image dragging on the tabletop from interfering with card dragging and accidentally selecting multiple cards.

[0.21.4]: https://github.com/ccall1212/commander-table/compare/v0.20.5...v0.21.4

## [0.20.5] - 2026-10-17

### Changed
- Sharpen the Commander cast sound into a punchier boom-crack, with a bright initial snap over a deeper impact.

## [0.20.4] - 2026-10-17

### Changed
- Add a subtle card-placement sound when cards enter the battlefield or are repositioned on it.
- Give Commander casts a heavier, layered boom and keep the color-identity ring visible longer.

## [0.20.3] - 2026-10-17

### Added
- When a Commander is cast from the command zone, a brief slam-and-glow effect plays on the battlefield card in its color identity, with a short impact sound. Everyone at the table sees it, it never blocks clicking, and it only plays when the card is cast (not when it is moved around afterwards).
- Two-color identities split the ring top and bottom; three to five colors use equal radial segments; colorless Commanders get a neutral glow. With reduced motion turned on you get a brief static flash instead of movement.


## [0.19.1] - 2026-10-17

### Changed
- Show the newest game-log entries at the top, with older actions below.

### Fixed
- Stop recording card-printing changes in the game log; changing art still updates the table and saved deck.


## [0.19.0] - 2026-10-17

### Added
- Show all available card printings and search them by set, product, collector number, or year when switching a card's art.


## [0.18.2] - 2026-10-17

### Fixed
- Smooth the draw-card animation with a lifted arc and gentler deceleration, then blend each card into its hand slot as it arrives instead of revealing the whole group after the last flight.

## [0.18.1] - 2026-10-17

### Added
- Drag on empty battlefield space to select several cards, then drag any selected card to move the group together.
- Hold **Shift** while drawing a selection rectangle to add cards; **Shift-click** toggles one card, and clicking empty space or pressing **Esc** clears the selection.
- Dropping a selected group on a zone pile moves the whole group; dropping it on another player's board gives that player control of the group.

### Fixed
- When dragging a selected group, show a layered preview of every selected card and keep their relative positions visible.

## [0.17.1] - 2026-10-17

### Fixed
- The draw-card animation never played in the Sidebar layout (your hand's box has no width there, so it was skipped), and opponents never saw it at all (it looked for their hand in a header that no longer exists). Your own draws now fly from your Library and flip over in both Sidebar and Grid, and everyone else sees a face-down card fly from that player's Library to their hand fan.

## [0.17.0] - 2026-10-16

### Added
- Animate a drawn card from the Library toward its owner's hand, with a short flip as it arrives.
- Other players see the card-back version of the animation, so the draw cue does not reveal a hidden card.

### Notes
- The animation is visual-only, does not block clicks or dragging, and is skipped when reduced motion is preferred. Chris reviewed the preview; ChatGPT completed source-level checks but did not run a real-browser or multiplayer test.

## [0.16.0] - 2026-10-16

### Added
- Press **S** while hovering over your Library to shuffle it with a small card-riffle animation and a synthesized shuffle sound.
- Press **X** while hovering over your Library to mill the top card into the Graveyard, with a short visual cue.
- Added an in-game **Hotkey list…** reference under the ☰ Options menu.
- Press **T** while hovering over a card in your hand to play it onto the battlefield tapped; it lands in the battlefield area appropriate for its card type. On the battlefield, **T** still taps or untaps.

### Changed
- Replaced the abbreviated **AD** top-bar label with **Auto-Draw**.
- Changed the card-to-Exile shortcut from **X** to **E**; **G** remains Graveyard and **B** remains Battlefield.
- Use **L** to open Search Library from anywhere; **S** is reserved for shuffling when the Library is hovered. Ctrl+F remains the browser's Find-on-page shortcut.

## [0.15.1] - 2026-10-17

### Fixed
- Made the life-total minus/plus controls easier to click, including in smaller opponent-board tiles, without enlarging the counters dropdown button.

## [0.15.0] - 2026-10-16

### Added
- Pressing **Start game** now automatically runs the opening turn-order d20 roll, animating every player's result on all connected screens and highlighting who goes first.
- Tied high rolls still reroll automatically; the selected highest roller starts the game.

## [0.14.2] - 2026-10-16

### Fixed
- Restored a clearly visible yellow outline around the active player's board in Sidebar and Grid layouts.

## [0.14.1] - 2026-10-16

### Fixed
- In Sidebar view, the commander-tax chip sits beside CMD instead of above the commander card, keeping the card from being pushed down.


## [0.14.0] - 2026-10-17

### Removed
- The "Opponents across the top" layout (▤). Only Sidebar and Grid remain. If you had Top selected you'll start in Sidebar. (A table with nobody else at it, such as Practice solo, still shows your board full width.)

## [0.13.1] - 2026-10-17

### Changed
- The Auto-Draw (**AD**) switch moved from the Library pile to the top bar, right beside Untap All and its auto-untap switch. It no longer covers the Graveyard.
- In the miniature strips (Grid and the opponent tiles) the hand fan now spreads across the free space between the hand and the piles instead of bunching up on the left.

## [0.13.0] - 2026-10-17

### Changed
- The hand and piles strip now looks like EDHPlay's: the board's background art runs behind it instead of a separate dark band, and the labels (HAND, LIB, GY, EXILE, CMD) are plain text rather than boxed pills. This applies to your own board, to another player's board when you view them, and in every layout. The strip still keeps its own space under the cards, so nothing is covered.
- Grid: your own quadrant is now a copy of the opponents' miniatures: life top-left, a small face-up hand fan bottom-left and small piles bottom-right, all drawn inside the board. Playing and dragging cards, tapping, the right-click menu, keyboard shortcuts, drawing from the Library, the AD switch, life and the ▾ menu all work from it.
- Top layout: cards can sit behind your hand and piles (like EDHPlay) instead of the board stopping above them, and a lifted hand card stays small so it doesn't cover its neighbours.
- Hovering a card in your hand shows the big preview in a fixed spot just above the hand instead of next to the mouse, so it never hides the other hand cards.

## [0.12.1] - 2026-10-17

### Changed
- Hovering an opponent's tile no longer greys it out or shows an eye in any layout. Clicking the tile still opens their board (the pointer just turns into a hand over it).
- The dark backing behind your hand and piles, and behind the hand/piles row in opponent tiles, is gone.
- Opponent tiles in the Top layout are no longer squashed: the top row is taller by default (about 47% of the screen), the hand and piles row in a tile is smaller, and boards keep at least ~3 rows of cards.

## [0.12.0] - 2026-10-17

### Added
- Opponents across the top (Top layout) now use the same simple miniature tiles as the Sidebar, with the greying eye on hover. Click a tile to view that board big underneath; your own YOU tile appears in the row so you can click back.
- In the Grid layout, click an opponent to view their board full size, and use **← My board** to come back.

### Changed
- Cards are bigger in Top and Grid: the board is auto-fitted to its area, so cards are as large as they fit (about 1.6x in Grid and 1.5x in Top at 1920x1000; miniature tiles about 1.5x). Zones and cards are spread or squeezed to fit, rows overlap a little when crowded, and your saved positions are never changed. Dragging cards (including giving one to a player) still lands exactly where you drop it.
- The hand and piles strip always keeps its own space under the board.

### Removed
- The Focus layout (◎): it behaved like Sidebar. If you had it selected you'll start in Sidebar, and the "Auto-focus" setting is gone.

## [0.11.0] - 2026-10-17

### Changed
- Opponent tiles in the Sidebar, Focus and Grid layouts are now simple, EDHPlay-style miniatures: a slim name bar, then a small copy of their board with their life and commander damage in the top-left corner and their hand (face-down, or face-up if revealed) and Library / Graveyard / Exile / Command in a strip along the bottom. The tall header with counters and the hand fan is gone.
- A miniature squishes the board vertically to fit its tile, so cards stay as large as possible (rows overlap a little when the board is tall).
- Hovering a tile greys it out and shows an eye; click anywhere on it to view that board big. The life +/- buttons still work without opening it.
- The right-hand column is wider (about a quarter of the screen), and your own YOU tile is slim while you look at your own board.

- Commander damage moved into the life menu (the ▾ under your life, like EDHPlay). It's grouped by player in that player's color, with each commander's damage and − / + buttons (you can change yours and the damage your commander deals). The colored chips beside the life total are gone; the ▾ shows ⚔ and the highest damage when there is any (red at 21). The menu floats above the board, so it is never cut off.

### Fixed
- Boards in the Top and Grid layouts shrank in 0.10.0 because space was reserved for the hand and piles strip. The reserved space now only applies to Sidebar and Focus, where it costs nothing, so Top and Grid boards are full size again.

## [0.10.0] - 2026-10-16

### Changed
- When you view another player's board (Sidebar, Focus or Grid), you now see their hand, Library, Graveyard, Exile and Command in the same bottom strip as your own. Their hand is shown as face-down card backs (face-up if they revealed it). Your own hand and piles are hidden until you click **YOU**. The floating zone bar at the top right of their board is gone.
- The bottom strip has its own reserved space on every board, so it never covers cards. Their Lands area can be hovered again, and your own board no longer hides cards under your hand.
- Right-click a card you own that another player controls (one you gave them) and choose **Take back** to get it straight back. They don't have to give it back; it goes to your battlefield and the log records it. Tokens you gave away can be taken back or returned too.
- New games start with a smaller Creatures / Planeswalkers area and bigger Lands and Artifacts / Enchantments areas. Saved layouts are left alone (☰ → Reset zones to adopt the new default).

## [0.9.1] - 2026-10-16

### Fixed
- Cards flickered on every action in Safari (Mac). The table was being redrawn from scratch each time, and Safari briefly shows re-created card images blank. Only the cards that actually changed are touched now, and card images no longer use lazy loading.

### Added
- ☰ → Connection details now also lists browser information (browser, screen size, view, image-loading and redraw timing) to help diagnose display problems. Copy it and send it along with a description.

## [0.9.0] - 2026-10-16

### Added
- Card backs and play-area backgrounds, take two: 12 painted card backs and 10 painted 16:9 backgrounds, picked under **Your look** on the opening screen. Your choice is saved in your browser and shared with the table.
- If a picture fails to load, the built-in card back and a plain dark board still show.

### Notes
- The artwork was generated with ChatGPT; the images were cropped and resized for the game (WebP). This replaces the code-drawn artwork that was rolled back in 0.8.1.

## [0.8.1] - 2026-10-16

### Removed
- The card-back and play-area-background picker from 0.8.0 is taken out again: the artwork was drawn in code and looked far worse than the preview. It will return when proper full-size artwork is ready. Games look exactly as in 0.7.5.

## [0.8.0] - 2026-10-16

### Added
- Added 15 selectable card backs, spanning red, blue, green, gold, purple, dragon, ocean, celestial, and necromancer themes.
- Added 10 selectable play-area backgrounds, including a dragon's lair, armored knight, nature vista, spellcasting mage, mage duel, necromancer's dominion, floating islands, forest, mountains, and arcane library.
- Appearance choices persist in the browser and are shared with other players so their table views show the selected card backs and backgrounds.
- Replaced the low-resolution atlases with 15 standalone 300×450 SVG card backs and 10 standalone 1920×1080 SVG play-area backgrounds that scale crisply at any display size.
- The chosen card-back design layers over the built-in back, leaving the emblem visible and preserving a fallback if custom artwork fails to load.

## [0.7.5] - 2026-10-15

### Fixed
- Reveal top card now publishes the actual current top card to the owner's Library and focused opponent view until that card leaves the top.
- The turn number now counts full rounds; a separate turn sequence protects against duplicate/late pass messages and keeps Auto-Draw/Auto-Untap running once per individual turn.
- Reaching zero or negative life prompts the player to concede; declining leaves their life unchanged and allows negative totals. Added a shared pre-game d20 roll to choose turn order and a Concede game menu option.
- Display settings use a responsive dialog width and max-height with more compact spacing.
- Focused opponent view includes their hand backs/revealed hand, Library (including a revealed top card), Graveyard, Exile, and Commander, in a bar at the top-right of their board.
- The top bar says "Round N" to match the log.

## [0.7.4] - 2026-10-15

### Fixed
- After an update, a normal refresh could run the new page with old cached game code, still showing the old version for up to 10 minutes (GitHub Pages caching). Every file link now carries the version (`?v=0.7.4`). If the page and code ever disagree, the game reloads itself once.

### Added
- If a new version goes live while the game is open, a notice offers to reload. The game carries on after the reload.
- `tools/bump-version.py X.Y.Z` sets the version in every place it's stored in one step.

## [0.7.3] - 2026-10-15

### Fixed
- In a hand of 7+ cards the second card couldn't be reached directly: the lifted first card covered it. The lifted card now follows the pointer's position across the hand, so every card is reachable in order.
- Hovering Library, Graveyard, Exile or Commander no longer lifts the pile over the AD switch; it just outlines the pile.

### Changed
- The Library, Graveyard, Exile and Commander piles are bigger: about 125px on a 1920-wide screen, up to 140px.

## [0.7.2] - 2026-10-15

### Changed
- Untap All, its auto-untap switch and Pass Turn moved to the top bar.
- The Draw button is gone: click your Library or press D to draw. The auto-draw switch is now a small **AD** switch beside LIB.
- Spacebar passes the turn instead of tapping the hovered card. Press T to tap.
- Copied cards are labelled **TOKEN COPY**.
- New players start in the Sidebar layout.

### Notes
- Prepared as a patch by ChatGPT and adapted on integration: the AD switch can't start a library-card drag, and the shortcut help mentions Space.

## [0.7.1] - 2026-10-14

### Fixed
- Raising Hand size also blew up the Library/Graveyard/Exile/Commander piles and squeezed the hand into a corner. The piles now have their own fixed size.
- The floating hand and piles have a soft dark backing, so zone outlines no longer show through behind them.

## [0.7.0] - 2026-10-14

### Changed
- Battlefield cards are about 40% bigger: the board is laid out about 12 cards across instead of 17. Older boards and saved layouts are converted automatically, and boards from players still on an older version are rescaled.
- Your hand, piles and Draw / Untap all / Pass turn float over the bottom of the battlefield instead of taking their own row, so the battlefield uses the full height. Hand size moved to ☰ → Display settings.
- Your name, life and commander damage sit in a small floating box at the top-right of your battlefield. Arrange zones and Tokens are in the ☰ menu.
- Untouched default zones stretch to fill the battlefield in every layout, and the cards in them keep their size.

### Added
- Sidebar and Focus layouts list every player, with your own board (YOU) first. Hover a board and click the eye to view it big, and click YOU to come back. This replaces the ⤢ / ⤡ buttons.

## [0.6.0] - 2026-10-14

### Added
- Drag any card from your battlefield, hand, graveyard, exile or another zone onto another player's battlefield to give them control of it. It lands where you drop it and still shows its owner.
- Magnifier: hold **V** and every card under a circle around the cursor is shown large, tiled as big as fits, on the other half of the screen. Set the circle size in ☰ → Display settings.
- Floating card preview next to the mouse pointer while hovering a card.

### Changed
- The right-hand preview and log column is gone, so the table uses the full width. The 📜 Log button slides the game log out from the right.
- Counters stack down the top-right corner of a card; power/toughness stays fixed in the bottom-right.
- Pass turn moved next to Draw and Untap all. Auto-draw and auto-untap now start off every game.
- Boards always fit the screen. The card-size slider from 0.5.0 is removed (the magnifier replaces it), so nothing scrolls.
- README rewritten for playing from the website; added this changelog and an MIT licence.

## [0.5.0] - 2026-10-14

### Added
- Card-size slider (80%–150%) in ☰ → Display settings. It only affects your own screen, and above 100% the battlefield scrolls so every card stays reachable.
- Focus view (◎), which gives the active player's battlefield the main area and can follow the turn automatically.
- Wider log sidebar and larger opponent names on very wide monitors (2500px+).

### Notes
- Prepared as a patch by ChatGPT and adapted on integration: the look at 100% is unchanged, and enlarged boards scroll instead of being cut off.

## [0.4.0] - 2026-10-14

### Added
- Online play through a Cloudflare relay (Worker + Durable Object), so games connect on networks that block direct browser-to-browser links. Falls back to direct PeerJS connections automatically.
- Invite links (`?join=CODE`) via the room-code button and ☰ → Copy invite link.
- Clear connection stages in the top bar, and ☰ → Connection details… for troubleshooting.
- Automated network tests (`tests/net-harness.html`, `tests/test_relay_protocol.py`) and design notes (`docs/NETWORKING.md`).

### Fixed
- Two players passing the turn at the same moment could skip a player.
- Actions made while offline were replayed late; they are now dropped after 20 seconds, with a notice.
- Repeated messages could be applied twice.
- A reloading host had to wait to reclaim its room.
- An older copy of the table could overwrite a newer one after a host reload.
- The same game open in two tabs made them kick each other off in a loop.

## [0.3.0] - 2026-10-14

### Added
- First version on GitHub and GitHub Pages.
- Optional LAN mode: `lan-server.py` with a terminal menu, a version shown as `vX (commit)`, and in-app updates from GitHub.
- Support for relay (TURN) servers, a longer connect timeout and clearer connection messages.

## [0.2.0] - 2026-10-13

### Added
- Free-form battlefield with movable zones that opponents see as you arranged them.
- Aura and Equipment attaching.
- Copy a card (marked COPY), counters and power/toughness menus, switch printing, and View information.
- Graveyard tools, the hand fan and hand-size slider, top, sidebar and grid views, commander-damage tags, and manual commander tax.

## [0.1.0] - 2026-10-13

### Added
- First playable build: paste-import decks from Moxfield or Archidekt (via Scryfall), 2–4 player rooms over PeerJS with self-healing reconnects, a searchable zone viewer, commander damage tracking and automatic tokens.

[0.20.5]: https://github.com/ccall1212/commander-table/compare/v0.20.4...v0.20.5
[0.20.4]: https://github.com/ccall1212/commander-table/compare/v0.20.3...v0.20.4
[0.20.3]: https://github.com/ccall1212/commander-table/compare/v0.19.1...v0.20.3
[0.19.1]: https://github.com/ccall1212/commander-table/compare/v0.19.0...v0.19.1
[0.19.0]: https://github.com/ccall1212/commander-table/compare/v0.18.2...v0.19.0
[0.18.2]: https://github.com/ccall1212/commander-table/compare/v0.18.1...v0.18.2
[0.18.1]: https://github.com/ccall1212/commander-table/compare/v0.17.1...v0.18.1
[0.17.1]: https://github.com/ccall1212/commander-table/compare/v0.17.0...v0.17.1
[0.17.0]: https://github.com/ccall1212/commander-table/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/ccall1212/commander-table/compare/v0.15.1...v0.16.0
[0.15.1]: https://github.com/ccall1212/commander-table/compare/v0.15.0...v0.15.1
[0.15.0]: https://github.com/ccall1212/commander-table/compare/v0.14.2...v0.15.0
[0.14.2]: https://github.com/ccall1212/commander-table/compare/v0.14.1...v0.14.2
[0.14.1]: https://github.com/ccall1212/commander-table/compare/v0.14.0...v0.14.1
[0.14.0]: https://github.com/ccall1212/commander-table/compare/v0.13.1...v0.14.0
[0.13.1]: https://github.com/ccall1212/commander-table/compare/v0.13.0...v0.13.1
[0.13.0]: https://github.com/ccall1212/commander-table/compare/v0.12.1...v0.13.0
[0.12.1]: https://github.com/ccall1212/commander-table/compare/v0.12.0...v0.12.1
[0.12.0]: https://github.com/ccall1212/commander-table/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/ccall1212/commander-table/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/ccall1212/commander-table/compare/v0.9.1...v0.10.0
[0.9.1]: https://github.com/ccall1212/commander-table/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/ccall1212/commander-table/compare/v0.8.1...v0.9.0
[0.8.1]: https://github.com/ccall1212/commander-table/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/ccall1212/commander-table/compare/v0.7.5...v0.8.0
[0.7.5]: https://github.com/ccall1212/commander-table/compare/v0.7.4...v0.7.5
[0.7.4]: https://github.com/ccall1212/commander-table/compare/v0.7.3...v0.7.4
[0.7.3]: https://github.com/ccall1212/commander-table/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/ccall1212/commander-table/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/ccall1212/commander-table/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/ccall1212/commander-table/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/ccall1212/commander-table/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/ccall1212/commander-table/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/ccall1212/commander-table/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/ccall1212/commander-table/releases/tag/v0.3.0

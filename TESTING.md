# Jumpstart steps 1 and 2 (v0.125.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to expect: nothing new on screen
These two steps only add the behind-the-scenes parts of the beginner area. The game should look and play exactly like the last release. Nothing in the game creates a Jumpstart deck yet, so you cannot see the new parts by hand.

Please just confirm:
1. The start screen loads and your decks look the same as before.
2. A Practice solo game with a Commander deck still starts at **40 life** with your commander in the Command zone.

## What was added
- **Step 1:** the list of 363 Jumpstart packs (`js/jumpstart.js`, open it in Notepad if you are curious). Card names only, no pictures or logos.
- **Step 2:** a saved deck can be marked "Jumpstart": 40 cards, no commander, **20 life**. Its tile reads "Jumpstart · 40 cards", the Deck Builder checks for 40 cards instead of Commander rules, and "Set as commander" is hidden for it.

## What was checked automatically
- Every pack has exactly 20 cards, any two packs make a 40-card deck, and all 1,854 card names exist on Scryfall.
- A Jumpstart deck in Practice solo starts at 20 life with no commander, and a new game puts it back to 20. A Commander deck still starts at 40.

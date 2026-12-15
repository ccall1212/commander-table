# Jumpstart pack list, step 1 (v0.124.2 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to expect: nothing new on screen
This step only adds the list of Jumpstart packs behind the scenes. The game does not use it yet, so it should look and play exactly like the last release. Please just confirm the game still opens and a Practice solo game still starts.

## If you are curious
Open `js/jumpstart.js` in Notepad. It has 363 packs (Jumpstart 2020, Jumpstart 2022 and Foundations Jumpstart). Each pack lists its theme, colors, how many of the 20 cards are lands, and the card names. There are no pictures and no logos.

## What was checked automatically
- Every one of the 363 packs has exactly 20 cards, and any two packs make a 40-card deck.
- All 1,854 different card names were looked up on Scryfall and every one was found.

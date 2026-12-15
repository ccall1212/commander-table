# Learn to play: starter decks, stand-in opponent, staged lesson and Jumpstart games (v0.125.0 test copy)

Extract the ZIP and double-click **index.html**. You need an internet connection (cards come from Scryfall).

## 1. The Learn area
1. On the **Play** tab press **Learn the game** (gold card). A "Learn to play" screen opens with five colors. Nothing is typed or picked first.
2. Press **White**. After a few seconds you are in a game as "Guest": 20 life, 7 cards (at least 3 lands and a cheap creature), no mulligan question, and a **Stand-in opponent** with 20 life at the right.
3. Close the game and check your **Saved decks** list on the start screen: the lesson deck must NOT be in it.

## 2. The lesson (four parts)
1. A blue tip card shows the seven turn steps (Untap, Upkeep, Draw, Main 1, Combat, Main 2, End) with the current one lit. The highlight ring is blue, not yellow.
2. Follow the tips. For "play a land" and "cast a creature" a see-through shadow of the card slides from your hand to the battlefield. Double-click the card (or drag it).
3. Look for the words: **Upkeep**, **Main 1**, **Combat**, **summoning sickness**, **vigilance**. Press **Skip this step** on one step and **Next** on the explanations.
4. After your turn passes, the stand-in takes a very short turn and it is yours again.
5. On turn three: tap your creature to attack, then aim an arrow (right-click the creature, **Send arrow to...**, or point at it and press **W**, then click the stand-in), then press **-** next to the stand-in's life.
6. At the end, "You know how to play!" has **Try a Jumpstart game** and **Keep playing**. Also try **Skip all tips** and unticking **Show the guided lesson** before picking a color.

## 3. Jumpstart game
1. **Build a Jumpstart deck** opens the picker on **Beginner picks** (10 packs). Check **All Foundations** and **Jumpstart 2022** still show all of them, and try the search.
2. Pick two packs (or **Pick for me**), then **Play vs the stand-in**: a 20-life game with at least 3 lands in the opening hand. Saved decks must still not contain it.
3. **Copy my code**, then paste it into **Pair code from a friend** and press **Use code**. **Host a game for a friend** should start hosting with that deck.

## 4. Other
- **Ignore, don't show this again** hides the card; the small line under the Play buttons brings it back.
- Open the page with `?join=ABCDE` on the end while you have no saved decks: **No deck yet? Use a starter deck** appears and adds the White deck.
- Your normal Commander decks still start at 40 life.

## Not in this copy
Avatar packs, a Preferences switch for the beginner card, and changes to the Practice solo button.

## Checked automatically
Unit tests (46 files) and browser tests with a stand-in for Scryfall: the Learn area, the whole lesson with real clicks, and the pack picker.

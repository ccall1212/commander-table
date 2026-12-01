# Color anthems and the Gods — v0.94.0 test copy

To check this copy, extract the ZIP and double-click **index.html**. A second player (another browser or private window) shows what others see.

1. **Iroas, God of Victory:** put it on the battlefield. It shows **no power/toughness and a "Not a creature" tag** while your devotion to red and white (the red and white mana symbols in the costs of your permanents, Iroas itself included) is below 7. Add red and white permanents until it reaches 7: Iroas becomes a creature with its 7/4. Remove some: it stops again. The other player's permanents never count. "Creatures you control have menace" still works.
2. **Crusade / Bad Moon:** put the card out with white and black creatures of both players (and a colorless one, for example an Eldrazi with Devoid). Only the right color gets +1/+1; a white-and-black creature counts for both.
3. A creature from a deck you imported long ago works too (it may take a moment to fetch its real color from Scryfall).
4. Check the game says **color**, never "colour".

## Assistant verification
- New unit test `test_colors_gods` (colors from real data, from the mana cost, tokens, face-down, double-faced; Crusade/Bad Moon/nonblack/colorless wordings; the Gods with devotion 2, 6, 7 and another player's published copy; a check that no file says "colour") and two-player Chromium test `test_colors_gods_browser` (Crusade by real color, Devoid colorless, an old card fetching its color from a pretend Scryfall, Iroas at devotion 6 and 7 on both screens). I also tried the real Scryfall Iroas, Crusade, Knight Exemplar and Grizzly Bears locally: Iroas shows "Not a creature", the white Knight Exemplar got +1/+1, the green Bears did not.
- Unit tests and the granted-abilities, granted-power, card-types, Coat of Arms, Humility/devotion, Spacecraft, given-card, exile-and-give, "for each" and statuses browser tests pass.
- **Not tested:** Gods from other sets in play (Theros Beyond Death gods use the same wording), cards that change color, Blood Moon.

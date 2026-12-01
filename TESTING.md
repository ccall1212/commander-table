# Choosing a type or color as a card enters — v0.95.0 test copy

To check this copy, extract the ZIP and double-click **index.html**. A second player (another browser or private window) shows what others see.

1. Play **Vanquisher's Banner** (or Obelisk of Urd, Adaptive Automaton, Metallic Mimic, Door of Destinies, Cavern of Souls). A window asks you to choose a creature type. Pick from the list of types in your deck or type another (spelled as on the cards) and press **Choose**. The card shows **Chosen: Elf** for both players, and your Elves get the Banner's +1/+1 (Obelisk gives +2/+2).
2. Right-click the card → **Chosen: Elf — change…** and pick another type: the bonus moves to the new type.
3. Play **Heraldic Banner** (choose a color): five color buttons; your creatures of that color get +1/+0. **Thran Portal** asks for a basic land type and becomes that type too.
4. **Decide later** closes the window without choosing; the card then does nothing until you choose from its right-click menu.
5. Adaptive Automaton and Metallic Mimic also count as the chosen type themselves.
6. Tell me if a card that says "choose…" does not ask, or asks for the wrong thing.

## Assistant verification
- New unit test `test_choice` (real wordings of what is asked, cleaning of a typed type, lines of Vanquisher's Banner, Obelisk of Urd, Heraldic Banner, Adaptive Automaton and Thran Portal, nothing before a choice, Changelings, another player's published copy, Cavern of Souls in Reminders) and two-player Chromium test `test_choice_browser` (the prompt with the deck's types, the tag for both players, changing it from the menu, a color, a land type, Decide later).
- Unit tests and the granted-abilities, granted-power, card-types, Coat of Arms, Humility/devotion, color/God, given-card, reminders and saved-data browser tests pass.
- **Not tested:** the real card pictures; Door of Destinies' charge counters, Cavern of Souls' counter protection and Metallic Mimic's extra counter are reminders only.

---

# God devotion fix — v0.95.1 test copy (this copy also contains the choice prompts above)

1. Play **Iroas, God of Victory** (or another God) with fewer red and white permanents than needed: it shows "Not a creature". Right-click it: **Count as a creature (devotion met)** shows what the game counted (for example "6 of seven"). Tick it: Iroas becomes a creature (7/4) for everyone; tick again to go back.
2. Add red and white permanents until the count reaches 7: Iroas becomes a creature by itself.
3. With a friend whose page is older than this one (not reloaded), their God should now stay a creature on your screen instead of "Not a creature".
4. If a God still looks wrong, tell me whose God it was (yours or an opponent's), whether everyone had reloaded the page, and what the **Count devotion…** dialog says for you.

Assistant verification: `test_colors_gods` (unit) covers a devotion that cannot be known and the manual flag; `test_colors_gods_browser` (two players) covers the menu item with the counted number, the toggle on both screens, and an older-version player (no mana costs published) whose God stays a creature on the other screen while it is not a creature on its owner's own screen. Unit tests and the choice, Humility/devotion and given-card browser tests pass. Not tested: Gods other than Iroas in play.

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

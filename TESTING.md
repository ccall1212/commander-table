# Devotion count, Humility, Urborg and Lord of Atlantis — v0.93.0 test copy

To check this copy, extract the ZIP and double-click **index.html**. A second player (another browser or private window) shows what others see.

1. **Count devotion…** (the table menu, under Tokens…): put a few coloured permanents on the battlefield, open it and check the five colour counts against the mana symbols in their costs (a hybrid symbol counts for both colours). Remove a permanent and press **Count again**.
2. **Humility:** put Humility and some creatures (also an opponent's) on the table. Every creature becomes a 1/1 (counters and other bonuses still add), their Flying/Trample/etc. icons disappear for both players; remove Humility and everything comes back.
3. **Urborg, Tomb of Yawgmoth:** every land on the table, yours and the opponent's, shows an extra **Swamp** type tag.
4. **Lord of Atlantis:** other Merfolk (all players') get +1/+1; the Lord itself and non-Merfolk do not. There is no islandwalk icon.
5. Tell me about any card that still looks wrong.

## Assistant verification
- New unit test `test_humility_lords` (Humility, Urborg, Lord of Atlantis and "until end of turn" lines left alone, plus another player's published copy) and two-player Chromium test `test_humility_devotion_browser` (all four features on both screens, Humility lifting, the devotion dialog and Count again).
- Unit tests and the granted-abilities, granted-power, card-types, Coat of Arms, "for each", Spacecraft and statuses browser tests pass.
- **Not tested:** the real card pictures; Blood Moon ("nonbasic lands are Mountains") and Opalescence are not covered; devotion for a double-faced permanent that costs mana on its back face.

# Coat of Arms — v0.92.5 test copy

To check this copy, extract the ZIP and double-click **index.html**. A second player (another browser or private window) shows what others see.

1. Put **Coat of Arms** and a few creatures on the table, some of them sharing creature types (for example an Elf Warrior, an Elf Druid and, for the other player, a Goblin Warrior). Each creature's P/T badge should be raised by 1/1 for each OTHER creature that shares at least one creature type with it, counting both players' creatures. Hover a badge to see "Includes +N/+N from Coat of Arms".
2. A creature that shares no type is unchanged; the Coat itself (not a creature) has no badge.
3. Move a creature to the graveyard: the numbers drop right away for everyone. A Changeling (or a creature set to All types) counts every creature that has a creature type.

## Assistant verification
- New unit test `test_coat_of_arms` (counts, Changeling, hand-added types, two Coats, another player's published copy) and two-player Chromium test `test_coat_of_arms_browser` (counts on both screens, a creature leaving, a Changeling). Unit tests and the grants, granted-power, "for each", step-tracker and Spacecraft browser tests pass.
- **Not tested:** the real Coat of Arms card picture; cards that say "share a creature type" in other wordings.
- Knight Exemplar: I checked it on the live site with the real Scryfall Knight Exemplar and Knight of the White Orchid: the Knight got +1/+1 and indestructible, a Grizzly Bears did not.

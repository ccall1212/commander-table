# With Great Power... — v0.95.2 test copy

To check this copy, extract the ZIP and double-click **index.html**. A second player (another browser or private window) shows what others see.

1. Put a creature (for example Odric, 3/3) on the battlefield and attach **With Great Power...** to it: it becomes **5/5** (+2/+2 for the one Aura attached, the Aura itself).
2. Attach **Lightning Greaves** (or any Equipment) to the same creature: **7/7**. Attach another Aura: **+2/+2** more. Unattach one: it goes down again.
3. An Equipment or Aura attached to a different creature does not count.
4. The other player sees the same numbers.

## Assistant verification
- New unit test `test_with_great_power` (real Scryfall wording; counts Aura and Equipment on the creature, not unattached or other creatures', another player's published copy; it fails on the previous version) and two-player Chromium test `test_with_great_power_browser` (3/3 → 5/5 → 7/7 → 9/10 with a second Aura's own bonus → 7/8 after removing the Equipment, on both screens).
- Unit tests and the granted-abilities, granted-power, "for each", Coat of Arms and Spacecraft browser tests pass.
- **Not tested:** the second sentence (damage dealt to you is dealt to the creature instead) is a reminder only.

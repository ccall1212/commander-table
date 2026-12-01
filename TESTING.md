# Station cards, Class levels and Horsemanship — v0.92.0 test copy

To check this copy, extract the ZIP and double-click **index.html**. A second player (another browser or private window) shows what others see.

**Spacecraft (try Inspirit, Flagship Vessel, or any Spacecraft in your deck)**
1. Put it on the battlefield. Along the bottom you see the parts (for Inspirit **1+** and **8+**) and **⚡0**. With 0 Charge counters your other artifacts are **not** hexproof or indestructible and it has no Flying or power/toughness badge.
2. Add Charge counters like any other counter (right-click → counters). **⚡** follows the number and each part lights up once it has enough. The combat trigger shows in Reminders from 1+.
3. At **8** Charge counters: your other artifacts get hexproof and indestructible, Inspirit gets Flying, and it becomes an artifact creature with its 5/5 and a Creature tag. Remove counters below 8: all of that goes away again.
4. Right-click it → **Station: add charge counters from a creature…**, pick a creature: the Spacecraft gets Charge counters equal to its power. It does **not** tap the creature; tap it yourself.
5. The parts themselves are not clickable.

**Classes**
6. Put a Class on the battlefield (for example Ninja Teen: "Creatures you control get +1/+0 and have menace" is Level 2). At level 1 nothing from level 2 applies; click level dot 2 and it starts (the menace icon appears on your creatures); click dot 1 and it stops.

**Horsemanship**
7. Right-click a creature → **Statuses & abilities…**: the new **Horsemanship** (horseshoe) is in the list.

## Assistant verification
- New unit test `test_station` with real Scryfall wordings (Inspirit, Galvanizing Sawship, Lumen-Class Frigate, Candela, Ninja Teen): parts and thresholds, grants only from the parts that are on (also for another player's published copy), Flying and creature type at the last part, reminders markers, tracker state, Class levels, Horsemanship.
- New two-player Chromium test `test_station_browser`: parts and count for both players; Station adds counters and does not tap; hexproof/indestructible for the other artifact, Flying, Creature tag and 5/5 only at 8 and gone when counters are removed; clicking a part changes nothing; a Class level changes menace for both players; Horsemanship icon.
- Unit tests and the grants, grants-power, statuses, step-tracker, reminders, counted-power and summoning-sickness browser tests pass.
- **Not tested:** the whole set of 64 Spacecraft in play; counted power/toughness written inside a Station part is not gated yet; Level up creatures are not covered.

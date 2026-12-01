# Click a creature to Station — v0.92.3 test copy

To check this copy, extract the ZIP and double-click **index.html**.

1. Put a Spacecraft (for example Inspirit, Flagship Vessel) and two or three creatures on your battlefield.
2. Right-click the Spacecraft → **Station: tap a creature…**. A list of your creatures appears, and a message says you can also click one on the table. The cursor turns into a crosshair and a creature is outlined when you point at it.
3. **Click a creature on the table**: it is tapped and the Spacecraft gets Charge counters equal to its power, same as picking from the list.
4. Click something that is not a creature you can tap (a land, an already-tapped creature, an opponent's card): a message appears and it keeps waiting. Press **Esc** (twice if the list is still open), right-click, or click an empty spot to stop.
5. Picking from the list still works.

## Assistant verification
- `test_station_browser` (two real players) now also checks: click mode after choosing Station (clicking the Ogre taps it and gives 5 Charge counters), a click on a non-creature keeps waiting and changes nothing, and Esc stops it. All earlier Spacecraft, Class and Horsemanship checks pass.
- Unit tests and the given-card, step-tracker, statuses and tab-alert browser tests pass.
- **Not tested:** touch, opponent cards clicked during the mode, the Grid layout by eye.

---

# Keywords printed last — v0.92.4 test copy (this copy also contains the click-to-Station change above)

1. Play **Hideous Taskmaster** (or another card whose keywords are printed in the last line, under its text). When it enters the battlefield it should show the **Trample** and **Haste** icons, and no summoning-sickness Zz (it has haste). There is no icon for Devoid or Annihilator, as you asked (Annihilator already shows in Reminders).
2. A card that already entered before this version does not get its icons retroactively: add them from right-click → Statuses & abilities…, or put it back and play it again.
3. A creature with "Flying" on its first line still gets Flying. **Level up creatures, Spacecraft and Classes** should *not* get an ability icon just for entering.

Assistant verification: `test_keywords` (unit) covers Hideous Taskmaster's wording, a keyword line in the middle of a card (not read) and Level up, Station and Class cards (not read); `test_auto_keywords_browser` (two real players) plays a Taskmaster-style card and sees Haste and Trample. Unit tests and the summoning-sickness, statuses, granted-abilities and Station browser tests pass. Not tested: every card with keywords last.

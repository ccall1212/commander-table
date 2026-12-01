# Given cards keep their automation; Station parts on the left — v0.92.2 test copy

To check this copy, extract the ZIP and double-click **index.html**. You need two players (a second browser or private window is fine).

1. Player A puts a Spacecraft (for example Inspirit, Flagship Vessel) on the battlefield and **gives control of it** to player B (right-click → give).
2. Player B should see the card's parts (**1+**, **8+**) in a column on the **left side** of the card, and right-click should offer **Station: tap a creature…**. Adding Charge counters (8) turns on the 8+ effects for B's own artifacts, exactly as for the owner.
3. Try the same with a **Saga** or a **Class** that one player gives to another: the chapter dots / level dots and their effects should now appear for the new controller too.
4. A Spacecraft that is a creature (8+ Charge counters) now shows the parts on the left, not over the 5/5.
5. Cards that were already given to you in an older game may take a moment: the game asks Scryfall once for their rules text and then fills it in.

## Assistant verification
- New two-player Chromium test `test_given_card_browser`: Dad gives a Spacecraft to Son; Son's copy has its rules text, shows the parts, offers the Station menu and gets the 8+ effects on his own artifact at 8 Charge counters (the test fails without the fix); a copy without its text fetches it from a pretend Scryfall and recovers.
- Station, step-tracker and exile-and-give browser tests and all unit tests pass. I looked at a screenshot of Inspirit at 8 Charge counters: the parts sit in the left column, clear of the 5/5.
- **Not tested:** the real Scryfall request for older given cards; copies made by board recovery or transfer (still trimmed on purpose, see the notes); cards given while an older version is open on the other side (they still send the trimmed copy, and Scryfall fills it in).

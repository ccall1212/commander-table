# Commander Table — Objectives

Open work and future ideas. Original objective numbers are kept so earlier discussions still make sense.

## Active and queued

### 76. Exile, and give to player — Built, awaiting Chris's test (v0.68.0)

Chris (2026-11-06): effects that exile an opponent's cards and let you play them (he exiled two cards from an opponent's deck and could play them, but the game had no way to give them to him, face down or up). Decision: the Forge way — the card goes into the receiving player's own exile, marked playable by them, face down when the effect says so (only the receiver can see it). Built: the **Library** right-click menu has **Exile, and give to…** / **Exile face down, and give to…** (player, then how many from the top), plus Search-library buttons per opponent, a "You may play this card from exile" line in the receiver's Reminders. Quick play is built too: playable graveyard/exile cards have a Play button and double-click in Reminders. Still an idea for later: a fuller "quick actions" list like Forge's (Play Commander, play from library) and an on-board marker for playable exile cards.

### 77. Printed abilities switch on automatically — Built, awaiting Chris's test (v0.69.0)

Chris (2026-11-06): abilities printed at the very start of a card (Vigilance on Kimarhri, Valiant Guardian) should be turned on automatically; Saga creatures like Summon: Ixion list theirs at the bottom. Built with a menu switch to turn it off.

### 79. Reminders: replacement effects and cost changes — Built, awaiting Chris's test (v0.71.0)

Chris (2026-11-06): Hardened Scales did not show up in Reminders ("kinda a big one"). Fixed by also listing "If … would … instead" effects, extra-trigger effects and cost changes. Chris will keep reporting cards that are still missing.

### 78. Reminders: missing keyword triggers — Shipped (v0.70.0)

Chris (2026-11-06): Gyre Sage's Evolve was not in Reminders. Fixed with a list of trigger-type keywords (Evolve, Exalted, Prowess, Battle cry, Annihilator, Extort, Persist, Undying, Afterlife, Cascade, Echo and more). Chris will report any cards still missing.

### 80. Step trackers for Sagas, Classes, Rooms and Battles — Built, awaiting Chris's test (v0.72.0)

Chris (2026-11-06): people made a custom "Saga" token to move up and down; wanted a visual cue for Sagas, Classes, Rooms and Battles with the next step shown as unlocked, automatic Saga counters (Tidus, Yuna's Guardian can move them away, so they stay real counters), and Saga reminders only for the current chapter. Built as numbered dots on the card, click to move, menu steps, automatic lore counter each turn, chapter-only Reminders.

### 81. Abilities granted by other cards — Phase 1 built, awaiting Chris's test (v0.73.0)

Chris (2026-11-06): Sphere Grid gives creatures with +1/+1 counters reach and trample; can this be automatic, and recreated for many cards? Phase 1 (built): simple "creatures you control [with a counter] have <icon abilities>" lines, shown as dotted-green granted icons for everyone, never saved. Not included (Phase 2 ideas, only if wanted): power/toughness anthems, "until end of turn" or targeted grants, abilities without an icon, opponents' creatures.

### 82. Granted abilities: Equipment/Auras, everyone, opponents — Built, awaiting Chris's test (v0.74.0)

Chris (2026-11-06): extend #81 to Equipment/Auras and "all creatures"/opponents effects. Built. Still not done (only if wanted): power/toughness bonuses (anthems and the +N/+N on Equipment/Auras), extra conditions (power N or greater, has flying, attacking).

### 83. Reminders sorted by the turn — Built, awaiting Chris's test (v0.75.0)

Chris (2026-11-06): sort Reminders so all "At the beginning of combat" lines are together, following the phases of a turn (upkeep at the top, main, combat, damage, main 2, end step). Built as headed sections in turn order, alike wording side by side.

### 84. Shroud ability and icon — Built, awaiting Chris's test (v0.76.0)

Chris (2026-11-07): add Shroud as an ability with an icon; Lightning Greaves ("Equipped creature has haste and shroud") was not working. Built: Shroud added (drawn icon: an eye with a slash) and works with printed-ability and granted-ability reading.

### 85. Shroud icon redesign and non-creature grants — Built, awaiting Chris's test (v0.77.0)

Chris (2026-11-07): Shroud icon should be a hooded figure; asked whether Shroud of Protection ("Other enchantments you control have shroud") works and whether it covers all enchantments. It did not; built support for enchantments, artifacts, lands, planeswalkers and permanents.

### 86. New-player help: pre-con decks and deck links — Built, awaiting Chris's test (v0.79.0)

Chris (2026-11-18): help new players start without hunting for a deck. Chosen: links to Moxfield and Archidekt under Your deck, and a **Choose a pre-con deck…** dropdown with **Surprise me**. A start-up pop-up was considered and skipped (too many pop-ups already, see #45). Chris first supplied twelve decklists, then asked for every Commander pre-con from 2016 on with **no duplicates**, grouped like "Final Fantasy: 2025". Built: 158 decks from MTGJSON (MIT license), 48 groups, exact duplicates (Collector's Edition versions and Commander Anthology / Commander Anthology II reprints) removed by comparing card lists, earliest release kept. Chris's twelve decks match the official lists. All 6,583 card names verified on the real Scryfall. `tools/build-precons.py` regenerates `js/precons.js` when new pre-cons come out; the MIT notice must stay in that file and in the guide's Credits. Open ideas: include older (pre-2016) decks, Secret Lair single decks are included (9 of them), other products (Brawl, Duel Decks) are not.

### 87. Summoning sickness icon — Built, awaiting Chris's test (v0.80.0)

Chris (2026-11-18): add summoning sickness to the table, as an icon in the statuses, if the research shows it is workable. Research (Comprehensive Rules of 2026-11-06, rule 302.6 and haste 702.10, plus a check of 6,064 distinct pre-con cards) found: sickness lasts until the controller's next turn begins; it applies to the permanent (Vehicles, animated lands) not just creatures; haste ignores it; a control change restarts it. Chosen design: advisory only (never blocks), a **Zz** status added when a creature or Vehicle enters or changes controller and cleared when its controller's next turn begins; the icon is hidden while tapped or hasty (printed, temporary, granted); lands never marked; manual tick/untick in Statuses & abilities. Defaults used where Chris did not choose: visible to everyone, no on/off setting. Not handled: extra turns (the game has none), one-turn "gains haste until end of turn" effects (use Temporary haste or untick), conditional haste, and "can attack as though it had haste" (no pre-con card uses it).

### 88. Keyword coverage in the Reminders panel and Zz on the card — Built, awaiting Chris's test (v0.81.0)

Chris (2026-11-18): the Zz should sit ON the card like Suspected and Prepared, and the reminders were missing some keywords (Retrace was his example), so read all the pre-cons and fill the gaps. Built: Zz drawn on the card; 52 pre-con cards gain a reminder (named-ability triggers with punctuation, bulleted Siege modes, Auras/Equipment that grant a trigger, Mobilize, Graft, Umbra armor, Daybound/Nightbound, Cumulative upkeep with a cost, Mayhem). Retrace already listed while the card is in the graveyard (checked); still to learn exactly what Chris saw.

### 89. Day / Night marker — Built, awaiting Chris's test (v0.82.0)

Chris (2026-11-18): werewolf decks need day and night. Decision: the player who plays the starting card keeps the marker and controls it, but everyone can see day or night. Built: the real Day // Night card (Midnight Hunt token, Day front and Night back; ☀ / ☾ buttons like the Saga dots flip it) started from the ☰ menu or from an offer when a Daybound/Nightbound card enters; a chip beside the round number shows the state to everyone while the marker exists; only the keeper can change or remove it; removing lets someone else start one. Also built: a quiet wolf howl (night) and rooster (day) when the card flips, from files Chris supplied, with a per-player off switch. Not built (ideas): a faint warm/cool board tint (Friend 2), spell counting to suggest the turn-start change.

### 90. Sideways cards shown upright — Built, awaiting Chris's test (v0.83.0)

Chris (2026-11-19): split cards (his friend played Wear // Tear) are "technically horizontal", so show them horizontal. Built: `js/orient.js` decides which pictures are printed sideways (Scryfall layout `split` except Aftermath, Rooms, a Battle's front; saved cards without a layout use a safe guess; the owner publishes an `hz` flag so other players agree). On the board they get the tapped turn the other way (tapping shows the plain picture), plus a landscape hover preview and magnifier. Not done: hand and pile thumbnails stay plain; Aftermath cards (half sideways) are left alone.

### 91. Lands that enter tapped are tapped automatically — Built, awaiting Chris's test (v0.84.0)

Chris (2026-11-19): lands that only say "This land enters tapped" should tap themselves, and the "…unless you control…" ones too; leave out the "you may reveal a card" ones. Built: `js/entertap.js` reads the land face's rules text; hooks into `insertCard` (not for Give/Return control). Handles always-tapped, slow/fast/battle/check lands, "N or more other <type>s", opponents count, opponents' land count, and Lair of the Hydra's backwards form; 296 pre-con land faces. Reveal, pay-life, "you may have it enter tapped" and Adventure lands (Zanarkand) are left alone. Ideas not built: the same for non-land permanents that enter tapped; an MDFC land played on its back face is judged by whichever face shows when it enters.

### 92. Automatic power/toughness and more granted abilities — Built, awaiting Chris's test (v0.85.0)

Chris (2026-11-19): look through the pre-cons for effects like Sphere Grid. Chosen: Auras/Equipment with extra clauses (and their +N/+N and base power/toughness, e.g. frogs, with counters on top), "with counters on them", creature-type variations, and the simple conditions on the card itself (during your turn, untapped, Lieutenant, counter thresholds). NOT done on purpose (manual): artifact counts, life totals, creature counts, equipped, attacking. Built in `js/grants.js` (new `pt`, `base`, `when`, `self` scope) and `effPT` in `js/app.js`; plain anthems added when Chris asked about "All elves get +1/+1". Added after Chris's testing: "loses flying" / "loses all abilities" hide icons (Colossus Hammer), "as long as equipped creature is legendary" (Champion's Helm), and fixed "enters with N counters" are added on entry (57 pre-con cards; X counters stay manual). Next idea from Chris: creature-type changes ("is a Frog", "all creatures are Spiders", changelings as an "All types" tag) — not built; "until end of turn" one-shot effects stay with the Temporary effects tool.

### 93. Power/toughness counted from the card's own text — Built, awaiting Chris's test (v0.86.0)

Chris (2026-11-19): Bronze Guardian-style cards ("power is equal to the number of artifacts you control") should work out their number automatically, as the BASE power/toughness (Equipment still adds), including graveyard, hand, opponents' and whole-board counts. Built in `js/cda.js`; the owner publishes the parsed spec as `cda` on the card definition. 53 of the 70 pre-con cards with such a line (mana value, colors, devotion, exile, the party and chosen-player counts stay manual). Order of precedence for the base: set by hand, then an Aura's base, then the count, then the printed number. Next: creature types (v0.87.0).

### 94. "Gets +N/+N for each …" cards — Built, awaiting Chris's test (v0.86.1)

Chris (2026-11-19): Moon-Vigil Adherents did nothing. Cause: only "equal to the number of …" was read in v0.86.0; "gets +1/+1 for each …" is a pump per count on top of the base. Added for the card itself and for Auras/Equipment (the page counts from the giver's side), plus new counts: counters on the card, Auras/Equipment attached to it, opponents you have, creatures with a counter. 36 of the 66 pre-con cards with such a line.

### 95. Card types and creature types change automatically — Built, awaiting Chris's test (v0.87.0)

Chris (2026-11-19): when a card turns something into a Frog or says "all creatures are also Spiders", show a type/status and use it; Changelings and shapeshifters need an "All types" tag, not every name. Built in `js/grants.js` (a first pass computes types before everything else, so "Elves you control", counts and P/T all see the new types; `types` on grants, `allTypes` on the working definition) and shown as `t:` word tags in `js/app.js`. 49 pre-con cards (26 Changelings). Manual: chosen type, copies, one-shot returns, until-end-of-turn animation, mana-value-dependent effects. Not built: types from effects that depend on other types (chains), "loses all creature types" for enchanted PLAYERS (Curse of Conformity).

### 96. Types row over the printed type line — Built, awaiting Chris's test (v0.87.1)

Chris (2026-11-19): the type tags should be a separate small "Types" area, like option B (over the printed type line), but never going off the card; they must get smaller as more are added. Built: `.ctypes` row (`typesRowHTML` and `fitTypeRows` in `js/app.js`): a first size from the number of letters, then measured after every redraw and shrunk until every word fits (at most two lines); "+N" beyond four. Chris: the text must always be visible. Option A (top-left under the title) was not built. Also added in the same version (v0.88.0): a **Types** section in Statuses & abilities to add types by hand (`tys` on the card: shared with other players, forgotten when the card leaves), counted like automatic types.

### 97. "During your turn, <card> and other Knights you control…" — Built, awaiting Chris's test (v0.88.1)

Chris (2026-11-19): Dion, Bahamut's Dominant did not give Knights flying. Cause: only "During your turn, <card> has …" (the card alone) was read. Now a leading "During your turn," applies to any grant the line contains (groups, bonuses), and a line starting with the card's own name plus "and …" gives the grant to the card too.

### Shipped recently (details in CHANGELOG.md)

- #96 Types row and add types by hand — v0.88.0.

- #95 Card types and creature types change automatically — v0.87.0.

- #94 "Gets +N/+N for each …" cards — v0.86.1.

- #93 Power/toughness counted from the card's own text — v0.86.0.

- #92 Automatic power/toughness, more granted abilities, loses-abilities and enters-with counters — v0.85.0.

- #91 Lands that enter tapped are tapped automatically — v0.84.0.

- #90 Sideways cards shown upright — v0.83.0.

- #89 Day / Night marker with sounds — v0.82.0.

- #88 Zz on the card and more reminders from the pre-cons — v0.81.0.

- #87 Summoning sickness icon and Take an extra turn — v0.80.0.

- #86 Pre-con decks (158, grouped, no duplicates) and links to Moxfield and Archidekt — v0.79.0.
- #48 All ten play-area backgrounds redrawn — v0.78.2.
- #84 Shroud ability and Lightning Greaves — v0.76.0.
- #83 Reminders sorted by the turn — v0.75.0.
- #82 Granted abilities: Equipment/Auras, everyone, opponents; owner names in color — v0.74.0; temporary effects end with their turn — v0.74.1.
- #81 Granted abilities, phase 1 (Sphere Grid etc.) — v0.73.0.
- #80 Step trackers for Sagas, Classes, Rooms, Battles; grouped menu — v0.72.0.
- #79 Reminders: replacement effects and cost changes — v0.71.0; word-tag clipping fix — v0.71.1.
- #77 Printed abilities switch on automatically — v0.69.0.
- #76 Exile, and give to player plus quick play from Reminders — v0.68.0.
- #73 Temporary effects until end of turn — v0.64.0 and v0.66.0.
- #74 Victory screen and death screens — v0.65.0.
- #75 Trigger reminders panel, including your graveyard/exile cards that work from there — v0.67.0.

### 18. Phone and tablet support — In progress

Touch support is labelled **Beta** in `README.md` and `docs/GUIDE.md` until it passes a real-device retest; remove those labels (and this note) when it does. Retest and improve Touch mode on real iPhone/iPad Safari: table height, bottom-edge hand dragging, card inspection/actions, group selection and menu scrolling. Check portrait/landscape and both layouts while preserving desktop controls.

[PR #69](https://github.com/ccall1212/commander-table/pull/69) awaits Chris’s iPhone retest. [Older v0.46.2 test ZIP](https://github.com/ccall1212/commander-table/archive/68a6341d2f9859783581af70f59df461ead05eee.zip) — predates current main and needs refreshing before being offered as a current copy.

### 5. Refine the Commander slam sound — Open refinement

Improve the Commander impact sound. Keep ordinary card placements softer and avoid replaying the effect when cards are repositioned.

### 45. Brief hotkey reminder — On the back burner

Show a small, dismissible reminder with a saved **Don’t show again** checkbox. Chris (2026-11-04) is putting this on the back burner: joining a game already shows many pop-ups and he does not want to add another. If it comes back, consider placing the reminder on the title screen instead of after entering a game. Respect custom shortcuts.

Include only: **T** tap/untap or Tokens over empty battlefield; **Space** pass; **R** In response; **D** draw; **G** graveyard; **E** exile; **C** copy; **Ctrl+Z / ⌘Z** Undo.

### 48. More distinctive backgrounds — All ten redone, awaiting Chris's test (v0.78.2 test copy)

Chris (2026-11-17): the stock backgrounds look too AI-made, with too much detail in walls, floors and rock. Redrawing the ten scenes one set at a time in a softer, less detailed style, keeping the same names and ids. All ten are in the v0.78.2 test copy. Seven arrived at 1024×572 and were enlarged to 1672×941 (Into Nature, Dragon's Lair, Necromancer's Dominion, Celestial Realm, Haunted Ruins, Tranquil Shores, Eldritch Horizon); higher-resolution versions can replace them. Knight's Vigil and Arcane Study are still fairly detailed.

Develop a small set of original background concepts and review the art direction with Chris before adding them. Keep cards readable and check both layouts.

## Road to 1.0

### 67. 1.0 readiness — In progress

Goal: version 1.0 means the game is safe to share beyond friends, and what players have saved keeps working. The game stays a rules-free sandbox, so rules automation is not a 1.0 requirement. Touch support stays labelled **Beta** at 1.0 (Chris's decision, 2026-10-29); #18 continues afterward.

**Done:** automatic checks on every pull request (v0.56.0); PeerJS bundled instead of loaded from a CDN (v0.56.0); Report a bug and Privacy links and a Privacy section in the guide (v0.56.0); license changed to PolyForm Noncommercial (docs); accessibility pass on dialogs, labels and landmarks, supported-browsers list and an Accessibility section in the guide (v0.56.1); room lock, ask-before-joining and blocking removed players by browser and name, with a real connection-drop ability so refused and removed people receive nothing (v0.57.0); the saved-data upgrade tests (14 releases, v0.3.0 to v0.57.0); and the sync code for moving decks between computers (relay in v0.59.0's release train via PR #97, browser side v0.60.0).

**Still to do (updated by Chris after v0.78.2):**
1. **Artwork.** The ten play-area backgrounds are done (redrawn in v0.78.2). Remaining: redo the 12 card backs in a less noisy style, the same way as the backgrounds, then glance at them for look-alikes of Wizards branding (two card backs were removed for this earlier) and do a quick read of Scryfall's API guidelines against how the game uses Scryfall. A professional opinion on the license is optional and not planned.
2. **Saved-data compatibility promise — decision pending.** The upgrade tests are published: 14 real releases (v0.3.0 to v0.57.0) are loaded into the current game by two tests (`tests/test_saved_data_upgrade.cjs`, automatic; and a real-browser one) and no upgrade problem was found. Still to decide with Chris: the compatibility promise for 1.0. Proposed: decks, backups and saved games made by any 1.x version keep opening in later 1.x versions; a change that would break that ships with a migration; the fixture tests enforce it. Gaps: the newest fixture is v0.57.0, and things saved since then (per-deck reminders, Saga/Class/Room steps, granted-ability switch-offs, temporary-effect turn stamps) have no fixture yet, so add one from a recent release; also not covered: uploaded custom images, hotkey and chat-panel preferences, and multiplayer (host or guest) saved games.

**Not part of 1.0 (Chris, after v0.78.2):**
- ~~Relay abuse protection~~ (rate limiting room codes and admin passphrase guesses): this is a friend-of-a-friend project, so revisit only if it grows.
- ~~Accessibility leftovers~~ (keyboard-only card use, nested buttons in the Deck Builder list, a manual contrast check over backgrounds): treated as later visual changes.

**Should have:** a short "relay is down" note for the owner and a known-limitations list in the guide.

**After 1.0:** relay abuse protection, accessibility leftovers, the automation ideas (#55, #58, #62–65), #4 and #45. New-player help (links to Moxfield and Archidekt, pre-con decks) is built (#86) and is not a 1.0 blocker.

## Paused and on hold

### 146. Guided tutorial and Jumpstart pack picker — On Hold

Remove the guided lesson and Jumpstart pack picker from the player menu for now. Keep starter-deck practice available. Resume this work when Chris asks.

### 9. Random decks and website imports — Paused

Archidekt/Moxfield random-deck and import work. Preserve [draft PR #11](https://github.com/ccall1212/commander-table/pull/11); resume only when Chris asks.

[Archived draft ZIP](https://github.com/ccall1212/commander-table/archive/a415ef5a9d13531a9c6b5877ab40adf84388c6dc.zip) — its separate test service is not deployed. [Investigation notes](PR-11-DECK-IMPORT-INVESTIGATION.md).

### 57. 100-card limit with a Whtz exception — On Hold

Limit decks to 100 cards unless **Whtz, the Bibliophile** is the commander. First decide whether the count includes commanders or means the Library itself, and whether oversized decks get a warning or are blocked from play.

### 59. Blocker relationships — On Hold

Let a defender connect a blocking card to an incoming attacker, redirecting the attacker’s arrow from the player to that blocker. Settle multiple blockers, changing/clearing blocks and how the attacked player stays identifiable. This is a visual aid; damage calculation is separate.

## Deferred display idea

### 4. Larger cards on big displays — Deferred

Explore roughly 15–20% larger battlefield cards on 2K displays without changing 1080p and smaller screens or crowding the board.

### 69. Several uploaded card backs and backgrounds — Not planned

Chris (2026-11-04): swapping in another image by uploading it again is easy enough, so keeping several uploads is not needed now. The game still keeps one uploaded card back and one uploaded background ("Your upload"). The sync size limit was already raised to 8 MB, so it would not block this if it ever comes back.

## Automation

**All items below are Deferred ideas.** Explore optional assistance with manual overrides; implementation has not started. No test ZIPs exist for these items.

Research reference: [Card-Forge/forge](https://github.com/Card-Forge/forge), especially its rules engine, mana abilities, cost payment and player choices.

### 55. Combat power and damage helper

Show incoming attack power while players choose blockers. Define attackers explicitly—tapping alone does not mean attacking. Accurate damage would need rules for trample, vigilance, first/double strike, prevention and damage assignment; consider a simpler incoming-power aid first.

### 58. Drag a card to target or attack

Dragging toward another player would target them, return the card to its original position and tap it, except with vigilance. Decide attack versus targeting, how vigilance is identified, and how intentional card transfers remain available.

### 62. Floating mana pool

Track white, blue, black, red, green and colorless mana with manual add/remove controls and Undo. Decide pool visibility and clearing at step/phase boundaries, including exceptions and accidental phase advances.

Keep generic costs distinct from colorless mana: Hero’s Blade’s **{2}** can use two red mana; **{C}** specifically requires colorless.

### 63. Configurable mana production

Support lands, mana creatures, artifacts and other permanents, including effects that grant creatures mana abilities. Let players edit output colors and amounts—for example, two green or normal mana plus an extra color.

For choices such as Rootbound Crag’s red/green output, explore a clean split-circle chooser inspired by Arena. Keep ordinary tapping separate from mana activation; define extra activation costs, cancellation and Undo.

### 64. Editable costs and explicit payment

When casting, show an editable cost, available floating mana and chosen payment. Allow activating more sources, then confirm or cancel. Inspecting a card should not trigger payment. Depends on #62 and #63.

- Support manual adjustments for reductions, commander tax, X and alternative costs; define which hybrid/Phyrexian costs are supported.
- Let players choose each payment combination. Wildgrowth Archaic’s **{2/G}{2/G}** can be paid as **GG**, **{2}+G** or **{4}**; do not automatically accept GG.
- Let players choose actual colors spent on generic costs because **converge** can make that choice matter. Define cancellation and Undo across the payment and card play.

### 65. Optional mana automation

After #62–#64, explore recognizing straightforward mana abilities and suggesting payments. Broader support must account for doubled/extra mana, granted abilities, spending restrictions and changing board effects.

Keep manual fallbacks and explicit payment confirmation. Full rules enforcement and automatic card-effect resolution would need separate scope.

## Layout ideas

### 70. Commander damage outside the ▾ menu — Idea only

Chris (2026-11-04): eventually bring commander damage back out of the life box's ▾ dropdown so it is visible on the board. Placement undecided; the life total now has its own space in each name bar (v0.58.1), which may leave room.

(The earlier idea #66, life points at the top middle of the board, was dropped: the name-bar life total from v0.58.1 solved the problem it was meant to fix.)

98. Chris (2026-11-19): double-clicked lands go to the next open space in the Lands area, never hidden behind the hand (v0.89.0, test copy). Chris also asked: lands that tap for the same mana stack (basics with basics first), overflow snaps onto alike lands without attaching. Still open: a better hover preview for stacked cards.

99. Chris (2026-11-19): small log of reconnects, and fewer false disconnects from background tabs (v0.90.0, test copy). v0.89.0 (land stacking, top to bottom) is published.

100. Chris (2026-11-19): lands should not jump in front of the pile when pointed at; flipped Exdeath should show Neo Exdeath's counted power (v0.90.1, test copy). v0.90.0 (connection log) is published.

101. Chris (2026-11-19): Evolution Witness in the graveyard wrongly listed as playable from the graveyard (v0.90.2, test copy). v0.90.1 is published.

102. Chris (2026-11-19): put the older Knight's Vigil background back (v0.90.3, test copy). v0.90.2 is published.

103. Chris (2026-11-19): after v0.90.3 the browser still showed the redrawn Knight's Vigil (cached same-name file); v0.90.4 loads it under a new address (test copy).

104. Chris (2026-11-19): use the sharper helmeted-knights picture he supplied for Knight's Vigil (v0.90.4, test copy).

105. Chris (2026-11-23): tab notifications for people playing slowly in the background: your turn, In response!, an arrow aimed at you (v0.91.0, test copy). v0.90.4 is published. Ideas not built: alerts for chat messages, a title countdown.

106. Chris (2026-11-30): the game disconnects and reconnects for about half a second every few minutes. A 12-minute test on the real relay reproduced it (code 1006 cuts, back in 0.5-0.9 s); v0.91.1 hides blips under 3 s (test copy). Also asked: a "Commander Table" web address (custom domain); needs the relay's allowed origins updated first and a plan for saved decks, which are stored per web address.

107. Chris (2026-11-30): a larger Start button in the middle of the screen once everyone is ready (v0.91.2, test copy). v0.91.1 (quiet connection blips) is published.

108. Chris (2026-12-01): Station cards (Spacecraft) with parts that need Charge counters, a station count, Class levels gated the same way, and the Horsemanship icon (v0.92.0, test copy). Decisions: parts are display only (Charge counters are ordinary counters); Station taps the chosen creature (Chris changed this to auto-tap after the first test copy). Known gap: counted power/toughness text inside a Station part is not gated yet. v0.91.2 is published.

109. Chris (2026-12-01): the Station count should be the plain Charge counter chip (no lightning bolt number); Station reported "not working" (the effects do work when Charge counters are added by hand; the Station menu item worked in my live-site check with the real Inspirit and Grizzly Bears, so I asked what he saw) (v0.92.1, test copy).

110. Chris (2026-12-01): a Spacecraft given to you did not offer Station: given cards arrived without rules text, which also hid Saga/Class/grant/reminder automation; fixed (rules text travels with the card; Scryfall recovers older ones). Also: Station parts moved to the left column (v0.92.2, test copy). v0.92.1 is published. Still slim on purpose: board recovery/transfer copies and the defs other players see; check later.

111. Chris (2026-12-01): after choosing Station, also allow clicking the creature on the table (v0.92.3, test copy). v0.92.2 is published.

112. Chris (2026-12-01): Hideous Taskmaster's Trample and Haste had no icons because its keyword line is printed last; keyword-only lines at the end of a card are now read, except on cards with parts (v0.92.4, test copy, includes v0.92.3). Not built, by his choice: icons for Annihilator and Devoid.

113. Chris (2026-12-01): Coat of Arms was not automated; now each creature gets +1/+1 per other creature sharing a creature type (v0.92.5, test copy). He also reported Knight Exemplar "not working": it works in my live-site check with real cards (the other Knight got +1/+1 and indestructible), so I asked what he saw. v0.92.4 is published.

114. Chris (2026-12-01): automate Humility, Urborg (each land is a Swamp) and the +1/+1 of lords with a walk ability (Lord of Atlantis); devotion as a manual count (v0.93.0, test copy). Still open from my list of confusing cards: choose-a-type cards (Door of Destinies, Vanquisher's Banner, Metallic Mimic, Cavern of Souls), color anthems (Crusade), Opalescence, one-shot Craterhoof/Overrun numbers, domain/party counts. v0.92.5 is published.

115. Chris (2026-12-02): the game should read card colors (color anthems) and automate the Gods' devotion (Iroas); always spell it "color" (v0.94.0, test copy). Next, agreed: "choose a color / creature type" prompts when such a card enters (dropdown of the deck's creature types plus typing, five color buttons), remembered on the card and shown as a tag, then Door of Destinies, Vanquisher's Banner, Metallic Mimic, Cavern of Souls and color-choosing lands. v0.93.0 is published.

116. Chris (2026-12-02): prompt when a card says choose a color / creature type / basic land type, remember it on the card, and apply "of the chosen type/color" lines (v0.95.0, test copy). Not automated: Door of Destinies' charge-counter bonus, Cavern of Souls' counter protection, Metallic Mimic's extra counter (reminders only), Painter's Servant (changes colors). v0.94.0 is published.

117. Chris (2026-12-02): Iroas stayed "Not a creature" with devotion above seven; likely cause: the other player's page was older and published no mana costs. Fixed: unknown devotion leaves the God a creature; manual "Count as a creature (devotion met)" on your own God (v0.95.1, test copy; includes v0.95.0 choices). Asked him which player owned the God and whether pages were reloaded.

118. Chris (2026-12-02): With Great Power... did not add +2/+2 per Aura and Equipment attached (it counted attachments on the Aura instead of the enchanted creature); fixed (v0.95.2, test copy). v0.95.1 is published.

119. Chris (2026-12-02): after the Moxgate comparison, build a more finished "official-looking" experience behind a Beta look that can be tested by ZIP before going live. First piece: the Preferences panel (Beta look switch, Animations Full/Minimal/Off, Full screen) (v0.96.0, test copy). Second piece, after Chris asked for a bolder, easier-to-navigate start page: Beta start screen hub with Play / Your look tabs (v0.97.0, test copy). Third piece, Chris liked the direction: the name box moved into the Play panel (steps 1 and 3 combined), the name saved as it is typed, and decks shown as commander-artwork tiles like Moxgate (v0.98.0, test copy). Fourth piece: rename decks from the start screen, the commander name no longer shown twice on a tile, and a detailed start screen design (crest, chosen background as backdrop, "You are playing" banner, color identity gems, corner flourishes) (v0.99.0, test copy). Fifth piece: pre-con picture gallery with commander art and search, and restyled Host / Join setup window, dialogs and color picker (v0.100.0, test copy). Sixth piece: Auto-Draw / Auto Untap All remembered, with "Don't ask again" (host: only the opening-hand rule; join: straight to the game) and matching Preferences switches (v0.101.0, test copy). Seventh piece: opening-hand window with movable cards and an opt-in Hand check hint, and the versus intro before the roll for first player (v0.102.0, test copy). Eighth piece (Chris's feedback): versus intro about four seconds, a redesigned twenty-sided-dice roll for first player, and notices moved from the bottom (over the hand, not closable) to the top left with a close button, for both looks (v0.103.0, test copy). Ninth piece (Chris's feedback): the versus sound removed (he did not like it); a 3D-tumbling dice attempt was rejected ("yuck") so the dice keep the v0.103.0 look, but the result now stays on screen longer (v0.104.0, test copy). Tenth piece: Chris chose to carry the Beta look into the game (same switch, no third view) with "more design, less noise" and a simpler top bar: icon buttons, Connected as a dot, Auto switches moved out of the top bar, engraved zone labels and gold frames (v0.105.0, test copy). Eleventh piece: Chris asked for commander portraits, a stronger active-player highlight, and a third view like Moxgate's table (opponents across the top, log on the right, piles including the commander under the log): the Stage view, built on the Sidebar rendering (v0.106.0, test copy). Twelfth piece (Chris's feedback on Stage): opponents' hand count and piles moved into their name bar so their tile is all battlefield, and commander damage shown as one portrait chip per commander instead of only the highest number (v0.107.0, test copy). Thirteenth piece (Chris's feedback): Stage opponent bars on one line with small pictures instead of words; my life moved off the battlefield into the right column in Stage; commander damage chips stacked two high (v0.108.0, test copy). Fourteenth piece (Chris found a gap): in Stage a revealed Library top card and revealed hand cards were not visible in the icon bar; the top card is now a small card in the bar with hover-to-read, and (his choice) a shown hand lights up and opens in a window when clicked, like the Graveyard and Exile (v0.109.0, test copy). Fifteenth piece: defeated players collapse (v0.110.0, test copy): a conceded player's tile is put away and shown as a ☠ chip in the top bar (click to peek, right-click for Restore to game), with a Preferences switch. The optional "Mark X as out?" prompt at 0 life / 21 commander damage was NOT built because Chris has not answered whether he wants it. Still next: deck builder redesign, then banners / log thumbnails / art-only view. Agreed order after it: versus intro + opening-hand window with a "Hand check" hint (movable cards), defeated players collapse (with optional "Mark X as out?" prompt, to be decided), start screen hub, deck builder redesign, then banners / log thumbnails / art-only view / labeled arrows; the attack animation and stack panel are optional and unsure.

120. Chris (2026-12-02): after v0.110.0 was published: make the dice roll pop-up in the game (🎲 Dice menu) fancier, and show the commander images for "Pick a random player" (v0.111.0, test copy): dice shaped like the real dice, a gold coin, and a roulette of commander tiles for the random player.

121. Chris (2026-12-02): the opening hand seemed to reload each time a player joined; he asked whether hands should wait until everyone has joined, or whether to add a waiting room. Cause found: the Beta opening-hand window was redrawn (with its deal animation) on every join or keep; the cards were never re-dealt. Fixed in v0.111.1 (test copy). A waiting room / dealing hands only when the host says so was offered as a separate, larger change; not built, waiting for his decision.

122. Chris (2026-12-02): dragging a card side to side in the opening-hand window did not show the card moving and then reset the whole hand. Cause: the deal animation kept overriding the dragged card's position; fixed in v0.111.2 (test copy), together with the redraw fix from #121.

123. Chris (2026-12-04): make the start-screen line "Gather your friends. Shuffle up. Play Commander." editable by him as admin. Built in v0.112.0 (test copy): a Start screen card on the Admin page saves it to the relay (same admin passphrase, stored in the room-directory Durable Object), every browser shows it and remembers it. Needs the relay (Cloudflare Worker) deployed with the new version before saving works; the page falls back to the built-in line until then.

124. Chris (2026-12-04): new branding. Main logo above "Commander Table" (Beta look), a new browser tab icon and phone home-screen icon from his own image files, and the same logo mark in the Admin header and desktop notifications; the tab-alert red dot now uses the new icon (v0.113.0, test copy). He also supplied an app-icon (380x250) and a 256 icon with crown that are used for the home-screen icon and small places; a web-app manifest was not built because it needs 192 and 512 pixel icons.

125. Chris (2026-12-04): also show one of the smaller logos in the game next to the room code. Done in v0.113.1 (test copy) with the 256 icon; the black corners of that picture go away when he supplies a transparent version.

126. Chris (2026-12-04): make the new (Beta) look the main look, with a Preferences switch back to the "Legacy view". Built in v0.114.0 (test copy): new look by default, Legacy view switch, one-time notice for returning players, no flash on load.

127. Chris (2026-12-04): make the victory page show the commander and some stats. Not built yet; needs a quick look at what stats he wants.

128. Chris (2026-12-04): changing my view on one browser slightly changed how opponents' boards looked on the other browsers. Fixed in v0.114.1 (test copy): Stage no longer re-measures and publishes a different board height.

129. Chris (2026-12-04): redesign the Victory screen to match the start screen, no statistics (the earlier stats idea, objective 127, is dropped), big commander portrait in the middle, host-only Start a new game plus Leave game. Built in v0.115.0 (test copy). Later idea: let players choose a different deck when starting a new game.

130. Chris (2026-12-04): turn the versus screen into the dice roll screen: portraits move together, then the dice roll. Built in v0.116.0 (test copy; builds on v0.115.0).

131. Chris (2026-12-04): use his supplied 3D d20 model for the dice. Built in v0.117.0 (test copy): real 3D d20 in the first-player roll and the 🎲 Dice pop-up (d20 only), in each player's color, landing on the rolled number, with the faded commander portrait behind it; flat dice kept for Minimal/Off animations and browsers without WebGL. After Chris said the numbers were too big (and then saw smudges from a first fix), the dice now use his second model set, whose numbers fit; the die lands square on and the rolled number is written out under it. Chris then found the numbers small and hard to read on light dice: they are now redrawn bigger, centered, dark ink on light dice.

132. Chris (2026-12-04): after v0.117.0 was published: after "Start a new game" the Reminders panel appeared on top of the "Keep this hand?" window; the Hand check should always be shown (no hide button); remove the "switch to Legacy view?" notice. Built in v0.117.1 (test copy).

133. Chris (2026-12-04): joining his own game from a second browser meant typing the code; make the Join box accept the pasted invite link (copied from the room code button) and pick the code out of it. Built in v0.118.0 (test copy).

134. Chris (2026-12-04): Dion, Bahamut's Dominant, when flipped, did not work as a Saga; make every card with a Saga on its flip side work, and chapters I and II give all creatures flying until end of turn. Built in v0.119.0 (test copy): the step tracker, first lore counter and chapter reminders follow the face that is showing; "each other creature you control gains <ability> until end of turn" chapters are carried out as temporary markers. The chapter's +1/+1 counters stay manual.

135. Chris (2026-12-09): let players choose a different deck when a new game starts. Built in v0.120.0 (test copy): **Change my deck…** in the Game & room menu before the game starts (dealt at once) and **Choose my deck** on the Victory screen (used at the next new game).

136. Chris (2026-12-11): researched adding bot opponents (like Moxgate, or using the Forge MTG engine, github.com/Card-Forge/forge). **Decision: not doing bots for now; keep growing the sandbox and make it easier and more convenient to use.** Why: Moxgate's bots are Forge's own AI running on rented servers in a rules-enforced mode (its manual "Casual" mode has no bots), so the same would mean a Java server to pay for and maintain, a GPL-3.0 licence to manage, and a game that enforces rules instead of staying a free-form sandbox. Forge cannot run inside a double-clicked `index.html`, and no project was found that attaches Forge's AI to a free-form table. AI-model bots play poorly and need each player's own API key. Moxgate's "100k players" claim could not be verified. Options kept on file in case this is revisited, cheapest first (effort and cost figures are estimates, not measurements): a solo practice helper (about 1 week, $0 to run), a deliberately simple scripted bot seat run by the host's browser (2 to 4 weeks, $0 beyond the relay), an AI-model advisor or bot using the player's own key (1 to 5 weeks more), Forge on a rented server bridged to the table (months, about $7 to $40 or more a month, and it would end the free-form sandbox for tables with bots; also needs Chris to lift the "no player-run server" rule). Ideas to make the game easier to start and use instead: one-click invite message, remembering the last deck and settings, rejoining after a refresh, and the open items already listed. Nothing built. **Update (2026-12-18): direction changed.** Chris now wants to EVENTUALLY reach automated 1v1 games against bots, while games with real people stay free-form exactly like the current Commander Table (no rules enforcement there). The bot table stays a separate, isolated mode, not added to the free-form table. No server is planned: the first step is the small browser-only scripted bot already in PR #185 (beginner packs only). Forge or a server remains an option only if this is revisited later.

137. Chris (2026-12-13): add a no-shuffle choice to Quick grab basic land, and a Scry X that lets you choose how many of the looked-at cards go to the bottom, and (2026-12-13, later) a To hand choice for Quick grab basic land. Built in v0.121.0 (test copy).

138. Chris (2026-12-13): after v0.121.0: Scry X should show the top and bottom cards in separate groups so cards do not have to be moved behind the others. Built in v0.122.0 (test copy; also **Surveil X…**, asked for 2026-12-13: Keep on top or Put in the graveyard, no bottom, as the surveil rules say).

139. Chris (2026-12-15): emoji reactions near the Chat button, a quick signal like In response! but showing over the reacting player's own side (angry, sad, happy, laugh, surprised, etc.). Built in v0.123.0 (test copy).

140. Chris (2026-12-15): a separate JumpStart-style area (his friend wants to get new people into the game; idea: Jumpstart packs, maybe avatar cards, to teach new players how to play). Not built; scope still to be agreed with Chris.

141. Chris (2026-12-15): in the Stage layout on a 14-inch laptop, an opponent with commander damage lost their Exile and Command chips (cut off at the edge of the tile). Fixed in v0.123.0 (test copy).

142. Chris (2026-12-16): emoji reactions should appear over the sender's board and follow it when views switch. Fixed in v0.123.1 (published).

143. Chris (2026-12-16): a Cascade option in the Library menu, because exiling by hand takes so long; for Sliver cascade and triple cascade he would rather players run it manually once per trigger. Built in v0.124.0 (test copy): Cascade… asks for the mana value, finds the first lower nonland card, cast it free or not, the rest to the bottom in random order, remembered mana value and an optional "Cascade again afterward" tick.

144. Chris (2026-12-16): Guardian Augmenter gave his commander the +2/+2 but not hexproof. Fixed in v0.124.1 (test copy): "Commanders you control have hexproof" was read as a creature type; it now means the player's commander.

145. Chris (2026-12-16): after v0.124.1's Guardian Augmenter fix, scan every card for other wordings the ability reader mistakes for creature types and fix them (except Attacking). Done in the same test copy of v0.124.1: Vehicles, Treasures, Clues, Food, Blood, Spacecraft, land types, Multicolored, Equipped, Enchanted, two groups sharing one ability, and Sigarda's "You". The scan (39,415 cards from Scryfall) is repeatable with the scripts that were used; Attacking stays unsupported because attackers are not tracked. "Historic creatures" (one card) is still read as a creature type.

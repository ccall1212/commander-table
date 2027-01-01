# How the Jumpstart table moves

[Watch a duel in motion](screenshots/jumpstart-effects.webp) · [Try the table](JUMPSTART-GUIDE.md#play-against-the-computer)

A beginner should be able to follow one play from payment to outcome. Try watching two lands light up, a creature enter, an attacker connect and both creatures break apart. The log and card explanations keep that information available after the motion ends.

## What five digital card games teach us

This comparison uses the studios’ design notes and product documentation. The games were selected for the different design problems they solve. The last column gives our design choices for Jumpstart.

| Game | What stands out | How we used it |
| --- | --- | --- |
| Hearthstone | The artists use effects to convey game information and give different groups a recognizable visual identity. The sound team times cues to predictable interactions such as putting down a card. [Blizzard on visual effects](https://news.blizzard.com/en-us/article/22552047/developer-insights-the-art-behind-the-science) · [Blizzard on sound](https://news.blizzard.com/en-us/article/23964694/inside-battle-net-meet-the-sound-team-behind-hearthstones-harmonic-design) | Let the card lift, travel and settle. Give each color its own outline and put sounds on specific actions. Keep the shapes and audio original. |
| Magic Arena | The battlefield team reviews its effects for anything that draws attention away from play. [Wizards’ battlefield design process](https://magic.wizards.com/en/news/mtg-arena/making-the-april-fools-battlefield-and-other-battlefields) | Keep the familiar playmats. Put the light at the source and destination. Leave the phase controls, card inspection and guide available. |
| Legends of Runeterra | Riot added four animation speed options in response to player requests. [Riot’s patch 5.10 notes](https://playruneterra.com/en-sg/news/game-updates/patch-5-10-notes/) | Separate animation speed from coaching. A first-time player can keep the full explanation and shorten the effects, or turn motion off. |
| Marvel Snap | Chains of card triggers can run long enough that the game skips ahead to the outcome. [Second Dinner’s January 2023 update](https://marvelsnap.com/patch-notes-january-10-2023/) | Group simultaneous damage by target. Let a new decision interrupt playback immediately. Limit how many detailed shatters run at once. |
| Pokémon TCG Pocket | Its immersive cards draw attention into the illustration. [Pokémon TCG Pocket overview](https://tcgpocket.pokemon.com/en-gb/) | Let the player linger over a pack or inspect a face. A sheen follows the hover, then the card preview gives the artwork and rules more room. |

## Reading a computer duel

| Moment | What to watch for |
| --- | --- |
| Opening hand | The seven cards turn from their backs to their faces. Only the computer’s sleeves are visible. |
| Paying for a spell | The lands selected by automatic payment turn sideways. Trails run from those sources toward the play. |
| Entering play | White uses gold rays, blue uses curls, black uses violet thorns, red uses sparks and green uses leaves. The letters and rules text remain visible cues. |
| Creature abilities | [Wings flap and a skull glows](screenshots/jumpstart-abilities.webp) when a creature with the corresponding ability enters a duel, attacks or blocks. A newly granted ability also lights up. Hover or tap a badge to explore its rule. |
| Combat | The attacking card draws back, then lunges. A numbered burst marks damage. First strike and regular damage have separate beats. Each life badge changes as damage lands or life reaches that player. |
| Flying | The card lifts off, banks toward the first creature it hits or the defending player, then returns. Two blue wings, a moving shadow and feather trails trace its path. |
| Deathtouch | A green splash and skull appear on a creature that takes damage from the attacker or blocker with Deathtouch. The effect never adds poison counters. |
| Trample | The last blocker assigned damage is the starting point for the amber trail. Its label shows the excess for that strike. If every blocker has left, the trail starts at the attacker. |
| Haste | A bolt traces a fiery trail from the hand as the creature enters and toward the target as it attacks. |
| Lifelink | A pink heart carries the amount to the controller’s life total. Add together damage split across targets in the same step. A dying creature can still gain its controller life. |
| First strike | One gold slash lands before regular combat damage. If it kills an ordinary blocker, the blocker deals no damage. |
| Double strike | The gold strike can be followed by a blue slash in the other direction. Each hit gets its own number. A missed second hit has no animation. |
| Vigilance | A gold shield appears over the untapped attacker. |
| Menace | Violet claws flank the attacking creature. Compare one blocker with two in the guide. |
| Reach | A teal arrow rises from the blocker to meet a flying attack. |
| Flash | Lightning marks the creature arriving or the target of the Aura. |
| A creature dies | Bright cracks split its face into irregular pieces. Each piece keeps its portion of the art and type, turns in depth and falls away. A surviving creature waits before moving into the empty space. |
| A creature changes zones | Exile moves the intact card to the exile pile. Returning a card to hand keeps it whole. Check the log for the precise cause of a move. |
| End of game | A short result banner clears on its own. The outcome and rematch button stay on the table. |

### Motion, sound and scope

Open **☰ → Animation speed** during a computer duel. **Full** gives a draw about 445 ms and a play about 395 ms. **Quick** uses 56% of the playback time with fewer particles. **Off** skips the action effects. A device request for reduced motion takes precedence. **Sound effects** is a separate opt-in switch that uses locally synthesized effects for paper, impact and breaking. There is no music or external audio download.

[Watch Flying, Deathtouch and Trample](screenshots/jumpstart-combat-motion.webp) or [see the other eight abilities](screenshots/jumpstart-keyword-effects.webp). The engine reports each cast and each hit as it resolves. This preserves temporary abilities and separate damage steps even when creatures die or the turn ends. The visible life total changes at impact. Undo interrupts the animation immediately.

[Watch a two-player combat](screenshots/jumpstart-multiplayer.webp). In a two-player Jumpstart game, the host checks the public attacker and blocker choices. Both players calculate the same damage steps and draw the same ordered cues at local screen positions. Captions identify each exchange and projected life change. Full combat playback allows more time per attack than a normal cast. The animation can end early on either device. Each player separately chooses whether to apply the result.

The same illustrated icons appear on the compact face, in the larger reader and during combat. Deterministic particles include feathers, venom bubbles, hearts, sparks and shards. One canvas draws the scene. The effects never consume the shuffler’s random numbers.

On the full table, **Jumpstart guide → Try combat** offers three choices for each of 11 abilities. The practice strip starts at 20 life each time. The table leaves real combat assignments to the players.

The manual Jumpstart table already animates drawing. It adds cues for visible arrivals, tapping and life changes, and checks the public graveyard before breaking a visible battlefield card. Because players move cards by hand, this table can identify a graveyard move but cannot distinguish destruction from sacrifice. Face-down cards stay private. Missing targets, cards outside the view and large groups may receive simpler effects or none. The new shared combat messages apply only to Jumpstart. Commander gameplay and shared animation preferences are unchanged.

### How to judge a playtest

Ask a new player which lands paid, which creature blocked, and whether the card went to hand, exile or the graveyard. Then turn off effects and check that the guide and game log are enough to answer the same questions. A useful effect makes it easier to answer without delaying the next choice.

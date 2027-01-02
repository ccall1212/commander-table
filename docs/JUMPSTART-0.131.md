# Jumpstart 0.131.1 • What changed

[Two-player setup](JUMPSTART-GUIDE.md#play-together) · [Computer duel](JUMPSTART-GUIDE.md#play-against-the-computer) · [Try this build](../JUMPSTART-TESTING.md) · [Balance report](JUMPSTART-BALANCE.md)

## New in 0.131.1

- Choose **Play Jumpstart** on the Commander Table homepage to open the separate Jumpstart lobby. The same link stays available after you hide the beginner card.
- Match the symbols on spells to the lands that produce their mana. Jumpstart uses the same locally stored icons in computer games and multiplayer, including a skull for black mana.
- Open **i** and hover over, focus or tap the mana cost. The key explains the symbols, shows each basic land and walks through how to pay the selected card’s cost.

## Separate launch and saves

- Open **jumpstart.html** for the lesson, pack picker and multiplayer. Choose **Play computer** there or open **duel.html** directly.
- Jumpstart keeps its own player name, decks, table, preferences and recovery data. Existing computer duels still use their dedicated save keys.
- Five-character Jumpstart room codes now start with the letter **I**. Both players should use this build.
- [Check how Jumpstart stays separate](JUMPSTART-ISOLATION.md).

## Cards and artwork

[![Read Midnight Assassin on the multiplayer table](screenshots/jumpstart-reader.jpg)](screenshots/jumpstart-reader.jpg)

- The computer and multiplayer Jumpstart tables now share a compact card design. Each face has a color frame, name, cost, illustration, type and room for a spell reminder or stats.
- Ability icons share one row with power and toughness. **Creature** stays visible on cards with multiple abilities. Midnight Assassin shows both the blue wings and the green skull.
- The [computer pack picker](screenshots/jumpstart-computer.jpg) and computer duels now show each card’s MTG illustration from Scryfall by default. The included scenery covers offline play and unavailable images. Reconnecting restores the illustrations without interrupting your turn.
- Select **i** for a larger illustration, complete type, labeled Power and Toughness and a separate explanation for each supported ability. The reader works on an opponent’s public creatures too. Select **Printed card** in multiplayer to check the original wording when an image is available.
- Hover over a keyword, focus it with the keyboard or tap to pin its rule. Open a linked word to go deeper. Escape returns one level. Gained abilities have a dashed border.
- Hovering over a spell in a computer duel highlights the lands that would pay for it. On narrow screens, use **i** so a floating preview never covers the card you want to select.

[Computer duel with individual illustrations](screenshots/jumpstart-card.jpg) · [Phone-sized reading view](screenshots/jumpstart-mobile-reader.jpg) · [Multiple abilities](screenshots/jumpstart-keywords.jpg)

## Shared combat with a friend

[![Five numbered attacks and damage steps in multiplayer Jumpstart](screenshots/jumpstart-multiplayer.webp)](screenshots/jumpstart-multiplayer.webp)

- Two players running this build can use **Choose attackers** on the active player’s turn. Pick creatures on the table or from the row of names. Confirm with **Attack with…**.
- The defender selects each attacker and its blockers, then chooses **Confirm blocks** or **No blocks**. The table explains common restrictions, including summoning sickness, tapped creatures, Flying, Reach and Menace.
- Both players see who blocks whom, projected life totals and which creatures would die. Either can return to **Change blocks**. Resolve tricks and correct stats before confirming.
- **Show combat** plays the agreed attacks on both screens. Numbered captions follow one exchange at a time. The calculation still treats damage within each damage step as simultaneous. The host checks the choices against public cards. Hidden hands and face-down cards stay private.
- Both players see the same order and amounts, even across different layouts. Each browser draws at its own card positions. Network delay, **Skip animation** and local motion preferences can change playback timing.
- Each player chooses **Apply mine** for their own life, attackers and fallen creatures, or **Handle manually**. One Undo reverses that player’s application. Other spells, triggers, earlier marked damage and unusual card interactions remain player-managed. You can also play the entire game by hand.

[Choose blockers](screenshots/jumpstart-blocks.jpg) · [Review projected damage](screenshots/jumpstart-review.jpg)

## Eleven abilities in motion

Each ability has its own illustrated icon and particles. Open **Jumpstart guide → Try combat** on the full table for three decisions per ability, 33 in total. The examples leave your game untouched.

- **Flying** lifts the card on wings and leaves a trail of feathers.
- **Reach** raises a teal arrow to intercept a flyer.
- **Deathtouch** marks a damaged creature with a green skull and bubbles. It adds no poison counters.
- **Trample** carries excess damage past blockers to the defending player.
- **Lifelink** returns the amount gained to the creature’s controller, even when that creature dies.
- **First strike** gets an early gold slash. A creature killed in this step loses its regular hit.
- **Double strike** gets a second, blue slash when it can still deal damage.
- **Haste** leaves a fiery trail on arrival and attack.
- **Vigilance** shows a shield and leaves the attacker untapped.
- **Menace** shows a horned mask and requires at least two blockers if blocked.
- **Flash** marks a creature arriving with a burst of light.

[Watch Flying, Deathtouch and Trample](screenshots/jumpstart-combat-motion.webp) · [Watch the other eight](screenshots/jumpstart-keyword-effects.webp) · [See the design review](JUMPSTART-EFFECTS.md)

## Computer opponent and controls

- Open **duel.html** directly or bring two selected teaching packs and a help level over from **Play Jumpstart**. The game needs no account, server or installation.
- Choose **Same as yours**, a suggested opponent or a surprise matchup. The ten teaching packs make 45 distinct decks of 40 cards. Both sides start at 20 life with a prepared opening hand.
- **Guided moves** suggests a legal play. **Light hints** gives reminders. **Free play** leaves choices to you. Switch during the game.
- The computer takes its turns, plays lands, pays costs, casts spells, chooses targets, attacks and blocks. Practice games simplify timing and responses. [Read the practice rules](JUMPSTART-GUIDE.md#play-against-the-computer).
- Click or drag to play and block. Inspect legal actions, targets, available mana and a damage forecast. Guided blocking now considers lethal damage across multiple attackers.
- Switch among Sidebar, Grid and Stage. Hide your hand, change the playmat or card backs and check the game log. Computer table preferences stay separate.
- Undo up to 25 decisions in a session. Resume an unfinished game in the same browser when local storage is available. Play again with the same decks.
- The deal, mana payment, casting, attacks, damage and life changes have visible cues. Fallen cards break into shards of their own faces. Returning or exiling a card leaves it intact.
- Choose **Full**, **Quick** or **Off** for computer duel motion and opt into sound effects. Both Jumpstart tables respect reduced motion.

## Teaching pack changes

Seven lists changed. Midnight Fangs, Fire Rush and Canopy Patrol kept their cards. Each pack still has eight lands, nine creatures and three other spells.

| Pack | Removed | Added |
| --- | --- | --- |
| Dawn Watch | Savannah Lions, Angel of Mercy | Trained Caracal, Siege Mastodon |
| Duelists | Elite Vanguard, Stormfront Pegasus, Nightguard Patrol | Trained Caracal, Alpine Watchdog, Skyhunter Prowler |
| Cloud Wings | Merfolk of the Pearl Trident, Coral Eel, Maritime Guard, Blind Phantasm, Divination | Network Disruptor, Malcator's Watcher, Welkin Tern, Frost Trickster, Drag Under |
| Shifting Tides | Network Disruptor, Maritime Guard, Wind Drake, Armored Cancrix, Leap, Disperse | Triton Shorestalker, Malcator's Watcher, Cloudkin Seer, Wind Strider, Unsummon, One With the Wind |
| Venom | Shambling Ghoul, Alley Strangler | Dune Beetle, Gloomhunter |
| Ridge Raiders | Goblin Assailant | Goblin Piker |
| Stampede | Greenwood Sentinel, Hitchclaw Recluse | Thornweald Archer, Nessian Courser |

In the [24,300-game simulation](JUMPSTART-BALANCE.md#offline-matchups), pack averages ranged from 48.0% to 52.8%. Individual decks ranged from 44.6% to 56.0%. Real players and particular matchups can produce different results. For the closest comparison, start with the same list on both sides.

The new cards and combat controls apply to Jumpstart. Commander gameplay is unchanged.

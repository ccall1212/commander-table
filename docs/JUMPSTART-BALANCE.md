# Picking a first Jumpstart match

For the closest match, **both players pick Dawn Watch and Canopy Patrol**. Shuffle separately, play a game, then switch who goes first. Try attacking with Skyhunter Prowler. Which creatures can block it? Can it still block on the next turn?

For different decks, try **Dawn Watch + Fire Rush** against **Midnight Fangs + Stampede**. Both sides get a mix of fast attackers, larger creatures and ways to stop flyers. Swap decks after the game to try the other side.

These are original teaching lists built from real Magic cards. They borrow the idea of two fixed halves per color from [Wizards’ account of the Foundations Beginner Box](https://magic.wizards.com/en/news/making-magic/starting-with-a-good-foundations-part-2). The retail Jumpstart lists have their own card mixes. The numbers below apply only to these ten teaching halves.

## What each half teaches

| Color | Half | Try this during combat | Creatures that can block flyers |
| --- | --- | --- | ---: |
| White | Dawn Watch | Attack with vigilance and stay ready to block. | 2 |
| White | Duelists | Compare first strike with double strike. | 2 |
| Blue | Cloud Wings | Decide whether to attack or save a flyer to block. | 8 |
| Blue | Shifting Tides | Tap a blocker before attacking. | 5 |
| Black | Midnight Fangs | Track damage and life gained with lifelink. | 2 |
| Black | Venom | Block a large attacker with a small creature with deathtouch. | 2 |
| Red | Fire Rush | Attack immediately with haste. | 2 |
| Red | Ridge Raiders | Count how many blockers menace requires. | 2 |
| Green | Canopy Patrol | Use reach to block a flyer. | 3 |
| Green | Stampede | Work out how much trample damage gets through. | 2 |

## How the lists compare

Pick any two different halves. All 45 combinations make a 40-card deck with the same costs.

- **16 lands** include 14 basics and two Thriving lands. A Thriving land enters tapped. In a two-color deck, choose the deck’s other color as it enters so it can produce either color on later turns.
- **18 creatures** include two costing one mana, six costing two, six costing three, two costing four and two costing five. Each has at least one power.
- **Six other spells** include two each at one, two and three mana. Four can stop or slow an opposing creature. The other two help in combat or give you more cards.

Every spell needs only one mana of a specific color. Green gets larger creatures but needs a creature in play to deal damage with its spells. Blue trades size for flying and the ability to delay blockers. Across nine creatures per half, printed power totals 16–23 and toughness totals 15–23. Those totals leave out bonuses and abilities such as double strike.

## Offline matchups

The most direct comparison is still the **Same as yours** option. It puts the same 40 cards on both sides. The human always goes first in practice games.

To compare different decks, we ran 24,300 seeded games using the [offline simulator](../tools/compare-duels.cjs). Each of the 45 decks faced all 45 decks, including itself, 12 times in each seat. The first seat followed the suggested moves and the second used the computer's strategy. The two strategies make different block and timing decisions. A win scores one point and a draw scores half a point.

These scores include the correction to guided blocking against multiple attackers. The first test exposed a gap between blue and white. We adjusted the lists and improved how the computer and the guide handle first strike. Cloud Wings now has more flyers and a way to draw after returning a creature to hand. Shifting Tides can put One With the Wind on Triton Shorestalker. Duelists keeps its first strike and double strike lesson while reducing the number of early attackers with evasion.

| Teaching pack | Score across all partners and opponents |
| --- | ---: |
| Dawn Watch | 51.8% |
| Duelists | 52.8% |
| Cloud Wings | 48.0% |
| Shifting Tides | 48.0% |
| Midnight Fangs | 48.8% |
| Venom | 50.2% |
| Fire Rush | 49.9% |
| Ridge Raiders | 51.2% |
| Canopy Patrol | 49.6% |
| Stampede | 49.6% |

These are averages over 9,720 appearances per pack. The 45 complete decks ranged from 44.6% to 56.0% over 1,080 appearances each. The guided seat scored 50.9% overall. This measures the two automated strategies with prepared opening hands and simplified timing. Individual matchups and human results can differ substantially. Run `node tools/compare-duels.cjs 12` from the project root to print all scores.

## How often can I play a creature early?

| Starting with seven cards and going first | Five one-color decks | Forty two-color decks |
| --- | ---: | ---: |
| Opening hand has two to four lands | 79.03% | 79.03% |
| Can cast a creature by the end of turn two | 81.63% | 76.91% |

The [deck check](../tests/test_teaching_packs.cjs) counts possible draws across all 45 decks. It assumes a random shuffle, no mulligan, no draw on turn one and no extra cards from spells. It checks the available colors and whether a Thriving land was in the opening hand in time to play it on turn one. Each deck in a column has the same chances. Run `node tests/test_teaching_packs.cjs` to repeat the check.

**Match the number of colors** if you want both decks to start equally reliably. These percentages measure opening consistency. Win rates still need games with real players. A fast start, a well-timed trick or a flyer facing a deck with few aerial blockers can swing a match. To compare different lists, play each deck going first and second, then swap decks and repeat.

## Where the lessons come from

The two-pack format follows the [Jumpstart overview from Wizards](https://magic.wizards.com/en/products/jumpstart). The [Foundations Beginner Box lists](https://magic.wizards.com/en/news/feature/foundations-beginner-box-contents) show how a first lesson can teach the game with a prepared opening. The guided solo lesson and offline computer duels prepare opening hands. The opening odds above describe a normal shuffle.

The in-game guide uses [How to Play](https://magic.wizards.com/en/how-to-play) for turn order and [Common Keywords](https://magic.wizards.com/en/keyword-glossary) for the introductory abilities. The strategy examples separate common ways to use a color from abilities on individual cards. Blue can slow opponents or play a longer control game. Landfall cares about lands entering under your control and requires a card that rewards that event. See [How to Build with Blue](https://magic.wizards.com/en/news/feature/how-build-blue-2016-11-28) and [Wizards’ notes on Landfall](https://magic.wizards.com/en/news/making-magic/original-zendikar-design-handoff-document-part-1-2020-10-12).

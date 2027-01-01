/* Beginner Jumpstart lessons. Pack lists live in jumpstart.js; starter lists in starter-decks.js.
 * Rules reference: https://magic.wizards.com/en/keyword-glossary
 * Examples are creatures with the printed ability, not temporary effects.
 */
(function (root) {
  'use strict';
  const lessons = [
    { id: 'flying', name: 'Flying', rule: 'A creature with flying can be blocked only by creatures with flying or reach.', question: 'What can block a creature with flying?', options: ['A creature with flying or reach', 'Any creature'], correct: 0, why: 'Flying lets an attacker soar over creatures without flying or reach.', example: 'Serra Angel', pack: 'angels1_j25' },
    { id: 'deathtouch', name: 'Deathtouch', rule: 'Even 1 damage from a creature with deathtouch is normally lethal to another creature. Indestructible can save it.', question: 'A 1/1 with deathtouch deals 1 damage to a 5/5. What happens?', options: ['The 5/5 survives because it has 5 toughness', 'The 5/5 is destroyed'], correct: 1, why: 'Even 1 damage from deathtouch is enough to destroy a creature.', example: 'Thornweald Archer', pack: 'elves1_j25' },
    { id: 'trample', name: 'Trample', rule: 'Give each blocker enough damage to destroy it. With trample, you can send the rest to the player you’re attacking.', question: 'A 6/6 with trample attacks a player and is blocked by an undamaged 2/2. How much damage can reach the player?', options: ['None', 'All 6', 'Up to 4'], correct: 2, why: 'Assign at least 2 damage to the blocker. The remaining 4 can reach the player.', example: 'Colossal Dreadmaw', pack: 'gigantic1_j22' },
    { id: 'reach', name: 'Reach', rule: 'A creature with reach can block creatures with flying.', question: 'Can a creature with reach block an attacker with flying?', options: ['No', 'Yes'], correct: 1, why: 'Reach lets a creature block a flyer even if it does not have flying itself.', example: 'Thornweald Archer', pack: 'elves1_j25' },
    { id: 'vigilance', name: 'Vigilance', rule: 'Attacking does not cause a creature with vigilance to tap.', question: 'What happens when an untapped creature with vigilance attacks?', options: ['It stays untapped', 'It taps as usual'], correct: 0, why: 'It can stay ready to block on another player’s turn.', example: 'Serra Angel', pack: 'angels1_j25' },
    { id: 'first-strike', name: 'First strike', rule: 'A creature with first strike deals combat damage before creatures without first strike or double strike.', question: 'A 2/2 with first strike blocks a 2/2 without it. What happens?', options: ['Both are destroyed', 'The first striker survives'], correct: 1, why: 'The first striker deals lethal damage before the other creature can deal combat damage.', example: 'Skyhunter Patrol', pack: 'cats1_j22' },
    { id: 'lifelink', name: 'Lifelink', rule: 'Damage dealt by a creature with lifelink also gives its controller that much life.', question: 'Your creature with lifelink deals 3 damage. How much life do you gain?', options: ['3 life', '1 life', 'No life'], correct: 0, why: 'You gain life equal to the damage it actually deals.', example: 'Danitha Capashen, Paragon', pack: 'armed1_j25' },
    { id: 'haste', name: 'Haste', rule: 'A creature with haste can attack and use abilities with the tap symbol as soon as it comes under your control.', question: 'Can a creature with haste attack the turn it comes under your control?', options: ['No', 'Yes'], correct: 1, why: 'Haste lets it attack without waiting for your next turn.', example: 'Fanatical Firebrand', pack: 'goblins4_j25' },
    { id: 'menace', name: 'Menace', rule: 'A creature with menace cannot be blocked except by two or more creatures.', question: 'Can one creature block an attacker with menace by itself?', options: ['No', 'Yes'], correct: 0, why: 'The defending player must use at least two creatures to block it.', example: 'Goblin Trailblazer', pack: 'goblins2_j22' },
    { id: 'double-strike', name: 'Double strike', rule: 'A creature with double strike deals combat damage in both the first-strike and regular combat damage steps.', question: 'An unblocked 1/1 with double strike attacks a player. How much combat damage does it deal?', options: ['1', '4', '2'], correct: 2, why: 'It deals 1 damage in each of the two combat damage steps.', example: 'Fencing Ace', pack: 'armed1_j25' }
  ];
  const picks = {
    cats1_j22: { blurb: 'Build a team of Cats and look for chances to attack through the air.', lessons: ['flying', 'first-strike'] },
    cats4_j22: { blurb: 'Your vigilant flyer can attack while staying ready to block.', lessons: ['flying', 'vigilance'] },
    angels1_j25: { blurb: 'Flying Angels can attack over many ground creatures.', lessons: ['flying', 'vigilance'] },
    inventive3_j25: { blurb: 'Use your artifacts together to draw more cards.', lessons: ['flying'] },
    goblins1_j22: { blurb: 'Make lots of Goblins and attack together when the way is clear.', lessons: ['flying'] },
    goblins2_j22: { blurb: 'Menace makes your Goblin harder to block alone.', lessons: ['menace'] },
    gross1_j22: { blurb: 'Use your creatures carefully and look for opportunities to trade.', lessons: ['flying'] },
    zombies4_j22: { blurb: 'Build your Zombie team and look for cards that help each other.', lessons: ['flying'] },
    elves1_j25: { blurb: 'Use Elves to make mana and keep your Archer ready for big attackers.', lessons: ['deathtouch', 'reach', 'trample', 'vigilance'] },
    gigantic1_j22: { blurb: 'Make extra mana to play large creatures that can trample through blockers.', lessons: ['trample'] },
    armed1_j25: { blurb: 'Equip your creatures to make your attacks more threatening.', lessons: ['first-strike', 'vigilance', 'lifelink', 'double-strike'] },
    goblins4_j25: { blurb: 'Haste lets some Goblins join the attack immediately.', lessons: ['haste'] }
  };
  const starters = {
    white: { blurb: 'Attack with flyers and keep vigilant creatures ready to defend.', lessons: ['flying', 'vigilance', 'lifelink'] },
    red: { blurb: 'Attack quickly and use damage spells to clear a path.', lessons: ['flying', 'haste', 'menace'] },
    green: { blurb: 'Play big creatures and use reach to guard against flyers.', lessons: ['trample', 'reach', 'vigilance'] },
    black: { blurb: 'Use removal to clear the way for creatures that are hard to block.', lessons: ['flying', 'deathtouch', 'lifelink', 'menace'] },
    blue: { blurb: 'Attack through the air while slowing opposing creatures.', lessons: ['flying'] }
  };
  root.CTJumpLessons = { lessons, picks, starters };
})(typeof window !== 'undefined' ? window : globalThis);

/* Original teaching lists. Each half shares a mana curve and two ways to
 * interact with an opposing creature. See docs/JUMPSTART-BALANCE.md.
 * Keep these separate from the generated retail lists in jumpstart.js.
 */
(function (root) {
  'use strict';
  const lands = {
    W: ['Plains', 'Thriving Heath'],
    U: ['Island', 'Thriving Isle'],
    B: ['Swamp', 'Thriving Moor'],
    R: ['Mountain', 'Thriving Bluff'],
    G: ['Forest', 'Thriving Grove']
  };

  function pack(id, theme, colors, cover, lessons, blurb, creatures, spells) {
    const [basic, thriving] = lands[colors];
    return {
      id: 'learn_' + id, theme, set: 'LEARN', variant: 1, colors, lands: 8,
      cover, lessons, blurb,
      cards: [...creatures.concat(spells).map(name => [1, name]), [1, thriving], [7, basic]]
    };
  }

  root.CTTeachingPacks = [
    pack('watch', 'Dawn Watch', 'W', 'Skyhunter Prowler', ['vigilance', 'flying'],
      'Attack with vigilance and stay ready to block on the next turn.',
      ['Trained Caracal', 'Alpine Watchdog', 'Mesa Unicorn', 'Knight of New Benalia',
       'Skyhunter Prowler', 'Standing Troops', 'Regal Unicorn', 'Assault Griffin', 'Siege Mastodon'],
      ['Moment of Triumph', 'Divine Arrow', 'Arrest']),
    pack('duelists', 'Duelists', 'W', 'Fencing Ace', ['first-strike', 'double-strike'],
      'Give Fencing Ace extra power before the first combat damage step to boost both hits.',
      ['Trained Caracal', 'Fencing Ace', 'Youthful Knight', 'Alpine Watchdog',
       'Skyhunter Prowler', 'Standing Troops', 'Regal Unicorn', 'Assault Griffin', 'Siege Mastodon'],
      ['Defiant Strike', 'Pacifism', 'Rebuke']),
    pack('wings', 'Cloud Wings', 'U', 'Wind Drake', ['flying'],
      'Attack over ground creatures and leave a flyer back if your opponent can do the same.',
      ['Network Disruptor', 'Coral Merfolk', "Malcator's Watcher", 'Welkin Tern',
       'Wind Drake', 'Frost Trickster', 'Cloudkin Seer', 'Azure Drake', 'Wind Strider'],
      ['Unsummon', 'Slimebind', 'Drag Under']),
    pack('tides', 'Shifting Tides', 'U', 'Frost Trickster', ['flying'],
      'Tap a blocker or return it to hand to give your flyers room to attack.',
      ['Triton Shorestalker', 'Coral Eel', "Malcator's Watcher", 'Welkin Tern',
       'Frost Trickster', 'Watertrap Weaver', 'Cloudkin Seer', 'Giant Octopus', 'Wind Strider'],
      ['Unsummon', 'One With the Wind', 'Crippling Chill']),
    pack('fangs', 'Midnight Fangs', 'B', 'Child of Night', ['lifelink', 'flying'],
      'Attack with a lifelink creature to gain life as you deal damage.',
      ['Grasping Scoundrel', 'Child of Night', 'Walking Corpse', 'Dune Beetle',
       'Gloomhunter', 'Markov Patrician', 'Barony Vampire', 'Bloodhunter Bat', 'Zombie Goliath'],
      ['Disfigure', "Night's Whisper", "Eyeblight's Ending"]),
    pack('venom', 'Venom', 'B', 'Typhoid Rats', ['deathtouch', 'menace'],
      'Hold back a tiny creature with deathtouch while Cursed Minotaur attacks with menace.',
      ['Typhoid Rats', 'Dune Beetle', 'Child of Night', 'Walking Corpse',
       'Midnight Assassin', 'Cursed Minotaur', 'Gloomhunter', 'Ukud Cobra', 'Zombie Goliath'],
      ['Raise Dead', 'Reave Soul', "Ob Nixilis's Cruelty"]),
    pack('rush', 'Fire Rush', 'R', 'Nest Robber', ['haste'],
      'Cast a creature with haste before combat and count how much damage it can add right away.',
      ['Raging Goblin', 'Nest Robber', 'Goblin Piker', 'Falkenrath Reaver',
       'Minotaur Sureshot', 'Goblin Roughrider', 'Goblin Chariot', 'Lightning Elemental', 'Wrecking Crew'],
      ['Shock', 'Brute Strength', 'Bathe in Dragonfire']),
    pack('raiders', 'Ridge Raiders', 'R', 'Boggart Brute', ['menace', 'first-strike'],
      'Remove one of two blockers before you attack with menace.',
      ['Raging Goblin', 'Goblin Trailblazer', 'Feral Maaka', 'Goblin Piker',
       'Viashino Spearhunter', 'Boggart Brute', 'Minotaur Sureshot', 'Hill Giant', 'Wrecking Crew'],
      ['Kindled Fury', 'Volcanic Hammer', 'Bathe in Dragonfire']),
    pack('canopy', 'Canopy Patrol', 'G', 'Thornweald Archer', ['reach', 'deathtouch'],
      'Keep Thornweald Archer ready to block a much bigger flyer and take it down with deathtouch.',
      ['Willow Elf', 'Thornweald Archer', 'Runeclaw Bear', 'Elvish Visionary',
       'Centaur Courser', 'Hitchclaw Recluse', 'Nessian Courser', 'Giant Spider', 'Spined Wurm'],
      ['Giant Growth', 'Bite Down', 'Clear Shot']),
    pack('stampede', 'Stampede', 'G', 'Wildwood Patrol', ['trample', 'reach'],
      'Count how much damage can get past a blocker before you attack with trample.',
      ['Charging Badger', 'Thornweald Archer', 'Grizzly Bears', 'Canopy Spider',
       'Wildwood Patrol', 'Centaur Courser', 'Nessian Courser', 'Axebane Beast', 'Stampeding Rhino'],
      ['Prey Upon', "Predator's Strike", 'Band Together'])
  ];
})(typeof window !== 'undefined' ? window : globalThis);

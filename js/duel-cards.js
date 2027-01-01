/* Offline facts for the ten teaching packs, checked against Scryfall's
 * card collection. Explanations cover the cards in this duel format.
 * No card art, network requests or rules-engine dependencies.
 */
(function (root) {
  'use strict';
  const cards = {};
  const colors = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' };
  const tips = {
    flying: 'Flying. Only flyers and creatures with reach can block it.',
    reach: 'Reach. Can block flyers.',
    vigilance: 'Vigilance. Stays untapped when it attacks.',
    haste: 'Haste. Can attack the turn it enters.',
    trample: 'Trample. Excess attack damage can hit the defending player.',
    menace: 'Menace. Needs at least two creatures to block it.',
    lifelink: 'Lifelink. Gain life equal to the damage it deals.',
    deathtouch: 'Deathtouch. Even 1 damage from it is lethal to a creature.',
    'first-strike': 'First strike. Deals combat damage before regular damage.',
    'double-strike': 'Double strike. Deals both first-strike and regular combat damage.',
    flash: 'Flash. Cast it whenever you could cast an instant.'
  };

  function add(name, kind, color, cost, p, t, type, abilities, note, thriving = false) {
    const text = [...abilities.map(a => tips[a]), note].filter(Boolean).join(' ');
    cards[name] = { name, kind, color, cost, p, t, type, abilities, text, note, thriving };
  }

  function lands(color, basic, dual) {
    const mana = colors[color];
    add(basic, 'land', color, 0, 0, 0, 'Basic Land — ' + basic, [], 'Tap for one ' + mana + ' mana.');
    add(dual, 'land', color, 0, 0, 0, 'Land', [],
      'Enters tapped. Choose a second color as it enters. Tap for one mana of that color or ' + mana + '.', true);
  }

  function creature(name, color, cost, p, t, type, abilities = [], note = '') {
    if (!abilities.length && !note) note = 'No special abilities. Its power is ' + p + ' and its toughness is ' + t + '.';
    add(name, 'creature', color, cost, p, t, type, abilities, note);
  }

  function spell(name, color, cost, type, note, abilities = []) {
    add(name, 'spell', color, cost, 0, 0, type, abilities, note);
  }

  lands('W', 'Plains', 'Thriving Heath');
  creature('Savannah Lions', 'W', 1, 2, 1, 'Creature — Cat');
  creature('Alpine Watchdog', 'W', 2, 2, 2, 'Creature — Dog', ['vigilance']);
  creature('Mesa Unicorn', 'W', 2, 2, 2, 'Creature — Unicorn', ['lifelink']);
  creature('Knight of New Benalia', 'W', 2, 3, 1, 'Creature — Human Knight');
  creature('Skyhunter Prowler', 'W', 3, 1, 3, 'Creature — Cat Knight', ['flying', 'vigilance']);
  creature('Standing Troops', 'W', 3, 1, 4, 'Creature — Human Soldier', ['vigilance']);
  creature('Regal Unicorn', 'W', 3, 2, 3, 'Creature — Unicorn');
  creature('Assault Griffin', 'W', 4, 3, 2, 'Creature — Griffin', ['flying']);
  creature('Angel of Mercy', 'W', 5, 3, 3, 'Creature — Angel', ['flying'], 'You gain 3 life when this enters.');
  creature('Elite Vanguard', 'W', 1, 2, 1, 'Creature — Human Soldier');
  creature('Fencing Ace', 'W', 2, 1, 1, 'Creature — Human Soldier', ['double-strike']);
  creature('Youthful Knight', 'W', 2, 2, 1, 'Creature — Human Knight', ['first-strike']);
  creature('Stormfront Pegasus', 'W', 2, 2, 1, 'Creature — Pegasus', ['flying']);
  creature('Nightguard Patrol', 'W', 3, 2, 1, 'Creature — Human Soldier', ['vigilance', 'first-strike']);
  creature('Siege Mastodon', 'W', 5, 3, 5, 'Creature — Elephant');
  spell('Moment of Triumph', 'W', 1, 'Instant', 'Give a creature +2/+2 this turn. Gain 2 life.');
  spell('Divine Arrow', 'W', 2, 'Instant', 'Deal 4 damage to an attacker or blocker.');
  spell('Arrest', 'W', 3, 'Enchantment — Aura', 'The enchanted creature can’t attack, block or use activated abilities.', ['enchant']);
  spell('Defiant Strike', 'W', 1, 'Instant', 'Give a creature +1/+0 this turn. Draw a card.');
  spell('Pacifism', 'W', 2, 'Enchantment — Aura', 'The enchanted creature can’t attack or block.', ['enchant']);
  spell('Rebuke', 'W', 3, 'Instant', 'Destroy an attacking creature.');

  lands('U', 'Island', 'Thriving Isle');
  creature('Trained Caracal', 'W', 1, 1, 1, 'Creature — Cat', ['lifelink']);
  creature('Triton Shorestalker', 'U', 1, 1, 1, 'Creature — Merfolk Rogue', [], 'This creature can’t be blocked.');
  creature("Malcator's Watcher", 'U', 2, 1, 1, 'Artifact Creature — Phyrexian Drone', ['flying','vigilance'], 'When this dies, draw a card.');
  spell('One With the Wind', 'U', 2, 'Enchantment — Aura', 'The enchanted creature gets +2/+2 and flying.', ['enchant']);
  spell('Drag Under', 'U', 3, 'Sorcery', 'Return a creature to its owner’s hand. Draw a card.');
  creature('Merfolk of the Pearl Trident', 'U', 1, 1, 1, 'Creature — Merfolk');
  creature('Coral Merfolk', 'U', 2, 2, 1, 'Creature — Merfolk');
  creature('Coral Eel', 'U', 2, 2, 1, 'Creature — Fish');
  creature('Maritime Guard', 'U', 2, 1, 3, 'Creature — Merfolk Soldier');
  creature('Wind Drake', 'U', 3, 2, 2, 'Creature — Drake', ['flying']);
  creature('Blind Phantasm', 'U', 3, 2, 3, 'Creature — Illusion');
  creature('Cloudkin Seer', 'U', 3, 2, 1, 'Creature — Elemental Wizard', ['flying'], 'Draw a card when this enters.');
  creature('Azure Drake', 'U', 4, 2, 4, 'Creature — Drake', ['flying']);
  creature('Wind Strider', 'U', 5, 3, 3, 'Creature — Merfolk Wizard', ['flying', 'flash']);
  creature('Network Disruptor', 'U', 1, 1, 1, 'Artifact Creature — Moonfolk Rogue', ['flying'], 'When this enters, tap a permanent, including a land.');
  creature('Welkin Tern', 'U', 2, 2, 1, 'Creature — Bird', ['flying'], 'Can only block flyers.');
  creature('Frost Trickster', 'U', 3, 2, 2, 'Creature — Bird Wizard', ['flying'], 'When this enters, tap an opposing creature. It stays tapped during the opponent’s next untap step.');
  creature('Watertrap Weaver', 'U', 3, 2, 2, 'Creature — Merfolk Wizard', [], 'When this enters, tap an opposing creature. It stays tapped during the opponent’s next untap step.');
  creature('Giant Octopus', 'U', 4, 3, 3, 'Creature — Octopus');
  creature('Armored Cancrix', 'U', 5, 2, 5, 'Creature — Crab');
  spell('Unsummon', 'U', 1, 'Instant', 'Send a creature back to its owner’s hand.');
  spell('Slimebind', 'U', 2, 'Enchantment — Aura', 'The enchanted creature gets −4/−0.', ['enchant', 'flash']);
  spell('Divination', 'U', 3, 'Sorcery', 'Draw two cards.');
  spell('Leap', 'U', 1, 'Instant', 'Give a creature flying this turn. Draw a card.');
  spell('Disperse', 'U', 2, 'Instant', 'Send a nonland permanent back to its owner’s hand.');
  spell('Crippling Chill', 'U', 3, 'Instant', 'Tap a creature. It stays tapped during its controller’s next untap step. Draw a card.');

  lands('B', 'Swamp', 'Thriving Moor');
  creature('Grasping Scoundrel', 'B', 1, 1, 1, 'Creature — Human Pirate', [], 'Gets +1/+0 while attacking.');
  creature('Child of Night', 'B', 2, 2, 1, 'Creature — Vampire', ['lifelink']);
  creature('Walking Corpse', 'B', 2, 2, 2, 'Creature — Zombie');
  creature('Dune Beetle', 'B', 2, 1, 4, 'Creature — Insect');
  creature('Gloomhunter', 'B', 3, 2, 1, 'Creature — Bat', ['flying']);
  creature('Markov Patrician', 'B', 3, 3, 1, 'Creature — Vampire', ['lifelink']);
  creature('Barony Vampire', 'B', 3, 3, 2, 'Creature — Vampire');
  creature('Bloodhunter Bat', 'B', 4, 2, 2, 'Creature — Bat', ['flying'], 'When this enters, a player loses 2 life and you gain 2 life.');
  creature('Zombie Goliath', 'B', 5, 4, 3, 'Creature — Zombie Giant');
  creature('Typhoid Rats', 'B', 1, 1, 1, 'Creature — Rat', ['deathtouch']);
  creature('Shambling Ghoul', 'B', 2, 2, 3, 'Creature — Zombie', [], 'Enters tapped.');
  creature('Midnight Assassin', 'B', 3, 1, 2, 'Creature — Vampire Assassin', ['deathtouch', 'flying']);
  creature('Cursed Minotaur', 'B', 3, 3, 2, 'Creature — Zombie Minotaur', ['menace']);
  creature('Alley Strangler', 'B', 3, 2, 3, 'Creature — Aetherborn Rogue', ['menace']);
  creature('Ukud Cobra', 'B', 4, 2, 5, 'Creature — Snake', ['deathtouch']);
  spell('Disfigure', 'B', 1, 'Instant', 'Give a creature −2/−2 this turn.');
  spell("Night's Whisper", 'B', 2, 'Sorcery', 'Draw two cards and lose 2 life.');
  spell("Eyeblight's Ending", 'B', 3, 'Kindred Instant — Elf', 'Destroy a creature unless it’s an Elf.');
  spell('Raise Dead', 'B', 1, 'Sorcery', 'Put a creature card from your graveyard into your hand.');
  spell('Reave Soul', 'B', 2, 'Sorcery', 'Destroy a creature with 3 or less power.');
  spell("Ob Nixilis's Cruelty", 'B', 3, 'Instant', 'Give a creature −5/−5 this turn. Exile it if it would die this turn.');

  lands('R', 'Mountain', 'Thriving Bluff');
  creature('Raging Goblin', 'R', 1, 1, 1, 'Creature — Goblin Berserker', ['haste']);
  creature('Nest Robber', 'R', 2, 2, 1, 'Creature — Dinosaur', ['haste']);
  creature('Goblin Piker', 'R', 2, 2, 1, 'Creature — Goblin Warrior');
  creature('Falkenrath Reaver', 'R', 2, 2, 2, 'Creature — Vampire');
  creature('Minotaur Sureshot', 'R', 3, 2, 3, 'Creature — Minotaur Archer', ['reach'], 'Pay two mana, including one red, for +1/+0 this turn.');
  creature('Goblin Roughrider', 'R', 3, 3, 2, 'Creature — Goblin Knight');
  creature('Goblin Chariot', 'R', 3, 2, 2, 'Creature — Goblin Warrior', ['haste']);
  creature('Lightning Elemental', 'R', 4, 4, 1, 'Creature — Elemental', ['haste']);
  creature('Wrecking Crew', 'R', 5, 4, 5, 'Creature — Human Warrior', ['reach', 'trample']);
  creature('Goblin Trailblazer', 'R', 2, 2, 1, 'Creature — Goblin Pirate', ['menace']);
  creature('Feral Maaka', 'R', 2, 2, 2, 'Creature — Cat');
  creature('Goblin Assailant', 'R', 2, 2, 2, 'Creature — Goblin Warrior');
  creature('Viashino Spearhunter', 'R', 3, 2, 1, 'Creature — Lizard Warrior', ['first-strike']);
  creature('Boggart Brute', 'R', 3, 3, 2, 'Creature — Goblin Warrior', ['menace']);
  creature('Hill Giant', 'R', 4, 3, 3, 'Creature — Giant');
  spell('Shock', 'R', 1, 'Instant', 'Deal 2 damage to a creature or player.');
  spell('Brute Strength', 'R', 2, 'Instant', 'Give a creature +3/+1 and trample this turn.');
  spell('Bathe in Dragonfire', 'R', 3, 'Sorcery', 'Deal 4 damage to a creature.');
  spell('Kindled Fury', 'R', 1, 'Instant', 'Give a creature +1/+0 and first strike this turn.');
  spell('Volcanic Hammer', 'R', 2, 'Sorcery', 'Deal 3 damage to a creature or player.');

  lands('G', 'Forest', 'Thriving Grove');
  creature('Willow Elf', 'G', 1, 1, 1, 'Creature — Elf');
  creature('Thornweald Archer', 'G', 2, 2, 1, 'Creature — Elf Archer', ['reach', 'deathtouch']);
  creature('Runeclaw Bear', 'G', 2, 2, 2, 'Creature — Bear');
  creature('Elvish Visionary', 'G', 2, 1, 1, 'Creature — Elf Shaman', [], 'Draw a card when this enters.');
  creature('Centaur Courser', 'G', 3, 3, 3, 'Creature — Centaur Warrior');
  creature('Hitchclaw Recluse', 'G', 3, 1, 4, 'Creature — Spider', ['reach']);
  creature('Nessian Courser', 'G', 3, 3, 3, 'Creature — Centaur Warrior');
  creature('Giant Spider', 'G', 4, 2, 4, 'Creature — Spider', ['reach']);
  creature('Spined Wurm', 'G', 5, 5, 4, 'Creature — Wurm');
  creature('Charging Badger', 'G', 1, 1, 1, 'Creature — Badger', ['trample']);
  creature('Greenwood Sentinel', 'G', 2, 2, 2, 'Creature — Elf Scout', ['vigilance']);
  creature('Grizzly Bears', 'G', 2, 2, 2, 'Creature — Bear');
  creature('Canopy Spider', 'G', 2, 1, 3, 'Creature — Spider', ['reach']);
  creature('Wildwood Patrol', 'G', 3, 4, 2, 'Creature — Centaur Scout', ['trample']);
  creature('Axebane Beast', 'G', 4, 3, 4, 'Creature — Beast');
  creature('Stampeding Rhino', 'G', 5, 4, 4, 'Creature — Rhino', ['trample']);
  spell('Giant Growth', 'G', 1, 'Instant', 'Give a creature +3/+3 this turn.');
  spell('Bite Down', 'G', 2, 'Instant', 'Your creature deals damage equal to its power to an opposing creature.');
  spell('Clear Shot', 'G', 3, 'Instant', 'Give your creature +1/+1 this turn. It deals its power in damage to an opposing creature.');
  spell('Prey Upon', 'G', 1, 'Sorcery', 'Your creature fights an opposing creature. Each deals its power in damage to the other.', ['fight']);
  spell("Predator's Strike", 'G', 2, 'Instant', 'Give a creature +3/+3 and trample this turn.');
  spell('Band Together', 'G', 3, 'Instant', 'Up to two of your creatures each deal their power in damage to another creature.');

  root.CTDuelCards = cards;
  root.CTDuelTips = tips;
})(typeof window !== 'undefined' ? window : globalThis);

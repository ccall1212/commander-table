/* Hand-picked cards for Commander Table beginner play. These are custom packs,
 * separate from the published Jumpstart lists. Printing IDs and card details
 * checked against Scryfall. Only the effects listed here run in bot practice. */
(function () {
  'use strict';
  const cards = {};
  const basic = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
  function card(name, cost, color, typeLine, power, toughness, set, cn, id, oracle = '', effect, amount) {
    const type = !cost ? 'land' : typeLine === 'Sorcery' ? 'sorcery' : 'creature';
    const flying = oracle.startsWith('Flying');
    const text = type === 'land' ? 'Makes one mana.' : flying ? 'Flying' : oracle;
    const img = 'https://cards.scryfall.io/normal/front/' + id[0] + '/' + id[1] + '/' + id + '.jpg';
    cards[name] = { name, cost, color, type, typeLine, power, toughness, flying, text, oracle, set, cn, id, img,
      ...(effect ? { effect, amount } : {}) };
  }

  card("Plains", "", "W", "Basic Land — Plains", 0, 0, "fdn", "272", "4ef17ed4-a9b5-4b8e-b4cb-2ecb7e5898c3", "({T}: Add {W}.)");
  card("Island", "", "U", "Basic Land — Island", 0, 0, "fdn", "274", "17e2b637-72b1-4457-aaba-66d51107be4c", "({T}: Add {U}.)");
  card("Swamp", "", "B", "Basic Land — Swamp", 0, 0, "fdn", "276", "319bc1f0-ee42-44e5-b08b-735613ded2ba", "({T}: Add {B}.)");
  card("Mountain", "", "R", "Basic Land — Mountain", 0, 0, "fdn", "278", "279df7e2-2a3b-464a-a7df-e91da28e3a8c", "({T}: Add {R}.)");
  card("Forest", "", "G", "Basic Land — Forest", 0, 0, "fdn", "280", "d232fcc2-12f6-401a-b1aa-ddff11cb9378", "({T}: Add {G}.)");
  card("Elite Vanguard", "W", "W", "Creature — Human Soldier", 2, 1, "ema", "8", "28a5c350-2ed1-4a25-9626-0f8da5d1aef7");
  card("Glory Seeker", "1W", "W", "Creature — Human Soldier", 2, 2, "w17", "2", "2bd51dd3-ce49-41cf-85ef-a5a1428bc71b");
  card("Loxodon Line Breaker", "2W", "W", "Creature — Elephant Soldier", 3, 2, "m19", "24", "928d4250-c379-4134-a263-7811c80a8760");
  card("Foot Soldiers", "3W", "W", "Creature — Human Soldier", 2, 4, "9ed", "14", "baff03f3-a8ca-4c35-ae71-43b5d237b519");
  card("Suntail Hawk", "W", "W", "Creature — Bird", 1, 1, "m14", "40", "28a1f83c-a9ef-463e-97b5-2ca3b7232f82", "Flying");
  card("Silvercoat Lion", "1W", "W", "Creature — Cat", 2, 2, "m13", "35", "9d33e866-cfd8-44e6-8070-df8df1ce965d");
  card("Lone Missionary", "1W", "W", "Creature — Kor Monk", 2, 1, "mm3", "14", "6d31d5b6-0973-43d2-aae0-a3f3e7a61800", "When this creature enters, you gain 4 life.", "gain", 4);
  card("Dawn Gryff", "2W", "W", "Creature — Hippogriff", 2, 2, "emn", "19", "42d30894-82b9-4af8-b0bb-48a78acbc4bd", "Flying");
  card("Venerable Monk", "2W", "W", "Creature — Human Monk Cleric", 2, 2, "dvd", "5", "8002ca7f-a889-4145-8f1b-5e8417f7c0bf", "When this creature enters, you gain 2 life.", "gain", 2);
  card("Tormented Angel", "3W", "W", "Creature — Angel", 1, 5, "uds", "22", "00d4d751-50df-4d8f-a6d9-4e76797c429a", "Flying");
  card("Flying Men", "U", "U", "Creature — Human", 1, 1, "tsb", "20", "0656ed76-4c8e-4094-8edd-9b49780cadf7", "Flying");
  card("Storm Crow", "1U", "U", "Creature — Bird", 1, 2, "9ed", "100", "036ef8c9-72ac-46ce-af07-83b79d736538", "Flying (This creature can't be blocked except by creatures with flying or reach.)");
  card("Coral Merfolk", "1U", "U", "Creature — Merfolk", 2, 1, "m20", "315", "97a74ccf-8165-4db1-a87c-52c2d8ea0058");
  card("Wind Drake", "2U", "U", "Creature — Drake", 2, 2, "kld", "70", "5e227a63-abea-494e-9d66-6ff0a3da14ca", "Flying");
  card("Snapping Drake", "3U", "U", "Creature — Drake", 3, 2, "m20", "318", "ef46580c-a204-4b0b-8526-2310b1ca32b4", "Flying (This creature can't be blocked except by creatures with flying or reach.)");
  card("Fugitive Wizard", "U", "U", "Creature — Human Wizard", 1, 1, "m15", "56", "520ad9d0-5f41-4183-a04e-58a61ad7202b");
  card("Maritime Guard", "1U", "U", "Creature — Merfolk Soldier", 1, 3, "ori", "63", "1008ff1b-7fb0-4570-b23e-9fda14b97640");
  card("Tolarian Scholar", "2U", "U", "Creature — Human Wizard", 2, 3, "m19", "80", "2eda67da-02b5-4ecb-9038-10e026d454ec");
  card("Divination", "2U", "U", "Sorcery", 0, 0, "m19", "51", "cb3b35b8-f321-46d8-a441-6b9a6efa9021", "Draw two cards.", "draw", 2);
  card("Phantom Monster", "3U", "U", "Creature — Illusion", 3, 3, "ima", "69", "b5cddd47-8c2b-47de-bf82-e810d4cf4df4", "Flying");
  card("Muck Rats", "B", "B", "Creature — Rat", 1, 1, "s99", "84", "cf2018ec-94e4-4e29-8b4b-ce30fb0d4a99");
  card("Walking Corpse", "1B", "B", "Creature — Zombie", 2, 2, "m21", "128", "053b59b4-a22c-4228-aadc-ae9da6bb465e");
  card("Warpath Ghoul", "2B", "B", "Creature — Zombie", 3, 2, "m12", "117", "94785274-fa79-47cc-9896-0f5f695abb21");
  card("Rotting Fensnake", "3B", "B", "Creature — Zombie Snake", 5, 1, "isd", "113", "c21cbb10-9157-4887-a752-29b9e94fc77a");
  card("Zombie Goliath", "4B", "B", "Creature — Zombie Giant", 4, 3, "cns", "135", "a4897302-7726-4827-9fa7-66ac0c264bd4");
  card("Skeletal Snake", "1B", "B", "Creature — Snake Skeleton", 2, 1, "por", "111", "42bd4896-4191-4479-be57-070753f8725c");
  card("Skeletal Crocodile", "3B", "B", "Creature — Crocodile Skeleton", 5, 1, "por", "110", "ebcbbd6f-2915-4b4c-85d3-1d9b55d36c11");
  card("Eviscerate", "3B", "B", "Sorcery", 0, 0, "dom", "91", "62ba90b8-3a30-4058-b8d3-72900b1f4fe0", "Destroy target creature.", "destroy", 1);
  card("Mons's Goblin Raiders", "R", "R", "Creature — Goblin", 1, 1, "s00", "32", "58b7a22b-f354-4f42-9354-d149bb9b3645");
  card("Goblin Assailant", "1R", "R", "Creature — Goblin Warrior", 2, 2, "m20", "330", "8cfefb65-b6e4-44a1-baa9-d3c00ee8ba96");
  card("Goblin Roughrider", "2R", "R", "Creature — Goblin Knight", 3, 2, "m15", "146", "9097ec4a-6c0e-4c27-8910-29ac47612031");
  card("Ragefire", "1R", "R", "Sorcery", 0, 0, "rna", "270", "cb13420d-d295-4000-9c38-fa5d10e06ece", "Ragefire deals 3 damage to target creature.", "damage", 3);
  card("Feral Maaka", "1R", "R", "Creature — Cat", 2, 2, "rna", "100", "3c969aa0-b0e5-42cd-abba-0a3c7266142c");
  card("Frenzied Raptor", "2R", "R", "Creature — Dinosaur", 4, 2, "iko", "120", "5fb22ac0-3863-4165-8c93-f2ec1775474f");
  card("Bathe in Dragonfire", "2R", "R", "Sorcery", 0, 0, "j25", "519", "a02fbfbf-3113-498a-bd98-127f44750cc3", "Bathe in Dragonfire deals 4 damage to target creature.", "damage", 4);
  card("Canyon Minotaur", "3R", "R", "Creature — Minotaur Warrior", 3, 3, "m14", "131", "3469d73e-6de1-4b91-83e3-b1714ac29268");
  card("Scion of Ugin", "6", "C", "Creature — Dragon Spirit", 4, 4, "ima", "1", "2904aaaa-cd25-4c05-9d57-4c5a951ac6d9", "Flying");
  card("Trained Jackal", "G", "G", "Creature — Jackal", 1, 2, "ptk", "155", "01deb3cc-91e8-4ef3-964f-f36c6a21207c");
  card("Grizzly Bears", "1G", "G", "Creature — Bear", 2, 2, "10e", "268", "409f9b88-f03e-40b6-9883-68c14c37c0de");
  card("Centaur Courser", "2G", "G", "Creature — Centaur Warrior", 3, 3, "m20", "168", "e8b67ee8-3189-4426-8b1a-b540267768fd");
  card("Axebane Beast", "3G", "G", "Creature — Beast", 3, 4, "rna", "121", "2f420b35-1f73-41c8-a15f-1aee4af0999c");
  card("Spined Wurm", "4G", "G", "Creature — Wurm", 5, 4, "10e", "298", "e855e965-e01c-4203-bc5b-84646e99ac11");
  card("Norwood Ranger", "G", "G", "Creature — Elf Scout Ranger", 1, 2, "9ed", "260", "4ebf3a7c-e065-468b-a73c-6f986cde3a3d");
  card("Cylian Elf", "1G", "G", "Creature — Elf Scout", 2, 2, "ala", "127", "b3afaab6-4768-4852-a0b6-4e6a0295bde7");
  card("Kujar Seedsculptor", "1G", "G", "Creature — Elf Druid", 1, 2, "j25", "682", "d19e6446-c0d8-4370-8e09-19b180deafbc", "When this creature enters, put a +1/+1 counter on target creature you control.", "counter", 1);
  card("Alpine Grizzly", "2G", "G", "Creature — Bear", 4, 2, "ktk", "127", "38bbf983-df71-4403-86f3-2e86aa8765b8");
  card("Grizzled Outrider", "4G", "G", "Creature — Elf Warrior", 5, 5, "khm", "173", "4a1d4473-5317-4bdd-9cb9-93670acf52e9");

  function pack(theme, colors, blurb, spells) {
    return { id: 'learn_' + theme.toLowerCase(), theme, colors, blurb, set: 'EASY', variant: 1,
      lands: 8, cards: [...spells, [8, basic[colors]]] };
  }
  const packs = [
    pack("Soldiers", "W", "Learn to attack and block with simple creatures.",
      [[3, "Elite Vanguard"], [4, "Glory Seeker"], [3, "Loxodon Line Breaker"], [2, "Foot Soldiers"]]),
    pack("Angels", "W", "Gain life and fly over ground creatures.",
      [[2, "Suntail Hawk"], [3, "Silvercoat Lion"], [2, "Lone Missionary"], [2, "Dawn Gryff"], [1, "Venerable Monk"], [2, "Tormented Angel"]]),
    pack("Birds", "U", "Take to the skies with flying creatures.",
      [[2, "Flying Men"], [3, "Storm Crow"], [2, "Coral Merfolk"], [3, "Wind Drake"], [2, "Snapping Drake"]]),
    pack("Wizards", "U", "Draw extra cards and build your army.",
      [[2, "Fugitive Wizard"], [2, "Maritime Guard"], [2, "Coral Merfolk"], [2, "Tolarian Scholar"], [2, "Divination"], [2, "Phantom Monster"]]),
    pack("Zombies", "B", "Send in waves of creatures with no extra rules.",
      [[2, "Muck Rats"], [4, "Walking Corpse"], [3, "Warpath Ghoul"], [1, "Rotting Fensnake"], [2, "Zombie Goliath"]]),
    pack("Skeletons", "B", "Destroy a creature to clear a path.",
      [[2, "Muck Rats"], [3, "Skeletal Snake"], [2, "Walking Corpse"], [2, "Warpath Ghoul"], [1, "Skeletal Crocodile"], [2, "Eviscerate"]]),
    pack("Goblins", "R", "Flood the board with small, inexpensive attackers.",
      [[3, "Mons's Goblin Raiders"], [4, "Goblin Assailant"], [3, "Goblin Roughrider"], [2, "Ragefire"]]),
    pack("Dragons", "R", "Burn away blockers and save up for a dragon.",
      [[2, "Mons's Goblin Raiders"], [3, "Feral Maaka"], [2, "Frenzied Raptor"], [2, "Bathe in Dragonfire"], [1, "Canyon Minotaur"], [2, "Scion of Ugin"]]),
    pack("Beasts", "G", "Grow from small creatures to powerful attackers.",
      [[2, "Trained Jackal"], [3, "Grizzly Bears"], [3, "Centaur Courser"], [2, "Axebane Beast"], [2, "Spined Wurm"]]),
    pack("Elves", "G", "Give a creature a permanent +1/+1 counter.",
      [[2, "Norwood Ranger"], [3, "Cylian Elf"], [3, "Kujar Seedsculptor"], [2, "Alpine Grizzly"], [2, "Grizzled Outrider"]]),
  ];
  window.CTBeginner = { packs, cards };
})();

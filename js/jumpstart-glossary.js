/* Plain-language cross references for the learning table. Every entry has a
 * short definition and a play example. Text is escaped before adding links. */
(function (root) {
  'use strict';
  const terms = new Map(), words = new Map();
  const add = (name, rule, example, aliases = []) => {
    const key = name.toLowerCase();
    terms.set(key, { name, rule, example });
    for (const word of [key, ...aliases]) words.set(word, key);
  };
  const colors = {
    W: ['White', 'Go wide', 'Vigilance'], U: ['Blue', 'Control', 'Tempo'],
    B: ['Black', 'Removal', 'Sacrifice'], R: ['Red', 'Aggro', 'Burn'], G: ['Green', 'Ramp', 'Landfall']
  };
  add('White', 'White often wants to go wide with a team of creatures. Vigilance and lifelink help protect your life total.', 'With Dawn Watch, attack with Skyhunter Prowler and leave it ready to block. Plains make white mana.');
  add('Blue', 'Blue often plays control, drawing extra cards and answering spells. A tempo plan slows the opponent while flyers attack.', 'In Shifting Tides, cast Frost Trickster before combat to tap a blocker. Islands make blue mana.');
  add('Black', 'Black uses removal and can spend life or sacrifice creatures for an advantage. Some decks bring cards back from the graveyard.', 'In Midnight Fangs, use Child of Night to regain life you spent on Night’s Whisper. Swamps make black mana.');
  add('Red', 'Red often plays aggro. Fast creatures with haste and burn spells put pressure on the opponent early.', 'In Fire Rush, save Shock to remove a blocker or deal the final 2 damage. Mountains make red mana.');
  add('Green', 'Green grows big creatures. Ramp gets you more mana. Landfall rewards lands entering the battlefield in decks that have it.', 'Start with Stampede for trample. For landfall, try a Landfall pack in Foundations. Forests make green mana.');
  add('Go wide', 'Build a team of smaller creatures, often using tokens, and attack with several at once.', 'If three 1/1 creatures attack a single ordinary blocker, at least two usually get through.');
  add('Control', 'A control deck tries to answer threats, draw more cards and win later. On a card, “you control” means a spell or permanent is currently yours to use.', 'Keep mana open for an instant. If the opponent casts nothing dangerous, use that mana to draw cards.');
  add('Tempo', 'Gain time by spending fewer resources than the opponent needs to recover.', 'Return their five-mana creature to hand for one mana, then attack before they can cast it again.');
  add('Aggro', 'An aggressive deck attacks early and tries to finish the game before larger creatures take over.', 'Play a small creature on turn one, then add a creature with haste on turn two.');
  add('Burn', 'Spells and abilities that deal damage directly. Read the target line to see what they can hit.', 'Shock can deal 2 to a creature or to a player.');
  add('Removal', 'A way to get a threat out of the way. Destroying, exiling and returning a creature to hand have different results.', 'Destroy a blocker before you attack. If it dies, it goes to the graveyard.');
  add('Ramp', 'Build up more mana than playing one land per turn would normally allow.', 'A creature that taps for mana can let you cast a four-mana spell on turn three.');
  add('Landfall', 'Look for “Landfall” on a permanent. Each land that enters the battlefield under your control triggers the effect written on that card. Tapping a land for mana does not trigger it.', 'Canopy Baloth is a 4/3. Play a Forest before combat and its landfall ability makes it a 6/5 until end of turn.');
  add('Jumpstart', 'Each player shuffles two 20-card packs together, including their lands. Start at 20 life, with seven cards in hand and no commander.', 'For a close first match, both players can choose the same two packs.');
  add('Mana', 'The resource you spend to cast spells or pay for abilities. Tapping a basic land produces one mana of its color. Unspent mana normally disappears between steps and phases.', 'For {1}{G}, tap a Forest for green and another land for one mana of any color.');
  add('Mana cost', 'Match each colored symbol to one mana of that color. A number can be paid with any kind of mana. The diamond needs colorless mana.', 'For {2}{B}, pay one black mana and two more mana of any kind. Try tapping a Swamp and two other lands. X is usually a number you choose when casting.');
  add('Land', 'A permanent you can normally play once per turn in either main phase while the stack is empty. Playing a land does not use the stack.', 'Plains, Island, Swamp, Mountain and Forest are basic lands. A Thriving land enters tapped. For a two-color deck, choose the other color as it enters.', ['lands','basic land','basic lands','plains','island','islands','swamp','swamps','mountain','mountains','forest','forests']);
  add('Tap', 'Turn a permanent sideways, often to pay a cost. You can’t tap it again until it is untapped.', 'The curved arrow symbol means tap this permanent. To tap a card on the table, click once.', ['taps','tapped','tapping','tap symbol','tap-symbol']);
  add('Untap', 'Turn a tapped card upright. At the beginning of your turn, normally untap all your permanents.', 'Use Untap All before upkeep. Check for effects that keep a card tapped.', ['untaps','untapped','untapping']);
  add('Upkeep', 'The step after untap and before draw. Check abilities that trigger at the beginning of upkeep.', 'If no abilities trigger and nobody wants to respond, move on to draw.');
  add('Draw', 'Move the top card of your library into your hand. In a duel the first player skips their first draw step.', 'Click LIB once for your normal draw, unless automated draws are on.', ['draws','drawing','draw step']);
  add('Main phase', 'You have one before and one after combat. When the stack is empty, you can play a land or cast creatures and sorceries.', 'If you played a land before combat, you normally cannot play another after combat.', ['main phases','main 1','main 2']);
  add('Combat', 'Choose attackers. The defender chooses blockers. Then creatures deal damage. Players can cast instants between these actions.', 'Wait for the defender to finish choosing blockers before dealing damage.');
  add('Attack', 'Choose which untapped creatures attack and who or what each attacks. Tap them unless they have vigilance. Check summoning sickness first.', 'Point an arrow at the opponent. A creature normally attacks a player, planeswalker or battle.', ['attacks','attacker','attackers','attacking','attacked']);
  add('Block', 'The defending player can assign untapped creatures to intercept attackers. Blocking does not tap a creature. Check flying, reach and menace.', 'A blocked attacker normally deals damage to its blocker. Trample can let excess damage through.', ['blocks','blocking','blocker','blockers','blocked','unblocked']);
  add('Power', 'The first number at the bottom right of a creature. It normally deals this much combat damage.', 'An unblocked 3/2 deals 3 damage. The 2 is its toughness.');
  add('Toughness', 'The second number on a creature. Damage at least that high in one turn is usually lethal. Damage clears during cleanup.', 'A 2/3 survives 2 damage, but one more damage that turn is normally enough to destroy it.');
  add('Damage', 'Damage to players usually costs them life. Damage to creatures stays marked until cleanup. Deathtouch and lifelink can change what happens.', 'A 3/3 blocked by a 2/2 deals 3 and takes 2. The 2/2 dies and the 3/3 survives.', ['combat damage','lethal damage']);
  add('Life', 'Start at 20 in Jumpstart. At 0 or less you normally lose. Losing life can happen without taking damage.', 'If you take 3, change 20 to 17 with the minus button.', ['life total']);
  add('Summoning sickness', 'A creature normally needs to have been under your control since your turn began to attack or use its own tap or untap symbol. Haste bypasses this.', 'You can usually block with an untapped creature you just cast.');
  add('Mulligan', 'Decide whether to replace your opening hand. The London rule shuffles it back and draws seven, then you put a card on the bottom for each counted mulligan when you keep.', 'For a first game, look for two or three lands and a cheap creature you can cast.', ['mulligans']);
  add('Hand', 'Cards you hold privately. In cleanup, usually discard down to seven.', 'Double-click or drag a card from your hand to play it.', ['hands']);
  add('Library', 'Your face-down draw pile. If you try to draw from an empty library you normally lose.', 'Your 40-card deck has 33 cards left after you draw your opening seven.', ['libraries']);
  add('Battlefield', 'The shared play area where permanents stay until something moves them.', 'A creature enters the battlefield when its spell resolves. Put it on your board.');
  add('Graveyard', 'A public pile for cards that were discarded, creatures that died and most resolved instants and sorceries.', 'A destroyed creature goes to its owner’s graveyard.', ['graveyards']);
  add('Exile', 'A zone separate from the graveyard. Only specific effects let you use cards there.', 'Exiling a creature directly from the battlefield does not count as it dying.', ['exiled','exiling','exiles']);
  add('Discard', 'Move a card from your hand to your graveyard.', 'If you have eight cards in cleanup, you normally discard one.', ['discarded','discards','discarding']);
  add('Destroy', 'Move a permanent from the battlefield to its owner’s graveyard. Indestructible stops destruction.', 'A creature with lethal damage is normally destroyed.', ['destroys','destroyed','destroying']);
  add('Dies', 'A creature dies when it moves from the battlefield to a graveyard.', 'A sacrificed creature usually dies. A creature sent straight to exile does not.', ['die','died','dying']);
  add('Sacrifice', 'Choose a permanent you control as instructed and put it in its owner’s graveyard. Indestructible cannot prevent this.', 'To sacrifice a creature, you can usually choose a creature token you control.', ['sacrifices','sacrificed','sacrificing']);
  add('Permanent', 'A card or token on the battlefield. Lands, creatures, artifacts and enchantments are common permanents.', 'An instant goes to the graveyard after it resolves. An enchantment stays on the battlefield.', ['permanents']);
  add('Creature', 'A permanent with power and toughness that can usually attack and block. Most creatures are cast during your main phase.', 'A 2/1 deals 2 combat damage and usually dies if it takes 1 damage.', ['creatures']);
  add('Token', 'An object created by an effect, often a creature. It can leave the battlefield but soon ceases to exist in the new zone.', 'A 1/1 Soldier token follows normal creature rules, including summoning sickness.', ['tokens']);
  add('Artifact', 'A permanent representing an object. Some are also creatures. Equipment is a kind of artifact.', 'An Equipment can stay on the battlefield after its creature dies.', ['artifacts']);
  add('Enchantment', 'A permanent that usually gives an ongoing effect or an ability. An Aura attaches to something.', 'Arrest is an Aura that keeps a creature from attacking or blocking.', ['enchantments']);
  add('Aura', 'An enchantment attached to what its enchant ability describes. As a spell, it targets that object or player.', 'When the enchanted creature dies, the Aura usually goes to the graveyard.', ['auras','enchant','enchanted']);
  add('Equipment', 'An artifact you can usually attach to a creature you control by paying its equip cost in a main phase with the stack empty.', 'When that creature leaves, the Equipment stays and can be equipped again.', ['equip','equipped']);
  add('Spell', 'A card being cast is a spell on the stack. Lands are played directly. Give players a chance to respond.', 'A creature spell becomes a permanent when it resolves.', ['spells']);
  add('Cast', 'Announce a spell, make choices such as targets and pay its costs. It waits on the stack for responses.', 'Tap lands to pay the mana cost and give the other player a chance to respond.', ['casts','casting']);
  add('Instant', 'A spell you can cast whenever you have priority, including on another player’s turn.', 'After blockers are chosen, use an instant to make your attacker bigger before combat damage.', ['instants']);
  add('Sorcery', 'A spell normally cast in your own main phase with the stack empty.', 'Cast Divination in your main phase to draw two cards.', ['sorceries']);
  add('Stack', 'The place where spells and most abilities wait. When everyone passes priority, the newest item resolves first.', 'If you respond to a damage spell with a spell that boosts toughness, the boost happens first.');
  add('Priority', 'Your opportunity to cast a spell, activate an ability or pass. Players get chances to respond before the next step.', 'Passing priority lets the other player act. Use Pass turn on the table only when you are ending your turn.');
  add('Respond', 'Add a spell or ability to the stack before another one resolves.', 'You can often respond to removal by casting an instant to protect the creature.', ['response','responds','responses']);
  add('Resolve', 'Carry out a spell or ability, following its instructions in order. The newest thing on the stack goes first.', 'After a sorcery resolves, put it in the graveyard.', ['resolves','resolved','resolving']);
  add('Target', 'A player or object chosen for a spell or ability that says “target”. Check that the choice is legal when chosen and when resolving.', 'If the only target becomes illegal, the spell usually has no effect.', ['targets','targeted']);
  add('Ability', 'Text on a card that changes what happens or what you can do. A triggered ability waits for an event. An activated ability has a cost you choose to pay.', 'Flying changes blocking rules. Landfall triggers when a land enters.', ['abilities']);
  add('Trigger', 'An ability beginning with “when”, “whenever” or “at” happens automatically when its condition is met. Players must carry it out on this table.', 'Read the effect after the condition. A landfall ability triggers each time a land enters under your control.', ['triggers','triggered','triggered ability','whenever']);
  add('Counterspell', 'A spell that counters another spell, stopping it from resolving. The countered card usually goes to the graveyard.', 'Respond while the creature spell is on the stack. Once it resolves, you need removal instead.', ['counter target spell','counter target creature spell','counterspells']);
  add('Counter', 'A marker placed on an object or player. A +1/+1 counter increases both power and toughness for as long as it stays there.', 'A 2/2 with one +1/+1 counter is a 3/3. To counter a spell, see Counterspell.', ['counters','+1/+1 counter','+1/+1 counters']);
  add('Fight', 'Two creatures each deal damage equal to their power to the other. This is outside combat.', 'Deathtouch works in a fight. First strike only changes combat.', ['fights']);
  add('Defender', 'A creature with defender cannot normally attack.', 'Use a creature with defender to block early attackers.');
  add('Indestructible', 'Destruction and lethal damage cannot destroy this permanent. Exile and sacrifice still work.', 'Even with indestructible, a creature with 0 toughness goes to the graveyard.');
  add('Hexproof', 'Opponents cannot target this permanent with their spells or abilities.', 'You can target your own creature with hexproof. A spell affecting all creatures can still affect it.');
  add('Flash', 'You can cast this spell any time you could cast an instant.', 'Cast a creature with flash after attackers are chosen, before you declare blockers.');
  add('Ward', 'When an opponent targets this permanent, ward triggers and counters their spell or ability unless they pay the listed cost.', 'Ward {2} asks the opponent to pay two extra mana.');
  add('Scry', 'Look at that many cards from the top of your library. Put any number on the bottom and the rest back on top in any order.', 'Scry 1 lets you keep your next draw or send it to the bottom.', ['scries']);
  add('Mill', 'Put that many cards from the top of a library into the graveyard.', 'Mill two means move two cards. You have not drawn them.', ['mills','milled']);
  // On a card, show a play example alongside the rule. Quiz feedback lives in the lessons.
  const plays = {
    flying: 'Your 2/2 flyer can get past a 6/6 without flying or reach. A 1/3 with reach can block it.',
    deathtouch: 'Your 1/1 blocks a 5/5. They deal damage at the same time and both die.',
    reach: 'Your 2/4 can block a 3/3 flyer. When your 2/4 attacks, creatures on the ground can still block it.',
    trample: 'A 6/6 attacks and a 2/2 blocks. You can deal 2 damage to the blocker and 4 to the player.',
    vigilance: 'Attack with your 3/3. It stays untapped, ready to block on the next turn.',
    lifelink: 'Your 2/2 deals 2 damage to a blocker. You gain 2 life even if your 2/2 dies in combat.',
    haste: 'Cast your 2/1 before combat and it can attack this turn.',
    menace: 'Your opponent has one untapped 6/6. It can’t block your 2/2 with menace on its own.',
    'first-strike': 'Your 2/2 blocks a regular 3/2. Your creature deals 2 damage first and the 3/2 dies before it can hit back.',
    'double-strike': 'Your unblocked 2/2 deals 2 damage twice. The defending player loses 4 life.'
  };
  for (const l of root.CTJumpLessons.lessons) add(l.name, l.rule, plays[l.id] || l.why, l.id === 'flying' ? ['flyer', 'flyers'] : []);

  const re = new RegExp('\\b(?:' + [...words.keys()].sort((a,b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b|\\{(?:[TQWUBRGCX]|\\d+)\\}', 'gi');
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const term = (key, label = terms.get(key)?.name || key) =>
    `<button type="button" class="js-term" data-term="${esc(key)}" aria-haspopup="dialog">${root.CTJumpMana.inline(esc(label))}</button>`;
  function rich(str, omit = '') {
    const seen = new Set([omit]);
    let html = '', pos = 0;
    for (const match of String(str).matchAll(re)) {
      const label = match[0], key = words.get(label.toLowerCase()) || (label === '{T}' ? 'tap' : label === '{Q}' ? 'untap' : 'mana cost');
      const symbol = label.startsWith('{');
      if (seen.has(key) && !symbol) continue;
      // Keep the example's mana icons even inside their own definition.
      html += esc(str.slice(pos, match.index)) + (key === omit ? root.CTJumpMana.pip(label.slice(1, -1)) : term(key, label));
      seen.add(key);
      pos = match.index + label.length;
    }
    return html + esc(str.slice(pos));
  }

  // Let a second definition sit beside the first without covering its link.
  // On small screens use the same history, one definition at a time.
  function install() {
    let chain = [], pinned = false, timer, closeTimer, restoring = false;
    const cancel = () => { clearTimeout(timer); clearTimeout(closeTimer); };
    function trim(n = 0, restore = false) {
      cancel();
      const anchor = chain[n]?.anchor;
      for (const item of chain.splice(n)) {
        item.anchor.removeAttribute('aria-expanded');
        item.el.remove();
      }
      if (!chain.length) pinned = false;
      if (restore && anchor?.isConnected) {
        restoring = true;
        anchor.focus({ preventScroll: true });
        restoring = false;
      }
    }
    function place(el, anchor, parent) {
      const r = (parent || anchor).getBoundingClientRect(), gap = 8, w = el.offsetWidth, h = el.offsetHeight;
      const maxX = innerWidth - w - gap, maxY = innerHeight - h - gap;
      let x = r.left + (r.width - w) / 2, y = r.bottom + gap;
      // Leave the card visible beside its mana key when the viewport allows.
      const card = anchor.closest('.jm-read')?.closest('.jr-paper')?.getBoundingClientRect();
      if (card && card.right + gap <= maxX) { x = card.right + gap; y = card.top; }
      else if (card && card.left >= w + gap * 2) { x = card.left - w - gap; y = card.top; }
      else if (parent && r.right + gap <= maxX) { x = r.right + gap; y = r.top; }
      else if (parent && r.left >= w + gap * 2) { x = r.left - w - gap; y = r.top; }
      else if (parent) { x = r.left; y = r.top; }
      else if (y > maxY && r.top > h + gap) y = r.top - h - gap;
      el.style.left = Math.max(gap, Math.min(x, maxX)) + 'px';
      el.style.top = Math.max(gap, Math.min(y, maxY)) + 'px';
    }
    function show(anchor, pin = false, focus = false) {
      const key = anchor.dataset.term, entry = terms.get(key);
      if (!entry || !anchor.isConnected) return;
      const parent = anchor.closest('.js-definition'), depth = chain.findIndex(x => x.el === parent) + 1;
      if (pinned && !pin && !depth) return;
      if (chain[depth]?.anchor !== anchor) {
        trim(depth);
        const el = document.createElement('section');
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', entry.name);
        el.className = 'js-definition';
        const landfall = key === 'landfall' && anchor.closest('.jump-builder');
        const payment = key === 'mana cost' && anchor.classList.contains('jm-read') &&
          root.CTJumpMana.payment(Array.from(anchor.querySelectorAll('[data-mana]'), pip => pip.dataset.mana));
        el.innerHTML = `<header><h4>${esc(entry.name)}</h4>
          ${depth ? '<button type="button" data-back>← Back</button>' : '<button type="button" data-pin>Pin</button>'}
          <button type="button" data-close aria-label="Close definition">×</button></header>
          <p>${rich(entry.rule, key)}</p>
          ${key === 'mana cost' || key === 'mana' ? root.CTJumpMana.legend() : ''}
          <p class="js-example">${rich(payment || entry.example, key)}</p>
          ${landfall ? '<button type="button" data-landfall>Browse Landfall packs →</button>' : ''}`;
        anchor.setAttribute('aria-expanded', 'true');
        if (el.showPopover) el.setAttribute('popover', 'manual');
        (anchor.closest('.w-dialog') || document.body).append(el);
        el.showPopover?.();
        place(el, anchor, parent);
        chain.push({ el, anchor });
        el.querySelector('[data-close]').onclick = () => trim(0, true);
        if (depth) el.querySelector('[data-back]').onclick = () => trim(depth, true);
        else el.querySelector('[data-pin]').onclick = () => {
          pinned = !pinned;
          el.querySelector('[data-pin]').textContent = pinned ? 'Unpin' : 'Pin';
        };
        if (landfall) el.querySelector('[data-landfall]').onclick = () => {
          const dialog = anchor.closest('.jump-builder');
          trim();
          dialog.querySelector('[data-set="J25"]').click();
          const search = dialog.querySelector('#packFind');
          search.value = 'Landfall';
          search.dispatchEvent(new Event('input'));
          search.focus();
        };
      }
      if (pin) {
        pinned = true;
        chain[0].el.querySelector('[data-pin]').textContent = 'Unpin';
      }
      if (focus) chain[depth].el.querySelector('button').focus({ preventScroll: true });
    }
    const over = e => {
      const anchor = e.target.closest('.js-term');
      if (!anchor && !e.target.closest('.js-definition')) return;
      cancel();
      if (anchor && !restoring && e.pointerType !== 'touch') timer = setTimeout(() => show(anchor), 260);
    };
    const out = e => {
      if (!e.target.closest('.js-term,.js-definition')) return;
      cancel();
      if (!pinned) closeTimer = setTimeout(trim, 380);
    };
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    document.addEventListener('focusin', e => { if (e.target.matches('.js-term') && e.target.matches(':focus-visible')) over(e); });
    document.addEventListener('focusout', out);
    document.addEventListener('click', e => {
      const anchor = e.target.closest('.js-term');
      if (anchor) {
        e.preventDefault(); e.stopPropagation(); cancel();
        show(anchor, true, e.detail === 0);
      } else if (!e.target.closest('.js-definition')) trim();
    }, true);
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && chain.length) {
        e.preventDefault(); e.stopPropagation(); trim(chain.length - 1, true);
      }
    }, true);
    window.addEventListener('resize', () => trim());
    document.addEventListener('scroll', e => {
      if (!pinned && chain.length && !e.target.closest?.('.js-definition')) trim();
    }, true);
    // A new turn or step may replace the hint a tooltip belongs to.
    const observer = new MutationObserver(() => {
      if (chain.length && !chain[0].anchor.isConnected) trim();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  root.CTGlossary = { terms, colors, term, rich };
  if (typeof document !== 'undefined') {
    install();
    // Restoring a Jumpstart seat loads the vocabulary without the deck picker.
    // Share that lazy path, keeping effects off the Commander startup path.
    const source=document.currentScript?.src;
    if (source && document.getElementById('game') && !root.CTJumpFX) {
      const effects=document.createElement('script');
      effects.src=new URL('jumpstart-fx.js',source).href + new URL(source).search;
      document.head.append(effects);
    }
  }
})(typeof window === 'undefined' ? globalThis : window);

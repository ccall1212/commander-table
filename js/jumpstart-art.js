/* Shared art and short reminders for Jumpstart's computer and multiplayer cards. */
(function () {
  'use strict';
  // Faceted silhouettes share a light-facing edge and a cool shadow. These
  // remain legible at badge size and scale to the animated crests on impact.
  const facet=(shape,shine,shade,cut='')=>
    `<path fill="currentColor" fill-rule="evenodd" d="${shape}"/>
    <path fill="#fffbe7" opacity=".84" d="${shine}"/>
    <path fill="#171335" opacity=".45" d="${shade}"/>${cut?`<path fill="#101126" d="${cut}"/>`:''}`;
  const wing=facet('M11 21C10 18 8 19 5 17L7 16Q3 16 2 11L5 12Q1 9 1 2Q4 6 9 7Q12 8 11 14Z',
    'M2 4Q5 7 9 8L11 12Q5 8 4 9Z','M3 11L10 14L10 16ZM6 16L11 17V20Z');
  const sword=facet('M8 14L17 3L23 1L21 7L10 16L13 19L11 21L7 18L3 23L1 21L6 16L3 13L5 11Z',
    'M8 14L17 3L22 2L9 15ZM3 13L5 12L12 19Z','M10 15L22 2L20 7ZM1 21L6 16L3 22Z');
  const icons={
    flying:`<g class="wing-l">${wing}</g><g class="wing-r"><g transform="translate(24) scale(-1 1)">${wing}</g></g>`,
    deathtouch:facet('M3 12C-3 -2 27 -2 21 12L22 16L17 17L16 23L13 19L12 22L11 19L8 23L7 17L2 16Z',
      'M3 10Q3 2 13 2L8 4L6 8ZM17 4L21 8L20 5Z','M16 3Q23 9 16 15L16 21L19 14L21 14L20 8Z',
      'M4 9L11 12Q9 16 5 13ZM20 9L13 12Q15 16 19 13ZM12 13L10 17H14Z'),
    vigilance:facet('M12 1L23 5Q22 18 12 23Q2 18 1 5Z','M2 5L12 2L22 5L12 4L4 7Z',
      'M12 4L21 6L19 14L12 22Z','M3 11Q12 2 21 11Q12 20 3 11ZM8 11A4 4 0 1 0 16 11A4 4 0 1 0 8 11ZM10 11L12 8L14 11L12 14Z'),
    lifelink:facet('M12 22L2 12L1 6L5 2H9L12 6L15 2H19L23 6L22 12Z',
      'M2 6L6 3L10 4L5 6L4 10ZM12 7L16 3L20 4L15 7Z','M2 12L8 11L12 22L16 11L22 12L12 22ZM8 11L12 7L16 11Z'),
    haste:facet('M2 13L11 1H22L14 10H22L4 24L10 13Z','M4 12L12 2H19L12 4ZM12 12L19 11L7 21Z',
      'M4 12L13 8L20 2L12 12L6 21L10 13Z'),
    trample:facet('M0 2L11 10L11 14L0 22L2 15L6 12L2 9ZM11 1L24 10V14L11 23L13 15L18 12L13 9Z',
      'M0 2L11 10V12L2 7ZM11 1L24 10V12L14 7Z','M0 22L7 12H11V14ZM11 23L20 12H24V14Z'),
    reach:facet('M12 0L23 12L15 10V16L22 12L19 19L12 24L5 19L2 12L9 16V10L1 12Z',
      'M12 1L12 7L3 10ZM12 7L12 21L10 18L10 9Z','M12 7L21 10L14 9V16L12 21ZM5 18L12 22L19 18L12 24Z'),
    menace:facet('M1 1L8 6L12 4L16 6L23 1L21 13L17 21L15 17L12 23L9 17L7 21L3 13Z',
      'M1 1L7 7L4 10ZM9 7L12 5L16 8L12 7ZM23 1L20 10L18 7Z','M12 8L20 9L17 17L15 14L12 22Z',
      'M4 9L11 12L8 15ZM20 9L13 12L16 15Z'),
    'first-strike':sword,
    'double-strike':`<g transform="translate(24) scale(-1 1)">${sword}</g><g stroke="#101126" stroke-width=".48">${sword}</g>`,
    flash:facet('M12 0L15 7L22 2L18 9L24 12L17 15L21 22L14 17L12 24L9 17L2 22L6 15L0 12L7 9L3 3L10 7Z',
      'M12 0L12 9L24 12L13 12L12 24L10 13L0 12L10 10Z','M12 9L21 3L15 12ZM12 14L4 20L9 12Z')
  };
  // Compact reminders for hand-sized cards. Timing, targets and exceptions
  // stay in the full card, accessible from the same info button on touch.
  const summaries = {
    'Elvish Visionary':'On entry · Draw 1', 'Grasping Scoundrel':'+1/+0 attacking',
    'Watertrap Weaver':'On entry · Freeze', 'Shambling Ghoul':'Enters tapped',
    'Triton Shorestalker':'Can’t be blocked',
    'Moment of Triumph':'+2/+2 · Gain 2 life', 'Divine Arrow':'4 to attacker or blocker',
    Arrest:'Can’t attack, block or activate', 'Defiant Strike':'+1/+0 · Draw 1',
    Pacifism:'Can’t attack or block', Rebuke:'Destroy attacker',
    'One With the Wind':'+2/+2 · Flying', 'Drag Under':'Return · Draw 1',
    Unsummon:'Return creature', Slimebind:'−4/−0', Divination:'Draw 2',
    Leap:'Flying · Draw 1', Disperse:'Return nonland', 'Crippling Chill':'Freeze · Draw 1',
    Disfigure:'−2/−2', "Night's Whisper":'Draw 2 · Lose 2 life',
    "Eyeblight's Ending":'Destroy non-Elf', 'Raise Dead':'Graveyard to hand',
    'Reave Soul':'Destroy power 3 or less', "Ob Nixilis's Cruelty":'−5/−5 · Exile if lethal',
    Shock:'2 damage', 'Brute Strength':'+3/+1 · Trample', 'Bathe in Dragonfire':'4 to creature',
    'Kindled Fury':'+1/+0 · First strike', 'Volcanic Hammer':'3 damage', 'Giant Growth':'+3/+3',
    'Bite Down':'Deal power as damage', 'Clear Shot':'+1/+1 · Deal power',
    'Prey Upon':'Fight', "Predator's Strike":'+3/+3 · Trample', 'Band Together':'Up to 2 deal power'
  };

  // This view is read-only. Every variable string enters through esc or rich.
  // Both tables pass current stats so temporary changes stay visible.
  function reader({name,type,frame,style,cost,power,keys=[],note='',status=''}) {
    const {rich,term,terms}=CTGlossary;
    const pt=String(power||'').split('/');
    const rows=keys.filter(key=>Object.hasOwn(icons,key)).map(key=>{
      const id=key.replaceAll('-',' '), label=terms.get(id).name;
      const tip=CTDuelTips[key].split('. ').slice(1).join('. ');
      return `<div class="jr-row"><button type="button" class="js-term jr-skill" data-term="${id}" data-skill-icon="${key}" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>${UI.esc(label)}</button>
        <div>${rich(tip,id)}</div></div>`;
    });
    return `<article class="jr-paper duel-facts duel-print" data-frame="${UI.esc(frame)}">
      <header><strong>${UI.esc(name)}</strong>${cost ? `<button type="button" class="js-term jm-read" data-term="${/\bLand\b/.test(type) ? 'mana' : 'mana cost'}" aria-haspopup="dialog">${cost}</button>` : ''}</header>
      <div class="duel-preview" style="${style}"></div>
      <div class="duel-print-type">
        <strong>${rich(type)}</strong>
        ${pt.length===2?`<div class="jr-stats"><span>${term('power')} <b>${UI.esc(pt[0])}</b></span>
          <span>${term('toughness')} <b>${UI.esc(pt[1])}</b></span></div>`:''}
      </div>
      ${rows.join('')}
      ${note?`<p>${rich(note)}</p>`:''}
      ${status?`<p class="jr-status">${rich(status)}</p>`:''}
    </article>`;
  }

  window.CTJumpArt = { icons, summaries, reader };
})();

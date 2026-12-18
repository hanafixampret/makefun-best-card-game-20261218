// Renders the duel table from state. Cards are DOM so values stay crisp at
// any size; faction is colour + shape + name, never colour alone.
import { FACTIONS, cardArtSvg } from './cards.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, { board = false } = {}) {
  const el = document.createElement('div');
  el.className = `card faction-${card.faction} ${card.kind}`;
  el.dataset.uid = card.uid ?? '';
  const faction = FACTIONS[card.faction];
  const atk = board ? card.atkNow : card.atk;
  const hp = board ? card.hpNow : card.hp;
  const stats = card.kind === 'creature'
    ? `<div class="stats">
         <span class="stat atk ${board && atk > card.atk ? 'buffed' : ''}" title="Attack">${atk}</span>
         <span class="stat hp ${board && hp < card.hpMax ? 'wounded' : ''} ${board && hp > card.hp ? 'buffed' : ''}" title="Life">${hp}</span>
       </div>` : '';
  const chips = board && card.keywords.length
    ? `<div class="keyword-chips">${card.keywords.map((k) => `<span>${k.toUpperCase()}</span>`).join('')}</div>` : '';
  el.innerHTML = `
    <span class="cost" title="Ember cost">${card.cost}</span>
    <span class="faction-mark" style="color:${faction.colour}" title="${faction.label}">${faction.mark}</span>
    <div class="name">${card.name}</div>
    <div class="art">${cardArtSvg(card)}</div>
    <div class="kind">${faction.mark} ${faction.label} ${card.kind}</div>
    <div class="text">${card.text}</div>
    ${chips}${stats}`;
  return el;
}

function heroBar(el, state, side, ui) {
  const s = state[side];
  const isRival = side === 'rival';
  const pips = Array.from({ length: s.emberMax }, (_, i) =>
    `<span class="pip ${i < s.ember ? 'full' : ''}"></span>`).join('');
  el.innerHTML = `
    <div class="hero-portrait" data-hero="${side}">${isRival ? '♞' : '♜'}</div>
    <div>
      <div class="hero-name">${s.name}</div>
      <div class="hero-title">${s.title}</div>
    </div>
    <span class="life-orb" data-life="${side}" title="Life">♥ ${s.life}</span>
    ${s.shield > 0 ? `<span class="shield-chip">🛡 ${s.shield}</span>` : ''}
    <span class="deck-chip" title="Cards left in deck">🂠 deck ${s.deck.length}</span>
    <span class="deck-chip" title="Cards in hand">✋ hand ${s.hand.length}</span>
    <div class="ember-pips" title="Ember energy">
      <span class="ember-count">${s.ember}/${s.emberMax} ember</span>${pips}
    </div>`;
  el.classList.toggle('targetable', ui.targets.some((t) => t.kind === 'hero' && t.side === side));
  el.querySelector('.hero-portrait').addEventListener('click', () => ui.onHero(side));
}

function boardRow(el, state, side, ui) {
  el.innerHTML = '';
  const s = state[side];
  if (!s.board.length) {
    el.innerHTML = `<span class="board-empty">${side === 'player' ? 'your creatures stand here' : 'the rival board is empty'}</span>`;
    return;
  }
  for (const creature of s.board) {
    const card = cardElement(creature, { board: true });
    if (creature.justPlayed) card.classList.add('just-played');
    if (creature.frozen) card.classList.add('frozen');
    if (side === 'player' && creature.ready && state.turn === 'player' && !state.over) {
      card.classList.add('ready');
    }
    if (side === 'player' && !creature.ready) card.classList.add('sleeping');
    if (ui.attackerUid === creature.uid) card.classList.add('attacker');
    if (ui.targets.some((t) => t.kind === 'creature' && t.uid === creature.uid)) {
      card.classList.add('targetable');
    }
    card.addEventListener('click', () => ui.onCreature(side, creature.uid));
    el.appendChild(card);
  }
}

function playerHand(state, ui) {
  const el = $('player-hand');
  el.innerHTML = '';
  const hand = state.player.hand;
  hand.forEach((card, i) => {
    const node = cardElement(card);
    const playable = state.turn === 'player' && !state.over
      && state.player.ember >= card.cost
      && (card.kind !== 'creature' || state.player.board.length < 5);
    node.classList.add(playable ? 'playable' : 'unplayable');
    if (ui.selectedHand === i) node.classList.add('selected');
    const spread = hand.length > 1 ? (i - (hand.length - 1) / 2) : 0;
    node.style.transform = `rotate(${spread * 3.2}deg) translateY(${Math.abs(spread) * 7}px)`;
    node.title = `Press ${i + 1} or click`;
    node.addEventListener('click', () => ui.onHandCard(i));
    el.appendChild(node);
  });
}

function rivalHand(state) {
  const el = $('rival-hand');
  el.innerHTML = '';
  const n = state.rival.hand.length;
  for (let i = 0; i < n; i++) {
    const back = document.createElement('div');
    back.className = 'card-back';
    const spread = n > 1 ? i - (n - 1) / 2 : 0;
    back.style.transform = `rotate(${spread * -4}deg) translateY(${Math.abs(spread) * 3}px)`;
    el.appendChild(back);
  }
}

function resonanceMeter(state) {
  const s = state.player;
  const counts = {};
  for (const f of s.playedThisTurn) counts[f] = (counts[f] ?? 0) + 1;
  const chained = Object.entries(counts).filter(([, n]) => n >= 2);
  if (state.turn !== 'player') return 'Resonance: chain one faction in a turn for +1 bonuses';
  if (chained.length) {
    return chained.map(([f, n]) =>
      `<b>${FACTIONS[f].mark} ${FACTIONS[f].label} Resonance ×${n}</b>`).join(' · ')
      + ' — next same-faction card is empowered';
  }
  const started = Object.keys(counts);
  if (started.length) {
    const f = started[started.length - 1];
    return `Resonance brewing: play another <b>${FACTIONS[f].mark} ${FACTIONS[f].label}</b> card for +1`;
  }
  return 'Resonance: 2nd card of one faction this turn gains +1';
}

export function renderTable(state, ui) {
  heroBar($('rival-bar'), state, 'rival', ui);
  heroBar($('player-bar'), state, 'player', ui);
  rivalHand(state);
  boardRow($('rival-board'), state, 'rival', ui);
  boardRow($('player-board'), state, 'player', ui);
  playerHand(state, ui);

  const banner = $('turn-banner');
  banner.textContent = state.over
    ? (state.over === 'player' ? 'Victory!' : 'Defeat')
    : state.turn === 'player' ? '⚔ Your turn' : `${state.rival.name} is thinking…`;
  banner.classList.toggle('rival', state.turn === 'rival' && !state.over);
  $('resonance-meter').innerHTML = resonanceMeter(state);
  $('round-label').textContent = `Round ${state.round} · ${state.difficulty}`;
  $('btn-end-turn').disabled = state.turn !== 'player' || Boolean(state.over) || ui.busy;
  $('hint-box').textContent = ui.hint;

  const log = $('battle-log');
  const stripName = (text) => text
    .replace(/^You /, '')
    .replace(new RegExp(`^${state.rival.name} `), '');
  log.innerHTML = state.log.slice(-11).map((entry, i, arr) =>
    `<li class="${i === arr.length - 1 ? 'fresh' : ''}"><span class="who-${entry.who}">${entry.who === 'you' ? 'You' : state.rival.name}:</span> ${stripName(entry.text)}</li>`
  ).join('');

  for (const c of state.player.board) c.justPlayed = false;
  for (const c of state.rival.board) c.justPlayed = false;
}

export function renderTitleFan(cards) {
  const fan = $('title-fan');
  fan.innerHTML = '';
  cards.forEach((card, i) => {
    const node = cardElement(card);
    node.style.width = '142px';
    node.style.height = '196px';
    const spread = i - (cards.length - 1) / 2;
    node.style.transform = `translateX(${spread * 104}px) rotate(${spread * 11}deg) translateY(${Math.abs(spread) * 15}px)`;
    fan.appendChild(node);
  });
  $('faction-row').innerHTML = Object.values(FACTIONS).map((f) =>
    `<span class="faction-chip" style="color:${f.colour};border-color:${f.colour}">${f.mark} ${f.label}</span>`).join('');
}

export function renderEnd(state) {
  const won = state.over === 'player';
  const screen = $('screen-end');
  screen.classList.toggle('lost', !won);
  $('end-emblem').textContent = won ? '🏆' : '🕯️';
  $('end-title').textContent = won ? 'VICTORY' : 'DEFEAT';
  $('end-flavour').textContent = won
    ? `${state.rival.name} bows across the candlelit table. The embers are yours.`
    : `${state.rival.name} gathers the cards. The candles gutter, but the hearth still burns.`;
  const stats = [
    [state.round, 'rounds'],
    [state.stats.cardsPlayed, 'cards played'],
    [state.stats.damageDealt, 'damage dealt'],
    [state.stats.resonance, 'resonances'],
    [`${Math.max(0, state.player.life)}♥`, 'life left'],
  ];
  $('end-stats').innerHTML = stats.map(([v, label]) =>
    `<div class="end-stat"><b>${v}</b><small>${label}</small></div>`).join('');
  const stars = won ? (state.player.life >= 18 ? 3 : state.player.life >= 8 ? 2 : 1) : 0;
  $('end-stars').innerHTML = [1, 2, 3].map((i) =>
    `<span class="${i <= stars ? '' : 'dim'}">★</span>`).join('');
}

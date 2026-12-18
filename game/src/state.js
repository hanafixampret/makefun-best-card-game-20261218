// Emberfall Duel rules engine. Pure state transitions plus an event list the
// renderer turns into floating numbers, shakes and battle-log lines.
import { buildDeck, cardById, makeRng } from './cards.js';

export const BOARD_LIMIT = 5;
export const HAND_LIMIT = 7;
export const MAX_EMBER = 8;

let uidCounter = 1;

export function newDuel({ difficulty = 'knight', seed = 1 } = {}) {
  const rng = makeRng(seed);
  const rivalLife = { story: 24, knight: 30, warlord: 34 }[difficulty] ?? 30;
  const state = {
    difficulty, rng, round: 1, turn: 'player', over: null,
    log: [], events: [],
    stats: { cardsPlayed: 0, damageDealt: 0, creaturesSummoned: 0, resonance: 0 },
    player: makeSide('You', 'Keeper of the Hearth', 30, rng),
    rival: makeSide(rivalName(difficulty), rivalTitle(difficulty), rivalLife, rng),
  };
  drawCards(state, 'player', 4);
  drawCards(state, 'rival', difficulty === 'warlord' ? 5 : 4);
  beginTurn(state, 'player', true);
  logLine(state, 'you', 'The duel begins. Chain one faction for Resonance!');
  return state;
}

function rivalName(d) { return { story: 'Pippa', knight: 'Ser Corvin', warlord: 'Malachar' }[d] ?? 'Ser Corvin'; }
function rivalTitle(d) {
  return { story: 'apprentice duelist', knight: 'knight of the ash court', warlord: 'the candle-eater' }[d] ?? '';
}

function makeSide(name, title, life, rng) {
  return {
    name, title, life, maxLife: life, shield: 0,
    ember: 0, emberMax: 0, deck: buildDeck(rng), hand: [], board: [],
    fatigue: 0, playedThisTurn: [], resonanceCount: 0,
  };
}

export const other = (side) => (side === 'player' ? 'rival' : 'player');
export const who = (side) => (side === 'player' ? 'you' : 'rival');

export function logLine(state, whoTag, text) {
  state.log.push({ who: whoTag, text });
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

function emit(state, event) { state.events.push(event); }

export function drawCards(state, side, count) {
  const s = state[side];
  for (let i = 0; i < count; i++) {
    if (s.deck.length === 0) {
      s.fatigue += 1;
      damageHero(state, side, s.fatigue, 'fatigue');
      logLine(state, who(side), `${s.name} burns for ${s.fatigue} fatigue — deck empty!`);
      continue;
    }
    const card = s.deck.pop();
    if (s.hand.length >= HAND_LIMIT) {
      logLine(state, who(side), `${s.name}'s hand is full — ${card.name} burns away.`);
      emit(state, { type: 'burn', side, name: card.name });
    } else {
      s.hand.push(card);
      emit(state, { type: 'draw', side });
    }
  }
}

export function beginTurn(state, side, first = false) {
  const s = state[side];
  state.turn = side;
  s.emberMax = Math.min(MAX_EMBER, s.emberMax + 1);
  s.ember = s.emberMax;
  s.playedThisTurn = [];
  s.resonanceCount = 0;
  for (const c of s.board) {
    c.ready = !c.frozen;
    if (c.frozen) { c.frozen = false; c.justThawed = true; }
    c.summonedThisTurn = false;
  }
  if (!first) drawCards(state, side, 1);
  emit(state, { type: 'turn', side });
}

export function endTurn(state, side) {
  if (state.over) return;
  const next = other(side);
  if (next === 'player') state.round += 1;
  logLine(state, who(side), `${state[side].name} ends the turn.`);
  beginTurn(state, next);
}

export function canAfford(state, side, card) { return state[side].ember >= card.cost; }

export function legalTargets(state, side, card) {
  const foe = other(side);
  switch (card.target) {
    case 'enemy':
      return [
        ...state[foe].board.map((c) => ({ kind: 'creature', side: foe, uid: c.uid })),
        ...(state[foe].board.some((c) => c.keywords.includes('Guard'))
          ? [] : [{ kind: 'hero', side: foe }]),
      ];
    case 'enemyCreature':
      return state[foe].board.map((c) => ({ kind: 'creature', side: foe, uid: c.uid }));
    case 'ownCreature':
      return state[side].board.map((c) => ({ kind: 'creature', side, uid: c.uid }));
    default: return [];
  }
}

export function needsTarget(card) {
  return card.kind === 'spell' && card.target && card.target !== 'none';
}

// Resonance: the 2nd+ card of one faction in a turn is empowered.
function resonanceBonus(state, side, card) {
  const s = state[side];
  const sameFaction = s.playedThisTurn.filter((f) => f === card.faction).length;
  return sameFaction >= 1 ? 1 : 0;
}

export function playCard(state, side, handIndex, target = null) {
  const s = state[side];
  const card = s.hand[handIndex];
  if (!card || state.over || state.turn !== side) return false;
  if (!canAfford(state, side, card)) return false;
  if (card.kind === 'creature' && s.board.length >= BOARD_LIMIT) return false;
  if (needsTarget(card) && !target) return false;

  s.hand.splice(handIndex, 1);
  s.ember -= card.cost;
  const bonus = resonanceBonus(state, side, card);
  s.playedThisTurn.push(card.faction);
  if (bonus > 0) {
    s.resonanceCount += 1;
    if (side === 'player') state.stats.resonance += 1;
    emit(state, { type: 'resonance', side, faction: card.faction });
  }
  if (side === 'player') state.stats.cardsPlayed += 1;
  logLine(state, who(side),
    `${s.name} plays ${card.name}${bonus ? ' — Resonance!' : ''}.`);

  if (card.kind === 'creature') summonCreature(state, side, card, bonus);
  else castSpell(state, side, card, target, bonus);
  checkGameOver(state);
  return true;
}

function summonCreature(state, side, card, bonus) {
  const creature = {
    ...card, uid: uidCounter++, atkNow: card.atk + bonus, hpNow: card.hp + bonus,
    hpMax: card.hp + bonus, ready: card.keywords.includes('Swift'),
    frozen: false, summonedThisTurn: true, justPlayed: true,
  };
  state[side].board.push(creature);
  if (side === 'player') state.stats.creaturesSummoned += 1;
  emit(state, { type: 'summon', side, uid: creature.uid, name: card.name });
  if (card.keywords.includes('Draw')) drawCards(state, side, 1);
  const spark = card.keywords.find((k) => k.startsWith('Spark'));
  if (spark) {
    const amount = Number(spark.split(' ')[1]) + bonus;
    const foe = other(side);
    const victims = [...state[foe].board.map((c) => ({ kind: 'creature', side: foe, uid: c.uid })),
      { kind: 'hero', side: foe }];
    const pick = victims[Math.floor(state.rng() * victims.length)];
    logLine(state, who(side), `${card.name} sparks ${targetName(state, pick)} for ${amount}.`);
    dealDamage(state, side, pick, amount);
  }
}

function castSpell(state, side, card, target, bonus) {
  const amount = (card.amount ?? 0) + bonus;
  emit(state, { type: 'cast', side, name: card.name, faction: card.faction });
  switch (card.fx) {
    case 'damage':
      dealDamage(state, side, target, amount);
      break;
    case 'drain':
      dealDamage(state, side, target, amount);
      healHero(state, side, amount);
      break;
    case 'rend':
      dealDamage(state, side, target, amount);
      drawCards(state, side, 1);
      break;
    case 'heal':
      healHero(state, side, amount);
      drawCards(state, side, 1);
      break;
    case 'stoke':
      state[side].ember += amount;
      drawCards(state, side, 1);
      logLine(state, who(side), `${state[side].name} stokes +${amount} ember.`);
      break;
    case 'buff': {
      const c = findCreature(state, target);
      if (c) {
        c.atkNow += amount; c.hpNow += amount; c.hpMax += amount;
        emit(state, { type: 'buff', side: target.side, uid: c.uid, amount });
        logLine(state, who(side), `${c.name} grows +${amount}/+${amount}.`);
      }
      break;
    }
    case 'snare': {
      const c = findCreature(state, target);
      if (c) {
        c.frozen = true; c.ready = false;
        emit(state, { type: 'freeze', side: target.side, uid: c.uid });
        dealDamage(state, side, target, amount);
      }
      break;
    }
    case 'freezeAll': {
      const foe = other(side);
      for (const c of [...state[foe].board]) {
        c.frozen = true; c.ready = false;
        emit(state, { type: 'freeze', side: foe, uid: c.uid });
        dealDamage(state, side, { kind: 'creature', side: foe, uid: c.uid }, amount);
      }
      break;
    }
  }
}

export function findCreature(state, target) {
  if (!target || target.kind !== 'creature') return null;
  return state[target.side].board.find((c) => c.uid === target.uid) ?? null;
}

export function targetName(state, target) {
  if (target.kind === 'hero') return state[target.side].name;
  return findCreature(state, target)?.name ?? 'a creature';
}

export function dealDamage(state, fromSide, target, amount) {
  if (amount <= 0) return;
  if (fromSide === 'player' && target.side === 'rival') state.stats.damageDealt += amount;
  if (target.kind === 'hero') { damageHero(state, target.side, amount, 'hit'); return; }
  const c = findCreature(state, target);
  if (!c) return;
  c.hpNow -= amount;
  emit(state, { type: 'damage', side: target.side, uid: c.uid, amount });
  if (c.hpNow <= 0) killCreature(state, target.side, c);
}

function killCreature(state, side, creature) {
  const board = state[side].board;
  const i = board.findIndex((c) => c.uid === creature.uid);
  if (i >= 0) board.splice(i, 1);
  emit(state, { type: 'death', side, uid: creature.uid, name: creature.name });
  logLine(state, who(side), `${creature.name} is destroyed.`);
}

export function damageHero(state, side, amount, cause) {
  const s = state[side];
  const absorbed = Math.min(s.shield, amount);
  s.shield -= absorbed;
  s.life -= amount - absorbed;
  emit(state, { type: 'heroDamage', side, amount, cause });
}

export function healHero(state, side, amount) {
  const s = state[side];
  const healed = Math.min(amount, s.maxLife - s.life);
  s.life += healed;
  if (healed > 0) emit(state, { type: 'heal', side, amount: healed });
  logLine(state, who(side), `${s.name} restores ${healed} life.`);
}

// Attack targets honour Guard: while a Guard stands, nothing behind it can
// be attacked (hero included).
export function attackTargets(state, side) {
  const foe = other(side);
  const guards = state[foe].board.filter((c) => c.keywords.includes('Guard'));
  const pool = guards.length ? guards : state[foe].board;
  const targets = pool.map((c) => ({ kind: 'creature', side: foe, uid: c.uid }));
  if (!guards.length) targets.push({ kind: 'hero', side: foe });
  return targets;
}

export function attack(state, side, attackerUid, target) {
  const s = state[side];
  const attacker = s.board.find((c) => c.uid === attackerUid);
  if (!attacker || !attacker.ready || state.over || state.turn !== side) return false;
  const legal = attackTargets(state, side);
  const ok = legal.some((t) => t.kind === target.kind && t.side === target.side && t.uid === target.uid);
  if (!ok) return false;
  attacker.ready = false;
  emit(state, { type: 'attack', side, uid: attackerUid, target });
  logLine(state, who(side),
    `${attacker.name} attacks ${targetName(state, target)} for ${attacker.atkNow}.`);
  const defender = findCreature(state, target);
  dealDamage(state, side, target, attacker.atkNow);
  if (attacker.keywords.includes('Leech') && attacker.atkNow > 0) {
    healHero(state, side, attacker.atkNow);
  }
  if (defender && defender.hpNow > 0) {
    dealDamage(state, other(side), { kind: 'creature', side, uid: attackerUid }, defender.atkNow);
  }
  checkGameOver(state);
  return true;
}

export function checkGameOver(state) {
  if (state.over) return state.over;
  if (state.rival.life <= 0) state.over = 'player';
  else if (state.player.life <= 0) state.over = 'rival';
  if (state.over) {
    emit(state, { type: 'gameOver', winner: state.over });
    logLine(state, who(state.over),
      state.over === 'player' ? 'The rival hero falls. Victory!' : 'Your hero falls…');
  }
  return state.over;
}

export function concede(state, side) {
  if (state.over) return;
  state.over = other(side);
  emit(state, { type: 'gameOver', winner: state.over, conceded: true });
}

// Screenshot / demo states, built through the real rules so the render is
// exactly what a played game looks like mid-duel.
export function demoState(kind, seed = 7) {
  const state = newDuel({ difficulty: 'knight', seed });
  const give = (side, ids) => {
    state[side].hand = ids.map((id) => ({ ...cardById(id) }));
  };
  if (kind === 'table') {
    state.round = 6;
    state.player.life = 23; state.rival.life = 18;
    state.player.emberMax = 6; state.player.ember = 4;
    state.rival.emberMax = 5; state.rival.ember = 0;
    const summon = (side, id, ready) => {
      const card = cardById(id);
      const c = { ...card, uid: uidCounter++, atkNow: card.atk, hpNow: card.hp, hpMax: card.hp,
        ready, frozen: false, summonedThisTurn: false, justPlayed: false };
      state[side].board.push(c);
      return c;
    };
    summon('rival', 'ember-knight', false);
    const serpent = summon('rival', 'tide-serpent', false);
    serpent.hpNow = 2;
    summon('rival', 'shade-wisp', false);
    const knight = summon('player', 'reef-guardian', true);
    knight.atkNow = 4; knight.hpNow = 7; knight.hpMax = 8;
    summon('player', 'magma-hound', true);
    summon('player', 'thorn-archer', false);
    give('player', ['pyre-phoenix', 'flame-javelin', 'wild-growth', 'soul-drain', 'mist-sprite']);
    give('rival', ['nightmare', 'frost-nova', 'cinder-imp', 'healing-rain']);
    state.player.playedThisTurn = ['ember'];
    state.log = [
      { who: 'rival', text: 'Ser Corvin plays Tide Serpent.' },
      { who: 'you', text: 'You play Thorn Archer — Spark hits Tide Serpent for 1.' },
      { who: 'you', text: 'Reef Guardian grows +2/+2.' },
      { who: 'rival', text: 'Shade Wisp attacks you for 2, Leech heals Ser Corvin.' },
      { who: 'you', text: 'You play Magma Hound — Resonance!' },
    ];
    state.stats = { cardsPlayed: 11, damageDealt: 19, creaturesSummoned: 7, resonance: 3 };
  }
  if (kind === 'win' || kind === 'lose') {
    state.round = 11;
    state.stats = { cardsPlayed: 21, damageDealt: 34, creaturesSummoned: 13, resonance: 5 };
    if (kind === 'win') { state.rival.life = 0; state.player.life = 14; state.over = 'player'; }
    else { state.player.life = 0; state.rival.life = 9; state.over = 'rival'; }
  }
  state.events = [];
  return state;
}

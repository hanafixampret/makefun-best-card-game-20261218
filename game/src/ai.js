// The rival duelist. It reads the board the way a player does: lethal first,
// then favourable trades, Guard walls respected, spells spent where they
// change the board. Difficulty changes how sharply it sees.
import { attack, attackTargets, canAfford, endTurn, legalTargets, needsTarget, playCard } from './state.js';

const SIDE = 'rival';

function creatureValue(c) {
  let v = c.atkNow * 2 + c.hpNow * 1.6;
  if (c.keywords.includes('Guard')) v += 3;
  if (c.keywords.includes('Leech')) v += 2.5;
  if (c.keywords.includes('Swift')) v += 1.5;
  return v;
}

function spellScore(state, card, target, smart) {
  const foe = state.player;
  const amount = card.amount ?? 0;
  switch (card.fx) {
    case 'damage': case 'drain': case 'rend': {
      if (target.kind === 'hero') {
        if (amount >= foe.life) return 100;               // lethal
        return smart > 1 ? amount * 1.1 : amount * 0.6;   // burn only when sharp
      }
      const c = foe.board.find((x) => x.uid === target.uid);
      if (!c) return -1;
      if (amount >= c.hpNow) return creatureValue(c) + 2; // clean removal
      return amount * 0.8;
    }
    case 'freezeAll':
      return foe.board.length * 3.2 + (foe.board.some((c) => c.hpNow <= 1) ? 4 : 0);
    case 'snare': {
      const c = foe.board.find((x) => x.uid === target.uid);
      return c ? c.atkNow * 1.7 + (c.hpNow <= 1 ? creatureValue(c) : 0) : -1;
    }
    case 'buff': {
      const c = state.rival.board.find((x) => x.uid === target.uid);
      return c ? 4.5 + (c.keywords.includes('Guard') ? 2 : 0) : -1;
    }
    case 'heal':
      return state.rival.life <= state.rival.maxLife - 5 ? 5 : 1.2;
    case 'stoke':
      return state.rival.hand.some((h) => h.cost > state.rival.ember && h.cost <= state.rival.ember + 2) ? 6 : 2;
    default: return 1;
  }
}

function bestPlay(state, smart) {
  const s = state.rival;
  let best = null;
  s.hand.forEach((card, index) => {
    if (!canAfford(state, SIDE, card)) return;
    if (card.kind === 'creature') {
      if (s.board.length >= 5) return;
      let score = card.atk * 2 + card.hp * 1.6 - card.cost * 0.7;
      if (card.keywords.includes('Guard') && state.player.board.length) score += 2.5;
      // Resonance: prefer chaining the faction already played this turn.
      if (s.playedThisTurn.includes(card.faction)) score += 2.2;
      if (!best || score > best.score) best = { index, target: null, score };
      return;
    }
    if (!needsTarget(card)) {
      const score = spellScore(state, card, null, smart) - card.cost * 0.5;
      if (score > 0.5 && (!best || score > best.score)) best = { index, target: null, score };
      return;
    }
    for (const target of legalTargets(state, SIDE, card)) {
      const score = spellScore(state, card, target, smart) - card.cost * 0.5;
      if (score > 0.5 && (!best || score > best.score)) best = { index, target, score };
    }
  });
  return best;
}

function bestAttack(state, smart) {
  const s = state.rival;
  const foe = state.player;
  let best = null;
  for (const attacker of s.board.filter((c) => c.ready)) {
    for (const target of attackTargets(state, SIDE)) {
      let score;
      if (target.kind === 'hero') {
        score = attacker.atkNow * 2.1;
        if (attacker.atkNow >= foe.life) score = 1000;    // lethal
        if (attacker.keywords.includes('Leech')) score += 2;
      } else {
        const defender = foe.board.find((c) => c.uid === target.uid);
        if (!defender) continue;
        const kills = attacker.atkNow >= defender.hpNow;
        const dies = defender.atkNow >= attacker.hpNow;
        score = (kills ? creatureValue(defender) : attacker.atkNow * 0.9)
          - (dies ? creatureValue(attacker) * 0.92 : 0);
        if (defender.keywords.includes('Guard')) score += 1.6;
        if (smart === 0) score += state.rng() * 6 - 3;    // story mode wobbles
      }
      if (!best || score > best.score) best = { uid: attacker.uid, target, score };
    }
  }
  return best;
}

// One visible AI action per call so the UI can animate between them.
// Returns 'acted' while the rival still has moves, 'done' when it passes.
export function rivalStep(state) {
  if (state.over || state.turn !== SIDE) return 'done';
  const smart = { story: 0, knight: 1, warlord: 2 }[state.difficulty] ?? 1;

  // Sharp rivals look for lethal before anything else.
  const lethal = bestAttack(state, smart);
  if (lethal && lethal.score >= 1000) {
    attack(state, SIDE, lethal.uid, lethal.target);
    return 'acted';
  }
  const play = bestPlay(state, smart);
  if (play) {
    playCard(state, SIDE, play.index, play.target);
    return 'acted';
  }
  const swing = bestAttack(state, smart);
  if (swing && swing.score > -2) {
    attack(state, SIDE, swing.uid, swing.target);
    return 'acted';
  }
  endTurn(state, SIDE);
  return 'done';
}

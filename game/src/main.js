// Emberfall Duel boot + input. Mouse and keyboard both play the whole game:
// click / number keys for hand cards, click creatures to attack, Space to
// end the turn, H for help, M to mute, Esc to cancel a target.
import { CARD_POOL, FACTIONS } from './cards.js';
import {
  attack, attackTargets, concede, demoState, endTurn, legalTargets,
  needsTarget, newDuel, playCard,
} from './state.js';
import { rivalStep } from './ai.js';
import { renderEnd, renderTable, renderTitleFan } from './render.js';
import { confettiEmbers, floatNumber, sparkBurst, startEmberField, toast } from './fx.js';
import { isMuted, setMuted, sfx, startMusic, stopMusic } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? (Date.now() % 100000));

let difficulty = 'knight';
let state = null;
const ui = {
  selectedHand: null, attackerUid: null, targets: [], busy: false,
  hint: 'Click a glowing card to play it.',
  onHandCard, onCreature, onHero,
};

function show(screenId) {
  for (const id of ['screen-title', 'screen-table', 'screen-end']) {
    $(id).classList.toggle('hidden', id !== screenId);
  }
}

function refresh() {
  if (state) renderTable(state, ui);
}

function clearSelection(hint) {
  ui.selectedHand = null;
  ui.attackerUid = null;
  ui.targets = [];
  if (hint) ui.hint = hint;
}

// Turn engine events into sound + floating numbers after each action.
function drainEvents() {
  for (const ev of state.events.splice(0)) {
    const creatureEl = ev.uid
      ? document.querySelector(`.card[data-uid="${ev.uid}"]`) : null;
    const lifeEl = ev.side
      ? document.querySelector(`[data-life="${ev.side}"]`) : null;
    switch (ev.type) {
      case 'draw': sfx.draw(); break;
      case 'summon': sfx.play(); sparkBurst(creatureEl, '#ffb347', 12); break;
      case 'cast': sfx.cast(); break;
      case 'attack': sfx.attack(); break;
      case 'damage': sfx.hit(); floatNumber(creatureEl, `-${ev.amount}`); sparkBurst(creatureEl, '#ff6b52', 10); break;
      case 'heroDamage':
        sfx.hit(); floatNumber(lifeEl, `-${ev.amount}`);
        lifeEl?.classList.add('hurt');
        setTimeout(() => lifeEl?.classList.remove('hurt'), 480);
        break;
      case 'heal': sfx.heal(); floatNumber(lifeEl, `+${ev.amount}`, 'heal'); break;
      case 'buff': floatNumber(creatureEl, `+${ev.amount}/+${ev.amount}`, 'buff'); sparkBurst(creatureEl, '#a8e063', 14); break;
      case 'freeze': sfx.freeze(); floatNumber(creatureEl, '❄', 'buff'); break;
      case 'death': sfx.death(); sparkBurst(creatureEl, '#cfd8e6', 18); break;
      case 'resonance':
        sfx.resonance();
        toast(`${FACTIONS[ev.faction].mark} RESONANCE`, 800);
        break;
      case 'burn': toast(`${ev.name} burned — hand full`, 900); break;
      case 'turn': if (ev.side === 'player') { sfx.turn(); toast('YOUR TURN', 700); } break;
      case 'gameOver': break;
    }
  }
}

function afterAction() {
  refresh();
  drainEvents();
  if (state.over) {
    ui.busy = true;
    setTimeout(() => {
      renderEnd(state);
      show('screen-end');
      if (state.over === 'player') { sfx.win(); confettiEmbers(); }
      else sfx.lose();
      stopMusic();
    }, 950);
  }
}

function onHandCard(index) {
  if (!state || ui.busy || state.turn !== 'player' || state.over) return;
  if (ui.selectedHand === index) {
    clearSelection('Selection cleared. Click a glowing card to play it.');
    refresh();
    return;
  }
  const card = state.player.hand[index];
  if (!card) return;
  if (state.player.ember < card.cost) {
    sfx.error();
    ui.hint = `${card.name} costs ${card.cost} ember — you have ${state.player.ember}.`;
    refresh();
    return;
  }
  if (card.kind === 'creature' && state.player.board.length >= 5) {
    sfx.error();
    ui.hint = 'Your board is full (5 creatures). Attack or end the turn.';
    refresh();
    return;
  }
  if (needsTarget(card)) {
    const targets = legalTargets(state, 'player', card);
    if (!targets.length) {
      sfx.error();
      ui.hint = `${card.name} has no legal target right now.`;
      refresh();
      return;
    }
    ui.selectedHand = index;
    ui.attackerUid = null;
    ui.targets = targets;
    ui.hint = `Choose a target for ${card.name} (Esc cancels).`;
    refresh();
    return;
  }
  clearSelection('Click a glowing card, or a ready creature to attack.');
  playCard(state, 'player', index);
  afterAction();
}

function resolveTarget(target) {
  if (ui.selectedHand !== null) {
    const index = ui.selectedHand;
    clearSelection('Click a glowing card, or a ready creature to attack.');
    playCard(state, 'player', index, target);
    afterAction();
    return true;
  }
  if (ui.attackerUid !== null) {
    const uid = ui.attackerUid;
    clearSelection('Click a glowing card, or a ready creature to attack.');
    attack(state, 'player', uid, target);
    afterAction();
    return true;
  }
  return false;
}

function onCreature(side, uid) {
  if (!state || ui.busy || state.turn !== 'player' || state.over) return;
  const asTarget = ui.targets.find((t) => t.kind === 'creature' && t.uid === uid);
  if (asTarget) { resolveTarget(asTarget); return; }
  if (side !== 'player') {
    if (ui.attackerUid !== null) {
      sfx.error();
      ui.hint = 'A Guard blocks that attack — strike the Guard first.';
      refresh();
    }
    return;
  }
  const creature = state.player.board.find((c) => c.uid === uid);
  if (!creature) return;
  if (!creature.ready) {
    sfx.error();
    ui.hint = creature.frozen
      ? `${creature.name} is frozen and cannot attack.`
      : `${creature.name} is resting — it attacks next turn (Swift ones strike at once).`;
    refresh();
    return;
  }
  ui.attackerUid = uid;
  ui.selectedHand = null;
  ui.targets = attackTargets(state, 'player');
  ui.hint = `${creature.name} ready: click an enemy creature or the rival hero.`;
  refresh();
}

function onHero(side) {
  if (!state || ui.busy || state.turn !== 'player' || state.over) return;
  const asTarget = ui.targets.find((t) => t.kind === 'hero' && t.side === side);
  if (asTarget) { resolveTarget(asTarget); return; }
  if (side === 'rival' && ui.attackerUid !== null) {
    sfx.error();
    ui.hint = 'A Guard stands in the way — attack the Guard first.';
    refresh();
  }
}

function playerEndsTurn() {
  if (!state || ui.busy || state.turn !== 'player' || state.over) return;
  clearSelection(`${state.rival.name} takes the turn…`);
  ui.busy = true;
  endTurn(state, 'player');
  afterAction();
  rivalLoop();
}

function rivalLoop() {
  if (state.over) { ui.busy = false; return; }
  setTimeout(() => {
    const result = rivalStep(state);
    afterAction();
    if (state.over) { ui.busy = false; return; }
    if (result === 'acted') rivalLoop();
    else {
      ui.busy = false;
      clearSelection('Your turn: click a glowing card, or a ready creature to attack.');
      refresh();
      drainEvents();
    }
  }, 780);
}

function startDuel() {
  state = newDuel({ difficulty, seed: seed + Math.floor(Math.random() * 997) });
  ui.busy = false;
  clearSelection('Your turn: click a glowing card to play it. Chain one faction for Resonance!');
  show('screen-table');
  refresh();
  state.events = [];
  startMusic();
  toast('YOUR TURN', 900);
}

function toggleHelp(force) {
  const overlay = $('overlay-help');
  const showIt = force ?? overlay.classList.contains('hidden');
  overlay.classList.toggle('hidden', !showIt);
}

function toggleMute() {
  const nowMuted = setMuted(!isMuted());
  $('btn-mute').textContent = nowMuted ? 'Sound: off (M)' : 'Sound: on (M)';
  if (!nowMuted && state && !state.over) startMusic();
}

function bindControls() {
  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      difficulty = btn.dataset.diff;
      document.querySelectorAll('.diff-btn').forEach((b) =>
        b.classList.toggle('chosen', b === btn));
      sfx.draw();
    });
  });
  $('btn-start').addEventListener('click', startDuel);
  $('btn-again').addEventListener('click', startDuel);
  $('btn-menu').addEventListener('click', () => { show('screen-title'); stopMusic(); });
  $('btn-end-turn').addEventListener('click', playerEndsTurn);
  $('btn-help').addEventListener('click', () => toggleHelp(true));
  $('btn-how-title').addEventListener('click', () => toggleHelp(true));
  $('btn-close-help').addEventListener('click', () => toggleHelp(false));
  $('btn-mute').addEventListener('click', toggleMute);
  $('btn-concede').addEventListener('click', () => {
    if (!state || state.over) return;
    concede(state, 'player');
    afterAction();
  });
  document.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 'h') { toggleHelp(); return; }
    if (key === 'm') { toggleMute(); return; }
    if (key === 'escape') {
      if (!$('overlay-help').classList.contains('hidden')) toggleHelp(false);
      else { clearSelection('Selection cleared.'); refresh(); }
      return;
    }
    if (!$('screen-title').classList.contains('hidden')) {
      if (key === 'enter' || key === ' ') { ev.preventDefault(); startDuel(); }
      return;
    }
    if (!$('screen-end').classList.contains('hidden')) {
      if (key === 'enter' || key === ' ') { ev.preventDefault(); startDuel(); }
      return;
    }
    if (key === ' ' || key === 'enter') { ev.preventDefault(); playerEndsTurn(); return; }
    const n = Number(key);
    if (n >= 1 && n <= 7) onHandCard(n - 1);
  });
}

function fitStage() {
  const stage = $('stage');
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
  stage.style.transformOrigin = 'top center';
  stage.style.marginTop = `${Math.max(0, (innerHeight - 800 * scale) / 2)}px`;
}

function boot() {
  startEmberField($('embers'));
  renderTitleFan(['pyre-phoenix', 'tide-serpent', 'elder-treant', 'nightmare', 'ember-knight']
    .map((id) => CARD_POOL.find((c) => c.id === id)));
  bindControls();
  fitStage();
  addEventListener('resize', fitStage);

  // Screenshot states: real renders of real game states (see shots.json).
  if (shot === 'title') { show('screen-title'); return; }
  if (shot === 'table') {
    state = demoState('table', seed);
    ui.hint = 'Resonance brewing: Flame Javelin after Magma Hound deals 4. Click a ready creature to attack.';
    show('screen-table');
    refresh();
    // Pre-select the Flame Javelin so its targets glow in the render.
    const idx = state.player.hand.findIndex((c) => c.id === 'flame-javelin');
    if (idx >= 0) {
      ui.selectedHand = idx;
      ui.targets = legalTargets(state, 'player', state.player.hand[idx]);
      refresh();
    }
    return;
  }
  if (shot === 'win' || shot === 'lose') {
    state = demoState(shot, seed);
    renderEnd(state);
    show('screen-end');
    return;
  }
  show('screen-title');
}

boot();

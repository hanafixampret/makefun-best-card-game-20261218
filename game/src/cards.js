// Card pool for Emberfall Duel: four factions told apart by colour and shape.
// Ember = orange triangle, Tide = blue circle, Thorn = green diamond,
// Void = violet star. Every card is an original invention for this game.

export const FACTIONS = {
  ember: { label: 'Ember', mark: '▲', colour: '#ff9d5c', deep: '#571c10', glow: '#ffb347' },
  tide:  { label: 'Tide',  mark: '●', colour: '#6fd3ff', deep: '#0f3355', glow: '#6fd3ff' },
  thorn: { label: 'Thorn', mark: '◆', colour: '#a8e063', deep: '#1c4623', glow: '#a8e063' },
  void:  { label: 'Void',  mark: '✦', colour: '#d29bff', deep: '#38195c', glow: '#d29bff' },
};

// kind: 'creature' | 'spell'. target: 'none' | 'enemy' | 'anyCreature' |
// 'ownCreature' | 'enemyCreature'. fx names are resolved in state.js.
export const CARD_POOL = [
  // ---- Ember: burn fast, hit first ----
  { id: 'cinder-imp', faction: 'ember', kind: 'creature', name: 'Cinder Imp', cost: 1, atk: 2, hp: 1,
    keywords: ['Swift'], text: '<b>Swift</b>. A giggle, a spark, a singed eyebrow.', art: 'imp' },
  { id: 'magma-hound', faction: 'ember', kind: 'creature', name: 'Magma Hound', cost: 2, atk: 3, hp: 2,
    keywords: [], text: 'It fetches. The stick is never the same again.', art: 'hound' },
  { id: 'ember-knight', faction: 'ember', kind: 'creature', name: 'Ember Knight', cost: 3, atk: 3, hp: 4,
    keywords: ['Guard'], text: '<b>Guard</b>. Her oath is written in ash and kept in fire.', art: 'knight' },
  { id: 'pyre-phoenix', faction: 'ember', kind: 'creature', name: 'Pyre Phoenix', cost: 5, atk: 5, hp: 4,
    keywords: ['Spark 2'], text: '<b>Spark 2</b>: strikes a random enemy for 2 when played.', art: 'phoenix' },
  { id: 'flame-javelin', faction: 'ember', kind: 'spell', name: 'Flame Javelin', cost: 2,
    target: 'enemy', fx: 'damage', amount: 3, text: 'Deal <b>3 damage</b> to an enemy creature or the rival hero.', art: 'javelin' },
  { id: 'stoke', faction: 'ember', kind: 'spell', name: 'Stoke the Coals', cost: 0,
    target: 'none', fx: 'stoke', amount: 2, text: 'Gain <b>2 ember</b> this turn. Draw a card.', art: 'coals' },

  // ---- Tide: draw, freeze, endure ----
  { id: 'mist-sprite', faction: 'tide', kind: 'creature', name: 'Mist Sprite', cost: 1, atk: 1, hp: 2,
    keywords: ['Draw'], text: '<b>Draw</b> a card when played. It knows every secret the fog keeps.', art: 'sprite' },
  { id: 'reef-guardian', faction: 'tide', kind: 'creature', name: 'Reef Guardian', cost: 3, atk: 2, hp: 6,
    keywords: ['Guard'], text: '<b>Guard</b>. The tide breaks on it, and so do armies.', art: 'turtle' },
  { id: 'tide-serpent', faction: 'tide', kind: 'creature', name: 'Tide Serpent', cost: 4, atk: 4, hp: 4,
    keywords: ['Swift'], text: '<b>Swift</b>. You see the fin a heartbeat too late.', art: 'serpent' },
  { id: 'frost-nova', faction: 'tide', kind: 'spell', name: 'Frost Nova', cost: 3,
    target: 'none', fx: 'freezeAll', amount: 1, text: '<b>Freeze</b> all enemy creatures and deal <b>1 damage</b> to each.', art: 'nova' },
  { id: 'healing-rain', faction: 'tide', kind: 'spell', name: 'Healing Rain', cost: 2,
    target: 'none', fx: 'heal', amount: 6, text: 'Restore <b>6 life</b> to your hero. Draw a card.', art: 'rain' },

  // ---- Thorn: grow huge, hold the line ----
  { id: 'bramble-cub', faction: 'thorn', kind: 'creature', name: 'Bramble Cub', cost: 1, atk: 1, hp: 3,
    keywords: [], text: 'Mostly thorns. Entirely determined.', art: 'cub' },
  { id: 'thorn-archer', faction: 'thorn', kind: 'creature', name: 'Thorn Archer', cost: 2, atk: 2, hp: 2,
    keywords: ['Spark 1'], text: '<b>Spark 1</b>: strikes a random enemy for 1 when played.', art: 'archer' },
  { id: 'elder-treant', faction: 'thorn', kind: 'creature', name: 'Elder Treant', cost: 6, atk: 6, hp: 8,
    keywords: ['Guard'], text: '<b>Guard</b>. Older than the table. Older than the game.', art: 'treant' },
  { id: 'wild-growth', faction: 'thorn', kind: 'spell', name: 'Wild Growth', cost: 2,
    target: 'ownCreature', fx: 'buff', amount: 2, text: 'Give one of your creatures <b>+2/+2</b>.', art: 'growth' },
  { id: 'root-snare', faction: 'thorn', kind: 'spell', name: 'Root Snare', cost: 1,
    target: 'enemyCreature', fx: 'snare', amount: 1, text: '<b>Freeze</b> an enemy creature and deal <b>1 damage</b> to it.', art: 'snare' },

  // ---- Void: drain and devour ----
  { id: 'shade-wisp', faction: 'void', kind: 'creature', name: 'Shade Wisp', cost: 2, atk: 2, hp: 1,
    keywords: ['Leech'], text: '<b>Leech</b>: heals your hero for the damage it deals.', art: 'wisp' },
  { id: 'void-reaper', faction: 'void', kind: 'creature', name: 'Void Reaper', cost: 4, atk: 4, hp: 3,
    keywords: ['Leech'], text: '<b>Leech</b>. It harvests what the candlelight misses.', art: 'reaper' },
  { id: 'nightmare', faction: 'void', kind: 'creature', name: 'Nightmare', cost: 6, atk: 7, hp: 5,
    keywords: ['Swift'], text: '<b>Swift</b>. It gallops out of the dream you just woke from.', art: 'nightmare' },
  { id: 'soul-drain', faction: 'void', kind: 'spell', name: 'Soul Drain', cost: 3,
    target: 'enemy', fx: 'drain', amount: 3, text: 'Deal <b>3 damage</b> to an enemy. Heal your hero for 3.', art: 'drain' },
  { id: 'mind-rend', faction: 'void', kind: 'spell', name: 'Mind Rend', cost: 2,
    target: 'enemy', fx: 'rend', amount: 2, text: 'Deal <b>2 damage</b> to an enemy. Draw a card.', art: 'rend' },
];

export const cardById = (id) => CARD_POOL.find((c) => c.id === id);

// A 30-card duelling deck: two copies of most of the pool, weighted so the
// early turns always have a play and the late game has finishers.
export function buildDeck(rng) {
  const recipe = [
    'cinder-imp', 'cinder-imp', 'mist-sprite', 'mist-sprite', 'bramble-cub', 'bramble-cub',
    'magma-hound', 'magma-hound', 'thorn-archer', 'thorn-archer', 'shade-wisp', 'shade-wisp',
    'ember-knight', 'ember-knight', 'reef-guardian', 'reef-guardian', 'flame-javelin',
    'root-snare', 'wild-growth', 'healing-rain', 'stoke', 'mind-rend',
    'tide-serpent', 'void-reaper', 'frost-nova', 'soul-drain',
    'pyre-phoenix', 'elder-treant', 'nightmare', 'flame-javelin',
  ];
  const deck = recipe.map((id) => ({ ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Deterministic little RNG so ?seed= screenshots and tests replay exactly.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---- card art: small original SVG scenes, one silhouette per card ----
const SKY = {
  ember: ['#ff9d3c', '#7a2410'], tide: ['#2e7fb8', '#0a2a4a'],
  thorn: ['#5da24a', '#14301c'], void: ['#7a3fb8', '#1e0f36'],
};
const BODY = {
  ember: '#3a1408', tide: '#08263f', thorn: '#0f2a14', void: '#160a2a',
};

export function cardArtSvg(card) {
  const [hi, lo] = SKY[card.faction];
  const body = BODY[card.faction];
  const glow = FACTIONS[card.faction].glow;
  const scene = ART_SCENES[card.art] ? ART_SCENES[card.art](body, glow) : ART_SCENES.wisp(body, glow);
  return `<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/>
    </linearGradient></defs>
    <rect width="120" height="84" fill="url(#sky-${card.id})"/>
    <circle cx="96" cy="16" r="9" fill="${glow}" opacity="0.85"/>
    <path d="M0 70 Q30 58 60 68 T120 64 V84 H0 Z" fill="rgba(0,0,0,0.35)"/>
    ${scene}</svg>`;
}

const eyes = (x, y, gap, glow) =>
  `<circle cx="${x - gap}" cy="${y}" r="2.6" fill="${glow}"/><circle cx="${x + gap}" cy="${y}" r="2.6" fill="${glow}"/>`;

const ART_SCENES = {
  imp: (b, g) => `<path d="M60 26 L44 12 L50 30 Q38 44 46 62 L74 62 Q82 44 70 30 L76 12 Z" fill="${b}"/>${eyes(60, 42, 7, g)}<path d="M50 54 Q60 60 70 54" stroke="${g}" stroke-width="3" fill="none"/>`,
  hound: (b, g) => `<path d="M28 58 Q26 40 44 36 L76 34 Q94 34 96 48 L88 52 L84 66 L74 66 L72 54 L46 54 L42 66 L32 66 Z" fill="${b}"/><path d="M90 36 L104 24 L100 42 Z" fill="${b}"/>${eyes(88, 44, 0, g)}<path d="M30 44 Q16 38 14 26" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  knight: (b, g) => `<path d="M60 14 L74 26 V58 L60 70 L46 58 V26 Z" fill="${b}"/><path d="M60 14 Q74 4 84 12 Q72 16 66 24 Z" fill="${g}"/><rect x="50" y="34" width="20" height="5" rx="2" fill="${g}"/><path d="M60 44 L66 56 H54 Z" fill="${g}"/>`,
  phoenix: (b, g) => `<path d="M60 62 Q34 58 18 30 Q40 38 50 34 Q44 18 56 8 Q58 22 66 28 Q82 14 100 22 Q86 44 68 52 Q78 60 72 70 Q64 62 60 62Z" fill="${b}"/>${eyes(62, 34, 5, g)}<path d="M48 66 Q60 78 76 68" stroke="${g}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  javelin: (b, g) => `<path d="M22 70 L84 14" stroke="${b}" stroke-width="6" stroke-linecap="round"/><path d="M84 14 L98 6 L92 22 Z" fill="${g}"/><path d="M30 62 Q14 66 12 78 Q26 78 34 70Z" fill="${g}" opacity="0.8"/>`,
  coals: (b, g) => `<ellipse cx="60" cy="66" rx="38" ry="12" fill="${b}"/><circle cx="42" cy="60" r="9" fill="${g}"/><circle cx="62" cy="56" r="11" fill="#ff7a2e"/><circle cx="80" cy="61" r="8" fill="${g}"/><path d="M60 44 Q50 30 60 16 Q72 30 62 44Z" fill="#ffd98a"/>`,
  sprite: (b, g) => `<circle cx="60" cy="42" r="17" fill="${b}"/><path d="M46 34 Q24 20 16 34 Q30 44 44 44Z" fill="${g}" opacity="0.75"/><path d="M74 34 Q96 20 104 34 Q90 44 76 44Z" fill="${g}" opacity="0.75"/>${eyes(60, 40, 6, g)}<path d="M52 52 Q60 57 68 52" stroke="${g}" stroke-width="3" fill="none"/>`,
  turtle: (b, g) => `<path d="M24 62 Q26 34 60 32 Q94 34 96 62 Z" fill="${b}"/><path d="M40 62 L48 44 H72 L80 62 M48 44 L60 34 L72 44" stroke="${g}" stroke-width="3" fill="none"/><circle cx="102" cy="54" r="8" fill="${b}"/>${eyes(104, 52, 0, g)}`,
  serpent: (b, g) => `<path d="M14 70 Q40 44 58 62 Q74 78 88 52 Q96 36 84 26" stroke="${b}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M84 26 L98 16 L96 34 Z" fill="${b}"/>${eyes(90, 26, 0, g)}<path d="M34 58 L28 44 L44 52Z" fill="${g}"/>`,
  nova: (b, g) => `<g stroke="${g}" stroke-width="4" stroke-linecap="round"><path d="M60 12 V72 M30 27 L90 57 M90 27 L30 57"/></g><circle cx="60" cy="42" r="10" fill="#eaf7ff"/><circle cx="60" cy="42" r="5" fill="${g}"/>`,
  rain: (b, g) => `<ellipse cx="60" cy="26" rx="34" ry="15" fill="${b}"/><g stroke="${g}" stroke-width="4" stroke-linecap="round"><path d="M36 48 l-5 14 M56 50 l-5 14 M76 48 l-5 14 M92 44 l-5 12"/></g><path d="M60 66 c6 8 6 13 0 16 c-6-3-6-8 0-16Z" fill="#bfe9ff"/>`,
  cub: (b, g) => `<circle cx="60" cy="48" r="21" fill="${b}"/><path d="M44 34 L36 18 L52 28 M76 34 L84 18 L68 28" fill="${b}"/>${eyes(60, 46, 8, g)}<ellipse cx="60" cy="56" rx="6" ry="4.5" fill="${g}"/><path d="M40 66 l-8 8 M80 66 l8 8" stroke="${b}" stroke-width="7" stroke-linecap="round"/>`,
  archer: (b, g) => `<path d="M44 74 Q40 44 52 30 Q64 44 60 74Z" fill="${b}"/><circle cx="52" cy="24" r="9" fill="${b}"/>${eyes(52, 24, 4, g)}<path d="M78 16 Q96 42 78 70" stroke="${g}" stroke-width="4" fill="none"/><path d="M78 16 V70 M60 43 H92 M92 43 l-9-5 M92 43 l-9 5" stroke="#fff3da" stroke-width="3" fill="none"/>`,
  treant: (b, g) => `<path d="M52 78 L56 48 L40 34 M64 78 L62 48 L82 30 M58 44 L58 24" stroke="${b}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="42" cy="26" r="15" fill="${b}"/><circle cx="78" cy="22" r="17" fill="${b}"/><circle cx="60" cy="14" r="14" fill="${b}"/>${eyes(59, 40, 5, g)}`,
  growth: (b, g) => `<path d="M60 78 Q58 50 60 34" stroke="${b}" stroke-width="7" fill="none"/><path d="M60 44 Q36 44 28 22 Q54 24 60 44Z" fill="${g}"/><path d="M60 36 Q84 36 92 14 Q66 16 60 36Z" fill="#c6f08a"/><circle cx="60" cy="26" r="7" fill="#fff3da"/>`,
  snare: (b, g) => `<path d="M16 76 Q40 52 60 66 Q82 80 104 56" stroke="${b}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M38 62 l-6-14 M66 70 l2-16 M90 62 l10-12" stroke="${g}" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="40" r="13" fill="none" stroke="${g}" stroke-width="4"/>`,
  wisp: (b, g) => `<path d="M60 14 Q82 34 78 54 Q74 68 64 62 Q60 74 52 62 Q40 68 42 50 Q44 30 60 14Z" fill="${b}"/>${eyes(60, 42, 7, g)}<ellipse cx="60" cy="54" rx="5" ry="7" fill="${g}"/>`,
  reaper: (b, g) => `<path d="M52 78 L56 36 Q60 20 72 24 Q84 30 80 48 L84 78Z" fill="${b}"/><circle cx="67" cy="36" r="10" fill="#e8ddff"/>${eyes(67, 36, 4, '#38195c')}<path d="M84 78 L92 22" stroke="${b}" stroke-width="5"/><path d="M92 22 Q112 26 110 44 Q100 32 90 34Z" fill="${g}"/>`,
  nightmare: (b, g) => `<path d="M26 60 Q24 40 44 36 L74 34 Q92 34 94 48 L86 52 L82 68 L72 68 L70 54 L44 54 L40 68 L30 68Z" fill="${b}"/><path d="M88 36 L102 20 L100 42Z" fill="${b}"/><path d="M74 32 Q66 16 50 14 Q64 24 64 36Z" fill="${g}"/>${eyes(88, 44, 0, '#ff5340')}<path d="M28 42 Q12 44 10 30" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  drain: (b, g) => `<circle cx="38" cy="42" r="17" fill="none" stroke="${g}" stroke-width="5"/><path d="M52 42 Q72 30 84 42 Q72 54 52 42Z" fill="${g}"/><circle cx="92" cy="42" r="10" fill="${b}"/>${eyes(92, 40, 4, g)}`,
  rend: (b, g) => `<path d="M34 16 L52 68 M58 12 L72 64 M82 16 L90 58" stroke="${g}" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="42" r="24" fill="none" stroke="${b}" stroke-width="4" stroke-dasharray="6 7"/>`,
};

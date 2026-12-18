# Emberfall Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/hanafixampret/makefun-best-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/hanafixampret/makefun-best-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original browser card duel. Four factions — Ember, Tide, Thorn and Void —
fight over a candlelit table: spend ember to summon creatures and cast spells,
chain same-faction plays for Resonance bonuses, guard your hero, and read the
rival duelist's board before you commit. Three difficulties, a battle log,
synthesized sound, and full keyboard + mouse play. No build step and no
network: open `game/index.html` in desktop Chrome, or serve `game/` with any
static server.

Entry for the make.fun best-card-game bounty:
https://make.fun/bounty/best-card-game-20261218-0000

## Play

- Click a card in hand (or press 1–7), then click a target if it needs one.
- Click one of your ready creatures, then an enemy creature or the rival hero.
- End turn with the button or Space. H opens help, M mutes.
- Reduce the rival hero to 0 life before yours falls. Guard creatures must be
  attacked first; Swift creatures attack the turn they arrive; Leech heals
  your hero; Spark strikes when played; Frozen creatures skip an attack.

## Layout

- `game/` — the static game (index.html, style.css, src/*.js modules)
- `screenshots/` — real renders of the game
- `main.ts` — hand-in program: copies game/ + screenshots/ to the output
  directory and writes dossier.json via vendor/makefun-game.ts
- `vendor/makefun-game.ts` — the kit library, unchanged

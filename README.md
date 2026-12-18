# Lantern Duel

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/regret-1029/lantern-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/regret-1029/lantern-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A card game of the longest night. Three stone shrines stand dark along
a river, and you duel rival keepers with hands of living lantern-cards:
spend ember to hang a lantern in one of three lanes, then end your turn
and every lantern you own flares across its lane — burning the rival
lantern facing it (spill-over reaches the keeper) or striking the
keeper directly through an open lane and kindling that shrine. Kindle
all three shrines twice, or snuff the rival keeper to zero life.

Both hands are face-up on the table, so every play is a read and a
counter. Suits form a cycle — Ember (orange flame) beats Leaf (green
leaf) beats River (blue droplet) beats Ember, Moon (violet crescent)
is wild — worth +2 flare, told by colour and shape. Lanterns burn down
1 wick each time they strike, so big lanterns are clocks, not walls.
Keywords: Swift strikes on entry, Bright bursts when it dies, Sturdy
shrugs off damage, Kindling banks ember, Soothe mends the keeper.
Beat Mina the Wick-Keeper, Old Tam of the Ferry and the Pale Abbess in
a row, drafting a new card after each victory.

All art is canvas vector drawing; all sound is WebAudio synth (paper,
glass, flame, shrine bells). No libraries, no network, no storage.
Keyboard and mouse both play the whole game.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. Keys: 1–7 pick a card,
Q/W/E choose a lane, Space ends the turn, arrows + Enter drive menus,
P pause, M mute, R restart, H help.

## Layout

- `game/src/config.js` — the 22-card catalogue, suits and keepers
- `game/src/state.js` — decks, lanes, shrines and combat resolution
- `game/src/play.js` — playing cards, spells, turn flow and keeper AI
- `game/src/render-cards.js` — card faces and lantern art
- `game/src/render-board.js` — night river, shrines, keeper badges
- `game/src/render-ui.js` — the duel table, hands, HUD and log
- `game/src/render-screens.js` — title, draft, victory, defeat, help
- `game/src/input.js`, `game/src/main.js`, `game/src/audio.js`,
  `game/src/random.js`, `game/src/shots.js`

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
the vendored `vendor/makefun-game.ts`. Screenshots are real renders of
the game's own code (`?shot=1..4` staged states).

# Turkey Run — Escape from Thanksgiving

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/sagaevil530/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/sagaevil530/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

You are a turkey on Thanksgiving morning, and the farmer is coming with his carving knife. Run 1000 metres from the farmyard, through the barnyard and into the kitchen, and reach the woods — jump the fences and hay bales, slide under the swinging carving knives and hanging pots, dodge the oven flames and the rolling pumpkins, and grab the corn on the way. Three lives; get caught three times and you are dinner.

## How to play

- **Space / ↑ / W / click** — jump
- **↓ / S** — slide under knives and pots
- **Shift / X** — dash
- **P** — pause, **M** — mute, **R** — run again

Score comes from distance and corn (+10), golden corn (+50) and pie slices (+25). The farmer closes in every time you stumble — run clean and he falls behind.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No network request, no build step — the game is plain static files under `game/`, all art drawn in code, all sound synthesised with WebAudio.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`).

## Screenshots

The four screenshots under `screenshots/` are real renders of the game's own code, staged with `?shot=` (`shots.json`): a run in play, the title screen, the kitchen stage, and the caught end screen.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

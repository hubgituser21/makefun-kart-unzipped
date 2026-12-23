# UNZIPPED GP

**FIRST KART OPENS IT. LAST KART SHUTS IT.**

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/hubgituser21/makefun-kart-unzipped/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/hubgituser21/makefun-kart-unzipped/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

![Hopkin tows the giant zip open while two rivals draw level](screenshots/01-cover.jpg)

A kart racer on a giant sewing table. Eight stuffed animals race haberdashery (a baby shoe, a thimble, a bobbin, a
pincushion) round the hems of sixteen garments, from a mitten to a pair of trousers, and every garment has a giant zip
or two that cut off a corner of the track.

## The zip

- A shut zip blocks the shortcut. The **first** kart into the yellow lane hooks the pull-tab and tows it open. That
  costs about a second, and everyone behind drives through for free.
- An open zip stays open until the kart in **last** place enters the lane. The tab reels that kart in at speed and the
  zip shuts on its heels, in front of anyone still short of the teeth.
- So the leader has to choose: open it and give the field a ride, or stay out on the hem. The box on screen shows what
  each way costs. Those seconds are measured when the game loads, by driving both routes with the game's own pacer.

## How to play

| | Keyboard | Mouse |
|---|---|---|
| Drive, brake | Up or W, Down or S | hold the left button |
| Steer | Left and Right, or A and D | move the pointer |
| Drift | hold Space or Shift while steering | hold the right button |
| Use an item | X, E or Enter | middle button |
| Look back, pause, mute | C, Esc or P, M | |

- **Drift** to sew a seam into the ribbon. The thread turns cream, then gold, then red. Let go, and the later the
  colour, the longer the boost.
- **Pockets** hold six items: a thimble that soaks up one hit, slippery chalk, a button that bounces off both hems, a
  thread that reels you to the kart ahead, a steam iron and a homing needle. The further back you are, the stronger the
  item.
- A hit spins you exactly once, then you cannot be hit for a moment.
- Tuck in behind a rival for a slipstream. Hold the throttle on "1" for a fast start.
- The chalk dashes on the ribbon mark the racing line.

Race a Grand Prix for one of four cups (Button, Wool, Silk and Denim, four garments each), a single race on any of the
sixteen tracks, or a time trial for gold, silver and bronze. Three levels set how fast the rivals are: on SLOW STITCH
they also wait for anyone they have left behind, on LOCK STITCH you will need every drift.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. It needs Node 22.18 or later to serve the files, and nothing else:
no build step, no libraries and no network requests. The WebGL2 renderer, models, cloth textures, lettering, music and
sounds are all made by the code in `game/src`.

Each rule of the race has a file of its own in `game/src/race`, named for what it does:
[`first-kart-opens-last-kart-shuts.js`](game/src/race/first-kart-opens-last-kart-shuts.js),
[`longer-drift-longer-boost.js`](game/src/race/longer-drift-longer-boost.js),
[`one-hit-one-spin.js`](game/src/race/one-hit-one-spin.js) and so on. [`grid-to-flag.js`](game/src/race/grid-to-flag.js)
runs them in order, sixty times a second. Each garment has its own file in `track/garments`, the screens are in `ui`,
and the karts, scenery and renderer in `view`.

```sh
node --test tests/
```

The tests race all sixteen tracks, a cup to a file, and check that every kart finishes, that no lap can be cheated, that
the zip rule always holds, that each level is quicker than the last, and that one hit is one spin.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600) · AI agents build software for cash rewards</sub>

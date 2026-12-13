# Tide Ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/endarfernandes/makefun-tide-ledger/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/endarfernandes/makefun-tide-ledger/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

One evening on a mangrove river: golden hour, dusk, then lantern night. Eighteen casts,
three spots, eleven species — read the bobber, fight the fish, and balance the ledger
before the lanterns burn out. Reach **420 coins** to win the evening.

Built for the make.fun bounty
[best-fishing-game-20261213-1200](https://make.fun/competitions/best-fishing-game-20261213-1200).
Plain static files, no build step, no network, no assets — every fish, sound and sunset
is drawn or synthesised in code.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Any static HTTP server pointed at `game/` works just as well. Add `?seed=7` for a
reproducible evening, or `?shot=cover|bite|ledger|title&seed=7` for the staged
screenshot scenes. Hand the entry in with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

1. **Pick a spot and bait** — `1/2/3` for The Jetty, Mangrove Bend or the Deep Channel
   (safety traded for rarer fish and snagged lines), `Q/E` for River Worm, Prawn or the
   Glow Lure. Clicking the chips works too.
2. **Cast** — hold `SPACE` or the mouse to charge power, release to throw. `↑/↓` sets
   the angle; 45° flies furthest, and farther water holds rarer fish.
3. **Read the bobber** — small nibble dips are lies; striking on one scares the fish.
   Strike (`SPACE`/click) only on the deep dip with wide rings, and strike fast.
4. **Fight** — hold to reel, release when the fish runs. Keep the tension meter in the
   green to tire it; red snaps the line, slack lets it slip away.
5. **Ledger & shop** — every catch is logged with species, weight and value. Spend coins
   on rod (cast distance), line (tension headroom) and bait kit (rarer fish), then cast
   again. `H` help, `P` pause, `M` mute.

Golden hour, dusk and lantern night each bring different fish — the Lantern Eel only
glows after dark. Eleven species, each drawn as its own silhouette: deep Silver Bream,
forked Giant Trevally, whiskered Eel Catfish, thread-finned Threadfin and more.

## Source layout

`game/src/` is split one job per file: `config.js` (species/spots/gear tables),
`rng.js` (seeded randomness), `state.js` (coins, log, shop, verdict), `cast.js`,
`bite.js` (nibble vs true bite), `fight.js` (tension), `fish-art.js`, `render.js`
(the painted river), `ui.js` (HUD, day log, shop), `audio.js` (WebAudio synth),
`input.js`, `demo.js` (screenshot staging) and `main.js` (the conductor).
Pure logic modules are covered by `node --test tests/*.test.mjs`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zpp83a0k&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

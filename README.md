# Dawnline — Mirror Lake Fishing

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Fajargh/best-fishing-game-20261213-1200-001/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Fajargh/best-fishing-game-20261213-1200-001/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete, original fishing game for desktop Chrome — keyboard and mouse, no build
step, no network. Serve `game/` with any static server and open `index.html`.

## How to play

- **Pick a spot** with `1` / `2` / `3` (or click): Reed Shallows, Sunken Dock, or the
  Deep Channel. Each holds different fish, and the tabs hint at what is biting now.
- **Time matters.** A day runs First Light → Morning → High Sun → Golden Hour → Last
  Light. Sunperch feed at dawn, catfish and moon eels wake at dusk, and the legendary
  Old King Sturgeon only stirs in the deep channel at last light.
- **Cast:** hold `SPACE` or the mouse to charge, release into the green sweet water.
  Better rods reach farther and steady the charge.
- **Strike:** nibbles are liars. Wait for the bobber to plunge and `STRIKE!` to flash,
  then press `SPACE` or click inside the window.
- **Fight:** hold to reel, ease off when the fish telegraphs a surge. Keep the tension
  needle in the green — too hot snaps the line, too slack shakes the hook free.
- **Count and spend:** every landed fish is weighed, valued, and entered in the catch
  log (`L`), which shows what the day was worth. Spend coins in the tackle shop on
  rods, lures, and line — each tier changes the cast, the bites, and the fight.
- Twelve casts a day, then the day's summary and first light tomorrow. `M` mutes.

Eight species, each drawn true to kind: Reed Minnow, Sunperch, Mirror Carp, Dock
Catfish, Glass Pike, Ember Koi, Moon Eel, and the Old King Sturgeon.

## Source layout

- `game/src/species.js` — spots, hours, the fish catalogue, who bites where and when
- `game/src/gear.js` — tackle shop tiers and the stats they change
- `game/src/water.js` — Mirror Lake: sky by hour, far shore, dock, angler, ripples
- `game/src/fishArt.js` — each species' silhouette, pattern, and fins
- `game/src/casting.js` — cast arc, sweet water, bite timing
- `game/src/fight.js` — tension band, surges, snap/slack danger
- `game/src/panels.js` — HUD, meters, catch card, log and shop
- `game/src/audio.js` — synthesised water, line, and coin sounds (no audio files)
- `game/src/main.js` — the state machine tying it together
- `main.ts` — hands `game/` and `screenshots/` in with the make.fun dossier

<sub>Entered on [make.fun](https://make.fun/?ref=8cvj6bwy&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

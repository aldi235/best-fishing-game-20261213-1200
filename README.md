# Duskwater Angler

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/aldi235/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/aldi235/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game in the browser: one dock, four waters, fourteen
original fish, and a legend that only rises at dusk.

![Sunset at the Ember Estuary](screenshots/1-cover.jpg)

## How it plays

- **Cast** — hold Space (or the mouse) to charge the power meter, release to
  throw. Power picks the water: shallows, mid-water, or the deep drop where
  the big rare fish live.
- **Bite** — small bobber dips are nibbles; strike on the big dip and the red
  **!** to set the hook.
- **Reel** — hold to wind in, release to give line. Keep the tension bar in
  the green: red tension strains the line until it snaps. Fish telegraph
  **SURGE** and **THRASH** moods — read them, don't mash.
- **Spots & hours** — keys 1–4 move between Lantern Pier, Mistfall Lake,
  Coral Reef Edge and Ember Estuary. Dawn, midday, sunset and night each wake
  different species; the HUD shows fish activity so moving is informed.
- **The day** — the clock runs 06:00–22:00 against a 600-coin target. Sell
  the creel in the tackle shop (**B**), upgrade rod, reel, line and bait
  (worms, shrimp, glow lures, royal roe — **Q** cycles bait), and fill the
  collection log (**L**) with all fourteen species and their records.
- **H** help, **P** pause, **M** mute. Sound is synthesized WebAudio; the
  game loads nothing over the network.

Fourteen species from Mud Minnow to the legendary Duskwater King, each with
its own hand-drawn body, pattern and fight. Gear changes the game: rods cast
farther, reels wind against a surge, better line forgives a heavy hand and
tilts the odds toward rarer fish.

## The fourteen fish

| Fish | Rarity | Where / when |
| --- | --- | --- |
| Mud Minnow | Common | everywhere shallow, dawn–dusk |
| Sun Perch | Common | pier & lake, morning |
| Reed Carp | Common | lake & estuary, mid-water |
| Glass Darter | Uncommon | pier & reef shallows |
| Ember Tetra | Uncommon | estuary & reef, dusk–night |
| Fog Pike | Uncommon | misty lake, dawn & dusk |
| Brine Bream | Uncommon | pier, reef, estuary |
| Lantern Eel | Rare | deep lake & estuary, night |
| Coral Grouper | Rare | reef drop, day–dusk |
| Tide Hunter | Rare | reef & estuary, turning tide |
| Moon Koi | Epic | lake, night–dawn |
| Storm Marlin | Epic | reef deep, day–dusk |
| Gilded Sturgeon | Epic | estuary deep, dusk–night |
| Duskwater King | Legendary | the deep, dusk–night, royal roe helps |

## Controls

| Input | Action |
| --- | --- |
| Hold Space / mouse | charge cast, then hold to reel |
| Release | throw the cast / give line |
| Tap Space on the **!** | set the hook |
| 1–4 | change fishing spot |
| Q | cycle bait |
| B / L / H / P / M | shop / log / help / pause / mute |

## Run it

Play: `node serve.ts`, then open http://localhost:8080 — or open
`game/index.html` directly in a desktop browser.

Hand in (what the grader runs): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to the output and writes `dossier.json`
with the vendored make.fun library. Node 22, standard library only.

## Layout

- `game/index.html` — the page; `game/src/` splits the game by job:
  `species.js` (the fourteen fish and who bites), `spots.js` (waters and
  hours), `gear.js` (rod/reel/line/bait), `state.js`, `fish-art.js`
  (hand-drawn canvas fish), `scene.js` (sky, water, dock, angler, line),
  `hud.js` (side panel, power meter, tension bar), `overlays.js` (title,
  shop, collection log), `audio.js`, `input.js`, `main.js` (the fishing
  machine: cast → bite → reel → landed).
- `main.ts` — the hand-in program; `vendor/makefun-game.ts` is the kit
  library, copied unchanged; `serve.ts` serves the game locally.
- `screenshots/` — four real renders of the game.

MIT licensed.

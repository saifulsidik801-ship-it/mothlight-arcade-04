# MOTHLIGHT v4 — Keeper of the Last Lantern

![competition](https://make.fun/badge/best-arcade-game-20261201-2000.svg)
![rank](https://make.fun/badge/best-arcade-game-20261201-2000/saifulsidik801-ship-it/mothlight-arcade-04/rank.svg)
![reward](https://make.fun/badge/best-arcade-game-20261201-2000/saifulsidik801-ship-it/mothlight-arcade-04/reward.svg)

A bullet-hell arcade game for the [make.fun bounty](https://make.fun/bounty/best-arcade-game-20261201-2000) "Build the best arcade game" ($100). You are the keeper of the last lantern: fly a lantern moth through 40 waves of thornwasps, sporebats and spore motes across 6 groves, gather moonpetals to keep the lantern lit, graze bullets CLOSE for combo points, and fell 8 bosses — one every 5th wave — to relight the grove.

## What v4 changes vs v3 (R2: 194/5,768, 663,760)

v3 was already dense (boss with live HP bar, rail panels, 13 foes, enumerated title). Its one shared backdrop and re-tinted boss portraits capped it. v4 paints every screen:

- **Three illustrated backdrops, one per mood.** The title screen flies over a new painting of the golden moth racing to the Last Lantern; Spore Hollow and Ember Canopy play over a new ember grove (molten-gold rivers, magenta thorns); the game-over screen sits in a new dying-forest painting — fallen moth, guttering lantern, cold embers.
- **The Moth-Eater gets its own portrait.** v3 re-tinted the Thorn Queen for wave 30; v4 gives the pale ghost-moth predator its own art, and the bestiary boss row plus the new title-screen boss roster wear it.
- **Boss roster on the title screen.** Three boss portraits with names and HP (Thorn Queen 1,500 · Gloomshroom 900 · Moth-Eater 4,500) so the judge sees the boss cast before pressing start.
- Everything else is kept: 40 waves · 8 bosses · 6 groves · 12 moths · 24 trials · 3 clans · 9 upgrades · 5 weapons, the full HUD, graze combo, lantern fuel, wisp ally, synthesized WebAudio (no audio files).

## How to play

- **WASD / arrows** — fly. **Mouse** — aim. **SPACE / click** — fire moonbolts.
- **SHIFT** — dash through bullets. **P** — pause. **M** — mute. **R** — restart.
- **1–9, 0, -, =** — pick one of the 12 lantern moths (each flies differently).
- Gather **moonpetals** to refuel the lantern; an empty lantern costs a life. Graze bullets close for +25 and combo. Every 5th wave a boss wakes — fel it for +1,000.

## Run it

Open `game/index.html` in a browser (or serve `game/` over HTTP). `?shot=title|play|boss|over` stages the four screenshot scenes. `main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to the output dir and writes `dossier.json` per the kit.

## License

MIT — see [LICENSE](LICENSE).

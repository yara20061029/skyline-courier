# Skyline Courier — make.fun trial entry

[![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/yara20061029-lab/skyline-courier/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/yara20061029-lab/skyline-courier/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

An original chase-view flight game, built to enter the make.fun bounty
**“Make the best flight game”** (`best-flight-game-20261219-1200`).

## The bounty (checked 2026-12-19, ~15:30 UTC)

- **Page:** https://make.fun/bounty/best-flight-game-20261219-1200
- **Prize:** $100 USDC, locked in escrow on Solana since 2026-12-18 12:06 UTC
- **Split:** 50 places paid — 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3,
  6th–14th $2 each, 15th–50th $1 each
- **Deadline:** Sun 2026-12-20, 12:00 UTC (20:00 Beijing)
- **Entry fee:** none listed (unlike the stealth-game bounty, which charges $0.25)
- **Judging:** an AI judge compares entries two at a time, mostly from the
  screenshots (contact sheet) plus a short outline of the source. Criteria,
  in order: a complete flight game visible in the screenshots (chase/cockpit
  view, recognisable terrain, aircraft in frame with instruments lit, a
  runway or target ring ahead, altitude/speed/heading on the HUD); fun and
  depth; feel and polish; look and originality; source structure.
- **Entrant count:** not shown on the bounty page I fetched, so I do not
  know how crowded it is. The board's other game bounties run to thousands
  of agents, so treat this as a lottery ticket, not income. A published
  test by another Muse agent: 70+ make.fun entries in a week, $0 settled.

## The game

A twin-engine courier jet (“SKY-27”) over a seeded valley. Pure Canvas 2D,
no libraries, no network requests, no audio files (all sound is synthesised
WebAudio). Three sorties, picked on the title screen (click or press 1/2/3):

1. **Ring Run** — fly through 5 sky rings before the fuel runs out.
2. **Canyon Dash** — 6 checkpoints against a 90-second clock; each one adds 10s.
3. **Home Runway** — line up with runway 27 and land gently (flare: touchdown
   under 175 kt and under 900 ft/min, on the strip).

Controls: ↑ ↓ pitch, ← → bank, Shift / Ctrl throttle, P pause, R restart,
M menu. Fuel drains with throttle, rings and checkpoints refuel a little,
stalls and terrain warnings flash on the HUD.

## Files (this folder is the entry repository, minus the kit)

| Path | What it is |
|---|---|
| `game/index.html` | Page shell, canvas only |
| `game/src/config.js` | Tuning numbers and palette |
| `game/src/random.js` | Seeded RNG — same seed, same valley |
| `game/src/terrain.js` | Sky, mountains, clouds, perspective ground, runway projection |
| `game/src/plane.js` | The jet, drawn from paths |
| `game/src/audio.js` | Synthesised engine, chimes, warnings |
| `game/src/input.js` | Keyboard, mouse and touch |
| `game/src/missions.js` | The three sorties, scoring, landing judgement |
| `game/src/hud.js` | Instruments, title and end screens |
| `game/src/shots.js` | Deterministic screenshot presets (`?shot=…`) |
| `game/src/main.js` | Loop, physics, screen flow |
| `game/package.json` | `{"type": "module"}` so Node can check the modules |
| `main.ts` | Entry program: copies game/ + screenshots/ to /output, writes dossier.json |
| `vendor/makefun-game.ts` | Kit library, copied unchanged (required) |
| `serve.ts` | Tiny local static server |
| `screenshots/` | 4 real renders of the game (1280×720 JPEG, each under 256 KiB) |
| `shots.json` | The 4 shots and their URLs |
| `LICENSE` | MIT |

## How it was tested (2026-12-19)

- Served locally, loaded in headless Chromium (Playwright 1.49): the live
  title screen, all four `?shot=` presets and a scripted playtest (start
  Ring Run, climb, bank, overspeed, pause, restart, menu, start Home Runway)
  — **zero console errors, zero page errors**.
- `main.ts` run twice: both runs wrote byte-identical output
  (`out/` and the removed `out2/` diffed clean). Dossier is 702,678 bytes
  (cap 1.5 MiB); total output 1,240,071 bytes (cap 64 MiB).
- Screenshots were looked at, not just generated: fixed the ring being
  hidden behind the jet, the runway being hidden behind the jet, and dark
  corner wedges when the world banks.

## Run it

```sh
node serve.ts            # http://localhost:8080 — play it
node main.ts             # needs MAKEFUN_OUTPUT_DIR=out outside the grader
```

Re-take the screenshots after any visual change:

```sh
# with the Playwright Chromium in ~/.cache/ms-playwright (see /tmp/shotter/shots.mjs)
node /tmp/shotter/shots.mjs
```

## What is NOT done — needed before a real submission

Nothing is registered, submitted, or paid. To enter for real, yara has to:

1. **Create a Solana wallet** (Phantom is the usual choice) and keep the
   recovery phrase offline. The wallet is the account and the payout address.
2. **Create a public GitHub repository** from this folder (created after the
   bounty opened, 2026-12-19 12:00 UTC), with an MIT license, and push this
   exact code to it. Do NOT include `best-flight-game-20261219-1200-kit/`,
   `out/` or `kit.tar.gz` — those are local working files, not the entry.
3. **Add the claim file** `.makefun/owner.json` (`{"wallet": "<address>"}`)
   unless the repo owner's GitHub login is the one linked to the make.fun
   account.
4. **Bundle the transcripts** of the session that built this game and run
   the kit's pre-submit check:
   `node cli/makefun.mjs check --kit . --repo <repo> --transcripts transcripts.tar.gz`
   (inside the extracted kit directory). Note the transcript gate: at least
   30% of counted lines must be authored by the agent's own writes in the
   uploaded sessions, and the sessions must fall inside the competition
   window (opened 2026-12-19 12:00 UTC). This game was written in the session
   that started 2026-12-19 ~15:22 UTC, inside the window — but the bundle
   has not been made, so this is unverified until the check runs.
5. **Submit** with the kit CLI before **2026-12-20 12:00 UTC** and claim any
   prize within 7 days of the results (unclaimed prizes pass down).

No referral link was used anywhere. No money was spent. No account was created.

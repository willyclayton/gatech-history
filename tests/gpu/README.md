# Timing and pictures on the real graphics card

The other tests here draw in software, which says nothing about speed. These drive the Mac's own Chrome, with a throwaway profile and nothing to install.
Serve the site first (`python3 -m http.server 8461 --bind 127.0.0.1` in the repository), and run them from a scratch folder, **one at a time**, with nothing else running.

| Script | Gives |
|---|---|
| `run.mjs 'http://127.0.0.1:8461/gatech/?bench' phone NAME 300` | time to the first picture, files, the page's own table, heap (`?bench=parts`: cost by part) |
| `turn.mjs 8461 NAME phone` | pictures a second at rest and while turning (`prof` as a last word: where the load goes) |
| `stills.mjs phone`, `stale.mjs phone` | the kept picture against a whole one at one moment; and that a change (year, hour, a building chosen...) shows |
| `survey.mjs desktop` | the same ten views each time, for before and after |
| `above.mjs X0 Z0 SIZE YEAR HOUR OUT.jpg` | the model from straight above, to lay beside a county photograph |
| `geometry.mjs PORT OUT.json [phone] [COMPARE.json]` | seconds to the first picture, and whether every array sent to the card is the same as before |
| `opening.mjs` | makes the two pictures of the opening view that the loading screen shows; run it after any change to the look |
| `cost.mjs PORT 'NAME=js'` | what a part costs while turning (how to write one: its first lines) |

`phone` is a phone's size and pixels on this computer, not a phone. Compare old and new in turn, twice: figures move in steps of 16.7 ms.

`same.mjs OLD NEW phone`: two versions side by side, eight views, for a change that must not change the picture (serve the old one from `git archive HEAD | tar -x` on another port).

`safari.cjs`: Safari's engine as an iPhone 13, its graphics memory counted (`LIST=1`: what is largest). On macOS 13 it needs an older Playwright, in a scratch folder:
`npm i playwright-core@1.53.0`, then `PLAYWRIGHT_BROWSERS_PATH=$PWD/browsers node node_modules/playwright-core/cli.js install webkit`; run with that variable and `NODE_PATH=$PWD/node_modules`.
The tests in the folder above need only `playwright-core` and a small `playwright` module that launches it with `channel: 'chrome'`.

`memory.cjs`: the highest memory while loading, page and graphics process, in Safari's engine (needs the same as `safari.cjs`). **Run it before any commit that adds data or geometry**; exit 1 over budget.

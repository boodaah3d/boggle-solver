# Boggle Solver

Fast Boggle solver. Dependency-free ES modules that run in Node (CLI, tests) and the browser (static page). Solves a 4x4 board in about 0.1 ms.

Live: https://boggle-solver.kennethferguson.workers.dev

## Use

```sh
npm start                              # serve the static UI at http://localhost:8000
node src/cli.js "tapo rsen ilmd euna"  # solve from the command line (add --json for paths)
npm test                               # unit tests + cross-check against a naive solver
npm run bench                          # time 1000 random boards
```

In the web UI, hover over a word to see its path, or click or tap it to keep the path shown (again to hide it).

Board input: letters, optionally space-separated by row. `q` means the single **Qu** tile. Any square size works (4x4, 5x5).

## How it works

The dictionary (`data/words.txt`, 196k lowercase words of 3+ letters, from NWL2023) is one sorted array. A depth-first search over the board carries the `[lo, hi)` range of words sharing the current prefix, narrowing it with binary search per letter; an empty range prunes the branch. No trie to build, so startup is just reading the file. See [HANDOFF.md](HANDOFF.md) for history and decisions.

## Word list

`data/words.txt` is derived from the [NASPA Word List 2023 (NWL2023)](https://scrabbleplayers.org/w/NWL2023), provided by [NASPA](https://scrabbleplayers.org/) and used under their [developer licensing](https://scrabbleplayers.org/w/Licensing) for free software. Credit and links to NASPA must stay in the page footer and this README. Regenerate it with `node scripts/build-wordlist.mjs <NWL2023.txt> data/words.txt`; the NASPA source file (with definitions) is not committed.

## History

Started in 2014 as JavaScript, moved to PHP (substring search over the whole word file, ~7 s per board), and rewritten in 2026 to the above, with the dictionary switched to NWL2023. The original PHP is in git history (commit `3ad2add`).

Cube photos used by the original UI were by Leo Reynolds (flickr.com/photos/lwr); they are no longer part of the app but remain in git history.

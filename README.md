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

Board input: letters, optionally space-separated by row. `q` means the single **Qu** tile. Any square size works (4x4, 5x5).

## How it works

The dictionary (`data/words.txt`, 210k lowercase words of 3+ letters) is one sorted array. A depth-first search over the board carries the `[lo, hi)` range of words sharing the current prefix, narrowing it with binary search per letter; an empty range prunes the branch. No trie to build, so startup is just reading the file. See [HANDOFF.md](HANDOFF.md) for history and decisions.

## History

Started in 2014 as JavaScript, moved to PHP (substring search over the whole word file, ~7 s per board), and rewritten in 2026 to the above. The original PHP is in git history (commit `3ad2add`).

Cube photos used by the original UI were by Leo Reynolds (flickr.com/photos/lwr); they are no longer part of the app but remain in git history.

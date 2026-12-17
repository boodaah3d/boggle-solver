---
status: ready
---

# Boggle Solver

## Purpose and scope

Solves a Boggle board (4x4 default, any square size) against a dictionary, with scores and the path for each word. Two front ends over one core: a static web page and a CLI. No server, accounts, or persistence. Out of scope: playing/timing a game, word definitions, non-English dictionaries.

## Authoritative documentation

- [README.md](../README.md) — usage and algorithm summary
- [HANDOFF.md](../HANDOFF.md) — history, decisions, next steps
- Code comments in [src/solver.js](../src/solver.js) own the algorithm details.

## Repository map and architecture

| Path | Role |
| --- | --- |
| `src/solver.js` | Core: `loadWords`, `parseBoard`, `solve`, `scoreWord`. Pure, environment-agnostic. |
| `src/dice.js` | Classic 16-dice shake for random boards. |
| `src/cli.js` | Node CLI wrapper. |
| `src/app.js`, `index.html`, `style.css` | Browser UI (native ES modules; fetches `data/words.txt`). |
| `data/words.txt` | Sorted, deduplicated lowercase words, 3+ letters (210,540). |
| `scripts/build-wordlist.mjs` | Regenerates `data/words.txt` from the legacy `{word}`-per-line list. |
| `scripts/bench.mjs` | Benchmark on random boards. |
| `test/solver.test.js` | Node test runner tests. |

Algorithm: dictionary is a sorted array; DFS carries a `[lo, hi)` range of words sharing the prefix, narrowed by binary search per letter; empty range prunes. The `qu` tile applies two letters. Visited cells tracked with a bitmask (limits boards to 31 cells, so up to 5x5).

## Development and verification commands

Run from the repository root. Requires Node 20+ (verified on v24). Python 3 only for `npm start`.

| Command | Result (run 2026-12-16) |
| --- | --- |
| `npm test` | 9 pass, 0 fail |
| `npm run bench` | ~0.12 ms per random 4x4 board, dictionary loads in ~40 ms |
| `node src/cli.js "tapo rsen ilmd euna"` | 248 words, identical to legacy PHP output |
| `npm start` | serves on :8000; UI loaded and solved in the browser pane (not tested on other browsers) |

There is no linter, type checker, build, or CI. `npm run setup-hooks` points git at `.githooks/`, whose `pre-push` hook runs `npm test`.

## Domain terms and significant decisions

- **Tile**: one board cell; usually one letter, or `qu`.
- Min word length 3. Scoring: 3–4 → 1, 5 → 2, 6 → 3, 7 → 5, 8+ → 11.
- Words come from the legacy list, lowercase entries only (proper nouns removed). It is a large Webster-style list, so it contains obscure words.

## Open questions and setup evidence

- Dictionary is not a tournament list (e.g. TWL/SOWPODS); swapping needs a decision on licensing.
- Inspected: legacy `index.php`, rewritten sources, tests. Legacy-equivalence checked on one board only.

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
| `data/words.txt` | Sorted, deduplicated lowercase words, 3+ letters (196,494), derived from NASPA's NWL2023 (credit required, see README). |
| `scripts/build-wordlist.mjs` | Regenerates `data/words.txt` from the NWL2023 file (or a legacy/plain list). |
| `scripts/bench.mjs` | Benchmark on random boards. |
| `test/solver.test.js` | Node test runner tests. |

Algorithm: dictionary is a sorted array; DFS carries a `[lo, hi)` range of words sharing the prefix, narrowed by binary search per letter; empty range prunes. The `qu` tile applies two letters. Visited cells tracked with a bitmask (limits boards to 31 cells, so up to 5x5).

## Development and verification commands

Run from the repository root. Requires Node 20+ (verified on v24). Python 3 only for `npm start`.

| Command | Result (run 2026-12-16) |
| --- | --- |
| `npm test` | 9 pass, 0 fail |
| `npm run bench` | ~0.12 ms per random 4x4 board, dictionary loads in ~40 ms |
| `node src/cli.js "tapo rsen ilmd euna"` | 267 words (NWL2023); before the dictionary switch it matched the legacy PHP output exactly (248 words) |
| `npm start` | serves on :8000; UI loaded and solved in the browser pane (not tested on other browsers) |

There is no linter, type checker, build, or CI. `npm run setup-hooks` points git at `.githooks/`, whose `pre-push` hook runs `npm test`.

## Domain terms and significant decisions

- **Tile**: one board cell; usually one letter, or `qu`.
- Min word length 3. Scoring: 3–4 → 1, 5 → 2, 6 → 3, 7 → 5, 8+ → 11.
- Words come from NASPA's NWL2023 (the standard North American tournament list); the definitions file is the build input and is not committed. NASPA credit and links must remain in `index.html` and the README.

## Open questions and setup evidence

- NWL2023 licence: confirm the NASPA Community/Developer terms, the exact credit wording, and that publishing `data/words.txt` in a public repo is allowed (see HANDOFF.md).
- Inspected: legacy `index.php`, rewritten sources, tests. Legacy-equivalence was checked on one board, before the dictionary switch; no further comparison is planned.

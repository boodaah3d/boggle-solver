# Handoff

Last updated: 2026-12-24

## State

Complete and working. The 2014 PHP/jQuery app was rewritten as a static, dependency-free ES-module project (see [README.md](README.md)). Deployed to Cloudflare Workers (static assets, free tier) at https://boggle-solver.kennethferguson.workers.dev, auto-built from `main` on every push. The old PHP demo at boodaah.com/boggle has been down for a long time; the GitHub repo's URL now points at the Cloudflare site.

Verified 2026-12-16 (before the dictionary switch; after it: `npm test` 9 pass, ~0.12 ms/board): `npm test` (9 pass), `npm run bench` (~0.12 ms/board vs ~7.4 s for the PHP on the same board), identical 248-word output to the legacy solver on one board, web UI solves and shows paths in the in-app browser.

2026-12-24, after a code review: fixed a second keystroke in a cell crashing the web UI, path step numbers never drawing, and a confusing `--words` error; added tap/click/keyboard word paths with the board sticky above the list (screens at least 600px tall). `npm test`: 14 pass. Checked in the in-app browser at desktop and emulated 375x812; not tried on a physical phone.

Owner's decisions (2026-12-24): the board is always 4x4 in practice, so the solver's limit above 25 cells stays as is; typing `q` gives the Qu tile and users are expected to learn not to type the `u`.

## What changed and why

- **Algorithm**: legacy PHP did `strpos` over the 2.8 MB word file for every partial path (and a linear `in_array` for dupes). Now: sorted array + `[lo, hi)` prefix-range narrowing by binary search. Chosen over a trie because it needs no build step or memory-heavy node table (a 26-way trie for 210k words is ~60 MB), and it is already fast enough.
- **Client-side**: the original JS version was abandoned because it needed thousands of server requests to check words. With the dictionary fetched once (~2 MB, gzips well) that problem no longer exists, so the PHP server is gone.
- **Dictionary**: switched to NASPA's NWL2023 (196,494 words of 3+ letters in `data/words.txt`, built from the member-downloaded definitions file with `scripts/build-wordlist.mjs`). The 2014 list was a large Webster-style list (210,540 usable words) with many obscure non-tournament words; legacy-equivalence results (248 words on the sample board) therefore no longer apply, the same board now yields 267 words.
- **Removed**: `index.php`, Bootstrap/jQuery, the `cubes/` photo set (Leo Reynolds; CSS tiles replace them), `wordlist.txt`. All recoverable from git history.
- **Added**: Qu tile support everywhere, scoring, solution paths (hover a word in the UI), 5x5 boards, CLI, shake via real Boggle dice.

## Dictionary licence (NWL2023)

- Source: https://scrabbleplayers.org/w/NWL2023; licensing: https://scrabbleplayers.org/w/Licensing (contact info@scrabbleplayers.org). NASPA's pages say members offering free software may include NWL2023 "with appropriate credit and links" and "should contact us for details"; there is a free annual-renewable Community licence for noncommercial, small-scale sites.
- Credit is in the `index.html` footer and `README.md`. The wording is ours, because NASPA's pages specify none: replace it with NASPA's exact wording if they give one.
- **Owner's determination (2026-12-17)**: Kenneth checked NASPA's terms and concluded that including the list with credit is sufficient, and noted the same file is already in several public GitHub repos. No written confirmation from NASPA was obtained; the pages are silent on redistribution. Renewal is annual per the Licensing page, so re-check the terms around a year from now.
- The NASPA source file (with definitions) is git-ignored (`NWL2023*.txt`) and must not be committed.

## Deployment

- Cloudflare builds from GitHub: build command empty, deploy command `npx wrangler deploy`. Config is `wrangler.jsonc` (serves the repo root as static assets).
- `.assetsignore` controls what gets published. The root is published as-is, so **anything not listed there is public**. The first deploy accidentally published the build machine's `.git/` (only the public repo URL, no secrets) and `.wrangler/`; fixed in `294de80`. When adding new top-level files or folders that aren't part of the site, add them to `.assetsignore`.
- Tests run locally, not in CI: `.githooks/pre-push` runs `npm test` (enable per clone with `npm run setup-hooks`).

## Gotchas

- `q` always means the Qu tile. In contiguous text, `qu` is one tile; write `q u` for Qu then a separate U.
- Visited set is a 31-bit mask: boards above 5x5 (25 cells) work up to 31 cells only; larger needs BigInt or an array.
- `app.js` uses top-level `await`; needs a modern browser. The page must be served over HTTP (`fetch` of the dictionary fails on `file://`).

## Possible next steps

1. Optional: attach a custom domain to the Cloudflare Worker.
2. Re-check NASPA's licensing terms annually (see above); optionally ask NASPA for their preferred credit wording.
3. (Decided: no CI. Tests run locally via the `pre-push` hook.)

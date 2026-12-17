# Handoff

Last updated: 2026-12-17

## State

Complete and working. The 2014 PHP/jQuery app was rewritten as a static, dependency-free ES-module project (see [README.md](README.md)). Deployed to Cloudflare Workers (static assets, free tier) at https://boggle-solver.kennethferguson.workers.dev, auto-built from `main` on every push. The old PHP demo at boodaah.com/boggle is separate and may still be up.

Verified 2026-12-16: `npm test` (9 pass), `npm run bench` (~0.12 ms/board vs ~7.4 s for the PHP on the same board), identical 248-word output to the legacy solver on one board, web UI solves and shows paths in the in-app browser.

## What changed and why

- **Algorithm**: legacy PHP did `strpos` over the 2.8 MB word file for every partial path (and a linear `in_array` for dupes). Now: sorted array + `[lo, hi)` prefix-range narrowing by binary search. Chosen over a trie because it needs no build step or memory-heavy node table (a 26-way trie for 210k words is ~60 MB), and it is already fast enough.
- **Client-side**: the original JS version was abandoned because it needed thousands of server requests to check words. With the dictionary fetched once (~2 MB, gzips well) that problem no longer exists, so the PHP server is gone.
- **Dictionary**: regenerated as `data/words.txt` (lowercase only, 3+ letters). The old matcher was case-sensitive, so proper nouns like `{Aaron}` never matched; behavior is preserved.
- **Removed**: `index.php`, Bootstrap/jQuery, the `cubes/` photo set (Leo Reynolds; CSS tiles replace them), `wordlist.txt`. All recoverable from git history.
- **Added**: Qu tile support everywhere, scoring, solution paths (hover a word in the UI), 5x5 boards, CLI, shake via real Boggle dice.

## Deployment

- Cloudflare builds from GitHub: build command empty, deploy command `npx wrangler deploy`. Config is `wrangler.jsonc` (serves the repo root as static assets).
- `.assetsignore` controls what gets published. The root is published as-is, so **anything not listed there is public**. The first deploy accidentally published the build machine's `.git/` (only the public repo URL, no secrets) and `.wrangler/`; fixed in `294de80`. When adding new top-level files or folders that aren't part of the site, add them to `.assetsignore`.
- Tests run locally, not in CI: `.githooks/pre-push` runs `npm test` (enable per clone with `npm run setup-hooks`).

## Gotchas

- `q` always means the Qu tile. In contiguous text, `qu` is one tile; write `q u` for Qu then a separate U.
- Visited set is a 31-bit mask: boards above 5x5 (25 cells) work up to 31 cells only; larger needs BigInt or an array.
- `app.js` uses top-level `await`; needs a modern browser. The page must be served over HTTP (`fetch` of the dictionary fails on `file://`).

## Possible next steps

1. Point the old boodaah.com/boggle address at the Cloudflare deployment (or a custom domain) and retire the PHP demo.
2. Swap in a tournament dictionary (TWL/SOWPODS) — pick one and check licensing.
3. (Decided: no CI. Tests run locally via the `pre-push` hook.)
4. Compare against legacy on more boards if extra confidence is wanted (the PHP is at commit `3ad2add`).

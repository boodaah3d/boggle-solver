# Engineering standards

Onboarding status: reviewed.

## Existing policy and examples

No prior contribution guidance. [src/solver.js](../src/solver.js) is the style reference: plain modern JavaScript, small pure functions, comments explaining why.

## Code expectations

- ES modules only; no dependencies, transpilers, or bundlers unless the user approves.
- Core logic stays in `src/solver.js` and free of `node:` and DOM APIs so both front ends share it.
- Keep changes within the requested scope; note tradeoffs in HANDOFF.md.

## Testing and verification

- No CI: tests run locally. `.githooks/pre-push` runs `npm test` before every push (enable per clone with `npm run setup-hooks`); don't bypass it.
- `npm test` must pass. Behavior changes need a test; the random-board cross-check against a naive trie guards the search.
- Performance-sensitive edits: run `npm run bench` before and after and report both.
- UI changes: load the page (`npm start`) and check a solve in a browser; say so if not done.
- Report actual results separately from inspection.

## Documentation and completion

- Update README.md for usage changes and HANDOFF.md for state/decision changes.
- Keep `.agents/project.md` commands accurate.

## Project-specific decisions

- Dependencies: none, by design. Compatibility: modern browsers and Node 20+. No required review process.

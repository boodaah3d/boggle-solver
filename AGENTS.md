# Agent guide

Boggle solver: pure ES modules, no dependencies, no build step. Read these first:

- [.agents/project.md](.agents/project.md) — purpose, layout, commands
- [.agents/standards.md](.agents/standards.md) — conventions and verification
- [HANDOFF.md](HANDOFF.md) — current state, decisions, next steps

Rules of thumb:
- `src/solver.js` is the single source of truth for solving; CLI and web UI only wrap it. Keep it free of Node- and DOM-specific APIs.
- Tests run locally, not in CI: a `pre-push` hook (`.githooks/`, enable with `npm run setup-hooks`) runs `npm test` and blocks failing pushes. Never bypass it with `--no-verify`.
- Run `npm test` before reporting done. If you touch the search loop, also run `npm run bench` and report the numbers.
- Update HANDOFF.md (state, decisions, gotchas, next steps) in the same commit as any change that affects them, before committing.
- Don't add dependencies or a build step without asking.

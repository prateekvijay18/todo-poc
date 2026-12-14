# Basic Todo App

- [x] Scaffold Vite + React + TS, `git init`
- [x] Add Tailwind v4 (`@tailwindcss/vite`), remove template leftovers
- [x] `useTodos` hook: add / toggle / remove, localStorage persistence
- [x] `App` UI: form, list, checkbox, delete, empty state
- [x] Vitest + Testing Library tests
- [x] README
- [x] Push to private GitHub repo `prateekvijay18/todo-poc`

## Review

- `npx vitest run`: 7/7 tests pass (empty state, add + trim, ignore blank, toggle, delete, persistence across remount, corrupt storage).
- `npm run build`: tsc + vite build clean.
- `npm run lint`: oxlint clean.
- Dev server smoke check: page served, Tailwind classes compiled.

# Filter, Clear completed, Inline edit (branch `feature/filter-clear-edit`)

- [x] All / Active / Done filter tabs, per-filter empty message
- [x] Clear completed (N) button, shown only when N > 0
- [x] Inline edit via double-click (Enter/blur save, Escape cancel, empty reverts)
- [x] README updated
- [x] PR into `main`

## Review

- `npx vitest run`: 21/21 pass (7 original + 5 filter + 3 clear + 6 edit).
- `tsc -b` and oxlint clean.
- Known limitation: editing starts on double-click only, so there is no keyboard way to start an edit.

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

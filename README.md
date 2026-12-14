# todo-poc

A basic todo app. Todos persist in the browser's `localStorage`.

- Add, complete, and delete todos
- Filter: All / Active / Done (resets to All on reload)
- Clear completed: removes all done todos (button shown only when some are done)
- Inline edit: double-click a todo; Enter or click away saves, Escape cancels, empty input keeps the old text

Built with Vite, React 19, TypeScript, and Tailwind CSS v4. Tested with Vitest and Testing Library.

## Scripts

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm test`        | Run tests in watch mode              |
| `npx vitest run`  | Run tests once                       |
| `npm run build`   | Type-check and build to `dist/`      |
| `npm run lint`    | Lint with oxlint                     |

## Layout

```
src/
  main.tsx         entry point
  App.tsx          UI: add form, filtered list, filter tabs, clear completed
  TodoItem.tsx     one todo row: checkbox, inline edit, delete
  useTodos.ts      todo state + localStorage sync (key: "todos")
  App.test.tsx     behaviour tests (add, toggle, delete, filter, clear, edit, persistence)
  setupTests.ts    jest-dom matchers, cleanup + localStorage reset
  index.css        Tailwind import
```

If the stored `todos` value is not valid JSON, the app logs an error to the console and starts with an empty list.

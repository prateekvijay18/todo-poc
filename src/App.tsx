import { useState, type FormEvent } from 'react'
import { useTodos } from './useTodos'

function App() {
  const { todos, add, toggle, remove } = useTodos()
  const [text, setText] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    add(text)
    setText('')
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-16">
      <div className="mx-auto max-w-md rounded-xl bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-semibold text-slate-800">Todos</h1>

        <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What needs doing?"
            aria-label="New todo"
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
          >
            Add
          </button>
        </form>

        {todos.length === 0 ? (
          <p className="text-center text-slate-500">No todos yet.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {todos.map((todo) => (
              <li key={todo.id} className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => toggle(todo.id)}
                  aria-label={`Mark "${todo.text}" as done`}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span className={`flex-1 ${todo.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                  {todo.text}
                </span>
                <button
                  onClick={() => remove(todo.id)}
                  aria-label={`Delete "${todo.text}"`}
                  className="rounded px-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}

export default App

import { useState, type FormEvent } from 'react'
import TodoItem from './TodoItem'
import { useTodos, type Todo } from './useTodos'

type Filter = 'all' | 'active' | 'done'

const FILTERS: { value: Filter; label: string; empty: string }[] = [
  { value: 'all', label: 'All', empty: 'No todos yet.' },
  { value: 'active', label: 'Active', empty: 'No active todos.' },
  { value: 'done', label: 'Done', empty: 'No done todos.' },
]

const matchesFilter = (todo: Todo, filter: Filter) =>
  filter === 'all' || (filter === 'done' ? todo.done : !todo.done)

function App() {
  const { todos, add, toggle, remove, clearCompleted, edit } = useTodos()
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const visible = todos.filter((t) => matchesFilter(t, filter))
  const doneCount = todos.filter((t) => t.done).length
  const emptyMessage =
    todos.length === 0 ? 'No todos yet.' : FILTERS.find((f) => f.value === filter)!.empty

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

        {visible.length === 0 ? (
          <p className="text-center text-slate-500">{emptyMessage}</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {visible.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={toggle} onRemove={remove} onEdit={edit} />
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
            <div className="flex gap-1">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  aria-pressed={filter === f.value}
                  className={`rounded-md px-3 py-1 ${
                    filter === f.value ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {doneCount > 0 && (
              <button onClick={clearCompleted} className="rounded-md px-3 py-1 text-slate-600 hover:bg-red-50 hover:text-red-600">
                Clear completed ({doneCount})
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

export default App

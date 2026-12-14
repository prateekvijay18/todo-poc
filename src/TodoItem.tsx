import { useRef, useState, type KeyboardEvent } from 'react'
import type { Todo } from './useTodos'

type Props = {
  todo: Todo
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onEdit: (id: string, text: string) => void
}

function TodoItem({ todo, onToggle, onRemove, onEdit }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  // Set by whichever of Enter / Escape / blur ends the edit first, so the blur
  // fired when the input unmounts can't save twice or save after Escape.
  const finishedRef = useRef(false)

  const startEditing = () => {
    finishedRef.current = false
    setDraft(todo.text)
    setEditing(true)
  }

  const finish = (save: boolean) => {
    if (finishedRef.current) return
    finishedRef.current = true
    if (save) onEdit(todo.id, draft)
    setEditing(false)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault()
      finish(e.key === 'Enter')
    }
  }

  return (
    <li className="flex items-center gap-3 py-2">
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
        aria-label={`Mark "${todo.text}" as done`}
        className="h-4 w-4 accent-indigo-600"
      />
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => finish(true)}
          aria-label={`Edit "${todo.text}"`}
          className="flex-1 rounded-md border border-indigo-400 px-2 py-1 focus:outline-none"
        />
      ) : (
        <span
          onDoubleClick={startEditing}
          title="Double-click to edit"
          className={`flex-1 cursor-text ${todo.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}
        >
          {todo.text}
        </span>
      )}
      <button
        onClick={() => onRemove(todo.id)}
        aria-label={`Delete "${todo.text}"`}
        className="rounded px-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
      >
        ✕
      </button>
    </li>
  )
}

export default TodoItem

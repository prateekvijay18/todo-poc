import { useEffect, useState } from 'react'

export type Todo = { id: string; text: string; done: boolean }

const STORAGE_KEY = 'todos'

function loadTodos(): Todo[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return []
  try {
    return JSON.parse(raw) as Todo[]
  } catch (error) {
    console.error(`Ignoring unreadable "${STORAGE_KEY}" in localStorage`, error)
    return []
  }
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const add = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setTodos((prev) => [...prev, { id: crypto.randomUUID(), text: trimmed, done: false }])
  }

  const toggle = (id: string) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))

  const remove = (id: string) => setTodos((prev) => prev.filter((t) => t.id !== id))

  const clearCompleted = () => setTodos((prev) => prev.filter((t) => !t.done))

  // Empty text keeps the old text rather than deleting the todo.
  const edit = (id: string, text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, text: trimmed } : t)))
  }

  return { todos, add, toggle, remove, clearCompleted, edit }
}

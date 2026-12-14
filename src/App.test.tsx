import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

async function addTodo(text: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('New todo'), text)
  await user.click(screen.getByRole('button', { name: 'Add' }))
  return user
}

describe('App', () => {
  it('shows the empty state initially', () => {
    render(<App />)
    expect(screen.getByText('No todos yet.')).toBeInTheDocument()
  })

  it('adds a trimmed todo and clears the input', async () => {
    render(<App />)
    await addTodo('  Buy milk  ')
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(screen.getByLabelText('New todo')).toHaveValue('')
  })

  it('ignores blank input', async () => {
    render(<App />)
    await addTodo('   ')
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    expect(screen.getByText('No todos yet.')).toBeInTheDocument()
  })

  it('toggles a todo done and back', async () => {
    render(<App />)
    const user = await addTodo('Walk dog')
    const checkbox = screen.getByRole('checkbox', { name: 'Mark "Walk dog" as done' })
    await user.click(checkbox)
    expect(checkbox).toBeChecked()
    expect(screen.getByText('Walk dog')).toHaveClass('line-through')
    await user.click(checkbox)
    expect(checkbox).not.toBeChecked()
  })

  it('deletes a todo', async () => {
    render(<App />)
    const user = await addTodo('Pay rent')
    await user.click(screen.getByRole('button', { name: 'Delete "Pay rent"' }))
    expect(screen.queryByText('Pay rent')).not.toBeInTheDocument()
  })

  it('persists todos across remounts', async () => {
    const { unmount } = render(<App />)
    const user = await addTodo('Read book')
    await user.click(screen.getByRole('checkbox', { name: 'Mark "Read book" as done' }))
    unmount()

    render(<App />)
    expect(screen.getByText('Read book')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Mark "Read book" as done' })).toBeChecked()
  })

  it('starts empty and logs an error when stored data is corrupt', () => {
    localStorage.setItem('todos', '{not json')
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<App />)
    expect(screen.getByText('No todos yet.')).toBeInTheDocument()
    expect(errorSpy).toHaveBeenCalled()
    errorSpy.mockRestore()
  })
})

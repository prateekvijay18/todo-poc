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

describe('filter', () => {
  async function setupTwoTodos() {
    render(<App />)
    await addTodo('Active one')
    const user = await addTodo('Done one')
    await user.click(screen.getByRole('checkbox', { name: 'Mark "Done one" as done' }))
    return user
  }

  it('is hidden when there are no todos', () => {
    render(<App />)
    expect(screen.queryByRole('button', { name: 'All' })).not.toBeInTheDocument()
  })

  it('shows all todos by default', async () => {
    await setupTwoTodos()
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Active one')).toBeInTheDocument()
    expect(screen.getByText('Done one')).toBeInTheDocument()
  })

  it('Active shows only unfinished todos', async () => {
    const user = await setupTwoTodos()
    await user.click(screen.getByRole('button', { name: 'Active' }))
    expect(screen.getByRole('button', { name: 'Active' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Active one')).toBeInTheDocument()
    expect(screen.queryByText('Done one')).not.toBeInTheDocument()
  })

  it('Done shows only finished todos', async () => {
    const user = await setupTwoTodos()
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByText('Done one')).toBeInTheDocument()
    expect(screen.queryByText('Active one')).not.toBeInTheDocument()
  })

  it('shows a per-filter message when nothing matches', async () => {
    render(<App />)
    const user = await addTodo('Only active')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByText('No done todos.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All' }))
    await user.click(screen.getByRole('checkbox', { name: 'Mark "Only active" as done' }))
    await user.click(screen.getByRole('button', { name: 'Active' }))
    expect(screen.getByText('No active todos.')).toBeInTheDocument()
  })
})

describe('clear completed', () => {
  const clearButton = () => screen.queryByRole('button', { name: /^Clear completed/ })

  it('is hidden when nothing is done', async () => {
    render(<App />)
    await addTodo('Not done')
    expect(clearButton()).not.toBeInTheDocument()
  })

  it('shows the done count and removes only done todos', async () => {
    render(<App />)
    await addTodo('Keep me')
    await addTodo('Done A')
    const user = await addTodo('Done B')
    await user.click(screen.getByRole('checkbox', { name: 'Mark "Done A" as done' }))
    await user.click(screen.getByRole('checkbox', { name: 'Mark "Done B" as done' }))

    expect(clearButton()).toHaveTextContent('Clear completed (2)')
    await user.click(clearButton()!)

    expect(screen.getByText('Keep me')).toBeInTheDocument()
    expect(screen.queryByText('Done A')).not.toBeInTheDocument()
    expect(screen.queryByText('Done B')).not.toBeInTheDocument()
    expect(clearButton()).not.toBeInTheDocument()
  })

  it('persists the cleared list across remounts', async () => {
    const { unmount } = render(<App />)
    await addTodo('Stay')
    const user = await addTodo('Go')
    await user.click(screen.getByRole('checkbox', { name: 'Mark "Go" as done' }))
    await user.click(clearButton()!)
    unmount()

    render(<App />)
    expect(screen.getByText('Stay')).toBeInTheDocument()
    expect(screen.queryByText('Go')).not.toBeInTheDocument()
  })
})

describe('inline edit', () => {
  async function startEdit(text: string) {
    const user = await addTodo(text)
    await user.dblClick(screen.getByText(text))
    const input = screen.getByRole('textbox', { name: `Edit "${text}"` })
    expect(input).toHaveFocus()
    expect(input).toHaveValue(text)
    await user.clear(input)
    return { user, input }
  }

  it('saves trimmed text on Enter', async () => {
    render(<App />)
    const { user, input } = await startEdit('Old')
    await user.type(input, '  New text  {Enter}')
    expect(screen.getByText('New text')).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: /^Edit/ })).not.toBeInTheDocument()
  })

  it('saves on blur', async () => {
    render(<App />)
    const { user, input } = await startEdit('Old')
    await user.type(input, 'Blurred')
    await user.tab()
    expect(screen.getByText('Blurred')).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: /^Edit/ })).not.toBeInTheDocument()
  })

  it('cancels on Escape', async () => {
    render(<App />)
    const { user, input } = await startEdit('Original')
    await user.type(input, 'Changed{Escape}')
    expect(screen.getByText('Original')).toBeInTheDocument()
    expect(screen.queryByText('Changed')).not.toBeInTheDocument()
  })

  it('keeps the old text when saved empty', async () => {
    render(<App />)
    const { user, input } = await startEdit('Keep')
    await user.type(input, '   {Enter}')
    expect(screen.getByText('Keep')).toBeInTheDocument()
  })

  it('can edit again after cancelling', async () => {
    render(<App />)
    const { user, input } = await startEdit('First')
    await user.type(input, 'Nope{Escape}')
    await user.dblClick(screen.getByText('First'))
    const again = screen.getByRole('textbox', { name: 'Edit "First"' })
    await user.clear(again)
    await user.type(again, 'Second')
    await user.tab()
    expect(screen.getByText('Second')).toBeInTheDocument()
  })

  it('persists edits across remounts', async () => {
    const { unmount } = render(<App />)
    const { user, input } = await startEdit('Before')
    await user.type(input, 'After{Enter}')
    unmount()

    render(<App />)
    expect(screen.getByText('After')).toBeInTheDocument()
  })
})

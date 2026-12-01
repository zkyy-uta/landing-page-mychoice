import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyRow,
  ErrorNote,
  Field,
  IconButton,
  LoadingRow,
  Modal,
  PageHeader,
  Rating,
  SectionLabel,
  Select,
  StatCard,
  TextInput,
  Toggle,
  cardClass,
} from './ui'

describe('layout primitives', () => {
  it('renders a card with its extra classes', () => {
    const { container } = render(<Card className="extra-card">Card body</Card>)
    const card = container.firstElementChild as HTMLElement
    expect(screen.getByText('Card body')).toBeInTheDocument()
    expect(card.className).toContain(cardClass)
    expect(card.className).toContain('extra-card')
  })

  it('renders a section label', () => {
    render(<SectionLabel>Console</SectionLabel>)
    expect(screen.getByText('Console')).toBeInTheDocument()
  })

  it('renders a page header with actions', () => {
    render(
      <PageHeader label="Console" title="Users" description="Manage accounts" actions={<button>New</button>} />
    )
    expect(screen.getByRole('heading', { name: 'Users' })).toBeInTheDocument()
    expect(screen.getByText('Manage accounts')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New' })).toBeInTheDocument()
  })
})

describe('Button', () => {
  it('defaults to the outline style and fires clicks', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.className).toContain('border')
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('applies the primary and danger variants and the small size', () => {
    const { rerender } = render(<Button variant="primary">Go</Button>)
    expect(screen.getByRole('button', { name: 'Go' }).className).toContain('bg-[#6d34d9]')

    rerender(
      <Button variant="danger" size="sm" disabled>
        Delete
      </Button>
    )
    const danger = screen.getByRole('button', { name: 'Delete' })
    expect(danger.className).toContain('text-[#bf2b38]')
    expect(danger.className).toContain('h-9')
    expect(danger).toBeDisabled()
  })

  it('labels icon buttons for assistive tech', () => {
    render(<IconButton label="Close dialog">x</IconButton>)
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveAttribute('title', 'Close dialog')
  })
})

describe('Badge and stats', () => {
  it('applies the tone class and optional dot', () => {
    const { container } = render(
      <Badge tone="amber" dot>
        Pending
      </Badge>
    )
    const badge = container.firstElementChild as HTMLElement
    expect(badge.className).toContain('text-[#9a6508]')
    expect(badge.querySelectorAll('span')).toHaveLength(1)
  })

  it('renders a stat card with value and hint', () => {
    render(<StatCard label="Users" value={128} hint="+4 this week" icon={<span>icon</span>} />)
    expect(screen.getByText('Users')).toBeInTheDocument()
    expect(screen.getByText('128')).toBeInTheDocument()
    expect(screen.getByText('+4 this week')).toBeInTheDocument()
  })

  it('supports the accent variant', () => {
    const { container } = render(<StatCard label="Revenue" value="Rp 1.5M" icon={<span>i</span>} accent />)
    expect((container.firstElementChild as HTMLElement).className).toContain('bg-gradient-to-br')
  })
})

describe('form primitives', () => {
  it('labels a field and shows its hint', () => {
    render(
      <Field label="Email" hint="We never share it">
        <TextInput placeholder="you@example.com" />
      </Field>
    )
    expect(screen.getByText('Email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument()
    expect(screen.getByText('We never share it')).toBeInTheDocument()
  })

  it('renders select options', () => {
    render(
      <Select aria-label="Role" defaultValue="user">
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </Select>
    )
    const select = screen.getByRole('combobox', { name: 'Role' }) as HTMLSelectElement
    expect(select.value).toBe('user')
    expect(screen.getAllByRole('option')).toHaveLength(2)
  })

  it('toggles the switch state', () => {
    const onChange = vi.fn()
    render(<Toggle checked={false} onChange={onChange} label="Maintenance mode" />)
    const toggle = screen.getByRole('switch', { name: 'Maintenance mode' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')

    fireEvent.click(toggle)
    expect(onChange).toHaveBeenCalledWith(true)
  })
})

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(
      <Modal open={false} onClose={() => {}} title="Hidden">
        body
      </Modal>
    )
    expect(screen.queryByRole('heading', { name: 'Hidden' })).not.toBeInTheDocument()
  })

  it('renders the content, footer and closes with Escape', () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Edit user" subtitle="Change the role" footer={<button>Save</button>}>
        <p>Body copy</p>
      </Modal>
    )

    expect(screen.getByRole('heading', { name: 'Edit user' })).toBeInTheDocument()
    expect(screen.getByText('Change the role')).toBeInTheDocument()
    expect(screen.getByText('Body copy')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('hidden')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes from the close button', () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Delete user">
        body
      </Modal>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('feedback primitives', () => {
  it('renders an error note', () => {
    render(<ErrorNote>Could not save</ErrorNote>)
    expect(screen.getByText('Could not save')).toBeInTheDocument()
  })

  it('renders a labelled loading row', () => {
    render(<LoadingRow label="Loading users…" />)
    expect(screen.getByText('Loading users…')).toBeInTheDocument()
  })

  it('renders an empty row', () => {
    render(<EmptyRow>No users yet</EmptyRow>)
    expect(screen.getByText('No users yet')).toBeInTheDocument()
  })

  it('draws five stars and exposes the rating label', () => {
    const { container } = render(<Rating value={3} />)
    expect(screen.getByLabelText('3 out of 5')).toBeInTheDocument()
    expect(container.querySelectorAll('svg')).toHaveLength(5)
  })

  it('uses the first letter of a name for the avatar', () => {
    const { rerender } = render(<Avatar name="ada" />)
    expect(screen.getByText('A')).toBeInTheDocument()

    rerender(<Avatar name="   " />)
    expect(screen.getByText('?')).toBeInTheDocument()
  })
})

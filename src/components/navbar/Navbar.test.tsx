import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Navbar } from './Navbar'

function renderNavbar(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
    </MemoryRouter>
  )
}

describe('Navbar', () => {
  it('renders every public navigation link', () => {
    renderNavbar()
    const header = screen.getByRole('banner')

    for (const name of ['Home', 'Features', 'How It Works', 'Explore', 'About', 'Pricing', 'FAQ']) {
      expect(within(header).getAllByRole('link', { name }).length, `${name} link`).toBeGreaterThan(0)
    }
  })

  it('shows the login and get-started actions', () => {
    renderNavbar()

    expect(screen.getAllByRole('link', { name: /get started/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /log in/i }).length).toBeGreaterThan(0)
  })

  it('points the account shortcut to the admin login', () => {
    renderNavbar()
    const account = screen.getByRole('link', { name: 'Account' })
    expect(account).toHaveAttribute('href', '/admin/login')
  })
})

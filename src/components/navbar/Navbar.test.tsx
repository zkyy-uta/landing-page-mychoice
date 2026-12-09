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

    for (const name of ['Home', 'Explore', 'Features', 'How It Works', 'About', 'FAQ']) {
      expect(within(header).getAllByRole('link', { name }).length, `${name} link`).toBeGreaterThan(0)
    }
  })

  it('shows the login and try actions', () => {
    renderNavbar()

    expect(screen.getAllByRole('link', { name: /try mychoice/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /log in/i }).length).toBeGreaterThan(0)
  })

  it('sends the login and account shortcuts to the sign-in chooser', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/login')
    for (const link of screen.getAllByRole('link', { name: /log in/i })) {
      expect(link).toHaveAttribute('href', '/login')
    }
  })
})

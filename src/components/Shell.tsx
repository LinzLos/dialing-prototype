/**
 * Shell — app layout wrapper
 *
 * Renders the floating Sidenav fixed to the top-left and a scrollable
 * main content area to its right. Applies the page-enter animation on
 * every route change via the `key` prop.
 *
 * On mobile (≤768px) the sidenav is hidden and replaced by a fixed
 * bottom navigation bar.
 *
 * CSS deps: tokens/globals.css, App.css (for shell-* and mobile-* classes)
 */

import { Link, useLocation } from 'react-router-dom'
import { Moon, Sun } from '@phosphor-icons/react'
import Sidenav, { type NavItem } from './Sidenav'
import { useTheme } from './useTheme'

type Props = {
  navItems: NavItem[]
  children: React.ReactNode
  /** Override the brand logo rendered inside the Sidenav. */
  logo?: React.ReactNode
}

export default function Shell({ navItems, logo, children }: Props) {
  const { pathname } = useLocation()
  const { dark, toggle } = useTheme()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-page)' }}>

      {/* Floating sidebar — desktop only */}
      <div className="shell-sidenav">
        <Sidenav navItems={navItems} logo={logo} />
      </div>

      {/* Main content */}
      {/* No key here: a key would rebuild the page, and its state, on every nav click. */}
      <main className="page-enter shell-main">
        {children}
      </main>

      {/* Bottom nav — mobile only */}
      <nav className="mobile-bottom-nav">
        {navItems.map(({ path, label, shortLabel, Icon }) => {
          const isActive = pathname === path
          return (
            <Link
              key={path}
              to={path}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className={`mobile-nav-item${isActive ? ' mobile-nav-item--active' : ''}`}
              style={{ color: isActive ? 'var(--brand)' : 'var(--text-tertiary)' }}
            >
              <Icon size={22} weight="regular" />
              <span className="mobile-nav-label">{shortLabel ?? label}</span>
            </Link>
          )
        })}
        {/* The rail holds the theme switch on desktop; on phones it lives at the end of the bar. */}
        <button
          type="button"
          className="mobile-nav-theme"
          onClick={toggle}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-pressed={dark}
        >
          {dark ? <Sun size={22} weight="regular" /> : <Moon size={22} weight="regular" />}
        </button>
      </nav>

    </div>
  )
}

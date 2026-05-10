import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import StockTicker from './StockTicker'
import { copyToClipboard } from '../lib/utils'

const NAV_LINKS = [
  { to: '/',            label: 'Home' },
  { to: '/legislation', label: 'Legislation' },
  { to: '/people',      label: 'People' },
  { to: '/news',        label: 'News' },
]

export default function Header() {
  const [copied, setCopied] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  function handleShare() {
    copyToClipboard(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <header className="border-b border-zinc-800 bg-[#0A0A0B]/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main bar */}
        <div className="flex items-center justify-between h-14 gap-4">
          {/* Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-7 h-7 rounded bg-[#EF9F27]/10 border border-[#EF9F27]/30 flex items-center justify-center">
              <span className="text-[#EF9F27] font-mono font-bold text-xs">AUR</span>
            </div>
            <span className="font-mono font-semibold text-white tracking-tight hidden sm:block">
              Legislative<span className="text-[#EF9F27]">Tracker</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 text-sm font-mono rounded transition-colors ${
                    isActive
                      ? 'text-[#EF9F27] bg-[#EF9F27]/10'
                      : 'text-zinc-400 hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Stock ticker — hidden on mobile, shown on md+ */}
            <div className="hidden lg:block">
              <StockTicker />
            </div>

            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-zinc-400 border border-zinc-700 rounded hover:border-[#EF9F27]/50 hover:text-[#EF9F27] transition-colors"
            >
              {copied ? '✓ Copied' : '⎘ Share'}
            </button>

            {location.pathname !== '/admin' && (
              <Link to="/admin" className="px-3 py-1.5 text-xs font-mono text-zinc-600 hover:text-zinc-400 transition-colors hidden sm:block">
                Admin
              </Link>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="md:hidden p-1.5 text-zinc-400 hover:text-white transition-colors"
              aria-label="Menu"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Tagline */}
        <div className="pb-2 text-xs text-zinc-700 font-mono hidden sm:block">
          Built for r/wallstreetbets + autonomous trucking community · Not financial advice
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-zinc-800 py-3 space-y-1">
            {/* Stock on mobile */}
            <div className="px-2 py-2 border-b border-zinc-800 mb-2">
              <StockTicker />
            </div>
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 text-sm font-mono rounded transition-colors ${
                    isActive ? 'text-[#EF9F27] bg-[#EF9F27]/10' : 'text-zinc-400'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <Link to="/admin" onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 text-sm font-mono text-zinc-600 hover:text-zinc-400">
              Admin
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}

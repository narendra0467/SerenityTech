import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const links = [
  { to: '/#services', label: 'Services' },
  { to: '/#expertise', label: 'Expertise' },
  { to: '/academy', label: 'Academy', page: true },
  { to: '/insights', label: 'Insights', page: true },
  { to: '/#about', label: 'About' },
]

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="SerenityTech home">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#101d31" stroke="#45d6c0" strokeOpacity="0.4" />
        <path
          d="M20 41c0 5 5.4 8 12 8s12-3 12-8c0-5.5-4.5-7-12-9s-12-3.5-12-9c0-5 5.4-8 12-8s12 3 12 8"
          fill="none"
          stroke="#45d6c0"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight text-fog-100">
        Serenity<span className="text-tide-400">Tech</span>
      </span>
    </Link>
  )
}

const baseLink = 'text-sm font-medium transition hover:text-tide-300'

function NavItem({ link, className = '', onClick }) {
  if (link.page) {
    return (
      <NavLink
        to={link.to}
        onClick={onClick}
        className={({ isActive }) =>
          `${baseLink} ${isActive ? 'text-tide-300' : 'text-fog-300'} ${className}`
        }
      >
        {link.label}
      </NavLink>
    )
  }
  return (
    <Link to={link.to} onClick={onClick} className={`${baseLink} text-fog-300 ${className}`}>
      {link.label}
    </Link>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? 'border-b border-fog-100/10 bg-harbor-900/85 backdrop-blur-md'
          : 'border-b border-transparent'
      }`}
    >
      <nav className="shell flex h-16 items-center justify-between">
        <Logo />
        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <NavItem key={l.to} link={l} />
          ))}
          <Link to="/#contact" className="btn-primary !px-5 !py-2">
            Book a consultation
          </Link>
        </div>
        <button
          type="button"
          className="rounded-lg p-2 text-fog-300 hover:text-fog-100 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-fog-100/10 bg-harbor-900/95 backdrop-blur-md md:hidden">
          <div className="shell flex flex-col gap-1 py-4">
            {links.map((l) => (
              <NavItem
                key={l.to}
                link={l}
                className="rounded-lg px-3 py-2.5 hover:bg-harbor-800"
                onClick={() => setOpen(false)}
              />
            ))}
            <Link to="/#contact" className="btn-primary mt-2 justify-center" onClick={() => setOpen(false)}>
              Book a consultation
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

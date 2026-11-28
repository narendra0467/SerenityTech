import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { pageLinks as links } from '../data/nav.js'

// tide = consulting pages, sand = the Academy
const tones = {
  tide: {
    ring: 'focus-visible:outline-tide-400',
    bar: 'after:bg-tide-400',
    active: 'text-tide-300',
    idle: 'text-fog-300 hover:text-tide-300',
    rowActive: 'bg-harbor-800 text-tide-300',
    dot: 'bg-tide-400',
  },
  sand: {
    ring: 'focus-visible:outline-sand-400',
    bar: 'after:bg-sand-400',
    active: 'text-sand-300',
    idle: 'text-fog-300 hover:text-sand-300',
    rowActive: 'bg-harbor-800 text-sand-300',
    dot: 'bg-sand-400',
  },
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tide-400'

export function Logo() {
  return (
    <Link to="/" className={`flex items-center gap-2.5 rounded-lg ${focusRing}`} aria-label="SerenityTech home">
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

/* Desktop link: NavLink sets aria-current="page"; the underline marks the active page. */
function BarLink({ link }) {
  const t = tones[link.tone || 'tide']
  return (
    <NavLink
      to={link.to}
      className={({ isActive }) =>
        `relative rounded-md py-1.5 text-sm font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-4 ${t.ring} after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:rounded-full after:transition-transform after:duration-300 ${t.bar} ${
          isActive ? `${t.active} after:scale-x-100` : `${t.idle} after:scale-x-0`
        }`
      }
    >
      {link.label}
    </NavLink>
  )
}

/* Mobile menu row: a full-width tap target with a dot on the active page. */
function MenuLink({ link, end = false }) {
  const t = tones[link.tone || 'tide']
  return (
    <NavLink
      to={link.to}
      end={end}
      className={({ isActive }) =>
        `flex items-center justify-between rounded-lg px-3 py-3 text-base font-medium transition focus-visible:outline-2 focus-visible:-outline-offset-2 ${t.ring} ${
          isActive ? t.rowActive : `${t.idle} hover:bg-harbor-800`
        }`
      }
    >
      {({ isActive }) => (
        <>
          {link.label}
          {isActive && <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />}
        </>
      )}
    </NavLink>
  )
}

export default function Navbar() {
  const { key } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  // The menu remembers which navigation it was opened on, so following any link
  // (or going Back/Forward) closes it without extra bookkeeping.
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === key
  const toggleRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenAt(null)
        toggleRef.current?.focus()
      }
    }
    // the menu only exists below the lg breakpoint
    const wide = window.matchMedia('(min-width: 64rem)')
    const onWide = () => wide.matches && setOpenAt(null)
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? 'border-b border-fog-100/10 bg-harbor-900/85 backdrop-blur-md'
          : 'border-b border-transparent'
      }`}
    >
      <nav aria-label="Primary" className="shell flex h-16 items-center justify-between gap-4">
        <Logo />
        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          {links.map((l) => (
            <BarLink key={l.to} link={l} />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <NavLink
            to="/contact"
            className="btn-primary hidden !px-5 !py-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide-300 sm:inline-flex"
          >
            Book a consultation
          </NavLink>
          <button
            ref={toggleRef}
            type="button"
            className="rounded-lg p-2 text-fog-300 transition hover:text-fog-100 focus-visible:outline-2 focus-visible:outline-tide-400 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpenAt(open ? null : key)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
      {open && (
        <div
          id="site-menu"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-fog-100/10 bg-harbor-900/95 backdrop-blur-md lg:hidden"
        >
          <div className="shell flex flex-col gap-1 py-4">
            <MenuLink link={{ to: '/', label: 'Home' }} end />
            {links.map((l) => (
              <MenuLink key={l.to} link={l} />
            ))}
            <NavLink to="/contact" className="btn-primary mt-3 justify-center sm:hidden">
              Book a consultation <ArrowRight size={16} />
            </NavLink>
          </div>
        </div>
      )}
    </header>
  )
}

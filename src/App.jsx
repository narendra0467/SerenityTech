import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import {
  BrowserRouter,
  MemoryRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Home from './pages/Home.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import ResultsPage from './pages/ResultsPage.jsx'
import CostClinicPage from './pages/CostClinicPage.jsx'
import AcademyPage from './pages/AcademyPage.jsx'
import InsightsPage from './pages/InsightsPage.jsx'
import ArticlePage from './pages/ArticlePage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import NotFound from './pages/NotFound.jsx'

// Development-only contact sheet of the 3D scenes (/__scenes). The condition is a
// build-time constant, so production and preview builds do not contain the page.
const SceneGallery = import.meta.env.DEV ? lazy(() => import('./pages/SceneGallery.jsx')) : null

// The preview build runs inside an iframe where the URL bar can't change;
// MemoryRouter keeps navigation working there. Real hosting uses clean URLs.
const Router = import.meta.env.MODE === 'preview' ? MemoryRouter : BrowserRouter

// The site used to be one long page. Old deep links (bookmarks, emails, search
// results) pointed at anchors on "/"; send them to the page that section moved to.
const LEGACY_ANCHORS = {
  '#services': '/services',
  '#expertise': '/services#expertise',
  '#process': '/services#process',
  '#offers': '/services#offers',
  '#results': '/results',
  '#cost': '/cost-clinic',
  '#academy': '/academy',
  '#about': '/about',
  '#faq': '/about#faq',
  '#contact': '/contact',
}

const HASH_RETRY_MS = 1200 // how long to wait for a #hash target to render
const RESTORE_HOLD_MS = 500 // Back/Forward: the page may still be growing to its full height
const SETTLE_MS = 250 // a jump is re-asserted this long (see `hold` below)
const STORE_KEY = 'serenitytech:scroll'
const STORE_MAX = 60

function jumpTo(top) {
  try {
    window.scrollTo({ top, left: 0, behavior: 'instant' })
  } catch {
    window.scrollTo(0, top)
  }
}

function maxScroll() {
  const doc = document.documentElement
  return Math.max(0, doc.scrollHeight - doc.clientHeight)
}

function hashTarget(hash) {
  if (!hash || hash.length < 2) return null
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)))
  } catch {
    return null
  }
}

// Where the window has to scroll to put `el` at the top, honouring its
// scroll-margin. Measured from layout offsets, not getBoundingClientRect, so a
// target that is still sliding in (Reveal's translate) lands where it will rest.
function topOf(el) {
  let top = el.offsetTop
  for (let box = el.offsetParent; box; box = box.offsetParent) top += box.offsetTop + box.clientTop
  top -= parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0
  return Math.max(0, Math.min(top, maxScroll()))
}

// Move keyboard / screen-reader focus without scrolling. Sections and <main>
// are not focusable by default, so they get tabindex="-1" (no tab stop).
function focusOn(el) {
  if (!el) return
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1')
    el.style.outline = 'none'
  }
  try {
    el.focus({ preventScroll: true })
  } catch {
    el.focus()
  }
}

const mainEl = () => document.getElementById('main')

// Scroll positions survive a reload in sessionStorage (blocked in some embeds
// and private modes — then they simply live in memory for the visit).
function readPositions() {
  try {
    return new Map(Object.entries(JSON.parse(window.sessionStorage.getItem(STORE_KEY)) ?? {}))
  } catch {
    return new Map()
  }
}

function writePositions(map) {
  try {
    // the most recent entries are plenty; older ones are dropped
    const recent = Object.fromEntries([...map].slice(-STORE_MAX))
    window.sessionStorage.setItem(STORE_KEY, JSON.stringify(recent))
  } catch {
    /* storage unavailable */
  }
}

// True when this document was opened by Reload or by Back/Forward from another site.
function documentWasRestored() {
  try {
    const type = performance.getEntriesByType('navigation')[0]?.type
    return type === 'reload' || type === 'back_forward'
  } catch {
    return false
  }
}

/* Scroll + focus behaviour for a multi-page SPA:
   - new page            → jump to the top instantly (no long smooth scroll)
   - new page + #hash    → jump straight to that section once it has rendered
   - same page           → smooth-scroll to the #hash, or back to the top
                           (instant if the visitor prefers reduced motion)
   - Back / Forward      → return to where the visitor was on that page
   - reload              → return to where the visitor was
   - first visit         → top of the page, or the #hash target
   After a link is followed, focus moves to the #hash target, or to <main>, so
   keyboard and screen-reader users start at the new content — the navbar and
   footer persist across pages and would otherwise keep the focus.

   The browser's own scroll restoration is switched off: this component tracks
   the position of every history entry itself, so Back and Forward behave the
   same in every browser. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const navType = useNavigationType()
  const positions = useRef(null) // "key|pathname" → last scrollY on that history entry
  if (positions.current === null) positions.current = readPositions()
  const entry = useRef(null) // the history entry the visitor is on right now
  const nav = useRef({ id: null, key: null, pathname: null, firstLoad: true, samePage: false })

  useLayoutEffect(() => {
    let previous
    try {
      previous = window.history.scrollRestoration
      window.history.scrollRestoration = 'manual'
    } catch {
      /* not supported */
    }
    const onScroll = () => {
      if (entry.current !== null) positions.current.set(entry.current, window.scrollY)
    }
    const onHide = () => writePositions(positions.current)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pagehide', onHide)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pagehide', onHide)
      try {
        if (previous) window.history.scrollRestoration = previous
      } catch {
        /* not supported */
      }
    }
  }, [])

  useLayoutEffect(() => {
    // classify once per location, so a StrictMode effect re-run behaves the same
    const id = `${key}|${pathname}${hash}`
    if (nav.current.id !== id) {
      nav.current = {
        id,
        key,
        pathname,
        firstLoad: nav.current.key === null,
        samePage: nav.current.pathname === pathname,
      }
    }
    const { firstLoad, samePage } = nav.current

    // From here on the scroll listener files positions under the new entry. This
    // runs before any scroll event the page swap itself causes, so the entry
    // that was just left keeps the position the visitor left it at.
    entry.current = `${key}|${pathname}`

    let raf = 0
    const started = performance.now()
    const within = (ms) => performance.now() - started < ms
    const restoring = firstLoad ? documentWasRestored() : navType === 'POP'
    const saved = restoring ? positions.current.get(entry.current) : undefined
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    // only ever animate within a page; arriving on a new page is always instant
    const behavior = samePage && !reduceMotion ? 'smooth' : 'instant'
    const moveFocus = !firstLoad && navType !== 'POP'

    // One instant jump is not enough: a smooth scroll that is still in flight
    // (a pill on /services, a focus scroll) carries on afterwards and drags the
    // new page down with it. Re-assert the target for a few frames.
    const hold = (target, ms = SETTLE_MS) => {
      const tick = () => {
        const top = target()
        if (Math.abs(window.scrollY - top) > 2) jumpTo(top)
        if (within(ms)) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }

    if (saved !== undefined) {
      jumpTo(saved)
      hold(() => Math.min(saved, maxScroll()), RESTORE_HOLD_MS)
    } else if (hash) {
      const newPage = !samePage && !firstLoad
      if (newPage) jumpTo(0)
      let fallbackFocused = false
      const seek = () => {
        const el = hashTarget(hash)
        if (el) {
          if (behavior === 'smooth') {
            window.scrollTo({ top: topOf(el), left: 0, behavior })
          } else {
            jumpTo(topOf(el))
            hold(() => topOf(el))
          }
          if (moveFocus) focusOn(el)
          return
        }
        // not rendered (yet): stay at the top of the new page and keep looking
        if (newPage && window.scrollY > 2) jumpTo(0)
        if (moveFocus && !fallbackFocused) {
          fallbackFocused = true
          focusOn(mainEl())
        }
        if (within(HASH_RETRY_MS)) raf = requestAnimationFrame(seek)
      }
      seek()
    } else if (samePage && behavior === 'smooth') {
      window.scrollTo({ top: 0, left: 0, behavior })
    } else if (!firstLoad) {
      jumpTo(0)
      hold(() => 0)
    }

    if (moveFocus && !hash) focusOn(mainEl())

    return () => cancelAnimationFrame(raf)
  }, [pathname, hash, key, navType])

  return null
}

function LegacyAnchorRedirect() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const target = pathname === '/' ? LEGACY_ANCHORS[hash] : undefined
    // only when the home page no longer has a section with that id
    if (target && !hashTarget(hash)) navigate(target, { replace: true })
  }, [pathname, hash, navigate])
  return null
}

/* First tab stop on every page. A <button>, not <a href="#main">: hash links do
   not navigate under the preview build's MemoryRouter. */
function SkipLink() {
  return (
    <button type="button" className="btn-primary skip-link" onClick={() => mainEl()?.focus()}>
      Skip to content
    </button>
  )
}

// Shown in place of a page that threw while rendering; navbar and footer stay up.
function PageError() {
  return (
    <section className="flex min-h-[70svh] items-center pt-32 pb-20 sm:pt-40">
      <div className="shell">
        <p className="eyebrow mb-5 text-tide-400">Something went wrong</p>
        <h1 className="font-display max-w-2xl text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
          This page didn&apos;t load properly.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-fog-300">
          Reloading usually fixes it. The rest of the site is still available from the menu above.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <button
            type="button"
            className="btn-primary focus-ring cursor-pointer"
            onClick={() => window.location.reload()}
          >
            Reload the page
          </button>
          <Link to="/" className="btn-ghost focus-ring">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}

// Any navigation (new location key) clears the error and tries the page again.
function PageBoundary({ children }) {
  const { key } = useLocation()
  return (
    <ErrorBoundary resetKey={key} fallback={<PageError />}>
      {children}
    </ErrorBoundary>
  )
}

export default function App() {
  return (
    <Router>
      <ScrollManager />
      <LegacyAnchorRedirect />
      <div id="top" className="relative overflow-x-clip">
        <SkipLink />
        <ScrollProgress />
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          <PageBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/cost-clinic" element={<CostClinicPage />} />
              <Route path="/academy" element={<AcademyPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/insights/:slug" element={<ArticlePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              {SceneGallery && (
                <Route
                  path="/__scenes"
                  element={
                    <Suspense fallback={null}>
                      <SceneGallery />
                    </Suspense>
                  }
                />
              )}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageBoundary>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

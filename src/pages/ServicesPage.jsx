import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import PageNav from '../components/PageNav.jsx'
import Services from '../components/Services.jsx'
import Expertise from '../components/Expertise.jsx'
import Process from '../components/Process.jsx'
import Engagement from '../components/Engagement.jsx'
import Offers from '../components/Offers.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

// ids match the <section id="…"> of each composed component below
const sections = [
  { id: 'services', label: 'Services' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'process', label: 'How we work' },
  { id: 'engagement', label: 'Ways to engage' },
  { id: 'offers', label: 'Fixed-scope starters' },
]

const next = [
  {
    to: '/results',
    label: 'Results',
    blurb: 'Engagement snapshots across data engineering, cloud migration, and networking.',
  },
  {
    to: '/cost-clinic',
    label: 'Cost Clinic',
    blurb: 'Find what your cloud quietly costs — and run the Defender numbers yourself.',
  },
  {
    to: '/academy',
    label: 'Academy',
    blurb: 'Private cohorts and instructor-led tracks, tailored to your stack and your team’s level.',
  },
  {
    to: '/contact',
    label: 'Book a consultation',
    blurb: 'The first conversation is free. We reply within one business day.',
  },
]

// Navbar (64px) + the sticky pill row (~64px) cover the top of the viewport, so
// sections on this page stop 128px down (scroll-mt-32 below) and the scroll-spy
// switches a little under that line.
const SPY_LINE = 144

const pillBase =
  'inline-flex items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide-300'
const pillIdle = 'border-fog-100/15 text-fog-300 hover:border-tide-400/50 hover:text-tide-300'
const pillActive = 'border-tide-400/60 bg-tide-400/10 text-tide-300'

/* Sticky in-page pill nav. The <Link>s only update the router hash — App's
   ScrollManager does the scrolling (and honours reduced motion). */
function SectionNav() {
  const { hash } = useLocation()
  const [active, setActive] = useState(() => {
    const id = hash.replace('#', '')
    return sections.some((s) => s.id === id) ? id : sections[0].id
  })
  const listRef = useRef(null)

  // scroll-spy: highlight the last section whose top has passed under the
  // sticky bars (navbar + this row). Above the first section → the first pill.
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      let current = sections[0].id
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= SPY_LINE) current = s.id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // keep the active pill in view when the row scrolls horizontally (phones)
  useEffect(() => {
    const list = listRef.current
    const pill = list?.querySelector('[aria-current]')
    if (!list || !pill) return
    list.scrollLeft = pill.offsetLeft - (list.clientWidth - pill.offsetWidth) / 2
  }, [active])

  return (
    <nav
      aria-label="On this page"
      className="sticky top-16 z-40 border-b border-fog-100/10 bg-harbor-900/85 backdrop-blur-md"
    >
      <div className="shell">
        <ul
          ref={listRef}
          className="relative -mx-1 flex gap-2 overflow-x-auto px-1 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {sections.map((s) => {
            const isActive = s.id === active
            return (
              <li key={s.id} className="shrink-0">
                <Link
                  to={`/services#${s.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`${pillBase} ${isActive ? pillActive : pillIdle}`}
                >
                  {s.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

export default function ServicesPage() {
  usePageTitle('Consulting Services — SerenityTech')
  return (
    <>
      <PageHeader
        eyebrow="Consulting services"
        scene="services"
        title="Senior engineers, end to end: network, cloud, data."
        lead="Most problems we see live in the seams between disciplines. Because we have all three under one roof, nothing falls between them."
      >
        <Link to="/contact" className="btn-primary">
          Book a consultation <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link to="/results" className="btn-ghost">
          See our results
        </Link>
      </PageHeader>
      {/* the wrapper bounds the sticky pill row to the sections it indexes, and
          deepens their scroll margin so headings clear both sticky bars */}
      <div className="[&>section]:scroll-mt-32">
        <SectionNav />
        <Services />
        <Expertise />
        <Process />
        <Engagement />
        <Offers />
      </div>
      <PageNav items={next} />
    </>
  )
}

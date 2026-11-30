import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'
import Scene3D from './three/Scene3D.jsx'
import { sceneForRoute } from './SectionScene.jsx'

const COLS = {
  1: '',
  2: 'sm:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

const TONES = {
  // default destination card
  plain: {
    card: 'hover:border-tide-400/40 focus-visible:outline-tide-300',
    index: 'text-fog-500',
    arrow: 'text-tide-300',
    glow: 'tide',
  },
  // the "talk to us" card — tide-tinted so it reads as the primary action
  primary: {
    card: '!border-tide-400/30 !bg-tide-400/5 hover:!border-tide-400/60 focus-visible:outline-tide-300',
    index: 'text-tide-400',
    arrow: 'text-tide-300',
    glow: 'tide',
  },
  // Academy destinations keep the warm sand accent
  sand: {
    card: 'hover:border-sand-400/40 focus-visible:outline-sand-300',
    index: 'text-sand-400',
    arrow: 'text-sand-300',
    glow: 'sand',
  },
}

function toneFor(item) {
  if (item.to.startsWith('/academy')) return TONES.sand
  if (item.primary || item.to.startsWith('/contact')) return TONES.primary
  return TONES.plain
}

/* "Keep exploring" button cards for the bottom of a page.
   items = [{ to, label, blurb }] — routes are react-router paths.
   Each card carries the 3D object of the page it leads to (compact, top-right
   corner). The index sits beside it and the label starts underneath, so the
   layout holds at every card width — four to a row at 1024px they are 225px. */
export default function PageNav({ items = [], eyebrow = 'Keep exploring', title = 'Where to next?' }) {
  if (!items.length) return null
  return (
    <nav aria-label="Keep exploring" className="border-t border-fog-100/5 py-16 sm:py-20">
      <div className="shell">
        <Reveal>
          <p className="eyebrow mb-4 text-tide-400">{eyebrow}</p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl">{title}</h2>
        </Reveal>
        <ul className={`mt-8 grid gap-5 ${COLS[items.length] ?? 'sm:grid-cols-2 lg:grid-cols-3'}`}>
          {items.map((item, i) => {
            const tone = toneFor(item)
            const scene = sceneForRoute(item.to)
            return (
              <li key={item.to}>
                <Reveal delay={i * 90} className="h-full">
                  <TiltCard glow={tone.glow} className="h-full">
                    <Link
                      to={item.to}
                      className={`panel group relative flex h-full flex-col overflow-hidden p-6 transition focus-visible:outline-2 focus-visible:outline-offset-2 ${tone.card}`}
                    >
                      {scene && (
                        <span className="absolute top-0 right-0 block h-28 w-28">
                          <Scene3D scene={scene} accent={tone.glow} compact />
                        </span>
                      )}
                      <span className={`font-mono text-xs ${tone.index} ${scene ? 'mb-11' : ''}`}>0{i + 1}</span>
                      <span className="relative mt-3 flex items-center justify-between gap-3">
                        <span className="font-display text-lg font-semibold text-fog-100">{item.label}</span>
                        <ArrowRight
                          size={18}
                          aria-hidden="true"
                          className={`shrink-0 transition-transform duration-300 group-hover:translate-x-1 ${tone.arrow}`}
                        />
                      </span>
                      {item.blurb && (
                        <span className="relative mt-2 text-sm leading-relaxed text-fog-500">{item.blurb}</span>
                      )}
                    </Link>
                  </TiltCard>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

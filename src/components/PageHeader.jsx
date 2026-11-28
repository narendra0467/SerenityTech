import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Reveal from './Reveal.jsx'

const ACCENTS = {
  tide: {
    eyebrow: 'text-tide-400',
    glow: 'bg-tide-500/15',
    glowAlt: 'bg-sand-400/10',
    beam: 'via-tide-400/25',
    back: 'hover:text-tide-300 focus-visible:outline-tide-300',
  },
  sand: {
    eyebrow: 'text-sand-400',
    glow: 'bg-sand-400/15',
    glowAlt: 'bg-tide-500/10',
    beam: 'via-sand-400/25',
    back: 'hover:text-sand-300 focus-visible:outline-sand-300',
  },
}

/* Compact top-of-page banner for the dedicated pages. Carries the page's single
   <h1> and clears the fixed 64px navbar. `children` = optional CTA buttons. */
export default function PageHeader({ eyebrow, title, lead, accent = 'tide', children }) {
  const a = ACCENTS[accent] ?? ACCENTS.tide
  return (
    <section className="relative overflow-hidden border-b border-fog-100/5 pt-28 pb-10 sm:pt-36 sm:pb-14">
      {/* ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-lines absolute inset-0" />
        <div
          className={`animate-drift absolute -top-48 -left-40 h-[30rem] w-[30rem] rounded-full blur-[130px] ${a.glow}`}
        />
        <div
          className={`animate-drift-slow absolute -top-24 -right-48 h-[24rem] w-[24rem] rounded-full blur-[130px] ${a.glowAlt}`}
        />
        <div
          className={`absolute left-[62%] -top-24 h-[34rem] w-px rotate-[24deg] bg-gradient-to-b from-transparent to-transparent ${a.beam}`}
        />
      </div>

      <Reveal className="shell relative">
        <div className="mb-6">
          <Link
            to="/"
            className={`-my-2 inline-flex items-center gap-1.5 rounded py-2 pr-2 font-mono text-xs text-fog-500 transition focus-visible:outline-2 focus-visible:outline-offset-4 ${a.back}`}
          >
            <ArrowLeft size={13} aria-hidden="true" /> Home
          </Link>
        </div>
        {eyebrow && <p className={`eyebrow mb-4 ${a.eyebrow}`}>{eyebrow}</p>}
        <h1 className="font-display max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fog-300">{lead}</p>}
        {children && <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
      </Reveal>
    </section>
  )
}

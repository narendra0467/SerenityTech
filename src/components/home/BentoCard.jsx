import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import TiltCard from '../TiltCard.jsx'

const ACCENTS = {
  tide: {
    card: 'focus-ring',
    icon: 'bg-tide-400/10 text-tide-300',
    eyebrow: 'text-tide-400',
    cta: 'border-tide-400/30 bg-tide-400/10 text-tide-300 group-hover:border-tide-400 group-hover:bg-tide-400 group-hover:text-harbor-950 group-focus-visible:border-tide-400 group-focus-visible:bg-tide-400 group-focus-visible:text-harbor-950',
    arrow:
      'bg-tide-400 text-harbor-950 group-hover:bg-harbor-950 group-hover:text-tide-300 group-focus-visible:bg-harbor-950 group-focus-visible:text-tide-300',
  },
  sand: {
    card: 'bento-sand focus-ring-sand',
    icon: 'bg-sand-400/10 text-sand-300',
    eyebrow: 'text-sand-400',
    cta: 'border-sand-400/30 bg-sand-400/10 text-sand-300 group-hover:border-sand-400 group-hover:bg-sand-400 group-hover:text-harbor-950 group-focus-visible:border-sand-400 group-focus-visible:bg-sand-400 group-focus-visible:text-harbor-950',
    arrow:
      'bg-sand-400 text-harbor-950 group-hover:bg-harbor-950 group-hover:text-sand-300 group-focus-visible:bg-harbor-950 group-focus-visible:text-sand-300',
  },
}

// `visualFrom`: the breakpoint from which the card's visual (children) is shown.
const VISUAL_FROM = {
  sm: { flex: 'hidden sm:flex', block: 'hidden sm:block' },
}

/* One destination card in the home "Explore" hub. The whole card is a single
   <Link>; the pill at the bottom is the visible button affordance.
   `split` puts the visual beside the copy on large screens (for wide cards).
   `visualFrom="sm"` drops the visual on phones, leaving a compact button card.
   The link's accessible name is the visible button label, then the headline. */
export default function BentoCard({
  id,
  to,
  accent = 'tide',
  icon: Icon,
  index,
  eyebrow,
  title,
  blurb,
  extra,
  cta,
  meta,
  split = false,
  tilt = 5,
  visualFrom,
  children,
}) {
  const a = ACCENTS[accent]
  const from = VISUAL_FROM[visualFrom]
  return (
    <TiltCard glow={accent} max={tilt} className="h-full">
      <Link
        to={to}
        aria-labelledby={`${id}-cta ${id}-title`}
        aria-describedby={`${id}-blurb`}
        className={`bento-card panel group relative flex h-full flex-col overflow-hidden p-6 sm:p-7 ${a.card} ${
          split ? 'lg:grid lg:grid-cols-[0.9fr_1.1fr] lg:grid-rows-[1fr_auto] lg:gap-x-8' : ''
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute top-9 right-6 font-mono text-xs text-fog-500/70 sm:top-10 sm:right-7"
        >
          {index}
        </span>

        <div className={split ? 'lg:col-start-1 lg:row-start-1' : ''}>
          <div className="flex min-w-0 items-center gap-3 pr-8">
            <span
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${a.icon}`}
            >
              <Icon size={20} />
            </span>
            <span className={`eyebrow tracking-[0.2em] ${a.eyebrow}`}>{eyebrow}</span>
          </div>
          <h3
            id={`${id}-title`}
            className="font-display mt-4 text-xl font-semibold leading-snug text-balance text-fog-100 sm:text-2xl"
          >
            {title}
          </h3>
          <p id={`${id}-blurb`} className="mt-2 text-sm leading-relaxed text-fog-500">
            {blurb}
          </p>
          {extra}
        </div>

        {children && (
          <div
            className={`mt-5 ${
              split
                ? `lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center ${from?.block ?? ''}`
                : `flex-1 flex-col ${from?.flex ?? 'flex'}`
            }`}
          >
            {children}
          </div>
        )}

        <div
          className={`mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5 ${
            split ? 'lg:col-start-1 lg:row-start-2' : ''
          }`}
        >
          <span
            className={`inline-flex items-center gap-2.5 rounded-full border py-1.5 pr-1.5 pl-4 text-sm font-semibold transition-colors duration-300 ${a.cta}`}
          >
            <span id={`${id}-cta`}>{cta}</span>
            <span
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition duration-300 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 ${a.arrow}`}
            >
              <ArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
              />
            </span>
          </span>
          {meta && <span className="font-mono text-[11px] text-fog-500">{meta}</span>}
        </div>
      </Link>
    </TiltCard>
  )
}

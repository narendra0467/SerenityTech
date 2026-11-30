import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import TiltCard from '../TiltCard.jsx'
import Scene3D from '../three/Scene3D.jsx'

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

/* The card's 3D object sits whole in the top-right corner of the card. A scene
   fills about three quarters of its box, so a box that pokes a few pixels past
   the card's edge still shows the whole object; the card clips only the glow.

   `box` sizes and places it. `text` (the whole copy block) keeps the copy
   beside it clear from the sm breakpoint up; `title` is the headline's top
   margin. On phones every size is the same 112px corner object: eyebrow and
   headline make room for it (PHONE_TEXT) and the blurb runs underneath.

   - `lg`  wide cards (Services, Academy): a large object beside the copy.
   - `md`  half-width cards (Insights, About): a medium one beside the copy; it
           drops back to 112px between md and lg, where those cards are narrow.
   - `top` narrow cards, three to a row (Results, Cost Clinic): there is no
           room for a headline beside a real object, so from md up the object
           sits above the headline — only the eyebrow is beside it — and the
           headline and blurb use the card's full width. */
const PHONE_BOX = '-top-1 right-0 h-28 w-28'
const PHONE_TEXT = 'max-sm:pr-24'
const SCENE_SIZES = {
  top: {
    box: `${PHONE_BOX} sm:h-36 sm:w-36 lg:h-32 lg:w-32 xl:-top-2 xl:h-40 xl:w-40`,
    text: 'sm:max-md:pr-28',
    eyebrow: 'md:pr-28 lg:pr-24 xl:pr-32',
    title: 'mt-5 md:mt-[4.75rem] lg:mt-16 xl:mt-[5.25rem]',
  },
  md: {
    box: `${PHONE_BOX} sm:h-44 sm:w-44 md:top-1 md:right-1 md:h-28 md:w-28 lg:-top-1 lg:right-0 lg:h-44 lg:w-44`,
    text: 'sm:pr-36 md:pr-[5.5rem] lg:pr-36',
    eyebrow: '',
    title: 'mt-5',
  },
  lg: {
    box: `${PHONE_BOX} sm:-top-2 sm:h-52 sm:w-52 lg:-top-3 lg:h-60 lg:w-60`,
    text: 'sm:pr-[11.5rem] lg:pr-52',
    eyebrow: '',
    title: 'mt-5',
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
   `scene` (a key from components/three/scenes) swaps the flat icon tile for a
   3D object in the top-right corner; `sceneSize` = top | md | lg.
   The link's accessible name is the visible button label, then the headline. */
export default function BentoCard({
  id,
  to,
  accent = 'tide',
  icon: Icon,
  scene,
  sceneSize = 'md',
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
  const s = scene ? (SCENE_SIZES[sceneSize] ?? SCENE_SIZES.md) : null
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
        {s ? (
          <div className={`absolute ${s.box}`}>
            {/* the flat icon tile comes back if the 3D cannot be shown */}
            <Scene3D scene={scene} accent={accent} compact>
              <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${a.icon}`}>
                <Icon size={20} />
              </span>
            </Scene3D>
          </div>
        ) : (
          <span
            aria-hidden="true"
            className="absolute top-9 right-6 font-mono text-xs text-fog-500/70 sm:top-10 sm:right-7"
          >
            {index}
          </span>
        )}

        <div className={`relative ${split ? 'lg:col-start-1 lg:row-start-1' : ''} ${s ? s.text : ''}`}>
          {s ? (
            // with a 3D object the index takes the icon tile's place
            <div className={`flex min-h-5 min-w-0 items-center gap-3 ${PHONE_TEXT} ${s.eyebrow}`}>
              <span aria-hidden="true" className="hidden font-mono text-xs text-fog-500/70 sm:inline">
                {index}
              </span>
              <span className={`eyebrow tracking-[0.2em] ${a.eyebrow}`}>{eyebrow}</span>
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-3 pr-8">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${a.icon}`}
              >
                <Icon size={20} />
              </span>
              <span className={`eyebrow tracking-[0.2em] ${a.eyebrow}`}>{eyebrow}</span>
            </div>
          )}
          <h3
            id={`${id}-title`}
            className={`font-display text-xl font-semibold leading-snug text-balance text-fog-100 sm:text-2xl ${
              s ? `${PHONE_TEXT} ${s.title}` : 'mt-4'
            }`}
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
            className={`relative mt-5 ${
              split
                ? `lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center ${from?.block ?? ''}`
                : `flex-1 flex-col ${from?.flex ?? 'flex'}`
            }`}
          >
            {children}
          </div>
        )}

        <div
          className={`relative mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5 ${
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

import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Reveal from './Reveal.jsx'
import Scene3D from './three/Scene3D.jsx'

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

/* The 3D object of a page's top banner. Put it inside the banner's
   `relative overflow-hidden` <section>, before the text, and give the text
   block HEADER_TEXT (below) so the two never overlap.

   - lg and up: a large object on the right, vertically centred in the banner.
   - below lg:  a small one in the top-right corner, in the band beside the
                "Home" link and the eyebrow, fading out before the headline.
                A banner without the "Home" link needs pt-40 on phones so that
                band is tall enough (see AcademyPage, NotFound).
   Two placements share one scene; the hidden one costs nothing. */
export function HeaderScene({ scene, accent = 'tide' }) {
  return (
    <>
      <div className="absolute top-[3.75rem] right-1 h-32 w-32 [mask-image:linear-gradient(to_bottom,black_62%,transparent_96%)] sm:top-[4.5rem] sm:right-2 sm:h-44 sm:w-44 lg:hidden">
        <Scene3D scene={scene} accent={accent} compact />
      </div>
      <div className="absolute top-[calc(50%+2rem)] right-[max(0.75rem,calc(50vw-39rem))] hidden h-[23rem] w-[23rem] -translate-y-1/2 lg:block xl:h-[27rem] xl:w-[27rem]">
        <Scene3D scene={scene} accent={accent} />
      </div>
    </>
  )
}

/* Keeps a banner's text clear of <HeaderScene>: room for the large object on
   the right at lg+, and enough height that the object is not cropped. */
export const HEADER_TEXT = 'lg:max-w-[calc(100%-23rem)] xl:max-w-[calc(100%-25rem)]'
export const HEADER_MIN_H = 'lg:min-h-[30rem] xl:min-h-[33rem]'

/* Compact top-of-page banner for the dedicated pages. Carries the page's single
   <h1> and clears the fixed 64px navbar. `children` = optional CTA buttons.
   `scene` = key of the page's 3D object (see components/three/scenes). */
export default function PageHeader({ eyebrow, title, lead, accent = 'tide', scene, children }) {
  const a = ACCENTS[accent] ?? ACCENTS.tide
  return (
    <section
      className={`relative overflow-hidden border-b border-fog-100/5 pt-28 pb-10 sm:pt-36 sm:pb-14 ${
        scene ? `${HEADER_MIN_H} lg:flex lg:flex-col lg:justify-center` : ''
      }`}
    >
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

      {scene && <HeaderScene scene={scene} accent={accent} />}

      <Reveal className="shell relative">
        <div className={scene ? HEADER_TEXT : ''}>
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
        </div>
      </Reveal>
    </section>
  )
}

import Scene3D from './three/Scene3D.jsx'

/* The 3D object of a section heading. Put it first inside the heading block's
   `relative` wrapper (usually <Reveal className="relative">):

     <Reveal className="relative">
       <SectionScene scene="results" />
       <p className="eyebrow …">…</p>
       <h2 className="… max-w-2xl …">…</h2>
     </Reveal>

   - lg and up: a large object in the empty right half of the heading row
     (section headings are max-w-2xl), reaching up into the section's padding.
   - below lg:  a small one in the top-right corner, lifted into the section's
     top padding so that only the short eyebrow line sits beside it and the
     headline below stays clear. An eyebrow longer than about 20 characters
     needs `max-lg:pr-28` so it wraps before the object.

   `small` / `large` replace the box classes of the two placements (size and
   position; `large` must include its own `hidden …:block`). Two placements
   share one scene; the hidden one costs nothing. */
const SMALL = '-top-[4.75rem] right-0 h-28 w-28 sm:-top-24 sm:h-36 sm:w-36 lg:hidden'
const LARGE = '-top-[4.5rem] right-0 hidden h-56 w-56 lg:block xl:right-6 xl:h-60 xl:w-60'

export default function SectionScene({ scene, accent = 'tide', small = SMALL, large = LARGE }) {
  return (
    <>
      <div className={`absolute ${small}`}>
        <Scene3D scene={scene} accent={accent} compact />
      </div>
      <div className={`absolute ${large}`}>
        <Scene3D scene={scene} accent={accent} />
      </div>
    </>
  )
}

/* The 3D object of a panel (a "real one" story, a closing call to action): it
   stands on the panel's top-right corner, most of it above the edge, so the
   panel's eyebrow and headline run clear underneath it. The panel must be
   `relative` and must not clip (no overflow-hidden). */
export function PanelScene({ scene, accent = 'tide', className = '' }) {
  return (
    <div
      className={`absolute -top-[4.25rem] right-2 h-28 w-28 sm:-top-[4.75rem] sm:right-5 sm:h-36 sm:w-36 lg:-top-16 lg:right-8 lg:h-40 lg:w-40 xl:h-44 xl:w-44 ${className}`}
    >
      <Scene3D scene={scene} accent={accent} compact />
    </div>
  )
}

/* The 3D object of one card in a grid or a stack: whole, in the card's
   top-right corner. The card must be `relative overflow-hidden` (only the
   object's glow is clipped) and its first row — an icon tile, a chip, an index
   — must be short. A headline that starts beside the object gets
   <CardSceneGap /> as its first child: it shortens the first line only.
   The same object on several cards of a page is built once (see host.jsx).

   Which object stands for which subject is fixed across the site, the way an
   icon set is: cloud → services, data → results, networks → hero (the globe)
   or notfound (the two connectors), delivery and automation → process, cost
   and governance → cost, writing and audits → insights, people, partnership
   and change → about, conversations → contact, training → academy. A card
   does not repeat the object of the heading right above it. */
export function CardSceneGap({ className = '' }) {
  return <span aria-hidden="true" className={`float-right h-6 w-16 sm:w-20 ${className}`} />
}

export function CardScene({ scene, accent = 'tide', className = '' }) {
  return (
    <div className={`absolute -top-1 right-0 h-24 w-24 sm:h-28 sm:w-28 ${className}`}>
      <Scene3D scene={scene} accent={accent} compact />
    </div>
  )
}

/* Which scene stands for a route — the same object that heads the page the
   link goes to. Used by the "keep exploring" cards (PageNav). */
const ROUTE_SCENES = [
  ['/services#process', 'process'],
  ['/services', 'services'],
  ['/results', 'results'],
  ['/cost-clinic', 'cost'],
  ['/academy', 'academy'],
  ['/insights', 'insights'],
  ['/about', 'about'],
  ['/contact', 'contact'],
]

export function sceneForRoute(to = '') {
  return ROUTE_SCENES.find(([prefix]) => to.startsWith(prefix))?.[1]
}

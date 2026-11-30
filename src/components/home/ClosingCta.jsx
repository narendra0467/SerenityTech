import { Link } from 'react-router-dom'
import { ArrowRight, Clock, CalendarClock, MapPin, GraduationCap } from 'lucide-react'
import Reveal from '../Reveal.jsx'
import Scene3D from '../three/Scene3D.jsx'

/* Facts reused from the Contact section and the consulting FAQ. */
const facts = [
  { icon: Clock, text: 'We reply within one business day' },
  { icon: CalendarClock, text: 'Fixed-scope assessments typically start within two weeks' },
  { icon: MapPin, text: 'Based in Canada · working across North America' },
]

export default function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="relative py-14 sm:py-20">
      <div className="shell">
        <Reveal>
          <div className="panel border-glow overflow-hidden px-6 py-10 sm:px-12 sm:py-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-px overflow-hidden rounded-2xl">
              <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_90%_at_100%_0%,black,transparent)]" />
              <div className="animate-drift absolute -top-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-tide-500/15 blur-[110px]" />
              <div className="animate-drift-slow absolute -right-32 -bottom-40 h-[22rem] w-[22rem] rounded-full bg-sand-400/10 blur-[110px]" />
              {/* below lg: the compact object, whole, in the top-right corner; the
                  headline keeps clear of it (its right padding below). Under 360px
                  "conversation" needs the full width and the object is left out. */}
              <div className="absolute top-1 right-1 h-32 w-32 max-[359px]:hidden sm:top-3 sm:right-3 sm:h-48 sm:w-48 lg:hidden">
                <Scene3D scene="contact" compact />
              </div>
            </div>

            <div className="relative grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-x-12 lg:gap-y-9">
              <div>
                <p className="eyebrow text-tide-400">Let&apos;s talk</p>
                <h2
                  id="cta-title"
                  className="font-display mt-4 pr-24 text-3xl leading-[1.1] font-bold tracking-tight text-balance max-[359px]:pr-0 sm:pr-40 sm:text-5xl lg:pr-0"
                >
                  The first conversation is free.
                </h2>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-fog-300">
                  Whether you need a cloud roadmap, a data platform, or a career plan.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                  <Link to="/contact" className="btn-primary focus-ring">
                    Book a consultation <ArrowRight size={16} />
                  </Link>
                  <Link to="/services#offers" className="btn-ghost focus-ring">
                    See fixed-scope starters
                  </Link>
                </div>
                <p className="mt-6 text-sm text-fog-500">
                  Here for training?{' '}
                  <Link
                    to="/academy"
                    className="focus-ring-sand inline-flex items-center gap-1.5 rounded font-semibold text-sand-300 transition hover:text-sand-400"
                  >
                    <GraduationCap size={15} /> Explore the Academy
                  </Link>
                </p>
              </div>

              {/* lg and up: the object gets the right-hand column to itself and the
                  facts run as a row underneath, so nothing covers it */}
              <div className="hidden h-72 lg:block xl:h-80">
                <Scene3D scene="contact" />
              </div>

              <ul className="grid gap-3 lg:col-span-2 lg:grid-cols-3">
                {facts.map((f) => (
                  <li
                    key={f.text}
                    className="flex items-center gap-3 rounded-xl border border-fog-100/10 bg-harbor-900/70 px-4 py-3.5 text-sm text-fog-300 backdrop-blur-md"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tide-400/10 text-tide-300">
                      <f.icon size={17} />
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

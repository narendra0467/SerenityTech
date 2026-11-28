import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from '../Reveal.jsx'
import { processSteps } from '../../data/process.js'

/* Same four steps as the full Process section on /services#process. */
export default function HowWeWork() {
  return (
    <section
      aria-labelledby="how-title"
      className="border-y border-fog-100/5 bg-harbor-950/50 py-14 sm:py-16"
    >
      <div className="shell">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <p className="eyebrow mb-4 text-tide-400">How we work</p>
              <h2
                id="how-title"
                className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl"
              >
                One team from first call to handover.
              </h2>
              <p className="mt-4 max-w-xl text-fog-300">
                Documentation and handover are part of every engagement, not an add-on.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/services#process" className="btn-ghost focus-ring px-5 py-2.5">
                The full process <ArrowRight size={15} />
              </Link>
              <Link to="/results" className="btn-ghost focus-ring px-5 py-2.5">
                See it in results <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </Reveal>

        <ol className="mt-10 grid gap-x-6 gap-y-6 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-0">
          {processSteps.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 110} className="flex gap-4 sm:block">
                <div className="flex shrink-0 items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-tide-400/40 bg-harbor-900 font-mono text-xs text-tide-300 shadow-[0_0_18px_-4px_rgb(69_214_192/0.55)]">
                    {s.n}
                  </span>
                  {i < processSteps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="rail-line hidden h-px flex-1 lg:mr-3 lg:block"
                      style={{ animationDelay: `${i * 0.9}s` }}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="hidden h-px flex-1 bg-gradient-to-r from-tide-400/20 to-transparent lg:block"
                    />
                  )}
                </div>
                <div className="pt-1.5 sm:pt-4">
                  <h3 className="font-display text-lg leading-snug font-semibold text-fog-100">{s.title}</h3>
                  {/* phones get the four step names only; the copy is on /services#process */}
                  <p className="mt-1.5 hidden text-sm leading-relaxed text-fog-500 sm:block lg:pr-8">
                    {s.short}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'
import { caseStudies } from '../data/caseStudies.js'

/* The snapshots (still draft figures) live in src/data/caseStudies.js, shared
   with the home page. The page headline and lead are in pages/ResultsPage.jsx
   (PageHeader) — this section only carries a small label heading.

   Metrics: three across only where a card is wide enough (sm–lg, cards stacked
   full width). On phones and in the three-up grid each metric gets its own row,
   value left and label right — "day → min" does not fit an 88px column. */
export default function CaseStudies() {
  return (
    <section id="results" className="scroll-mt-24 pt-12 pb-16 sm:pt-14 sm:pb-20">
      <div className="shell">
        <h2 className="eyebrow text-tide-400">Engagement snapshots</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {caseStudies.map((c, i) => (
            <Reveal key={c.industry} delay={i * 120} className="h-full">
              <TiltCard className="h-full">
                <article className="panel flex h-full flex-col p-7">
                  <div className="flex flex-wrap gap-2">
                    <span className="chip">{c.industry}</span>
                    <span className="chip !border-tide-400/25 !text-tide-300">{c.discipline}</span>
                  </div>
                  <p className="eyebrow mt-6 !tracking-[0.2em] text-fog-500">The challenge</p>
                  <p className="mt-2 text-sm leading-relaxed text-fog-300">{c.challenge}</p>
                  <p className="eyebrow mt-5 !tracking-[0.2em] text-fog-500">What we did</p>
                  <p className="mt-2 mb-6 text-sm leading-relaxed text-fog-300">{c.solution}</p>
                  <dl className="mt-auto grid gap-2.5 border-t border-fog-100/10 pt-5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-1 lg:gap-2.5">
                    {c.metrics.map((m) => (
                      <div key={m.label} className="flex items-baseline gap-3 sm:block lg:flex">
                        <dd className="font-display w-32 shrink-0 text-lg leading-snug font-bold text-tide-300 sm:w-auto lg:w-32">
                          {m.value}
                        </dd>
                        <dt className="text-xs leading-snug text-fog-500 sm:mt-0.5 lg:mt-0">{m.label}</dt>
                      </div>
                    ))}
                  </dl>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

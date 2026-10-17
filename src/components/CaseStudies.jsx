import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'

/* NOTE: representative drafts — replace challenge/solution/metrics with real
   engagement facts before launch. */
const cases = [
  {
    industry: 'Kids streaming platform',
    discipline: 'Data engineering',
    challenge:
      'Viewership analytics ran a day behind, so ad targeting and content decisions were always reacting to yesterday.',
    solution:
      'Built hundreds of low-latency pipelines analyzing viewership in near-real-time — by title, market, and time slot — feeding ad targeting directly.',
    metrics: [
      { value: '100s', label: 'of pipelines in production' },
      { value: 'day → min', label: 'viewership insight latency' },
      { value: 'Ad revenue ↑', label: 'via market-level targeting' },
    ],
  },
  {
    industry: 'Financial services',
    discipline: 'Cloud migration',
    challenge:
      'A datacenter exit deadline of 12 months, with audit and data-residency requirements that ruled out shortcuts.',
    solution:
      'Designed the Azure landing zone and ExpressRoute connectivity, then migrated workloads in waves — every environment built from Infrastructure as Code.',
    metrics: [
      { value: '120+', label: 'workloads migrated on time' },
      { value: '0', label: 'missed audit findings' },
      { value: '−28%', label: 'run cost vs datacenter' },
    ],
  },
  {
    industry: 'Multi-site healthcare group',
    discipline: 'Networking',
    challenge:
      'Weekly VPN outages between clinics and cloud-hosted records, with no visibility into where traffic was failing.',
    solution:
      'Redesigned the WAN as hub-spoke with redundant ExpressRoute, SD-WAN failover, and zero-trust segmentation between sites.',
    metrics: [
      { value: '47', label: 'sites standardized' },
      { value: '99.99%', label: 'uptime since cutover' },
      { value: '< 1s', label: 'failover, down from 15 min' },
    ],
  },
]

export default function CaseStudies() {
  return (
    <section id="results" className="scroll-mt-24 py-20 sm:py-28">
      <div className="shell">
        <Reveal>
          <p className="eyebrow mb-4 text-tide-400">Proof, not promises</p>
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Engagement snapshots.
          </h2>
          <p className="mt-4 max-w-2xl text-sm text-fog-500">
            Representative engagements from our engineers&apos; careers — details anonymized, references
            available on request.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {cases.map((c, i) => (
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
                  <p className="mt-2 text-sm leading-relaxed text-fog-300">{c.solution}</p>
                  <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-fog-100/10 pt-5">
                    {c.metrics.map((m) => (
                      <div key={m.label}>
                        <dd className="font-display text-lg font-bold text-tide-300">{m.value}</dd>
                        <dt className="mt-0.5 text-xs leading-snug text-fog-500">{m.label}</dt>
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

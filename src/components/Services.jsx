import { Cloud, Database, Network, Check } from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'

const services = [
  {
    icon: Cloud,
    title: 'Cloud consulting',
    blurb: 'Azure and AWS, architected for the long run — not just for the demo.',
    points: [
      'Landing zones & migration planning',
      'Well-Architected reviews & remediation',
      'Infrastructure as Code (Terraform, Bicep)',
      'Cost optimization & FinOps',
      'Security, identity & governance baselines',
    ],
  },
  {
    icon: Database,
    title: 'Data engineering',
    blurb: 'Pipelines your analysts can actually trust, on platforms your team can run.',
    points: [
      'Lakehouse & warehouse architecture',
      'Batch & streaming pipelines (Spark, Databricks, Fabric, Glue)',
      'ELT modernization & orchestration (dbt, Airflow, ADF)',
      'Data quality, lineage & governance',
      'Analytics & BI enablement',
    ],
  },
  {
    icon: Network,
    title: 'Networking & hybrid infrastructure',
    blurb: 'The plumbing everyone forgets about — until it leaks.',
    points: [
      'Hub-spoke & multi-region network design',
      'ExpressRoute, Direct Connect & site-to-site VPN',
      'Zero-trust segmentation & firewalls',
      'DNS, load balancing & traffic management',
      'On-prem to cloud connectivity',
    ],
  },
]

export default function Services() {
  return (
    <section id="services" className="scroll-mt-24 py-20 sm:py-28">
      <div className="shell">
        <Reveal>
          <p className="eyebrow mb-4 text-tide-400">Consulting services</p>
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Senior engineers, end to end: network, cloud, data.
          </h2>
          <p className="mt-4 max-w-2xl text-fog-300">
            Most problems we see live in the seams between disciplines. Because we have all three under
            one roof, nothing falls between them.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 120} className="h-full">
              <TiltCard className="h-full">
                <article className="panel group flex h-full flex-col p-7 transition hover:border-tide-400/40">
                  <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-tide-400/10 text-tide-300">
                    <s.icon size={22} />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-fog-100">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog-500">{s.blurb}</p>
                  <ul className="mt-6 space-y-2.5 border-t border-fog-100/10 pt-5">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-sm text-fog-300">
                        <Check size={15} className="mt-0.5 shrink-0 text-tide-400" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

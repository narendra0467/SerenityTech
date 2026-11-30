import { Cloud, Database, Network, Check } from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'
import { CardScene } from './SectionScene.jsx'

const services = [
  {
    icon: Cloud,
    scene: 'services',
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
    scene: 'results',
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
    scene: 'notfound',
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

/* The page headline and lead are in pages/ServicesPage.jsx (PageHeader) — this
   section only carries a small label heading. */
export default function Services() {
  return (
    <section id="services" className="scroll-mt-24 pt-12 pb-20 sm:pt-14 sm:pb-28">
      <div className="shell">
        <h2 className="eyebrow text-tide-400">What we do</h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 120} className="h-full">
              <TiltCard className="h-full">
                <article className="panel group relative flex h-full flex-col overflow-hidden p-7 transition hover:border-tide-400/40">
                  <CardScene scene={s.scene} className="md:max-lg:h-20 md:max-lg:w-20" />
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

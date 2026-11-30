import { Cloud, Database, ShieldCheck, Workflow, Gauge, Layers } from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'
import SectionScene, { CardScene } from './SectionScene.jsx'

const domains = [
  {
    icon: Cloud,
    scene: 'services',
    title: 'Cloud platforms',
    text: 'Design, migrate, and operate on Azure and AWS — from the first landing zone to multi-region scale.',
    chips: ['Azure', 'AWS', 'Landing zones', 'AKS · EKS', 'Hybrid cloud', 'Multi-region DR'],
  },
  {
    icon: Database,
    scene: 'results',
    title: 'Data & analytics',
    text: 'Lakehouses, pipelines, and BI that analysts trust — and AI-ready data foundations.',
    chips: ['Databricks', 'Microsoft Fabric', 'Synapse', 'Snowflake', 'Spark', 'Kafka', 'dbt', 'Airflow', 'Power BI'],
  },
  {
    icon: ShieldCheck,
    scene: 'notfound',
    title: 'Networking & security',
    text: 'Enterprise connectivity designed on zero-trust principles, from branch to cloud edge.',
    chips: ['ExpressRoute', 'Direct Connect', 'Hub-spoke', 'Azure Firewall', 'Zero trust', 'DNS & load balancing', 'Cisco'],
  },
  {
    icon: Workflow,
    scene: 'process',
    title: 'DevOps & automation',
    text: 'Everything as code, shipped through pipelines your team can read and extend.',
    chips: ['Terraform', 'Bicep', 'GitHub Actions', 'Azure DevOps', 'Kubernetes', 'Docker', 'GitOps'],
  },
  {
    icon: Gauge,
    scene: 'cost',
    title: 'Governance & FinOps',
    text: 'Guardrails and cost control that stick after we leave — not a one-time cleanup.',
    chips: ['Azure Policy', 'Well-Architected', 'Defender plan reviews', 'Idle resource cleanup', 'Auto-shutdown schedules', 'Tagging & budgets'],
  },
  {
    icon: Layers,
    scene: 'about',
    title: 'Migration & modernization',
    text: 'From datacenter exit to replatformed applications, with downtime measured in minutes.',
    chips: ['Datacenter exit', 'Lift & shift', 'Replatforming', 'App modernization', 'DR & backup', 'Readiness assessments'],
  },
]

export default function Expertise() {
  return (
    <section id="expertise" className="scroll-mt-24 border-y border-fog-100/5 bg-harbor-950/50 py-20 sm:py-28">
      <div className="shell">
        <Reveal className="relative">
          <SectionScene scene="hero" />
          <p className="eyebrow mb-4 text-tide-400">Deep expertise</p>
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            The stack behind the serenity.
          </h2>
          <p className="mt-4 max-w-2xl text-fog-300">
            Not a body shop — a senior bench with hands-on depth across the platforms you already run.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {domains.map((d, i) => (
            <Reveal key={d.title} delay={(i % 3) * 100} className="h-full">
              <TiltCard className="h-full">
                <article className="panel relative flex h-full flex-col overflow-hidden p-6">
                  <CardScene scene={d.scene} className="sm:!h-24 sm:!w-24" />
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-tide-400/10 text-tide-300">
                    <d.icon size={20} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-fog-100">{d.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog-500">{d.text}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-fog-100/10 pt-4">
                    {d.chips.map((c) => (
                      <span key={c} className="chip !px-2.5 !py-0.5 !text-[11px]">
                        {c}
                      </span>
                    ))}
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

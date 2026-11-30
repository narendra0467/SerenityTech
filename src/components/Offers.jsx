import { Link } from 'react-router-dom'
import { Check, ArrowRight } from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'
import SectionScene, { CardScene, CardSceneGap } from './SectionScene.jsx'

const offers = [
  {
    title: 'Cloud Readiness Assessment',
    scene: 'services',
    duration: '2 weeks',
    text: 'For teams planning a move to Azure or AWS — or wondering what it would really take.',
    deliverables: [
      'Current-state review of apps, network & data',
      'Target architecture & landing zone design',
      'Wave-by-wave migration roadmap',
      'Costed business case for the move',
    ],
  },
  {
    title: 'Well-Architected Review',
    scene: 'insights',
    duration: '1 week',
    text: 'Your existing Azure or AWS estate, scored against the framework pillar by pillar.',
    deliverables: [
      'Findings across cost, security, reliability & operations',
      'Prioritized remediation backlog',
      'Quick wins you can ship the same month',
      'An executive readout your leadership will actually read',
    ],
  },
  {
    title: 'Data Platform Audit',
    scene: 'results',
    duration: '2 weeks',
    text: 'For data teams fighting slow pipelines, surprise bills, or trust issues in reporting.',
    deliverables: [
      'Pipeline reliability & performance review',
      'Spend analysis with savings targets',
      'Governance & data-quality gap report',
      'Modernization plan with effort estimates',
    ],
  },
  {
    title: 'Cloud Cost Health Check',
    scene: 'cost',
    duration: '1 week',
    text: 'For anyone whose bill keeps creeping and nobody can say exactly why.',
    deliverables: [
      'Idle & orphaned resource inventory, priced per month',
      'Security & licensing plan review — Defender for Cloud included',
      'Auto-shutdown schedule design for non-production',
      'Savings roadmap: same-week wins vs structural fixes',
    ],
  },
]

export default function Offers() {
  return (
    <section id="offers" className="scroll-mt-24 py-20 sm:py-28">
      <div className="shell">
        <Reveal className="relative">
          <SectionScene scene="contact" />
          <p className="eyebrow mb-4 text-tide-400 max-[359px]:pr-24">Fixed-scope starters</p>
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Start small. See how we work.
          </h2>
          <p className="mt-4 max-w-2xl text-fog-300">
            Every engagement begins with trust. These are scoped, fixed-fee ways to earn it — each ends
            with a deliverable you keep, whoever you hire next.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {offers.map((o, i) => (
            <Reveal key={o.title} delay={i * 120} className="h-full">
              <TiltCard className="h-full">
                <article className="panel relative flex h-full flex-col overflow-hidden p-7">
                  <CardScene scene={o.scene} />
                  <span className="chip self-start !border-tide-400/25 !text-tide-300">{o.duration}</span>
                  <h3 className="font-display mt-4 text-xl font-semibold text-fog-100">
                    <CardSceneGap />
                    {o.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog-500">{o.text}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-fog-100/10 pt-5">
                    {o.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5 text-sm text-fog-300">
                        <Check size={15} className="mt-0.5 shrink-0 text-tide-400" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-center justify-between border-t border-fog-100/10 pt-5">
                    <span className="font-mono text-xs text-fog-500">Fixed fee · remote-friendly</span>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-tide-300 transition hover:text-tide-400"
                    >
                      Book this <ArrowRight size={14} />
                    </Link>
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

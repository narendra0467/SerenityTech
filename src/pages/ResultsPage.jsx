import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import PageNav from '../components/PageNav.jsx'
import CaseStudies from '../components/CaseStudies.jsx'
import Reveal from '../components/Reveal.jsx'
import { PanelScene } from '../components/SectionScene.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { defender, defenderStats } from '../data/costClinic.js'

const next = [
  {
    to: '/services',
    label: 'Services',
    blurb: 'Cloud consulting, data engineering, and networking — the work behind these results.',
  },
  {
    to: '/cost-clinic',
    label: 'Cost Clinic',
    blurb: 'Find what your cloud quietly costs — and run the Defender numbers yourself.',
  },
  {
    to: '/about',
    label: 'About us',
    blurb: 'Who we are, what we value, and the questions buyers ask first.',
  },
  {
    to: '/contact',
    label: 'Book a consultation',
    blurb: 'The first conversation is free. We reply within one business day.',
  },
]

export default function ResultsPage() {
  usePageTitle('Results — SerenityTech')
  return (
    <>
      <PageHeader
        eyebrow="Results"
        scene="results"
        title="Proof, not promises."
        lead="Representative engagements from our engineers’ careers — details anonymized, references available on request."
      >
        <Link to="/contact" className="btn-primary">
          Ask for references <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link to="/services" className="btn-ghost">
          See what we do
        </Link>
      </PageHeader>

      <CaseStudies />

      {/* one more result, told in full on the cost clinic page */}
      <section className="border-y border-fog-100/5 bg-harbor-950/50 py-16 sm:py-20">
        <div className="shell">
          <Reveal>
            <div className="panel border-glow grid gap-8 p-7 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
              <PanelScene scene="cost" />
              <div className="relative">
                <p className="eyebrow text-tide-400">From the cost clinic</p>
                <h2 className="font-display mt-3 text-2xl font-semibold text-balance text-fog-100 sm:text-3xl">
                  The {defender.headline} Defender for Cloud surprise.
                </h2>
                <p className="mt-4 leading-relaxed text-fog-300">
                  An organization came to us with storage accounts pushing ~23 million transactions a
                  day — and Defender for Cloud charges around {defender.headline} a year across the
                  estate. Moving to the current per-storage-account plan kept the same protection for
                  roughly {defender.savingsPct}% off that bill.
                </p>
                <Link to="/cost-clinic" className="btn-ghost mt-7">
                  Read the full story <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="relative grid content-center gap-5">
                {defenderStats.map((s) => (
                  <div key={s.label} className="border-l-2 border-tide-400/40 pl-4">
                    <p className="font-display text-3xl font-bold text-tide-300">{s.value}</p>
                    <p className="mt-1 text-sm text-fog-500">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <PageNav items={next} />
    </>
  )
}

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import PageNav from '../components/PageNav.jsx'
import About from '../components/About.jsx'
import Faq from '../components/Faq.jsx'
import Reveal from '../components/Reveal.jsx'
import SectionScene from '../components/SectionScene.jsx'
import CountUp from '../components/CountUp.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { consultingFaq } from '../data/faq.js'
import { glanceStats } from '../data/stats.js'

const next = [
  {
    to: '/services#process',
    label: 'How we work',
    blurb: 'Discover, design, build, run & hand over — one team from first call to handover.',
  },
  {
    to: '/results',
    label: 'Results',
    blurb: 'Engagement snapshots across data engineering, cloud migration, and networking.',
  },
  {
    to: '/academy',
    label: 'Academy',
    blurb: 'Four instructor-led tracks into cloud, networking, and data engineering.',
  },
  {
    to: '/contact',
    label: 'Book a consultation',
    blurb: 'The first conversation is free. We reply within one business day.',
  },
]

export default function AboutPage() {
  usePageTitle('About — SerenityTech')
  return (
    <>
      <PageHeader
        eyebrow="About SerenityTech"
        scene="about"
        title="Built by engineers, not salespeople."
        lead="A team of senior engineers — each with 10+ years in networking, Azure, AWS, and data platforms. We architect, build, and run the systems your business depends on, and we train the people who will own them."
      >
        <Link to="/contact" className="btn-primary">
          Book a consultation <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link to="/about#faq" className="btn-ghost">
          Read the FAQ
        </Link>
      </PageHeader>

      <section aria-label="SerenityTech at a glance" className="py-10 sm:py-14">
        <div className="shell">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-fog-100/10 bg-fog-100/10 lg:grid-cols-4">
            {glanceStats.map((s) => (
              <div key={s.label} className="flex flex-col bg-harbor-800/80 px-5 py-5 sm:px-6">
                <dt className="order-2 mt-1 text-sm text-fog-500">{s.label}</dt>
                <dd className="font-display order-1 text-2xl font-bold text-fog-100 sm:text-3xl">
                  {s.text ?? <CountUp to={s.count} suffix={s.suffix} />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <About />

      <section id="faq" className="scroll-mt-24 py-20 sm:py-28">
        <div className="shell">
          <Reveal className="relative">
            <SectionScene scene="contact" />
            <p className="eyebrow mb-4 text-tide-400">Questions</p>
            <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              The things buyers ask first.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-10">
              <Faq items={consultingFaq} />
            </div>
          </Reveal>
        </div>
      </section>

      <PageNav items={next} />
    </>
  )
}

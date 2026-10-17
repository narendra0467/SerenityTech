import { Link } from 'react-router-dom'
import { Cloud, Server, Database, Network, ArrowRight } from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'

const tracks = [
  { icon: Cloud, title: 'Azure Cloud Engineer', path: 'AZ-900 → AZ-104 → AZ-305' },
  { icon: Server, title: 'AWS Cloud Engineer', path: 'CLF-C02 → SAA-C03 → SAP / DEA' },
  { icon: Network, title: 'Network Engineer', path: 'Fundamentals → CCNA → AZ-700' },
  { icon: Database, title: 'Data Engineer', path: 'SQL + Python → Spark → DP-700 / Fabric' },
]

export default function AcademyTeaser() {
  return (
    <section id="academy" className="relative scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="animate-drift-slow pointer-events-none absolute -top-32 right-[-12rem] h-[28rem] w-[28rem] rounded-full bg-sand-400/10 blur-[130px]"
      />
      <div className="shell relative">
        <Reveal>
          <p className="eyebrow mb-4 text-sand-400">SerenityTech Academy</p>
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Learn from engineers who do this for a living.
          </h2>
          <p className="mt-4 max-w-2xl text-fog-300">
            Four instructor-led tracks into cloud, networking, and data engineering. Every seat includes
            certification guidance, a personal career roadmap, 1:1 resume reviews, mock interviews, and
            mentorship until you&apos;re hired.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {tracks.map((t, i) => (
            <Reveal key={t.title} delay={i * 90} className="h-full">
              <TiltCard glow="sand" className="h-full">
                <div className="panel flex h-full items-center gap-4 p-5 transition hover:border-sand-400/40">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand-400/10 text-sand-300">
                    <t.icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-semibold text-fog-100">{t.title}</h3>
                    <p className="mt-0.5 truncate font-mono text-xs text-sand-300">{t.path}</p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/academy" className="btn-primary !bg-sand-400 !shadow-sand-400/25 hover:!bg-sand-300">
              Explore the full curriculum <ArrowRight size={16} />
            </Link>
            <Link to="/#contact" className="btn-ghost hover:!border-sand-400/60 hover:!text-sand-300">
              Book a free intro call
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

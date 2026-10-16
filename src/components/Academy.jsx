import {
  Cloud,
  Server,
  Database,
  Network,
  Compass,
  FileText,
  BadgeCheck,
  Mic,
  MessagesSquare,
  Rocket,
  ArrowRight,
} from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'

const tracks = [
  {
    icon: Cloud,
    title: 'Azure Cloud Engineer',
    path: 'AZ-900 → AZ-104 → AZ-305',
    text: 'From fundamentals to architect-level design, taught on real Azure environments.',
  },
  {
    icon: Server,
    title: 'AWS Cloud Engineer',
    path: 'CLF-C02 → SAA-C03 → SAP / DEA',
    text: 'Cloud Practitioner through Solutions Architect, with hands-on labs in a live AWS account.',
  },
  {
    icon: Network,
    title: 'Network Engineer',
    path: 'Fundamentals → CCNA → AZ-700',
    text: 'Routing, switching, and security fundamentals, then cloud networking on Azure and AWS.',
  },
  {
    icon: Database,
    title: 'Data Engineer',
    path: 'SQL + Python → Spark → DP-203 / Fabric',
    text: 'SQL and Python foundations, then Spark, Databricks, and Microsoft Fabric pipelines.',
  },
]

const certs = [
  'AZ-900',
  'AZ-104',
  'AZ-305',
  'AZ-700',
  'DP-203',
  'DP-600',
  'CLF-C02',
  'SAA-C03',
  'SAP-C02',
  'DEA-C01',
  'CCNA',
  'Databricks DE',
  'Terraform Associate',
]

const services = [
  {
    icon: BadgeCheck,
    title: 'Certification guidance',
    text: 'Which cert, in what order, and what actually shows up on the exam.',
  },
  {
    icon: Compass,
    title: 'Career roadmaps',
    text: 'A personalized map from where you are today to the role you want.',
  },
  {
    icon: FileText,
    title: '1:1 resume review',
    text: 'Line-by-line reviews that get you past ATS filters and recruiters.',
  },
  {
    icon: Mic,
    title: 'Mock interviews',
    text: 'Scenario questions from engineers who have sat on both sides of the table.',
  },
  {
    icon: MessagesSquare,
    title: '1:1 career consultation',
    text: 'Private sessions on offers, negotiation, and your next move.',
  },
  {
    icon: Rocket,
    title: 'Mentorship',
    text: 'Ongoing guidance until you land the role — and after you start it.',
  },
]

export default function Academy() {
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
            Instructor-led training in cloud, networking, and data engineering — built around the
            certifications employers ask for, and backed by career support until you are hired.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {tracks.map((t, i) => (
            <Reveal key={t.title} delay={i * 100} className="h-full">
              <TiltCard glow="sand" className="h-full">
                <article className="panel flex h-full gap-5 p-6 transition hover:border-sand-400/40">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand-400/10 text-sand-300">
                    <t.icon size={22} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-fog-100">{t.title}</h3>
                    <p className="mt-1 font-mono text-xs text-sand-300">{t.path}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-fog-500">{t.text}</p>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <div className="panel p-7">
            <p className="eyebrow text-sand-400">Certifications we hold — and teach toward</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {certs.map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-sand-400/25 bg-sand-400/5 px-3.5 py-1.5 font-mono text-xs text-sand-300"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-16">
          <h3 className="font-display text-xl font-semibold text-fog-100">
            Career services, included in every track
          </h3>
        </Reveal>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 80} className="h-full">
              <div className="flex h-full items-start gap-4 rounded-2xl border border-fog-100/10 p-5">
                <s.icon size={20} className="mt-0.5 shrink-0 text-sand-300" />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-fog-100">{s.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-fog-500">{s.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14">
          <div className="panel border-glow flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-xl font-semibold text-fog-100">Not sure where to start?</h3>
              <p className="mt-1.5 text-sm text-fog-500">
                Book a free 20-minute intro call and leave with a concrete plan — track, timeline, and first step.
              </p>
            </div>
            <a href="#contact" className="btn-primary shrink-0 !bg-sand-400 !shadow-sand-400/25 hover:!bg-sand-300">
              Book a free intro call <ArrowRight size={16} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

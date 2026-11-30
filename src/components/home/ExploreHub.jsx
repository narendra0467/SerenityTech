import {
  Cloud,
  Database,
  Network,
  Server,
  Layers,
  TrendingUp,
  Gauge,
  GraduationCap,
  Newspaper,
  Users,
  MessagesSquare,
  ShieldCheck,
} from 'lucide-react'
import Reveal from '../Reveal.jsx'
import BentoCard from './BentoCard.jsx'
import useInView from './useInView.js'
import { articles } from '../../data/articles.jsx'
import { headlineMetrics, sourceOf } from '../../data/caseStudies.js'
import { defender } from '../../data/costClinic.js'

/* Figures come from src/data (caseStudies.js, costClinic.js). The short copy
   below (disciplines, values) is condensed from the detail pages it links to —
   Services and About. The Academy card's title and blurb are carried over from
   the home-page Academy teaser this hub replaced, and its four tracks and cert
   paths must match `tracks` in AcademyPage.jsx and RESULTS in Quiz.jsx. If
   those claims change there, update them here too — nothing on this page is new.

   The four list-type visuals (services, academy, insights, about) are hidden
   below the sm breakpoint (`visualFrom="sm"`), so on a phone the hub is six
   compact button cards instead of a second long scroll.

   Each card's corner object (`scene`) is the same 3D scene that heads the page
   it links to, in its compact form. */

const disciplines = [
  {
    icon: Cloud,
    title: 'Cloud consulting',
    line: 'Azure and AWS, architected for the long run — not just for the demo.',
  },
  {
    icon: Database,
    title: 'Data engineering',
    line: 'Pipelines your analysts can actually trust, on platforms your team can run.',
  },
  {
    icon: Network,
    title: 'Networking & hybrid',
    line: 'The plumbing everyone forgets about — until it leaks.',
  },
]

// a handful of the chips from the Expertise section on /services#expertise
const stack = [
  'Landing zones',
  'Terraform',
  'Kubernetes',
  'Databricks',
  'Microsoft Fabric',
  'ExpressRoute',
  'Zero trust',
  'Well-Architected',
]

const tracks = [
  { icon: Cloud, title: 'Azure Cloud Engineer', path: 'AZ-900 → AZ-104 → AZ-305' },
  { icon: Server, title: 'AWS Cloud Engineer', path: 'CLF-C02 → SAA-C03 → ANS-C01' },
  { icon: Network, title: 'Network Engineer', path: 'Fundamentals → CCNA → AZ-700' },
  { icon: Database, title: 'Data Engineer', path: 'SQL + Python → Spark → DP-700 / Fabric' },
]

const seatIncludes = ['Certification guidance', 'Career roadmap', '1:1 resume reviews', 'Mock interviews', 'Mentorship']

const values = [
  { icon: MessagesSquare, title: 'Plain answers', text: 'No jargon walls.' },
  { icon: ShieldCheck, title: 'Production first', text: 'Designed for day-2 operations, not for demo day.' },
  {
    icon: GraduationCap,
    title: 'Teach as we go',
    text: 'Every engagement leaves your team stronger than we found it.',
  },
]

function ServicesVisual() {
  return (
    <div className="flex flex-1 flex-col">
      <ul className="grid flex-1 gap-3 sm:grid-cols-3">
        {disciplines.map((d) => (
          <li
            key={d.title}
            className="flex gap-3 rounded-xl border border-fog-100/10 bg-harbor-900/60 p-4 transition-colors duration-300 group-hover:border-tide-400/20 sm:block"
          >
            <d.icon size={18} className="mt-0.5 shrink-0 text-tide-300 sm:mt-0" />
            <div>
              <p className="font-display text-sm font-semibold text-fog-100 sm:mt-3">{d.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-fog-500">{d.line}</p>
            </div>
          </li>
        ))}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Some of what we work with">
        {stack.map((s) => (
          <li key={s} className="chip px-2.5 py-0.5 text-[11px]">
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* Three figures from three different engagements — each one names its own. */
function ResultsVisual() {
  const { uptime, workloads, latency } = headlineMetrics
  const uptimeSource = sourceOf(uptime)
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -left-6 h-32 w-32 rounded-full bg-tide-400/15 blur-3xl"
      />
      <p className="font-display relative text-5xl leading-none font-bold tracking-tight sm:text-6xl">
        <span className="bg-gradient-to-r from-tide-300 to-tide-500 bg-clip-text text-transparent">
          {uptime.value}
        </span>
      </p>
      <p className="relative mt-2 text-sm text-fog-300">{uptime.label}</p>
      <p className="relative mt-1 font-mono text-[11px] text-fog-500">
        {uptimeSource.industry} · {uptimeSource.discipline}
      </p>
      <dl className="relative mt-5 grid grid-cols-2 gap-3 border-t border-fog-100/10 pt-4">
        {[workloads, latency].map((m) => (
          <div key={m.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-0.5 text-xs leading-snug text-fog-500">
              {m.label}
              <span className="mt-1 block font-mono text-[11px] leading-snug text-fog-500/80">
                {sourceOf(m).industry}
              </span>
            </dt>
            <dd className="font-display text-lg font-bold text-tide-300">{m.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function SavingsVisual() {
  const [ref, inView] = useInView(0.4)
  return (
    <div ref={ref} className="rounded-xl border border-fog-100/10 bg-harbor-900/60 p-4">
      <p className="font-mono text-[11px] tracking-[0.14em] text-fog-500 uppercase">
        The {defender.headline} Defender surprise
      </p>
      <div className="mt-4 space-y-3.5">
        <div>
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="text-fog-300">Legacy per-transaction plan</span>
            <span className="shrink-0 font-mono text-fog-100">{defender.annualCost}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-harbor-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-400/60 to-red-400 transition-[width] duration-1000 ease-out"
              style={{ width: inView ? '100%' : '0%' }}
            />
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="text-fog-300">Current per-account plan</span>
            <span className="shrink-0 font-mono text-tide-300">{defender.savings} less</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-harbor-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-tide-500 to-tide-300 transition-[width] delay-300 duration-1000 ease-out"
              style={{ width: inView ? `${100 - defender.savingsPct}%` : '0%' }}
            />
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-fog-500">
        Same protection. The change took an afternoon.
      </p>
    </div>
  )
}

function AcademyVisual() {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2">
      {tracks.map((t) => (
        <li
          key={t.title}
          className="flex items-center gap-3 rounded-xl border border-fog-100/10 bg-harbor-900/60 p-3 transition-colors duration-300 group-hover:border-sand-400/20"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sand-400/10 text-sand-300">
            <t.icon size={17} />
          </span>
          <span className="min-w-0">
            <span className="font-display block text-sm font-semibold text-fog-100">{t.title}</span>
            <span className="mt-0.5 block font-mono text-[11px] leading-snug text-sand-300">{t.path}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function InsightsVisual() {
  const [featured, ...rest] = articles
  if (!featured) return null
  return (
    <div>
      <div className="rounded-xl border border-fog-100/10 bg-harbor-900/60 p-4 transition-colors duration-300 group-hover:border-tide-400/20">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="chip border-tide-400/25 px-2.5 py-0.5 text-[11px] text-tide-300">
            {featured.tag}
          </span>
          <span className="font-mono text-[11px] text-fog-500">
            {featured.date} · {featured.readTime}
          </span>
        </div>
        <p className="font-display mt-3 text-lg leading-snug font-semibold text-fog-100">
          {featured.title}
        </p>
      </div>
      {rest.length > 0 && (
        <ul className="mt-2 divide-y divide-fog-100/10">
          {rest.slice(0, 2).map((a) => (
            <li key={a.slug} className="flex items-baseline gap-3 py-2.5 text-sm text-fog-300">
              <span className="w-14 shrink-0 font-mono text-[11px] text-fog-500">{a.tag}</span>
              <span>{a.title}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function AboutVisual() {
  return (
    <ul className="space-y-2.5">
      {values.map((v) => (
        <li
          key={v.title}
          className="flex items-start gap-3 rounded-xl border border-fog-100/10 bg-harbor-900/60 p-3 transition-colors duration-300 group-hover:border-tide-400/20"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tide-400/10 text-tide-300">
            <v.icon size={17} />
          </span>
          <span className="min-w-0">
            <span className="font-display block text-sm font-semibold text-fog-100">{v.title}</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-fog-500">{v.text}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function ExploreHub() {
  return (
    <section
      id="explore"
      aria-labelledby="explore-title"
      className="relative scroll-mt-16 overflow-x-clip py-16 sm:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="animate-drift-slow absolute top-1/4 -left-56 h-[30rem] w-[30rem] rounded-full bg-tide-500/10 blur-[130px]" />
        <div className="animate-drift absolute -right-56 bottom-10 h-[26rem] w-[26rem] rounded-full bg-sand-400/[0.07] blur-[130px]" />
      </div>

      <div className="shell relative">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <div>
              <p className="eyebrow mb-4 text-tide-400">Explore</p>
              <h2
                id="explore-title"
                className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl"
              >
                Six ways in. Pick yours.
              </h2>
              <p className="mt-4 max-w-xl text-fog-300">
                Every part of SerenityTech has its own page. Start wherever your question is.
              </p>
            </div>
            <p aria-hidden="true" className="font-mono text-xs text-fog-500">
              01 — 06
            </p>
          </div>
        </Reveal>

        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          <Reveal className="h-full md:col-span-2 lg:col-span-4">
            <BentoCard
              id="hub-services"
              to="/services"
              icon={Layers}
              scene="services"
              sceneSize="lg"
              index="01"
              tilt={3}
              eyebrow="Consulting services"
              title="Senior engineers, end to end: network, cloud, data."
              blurb="Most problems we see live in the seams between disciplines. Because we have all three under one roof, nothing falls between them."
              cta="Explore services"
              meta="3 disciplines · 4 fixed-scope starters"
              visualFrom="sm"
            >
              <ServicesVisual />
            </BentoCard>
          </Reveal>

          <Reveal delay={100} className="h-full lg:col-span-2">
            <BentoCard
              id="hub-results"
              to="/results"
              icon={TrendingUp}
              scene="results"
              sceneSize="top"
              index="02"
              eyebrow="Proof, not promises"
              title="Engagement snapshots."
              blurb="Representative engagements from our engineers’ careers — details anonymized."
              cta="See the results"
            >
              <ResultsVisual />
            </BentoCard>
          </Reveal>

          <Reveal className="h-full lg:col-span-2">
            <BentoCard
              id="hub-cost"
              to="/cost-clinic"
              icon={Gauge}
              scene="cost"
              sceneSize="top"
              index="03"
              eyebrow="Cost Clinic · FinOps"
              title="Do you know what your cloud quietly costs?"
              blurb="Most waste hides in defaults. We find it, price it, and remove it."
              cta="Open the Cost Clinic"
            >
              <SavingsVisual />
            </BentoCard>
          </Reveal>

          <Reveal delay={100} className="h-full md:col-span-2 lg:col-span-4">
            <BentoCard
              id="hub-academy"
              to="/academy"
              accent="sand"
              icon={GraduationCap}
              scene="academy"
              sceneSize="lg"
              index="04"
              tilt={3}
              eyebrow="SerenityTech Academy"
              title="Learn from engineers who do this for a living."
              blurb="Four instructor-led tracks into cloud, networking, and data engineering."
              extra={
                <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
                  {seatIncludes.map((s) => (
                    <span
                      key={s}
                      className="chip border-sand-400/20 px-2.5 py-0.5 text-[11px] text-sand-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              }
              cta="Explore the Academy"
              visualFrom="sm"
            >
              <AcademyVisual />
            </BentoCard>
          </Reveal>

          <Reveal className="h-full lg:col-span-3">
            <BentoCard
              id="hub-insights"
              to="/insights"
              icon={Newspaper}
              scene="insights"
              index="05"
              tilt={4}
              eyebrow="Insights"
              title="Field notes from cloud & data work."
              blurb="Practical writing from our engineers and instructors. No fluff, no press releases."
              cta="Read the insights"
              meta={`${articles.length} articles`}
              visualFrom="sm"
            >
              <InsightsVisual />
            </BentoCard>
          </Reveal>

          <Reveal delay={100} className="h-full lg:col-span-3">
            <BentoCard
              id="hub-about"
              to="/about"
              icon={Users}
              scene="about"
              index="06"
              tilt={4}
              eyebrow="About SerenityTech"
              title="Built by engineers, not salespeople."
              blurb="The people you meet on the first call are the people who ship your project."
              cta="About us"
              meta="+ the things buyers ask first"
              visualFrom="sm"
            >
              <AboutVisual />
            </BentoCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

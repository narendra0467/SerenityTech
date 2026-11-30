import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowDown, GraduationCap, Activity, TrendingDown, Workflow, Check } from 'lucide-react'
import CountUp from './CountUp.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import Scene3D from './three/Scene3D.jsx'
import { pageLinks } from '../data/nav.js'
import { glanceStats } from '../data/stats.js'
import { headlineMetrics } from '../data/caseStudies.js'
import { defender } from '../data/costClinic.js'

const ROTATING = ['cloud.', 'data.', 'network.', 'cloud bill.']

function RotatingWord() {
  const [i, setI] = useState(0)
  useEffect(() => {
    // Reduced motion: keep the first word instead of cycling.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setI((v) => (v + 1) % ROTATING.length), 2600)
    return () => clearInterval(id)
  }, [])
  return (
    <span
      key={i}
      aria-hidden="true"
      className="word-in inline-block bg-gradient-to-r from-tide-300 to-tide-500 bg-clip-text text-transparent"
    >
      {ROTATING[i]}
    </span>
  )
}

const assurances = [
  'Remote-first across North America',
  'NDAs standard — you own the work',
  'First conversation is free',
]

// Rendered twice: beside the globe on large screens, under it on smaller ones.
function Assurances({ className }) {
  return (
    <ul className={`flex-wrap gap-x-6 gap-y-2.5 ${className}`}>
      {assurances.map((a) => (
        <li key={a} className="flex items-center gap-2 font-mono text-xs text-fog-500">
          <Check size={14} className="shrink-0 text-tide-400" />
          {a}
        </li>
      ))}
    </ul>
  )
}

/* Below the lg breakpoint the navbar links sit behind the menu button, so the
   hero carries its own buttons to every page: under the text from sm up, under
   the globe on phones (rendered twice, one of them hidden). */
const shortcutTones = {
  tide: 'focus-ring hover:border-tide-400/50 hover:text-tide-300',
  sand: 'focus-ring-sand border-sand-400/25 text-sand-300 hover:border-sand-400/60',
}

function PageShortcuts({ className }) {
  return (
    <nav aria-label="Pages" className={className}>
      <ul className="flex flex-wrap gap-2">
        {pageLinks.map((l) => (
          <li key={l.to}>
            <Link
              to={l.to}
              className={`chip inline-flex min-h-10 items-center gap-1.5 px-3.5 transition ${shortcutTones[l.tone || 'tide']}`}
            >
              {l.label}
              {/* no arrow on phones: without it all six fit in two rows at 360px */}
              <ArrowRight size={12} aria-hidden="true" className="hidden opacity-60 sm:block" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

// Last-resort stand-in for the globe. <Scene3D> already falls back to a soft
// glow by itself without WebGL or if the 3D code fails to load; this only shows
// if the placement itself throws.
const globeFallback = <div className="h-full w-full rounded-full bg-tide-500/10 blur-3xl" />

/* Floating KPI cards around the globe — one per craft, each figure taken from
   the engagement snapshots (/results) and the Cost Clinic (/cost-clinic). */
const kpis = [
  {
    icon: Activity,
    value: headlineMetrics.uptime.value,
    label: 'network uptime',
    tone: 'text-tide-300',
    badge: 'bg-tide-400/10 text-tide-300',
    position: 'left-0 top-3 sm:top-8',
    delay: '0s',
  },
  {
    icon: TrendingDown,
    value: defender.savings,
    label: 'off a Defender bill',
    tone: 'text-sand-300',
    badge: 'bg-sand-400/10 text-sand-300',
    // phones: off the middle of the sphere, over its lower-right limb
    position: 'right-0 top-[64%] sm:top-[40%]',
    delay: '1.4s',
  },
  {
    icon: Workflow,
    value: headlineMetrics.pipelines.value,
    label: 'pipelines in production',
    tone: 'text-tide-300',
    badge: 'bg-tide-400/10 text-tide-300',
    position: '-bottom-3 left-0 sm:bottom-8 sm:left-8',
    delay: '2.6s',
  },
]

export default function Hero() {
  const scrollToExplore = () => {
    document.getElementById('explore')?.scrollIntoView()
  }

  return (
    <section className="relative overflow-x-clip pt-24 pb-12 sm:pt-36 sm:pb-16">
      {/* ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-lines absolute inset-0" />
        <div className="animate-drift absolute -top-48 -left-40 h-[36rem] w-[36rem] rounded-full bg-tide-500/15 blur-[130px]" />
        <div className="animate-drift-slow absolute top-10 -right-48 h-[30rem] w-[30rem] rounded-full bg-sand-400/10 blur-[130px]" />
        <div className="absolute -top-20 left-[28%] h-[42rem] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-tide-400/25 to-transparent" />
        <div className="absolute -top-32 left-[55%] h-[46rem] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-fog-100/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-harbor-900" />
      </div>

      <div className="shell relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        <div className="relative z-10">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-tide-400/25 bg-tide-400/5 px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.14em] text-tide-300 uppercase sm:text-[11px] sm:tracking-[0.26em]">
            <span aria-hidden="true" className="ping-dot h-1.5 w-1.5 shrink-0 rounded-full text-tide-400" />
            Canadian cloud &amp; data consultancy
          </p>
          <h1 className="font-display mt-6 text-4xl leading-[1.06] font-bold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            We bring serenity
            <span className="block">
              to your <br className="sm:hidden" />
              <RotatingWord />
              <span className="sr-only">cloud, data, network and cloud bill.</span>
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-fog-300 sm:mt-6 sm:text-lg">
            SerenityTech is a team of senior engineers — each with 10+ years in networking, Azure, AWS,
            and data platforms. We architect, build, and run the systems your business depends on, and we
            train the people who will own them.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link to="/contact" className="btn-primary focus-ring px-5 sm:px-6">
              Book a consultation <ArrowRight size={16} />
            </Link>
            <Link to="/services" className="btn-ghost focus-ring px-5 sm:px-6">
              Explore services
            </Link>
          </div>
          <p className="mt-5 text-sm text-fog-500">
            Here to learn instead?{' '}
            <Link
              to="/academy"
              className="group focus-ring-sand inline-flex items-center gap-1.5 rounded font-semibold text-sand-300 transition hover:text-sand-400"
            >
              <GraduationCap size={15} /> Explore the Academy
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </p>
          {/* on phones the shortcuts sit under the globe (below), so the globe
              is on the first screen */}
          <PageShortcuts className="mt-6 hidden sm:block lg:hidden" />
          <Assurances className="mt-7 hidden lg:flex" />
        </div>

        {/* 3D network globe: halo + orbit rings behind, KPI cards in front */}
        <div>
          <div className="relative h-[22rem] sm:h-[29rem] lg:h-[34rem]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute top-1/2 left-1/2 aspect-square h-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-tide-500/20 blur-[80px]" />
              <div className="absolute top-1/2 left-1/2 aspect-square h-[98%] -translate-x-1/2 -translate-y-1/2">
                <div className="orbit-ring relative h-full w-full rounded-full border border-dashed border-tide-400/25">
                  <span className="absolute top-0 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tide-300 shadow-[0_0_14px_3px_rgb(124_240_221/0.6)]" />
                </div>
              </div>
              <div className="absolute top-1/2 left-1/2 aspect-square h-[122%] -translate-x-1/2 -translate-y-1/2">
                <div className="orbit-ring-reverse relative h-full w-full rounded-full border border-fog-100/[0.07]">
                  <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-sand-300 shadow-[0_0_12px_2px_rgb(236_211_164/0.55)]" />
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 aspect-square h-[84%] -translate-x-1/2 -translate-y-1/2"
            >
              {/* without the boundary a globe failure would unmount the whole page */}
              <ErrorBoundary fallback={globeFallback}>
                <Scene3D scene="hero" />
              </ErrorBoundary>
            </div>

            <ul className="pointer-events-none absolute inset-0">
              {kpis.map((k) => (
                <li
                  key={k.label}
                  className={`animate-float absolute ${k.position}`}
                  style={{ animationDelay: k.delay }}
                >
                  <div className="flex items-center gap-3 rounded-2xl border border-fog-100/15 bg-harbor-800/80 py-2.5 pr-4 pl-2.5 shadow-xl shadow-harbor-950/60 backdrop-blur-md">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${k.badge}`}
                    >
                      <k.icon size={17} />
                    </span>
                    <span>
                      <span className={`font-display block text-base leading-none font-bold ${k.tone}`}>
                        {k.value}
                      </span>
                      <span className="mt-1.5 block font-mono text-[10px] leading-none tracking-[0.1em] text-fog-500 uppercase">
                        {k.label}
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <p className="relative z-10 mt-3 text-center font-mono text-[11px] text-fog-500 lg:text-right">
            Figures from representative engagements ·{' '}
            <Link
              to="/results"
              className="focus-ring rounded whitespace-nowrap text-tide-300 underline decoration-tide-400/40 underline-offset-4 transition hover:text-tide-400"
            >
              see the results
            </Link>
          </p>
          <PageShortcuts className="relative z-10 mt-6 sm:hidden" />
          <Assurances className="relative z-10 mt-6 flex justify-center lg:hidden" />
        </div>
      </div>

      {/* stats */}
      <div className="shell relative mt-12 sm:mt-16">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-fog-100/10 bg-fog-100/10 shadow-2xl shadow-harbor-950/40 lg:grid-cols-4">
          {glanceStats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col-reverse justify-end bg-harbor-800/85 px-5 py-5 backdrop-blur sm:px-6"
            >
              <dt className="mt-1 text-sm text-fog-500">{s.label}</dt>
              <dd className="font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                {s.text ?? <CountUp to={s.count} suffix={s.suffix} />}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={scrollToExplore}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-fog-500 uppercase transition hover:text-tide-300"
          >
            Explore the site <ArrowDown size={14} className="nudge-down" />
          </button>
        </div>
      </div>
    </section>
  )
}

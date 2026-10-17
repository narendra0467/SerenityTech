import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap } from 'lucide-react'
import CountUp from './CountUp.jsx'

const NetworkGlobe = lazy(() => import('./three/NetworkGlobe.jsx'))

const ROTATING = ['cloud.', 'data.', 'network.', 'cloud bill.']

function RotatingWord() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % ROTATING.length), 2600)
    return () => clearInterval(id)
  }, [])
  return (
    <span
      key={i}
      className="word-in inline-block bg-gradient-to-r from-tide-300 to-tide-500 bg-clip-text text-transparent"
    >
      {ROTATING[i]}
    </span>
  )
}

const stats = [
  { value: <CountUp to={10} suffix="+ yrs" />, label: 'experience per engineer, not per team' },
  { value: <CountUp to={2} suffix=" clouds" />, label: 'Azure & AWS, advised vendor-neutral' },
  { value: <CountUp to={3} suffix=" crafts" />, label: 'networking, cloud, data — one roof' },
  { value: '1:1', label: 'mentorship in every Academy seat' },
]

const floatingChips = [
  { text: '✔ 99.99% network uptime', className: 'left-0 top-8 text-tide-300', delay: '0s' },
  { text: '▼ 23% monthly cloud spend', className: 'right-0 top-1/3 text-sand-300', delay: '1.4s' },
  { text: '✔ 128/128 pipelines green', className: 'bottom-10 left-6 text-tide-300', delay: '2.6s' },
]

export default function Hero() {
  return (
    <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-24">
      {/* ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-lines absolute inset-0" />
        <div className="animate-drift absolute -top-48 -left-40 h-[36rem] w-[36rem] rounded-full bg-tide-500/15 blur-[130px]" />
        <div className="animate-drift-slow absolute top-10 -right-48 h-[30rem] w-[30rem] rounded-full bg-sand-400/10 blur-[130px]" />
        <div className="absolute left-[28%] -top-20 h-[42rem] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-tide-400/25 to-transparent" />
        <div className="absolute left-[55%] -top-32 h-[46rem] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-fog-100/10 to-transparent" />
      </div>

      <div className="shell relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="eyebrow mb-5 text-tide-400">Canadian cloud &amp; data consultancy</p>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            We bring serenity
            <span className="block">
              to your <RotatingWord />
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-fog-300">
            SerenityTech is a team of senior engineers — each with 10+ years in networking, Azure, AWS,
            and data platforms. We architect, build, and run the systems your business depends on, and we
            train the people who will own them.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href="#contact" className="btn-primary">
              Book a consultation <ArrowRight size={16} />
            </a>
            <Link to="/academy" className="btn-ghost">
              <GraduationCap size={16} /> Explore the Academy
            </Link>
          </div>
        </div>

        {/* 3D network globe with floating KPI chips */}
        <div className="relative h-[22rem] sm:h-[28rem] lg:h-[32rem]">
          <div className="absolute inset-0" aria-hidden="true">
            <Suspense fallback={null}>
              <NetworkGlobe />
            </Suspense>
          </div>
          {floatingChips.map((c) => (
            <span
              key={c.text}
              className={`animate-float pointer-events-none absolute rounded-full border border-fog-100/15 bg-harbor-800/80 px-4 py-2 font-mono text-xs shadow-lg shadow-harbor-950/50 backdrop-blur ${c.className}`}
              style={{ animationDelay: c.delay }}
            >
              {c.text}
            </span>
          ))}
        </div>
      </div>

      {/* stats */}
      <div className="shell relative mt-16 sm:mt-20">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-fog-100/10 bg-fog-100/10 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-harbor-800/80 px-6 py-5">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="font-display text-2xl font-bold text-fog-100 sm:text-3xl">{s.value}</span>
                <span className="mt-1 block text-sm text-fog-500">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

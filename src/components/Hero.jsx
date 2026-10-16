import { ArrowRight, GraduationCap } from 'lucide-react'

const chips = ['Azure', 'AWS', 'Databricks', 'Microsoft Fabric', 'Terraform', 'Kubernetes', 'Snowflake', 'Power BI']

const stats = [
  { value: '10+ yrs', label: 'experience per engineer, not per team' },
  { value: '2 clouds', label: 'Azure & AWS, advised vendor-neutral' },
  { value: '3 crafts', label: 'networking, cloud, data — one roof' },
  { value: '1:1', label: 'mentorship in every Academy seat' },
]

const consoleLines = [
  { label: 'landing zone', value: 'healthy', ok: true },
  { label: 'expressroute uptime', value: '99.99%', ok: true },
  { label: 'data pipelines', value: '128/128 green', ok: true },
  { label: 'dataset freshness', value: '< 15 min', ok: true },
  { label: 'monthly cloud spend', value: '−23% vs baseline', ok: true },
]

export default function Hero() {
  return (
    <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-24">
      {/* ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-lines absolute inset-0" />
        <div className="animate-drift absolute -top-48 -left-40 h-[36rem] w-[36rem] rounded-full bg-tide-500/15 blur-[130px]" />
        <div className="animate-drift-slow absolute top-10 -right-48 h-[30rem] w-[30rem] rounded-full bg-sand-400/10 blur-[130px]" />
      </div>

      <div className="shell relative grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="eyebrow mb-5 text-tide-400">Canadian cloud &amp; data consultancy</p>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            We bring{' '}
            <span className="bg-gradient-to-r from-tide-300 to-tide-500 bg-clip-text text-transparent">
              serenity
            </span>{' '}
            to cloud and data.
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
            <a href="#academy" className="btn-ghost">
              <GraduationCap size={16} /> Explore the Academy
            </a>
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c}
                className="rounded-full border border-fog-100/10 bg-harbor-800/70 px-3 py-1 font-mono text-xs text-fog-300"
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        {/* status console */}
        <div className="panel relative overflow-hidden p-6 shadow-2xl shadow-harbor-950/60 sm:p-7">
          <div className="flex items-center justify-between border-b border-fog-100/10 pb-4">
            <span className="font-mono text-xs text-fog-500">serenity-ops — production</span>
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-fog-500/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-fog-500/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-tide-400" />
            </span>
          </div>
          <p className="mt-4 font-mono text-sm text-fog-300">
            <span className="text-tide-400">$</span> serenity status --all
          </p>
          <ul className="mt-4 space-y-3">
            {consoleLines.map((line) => (
              <li key={line.label} className="flex items-center justify-between gap-4 font-mono text-sm">
                <span className="text-fog-500">{line.label}</span>
                <span className="text-tide-300">✔ {line.value}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-fog-100/10 pt-4 font-mono text-xs tracking-widest text-fog-500">
            — ALL SYSTEMS CALM —
          </p>
        </div>
      </div>

      {/* stats */}
      <div className="shell relative mt-16 sm:mt-20">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-fog-100/10 bg-fog-100/10 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.value} className="bg-harbor-800/80 px-6 py-5">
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

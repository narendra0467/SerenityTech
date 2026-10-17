import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { articles } from '../data/articles.jsx'

export default function InsightsPage() {
  usePageTitle('Insights — SerenityTech')
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-lines absolute inset-0" />
        <div className="animate-drift absolute -top-48 -left-40 h-[30rem] w-[30rem] rounded-full bg-tide-500/10 blur-[130px]" />
      </div>
      <div className="shell relative">
        <p className="eyebrow mb-5 text-tide-400">Insights</p>
        <h1 className="font-display max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">
          Field notes from cloud &amp; data work.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-fog-300">
          Practical writing from our engineers and instructors. No fluff, no press releases.
        </p>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {articles.map((a, i) => (
            <Reveal key={a.slug} delay={i * 100} className="h-full">
              <Link
                to={`/insights/${a.slug}`}
                className="panel group flex h-full flex-col p-7 transition hover:border-tide-400/40"
              >
                <div className="flex items-center gap-3">
                  <span className="chip !border-tide-400/25 !text-tide-300">{a.tag}</span>
                  <span className="font-mono text-xs text-fog-500">{a.date}</span>
                </div>
                <h2 className="font-display mt-4 text-xl font-semibold leading-snug text-fog-100 transition group-hover:text-tide-300">
                  {a.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-fog-500">{a.excerpt}</p>
                <div className="mt-auto flex items-center justify-between border-t border-fog-100/10 pt-5">
                  <span className="font-mono text-xs text-fog-500">{a.readTime}</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-tide-300">
                    Read <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

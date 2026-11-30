import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { articles } from '../data/articles.jsx'
import Scene3D from '../components/three/Scene3D.jsx'
import { CardScene, CardSceneGap } from '../components/SectionScene.jsx'

export default function InsightsPage() {
  usePageTitle('Insights — SerenityTech')
  return (
    <section className="relative overflow-hidden pt-40 pb-20 sm:pb-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-lines absolute inset-0" />
        <div className="animate-drift absolute -top-48 -left-40 h-[30rem] w-[30rem] rounded-full bg-tide-500/10 blur-[130px]" />
      </div>
      <div className="shell relative">
        {/* the page's 3D object sits beside the headline block only, not beside the
            article grid: large on the right at lg+, small in the top corner below */}
        <div className="relative lg:flex lg:min-h-[19rem] lg:flex-col lg:justify-center">
          <div className="absolute -top-[6.25rem] -right-4 h-32 w-32 [mask-image:linear-gradient(to_bottom,black_62%,transparent_96%)] sm:-top-[5.5rem] sm:-right-4 sm:h-44 sm:w-44 lg:hidden">
            <Scene3D scene="insights" compact />
          </div>
          <div className="absolute top-1/2 right-0 hidden h-[21rem] w-[21rem] -translate-y-1/2 lg:block xl:h-[23rem] xl:w-[23rem]">
            <Scene3D scene="insights" />
          </div>
          <div className="relative lg:max-w-[calc(100%-23rem)] xl:max-w-[calc(100%-25rem)]">
            <p className="eyebrow mb-5 text-tide-400">Insights</p>
            <h1 className="font-display max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">
              Field notes from cloud &amp; data work.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-fog-300">
              Practical writing from our engineers and instructors. No fluff, no press releases.
            </p>
          </div>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {articles.map((a, i) => (
            <Reveal key={a.slug} delay={i * 100} className="h-full">
              <Link
                to={`/insights/${a.slug}`}
                className="panel group relative flex h-full flex-col overflow-hidden p-7 transition hover:border-tide-400/40"
              >
                {/* three to a row between 768 and 1023 the cards are too narrow for it */}
                <CardScene scene={a.scene ?? 'insights'} className="max-[359px]:!h-20 max-[359px]:!w-20 sm:!h-24 sm:!w-24 md:max-lg:hidden" />
                <div className="flex items-center gap-3">
                  <span className="chip !border-tide-400/25 !text-tide-300">{a.tag}</span>
                  <span className="font-mono text-xs text-fog-500">{a.date}</span>
                </div>
                <h2 className="font-display mt-4 text-xl font-semibold leading-snug text-fog-100 transition group-hover:text-tide-300">
                  {/* only the headline's first line is beside the object */}
                  <CardSceneGap className="sm:!w-16 md:max-lg:hidden" />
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

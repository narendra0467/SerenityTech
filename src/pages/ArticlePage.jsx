import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle.js'
import { articles } from '../data/articles.jsx'
import Scene3D from '../components/three/Scene3D.jsx'
import { sceneForRoute } from '../components/SectionScene.jsx'

export default function ArticlePage() {
  const { slug } = useParams()
  const article = articles.find((a) => a.slug === slug)
  usePageTitle(article ? `${article.title} — SerenityTech` : undefined)

  if (!article) return <Navigate to="/insights" replace />

  return (
    <section className="relative pt-32 pb-20 sm:pt-36 sm:pb-28">
      {/* the Insights object: in the empty margin beside the title on wide screens,
          and small in the top-right corner (fading out before the title) below that */}
      <div className="absolute top-[3.75rem] right-1 h-32 w-32 [mask-image:linear-gradient(to_bottom,black_62%,transparent_96%)] sm:top-[4.5rem] sm:right-2 sm:h-44 sm:w-44 xl:hidden">
        <Scene3D scene="insights" compact />
      </div>
      {/* xl and up: it stays in view beside the text for the length of the article */}
      <div className="absolute top-28 right-[max(1rem,calc(50vw-41rem))] bottom-80 hidden w-56 xl:block">
        <div className="sticky top-28 h-56">
          <Scene3D scene="insights" compact />
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
        <Link
          to="/insights"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-fog-500 transition hover:text-tide-300"
        >
          <ArrowLeft size={13} /> All insights
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="chip !border-tide-400/25 !text-tide-300">{article.tag}</span>
          <span className="font-mono text-xs text-fog-500">{article.date}</span>
          <span className="font-mono text-xs text-fog-500">·</span>
          <span className="font-mono text-xs text-fog-500">{article.readTime}</span>
        </div>
        <h1 className="font-display mt-4 text-3xl font-bold leading-[1.15] tracking-tight text-balance sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-4 font-mono text-xs text-fog-500">By the SerenityTech team</p>
        <article className="mt-4">{article.body}</article>
        <div className="panel relative mt-24 flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center">
          {/* the object of the page the button leads to, standing on the panel's top edge */}
          <div className="absolute -top-[5.25rem] right-3 h-24 w-24 sm:-top-[6.25rem] sm:right-5 sm:h-28 sm:w-28">
            <Scene3D scene={sceneForRoute(article.cta.to) ?? 'contact'} compact />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-fog-300">{article.cta.text}</p>
          <Link to={article.cta.to} className="btn-primary shrink-0">
            {article.cta.label} <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}

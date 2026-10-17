import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle.js'
import { articles } from '../data/articles.jsx'

export default function ArticlePage() {
  const { slug } = useParams()
  const article = articles.find((a) => a.slug === slug)
  usePageTitle(article ? `${article.title} — SerenityTech` : undefined)

  if (!article) return <Navigate to="/insights" replace />

  return (
    <section className="pt-32 pb-20 sm:pt-36 sm:pb-28">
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
        <div className="panel mt-14 flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center">
          <p className="max-w-md text-sm leading-relaxed text-fog-300">{article.cta.text}</p>
          <Link to={article.cta.to} className="btn-primary shrink-0">
            {article.cta.label} <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}

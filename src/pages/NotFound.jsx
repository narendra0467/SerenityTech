import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle.js'
import { pageLinks as shortcuts } from '../data/nav.js'
import { HeaderScene, HEADER_TEXT } from '../components/PageHeader.jsx'

export default function NotFound() {
  usePageTitle('Page not found — SerenityTech')
  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden pt-40 pb-20 sm:pb-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-lines absolute inset-0" />
        <div className="animate-drift absolute -top-48 -left-40 h-[30rem] w-[30rem] rounded-full bg-tide-500/10 blur-[130px]" />
      </div>
      <HeaderScene scene="notfound" />
      <div className="shell relative">
        <div className={HEADER_TEXT}>
          <p className="eyebrow mb-5 text-tide-400">Error 404</p>
          <h1 className="font-display max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">
            This page drifted{' '}
            <span className="bg-gradient-to-r from-tide-300 to-tide-500 bg-clip-text text-transparent">
              out of the harbor
            </span>
            .
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fog-300">
            The link may be old or mistyped. Head back to the home page, or tell us what you were looking
            for and we&apos;ll point you to it.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/" className="btn-primary">
              Back to home <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-ghost">
              Contact us
            </Link>
          </div>
          <nav aria-label="Other pages" className="mt-10 flex flex-wrap gap-2">
            {shortcuts.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="chip transition hover:border-tide-400/50 hover:text-tide-300"
              >
                {s.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}

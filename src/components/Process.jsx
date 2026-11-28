import Reveal from './Reveal.jsx'
import { processSteps } from '../data/process.js'

export default function Process() {
  return (
    <section id="process" className="scroll-mt-24 py-20 sm:py-28">
      <div className="shell">
        <Reveal>
          <p className="eyebrow mb-4 text-tide-400">How we work</p>
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            One team from first call to handover.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((s, i) => (
            <Reveal key={s.n} delay={i * 100} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-fog-100/10 p-6">
                <span className="font-mono text-sm text-tide-400">{s.n}</span>
                <h3 className="font-display mt-3 text-lg font-semibold text-fog-100">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fog-500">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'
import Reveal from './Reveal.jsx'
import SectionScene from './SectionScene.jsx'

const QUESTIONS = [
  {
    q: 'Where are you starting from?',
    options: [
      { label: 'IT support / help desk', key: 'support' },
      { label: 'Networking or sysadmin', key: 'network' },
      { label: 'Analyst or developer', key: 'dev' },
      { label: 'New to tech', key: 'new' },
    ],
  },
  {
    q: 'What kind of work pulls you in?',
    options: [
      { label: 'Building cloud infrastructure', key: 'cloud' },
      { label: 'Working with data', key: 'data' },
      { label: 'Networks & security', key: 'netsec' },
      { label: 'Not sure yet', key: 'unsure' },
    ],
  },
  {
    q: 'Which ecosystem appeals to you most?',
    options: [
      { label: 'Microsoft / Azure', key: 'azure' },
      { label: 'AWS', key: 'aws' },
      { label: 'No preference', key: 'any' },
    ],
  },
]

const RESULTS = {
  azure: {
    title: 'Azure Cloud Engineer',
    path: 'AZ-900 → AZ-104 → AZ-305',
    why: 'The Microsoft stack dominates enterprise hiring in Canada, and your answers point toward infrastructure work on it.',
    anchor: '#track-azure',
  },
  aws: {
    title: 'AWS Cloud Engineer',
    path: 'CLF-C02 → SAA-C03 → ANS-C01',
    why: 'You lean AWS, and the Solutions Architect path is still one of the strongest openers in cloud hiring.',
    anchor: '#track-aws',
  },
  network: {
    title: 'Network Engineer',
    path: 'Fundamentals → CCNA → AZ-700',
    why: 'Networking skills are scarce and every cloud team needs them — your background and interests both point here.',
    anchor: '#track-network',
  },
  data: {
    title: 'Data Engineer',
    path: 'SQL + Python → Spark → DP-700 / Fabric',
    why: 'You want to work with data, and data engineering is where analyst and developer skills convert fastest into senior pay.',
    anchor: '#track-data',
  },
}

function recommend(answers) {
  const [background, interest, eco] = answers
  if (interest === 'data') return 'data'
  if (interest === 'netsec') return 'network'
  if (background === 'network' && interest === 'unsure') return 'network'
  if (eco === 'aws') return 'aws'
  return 'azure'
}

export default function Quiz() {
  const [answers, setAnswers] = useState([])
  const step = answers.length
  const done = step === QUESTIONS.length
  const result = done ? RESULTS[recommend(answers)] : null

  const pick = (key) => setAnswers((a) => [...a, key])
  const back = () => setAnswers((a) => a.slice(0, -1))
  const restart = () => setAnswers([])

  return (
    <section
      id="quiz"
      className="scroll-mt-24 overflow-x-clip border-y border-fog-100/5 bg-harbor-950/50 py-20 sm:py-28"
    >
      <div className="shell max-w-3xl">
        <Reveal className="relative">
          {/* the column is narrow: from xl up the object stands in the margin beside it */}
          <SectionScene
            scene="insights"
            accent="sand"
            small="-top-[4.75rem] right-0 h-28 w-28 sm:-top-24 sm:h-36 sm:w-36 xl:hidden"
            large="top-0 -right-60 hidden h-56 w-56 xl:block"
          />
          <p className="eyebrow mb-4 text-sand-400">60-second quiz</p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Not sure which track? Answer three questions.
          </h2>
        </Reveal>
        <Reveal delay={120}>
          <div className="panel border-glow mt-10 p-7 sm:p-9">
            {!done ? (
              <>
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs text-fog-500">
                    Question {step + 1} of {QUESTIONS.length}
                  </p>
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={back}
                      className="font-mono text-xs text-fog-500 transition hover:text-fog-300"
                    >
                      ← back
                    </button>
                  )}
                </div>
                <h3 className="font-display mt-3 text-xl font-semibold text-fog-100">
                  {QUESTIONS[step].q}
                </h3>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {QUESTIONS[step].options.map((o) => (
                    <button
                      key={o.key}
                      type="button"
                      onClick={() => pick(o.key)}
                      className="rounded-xl border border-fog-100/15 bg-harbor-900/70 px-5 py-3.5 text-left text-sm font-medium text-fog-100 transition hover:border-sand-400/60 hover:bg-harbor-800 hover:text-sand-300"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="eyebrow text-sand-400">Our recommendation</p>
                <h3 className="font-display mt-3 text-2xl font-bold text-fog-100">{result.title}</h3>
                <p className="mt-1 font-mono text-sm text-sand-300">{result.path}</p>
                <p className="mt-4 leading-relaxed text-fog-300">{result.why}</p>
                <p className="mt-3 text-sm text-fog-500">
                  Still a guess until we talk — the intro call is free and takes 20 minutes.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link to={`/academy${result.anchor}`} className="btn-primary !bg-sand-400 !shadow-sand-400/25 hover:!bg-sand-300">
                    See the full track <ArrowRight size={16} />
                  </Link>
                  <Link to="/contact" className="btn-ghost hover:!border-sand-400/60 hover:!text-sand-300">
                    Book a free intro call
                  </Link>
                  <button
                    type="button"
                    onClick={restart}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-fog-500 transition hover:text-fog-300"
                  >
                    <RotateCcw size={13} /> retake
                  </button>
                </div>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

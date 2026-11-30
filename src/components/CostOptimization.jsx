import { useState } from 'react'
import { ShieldAlert, MoonStar, Timer, Unplug } from 'lucide-react'
import Reveal from './Reveal.jsx'
import Scene3D from './three/Scene3D.jsx'
import { PanelScene } from './SectionScene.jsx'
import { defender, defenderStats } from '../data/costClinic.js'

const leaks = [
  {
    icon: ShieldAlert,
    title: 'The wrong Defender plan',
    q: 'Storage accounts left on the legacy per-transaction Defender for Cloud plan can quietly cost thousands of dollars extra every month.',
    a: 'We audit every security plan against your actual transaction volumes.',
  },
  {
    icon: MoonStar,
    title: 'Idle resources',
    q: 'Do you know how much you pay, every month, for resources nobody is using?',
    a: 'We inventory idle compute, storage, and licenses — with dollar figures attached.',
  },
  {
    icon: Timer,
    title: '24/7 that should be 9-to-5',
    q: 'Do your dev and test instances really need to run nights and weekends?',
    a: 'A weekday-business-hours schedule cuts a VM’s running hours — and its bill — by roughly two-thirds. Auto-shutdown makes it automatic.',
  },
  {
    icon: Unplug,
    title: 'Orphaned leftovers',
    q: 'Unattached disks, unused public IPs, forgotten private endpoints — each one small, together big.',
    a: 'We sweep and remove them with an approval trail, so savings never come with surprises.',
  },
]

const fmt = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function DefenderCalculator() {
  const [perDay, setPerDay] = useState(23) // millions of transactions per day
  const monthlyM = perDay * 30.4 // millions per month
  const classic = monthlyM * 2 // legacy: $0.02 per 10K = $2 per million
  const modern = 10 + Math.max(0, monthlyM - 73) * 0.1492
  const savingsPct = Math.max(0, Math.round((1 - modern / classic) * 100))

  return (
    <div className="panel border-glow overflow-hidden p-7 sm:p-8">
      {/* the gauge sits whole in the top-right corner; the title row keeps clear of it */}
      <div className="absolute top-0 right-0 h-28 w-28 sm:top-1 sm:right-2 sm:h-36 sm:w-36">
        <Scene3D scene="cost" compact />
      </div>
      <div className="relative flex flex-wrap items-baseline justify-between gap-3 pr-24 sm:pr-36">
        <h3 className="font-display text-xl font-semibold text-fog-100">Calculate it yourself</h3>
        <span className="font-mono text-xs text-fog-500">Defender for Storage · one storage account</span>
      </div>
      <label htmlFor="tx-slider" className="mt-6 block text-sm text-fog-300">
        Storage transactions per day:{' '}
        <span className="font-mono text-base font-semibold text-tide-300">{perDay}M</span>
      </label>
      <input
        id="tx-slider"
        type="range"
        min="1"
        max="200"
        value={perDay}
        onChange={(e) => setPerDay(Number(e.target.value))}
        className="mt-3 w-full accent-tide-400"
        aria-label="Storage transactions per day, in millions"
      />
      <div className="mt-7 space-y-5">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-fog-300">Legacy per-transaction plan</span>
            <span className="font-mono text-sm text-fog-100">
              {fmt(classic)}
              <span className="text-fog-500">/mo</span>
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-harbor-900">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-red-400/60 to-red-400" />
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-fog-300">Current per-account plan</span>
            <span className="font-mono text-sm text-fog-100">
              {fmt(modern)}
              <span className="text-fog-500">/mo</span>
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-harbor-900">
            <div
              className="h-full rounded-full bg-gradient-to-r from-tide-500 to-tide-300"
              style={{ width: `${Math.max(2, (modern / classic) * 100)}%` }}
            />
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-tide-400/20 bg-tide-400/5 px-5 py-4">
        <span className="text-sm text-fog-300">Yearly difference, this one account:</span>
        <span className="font-display text-xl font-bold text-tide-300">
          {fmt(Math.max(0, classic - modern) * 12)} saved ({savingsPct}%)
        </span>
      </div>
      <p className="mt-6 border-t border-fog-100/10 pt-4 text-xs leading-relaxed text-fog-500">
        Microsoft list prices: legacy plan $0.02 per 10,000 transactions; current plan $10 per storage
        account/month including 73M transactions, then $0.1492 per additional million. Multiply by the
        storage accounts in your estate. Below ~4.5M transactions/month the legacy plan was the cheaper
        one — which is exactly why this needs an audit, not a rule of thumb.
      </p>
    </div>
  )
}

/* The page headline, lead and "free cost leak check" button are in
   pages/CostClinicPage.jsx (PageHeader), and its PageNav cards carry the closing
   calls to action — this section only has a small label heading and no CTA row
   of its own. The Defender figures come from src/data/costClinic.js. */
export default function CostOptimization() {
  return (
    <section
      id="cost"
      className="relative scroll-mt-24 overflow-hidden border-y border-fog-100/5 bg-harbor-950/50 py-14 sm:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-drift absolute -top-40 left-[-10rem] h-[30rem] w-[30rem] rounded-full bg-tide-500/10 blur-[130px]" />
        <div className="animate-drift-slow absolute bottom-[-10rem] right-[-10rem] h-[26rem] w-[26rem] rounded-full bg-sand-400/10 blur-[130px]" />
      </div>
      <div className="shell relative">
        {/* the two connectors pulled apart: a leak. Beside the label on phones,
            lifted into the section's top padding on wider screens */}
        <div className="absolute -top-10 right-5 h-24 w-24 max-[359px]:-top-8 max-[359px]:h-20 max-[359px]:w-20 sm:-top-14 sm:right-8 sm:h-32 sm:w-32 lg:-top-16 lg:h-36 lg:w-36">
          <Scene3D scene="notfound" compact />
        </div>
        <h2 className="eyebrow text-tide-400">Where the money leaks</h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {leaks.map((l, i) => (
            <Reveal key={l.title} delay={i * 90} className="h-full">
              <div className="panel flex h-full flex-col p-6">
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tide-400/10 text-tide-300">
                    <l.icon size={20} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-fog-100">{l.title}</h3>
                </div>
                <p className="mt-4 mb-4 text-sm leading-relaxed text-fog-300">{l.q}</p>
                <p className="mt-auto border-t border-fog-100/10 pt-3 text-sm leading-relaxed text-fog-500">
                  <span className="font-semibold text-tide-400">Our move: </span>
                  {l.a}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* the top margin leaves room for the object standing on the panel's edge */}
        <Reveal className="mt-20 sm:mt-24 lg:mt-20">
          <div className="panel relative grid gap-8 p-7 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
            <PanelScene scene="results" />
            <div className="relative">
              <p className="eyebrow text-tide-400">A real one</p>
              <h3 className="font-display mt-3 text-2xl font-semibold text-fog-100">
                The {defender.headline} Defender for Cloud surprise.
              </h3>
              <p className="mt-4 leading-relaxed text-fog-300">
                An organization came to us with storage accounts pushing ~23 million transactions a day —
                and Defender for Cloud charges around {defender.headline} a year across the estate. The cause: storage
                accounts still sitting on the legacy per-transaction plan, billing $0.02 for every 10,000
                transactions, forever.
              </p>
              <p className="mt-3 leading-relaxed text-fog-300">
                The fix was almost embarrassing: moving to the current per-storage-account plan — $10 a
                month with 73 million transactions included. Same protection, roughly{' '}
                {defender.savingsPct}% off that bill. The change took an afternoon. Knowing to look is
                the skill.
              </p>
            </div>
            <div className="relative grid content-center gap-5">
              {defenderStats.map((s) => (
                <div key={s.label} className="border-l-2 border-tide-400/40 pl-4">
                  <p className="font-display text-3xl font-bold text-tide-300">{s.value}</p>
                  <p className="mt-1 text-sm text-fog-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={100} className="mt-8">
          <DefenderCalculator />
        </Reveal>
      </div>
    </section>
  )
}

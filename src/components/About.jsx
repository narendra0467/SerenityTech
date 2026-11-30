import { MessagesSquare, ShieldCheck, GraduationCap } from 'lucide-react'
import Reveal from './Reveal.jsx'
import Scene3D from './three/Scene3D.jsx'

const values = [
  {
    icon: MessagesSquare,
    scene: 'insights',
    title: 'Plain answers',
    text: 'No jargon walls. You will always know what we are doing, why, and what it costs.',
  },
  {
    icon: ShieldCheck,
    scene: 'cost',
    title: 'Production first',
    text: 'We design for day-2 operations — monitoring, cost, and security — not for demo day.',
  },
  {
    icon: GraduationCap,
    scene: 'academy',
    title: 'Teach as we go',
    text: 'Every engagement leaves your team stronger than we found it. That is the point.',
  },
]

/* The page headline is in pages/AboutPage.jsx (PageHeader) — this section only
   carries a small label heading. */
export default function About() {
  return (
    <section
      id="about"
      className="scroll-mt-24 border-y border-fog-100/5 bg-harbor-950/50 py-14 sm:py-20"
    >
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1fr]">
        <Reveal>
          <h2 className="eyebrow text-tide-400">Who we are</h2>
          <p className="mt-5 leading-relaxed text-fog-300">
            SerenityTech Inc. is a Canadian consultancy founded by a group of engineers who have each
            spent more than a decade building networks, cloud platforms, and data systems for
            enterprises. We incorporated for one reason: to work directly with clients — no layers, no
            account managers, no hand-offs.
          </p>
          <p className="mt-4 leading-relaxed text-fog-300">
            The people you meet on the first call are the people who ship your project. And because we
            have spent years mentoring engineers on our own teams, training is not a side business for
            us — it is how we work.
          </p>
        </Reveal>
        <div className="flex flex-col gap-5">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 100}>
              <div className="panel flex items-start gap-4 p-6">
                {/* the value's 3D object; the flat icon tile comes back if it cannot be shown */}
                <div className="-my-3 -ml-3 h-20 w-20 shrink-0 self-center">
                  <Scene3D scene={v.scene} compact>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-tide-400/10 text-tide-300">
                      <v.icon size={20} />
                    </span>
                  </Scene3D>
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-fog-100">{v.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-fog-500">{v.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

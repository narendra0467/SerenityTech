import { Briefcase, CalendarClock, Users, GraduationCap } from 'lucide-react'
import Reveal from './Reveal.jsx'
import TiltCard from './TiltCard.jsx'
import SectionScene from './SectionScene.jsx'

const models = [
  {
    icon: Briefcase,
    title: 'Project delivery',
    text: 'Fixed scope, clear milestones — documentation and hand-over included in the price.',
  },
  {
    icon: CalendarClock,
    title: 'Advisory retainer',
    text: 'A senior engineer on call: architecture reviews, escalations, and roadmap input.',
  },
  {
    icon: Users,
    title: 'Team augmentation',
    text: 'Embedded engineers who raise your team’s bar — not just its headcount.',
  },
  {
    icon: GraduationCap,
    title: 'Corporate training',
    text: 'Private Academy cohorts, tailored to your stack and your team’s level.',
  },
]

export default function Engagement() {
  return (
    <section id="engagement" className="scroll-mt-24 border-y border-fog-100/5 bg-harbor-950/50 py-20 sm:py-28">
      <div className="shell">
        <Reveal className="relative">
          <SectionScene scene="about" />
          <p className="eyebrow mb-4 text-tide-400">Engagement models</p>
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Ways to work with us.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {models.map((m, i) => (
            <Reveal key={m.title} delay={i * 90} className="h-full">
              <TiltCard className="h-full">
                <div className="panel flex h-full flex-col p-6">
                  <m.icon size={22} className="text-tide-300" />
                  <h3 className="font-display mt-4 text-lg font-semibold text-fog-100">{m.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog-500">{m.text}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

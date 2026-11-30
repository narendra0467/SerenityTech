import PageHeader from '../components/PageHeader.jsx'
import PageNav from '../components/PageNav.jsx'
import Contact from '../components/Contact.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

// Every line here restates a commitment made elsewhere on the site (Contact
// details, About, the Academy intro-call steps and the pricing FAQ) — no new
// promises. Academy buttons land on this page too, so steps 1–2 hold for both
// audiences and step 3 says that it is about consulting work.
const nextSteps = [
  {
    title: 'You hear back fast',
    text: 'We reply within one business day.',
  },
  {
    title: 'A free first conversation',
    text: 'With an engineer — no layers, no account managers, no hand-offs. Academy intro calls take 20 minutes and end with a plan.',
  },
  {
    title: 'An estimate before we start',
    text: 'For consulting work — and a flag before anything changes.',
  },
]

// Already on /contact, so the bottom cards point to the pages people usually
// want to read before writing in.
const next = [
  {
    to: '/services#offers',
    label: 'Fixed-scope starters',
    blurb: 'Scoped, fixed-fee assessments — each ends with a deliverable you keep.',
  },
  {
    to: '/about#faq',
    label: 'FAQ',
    blurb: 'Pricing, NDAs, data residency, start dates — the things buyers ask first.',
  },
  {
    to: '/academy',
    label: 'Academy',
    blurb: 'Four instructor-led tracks into cloud, networking, and data engineering.',
  },
]

function NextSteps() {
  return (
    <div className="mt-10 border-t border-fog-100/10 pt-8">
      <h3 className="eyebrow text-fog-500">What happens next</h3>
      <ol className="mt-5 space-y-5">
        {nextSteps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span aria-hidden="true" className="font-mono text-sm leading-6 text-tide-400">
              0{i + 1}
            </span>
            <div>
              <p className="font-display font-semibold text-fog-100">{s.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-fog-500">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function ContactPage() {
  usePageTitle('Contact — SerenityTech')
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        scene="contact"
        title="Let’s talk."
        lead="Whether you need a cloud roadmap, a data platform, or a career plan — the first conversation is free."
      />
      <Contact aside={<NextSteps />} />
      <PageNav items={next} eyebrow="Not ready to write yet?" title="Read up first." />
    </>
  )
}

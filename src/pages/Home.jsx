import Hero from '../components/Hero.jsx'
import TechMarquee from '../components/TechMarquee.jsx'
import Services from '../components/Services.jsx'
import Expertise from '../components/Expertise.jsx'
import CaseStudies from '../components/CaseStudies.jsx'
import CostOptimization from '../components/CostOptimization.jsx'
import Process from '../components/Process.jsx'
import Engagement from '../components/Engagement.jsx'
import Offers from '../components/Offers.jsx'
import AcademyTeaser from '../components/AcademyTeaser.jsx'
import About from '../components/About.jsx'
import Faq from '../components/Faq.jsx'
import Contact from '../components/Contact.jsx'
import Reveal from '../components/Reveal.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const consultingFaq = [
  {
    q: 'How do you price engagements?',
    a: 'Fixed fee for assessments and reviews, milestone or time-and-materials for delivery projects, and a simple monthly retainer for advisory. You get an estimate before we start and a flag before anything changes.',
  },
  {
    q: 'Do you work remote or onsite?',
    a: 'Remote-first across North America, with onsite days by arrangement for kickoffs, workshops, and cutovers.',
  },
  {
    q: 'Can you work under NDA, and who owns the work?',
    a: 'NDAs are standard practice for us, and you own everything we produce — code, diagrams, documentation, pipelines.',
  },
  {
    q: 'Can our data stay in Canada?',
    a: 'Yes. We design for data residency using the Canadian regions on both Azure and AWS, and we document residency decisions so you can show them to auditors.',
  },
  {
    q: 'How fast can you start?',
    a: 'Fixed-scope assessments typically start within two weeks. Larger delivery work depends on scope — the first call gives you an honest date, not a sales date.',
  },
  {
    q: 'What happens when the project ends?',
    a: 'Documentation and handover are part of every engagement, not an add-on. Many clients keep a light advisory retainer afterward; none are locked into one.',
  },
]

export default function Home() {
  usePageTitle()
  return (
    <>
      <Hero />
      <TechMarquee />
      <Services />
      <Expertise />
      <CaseStudies />
      <CostOptimization />
      <Process />
      <Engagement />
      <Offers />
      <AcademyTeaser />
      <About />
      <section id="faq" className="scroll-mt-24 py-20 sm:py-28">
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-4 text-tide-400">Questions</p>
            <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              The things buyers ask first.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-10">
              <Faq items={consultingFaq} />
            </div>
          </Reveal>
        </div>
      </section>
      <Contact />
    </>
  )
}

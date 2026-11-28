import Hero from '../components/Hero.jsx'
import TechMarquee from '../components/TechMarquee.jsx'
import ExploreHub from '../components/home/ExploreHub.jsx'
import HowWeWork from '../components/home/HowWeWork.jsx'
import ClosingCta from '../components/home/ClosingCta.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

/* Landing page: sells at a glance and routes visitors onward. The detail
   sections live on their own pages (/services, /results, /cost-clinic,
   /academy, /insights, /about, /contact). */
export default function Home() {
  usePageTitle()
  return (
    <>
      <Hero />
      <TechMarquee />
      <ExploreHub />
      <HowWeWork />
      <ClosingCta />
    </>
  )
}

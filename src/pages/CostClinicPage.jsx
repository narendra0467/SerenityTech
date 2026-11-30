import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import PageNav from '../components/PageNav.jsx'
import CostOptimization from '../components/CostOptimization.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const next = [
  {
    to: '/services#offers',
    label: 'Cloud Cost Health Check',
    blurb: 'One week, fixed fee: idle resources priced per month, plans reviewed, a savings roadmap.',
  },
  {
    to: '/results',
    label: 'Results',
    blurb: 'Engagement snapshots across data engineering, cloud migration, and networking.',
  },
  {
    to: '/insights',
    label: 'Insights',
    blurb: 'Field notes from cloud & data work. No fluff, no press releases.',
  },
  {
    to: '/contact',
    label: 'Get a free cost leak check',
    blurb: 'The first conversation is free. We reply within one business day.',
  },
]

export default function CostClinicPage() {
  usePageTitle('Cloud Cost Clinic — SerenityTech')
  return (
    <>
      <PageHeader
        eyebrow="Cost Clinic · FinOps"
        scene="cost"
        title="Do you know what your cloud quietly costs?"
        lead="Most waste hides in defaults: security plans nobody re-checked, idle compute, machines running at 2 a.m. for no one, and orphans left behind by deleted workloads. We find it, price it, and remove it."
      >
        <Link to="/contact" className="btn-primary">
          Get a free cost leak check <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </PageHeader>
      <CostOptimization />
      <PageNav items={next} />
    </>
  )
}

/* Engagement snapshots — rendered in full on /results (CaseStudies.jsx) and
   teased on the home page (Hero.jsx, home/ExploreHub.jsx) via `headlineMetrics`.

   NOTE: representative drafts — replace challenge/solution/metrics with real
   engagement facts before launch. Edit the figures here only; every page reads
   them from this file. */

const pipelines = { value: '100s', label: 'of pipelines in production' }
const latency = { value: 'day → min', label: 'viewership insight latency' }
const workloads = { value: '120+', label: 'workloads migrated on time' }
const uptime = { value: '99.99%', label: 'uptime since cutover' }

export const caseStudies = [
  {
    industry: 'Kids streaming platform',
    discipline: 'Data engineering',
    challenge:
      'Viewership analytics ran a day behind, so ad targeting and content decisions were always reacting to yesterday.',
    solution:
      'Built hundreds of low-latency pipelines analyzing viewership in near-real-time — by title, market, and time slot — feeding ad targeting directly.',
    metrics: [pipelines, latency, { value: 'Ad revenue ↑', label: 'via market-level targeting' }],
  },
  {
    industry: 'Financial services',
    discipline: 'Cloud migration',
    challenge:
      'A datacenter exit deadline of 12 months, with audit and data-residency requirements that ruled out shortcuts.',
    solution:
      'Designed the Azure landing zone and ExpressRoute connectivity, then migrated workloads in waves — every environment built from Infrastructure as Code.',
    metrics: [
      workloads,
      { value: '0', label: 'missed audit findings' },
      { value: '−28%', label: 'run cost vs datacenter' },
    ],
  },
  {
    industry: 'Multi-site healthcare group',
    discipline: 'Networking',
    challenge:
      'Weekly VPN outages between clinics and cloud-hosted records, with no visibility into where traffic was failing.',
    solution:
      'Redesigned the WAN as hub-spoke with redundant ExpressRoute, SD-WAN failover, and zero-trust segmentation between sites.',
    metrics: [
      { value: '47', label: 'sites standardized' },
      uptime,
      { value: '< 1s', label: 'failover, down from 15 min' },
    ],
  },
]

// The handful of figures the home page repeats — the same objects as above.
export const headlineMetrics = { pipelines, latency, workloads, uptime }

// The engagement a figure belongs to. The home page shows figures from three
// different engagements side by side, so each one is captioned with its own.
export const sourceOf = (metric) => caseStudies.find((c) => c.metrics.includes(metric))

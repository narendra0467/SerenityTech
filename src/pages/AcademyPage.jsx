import { Link } from 'react-router-dom'
import {
  Cloud,
  Server,
  Database,
  Network,
  Compass,
  FileText,
  BadgeCheck,
  Mic,
  MessagesSquare,
  Rocket,
  ArrowRight,
  Check,
  PhoneCall,
  Map,
  Presentation,
  LifeBuoy,
} from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import TiltCard from '../components/TiltCard.jsx'
import Quiz from '../components/Quiz.jsx'
import Faq from '../components/Faq.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const CERT_LINKS = {
  'AZ-900': 'https://learn.microsoft.com/credentials/certifications/azure-fundamentals/',
  'AZ-104': 'https://learn.microsoft.com/credentials/certifications/azure-administrator/',
  'AZ-305': 'https://learn.microsoft.com/credentials/certifications/azure-solutions-architect/',
  'AZ-700': 'https://learn.microsoft.com/credentials/certifications/azure-network-engineer-associate/',
  'DP-700': 'https://learn.microsoft.com/credentials/certifications/fabric-data-engineer-associate/',
  'DP-600': 'https://learn.microsoft.com/credentials/certifications/fabric-analytics-engineer-associate/',
  'CLF-C02': 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
  'SAA-C03': 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
  'ANS-C01': 'https://aws.amazon.com/certification/certified-advanced-networking-specialty/',
  CCNA: 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/associate/ccna.html',
  'Databricks DE': 'https://www.databricks.com/learn/certification/data-engineer-associate',
  'Terraform Associate': 'https://developer.hashicorp.com/certifications/infrastructure-automation',
}

function CertChip({ code, className = '' }) {
  const href = CERT_LINKS[code]
  const base = `rounded-full border border-sand-400/25 bg-sand-400/5 font-mono text-xs text-sand-300 ${className}`
  if (!href) return <span className={base}>{code}</span>
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} transition hover:border-sand-300/60 hover:bg-sand-400/15 hover:text-sand-200`}
      title={`Official ${code} certification page`}
    >
      {code} ↗
    </a>
  )
}

const facts = ['Live + recorded sessions', 'Labs in real cloud accounts', 'Small cohorts', 'Career support included']

const steps = [
  {
    icon: PhoneCall,
    title: 'Free intro call',
    text: '20 minutes: where you are, where you want to go, and an honest fit check — including "not yet" if that’s the truth.',
  },
  {
    icon: Map,
    title: 'Personal roadmap',
    text: 'Your track, timeline, and certifications in the right order — plus what to skip. You keep the roadmap either way.',
  },
  {
    icon: Presentation,
    title: 'Live training + labs',
    text: 'Instructor-led sessions in small cohorts, hands-on labs in real Azure and AWS accounts, recordings included.',
  },
  {
    icon: LifeBuoy,
    title: 'Career support',
    text: 'Resume rewrites, mock interviews, and application strategy — 1:1, until you’re hired. And we stay reachable after.',
  },
]

const tracks = [
  {
    id: 'track-azure',
    icon: Cloud,
    title: 'Azure Cloud Engineer',
    duration: '12 weeks',
    format: 'Live online · evenings & weekends',
    certs: ['AZ-900', 'AZ-104', 'AZ-305'],
    roles: 'Cloud administrator · Azure engineer · junior solutions architect',
    modules: [
      'Cloud & networking fundamentals',
      'Azure core services: compute, storage, networking',
      'Identity & access with Microsoft Entra ID',
      'Administration deep dive (AZ-104): VMs, VNets, monitoring',
      'Infrastructure as Code with Bicep & Terraform',
      'Governance, policy & cost management',
      'Architecture design (AZ-305): HA, DR, security',
      'Capstone: design and defend a landing zone',
    ],
  },
  {
    id: 'track-aws',
    icon: Server,
    title: 'AWS Cloud Engineer',
    duration: '12 weeks',
    format: 'Live online · evenings & weekends',
    certs: ['CLF-C02', 'SAA-C03', 'ANS-C01'],
    roles: 'Cloud engineer · AWS solutions architect · cloud network engineer',
    modules: [
      'AWS fundamentals, accounts & IAM',
      'VPC networking from scratch',
      'Compute & storage: EC2, S3, EBS, EFS',
      'Databases & serverless: RDS, DynamoDB, Lambda',
      'High availability, scaling & load balancing',
      'Security, monitoring & cost controls',
      'Advanced networking: Transit Gateway & Direct Connect (ANS-C01)',
      'Infrastructure as Code with Terraform',
      'Capstone: a three-tier architecture, built live',
    ],
  },
  {
    id: 'track-network',
    icon: Network,
    title: 'Network Engineer',
    duration: '10 weeks',
    format: 'Live online · evenings & weekends',
    certs: ['CCNA', 'AZ-700'],
    roles: 'Network engineer · cloud network engineer · NOC to cloud ops',
    modules: [
      'Networking fundamentals: OSI, TCP/IP, subnetting',
      'Routing & switching, hands-on labs',
      'CCNA exam preparation',
      'Firewalls, VPNs & network security',
      'Azure networking: VNets, ExpressRoute (AZ-700)',
      'AWS networking: VPC, Transit Gateway, Direct Connect',
      'Capstone: hybrid connectivity design',
    ],
  },
  {
    id: 'track-data',
    icon: Database,
    title: 'Data Engineer',
    duration: '14 weeks',
    format: 'Live online · evenings & weekends',
    certs: ['DP-700', 'DP-600', 'Databricks DE Associate'],
    roles: 'Data engineer · analytics engineer · BI developer moving up',
    modules: [
      'SQL foundations to advanced querying',
      'Python for data engineering',
      'Data modeling & warehousing concepts',
      'Apache Spark fundamentals',
      'Databricks: Delta Lake, jobs, Unity Catalog',
      'Microsoft Fabric pipelines (DP-700)',
      'Orchestration & transformation: ADF, dbt',
      'Streaming basics: Kafka & Event Hubs',
      'Capstone: an end-to-end lakehouse build',
    ],
  },
]

const careerServices = [
  {
    icon: BadgeCheck,
    title: 'Certification guidance',
    text: 'Which cert, in what order, and what actually shows up on the exam.',
  },
  {
    icon: Compass,
    title: 'Career roadmaps',
    text: 'A personalized map from where you are today to the role you want.',
  },
  {
    icon: FileText,
    title: '1:1 resume review',
    text: 'Line-by-line reviews that get you past ATS filters and recruiters.',
  },
  {
    icon: Mic,
    title: 'Mock interviews',
    text: 'Scenario questions from engineers who have sat on both sides of the table.',
  },
  {
    icon: MessagesSquare,
    title: '1:1 career consultation',
    text: 'Private sessions on offers, negotiation, and your next move.',
  },
  {
    icon: Rocket,
    title: 'Mentorship',
    text: 'Ongoing guidance until you land the role — and after you start it.',
  },
]

const certs = [
  'AZ-900',
  'AZ-104',
  'AZ-305',
  'AZ-700',
  'DP-700',
  'DP-600',
  'CLF-C02',
  'SAA-C03',
  'ANS-C01',
  'CCNA',
  'Databricks DE',
  'Terraform Associate',
]

const studentFaq = [
  {
    q: 'Do I need a technical background?',
    a: 'No. Every track starts at fundamentals, and the free intro call is where we check fit honestly — including telling you if you should start with free prep material first.',
  },
  {
    q: 'How much time does it take each week?',
    a: 'Plan for 5–8 hours: two live sessions plus lab work. Tracks run 10–14 weeks depending on the path.',
  },
  {
    q: 'Are sessions live or recorded?',
    a: 'Live and interactive — and every session is recorded, so you can review it or catch up when life happens.',
  },
  {
    q: 'Do you guarantee a job?',
    a: 'No — and be suspicious of anyone who does. What we commit to: 1:1 support with your resume, mock interviews, and application strategy until you land, and mentorship after you start.',
  },
  {
    q: 'What does it cost?',
    a: 'It depends on the track and how much 1:1 coaching you add. Pricing is shared in the free intro call — no games — and installment plans are available.',
  },
  {
    q: 'Are exam vouchers included?',
    a: 'Exam fees are paid to Microsoft, AWS, or Cisco directly. We prepare you, tell you when you’re actually ready, and help you schedule — so you only pay for each exam once.',
  },
  {
    q: 'Do I need a degree to get hired?',
    a: 'For most cloud, networking, and data roles: no. Certifications, a portfolio of real builds, and interview skill carry more weight — and that’s exactly what the tracks produce.',
  },
]

export default function AcademyPage() {
  usePageTitle('SerenityTech Academy — Cloud, Networking & Data Training')
  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden pt-32 pb-14 sm:pt-40 sm:pb-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="grid-lines absolute inset-0" />
          <div className="animate-drift absolute -top-48 -right-40 h-[34rem] w-[34rem] rounded-full bg-sand-400/15 blur-[130px]" />
          <div className="animate-drift-slow absolute top-20 -left-48 h-[28rem] w-[28rem] rounded-full bg-tide-500/10 blur-[130px]" />
        </div>
        <div className="shell relative">
          <p className="eyebrow mb-5 text-sand-400">SerenityTech Academy</p>
          <h1 className="font-display max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Train with{' '}
            <span className="bg-gradient-to-r from-sand-300 to-sand-400 bg-clip-text text-transparent">
              engineers
            </span>
            , not slide-readers.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fog-300">
            Live, instructor-led tracks into cloud, networking, and data engineering — taught by people
            with a decade-plus of production experience, built around the certifications employers
            actually ask for, and backed by 1:1 career support until you&apos;re hired.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href="#quiz" className="btn-primary !bg-sand-400 !shadow-sand-400/25 hover:!bg-sand-300">
              Find your track <ArrowRight size={16} />
            </a>
            <Link to="/#contact" className="btn-ghost hover:!border-sand-400/60 hover:!text-sand-300">
              Book a free intro call
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            {facts.map((f) => (
              <span key={f} className="chip">
                {f}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="py-16 sm:py-24">
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-4 text-sand-400">How it works</p>
            <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              From first call to first offer.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 100} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-fog-100/10 p-6">
                  <div className="flex items-center justify-between">
                    <s.icon size={22} className="text-sand-300" />
                    <span className="font-mono text-sm text-fog-500">0{i + 1}</span>
                  </div>
                  <h3 className="font-display mt-4 text-lg font-semibold text-fog-100">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog-500">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* tracks */}
      <section className="border-y border-fog-100/5 bg-harbor-950/50 py-16 sm:py-24">
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-4 text-sand-400">The tracks</p>
            <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Four paths. Full curricula. No filler.
            </h2>
          </Reveal>
          <div className="mt-12 space-y-8">
            {tracks.map((t, i) => (
              <Reveal key={t.id} delay={i * 60}>
                <article id={t.id} className="panel scroll-mt-24 p-7 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-5">
                    <div className="flex items-start gap-4">
                      <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand-400/10 text-sand-300">
                        <t.icon size={24} />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-fog-100">{t.title}</h3>
                        <p className="mt-1 text-sm text-fog-500">Prepares you for: {t.roles}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="chip !border-sand-400/25 !text-sand-300">{t.duration}</span>
                      <span className="chip">{t.format}</span>
                    </div>
                  </div>
                  <ul className="mt-7 grid gap-x-8 gap-y-2.5 border-t border-fog-100/10 pt-6 sm:grid-cols-2">
                    {t.modules.map((m) => (
                      <li key={m} className="flex items-start gap-2.5 text-sm text-fog-300">
                        <Check size={15} className="mt-0.5 shrink-0 text-sand-400" />
                        {m}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-fog-100/10 pt-5">
                    <span className="font-mono text-xs uppercase tracking-widest text-fog-500">Certs:</span>
                    {t.certs.map((c) => (
                      <CertChip key={c} code={c} className="px-3 py-1" />
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Quiz />

      {/* career services */}
      <section id="career" className="scroll-mt-24 py-16 sm:py-24">
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-4 text-sand-400">Beyond the curriculum</p>
            <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Career services, included in every track.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {careerServices.map((s, i) => (
              <Reveal key={s.title} delay={i * 80} className="h-full">
                <div className="flex h-full items-start gap-4 rounded-2xl border border-fog-100/10 p-5">
                  <s.icon size={20} className="mt-0.5 shrink-0 text-sand-300" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-fog-100">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-fog-500">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10">
            <div className="panel p-7">
              <p className="eyebrow text-sand-400">Certifications we hold — and teach toward</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {certs.map((c) => (
                  <CertChip key={c} code={c} className="px-3.5 py-1.5" />
                ))}
              </div>
              <p className="mt-4 text-xs text-fog-500">
                Each badge links to the official certification page, so you can verify exam content and
                pricing at the source.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* student FAQ */}
      <section className="border-y border-fog-100/5 bg-harbor-950/50 py-16 sm:py-24">
        <div className="shell">
          <Reveal>
            <p className="eyebrow mb-4 text-sand-400">Student questions</p>
            <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Asked on almost every intro call.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-10">
              <Faq items={studentFaq} accent="sand" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24">
        <div className="shell">
          <Reveal>
            <div className="panel border-glow flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-2xl font-semibold text-fog-100">Ready when you are.</h2>
                <p className="mt-1.5 max-w-xl text-sm text-fog-500">
                  The intro call is free, takes 20 minutes, and ends with a plan — whether or not you
                  train with us.
                </p>
              </div>
              <Link
                to="/#contact"
                className="btn-primary shrink-0 !bg-sand-400 !shadow-sand-400/25 hover:!bg-sand-300"
              >
                Book your free intro call <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

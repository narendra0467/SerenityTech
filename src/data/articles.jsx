/* Starter articles for /insights — review facts and voice before launch. */

const P = (props) => <p className="mt-5 leading-relaxed text-fog-300" {...props} />
const H2 = (props) => (
  <h2 className="font-display mt-10 text-2xl font-semibold tracking-tight text-fog-100" {...props} />
)
const UL = (props) => (
  <ul
    className="mt-5 list-disc space-y-2 pl-5 leading-relaxed text-fog-300 marker:text-tide-400"
    {...props}
  />
)
const Note = (props) => (
  <p
    className="mt-6 rounded-xl border border-tide-400/20 bg-tide-400/5 px-5 py-4 text-sm leading-relaxed text-fog-300"
    {...props}
  />
)

export const articles = [
  {
    slug: 'azure-landing-zone-mistakes',
    scene: 'services',
    title: 'Seven Azure landing zone mistakes we keep fixing',
    tag: 'Cloud',
    date: 'October 2026',
    readTime: '6 min read',
    excerpt:
      'The same seven decisions sink Azure estates over and over. Here’s what they look like at month one — and what they cost at month twelve.',
    cta: {
      text: 'Want your estate checked against all seven?',
      label: 'Book a Well-Architected Review',
      to: '/services#offers',
    },
    body: (
      <>
        <P>
          Most of the Azure problems we get hired to fix were not caused by an outage, a bad vendor, or
          a rogue engineer. They were decided — quietly, by default — in the first month of the cloud
          journey. Here are the seven we see most, roughly in the order they happen.
        </P>
        <H2>1. One subscription for everything</H2>
        <P>
          Dev, test, and production side by side in a single subscription, with no management group
          hierarchy above it. It feels simpler. Then policies, access, and billing all share one blast
          radius, and untangling it at month twelve means moving live resources. Splitting by workload
          and environment is an afternoon of work at month one.
        </P>
        <H2>2. The giant flat VNet</H2>
        <P>
          Everything in one network, peered ad hoc as new things appear. The day you need to insert a
          firewall or inspect traffic between tiers, you discover you can&apos;t — not without
          re-addressing. A hub-spoke design costs almost nothing extra on day one, even when the hub is
          nearly empty.
        </P>
        <H2>3. &ldquo;We&apos;ll add Azure Policy later&rdquo;</H2>
        <P>
          Later never comes, and drift accumulates daily. You don&apos;t need fifty policies to start —
          you need five: deny public IPs where they don&apos;t belong, require tags, restrict regions,
          enforce encryption, and audit the rest. Guardrails are cheap; cleanup is not.
        </P>
        <H2>4. Owner rights for everyone</H2>
        <P>
          Handing out Owner at the subscription level because access requests are annoying. Least
          privilege plus just-in-time elevation (PIM) breaks far fewer things than teams fear, and it
          turns your access story from a liability into an audit answer.
        </P>
        <H2>5. No tagging standard</H2>
        <P>
          Without enforced owner, environment, and cost-centre tags, the monthly bill becomes a single
          unexplainable number. Tagging standards only work when policy enforces them — a wiki page is
          not a standard, it&apos;s a wish.
        </P>
        <H2>6. ClickOps production</H2>
        <P>
          Infrastructure built by hand in the portal can&apos;t be reviewed, reproduced, or recovered.
          Infrastructure as Code from the very first resource group — even on a one-person team — is
          the difference between &ldquo;redeploy&rdquo; and &ldquo;reconstruct from memory.&rdquo;
        </P>
        <H2>7. DNS as an afterthought</H2>
        <P>
          Private endpoints, hybrid name resolution, conditional forwarders — none of it is glamorous,
          and all of it is on fire during the first migration wave if nobody planned it. Decide how
          names resolve between on-prem and cloud before anything moves, not during the outage.
        </P>
        <Note>
          The pattern across all seven: each is a two-week fix early and a six-month project late. If
          you recognized your estate in more than two of them, it&apos;s worth a structured look.
        </Note>
      </>
    ),
  },
  {
    slug: 'azure-data-certs-after-dp-203',
    scene: 'academy',
    title: 'The Azure data engineer cert path after DP-203',
    tag: 'Careers',
    date: 'September 2026',
    readTime: '5 min read',
    excerpt:
      'DP-203 retired in 2025 and took a lot of study plans with it. Here’s the Fabric-era path we now recommend to data engineering students.',
    cta: {
      text: 'Our Data Engineer track covers this exact path — SQL to Spark to DP-700.',
      label: 'See the Data Engineer track',
      to: '/academy',
    },
    body: (
      <>
        <P>
          For years, DP-203 (Azure Data Engineer Associate) was <em>the</em> Azure data certification
          — the default line on job postings and the anchor of every study plan. Microsoft retired it
          in 2025 as data engineering moved into Microsoft Fabric. A year and a half later, plenty of
          blog posts, course catalogs, and job descriptions still haven&apos;t caught up. Here&apos;s
          the current reality.
        </P>
        <H2>What replaced it</H2>
        <P>
          Two Fabric-era certifications split the old territory. DP-600 (Fabric Analytics Engineer)
          covers semantic models, warehouses, and the analytics side that borders Power BI. DP-700
          (Fabric Data Engineer) covers ingestion, Spark, and real-time pipelines — it&apos;s the
          spiritual successor to DP-203 and the one most &ldquo;data engineer&rdquo; roles map to.
        </P>
        <H2>Which one should you take?</H2>
        <UL>
          <li>
            You want to <strong>build pipelines</strong> — ingestion, transformation, orchestration:
            start with <strong>DP-700</strong>.
          </li>
          <li>
            Your work leans <strong>analytics and BI</strong> — models, warehouses, reporting:
            <strong> DP-600</strong> fits better.
          </li>
          <li>
            Many working data engineers end up with both. If that&apos;s you, DP-700 first — it&apos;s
            the harder one to self-study and the stronger hiring signal.
          </li>
        </UL>
        <H2>Where Databricks fits</H2>
        <P>
          Databricks certifications are platform-agnostic Spark credentials, and they carry serious
          weight — especially outside Microsoft-centric shops. The Databricks Data Engineer Associate
          pairs naturally with DP-700: one proves you know the engine, the other proves you can run it
          inside the Azure ecosystem.
        </P>
        <H2>The path we recommend to career changers</H2>
        <UL>
          <li>SQL and Python until you can build without a tutorial open — this is the real gate.</li>
          <li>DP-700, with hands-on Fabric and Spark labs, not just practice exams.</li>
          <li>Databricks Data Engineer Associate.</li>
          <li>
            Then specialize: streaming, DP-600 for the analytics side, or AWS&apos;s DEA-C01 for a
            second cloud.
          </li>
        </UL>
        <H2>One more thing about job postings</H2>
        <P>
          You will still see DP-203 listed as a requirement. Recruiters lag certification changes by
          years. Read it as &ldquo;Azure data engineering skills,&rdquo; apply anyway, and mention the
          retirement in the interview — knowing the current landscape is itself a signal.
        </P>
      </>
    ),
  },
  {
    slug: 'help-desk-to-cloud-engineer',
    scene: 'process',
    title: 'Help desk to cloud engineer: a realistic 9-month roadmap',
    tag: 'Careers',
    date: 'October 2026',
    readTime: '7 min read',
    excerpt:
      'No bootcamp hype: the month-by-month plan we give mentees moving from IT support into cloud roles — including the two places where most people stall.',
    cta: {
      text: 'Want this roadmap personalized to where you are?',
      label: 'Book a free career consult',
      to: '/contact',
    },
    body: (
      <>
        <P>
          This is the question we get more than any other, so here is the actual plan we give mentees —
          with the honest parts left in. First, the good news: a support background is an advantage,
          not a liability. You already troubleshoot under pressure, work tickets with real users, and
          know how businesses actually break. What&apos;s missing is cloud depth and public proof of
          it. Nine months of consistent effort covers both.
        </P>
        <H2>Months 1–2: fundamentals</H2>
        <P>
          Networking basics first — subnetting, DNS, routing, firewalls. It&apos;s the layer most
          self-taught cloud learners skip and the one interviews expose fastest. Then AZ-900, used as a
          structure for learning the cloud landscape, not as a goal in itself.
        </P>
        <H2>Months 3–5: AZ-104, and actually building</H2>
        <P>
          The administrator certification matters, but the building matters more. Deploy real things:
          a VM you harden, a VNet with real segmentation, storage with lifecycle rules, monitoring
          with alerts that fire. Free tiers plus a small monthly budget cover all of it. Document
          everything you build as you go.
        </P>
        <Note>
          Stall #1 lives here: collecting certifications without building anything. A cert gets you the
          interview. The stories about what you built are what pass it.
        </Note>
        <H2>Months 6–7: Infrastructure as Code and one real project</H2>
        <P>
          Learn Terraform and Git, then build one portfolio project properly: a three-tier application,
          deployed entirely from code, with a CI/CD pipeline, monitoring, and a written README that
          explains your decisions. One project at this standard beats three more certifications.
        </P>
        <H2>Months 8–9: the job motion</H2>
        <P>
          Rewrite the resume around projects and outcomes, not duties. Target roles where support
          experience reads as a strength: cloud support engineer, junior cloud engineer, cloud
          operations. Apply in focused batches, not spray-and-pray, and do mock interviews weekly —
          out loud, with another human.
        </P>
        <Note>
          Stall #2: applying with a duties resume (&ldquo;responsible for password resets&rdquo;)
          instead of an evidence resume (&ldquo;built and documented a monitored three-tier deployment
          from code&rdquo;). Same person, completely different response rate.
        </Note>
        <H2>Honest expectations</H2>
        <P>
          The first cloud role is a step, not the destination — titles and pay vary widely by market.
          Six to eight focused hours a week, every week, beats weekend binges. Nine months is realistic
          with consistency; faster is possible with mentorship, slower is fine alone. Both get there.
        </P>
      </>
    ),
  },
]

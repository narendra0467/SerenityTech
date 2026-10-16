const tech = [
  'Azure',
  'AWS',
  'Databricks',
  'Microsoft Fabric',
  'Snowflake',
  'Terraform',
  'Kubernetes',
  'Docker',
  'Apache Spark',
  'Kafka',
  'dbt',
  'Airflow',
  'PostgreSQL',
  'Power BI',
  'Cisco',
  'Entra ID',
  'GitHub Actions',
  'Azure DevOps',
]

export default function TechMarquee() {
  return (
    <div className="relative border-y border-fog-100/5 py-6" aria-label="Technologies we work with">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-harbor-900 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-harbor-900 to-transparent" />
      <div className="overflow-hidden">
        <div className="marquee-track flex w-max items-center gap-12">
          {[...tech, ...tech].map((t, i) => (
            <span key={`${t}-${i}`} className="shrink-0 font-mono text-sm text-fog-500">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

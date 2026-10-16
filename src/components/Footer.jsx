import { Logo } from './Navbar.jsx'

const columns = [
  {
    title: 'Services',
    links: [
      { href: '#services', label: 'Cloud consulting' },
      { href: '#services', label: 'Data engineering' },
      { href: '#services', label: 'Networking & infrastructure' },
    ],
  },
  {
    title: 'Academy',
    links: [
      { href: '#academy', label: 'Training tracks' },
      { href: '#academy', label: 'Career services' },
      { href: '#contact', label: 'Free intro call' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '#about', label: 'About us' },
      { href: '#process', label: 'How we work' },
      { href: '#contact', label: 'Contact' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-fog-100/10 bg-harbor-950/60">
      <div className="shell py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-fog-500">
              Cloud consulting, data engineering, and training — by senior engineers who do this for a
              living.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="eyebrow text-fog-500">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} className="text-sm text-fog-300 transition hover:text-tide-300">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-fog-100/10 pt-6 text-xs text-fog-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 SerenityTech Inc. All rights reserved.</p>
          <p className="font-mono">serenitytech.ca</p>
        </div>
      </div>
    </footer>
  )
}

import { ChevronDown } from 'lucide-react'

const ACCENTS = { tide: 'text-tide-400', sand: 'text-sand-400' }

export default function Faq({ items, accent = 'tide' }) {
  return (
    <div className="divide-y divide-fog-100/10 overflow-hidden rounded-2xl border border-fog-100/10 bg-harbor-800/40">
      {items.map((it) => (
        <details key={it.q} className="group px-6 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-fog-100 [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <ChevronDown
              size={18}
              className={`shrink-0 transition-transform duration-300 group-open:rotate-180 ${ACCENTS[accent]}`}
            />
          </summary>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-fog-500">{it.a}</p>
        </details>
      ))}
    </div>
  )
}

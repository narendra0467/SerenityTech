import { Mail, MapPin, Clock, Send } from 'lucide-react'
import Reveal from './Reveal.jsx'
import Scene3D from './three/Scene3D.jsx'

const CONTACT_EMAIL = 'hello@serenitytech.ca' // TODO: replace with the real inbox

/* The page headline and lead are in pages/ContactPage.jsx (PageHeader) — this
   section only carries a small label heading. `aside` is optional extra content
   rendered under the contact details. */
export default function Contact({ aside = null }) {
  const handleSubmit = (e) => {
    e.preventDefault()
    const data = new FormData(e.target)
    const subject = encodeURIComponent(`[serenitytech.ca] ${data.get('interest')} — ${data.get('name')}`)
    const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')} (${data.get('email')})`)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" className="scroll-mt-24 pt-10 pb-16 sm:pt-14 sm:pb-20">
      <div className="shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        {/* the form leads on small screens; the details follow it */}
        <Reveal className="relative order-2 lg:order-1">
          {/* section accent in the free space right of the short contact lines */}
          <div className="absolute -top-8 right-0 h-24 w-24 max-[359px]:h-20 max-[359px]:w-20 sm:-top-6 sm:h-36 sm:w-36 lg:-top-9 lg:h-28 lg:w-28 xl:h-32 xl:w-32">
            <Scene3D scene="hero" compact />
          </div>
          <h2 className="eyebrow text-tide-400">Reach us directly</h2>
          <ul className="mt-6 space-y-4 text-sm">
            <li className="flex items-center gap-3 text-fog-300">
              <Mail size={17} className="shrink-0 text-tide-400" />
              <span className="select-all font-mono">{CONTACT_EMAIL}</span>
            </li>
            <li className="flex items-center gap-3 text-fog-300">
              <MapPin size={17} className="shrink-0 text-tide-400" />
              Based in Canada · working across North America
            </li>
            <li className="flex items-center gap-3 text-fog-300">
              <Clock size={17} className="shrink-0 text-tide-400" />
              We reply within one business day
            </li>
          </ul>
          {aside}
        </Reveal>

        <Reveal className="order-1 lg:order-2">
          <form onSubmit={handleSubmit} className="panel border-glow grid gap-5 p-7 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-fog-300">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  autoComplete="name"
                  className="w-full rounded-xl border border-fog-100/15 bg-harbor-900/80 px-4 py-2.5 text-sm text-fog-100 placeholder:text-fog-500/60 focus:border-tide-400 focus:outline-none"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-fog-300">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-fog-100/15 bg-harbor-900/80 px-4 py-2.5 text-sm text-fog-100 placeholder:text-fog-500/60 focus:border-tide-400 focus:outline-none"
                  placeholder="you@company.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor="interest" className="mb-1.5 block text-sm font-medium text-fog-300">
                I&apos;m interested in
              </label>
              <select
                id="interest"
                name="interest"
                className="w-full rounded-xl border border-fog-100/15 bg-harbor-900/80 px-4 py-2.5 text-sm text-fog-100 focus:border-tide-400 focus:outline-none"
              >
                <option>Cloud consulting</option>
                <option>Data engineering</option>
                <option>Networking &amp; infrastructure</option>
                <option>Academy — training &amp; mentorship</option>
                <option>Something else</option>
              </select>
            </div>
            <div>
              <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-fog-300">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                required
                className="w-full resize-y rounded-xl border border-fog-100/15 bg-harbor-900/80 px-4 py-2.5 text-sm text-fog-100 placeholder:text-fog-500/60 focus:border-tide-400 focus:outline-none"
                placeholder="Tell us a little about your project or your career goals…"
              />
            </div>
            <button type="submit" className="btn-primary justify-center">
              Send message <Send size={15} />
            </button>
            <p className="text-center text-xs text-fog-500">
              This opens your email app — or write to us directly at {CONTACT_EMAIL}.
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

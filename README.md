# SerenityTech — serenitytech.ca

Marketing site for **SerenityTech Inc.** — a Canadian consultancy offering cloud consulting
(Azure & AWS), data engineering, networking/hybrid infrastructure, and the **SerenityTech
Academy** (instructor-led training, certification guidance, career roadmaps, 1:1 resume
reviews, mock interviews, and mentorship).

## Stack

- [Vite](https://vite.dev) + React 19
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- three.js + @react-three/fiber (3D network globe in the hero, lazy-loaded)
- react-router (pages: `/`, `/academy`, `/insights`, `/insights/:slug`)
- lucide-react icons
- Fonts: Bricolage Grotesque (display), Figtree (body), IBM Plex Mono (code/labels)

Single-page site, no backend. The contact form opens the visitor's email app
(`mailto:`) until a form backend is wired up.

## Develop

```bash
npm install
npm run dev            # local dev server with hot reload
npm run build          # production build → dist/ (base '/', BrowserRouter)
npm run build:preview  # preview build → dist-preview/ (relative base, MemoryRouter — for the claude.ai preview artifact only)
npm run preview        # serve the production build locally
```

SPA routing fallback is preconfigured for deep links like `/academy`:
`public/_redirects` (Netlify), `public/staticwebapp.config.json` (Azure Static Web
Apps); Cloudflare Pages falls back to `index.html` automatically.

## Deploy (pointing serenitytech.ca at it)

The build output in `dist/` is plain static files — any static host works. Three good options:

### Option A — Cloudflare Pages (recommended: free, fast, easiest DNS)
1. Push this repo to GitHub.
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Build command `npm run build`, output directory `dist`.
4. **Custom domains → add `serenitytech.ca`** (and `www.serenitytech.ca`). If the domain's
   DNS is moved to Cloudflare, the records are created automatically; otherwise add the
   CNAME it shows you at your registrar.

### Option B — Azure Static Web Apps (fits the "we're Azure consultants" story)
1. Push to GitHub.
2. Azure Portal → **Create → Static Web App** → connect the repo (Free tier is fine).
   App location `/`, output location `dist`. Azure adds a GitHub Actions workflow that
   deploys on every push.
3. **Custom domains → add `serenitytech.ca`** and follow the TXT/CNAME validation steps
   at your registrar.

### Option C — Netlify / Vercel
Import the repo, build command `npm run build`, output `dist`, then add the custom domain.

## Before launch checklist

- [ ] Replace the placeholder email `hello@serenitytech.ca` (one constant at the top of
      `src/components/Contact.jsx`) with the real inbox, and create that mailbox.
- [ ] Optional: replace the `mailto:` form with a real backend (Formspree, Web3Forms, or an
      Azure Function) so submissions work without an email client.
- [ ] Add real team bios / LinkedIn links to the About section.
- [ ] Add an Open Graph image (`og:image` in `index.html`) for link previews.
- [ ] Add analytics if wanted (Plausible/Umami are lightweight options).
- [ ] Review all copy — services, Academy tracks, and cert paths — for accuracy.

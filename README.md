# SerenityTech — serenitytech.ca

Marketing site for **SerenityTech Inc.** — a Canadian consultancy offering cloud consulting
(Azure & AWS), data engineering, networking/hybrid infrastructure, and the **SerenityTech
Academy** (instructor-led training, certification guidance, career roadmaps, 1:1 resume
reviews, mock interviews, and mentorship).

## Stack

- [Vite](https://vite.dev) + React 19
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- three.js + @react-three/fiber (3D network globe in the hero, lazy-loaded)
- react-router (client-side routing — see **Pages** below)
- lucide-react icons
- Fonts: Bricolage Grotesque (display), Figtree (body), IBM Plex Mono (code/labels)

Multi-page site (a single-page app with client-side routes), no backend. The contact
form opens the visitor's email app (`mailto:`) until a form backend is wired up.

## Pages

The home page is a landing page: it sells at a glance and links out. The detail lives
on its own page.

| Route | Page file (`src/pages/`) | What's on it |
| --- | --- | --- |
| `/` | `Home.jsx` | Landing page with buttons/cards into the pages below |
| `/services` | `ServicesPage.jsx` | Services, expertise, process, engagement models, fixed-scope offers |
| `/results` | `ResultsPage.jsx` | Engagement snapshots (case studies) |
| `/cost-clinic` | `CostClinicPage.jsx` | Cloud cost optimization + the Defender calculator |
| `/academy` | `AcademyPage.jsx` | Training tracks, track quiz, career services |
| `/insights` | `InsightsPage.jsx` | Article index |
| `/insights/:slug` | `ArticlePage.jsx` | One article (content in `src/data/articles.jsx`) |
| `/about` | `AboutPage.jsx` | About + consulting FAQ |
| `/contact` | `ContactPage.jsx` | Contact form |
| anything else | `NotFound.jsx` | 404 with links back to `/` and `/contact` |

In-page anchors that still work as deep links: `/services#expertise`,
`/services#process`, `/services#engagement`, `/services#offers`, `/about#faq`,
`/academy#quiz`, `/academy#career`, and one per Academy track —
`/academy#track-azure`, `#track-aws`, `#track-network`, `#track-data` (the track quiz
links to these).

Routing is wired in `src/App.jsx`:

- `ScrollManager` jumps to the top on every page change, scrolls to a `#hash` target
  once it has rendered, and restores the scroll position on Back/Forward and on reload
  (it turns the browser's own scroll restoration off and tracks positions itself, so
  every browser behaves the same). After a link is followed it also moves keyboard
  focus to the `#hash` target, or to `<main id="main">`, so keyboard and screen-reader
  users start at the new content. A "Skip to content" button is the first tab stop.
- `ErrorBoundary` (`src/components/ErrorBoundary.jsx`) wraps the routes and the hero's
  3D globe: if a page throws, or WebGL / the globe chunk is unavailable, the visitor
  gets a fallback with the navbar and footer intact instead of a blank page.
- `LegacyAnchorRedirect` forwards the old one-page anchors to their new pages
  (`/#services` → `/services`, `/#offers` → `/services#offers`, `/#results` → `/results`,
  `/#cost` → `/cost-clinic`, `/#about` → `/about`, `/#faq` → `/about#faq`,
  `/#contact` → `/contact`, …), so old bookmarks and shared links keep working.
- Link between pages with react-router's `<Link>` / `<NavLink>`, never `<a href="#…">` —
  the preview build runs on `MemoryRouter`, where plain hash links don't navigate.

To add a page: create it in `src/pages/`, add a `<Route>` in `src/App.jsx`, and add it
to `pageLinks` in `src/data/nav.js` (the navbar, the hero's page shortcuts and the 404
page all read that list) and to the footer columns in `src/components/Footer.jsx`.

## Where the content lives

Each page file in `src/pages/` holds that page's headline and lead (passed to
`PageHeader`) and its "keep exploring" cards (`PageNav`). The sections under the
headline are the components in `src/components/`. Figures and lists that appear on
more than one page are kept once, in `src/data/`:

| File (`src/data/`) | What it holds | Shown on |
| --- | --- | --- |
| `caseStudies.js` | Engagement snapshots and their figures (**still drafts** — see the checklist) | `/results`; home hero KPI cards; home Results card |
| `costClinic.js` | The Defender for Cloud story figures ($240K, 80%, 1 afternoon) | `/cost-clinic`; `/results` summary; home hero KPI card; home Cost Clinic card |
| `process.js` | The four delivery steps | `/services#process`; home "How we work" strip |
| `stats.js` | At-a-glance figures (10+ yrs, 2 clouds, 3 crafts, 1:1) | home hero; `/about` |
| `faq.js` | Consulting FAQ | `/about#faq` |
| `articles.jsx` | Insights articles | `/insights`, `/insights/:slug`; home Insights card |
| `nav.js` | The list of top-level pages | navbar; home hero shortcuts; 404 page |

The landing page (`/`) is `src/components/Hero.jsx` plus the sections in
`src/components/home/`: `ExploreHub.jsx` (the six destination cards, each a
`BentoCard.jsx`), `HowWeWork.jsx` and `ClosingCta.jsx`. The short copy on the hub cards
is condensed from the detail pages; the comment at the top of `ExploreHub.jsx` says
which lines must stay in step with which page. Academy tracks and cert paths live in
`src/pages/AcademyPage.jsx` and are repeated in `src/components/Quiz.jsx` and the home
Academy card.

## Develop

```bash
npm install
npm run dev            # local dev server with hot reload
npm run build          # production build → dist/ (base '/', BrowserRouter)
npm run build:preview  # preview build → dist-preview/ (relative base, MemoryRouter — for the claude.ai preview artifact only)
npm run preview        # serve the production build locally
```

SPA routing fallback is preconfigured for deep links like `/services` or `/academy`
(every route is served `index.html`, so new routes need no hosting changes):
`public/_redirects` (Netlify), `public/staticwebapp.config.json` (Azure Static Web
Apps); Cloudflare Pages falls back to `index.html` automatically. Any other host needs
its own rewrite of unknown paths to `/index.html` — without it, a reload or a shared
link to `/services`, `/results`, `/contact`, … returns that host's 404.

## Deploy (pointing serenitytech.ca at it)

The build output in `dist/` is plain static files — any static host that can serve
`index.html` for unknown paths works. Three options that are already configured:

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

### Option C — Netlify
Import the repo, build command `npm run build`, output `dist`, then add the custom domain.
(`public/_redirects` is copied into `dist/` and provides the routing fallback.)

Vercel is not set up: it does not fall back to `index.html` for a Vite build on its own,
so deep links would 404. To use it, add a `vercel.json` at the repo root with
`{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }` first.

## Before launch checklist

- [ ] Replace the draft engagement figures in `src/data/caseStudies.js` — the file itself
      marks them as representative drafts. They are the headline proof on the site:
      `/results`, the KPI cards around the home hero globe (99.99%, 100s) and the home
      Results card (99.99%, 120+, day → min). Use real, approved numbers, and confirm
      the Defender figures in `src/data/costClinic.js` ($240K, 80%, 1 afternoon).
- [ ] Replace the placeholder email `hello@serenitytech.ca` (one constant at the top of
      `src/components/Contact.jsx`) with the real inbox, and create that mailbox.
- [ ] Optional: replace the `mailto:` form with a real backend (Formspree, Web3Forms, or an
      Azure Function) so submissions work without an email client.
- [ ] Add real team bios / LinkedIn links to the About page (`/about`).
- [ ] Add an Open Graph image (`og:image` in `index.html`) for link previews.
- [ ] Add analytics if wanted (Plausible/Umami are lightweight options).
- [ ] Review all copy — services, Academy tracks, and cert paths — for accuracy.

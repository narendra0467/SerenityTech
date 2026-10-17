import { useEffect } from 'react'
import { BrowserRouter, MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import Home from './pages/Home.jsx'
import AcademyPage from './pages/AcademyPage.jsx'
import InsightsPage from './pages/InsightsPage.jsx'
import ArticlePage from './pages/ArticlePage.jsx'

// The preview build runs inside an iframe where the URL bar can't change;
// MemoryRouter keeps navigation working there. Real hosting uses clean URLs.
const Router = import.meta.env.MODE === 'preview' ? MemoryRouter : BrowserRouter

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    requestAnimationFrame(() => {
      if (hash) {
        const el = document.querySelector(hash)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
          return
        }
      }
      window.scrollTo({ top: 0 })
    })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <Router>
      <ScrollManager />
      <div id="top" className="relative overflow-x-clip">
        <ScrollProgress />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/academy" element={<AcademyPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/insights/:slug" element={<ArticlePage />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

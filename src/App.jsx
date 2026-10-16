import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import TechMarquee from './components/TechMarquee.jsx'
import Services from './components/Services.jsx'
import Expertise from './components/Expertise.jsx'
import Process from './components/Process.jsx'
import Engagement from './components/Engagement.jsx'
import Academy from './components/Academy.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <div id="top" className="relative overflow-x-clip">
      <Navbar />
      <main>
        <Hero />
        <TechMarquee />
        <Services />
        <Expertise />
        <Process />
        <Engagement />
        <Academy />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

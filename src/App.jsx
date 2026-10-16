import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Services from './components/Services.jsx'
import Process from './components/Process.jsx'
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
        <Services />
        <Process />
        <Academy />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

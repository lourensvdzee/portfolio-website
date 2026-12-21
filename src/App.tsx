import Hero from './sections/Hero'
import About from './sections/About'
import Projects from './sections/Projects'
import Background from './sections/Background'
import Contact from './sections/Contact'
import Footer from './sections/Footer'

export default function App() {
  return (
    <>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-action focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <main>
        <Hero />
        <About />
        <Projects />
        <Background />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

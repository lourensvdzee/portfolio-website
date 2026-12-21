import { Download } from 'lucide-react'

export default function About() {
  return (
    <section id="about" className="section bg-paper" aria-labelledby="about-title">
      <div className="wrap grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-20">
        <img
          src="/portrait.webp"
          alt="Lourens van der Zee"
          width={900}
          height={900}
          loading="lazy"
          className="mx-auto aspect-square w-full max-w-sm rounded-2xl object-cover md:max-w-none"
        />
        <div>
          <h2 id="about-title" className="heading">
            Product Owner, open to new work
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed sm:text-xl">
            I have 14 years in product, digital health and e&#8209;commerce. I'm comfortable from the
            first customer conversation to the live release, and I work hands-on with AI.
          </p>
          <p className="mt-4 max-w-xl leading-relaxed text-slate">
            Based in Berlin and open to relocating, also abroad. Happy to discuss what works. I
            speak Dutch, English and German.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a
            href="/cv-lourens-van-der-zee.pdf"
            download
            className="button"
            onClick={() => window.umami?.track('cv-download')}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download CV
          </a>
            <a href="#contact" className="text-link">
              Get in touch
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

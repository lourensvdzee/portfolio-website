const projects = [
  {
    name: 'Levama',
    image: '/levama.webp',
    width: 1332,
    height: 818,
    alt: 'Levama landing page with a phone showing a chat with the AI companion',
    text: 'My most recent chapter. I built the brand, go-to-market and outreach from scratch for an AI therapy companion.',
    link: { href: 'https://levama.ai', label: 'Visit Levama.ai' },
  },
  {
    name: 'VMDb',
    image: '/vmdb.webp',
    width: 1332,
    height: 751,
    alt: 'VMDb.me home page with a search field for meat alternatives',
    text: 'A review platform for meat substitutes that I first built with a remote team, then rebuilt myself with Claude: new database, user accounts, search, barcode scanning and an admin area.',
    link: { href: 'https://vmdb.me', label: 'Visit VMDb.me' },
  },
]

export default function Projects() {
  return (
    <section id="projects" className="section bg-white" aria-labelledby="projects-title">
      <div className="wrap">
        <h2 id="projects-title" className="heading">
          Projects
        </h2>
        <div className="mt-14 grid gap-16 lg:grid-cols-2 lg:gap-12">
          {projects.map((project) => (
            <article key={project.name}>
              <img
                src={project.image}
                alt={project.alt}
                width={project.width}
                height={project.height}
                loading="lazy"
                className="aspect-[16/10] w-full rounded-xl border border-line object-cover object-top"
              />
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{project.name}</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-slate">{project.text}</p>
              <a
                href={project.link.href}
                data-umami-event={`${project.name.toLowerCase()}-click`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link mt-4 inline-block"
              >
                {project.link.label}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const entries = [
  {
    company: 'Levama',
    role: 'Founder',
    period: '2026',
    text: 'Built the brand, go-to-market and outreach from scratch for an AI therapy companion. Validated about 80 target companies.',
  },
  {
    company: 'DocMorris',
    role: 'Product Owner, Checkout',
    period: '2023 to 2025',
    text: 'Launched Klarna, Riverty and pay by invoice at an online pharmacy, from first idea to release. Initiated the merger of the App and Web teams into one squad.',
  },
  {
    company: 'Freelance',
    role: 'Online marketing',
    period: '2019 to 2023',
    text: "Ran six-figure campaigns for Auto1, DefShop and Stagelink. Automated DefShop's campaigns, cutting the workload from 4 FTE to 1.",
  },
  {
    company: 'bGenius',
    role: 'Product Owner',
    period: '2011 to 2018',
    text: 'Product lead for an SEO/SEA beta feature that showed a potential 5 to 10% saving on Google Ads. Worked with clients such as TUI, Booking.com and Adidas.',
  },
]

export default function Background() {
  return (
    <section id="background" className="section bg-paper" aria-labelledby="background-title">
      <div className="wrap">
        <h2 id="background-title" className="heading">
          Background
        </h2>
        <ul className="mt-12 border-t border-line">
          {entries.map((entry) => (
            <li
              key={entry.company}
              className="grid gap-3 border-b border-line py-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-12"
            >
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{entry.company}</h3>
                <p className="mt-1 text-slate">{entry.role}</p>
                <p className="text-sm text-slate">{entry.period}</p>
              </div>
              <p className="max-w-2xl text-lg leading-relaxed">{entry.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

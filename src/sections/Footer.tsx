import IconRow from '../components/IconRow'

export default function Footer() {
  return (
    <footer className="bg-navy py-14 text-mist">
      <div className="wrap flex flex-col items-center gap-6 text-center">
        <IconRow />
        <p>Lourens van der Zee, Product Owner in Berlin</p>
        <nav className="flex gap-6 text-sm text-mist/65" aria-label="Legal">
          <a href="/impressum.html" className="hover:text-mist">
            Impressum
          </a>
          <a href="/datenschutz.html" className="hover:text-mist">
            Datenschutz
          </a>
        </nav>
      </div>
    </footer>
  )
}

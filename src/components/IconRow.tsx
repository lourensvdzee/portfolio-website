import type { MouseEvent, SyntheticEvent } from 'react'
import { Github, Linkedin, Mail } from 'lucide-react'
import { email } from '../lib/email'

/** Fill in the real address only once someone is about to use the link. */
function reveal(e: SyntheticEvent<HTMLAnchorElement>) {
  e.currentTarget.href = `mailto:${email()}`
}

function open(e: MouseEvent<HTMLAnchorElement>) {
  reveal(e)
  window.umami?.track('email-click')
}

export default function IconRow({ className = '' }: { className?: string }) {
  return (
    <ul className={`flex gap-3 ${className}`}>
      <li>
        <a
          className="icon-link"
          href="https://www.linkedin.com/in/lourens-van-der-zee/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          data-umami-event="linkedin-click"
          title="LinkedIn"
        >
          <Linkedin aria-hidden="true" />
        </a>
      </li>
      <li>
        <a
          className="icon-link"
          href="https://github.com/lourensvdzee/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          data-umami-event="github-click"
          title="GitHub"
        >
          <Github aria-hidden="true" />
        </a>
      </li>
      <li>
        <a
          className="icon-link"
          href="#email"
          onClick={open}
          onPointerEnter={reveal}
          onFocus={reveal}
          onTouchStart={reveal}
          onContextMenu={reveal}
          aria-label="Email"
          title="Email"
        >
          <Mail aria-hidden="true" />
        </a>
      </li>
    </ul>
  )
}

import { useState, type FormEvent } from 'react'
import { email } from '../lib/email'

const BOOKING_URL = 'https://cal.com/lourensvanderzee/20min'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle')
  const address = email()

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setStatus('sending')
    try {
      const response = await fetch('https://formspree.io/f/mlgwwkvq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error(`Formspree answered ${response.status}`)
      window.umami?.track('contact-form-submit')
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section id="contact" className="section bg-white" aria-labelledby="contact-title">
      <div className="wrap grid gap-14 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] md:gap-20">
        <div>
          <h2 id="contact-title" className="heading">
            Get in touch
          </h2>
          <p className="mt-6 text-lg leading-relaxed">
            Have a project or a role in mind? Book a short call or send me a message.
          </p>
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="button mt-8"
            onClick={() => window.umami?.track('cal-click')}
          >
            Book a 20-min call
          </a>
          <dl className="mt-10 space-y-5">
            <div>
              <dt className="text-sm text-slate">Email</dt>
              <dd>
                <a
                  href={`mailto:${address}`}
                  className="text-link break-all"
                  onClick={() => window.umami?.track('email-click')}
                >
                  {address}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-slate">Phone</dt>
              <dd>
                <a
                  href="tel:+4915251416379"
                  className="text-link"
                  onClick={() => window.umami?.track('phone-click')}
                >
                  +49 152 514 163 79
                </a>
              </dd>
            </div>
          </dl>
        </div>

        {status === 'sent' ? (
          <p role="status" className="self-start rounded-xl bg-paper p-8 text-lg">
            Message sent. I'll get back to you by email.
          </p>
        ) : (
          <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
            <label>
              Name
              <input className="field" name="name" autoComplete="name" required />
            </label>
            <label>
              Email
              <input className="field" name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Phone (optional)
              <input className="field" name="phone" type="tel" autoComplete="tel" />
            </label>
            <label>
              Company (optional)
              <input className="field" name="company" autoComplete="organization" />
            </label>
            <label className="sm:col-span-2">
              Message
              <textarea className="field" name="message" rows={5} required />
            </label>
            {/* Spam trap: people never see this, bots fill it in. */}
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" />
            <p className="text-sm text-slate sm:col-span-2">
              Your details are only used to reply. See the{' '}
              <a href="/datenschutz.html" className="underline">
                privacy policy
              </a>
              .
            </p>
            {status === 'failed' && (
              <p role="alert" className="text-red-700 sm:col-span-2">
                Your message wasn't sent. Please try again, or email me at {address}.
              </p>
            )}
            <div className="sm:col-span-2">
              <button type="submit" className="button cursor-pointer" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}

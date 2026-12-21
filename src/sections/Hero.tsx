import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import IconRow from '../components/IconRow'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { createPixelField } from '../lib/pixelField'

const NAME = 'Lourens van der Zee'
const FONT = "'Inter Variable', system-ui, sans-serif"

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [nameBottom, setNameBottom] = useState<number | null>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const section = sectionRef.current!
    const canvas = canvasRef.current!
    const field = createPixelField(canvas, NAME, FONT, reduced)
    let cancelled = false
    let cleanup = () => {}

    // The name is sampled from real type, so wait for the font before drawing.
    document.fonts
      .load(`800 100px ${FONT}`)
      .catch(() => [])
      .then(() => {
        if (cancelled) return

        let width = 0
        let height = 0
        const resize = new ResizeObserver(() => {
          if (canvas.clientWidth === width && canvas.clientHeight === height) return
          width = canvas.clientWidth
          height = canvas.clientHeight
          setNameBottom(field.resize())
        })
        resize.observe(canvas)

        // Reduced motion: the resting frame is all there is.
        if (reduced) {
          cleanup = () => resize.disconnect()
          return
        }

        const inView = new IntersectionObserver(([entry]) => {
          field.setVisible(entry.isIntersecting)
        })
        inView.observe(section)

        const local = (point: { clientX: number; clientY: number }) => {
          const box = canvas.getBoundingClientRect()
          return [point.clientX - box.left, point.clientY - box.top] as const
        }
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== 'touch') field.pointerMove(...local(e))
        }
        const onLeave = (e: PointerEvent) => {
          if (e.pointerType !== 'touch') field.pointerLeave()
        }
        const onDown = (e: PointerEvent) => {
          if (e.pointerType !== 'touch') field.ripple(...local(e))
        }
        // Touch events keep firing while the page scrolls; pointer events do not.
        const onTouchStart = (e: TouchEvent) => {
          field.pointerMove(...local(e.touches[0]))
          field.ripple(...local(e.touches[0]))
        }
        const onTouchMove = (e: TouchEvent) => field.pointerMove(...local(e.touches[0]))
        const onTouchEnd = () => field.pointerLeave()

        section.addEventListener('pointermove', onMove)
        section.addEventListener('pointerleave', onLeave)
        section.addEventListener('pointerdown', onDown)
        section.addEventListener('touchstart', onTouchStart, { passive: true })
        section.addEventListener('touchmove', onTouchMove, { passive: true })
        section.addEventListener('touchend', onTouchEnd)
        section.addEventListener('touchcancel', onTouchEnd)

        cleanup = () => {
          resize.disconnect()
          inView.disconnect()
          section.removeEventListener('pointermove', onMove)
          section.removeEventListener('pointerleave', onLeave)
          section.removeEventListener('pointerdown', onDown)
          section.removeEventListener('touchstart', onTouchStart)
          section.removeEventListener('touchmove', onTouchMove)
          section.removeEventListener('touchend', onTouchEnd)
          section.removeEventListener('touchcancel', onTouchEnd)
        }
      })

    return () => {
      cancelled = true
      cleanup()
      field.destroy()
    }
  }, [reduced])

  return (
    <section ref={sectionRef} id="hero" className="hero" aria-label="Introduction">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <h1 className="sr-only">{NAME}</h1>

      <div
        className="hero-copy"
        style={nameBottom === null ? { visibility: 'hidden' } : { top: nameBottom + 24 }}
      >
        <p className="hero-subtitle mx-auto max-w-[34rem] text-balance text-lg text-mist sm:text-2xl">
          Product Owner. Open to freelance projects and the right permanent role.
        </p>
        <IconRow className="mt-6 justify-center" />
        <a href="#contact" className="button mt-5">
          Get in touch
        </a>
      </div>

      <a href="#about" className="scroll-hint">
        Scroll
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  )
}

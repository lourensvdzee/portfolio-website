/**
 * The hero's pixel grid: a field of tiny squares in which some spell a name.
 *
 * All coordinates are device pixels, so the squares stay crisp on any screen.
 * The dim background dots drift in bands (see weave.ts). Each band is a
 * single pattern fill, so moving thousands of dots costs very little. The name
 * stays still on its own layer, and only disturbed squares are drawn one by one.
 */

import { buildLanes, type Lane } from './weave'

const MAX_PIXELS = 42_000
const PUSH_RADIUS = 120
const PUSH_DISTANCE = 34
const SPRING = 0.075
const DAMPING = 0.78
const HEAT_DECAY = 0.84
const RIPPLE_SPEED = 14
const RIPPLE_WIDTH = 36
const RIPPLE_LIFE = 36
const STEP = 1000 / 60
/** Slow drifting looks the same at 30 fps and uses half the power. */
const IDLE_FRAME = 1000 / 31

const BACKGROUND = '#0B1220'
const REST_DIM = '#17233D'
const REST_NAME = '#E6EEF8'
const BLUE = [59, 130, 246]
const WARM = [242, 166, 90]

/** Blue far from the cursor, warm close to it. */
const HEAT_COLORS = Array.from({ length: 12 }, (_, i) => {
  const t = i / 11
  const [r, g, b] = BLUE.map((from, c) => Math.round(from + (WARM[c] - from) * t))
  return `rgb(${r}, ${g}, ${b})`
})

export interface PixelField {
  /** Rebuild the grid. Returns the bottom edge of the name in CSS pixels. */
  resize(): number
  pointerMove(x: number, y: number): void
  pointerLeave(): void
  ripple(x: number, y: number): void
  setVisible(visible: boolean): void
  destroy(): void
}

export function createPixelField(
  canvas: HTMLCanvasElement,
  name: string,
  fontFamily: string,
  still: boolean,
): PixelField {
  const ctx = canvas.getContext('2d', { alpha: false })!
  const nameLayer = document.createElement('canvas')
  const nameCtx = nameLayer.getContext('2d')!

  let dpr = 1
  let cols = 0
  let rows = 0
  let pitch = 0
  let size = 0
  let offX = 0
  let offY = 0

  let isName = new Uint8Array(0)
  let x = new Float32Array(0)
  let y = new Float32Array(0)
  let vx = new Float32Array(0)
  let vy = new Float32Array(0)
  let heat = new Float32Array(0)
  let awake = new Uint8Array(0)
  let active: number[] = []

  let pointer: { x: number; y: number } | null = null
  let ripples: { x: number; y: number; age: number }[] = []
  let visible = true
  let frame = 0
  let last = 0
  let pending = 0
  let drawn = 0

  let time = 0
  let lanes: Lane[] = []
  let laneOf = new Uint16Array(0)
  let shiftX = new Float32Array(0)
  let shiftY = new Float32Array(0)
  let dots: CanvasPattern

  const laneIndex = (i: number) => laneOf[Math.floor(i / cols)]
  // Name squares never drift; background squares follow their lane.
  const homeX = (i: number) =>
    offX + (i % cols) * pitch + (isName[i] ? 0 : shiftX[laneIndex(i)])
  const homeY = (i: number) =>
    offY + Math.floor(i / cols) * pitch + (isName[i] ? 0 : shiftY[laneIndex(i)])

  /** One dim dot per cell, repeated by the canvas itself. */
  function makePattern() {
    const tile = document.createElement('canvas')
    tile.width = tile.height = pitch
    const c = tile.getContext('2d')!
    c.fillStyle = REST_DIM
    c.fillRect(0, 0, size, size)
    dots = ctx.createPattern(tile, 'repeat')!
  }

  function moveLanes() {
    const travel = (time / 1000) * dpr
    lanes.forEach((lane, n) => {
      shiftX[n] = (((lane.vx * travel) % pitch) + pitch) % pitch
      shiftY[n] = (((lane.vy * travel) % pitch) + pitch) % pitch
    })
  }

  /** Draw the name offscreen and report which grid cells it covers. */
  function sampleName(width: number, height: number) {
    const mask = document.createElement('canvas')
    mask.width = width
    mask.height = height
    const m = mask.getContext('2d', { willReadFrequently: true })!

    const narrow = width / dpr < 720
    const words = name.split(' ')
    const lines = narrow ? [words[0], words.slice(1).join(' ')] : [name]

    m.font = `800 100px ${fontFamily}`
    const widest = Math.max(...lines.map((line) => m.measureText(line).width))
    const fontSize = Math.min(
      (width * (narrow ? 0.88 : 0.84) * 100) / widest,
      (height * 0.3) / lines.length,
      190 * dpr,
    )
    m.font = `800 ${fontSize}px ${fontFamily}`
    m.textAlign = 'center'
    m.textBaseline = 'middle'

    const lineHeight = fontSize * 1.08
    const centre = height * 0.42
    lines.forEach((line, i) => {
      m.fillText(line, width / 2, centre + (i - (lines.length - 1) / 2) * lineHeight)
    })

    return {
      alpha: m.getImageData(0, 0, width, height).data,
      bottom: centre + (lines.length * lineHeight) / 2,
    }
  }

  function resize() {
    cancelAnimationFrame(frame)
    frame = 0
    active = []
    ripples = []

    dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cssW = canvas.clientWidth
    const cssH = canvas.clientHeight
    const width = Math.round(cssW * dpr)
    const height = Math.round(cssH * dpr)
    canvas.width = nameLayer.width = width
    canvas.height = nameLayer.height = height

    // Finer grid on phones so the smaller name stays legible.
    const minPitch = cssW < 720 ? 4 : 5
    const cssPitch = Math.max(minPitch, Math.sqrt((cssW * cssH) / MAX_PIXELS))
    pitch = Math.ceil(cssPitch * dpr)
    size = Math.round(Math.min(3, cssPitch * 0.56) * dpr)
    cols = Math.floor(width / pitch)
    rows = Math.floor(height / pitch)
    offX = Math.floor((width - cols * pitch + (pitch - size)) / 2)
    offY = Math.floor((height - rows * pitch + (pitch - size)) / 2)

    const count = cols * rows
    isName = new Uint8Array(count)
    x = new Float32Array(count)
    y = new Float32Array(count)
    vx = new Float32Array(count)
    vy = new Float32Array(count)
    heat = new Float32Array(count)
    awake = new Uint8Array(count)

    const { alpha, bottom } = sampleName(width, height)
    const half = Math.floor(size / 2)
    for (let i = 0; i < count; i++) {
      const px = offX + (i % cols) * pitch
      const py = offY + Math.floor(i / cols) * pitch
      isName[i] = alpha[((py + half) * width + px + half) * 4 + 3] > 110 ? 1 : 0
    }

    // Each name square clears its whole cell, so drifting dots pass behind it.
    const margin = Math.floor((pitch - size) / 2)
    for (const [color, inset, side] of [
      [BACKGROUND, -margin, pitch],
      [REST_NAME, 0, size],
    ] as const) {
      nameCtx.fillStyle = color
      for (let i = 0; i < count; i++) {
        if (isName[i]) nameCtx.fillRect(homeGridX(i) + inset, homeGridY(i) + inset, side, side)
      }
    }

    makePattern()
    ;({ lanes, laneOf } = buildLanes(rows))
    shiftX = new Float32Array(lanes.length)
    shiftY = new Float32Array(lanes.length)
    moveLanes()
    draw()
    start()

    return bottom / dpr
  }

  const homeGridX = (i: number) => offX + (i % cols) * pitch
  const homeGridY = (i: number) => offY + Math.floor(i / cols) * pitch

  function wake(i: number) {
    if (awake[i]) return
    awake[i] = 1
    active.push(i)
  }

  /** Call `visit` for every cell within `radius` of a point. */
  function around(
    px: number,
    py: number,
    radius: number,
    visit: (i: number, dx: number, dy: number, distance: number) => void,
  ) {
    const c0 = Math.max(0, Math.floor((px - radius - offX) / pitch))
    const c1 = Math.min(cols - 1, Math.ceil((px + radius - offX) / pitch))
    const r0 = Math.max(0, Math.floor((py - radius - offY) / pitch))
    const r1 = Math.min(rows - 1, Math.ceil((py + radius - offY) / pitch))
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const dx = offX + c * pitch - px
        const dy = offY + r * pitch - py
        const distance = Math.hypot(dx, dy)
        if (distance < radius) visit(r * cols + c, dx, dy, distance)
      }
    }
  }

  function step() {
    const radius = PUSH_RADIUS * dpr
    if (pointer) around(pointer.x, pointer.y, radius, wake)

    ripples = ripples.filter((ripple) => ++ripple.age < RIPPLE_LIFE)
    for (const ripple of ripples) {
      const front = ripple.age * RIPPLE_SPEED * dpr
      const band = RIPPLE_WIDTH * dpr
      const strength = 1 - ripple.age / RIPPLE_LIFE
      around(ripple.x, ripple.y, front + band, (i, dx, dy, distance) => {
        if (distance < front - band || distance === 0) return
        const wave = (1 - Math.abs(distance - front) / band) * strength
        vx[i] += (dx / distance) * wave * 1.7 * dpr
        vy[i] += (dy / distance) * wave * 1.7 * dpr
        heat[i] = Math.max(heat[i], wave)
        wake(i)
      })
    }

    const still: number[] = []
    for (const i of active) {
      const hx = homeX(i)
      const hy = homeY(i)
      let tx = 0
      let ty = 0
      let near = 0
      if (pointer) {
        const dx = hx - pointer.x
        const dy = hy - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < radius) {
          near = 1 - distance / radius
          const push = (near * PUSH_DISTANCE * dpr) / (distance || 1)
          tx = dx * push
          ty = dy * push
        }
      }
      vx[i] = (vx[i] + (tx - x[i]) * SPRING) * DAMPING
      vy[i] = (vy[i] + (ty - y[i]) * SPRING) * DAMPING
      x[i] += vx[i]
      y[i] += vy[i]
      heat[i] = Math.max(near, heat[i] * HEAT_DECAY)

      const settled =
        near === 0 &&
        heat[i] < 0.03 &&
        Math.abs(x[i]) + Math.abs(y[i]) < 0.4 &&
        Math.abs(vx[i]) + Math.abs(vy[i]) < 0.1
      if (settled) {
        x[i] = y[i] = vx[i] = vy[i] = heat[i] = 0
        awake[i] = 0
      } else {
        still.push(i)
      }
    }
    active = still
  }

  function draw() {
    ctx.fillStyle = BACKGROUND
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    lanes.forEach((lane, n) => {
      dots.setTransform(new DOMMatrix([1, 0, 0, 1, offX + shiftX[n], offY + shiftY[n]]))
      ctx.fillStyle = dots
      ctx.fillRect(0, offY + lane.from * pitch, canvas.width, lane.count * pitch)
    })
    ctx.drawImage(nameLayer, 0, 0)

    // Blank the resting squares first, so a moved square never hides under one.
    ctx.fillStyle = BACKGROUND
    for (const i of active) ctx.fillRect(homeX(i) - 1, homeY(i) - 1, size + 2, size + 2)
    for (const i of active) {
      const h = heat[i]
      ctx.fillStyle =
        h < 0.03 ? (isName[i] ? REST_NAME : REST_DIM) : HEAT_COLORS[Math.min(11, (h * 14) | 0)]
      // Faint heat fades dim squares in; name squares are always solid.
      ctx.globalAlpha = isName[i] || h < 0.03 ? 1 : Math.min(1, 0.3 + h * 1.6)
      ctx.fillRect(homeX(i) + x[i], homeY(i) + y[i], size, size)
    }
    ctx.globalAlpha = 1
  }

  const drifting = () => !still
  const interacting = () => active.length > 0 || ripples.length > 0 || pointer !== null

  function tick(now: number) {
    const elapsed = now - last
    last = now
    if (drifting()) {
      time += Math.min(elapsed, 100)
      moveLanes()
    }
    pending = Math.min(pending + elapsed, STEP * 4)
    while (pending >= STEP) {
      step()
      pending -= STEP
    }
    const busy = interacting()
    if (busy || now - drawn >= IDLE_FRAME) {
      draw()
      drawn = now
    }
    frame = visible && (busy || drifting()) ? requestAnimationFrame(tick) : 0
  }

  function start() {
    if (frame || !visible || still || !(drifting() || interacting())) return
    last = performance.now()
    pending = STEP
    frame = requestAnimationFrame(tick)
  }

  return {
    resize,
    pointerMove(px, py) {
      pointer = { x: px * dpr, y: py * dpr }
      start()
    },
    pointerLeave() {
      pointer = null
      start()
    },
    ripple(px, py) {
      ripples.push({ x: px * dpr, y: py * dpr, age: 0 })
      start()
    },
    setVisible(next) {
      visible = next
      if (!visible) {
        cancelAnimationFrame(frame)
        frame = 0
        pointer = null
      } else {
        start()
      }
    },
    destroy() {
      cancelAnimationFrame(frame)
    },
  }
}

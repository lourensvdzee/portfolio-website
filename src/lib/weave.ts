/**
 * How the background dots of the hero move: horizontal bands of rows that drift
 * right, up, left and down in turn. The name itself never moves.
 */

export interface Lane {
  /** First row of the band, and how many rows it spans. */
  from: number
  count: number
  /** CSS pixels per second. */
  vx: number
  vy: number
}

const BAND_ROWS = 6
const SPEED = 6
const DIRECTIONS = [[1, 0], [0, -1], [-1, 0], [0, 1]]

export function buildLanes(rows: number) {
  const lanes: Lane[] = []
  const laneOf = new Uint16Array(rows)
  for (let from = 0, n = 0; from < rows; from += BAND_ROWS, n++) {
    const count = Math.min(BAND_ROWS, rows - from)
    const [dx, dy] = DIRECTIONS[n % DIRECTIONS.length]
    laneOf.fill(n, from, from + count)
    lanes.push({ from, count, vx: dx * SPEED, vy: dy * SPEED })
  }
  return { lanes, laneOf }
}

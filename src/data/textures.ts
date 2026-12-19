import type { CSSProperties } from 'react'
import type { WeaveId } from '../domain/types'

/**
 * Each weave is drawn as a small repeating SVG tile and used as a CSS
 * background, on the border under each product and on coupons. The big sarees
 * on the rail are photographs of real cloth instead: see scripts/hang_sarees.py.
 */
interface Tile {
  width: number
  height: number
  ground: string
  art: string
}

const GOLD = '#f3c64b'

/** A tie-dye dot: a pale ring with the ground colour showing through the knot. */
const knots = (points: [number, number][], colour: string) =>
  points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="none" stroke="${colour}" stroke-width="1.5"/>`).join('')

/** Points evenly spaced along a diamond outline. */
function diamond(cx: number, cy: number, radius: number, step: number): [number, number][] {
  const points: [number, number][] = []
  for (let d = 0; d < radius; d += step) {
    points.push([cx + d, cy - radius + d], [cx + radius - d, cy + d], [cx - d, cy + radius - d], [cx - radius + d, cy - d])
  }
  return points
}

const buta = (x: number, y: number, colour: string) =>
  `<path d="M${x} ${y - 9}c5 3 6 10 0 14c-6-4-5-11 0-14zM${x} ${y + 5}v5M${x - 5} ${y + 8}q5-4 10 0" fill="${colour}" stroke="${colour}" stroke-width="1"/>`

const TILES: Record<WeaveId, Tile> = {
  bandhani: {
    width: 56,
    height: 56,
    ground: '#c1121f',
    art:
      knots(diamond(28, 28, 24, 6), '#fff4e0') +
      knots([[28, 22], [34, 28], [28, 34], [22, 28], [28, 28]], '#ffc21a') +
      knots([[0, 0], [56, 0], [0, 56], [56, 56], [6, 0], [50, 0], [0, 6], [56, 6], [0, 50], [56, 50], [6, 56], [50, 56]], '#fff4e0'),
  },
  banarasi: {
    width: 48,
    height: 56,
    ground: '#8a1046',
    art: `${buta(12, 14, GOLD)}${buta(36, 42, GOLD)}<path d="M36 8l3 4-3 4-3-4zM12 36l3 4-3 4-3-4z" fill="${GOLD}"/>`,
  },
  kanjivaram: {
    width: 28,
    height: 56,
    ground: '#0c5c3f',
    art: `<path d="M0 56l14-20 14 20z" fill="${GOLD}"/><path d="M8 56l6-9 6 9z" fill="#0c5c3f"/><path d="M0 31h28M0 27h28" stroke="${GOLD}" stroke-width="1.5"/><path d="M14 8l3 4-3 4-3-4z" fill="${GOLD}"/>`,
  },
  paithani: {
    width: 64,
    height: 56,
    ground: '#2f2a8c',
    art: `<g transform="translate(32 26)"><path d="M0-14c5 5 5 12 0 17c-5-5-5-12 0-17z" fill="#ff7aa8"/><path d="M-2 4c-8 1-14-4-15-11c7 0 13 4 15 11zM2 4c8 1 14-4 15-11c-7 0-13 4-15 11z" fill="${GOLD}"/><path d="M-16 8q16 8 32 0" fill="none" stroke="#49c5b1" stroke-width="2.5"/></g><path d="M0 48h64M0 52h64" stroke="${GOLD}" stroke-width="1.6"/>`,
  },
  kasavu: {
    width: 24,
    height: 56,
    ground: '#f5ecd7',
    art: `<path d="M0 0v56M6 0v56M12 0v56M18 0v56" stroke="#e9dcbc" stroke-width="1"/><path d="M0 40h24" stroke="#cf9a1f" stroke-width="12"/><path d="M0 28h24" stroke="#cf9a1f" stroke-width="2.5"/><path d="M0 40h24" stroke="#f3d27a" stroke-width="1.5" stroke-dasharray="3 3"/>`,
  },
  blockprint: {
    width: 56,
    height: 56,
    ground: '#14465c',
    art: `<g fill="none" stroke="#f3e6cd" stroke-width="1.8"><circle cx="28" cy="28" r="13"/><circle cx="28" cy="28" r="4" fill="#e2572b" stroke="none"/><path d="M28 18v6M28 32v6M18 28h6M32 28h6M21 21l4 4M31 31l4 4M35 21l-4 4M25 31l-4 4"/></g><path d="M0-7l7 7-7 7-7-7zM56-7l7 7-7 7-7-7zM0 49l7 7-7 7-7-7zM56 49l7 7-7 7-7-7z" fill="#e2572b"/>`,
  },
  cotton: {
    width: 28,
    height: 28,
    ground: '#f0a500',
    art: `<path d="M0 7h28M7 0v28" stroke="#c67c00" stroke-width="3" opacity=".7"/><path d="M0 18h28M18 0v28" stroke="#fff0c2" stroke-width="1.2"/>`,
  },
  chiffon: {
    width: 60,
    height: 56,
    ground: '#f0708a',
    art: `<path d="M0 12q15-10 30 0t30 0M0 40q15-10 30 0t30 0" fill="none" stroke="#f9a3b4" stroke-width="7" opacity=".65"/><g fill="#ffe1c9"><circle cx="15" cy="26" r="2.2"/><circle cx="45" cy="54" r="2.2"/><circle cx="45" cy="26" r="1.2"/><circle cx="15" cy="54" r="1.2"/></g>`,
  },
}

/** Inline style that paints an element with a weave, scaled to `height`. */
export function texture(weave: WeaveId, height: number): CSSProperties {
  const { width, height: tileHeight, ground, art } = TILES[weave]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${tileHeight}" viewBox="0 0 ${width} ${tileHeight}">${art}</svg>`
  return {
    backgroundColor: ground,
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    backgroundSize: `${(width * height) / tileHeight}px ${height}px`,
  }
}

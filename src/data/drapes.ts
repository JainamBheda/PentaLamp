import type { WeaveId } from '../domain/types'
import { buta, GOLD, knots, paint, TILES, type Tile } from './textures'

/** How a weave looks hanging at full length: the body, then the pallu, which is the decorated loose end. */
interface Drape {
  body: Tile
  pallu: Tile
  /** Thread for the zari lines and the tassels. */
  thread: string
}

/** Points evenly spaced around a circle. */
const ring = (cx: number, cy: number, radius: number, count: number) =>
  Array.from({ length: count }, (_, index): [number, number] => {
    const angle = (index / count) * 2 * Math.PI
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
  })

const coin = (x: number, y: number, colour: string) => `<path d="M${x} ${y - 5}l4 5-4 5-4-5z" fill="${colour}"/>`

/** The mango shape on Banarasi and Kanchipuram silk. */
const paisley = (x: number, y: number, colour: string, ground: string) =>
  `<g transform="translate(${x} ${y})"><path d="M8-24c-2 9 11 15 11 28a18 18 0 0 1-36 0c0-15 18-14 25-28z" fill="${colour}"/><path d="M3-10c0 6 8 8 8 15a10 10 0 0 1-20 0c0-8 8-8 12-15z" fill="${ground}"/><circle cx="1" cy="6" r="4.5" fill="${colour}"/></g>`

const DRAPES: Record<WeaveId, Drape> = {
  kanjivaram: {
    body: { width: 36, height: 48, ground: '#0c5c3f', art: coin(9, 12, GOLD) + coin(27, 36, GOLD) },
    pallu: {
      width: 28,
      height: 56,
      ground: '#a8142e',
      art: `<path d="M0 56l14-26 14 26z" fill="${GOLD}"/><path d="M7 56l7-13 7 13z" fill="#a8142e"/><path d="M0 22h28M0 17h28" stroke="${GOLD}" stroke-width="2"/>${coin(14, 8, GOLD)}`,
    },
    thread: GOLD,
  },
  bandhani: {
    body: TILES.bandhani,
    pallu: {
      width: 64,
      height: 64,
      ground: '#3a0d2e',
      art:
        knots(ring(32, 32, 27, 20), '#fff4e0') +
        knots(ring(32, 32, 19, 14), '#ffc21a') +
        knots(ring(32, 32, 11, 8), '#ff6b5e') +
        knots([[32, 32], [0, 0], [64, 0], [0, 64], [64, 64]], '#ffc21a'),
    },
    thread: '#ffc21a',
  },
  kasavu: {
    body: { width: 12, height: 12, ground: '#f5ecd7', art: '<path d="M0 0v12M6 0v12" stroke="#e6d8b6"/>' },
    pallu: {
      width: 24,
      height: 40,
      ground: '#f5ecd7',
      art: '<path d="M0 12h24" stroke="#cf9a1f" stroke-width="16"/><path d="M0 12h24" stroke="#f7dc8d" stroke-width="2" stroke-dasharray="4 4"/><path d="M0 28h24M0 34h24" stroke="#cf9a1f" stroke-width="2"/>',
    },
    thread: '#cf9a1f',
  },
  banarasi: {
    body: { width: 48, height: 56, ground: '#8a1046', art: buta(12, 14, GOLD) + buta(36, 42, GOLD) },
    pallu: { width: 52, height: 64, ground: '#4d0b45', art: paisley(26, 34, GOLD, '#4d0b45') },
    thread: GOLD,
  },
  cotton: {
    body: TILES.cotton,
    pallu: {
      width: 20,
      height: 36,
      ground: '#a8320c',
      art: '<path d="M0 6h20M0 12h20" stroke="#ffe7b0" stroke-width="2"/><path d="M0 34l10-14 10 14z" fill="#f0a500"/>',
    },
    thread: '#ffe7b0',
  },
  paithani: {
    body: { width: 32, height: 40, ground: '#2f2a8c', art: `<g fill="${GOLD}"><circle cx="8" cy="10" r="2.4"/><circle cx="24" cy="30" r="2.4"/></g>` },
    pallu: { ...TILES.paithani, ground: '#8f0f55' },
    thread: GOLD,
  },
  chiffon: {
    body: TILES.chiffon,
    pallu: {
      width: 40,
      height: 40,
      ground: '#b82f58',
      art: '<g fill="#ffe1c9"><circle cx="20" cy="13" r="4"/><circle cx="20" cy="27" r="4"/><circle cx="13" cy="20" r="4"/><circle cx="27" cy="20" r="4"/><circle cx="0" cy="0" r="3"/><circle cx="40" cy="0" r="3"/><circle cx="0" cy="40" r="3"/><circle cx="40" cy="40" r="3"/></g><circle cx="20" cy="20" r="3" fill="#ffc21a"/>',
    },
    thread: '#ffe1c9',
  },
  blockprint: {
    body: TILES.blockprint,
    pallu: {
      width: 40,
      height: 48,
      ground: '#c9441c',
      art: '<path d="M20 4c9 9 9 19 0 30c-9-11-9-21 0-30z" fill="#f3e6cd"/><path d="M20 12c4 5 4 10 0 16c-4-6-4-11 0-16z" fill="#14465c"/><path d="M20 34v10M20 42q-9 0-12-9M20 42q9 0 12-9" fill="none" stroke="#f3e6cd" stroke-width="2.2"/><circle cx="0" cy="18" r="3.5" fill="#f3e6cd"/><circle cx="40" cy="18" r="3.5" fill="#f3e6cd"/>',
    },
    thread: '#f3e6cd',
  },
}

const tassel = (colour: string): Tile => ({
  width: 10,
  height: 30,
  ground: 'transparent',
  art: `<circle cx="5" cy="17" r="2.2" fill="${colour}"/><path d="M5 0v17M5 18l-2.5 12M5 18v12M5 18l2.5 12" stroke="${colour}" stroke-width="1.1"/>`,
})

/** Inline styles for the three parts of a hanging saree. */
export function hang(weave: WeaveId) {
  const { body, pallu, thread } = DRAPES[weave]
  return {
    body: paint(body),
    pallu: paint(pallu),
    tassels: paint(tassel(thread)),
    edge: pallu.ground === body.ground ? thread : pallu.ground,
    thread,
  }
}

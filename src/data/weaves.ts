import type { ColourId, WeaveId } from '../domain/types'

export interface Weave {
  id: WeaveId
  label: string
  /** One line the shopkeeper would say while opening it. */
  note: string
}

/** In the order they are stacked on the shelf. */
export const WEAVES: Weave[] = [
  { id: 'kanjivaram', label: 'Kanjivaram', note: 'Heavy silk from Kanchipuram. The border is woven apart and locked into the body by hand.' },
  { id: 'bandhani', label: 'Bandhani', note: 'The cloth is pinched, tied with thread, then dyed. Every dot you see was one knot.' },
  { id: 'kasavu', label: 'Kasavu', note: 'Kerala’s off-white cotton with a gold border. Made for Onam, worn all year.' },
  { id: 'banarasi', label: 'Banarasi', note: 'Brocade from Varanasi. The gold vines are woven in, not stitched on.' },
  { id: 'cotton', label: 'Cotton', note: 'Handloom cotton and linen for ordinary days. They get softer with every wash.' },
  { id: 'paithani', label: 'Paithani', note: 'From Paithan in Maharashtra. Look for the lotus and the peacock in the pallu.' },
  { id: 'chiffon', label: 'Chiffon', note: 'Chiffon, georgette and satin. Light, quick to drape, good for evenings that run late.' },
  { id: 'blockprint', label: 'Block print', note: 'Carved wood dipped in colour and pressed by hand, one stamp at a time.' },
]

export const weaveById = (id: WeaveId) => WEAVES.find((weave) => weave.id === id)!

export const COLOURS: { id: ColourId; label: string; swatch: string }[] = [
  { id: 'red', label: 'Red', swatch: '#b8001c' },
  { id: 'orange', label: 'Orange', swatch: '#f2590d' },
  { id: 'yellow', label: 'Yellow', swatch: '#f5b400' },
  { id: 'green', label: 'Green', swatch: '#1b7a4b' },
  { id: 'blue', label: 'Blue', swatch: '#1c4fa0' },
  { id: 'purple', label: 'Purple', swatch: '#6a2c91' },
  { id: 'pink', label: 'Pink', swatch: '#e8618c' },
  { id: 'white', label: 'White', swatch: '#f6efe2' },
]

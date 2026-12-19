import type { Product } from '../domain/types'

interface SareeImageProps {
  product: Product
  /** Every saree has two photos: the drape, then a second view or close-up. */
  shot?: 'a' | 'b'
  sizes: string
  alt?: string
  eager?: boolean
}

export function SareeImage({ product, shot = 'a', sizes, alt = '', eager = false }: SareeImageProps) {
  const file = `${import.meta.env.BASE_URL}sarees/${product.id}-${shot}`
  return (
    <img
      src={`${file}-420.webp`}
      srcSet={`${file}-420.webp 420w, ${file}-840.webp 840w`}
      sizes={sizes}
      alt={alt}
      width={420}
      height={560}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

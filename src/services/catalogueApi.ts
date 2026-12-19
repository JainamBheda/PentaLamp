import type { Product } from '../domain/types'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Mock catalogue API. It is a real network request to a static JSON file, so
 * loading and offline states are real too. The short wait stands in for a server.
 */
export async function fetchProducts(): Promise<Product[]> {
  const [response] = await Promise.all([fetch(`${import.meta.env.BASE_URL}api/products.json`), wait(600)])
  if (!response.ok) throw new Error(`Catalogue request failed with ${response.status}`)
  return response.json()
}

import { Bm25Index } from './bm25.js'
// A static JSON import (not fs + a computed path) so Vercel's bundler always includes the knowledge base.
// Rebuild it with `npm run build:kb`.
import kb from '../../knowledge/kb.json' with { type: 'json' }

// Blog posts are general advice; our own pages should win when both match.
export const TYPE_WEIGHTS = { blog: 0.55 }

let index = null

/** Builds the BM25 index over kb.json once per instance. */
export function getIndex() {
  index ??= new Bm25Index(kb.chunks, TYPE_WEIGHTS)
  return index
}

/** chunk_key -> chunk, so vector hits (which only know the key) map back to the text in kb.json. */
export const chunkByKey = () => (byKey ??= new Map(getIndex().chunks.map((c) => [c.key, c])))
let byKey = null

/** Test hook. */
export const setIndex = (i) => { index = i; byKey = null }

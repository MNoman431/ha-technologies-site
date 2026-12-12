import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Bm25Index } from './bm25.js'

const KB_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../knowledge/kb.json')

// Blog posts are general advice; our own pages should win when both match.
export const TYPE_WEIGHTS = { blog: 0.55 }

let index = null

/** Loads kb.json once and builds the BM25 index. Throws a helpful error if the KB hasn't been built. */
export function getIndex() {
  if (index) return index
  if (!fs.existsSync(KB_FILE)) throw new Error('Knowledge base missing. Run: npm run build:kb')
  const { chunks } = JSON.parse(fs.readFileSync(KB_FILE, 'utf8'))
  index = new Bm25Index(chunks, TYPE_WEIGHTS)
  return index
}

/** Test hook. */
export const setIndex = (i) => { index = i }

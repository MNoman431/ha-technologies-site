// Placeholder photos (Unsplash, hotlinked) for the case-study cards, keyed by case-study id. Swap for real project images later.
const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`

export const projectImages = {
  'em-en-caffe': photo('1554118811-1e0d58224f24'),
  'ipal-clinic': photo('1519494026892-80bbd2d6fd0d'),
  'jns-education': photo('1522202176988-66273c2fd55f'),
  'the-dome': photo('1517248135467-4c7edcad34c4'),
  batik: photo('1441984904996-e0b6ba687e04'),
  'water-quality': photo('1538300342682-cf57afb97285'),
  'clean-green': photo('1473341304170-971dccb5ac1e'),
}

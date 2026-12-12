const STOP = new Set(('a an and are as at be but by can do does for from have how i if in into is it its me my of on or our so that the their them then there these they this to us was we what when where which who why will with would you your ' +
  'about any get got just please tell want need').split(' '))

// Query-side synonyms: users say "price", the content says "cost", "pricing", "quote".
const SYNONYMS = {
  price: ['pricing', 'cost', 'quote', 'budget'], prices: ['pricing', 'cost', 'quote'], pricing: ['cost', 'quote', 'price'],
  cost: ['pricing', 'price', 'quote'], costs: ['pricing', 'cost'], cheap: ['pricing', 'cost'], fee: ['pricing', 'cost'], fees: ['pricing', 'cost'],
  phone: ['call', 'contact'], call: ['phone', 'contact'], email: ['contact'], reach: ['contact'], address: ['office', 'location'],
  located: ['office', 'location'], location: ['office'], where: ['office', 'location'],
  job: ['careers', 'hiring'], jobs: ['careers', 'hiring'], hire: ['hiring', 'careers'], hiring: ['careers'], vacancy: ['careers', 'hiring'],
  app: ['mobile', 'application'], apps: ['mobile', 'application'], website: ['web'], websites: ['web'], site: ['web'],
  seo: ['search', 'organic'], ads: ['advertising', 'google'], erp: ['enterprise', 'planning'],
  ceo: ['founder', 'chairperson', 'director'], founder: ['chairperson', 'husnain'], owner: ['founder'], boss: ['founder', 'director'],
  timeline: ['long', 'weeks', 'duration'], duration: ['long', 'weeks', 'timeline'], long: ['timeline', 'weeks'], time: ['timeline', 'weeks'],
}

/** Light stemmer: enough to match plural / -ing / -ed forms without a dependency. */
function stem(w) {
  if (w.length > 5 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  if (w.length > 4 && w.endsWith('es') && /(ss|sh|ch|x)es$/.test(w)) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

export function tokenize(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').split(' ').filter((w) => w && w.length > 1 && !STOP.has(w)).map(stem)
}

/** Query tokens plus synonym expansions (expansions count less — see Index.search weights). */
export function expandQuery(text) {
  const base = tokenize(text)
  const extra = []
  for (const w of String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ')) {
    for (const s of SYNONYMS[w] ?? []) extra.push(stem(s))
  }
  return { base, extra: extra.filter((t) => !base.includes(t)) }
}

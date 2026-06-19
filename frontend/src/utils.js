const CLASS_PALETTE = [
  '#FF6D00', '#A78BFA', '#22C55E', '#3B82F6',
  '#EAB308', '#EC4899', '#14B8A6', '#F97316',
]

export function classColor(label) {
  let hash = 0
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) >>> 0
  }
  return CLASS_PALETTE[hash % CLASS_PALETTE.length]
}

export function confidenceTone(value) {
  const pct = value * 100
  if (pct >= 80) return 'high'
  if (pct >= 50) return 'mid'
  return 'low'
}

export const toneColor = {
  high: 'var(--green)',
  mid: 'var(--yellow)',
  low: 'var(--red)',
}

const CONSERVATION_KEYWORDS = [
  'peligro de extinción', 'en peligro crítico', 'en peligro', 'vulnerable',
  'amenazada', 'amenazado', 'extinción', 'críticamente amenazada',
  'endangered', 'vulnerable', 'critically endangered', 'threatened',
]

export function highlightConservation(text) {
  if (!text) return [text]
  const pattern = new RegExp(`(${CONSERVATION_KEYWORDS.join('|')})`, 'gi')
  const parts = text.split(pattern)
  return parts.map((part, i) =>
    pattern.test(part) && CONSERVATION_KEYWORDS.some((k) => k.toLowerCase() === part.toLowerCase())
      ? { highlight: true, text: part, key: i }
      : { highlight: false, text: part, key: i },
  )
}

export function truncateId(id, len = 8) {
  if (!id) return ''
  return id.length > len ? `${id.slice(0, len)}…` : id
}

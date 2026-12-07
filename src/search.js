import { lessons } from './lessons/index.js'

/*
  A small full-text search over every lesson.

  - Text is "folded": lower case, no accents, anything that is not a letter or a digit becomes a space.
    Folding keeps the length of the text, so a match can be found in the folded copy and
    highlighted in the original.
  - Every word of the query must match somewhere in the same topic (AND).
  - A word matches when it is the same word or (from 3 letters) the start of a word.
    A trailing "s" or "es" is ignored, so "certificates" finds "certificate".
    "Wi-Fi" can be found as "wifi" or as "wi fi".
  - Each part of a lesson has a weight: a hit in the name counts more than a hit in a step text.
*/

const fold = (text) =>
  text
    .split('')
    .map((ch) => {
      const base = (ch.normalize('NFD')[0] ?? ' ').toLowerCase()[0] ?? ' '
      return (base >= 'a' && base <= 'z') || (base >= '0' && base <= '9') ? base : ' '
    })
    .join('')

// Words with their position. A compound such as "Wi-Fi" is also stored as one word ("wifi").
const wordsOf = (folded, original) => {
  const words = [...folded.matchAll(/[a-z0-9]+/g)].map((m) => ({ w: m[0], i: m.index, span: m[0].length, whole: false }))
  for (const m of original.matchAll(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g)) {
    words.push({ w: fold(m[0]).replace(/ /g, ''), i: m.index, span: m[0].length, whole: true })
  }
  return words
}

const WEIGHT = {
  name: 12,
  full: 8,
  keywords: 6,
  short: 4,
  scene: 4,
  stepTitle: 3,
  analogy: 2,
  remember: 2,
  facts: 2,
  stepText: 1.5,
  compare: 1.5,
  warning: 1.5,
  stepData: 1,
}

// What the person sees above a result, and where it opens.
const NOT_SHOWN = new Set(['name', 'keywords'])

function buildEntry(lesson) {
  const fields = []
  const add = (kind, text, extra = {}) => {
    if (!text) return
    const folded = fold(text)
    fields.push({ kind, weight: WEIGHT[kind], text, folded, words: wordsOf(folded, text), ...extra })
  }

  add('name', lesson.name)
  add('full', lesson.full)
  add('keywords', lesson.keywords)
  add('short', lesson.short)
  add('analogy', lesson.analogy, { where: 'In short', hash: lesson.id })

  lesson.scenes.forEach((scene) => {
    add('scene', scene.label, { where: 'Animation', hash: `${lesson.id}/${scene.id}` })
    scene.steps.forEach((step, n) => {
      const place = `${scene.label}, step ${n + 1} of ${scene.steps.length}`
      const hash = `${lesson.id}/${scene.id}/${n + 1}`
      add('stepTitle', step.title, { where: place, hash })
      add('stepText', step.text, { where: place, hash })
      const env = step.envelope
      if (env) {
        add('stepData', env.message, { where: place, hash })
        if (env.fields) add('stepData', env.fields.map(([k, v]) => `${k}: ${v}`).join('. '), { where: place, hash })
      }
    })
  })

  ;[].concat(lesson.compare ?? []).forEach((table, t) => {
    table.rows.forEach(([head, ...cells]) =>
      add('compare', `${head}: ${cells.join(', ')}`, { where: table.title, hash: `${lesson.id}/compare-${t}` }),
    )
  })
  lesson.remember.forEach((text) => add('remember', text, { where: 'Key points', hash: `${lesson.id}/remember` }))
  add('warning', lesson.warning, { where: 'Watch out', hash: `${lesson.id}/warning` })
  lesson.facts.forEach(([k, v]) => add('facts', `${k}: ${v}`, { where: 'Quick facts', hash: `${lesson.id}/facts` }))

  return { lesson, fields }
}

const index = lessons.map(buildEntry)

// Does one word of the text match one word of the query? 0 = no, 1 = same word, 0.75 = start of the word.
function match(word, token) {
  const variants = token.length > 3 ? [token, token.replace(/(es|s)$/, '')] : [token]
  let best = { q: 0, len: 0 }
  for (const v of variants) {
    let q = 0
    if (word === v) q = 1
    else if (v.length >= 3 && word.startsWith(v)) q = 0.75
    if (q > best.q) best = { q, len: v.length }
  }
  return best
}

function merge(ranges) {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0])
  const out = []
  for (const [a, b] of sorted) {
    const last = out[out.length - 1]
    if (last && a <= last[1]) last[1] = Math.max(last[1], b)
    else out.push([a, b])
  }
  return out
}

// Cuts a window of text around the first match and marks the matches: [{ t, hit }].
function excerpt(text, ranges, max = 125) {
  const rs = merge(ranges)
  let start = 0
  let end = text.length
  if (text.length > max) {
    const first = rs.length ? rs[0][0] : 0
    start = Math.max(0, first - 30)
    if (start > 0) {
      const space = text.indexOf(' ', start)
      if (space !== -1 && space < first) start = space + 1
    }
    end = Math.min(text.length, start + max)
    if (end < text.length) {
      const space = text.lastIndexOf(' ', end)
      if (space > start + max / 2) end = space
    }
  }
  const parts = []
  if (start > 0) parts.push({ t: '…', hit: false })
  let at = start
  for (const [a, b] of rs) {
    const from = Math.max(a, start)
    const to = Math.min(b, end)
    if (to <= from) continue
    if (from > at) parts.push({ t: text.slice(at, from), hit: false })
    parts.push({ t: text.slice(from, to), hit: true })
    at = to
  }
  if (at < end) parts.push({ t: text.slice(at, end), hit: false })
  if (end < text.length) parts.push({ t: '…', hit: false })
  return parts
}

export const tokensOf = (query) => [...new Set(fold(query).split(' ').filter((t) => t.length >= 2))]

export function search(query, limit = 10) {
  const tokens = tokensOf(query)
  if (!tokens.length) return []

  const results = []
  index.forEach(({ lesson, fields }, order) => {
    const best = new Array(tokens.length).fill(0)
    const hits = []

    for (const field of fields) {
      const ranges = []
      let matched = 0
      let quality = 0
      tokens.forEach((token, t) => {
        let top = 0
        for (const word of field.words) {
          const m = match(word.w, token)
          if (!m.q) continue
          ranges.push([word.i, word.i + (word.whole ? word.span : m.len)])
          top = Math.max(top, m.q)
        }
        if (top) {
          matched += 1
          quality += top
          best[t] = Math.max(best[t], top * field.weight)
        }
      })
      if (matched) hits.push({ field, ranges, matched, quality })
    }

    if (best.some((b) => b === 0)) return // every word of the query has to be found

    let score = best.reduce((a, b) => a + b, 0)
    // A single place holding all the words is a better answer than words scattered around.
    const together = hits.filter((h) => h.matched === tokens.length)
    if (together.length) score += Math.max(...together.map((h) => h.field.weight * h.quality)) * 0.5

    const nameHit = hits.find((h) => h.field.kind === 'name')
    const titled = nameHit?.matched === tokens.length

    // Which line to show under the title.
    const shown = hits.filter((h) => !NOT_SHOWN.has(h.field.kind))
    shown.sort((a, b) => b.matched - a.matched || b.field.weight * b.quality - a.field.weight * a.quality)
    let pick = shown[0]
    if (titled || !pick) pick = hits.find((h) => h.field.kind === 'short') ?? { field: fields.find((f) => f.kind === 'short'), ranges: [] }

    const field = pick.field
    results.push({
      lesson,
      order,
      score: score + (titled ? 20 : 0),
      title: excerpt(lesson.name, nameHit?.ranges ?? [], Infinity),
      where: titled || ['short', 'full'].includes(field.kind) ? null : field.where,
      parts: excerpt(field.text, pick.ranges),
      hash: titled || !field.hash ? lesson.id : field.hash,
    })
  })

  results.sort((a, b) => b.score - a.score || a.order - b.order)
  return results.slice(0, limit)
}

// Ideas shown when the box is empty. Each one finds something (see the tests).
export const suggestions = ['ping', 'port 443', 'subnet mask', 'certificate', 'wifi']

const normalize = (value) =>
  value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
export function findPages(index, query, scope = '') {
  const words = [...new Set(normalize(query).split(' ').filter(Boolean))]
  if (!words.length && query.trim()) return []
  return index
    .filter((x) => !scope || (x.scopes.includes(scope) && x.key !== scope))
    .map((item) => {
      const title = normalize(item.title),
        summary = normalize(item.label + ' ' + item.summary)
      const body = normalize(item.text + ' ' + item.scopes.join(' '))
      const weights = words.map((w) =>
        title.includes(w)
          ? 10
          : summary.includes(w)
            ? 5
            : body.includes(w)
              ? 1
              : 0,
      )
      return {
        item,
        score: weights.includes(0) ? -1 : weights.reduce((a, b) => a + b, 0),
      }
    })
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item)
}

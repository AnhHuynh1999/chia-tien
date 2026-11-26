// Groups have no accounts, so the browser remembers which ones you opened.
export type Recent = { id: string; name: string }
const KEY = 'chia-tien:recent'

export function readRecent(): Recent[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function rememberGroup(g: Recent) {
  try {
    const list = [g, ...readRecent().filter((x) => x.id !== g.id)].slice(0, 8)
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // storage blocked (private mode) — nothing to remember
  }
}

export type Share = { m: number; a: number }
export type Transfer = { from: number; to: number; amount: number }
type ExpenseLike = { payerId: number; amount: number; shares: Share[] }

/** Split an integer VND amount equally; leftover đồng go to the first members. */
export function splitEqual(amount: number, memberIds: number[]): Share[] {
  const base = Math.floor(amount / memberIds.length)
  let rest = amount - base * memberIds.length
  return memberIds.map((m) => ({ m, a: base + (rest-- > 0 ? 1 : 0) }))
}

/** Net per member: what they paid minus their share. Positive = is owed money. */
export function netBalances(memberIds: number[], expenses: ExpenseLike[]) {
  const net = new Map(memberIds.map((id) => [id, 0]))
  for (const e of expenses) {
    net.set(e.payerId, (net.get(e.payerId) ?? 0) + e.amount)
    for (const s of e.shares) net.set(s.m, (net.get(s.m) ?? 0) - s.a)
  }
  return net
}

// ponytail: greedy (largest debtor pays largest creditor) gives at most n-1 transfers.
// The true minimum is NP-hard; greedy matches it for typical group sizes.
export function settle(net: Map<number, number>): Transfer[] {
  const cred = [...net].filter(([, v]) => v > 0).map(([id, v]) => ({ id, v }))
  const debt = [...net].filter(([, v]) => v < 0).map(([id, v]) => ({ id, v: -v }))
  const out: Transfer[] = []
  while (cred.length && debt.length) {
    cred.sort((a, b) => b.v - a.v)
    debt.sort((a, b) => b.v - a.v)
    const c = cred[0]
    const d = debt[0]
    const x = Math.min(c.v, d.v)
    out.push({ from: d.id, to: c.id, amount: x })
    c.v -= x
    d.v -= x
    if (!c.v) cred.shift()
    if (!d.v) debt.shift()
  }
  return out
}

const fmt = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
export const vnd = (n: number) => fmt.format(n)

/** Accepts "150000", "150.000", "150k", "1.5tr", "1,5tr". Returns null when invalid. */
export function parseAmount(input: string): number | null {
  const m = input.trim().toLowerCase().match(/^([\d.,\s]+?)\s*(k|tr)?$/)
  if (!m) return null
  const raw = m[1].replace(/\s/g, '')
  const n = m[2]
    ? Math.round(Number(raw.replace(',', '.')) * (m[2] === 'k' ? 1e3 : 1e6))
    : Number(raw.replace(/[.,]/g, ''))
  return Number.isSafeInteger(n) && n > 0 && n <= 1e12 ? n : null
}

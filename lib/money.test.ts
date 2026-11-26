import { test } from 'node:test'
import assert from 'node:assert/strict'
import { netBalances, parseAmount, settle, splitEqual } from './money.ts'

test('splitEqual keeps every đồng', () => {
  const s = splitEqual(100, [1, 2, 3])
  assert.deepEqual(s.map((x) => x.a), [34, 33, 33])
})

test('settle clears all balances with at most n-1 transfers', () => {
  const ids = [1, 2, 3, 4]
  const net = netBalances(ids, [
    { payerId: 1, amount: 2400000, shares: splitEqual(2400000, ids) },
    { payerId: 2, amount: 680000, shares: splitEqual(680000, ids) },
    { payerId: 4, amount: 180000, shares: splitEqual(180000, [2, 3, 4]) }
  ])
  const t = settle(net)
  assert.ok(t.length <= ids.length - 1)
  for (const { from, to, amount } of t) {
    net.set(from, net.get(from)! + amount)
    net.set(to, net.get(to)! - amount)
  }
  assert.ok([...net.values()].every((v) => v === 0))
})

test('settle on an even group returns nothing', () => {
  assert.deepEqual(settle(new Map([[1, 0], [2, 0]])), [])
})

test('parseAmount understands Vietnamese shorthand', () => {
  assert.equal(parseAmount('150000'), 150000)
  assert.equal(parseAmount('150.000'), 150000)
  assert.equal(parseAmount('150k'), 150000)
  assert.equal(parseAmount('1.5tr'), 1500000)
  assert.equal(parseAmount('1,5 tr'), 1500000)
  assert.equal(parseAmount('abc'), null)
  assert.equal(parseAmount('0'), null)
  assert.equal(parseAmount('-5'), null)
})

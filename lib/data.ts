import { randomBytes } from 'node:crypto'
import { sql } from './db'
import type { Share } from './money'

export type Member = { id: number; name: string }
export type Expense = {
  id: number
  description: string
  amount: number
  payerId: number
  isSettlement: boolean
  createdAt: number
  shares: Share[]
}

export async function createGroup(name: string, members: string[]) {
  const id = randomBytes(9).toString('base64url') // the link is the only key: keep it unguessable
  await sql(
    `WITH g AS (INSERT INTO groups (id, name) VALUES ($1, $2) RETURNING id)
     INSERT INTO members (group_id, name)
     SELECT g.id, t.n FROM g, unnest($3::text[]) WITH ORDINALITY AS t(n, i) ORDER BY t.i`,
    [id, name, members]
  )
  return id
}

export const getMembers = (groupId: string) =>
  sql<Member>('SELECT id, name FROM members WHERE group_id = $1 ORDER BY id', [groupId])

export async function getGroup(id: string) {
  const [group] = await sql<{ name: string }>('SELECT name FROM groups WHERE id = $1', [id])
  if (!group) return null
  const [members, rows] = await Promise.all([
    getMembers(id),
    sql<{
      id: number
      description: string
      amount: string
      payer_id: number
      is_settlement: boolean
      ts: number
      shares: Share[]
    }>(
      `SELECT e.id, e.description, e.amount::text AS amount, e.payer_id, e.is_settlement,
              extract(epoch FROM e.created_at)::float8 * 1000 AS ts,
              json_agg(json_build_object('m', s.member_id, 'a', s.amount)) AS shares
       FROM expenses e JOIN expense_shares s ON s.expense_id = e.id
       WHERE e.group_id = $1 GROUP BY e.id ORDER BY e.id DESC`,
      [id]
    )
  ])
  const expenses: Expense[] = rows.map((r) => ({
    id: r.id,
    description: r.description,
    amount: Number(r.amount),
    payerId: r.payer_id,
    isSettlement: r.is_settlement,
    createdAt: Number(r.ts),
    shares: r.shares.map((s) => ({ m: s.m, a: Number(s.a) }))
  }))
  return { name: group.name, members, expenses }
}

export async function addExpense(
  groupId: string,
  e: { description: string; amount: number; payerId: number; shares: Share[]; isSettlement?: boolean }
) {
  await sql(
    `WITH e AS (
       INSERT INTO expenses (group_id, description, amount, payer_id, is_settlement)
       VALUES ($1, $2, $3, $4, $5) RETURNING id)
     INSERT INTO expense_shares (expense_id, member_id, amount)
     SELECT e.id, t.m, t.a FROM e, unnest($6::int[], $7::int8[]) AS t(m, a)`,
    [
      groupId,
      e.description,
      e.amount,
      e.payerId,
      e.isSettlement ?? false,
      e.shares.map((s) => s.m),
      e.shares.map((s) => s.a)
    ]
  )
}

export const deleteExpense = (groupId: string, expenseId: number) =>
  sql('DELETE FROM expenses WHERE id = $1 AND group_id = $2', [expenseId, groupId])

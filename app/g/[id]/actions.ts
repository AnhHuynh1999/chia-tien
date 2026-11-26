'use server'

import { revalidatePath } from 'next/cache'
import { addExpense, deleteExpense, getMembers } from '@/lib/data'
import { parseAmount, splitEqual } from '@/lib/money'

export type ExpenseState = { error?: string; description?: string; amount?: string; ok?: number }

export async function addExpenseAction(groupId: string, _: ExpenseState, fd: FormData): Promise<ExpenseState> {
  const description = String(fd.get('description') ?? '').trim()
  const amountRaw = String(fd.get('amount') ?? '')
  const amount = parseAmount(amountRaw)
  const payerId = Number(fd.get('payer'))
  const people = [...new Set(fd.getAll('participants').map(Number))]

  const valid = new Set((await getMembers(groupId)).map((m) => m.id))
  const fail = (error: string) => ({ error, description, amount: amountRaw })
  if (!valid.size) return fail('Nhóm không tồn tại.')
  if (!description || description.length > 100) return fail('Nhập nội dung khoản chi (tối đa 100 ký tự).')
  if (!amount) return fail('Số tiền chưa hợp lệ. Ví dụ: 150000, 150k, 1.5tr')
  if (!valid.has(payerId)) return fail('Chọn người đã trả.')
  if (!people.length || people.some((id) => !valid.has(id))) return fail('Chọn ít nhất một người cùng chia.')
  if (amount < people.length) return fail('Số tiền quá nhỏ để chia.')

  await addExpense(groupId, { description, amount, payerId, shares: splitEqual(amount, people) })
  revalidatePath(`/g/${groupId}`)
  return { ok: Date.now() }
}

export async function settleAction(groupId: string, from: number, to: number, amount: number) {
  const valid = new Set((await getMembers(groupId)).map((m) => m.id))
  if (!valid.has(from) || !valid.has(to) || from === to || !Number.isSafeInteger(amount) || amount <= 0) return
  // A repayment is an expense paid by the debtor whose whole share belongs to the creditor.
  await addExpense(groupId, {
    description: 'Thanh toán',
    amount,
    payerId: from,
    shares: [{ m: to, a: amount }],
    isSettlement: true
  })
  revalidatePath(`/g/${groupId}`)
}

export async function deleteExpenseAction(groupId: string, expenseId: number) {
  await deleteExpense(groupId, expenseId)
  revalidatePath(`/g/${groupId}`)
}

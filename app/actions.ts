'use server'

import { redirect } from 'next/navigation'
import { addExpense, createGroup, getMembers } from '@/lib/data'
import { splitEqual } from '@/lib/money'

export type CreateState = { error?: string; name?: string; members?: string }

export async function createGroupAction(_: CreateState, fd: FormData): Promise<CreateState> {
  const name = String(fd.get('name') ?? '').trim()
  const membersRaw = String(fd.get('members') ?? '')
  const seen = new Set<string>()
  const members = membersRaw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()))

  const fail = (error: string) => ({ error, name, members: membersRaw })
  if (!name || name.length > 60) return fail('Tên nhóm cần từ 1 đến 60 ký tự.')
  if (members.length < 2) return fail('Nhóm cần ít nhất 2 người (không trùng tên).')
  if (members.length > 20) return fail('Tối đa 20 người một nhóm.')
  if (members.some((m) => m.length > 30)) return fail('Mỗi tên tối đa 30 ký tự.')

  redirect(`/g/${await createGroup(name, members)}`)
}

const DEMO: [string, number, number, number[]][] = [
  // description, amount, payer index, participant indexes
  ['Homestay 2 đêm', 2400000, 0, [0, 1, 2, 3]],
  ['Vé xe giường nằm khứ hồi', 1600000, 0, [0, 1, 2, 3]],
  ['Lẩu gà lá é', 680000, 1, [0, 1, 2, 3]],
  ['Thuê 2 xe máy', 600000, 2, [0, 1, 2, 3]],
  ['Cà phê săn mây', 180000, 3, [1, 2, 3]],
  ['Bánh tráng nướng chợ đêm', 120000, 2, [0, 2]]
]

export async function createDemoAction() {
  const id = await createGroup('Đà Lạt 3N2Đ', ['An', 'Bình', 'Chi', 'Dũng'])
  const ids = (await getMembers(id)).map((m) => m.id)
  for (const [description, amount, payer, who] of DEMO) {
    const people = who.map((i) => ids[i])
    await addExpense(id, { description, amount, payerId: ids[payer], shares: splitEqual(amount, people) })
  }
  redirect(`/g/${id}`)
}

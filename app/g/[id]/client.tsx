'use client'

import { startTransition, useActionState, useEffect, useState } from 'react'
import type { Member } from '@/lib/data'
import { rememberGroup } from '../../recent'
import { addExpenseAction } from './actions'

export function ExpenseForm({ groupId, members }: { groupId: string; members: Member[] }) {
  const [state, action, pending] = useActionState(addExpenseAction.bind(null, groupId), {})
  return (
    // onSubmit instead of action={}: React auto-resets action forms even on validation errors.
    // key: remount after a successful save so the form clears.
    <form
      className="form"
      key={state.ok}
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        startTransition(() => action(fd))
      }}
    >
      <label>
        Nội dung
        <input name="description" required maxLength={100} placeholder="VD: Ăn tối" defaultValue={state.description} />
      </label>
      <label>
        Số tiền (VND)
        <input
          name="amount"
          required
          inputMode="decimal"
          autoComplete="off"
          placeholder="VD: 350000, 350k, 1.2tr"
          defaultValue={state.amount}
        />
      </label>
      <label>
        Người trả
        <select name="payer" required defaultValue="">
          <option value="" disabled>
            Chọn người trả
          </option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>Chia đều cho</legend>
        <div className="chips">
          {members.map((m) => (
            <label key={m.id} className="chip">
              <input type="checkbox" name="participants" value={m.id} defaultChecked />
              <span>{m.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn" disabled={pending}>
        {pending ? 'Đang lưu…' : 'Thêm khoản chi'}
      </button>
    </form>
  )
}

export function ShareLink({ id, name }: { id: string; name: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => rememberGroup({ id, name }), [id, name])
  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={async () => {
        await navigator.clipboard.writeText(location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }}
    >
      {copied ? 'Đã sao chép ✓' : 'Sao chép link mời'}
    </button>
  )
}

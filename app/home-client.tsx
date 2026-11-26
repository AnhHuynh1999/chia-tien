'use client'

import Link from 'next/link'
import { useActionState, useEffect, useState } from 'react'
import { createGroupAction } from './actions'
import { readRecent, type Recent } from './recent'

export function CreateGroupForm() {
  const [state, action, pending] = useActionState(createGroupAction, {})
  return (
    <form action={action} className="form">
      <label>
        Tên nhóm
        <input name="name" required maxLength={60} placeholder="VD: Đà Lạt cuối tuần" defaultValue={state.name} />
      </label>
      <label>
        Thành viên <span className="hint">mỗi dòng một tên, hoặc cách nhau bằng dấu phẩy</span>
        <textarea name="members" required rows={4} placeholder={'An\nBình\nChi'} defaultValue={state.members} />
      </label>
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn" disabled={pending}>
        {pending ? 'Đang tạo…' : 'Tạo nhóm'}
      </button>
    </form>
  )
}

export function RecentGroups() {
  const [groups, setGroups] = useState<Recent[]>([])
  useEffect(() => setGroups(readRecent()), [])
  if (!groups.length) return null
  return (
    <div className="recent">
      <h3>Nhóm gần đây trên máy này</h3>
      <ul>
        {groups.map((g) => (
          <li key={g.id}>
            <Link href={`/g/${g.id}`}>{g.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

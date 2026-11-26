import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getGroup } from '@/lib/data'
import { netBalances, settle, vnd } from '@/lib/money'
import { deleteExpenseAction, settleAction } from './actions'
import { ExpenseForm, ShareLink } from './client'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const group = await getGroup((await params).id)
  // Group links are private: keep them out of search engines.
  return { title: group?.name ?? 'Không tìm thấy nhóm', robots: { index: false } }
}

const dateFmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export default async function GroupPage({ params }: Props) {
  const { id } = await params
  const group = await getGroup(id)
  if (!group) notFound()

  const { members, expenses } = group
  const name = new Map(members.map((m) => [m.id, m.name]))
  const net = netBalances(
    members.map((m) => m.id),
    expenses
  )
  const transfers = settle(net)
  const spending = expenses.filter((e) => !e.isSettlement)
  const total = spending.reduce((s, e) => s + e.amount, 0)
  const consumed = new Map(members.map((m) => [m.id, 0]))
  for (const e of spending) for (const s of e.shares) consumed.set(s.m, consumed.get(s.m)! + s.a)
  const maxConsumed = Math.max(1, ...consumed.values())

  return (
    <>
      <section className="group-head">
        <div>
          <p className="eyebrow">{members.length} thành viên</p>
          <h1>{group.name}</h1>
          <p className="muted">
            Tổng chi tiêu: <strong>{vnd(total)}</strong>
          </p>
        </div>
        <ShareLink id={id} name={group.name} />
      </section>

      <div className="grid-2">
        <section className="card">
          <h2>Thêm khoản chi</h2>
          <ExpenseForm groupId={id} members={members} />
        </section>

        <div className="stack">
          <section className="card">
            <h2>Cách thanh toán gọn nhất</h2>
            {transfers.length ? (
              <ul className="transfers">
                {transfers.map((t) => (
                  <li key={`${t.from}-${t.to}`}>
                    <span>
                      <b>{name.get(t.from)}</b> chuyển <b>{name.get(t.to)}</b>
                    </span>
                    <span className="amount">{vnd(t.amount)}</span>
                    <form action={settleAction.bind(null, id, t.from, t.to, t.amount)}>
                      <button className="btn btn-small">Đã trả</button>
                    </form>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">{expenses.length ? 'Cả nhóm đã sòng phẳng 🎉' : 'Chưa có khoản chi nào.'}</p>
            )}
          </section>

          <section className="card">
            <h2>Số dư từng người</h2>
            <ul className="balances">
              {members.map((m) => {
                const v = net.get(m.id)!
                return (
                  <li key={m.id}>
                    <div className="balance-row">
                      <span>{m.name}</span>
                      <span className={v > 0 ? 'pos' : v < 0 ? 'neg' : 'muted'}>
                        {v > 0 ? 'được nhận ' : v < 0 ? 'cần trả ' : ''}
                        {v ? vnd(Math.abs(v)) : 'không nợ ai'}
                      </span>
                    </div>
                    <div
                      className="bar"
                      title={`Phần chi tiêu: ${vnd(consumed.get(m.id)!)}`}
                      style={{ '--w': `${(consumed.get(m.id)! / maxConsumed) * 100}%` } as React.CSSProperties}
                    />
                  </li>
                )
              })}
            </ul>
            <p className="hint">Thanh ngang: phần chi tiêu của mỗi người.</p>
          </section>
        </div>
      </div>

      <section className="card">
        <h2>Lịch sử</h2>
        {expenses.length ? (
          <ul className="history">
            {expenses.map((e) => (
              <li key={e.id} className={e.isSettlement ? 'is-settlement' : undefined}>
                <div>
                  <p className="title">
                    {e.isSettlement
                      ? `${name.get(e.payerId)} đã trả ${name.get(e.shares[0].m)}`
                      : e.description}
                  </p>
                  <p className="muted small">
                    {e.isSettlement
                      ? 'Thanh toán'
                      : `${name.get(e.payerId)} trả · chia ${e.shares.length} người`}{' '}
                    · {dateFmt.format(e.createdAt)}
                  </p>
                </div>
                <span className="amount">{vnd(e.amount)}</span>
                <form action={deleteExpenseAction.bind(null, id, e.id)}>
                  <button className="icon-btn" aria-label={`Xóa ${e.description}`} title="Xóa">
                    ×
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Các khoản chi sẽ hiện ở đây.</p>
        )}
      </section>
    </>
  )
}

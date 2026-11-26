import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="card center">
      <h1>Không tìm thấy nhóm</h1>
      <p className="muted">Link có thể bị sai hoặc thiếu ký tự. Hãy hỏi lại người đã gửi link cho bạn.</p>
      <Link href="/" className="btn">
        Về trang chủ
      </Link>
    </section>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Chia Tiền — chia chi phí nhóm', template: '%s · Chia Tiền' },
  description:
    'Ghi lại chi tiêu chung của nhóm, tự tính ai nợ ai và gợi ý cách thanh toán ít giao dịch nhất. Không cần tài khoản.'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden>
              ₫
            </span>
            Chia Tiền
          </Link>
        </header>
        <main className="container">{children}</main>
        <footer className="footer">
          Dự án portfolio của Bảo Anh ·{' '}
          <a href="https://github.com/AnhHuynh1999/chia-tien">Mã nguồn</a>
        </footer>
      </body>
    </html>
  )
}

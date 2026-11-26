import { createDemoAction } from './actions'
import { CreateGroupForm, RecentGroups } from './home-client'

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>
          Đi chơi chung,
          <br />
          <span className="accent">chia tiền khỏi tính nhẩm.</span>
        </h1>
        <p className="lead">
          Ghi lại ai đã trả gì. Chia Tiền tính số dư từng người và gợi ý cách thanh toán với{' '}
          <strong>ít lượt chuyển khoản nhất</strong>. Không cần tài khoản — gửi link cho cả nhóm là
          xong.
        </p>
        <form action={createDemoAction}>
          <button className="btn btn-ghost">Xem thử với nhóm mẫu →</button>
        </form>
      </section>

      <div className="grid-2">
        <section className="card">
          <h2>Tạo nhóm mới</h2>
          <CreateGroupForm />
        </section>
        <section className="card">
          <h2>Cách hoạt động</h2>
          <ol className="steps">
            <li>
              <b>Tạo nhóm</b> và nhập tên các thành viên.
            </li>
            <li>
              <b>Ghi khoản chi</b>: ai trả, bao nhiêu, chia cho những ai. Gõ nhanh kiểu{' '}
              <code>150k</code> hay <code>1.5tr</code> đều được.
            </li>
            <li>
              <b>Xem số dư</b> và danh sách chuyển khoản gọn nhất để cả nhóm về 0.
            </li>
          </ol>
          <RecentGroups />
        </section>
      </div>
    </>
  )
}

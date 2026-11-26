# Chia Tiền

Ứng dụng chia chi phí nhóm (đi du lịch, ở ghép, ăn chung). Ghi lại ai đã trả gì, app tính số dư từng người và gợi ý **cách thanh toán ít lượt chuyển khoản nhất**. Không cần tài khoản — mỗi nhóm có một link riêng, gửi cho cả nhóm là dùng được.

## Tính năng

- Tạo nhóm hoặc mở **nhóm mẫu** để xem thử ngay
- Ghi khoản chi, chia đều cho những người được chọn; gõ nhanh `150k`, `1.5tr`, `150.000`
- Số dư từng người và danh sách chuyển khoản gọn nhất (thuật toán greedy, tối đa n−1 giao dịch)
- Đánh dấu "Đã trả" để ghi nhận thanh toán; xóa khoản chi
- Chia đều không lệch đồng nào (phần dư chia cho người đầu danh sách)
- Nhớ các nhóm đã mở trên trình duyệt; link nhóm không bị index bởi công cụ tìm kiếm
- Giao diện sáng/tối, responsive

## Công nghệ

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Postgres (Neon khi deploy, PGlite khi chạy local) · SQL thuần, không ORM.

## Chạy local

```bash
npm install
npm run dev     # http://localhost:3000 — dữ liệu lưu trong ./.pglite, không cần cài Postgres
npm test        # test logic chia tiền
```

## Deploy

Import repo vào Vercel, thêm Neon Postgres từ tab **Storage** (tự tạo biến `DATABASE_URL`). Bảng được tạo tự động ở lần chạy đầu.

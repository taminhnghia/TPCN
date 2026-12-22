# Ginseng Corporate Website V1.0

Website doanh nghiệp kết hợp thương mại điện tử chuyên ngành cao sâm, nhân sâm, cao thảo dược và thực phẩm bảo vệ sức khỏe.

## 1. Kiến trúc & Công nghệ
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, React Router v7
- **State & Data**: TanStack Query, React Hook Form + Zod, Context Store (Demo Mode persistent `localStorage`)
- **Charts & QR**: Recharts, `qrcode.react`
- **Database Schema**: Supabase PostgreSQL (`supabase/migrations/001_initial_schema.sql`) + RLS policies
- **Hosting**: Vercel (`vercel.json` kèm SPA rewrite)

## 2. Hai chế độ vận hành
1. **Demo Mode (mặc định khi chưa có `.env` Supabase)**: Chạy ngay với dữ liệu mẫu (8 danh mục, 16 sản phẩm gồm 4 combo, 4 bộ quà tặng, 12 bài viết, 3 banners, 8 FAQ, 10 đơn hàng demo, 5 hồ sơ đại lý demo). Trạng thái Demo Mode luôn hiển thị minh bạch trong Checkout và `/admin`. Không thực hiện giao dịch tài chính thật.
2. **Production Mode**: Khai báo `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`, chạy migration trong thư mục `supabase/migrations/`, chuyển checkout sang endpoint kiểm tra giá/tồn kho phía server.

## 3. Chạy local
```bash
npm install
npm run dev
```

Build kiểm thử:
```bash
npm run lint
npm run build
```

## 4. Triển khai lên Vercel
1. Đẩy mã nguồn lên GitHub.
2. Import repository vào Vercel.
3. Giữ nguyên Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`.
4. (Tùy chọn Production) Thêm biến môi trường từ `.env.example`.
5. Deploy — file `vercel.json` đã cấu hình rewrite giúp refresh mọi route con (`/shop`, `/products/:slug`, `/admin`, ...) không bị lỗi 404.

Xem thêm danh mục rà soát trước khi thương mại hóa tại [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md).

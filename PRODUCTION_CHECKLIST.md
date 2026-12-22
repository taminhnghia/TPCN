# PRODUCTION READINESS CHECKLIST

Tài liệu rà soát các hạng mục bắt buộc trước khi chuyển từ **Demo Mode** sang **Production Mode** và thương mại hóa chính thức.

---

## 1. Ready (Đã sẵn sàng trong V1.0)
- [x] Giao diện chuẩn Luxury Corporate E-commerce (Forest Green `#203C30`, Deep Green `#142C24`, Champagne Gold `#C8A96B`, Ivory `#F8F5EC`).
- [x] Đầy đủ 26+ routes công khai và trang quản trị `/admin` với 20 phân hệ.
- [x] Responsive Desktop / Tablet / Mobile + Mobile sticky Add-to-Cart trên trang sản phẩm.
- [x] Đa ngôn ngữ Tiếng Việt (mặc định) và English (`I18nContext`).
- [x] Giỏ hàng, mã giảm giá, tính phí ship theo adapter, Checkout COD/Chuyển khoản, Tra cứu đơn hàng, Yêu thích.
- [x] Form đăng ký đại lý & nhà phân phối (React Hook Form + Zod) lưu vào CRM `/admin` (không mô hình đa cấp).
- [x] Cảnh báo bắt buộc cho thực phẩm bảo vệ sức khỏe và cơ chế ẩn tài liệu chưa xác minh trên `/quality`.
- [x] Dynamic Brand Settings đồng bộ tên, màu sắc, font chữ, hotline, thông tin ngân hàng toàn website.
- [x] SEO dynamic meta tags, canonical URL, Schema.org JSON-LD (`Organization`, `Product`, `Article`), `sitemap.xml`, `robots.txt`.
- [x] PWA Web App Manifest (`manifest.webmanifest`), PNG icons (`192x192`, `512x512`, `maskable`, `apple-touch-icon`), safe Service Worker (bỏ qua `/admin`, `/checkout`, `/account`, API).
- [x] `vercel.json` cấu hình SPA rewrite tránh lỗi 404 khi tải lại trang.
- [x] Supabase PostgreSQL migration (`supabase/migrations/001_initial_schema.sql`) kèm RLS baseline policies.

## 2. Pending Configuration (Chờ cấu hình hạ tầng)
- [ ] **Supabase Project**: Tạo project, chạy migration `001_initial_schema.sql`, cấu hình `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` trên Vercel.
- [ ] **Supabase Authentication & Storage**: Bật Email/Password auth cho Admin, tạo bucket ảnh sản phẩm & hồ sơ PDF nội bộ có phân quyền.
- [ ] **Domain & SSL**: Trỏ tên miền chính thức trên Vercel, cập nhật `APP_URL` và `sitemap.xml`.
- [ ] **Server-side Checkout API**: Xây dựng endpoint kiểm tra lại giá bán, tồn kho, chiết khấu và tổng tiền phía server trước khi tạo đơn thật.
- [ ] **Email Service**: Tích hợp Resend / SendGrid / AWS SES để gửi xác nhận đơn hàng và thông báo đăng ký đại lý.
- [ ] **Payment Gateway**: Cấu hình server-side keys cho PayOS / VNPay / MoMo (nếu mở thanh toán trực tuyến ngoài COD & chuyển khoản).
- [ ] **Shipping Service**: Cấu hình token GHN / GHTK / Viettel Post để tính phí thật và tạo vận đơn tự động.
- [ ] **Backup**: Bật lịch sao lưu tự động trên Supabase PostgreSQL.

## 3. Pending Verification (Bắt buộc xác minh pháp lý & dữ liệu)
- [ ] **Thông tin doanh nghiệp**: Tên pháp nhân, mã số thuế, địa chỉ trụ sở, hotline, email, số tài khoản ngân hàng.
- [ ] **Bộ nhận diện chính thức**: Logo ngang, logo dọc, favicon, bộ ảnh chụp sản phẩm thật (thay toàn bộ ảnh Demo).
- [ ] **Danh mục & giá bán chính thức**: SKU, barcode, biến thể quy cách, giá bán lẻ, giá sỉ, tồn kho thực tế.
- [ ] **Hồ sơ công bố sản phẩm & phiếu kiểm nghiệm**: Tải file PDF thật và bật “Đã xác minh hiển thị” trong Admin → Quality Documents.
- [ ] **Nội dung quảng cáo được duyệt**: Rà soát mọi câu chữ công dụng đối với nhóm thực phẩm bảo vệ sức khỏe theo quy định Việt Nam; đính kèm giấy xác nhận nội dung quảng cáo nếu triển khai quảng cáo.
- [ ] **Chính sách pháp lý**: Rà soát cùng luật sư các trang `/privacy`, `/terms`, `/shipping`, `/returns`, `/payment-policy`.
- [ ] **Thủ tục thông báo / đăng ký website TMĐT**: Kiểm tra nghĩa vụ thông báo hoặc đăng ký với cơ quan quản lý nhà nước (Bộ Công Thương) theo đúng mô hình bán hàng.
- [ ] **Security Review**: Kiểm tra RLS policies, rate limiting các form công khai, chống XSS/CSRF trước khi mở public.
- [ ] **Quy trình vận hành đơn hàng**: Phân công nhân sự xác nhận đơn, đóng gói, xuất hóa đơn VAT, xử lý đổi trả.

## 4. Optional (Mở rộng sau V1.0)
- [ ] Tích hợp Google Analytics 4, Google Search Console, Google Tag Manager, Meta Pixel, TikTok Pixel (sau khi có cookie consent).
- [ ] Mở rộng ngôn ngữ tiếng Hàn (`ko`) và tiếng Trung (`zh`).
- [ ] Kết nối API Adapters: NEXO ERP, VinaOffice, SOCIVI, n8n Automation.
- [ ] Triển khai truy xuất nguồn gốc QR theo từng lô hàng (khi có hệ thống quản lý lô thực tế).

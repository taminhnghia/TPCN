-- =============================================================================
-- DEMO SEED DATA FOR SUPABASE (Optional — for staging/evaluation only)
-- WARNING: Do not load Demo Data into a live Production commercial catalog.
-- =============================================================================

INSERT INTO roles (code, name, description) VALUES
  ('super_admin', 'Super Admin', 'Toàn quyền hệ thống và cấu hình bảo mật'),
  ('administrator', 'Administrator', 'Quản trị vận hành danh mục, đơn hàng, báo cáo'),
  ('sales_staff', 'Sales Staff', 'Xử lý đơn hàng và hồ sơ đại lý'),
  ('content_editor', 'Content Editor', 'Quản trị bài viết, banner, CMS'),
  ('customer', 'Customer', 'Khách hàng mua sắm trực tuyến')
ON CONFLICT (code) DO NOTHING;

INSERT INTO categories (slug, name_vi, name_en, description_vi, sort_order, is_active) VALUES
  ('cao-hong-sam', 'Cao hồng sâm', 'Red Ginseng Extract', 'Dòng cao cô đặc từ hồng sâm chế biến chuẩn hóa (Demo).', 1, true),
  ('cao-hac-sam', 'Cao hắc sâm', 'Black Ginseng Extract', 'Chiết xuất cô đặc từ củ sâm hấp sấy nhiều chu kỳ (Demo).', 2, true),
  ('cao-nhan-sam', 'Cao nhân sâm', 'Ginseng Root Extract', 'Dòng cao nhân sâm truyền thống (Demo).', 3, true),
  ('sam-dang-stick', 'Sâm dạng stick', 'Ginseng Stick Sachets', 'Định lượng tiện lợi từng gói (Demo).', 4, true),
  ('cao-thao-duoc', 'Cao thảo dược', 'Herbal Extracts', 'Phối hợp nhân sâm và thảo mộc truyền thống (Demo).', 5, true),
  ('dong-trung-ha-thao', 'Đông trùng hạ thảo', 'Cordyceps Blends', 'Chiết xuất đông trùng hạ thảo nuôi cấy (Demo).', 6, true),
  ('linh-chi', 'Linh chi', 'Lingzhi Reishi', 'Cao linh chi nguyên vị (Demo).', 7, true),
  ('qua-tang-suc-khoe', 'Quà tặng sức khỏe', 'Wellness Gift Sets', 'Hộp quà biếu cha mẹ, Tết và doanh nghiệp (Demo).', 8, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO brand_settings (
  brand_name, legal_name, slogan_vi, slogan_en,
  legal_disclaimer_vi, legal_disclaimer_en,
  announcement_enabled, announcement_text_vi
) VALUES (
  'Ginseng Heritage',
  'Đơn vị doanh nghiệp (Demo – Chờ cập nhật pháp nhân chính thức)',
  'Trân quý sức khỏe mỗi ngày.',
  'Honoring daily vitality with botanical clarity.',
  'Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.',
  'This product is not a medicine and is not intended to replace medical treatment.',
  true,
  'Miễn phí vận chuyển cho đơn hàng từ 2.000.000₫ (Demo Mode)'
);

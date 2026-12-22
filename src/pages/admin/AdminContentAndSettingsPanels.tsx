import React, { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatCurrency, generateId, slugify } from '@/src/lib/utils';
import type { HeroBanner, JournalPost, PublishStatus, QualityDocument, StoreLocation } from '@/src/types/domain';
import { ASSETS } from '@/src/data/seedData';

export const ReviewsPanel: React.FC = () => {
  const { reviews, updateReviewStatus, deleteReview } = useStore();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Kiểm duyệt đánh giá ({reviews.length})</h1>
      <p className="text-xs text-[#616D65]">Không duyệt các đánh giá chứa nội dung khẳng định chữa bệnh hoặc không xác thực.</p>
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white border border-[#203C30]/12 p-5 flex flex-wrap justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#142C24]">{r.authorName} · {r.rating}/5 sao · {r.status}</p>
              <p className="text-sm text-[#4A584F] mt-1">{r.comment}</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button type="button" onClick={() => updateReviewStatus(r.id, 'approved')} className="underline text-[#203C30]">Duyệt</button>
              <button type="button" onClick={() => updateReviewStatus(r.id, 'rejected')} className="underline text-[#8A5A1A]">Từ chối</button>
              <button type="button" onClick={() => deleteReview(r.id)} className="text-[#9B2C2C]">Xóa</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const JournalPanel: React.FC = () => {
  const { journalPosts, upsertPost, deletePost } = useStore();
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<PublishStatus>('draft');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const post: JournalPost = {
      id: generateId('post'),
      slug: slugify(title),
      title: { vi: title.trim(), en: title.trim() },
      category: 'knowledge',
      excerpt: { vi: excerpt || 'Tóm tắt bài viết.', en: excerpt || 'Article excerpt.' },
      content: { vi: content || 'Nội dung đang biên tập.', en: content || 'Content in draft.' },
      author: 'Ban Biên Tập',
      readTimeMinutes: 4,
      imageUrl: ASSETS.heroExtract,
      status,
      publishedAt: new Date().toISOString().slice(0, 10),
      seoTitle: title.trim(),
      seoDescription: excerpt || title.trim(),
    };
    upsertPost(post);
    setTitle('');
    setExcerpt('');
    setContent('');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Quản lý bài viết ({journalPosts.length})</h1>
      <form onSubmit={handleAdd} className="bg-white border border-[#203C30]/12 p-6 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề bài viết *" className="md:col-span-2 px-3 py-2 border border-[#203C30]/20 text-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value as PublishStatus)} className="px-3 py-2 border border-[#203C30]/20 text-sm bg-white">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Mô tả ngắn" className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        <textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Nội dung bài viết..." className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Đăng / Lưu nháp</button>
      </form>
      <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#203C30]/12 text-left text-xs text-[#74877A]">
              <th className="py-3 px-4">Tiêu đề</th>
              <th className="py-3 px-4">Chuyên mục</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#203C30]/8">
            {journalPosts.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-medium">{p.title.vi}</td>
                <td className="py-3 px-4 text-xs text-[#616D65]">{p.category}</td>
                <td className="py-3 px-4">
                  <select
                    value={p.status}
                    onChange={(e) => upsertPost({ ...p, status: e.target.value as PublishStatus })}
                    className="px-2 py-1 border border-[#203C30]/20 text-xs bg-white"
                  >
                    <option value="draft">draft</option>
                    <option value="published">published</option>
                    <option value="scheduled">scheduled</option>
                    <option value="archived">archived</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => deletePost(p.id)} className="text-[#9B2C2C]"><Trash2 className="w-4 h-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const PagesPanel: React.FC = () => {
  const { staticPages, upsertStaticPage, homepageSections, updateHomepageSections } = useStore();
  const [selectedSlug, setSelectedSlug] = useState(staticPages[0]?.slug || 'privacy');
  const page = staticPages.find((p) => p.slug === selectedSlug);

  const moveSection = (index: number, dir: -1 | 1) => {
    const sorted = [...homepageSections].sort((a, b) => a.sortOrder - b.sortOrder);
    const target = index + dir;
    if (target < 0 || target >= sorted.length) return;
    [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
    updateHomepageSections(sorted.map((s, i) => ({ ...s, sortOrder: i + 1 })));
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl text-[#142C24]">CMS Trang chủ &amp; Trang chính sách</h1>
      <div className="bg-white border border-[#203C30]/12 p-6 space-y-3">
        <h2 className="text-sm font-semibold text-[#142C24]">Bật / tắt và sắp xếp các Section trang chủ</h2>
        <div className="divide-y divide-[#203C30]/8">
          {[...homepageSections].sort((a, b) => a.sortOrder - b.sortOrder).map((sec, idx) => (
            <div key={sec.id} className="py-2.5 flex items-center justify-between text-sm">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sec.enabled}
                  onChange={() =>
                    updateHomepageSections(
                      homepageSections.map((s) => (s.id === sec.id ? { ...s, enabled: !s.enabled } : s))
                    )
                  }
                  className="accent-[#203C30]"
                />
                <span>{sec.label}</span>
              </label>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => moveSection(idx, -1)} className="p-1 border border-[#203C30]/15"><ArrowUp className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => moveSection(idx, 1)} className="p-1 border border-[#203C30]/15"><ArrowDown className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {page && (
        <div className="bg-white border border-[#203C30]/12 p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {staticPages.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSelectedSlug(p.slug)}
                className={`px-3 py-1.5 text-xs border ${selectedSlug === p.slug ? 'bg-[#203C30] text-[#F8F5EC] border-[#203C30]' : 'border-[#203C30]/20'}`}
              >
                {p.title.vi}
              </button>
            ))}
          </div>
          <textarea
            rows={8}
            value={page.body.vi}
            onChange={(e) => upsertStaticPage({ ...page, body: { ...page.body, vi: e.target.value }, updatedAt: new Date().toISOString().slice(0, 10) })}
            className="w-full p-3 border border-[#203C30]/20 text-sm leading-relaxed"
          />
        </div>
      )}
    </div>
  );
};

export const BannersPanel: React.FC = () => {
  const { banners, upsertBanner, deleteBanner } = useStore();
  const [title, setTitle] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || banners.length >= 5) return;
    const b: HeroBanner = {
      id: generateId('bn'),
      eyebrow: { vi: 'Bộ sưu tập mới', en: 'Featured Collection' },
      title: { vi: title.trim(), en: title.trim() },
      subtitle: { vi: 'Nội dung banner mẫu.', en: 'Sample banner subtitle.' },
      primaryCtaLabel: { vi: 'Khám phá', en: 'Explore' },
      primaryCtaHref: '/shop',
      secondaryCtaLabel: { vi: 'Tìm hiểu thêm', en: 'Learn more' },
      secondaryCtaHref: '/about',
      imageUrl: ASSETS.heroExtract,
      active: true,
      sortOrder: banners.length + 1,
    };
    upsertBanner(b);
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Hero Banners ({banners.length}/5)</h1>
      {banners.length < 5 && (
        <form onSubmit={handleAdd} className="bg-white border border-[#203C30]/12 p-5 flex gap-3">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề banner mới..." className="flex-1 px-3 py-2 border border-[#203C30]/20 text-sm" />
          <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium"><Plus className="w-3.5 h-3.5 inline mr-1" />Thêm</button>
        </form>
      )}
      <div className="space-y-3">
        {banners.map((b) => (
          <div key={b.id} className="bg-white border border-[#203C30]/12 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img src={b.imageUrl} alt={b.title.vi} className="w-24 h-14 object-cover" />
              <div>
                <p className="font-semibold text-sm text-[#142C24]">{b.title.vi}</p>
                <p className="text-xs text-[#616D65]">{b.primaryCtaHref}</p>
              </div>
            </div>
            <div className="flex gap-3 text-xs">
              <button type="button" onClick={() => upsertBanner({ ...b, active: !b.active })} className="underline text-[#203C30]">
                {b.active ? 'Đang bật' : 'Đã ẩn'}
              </button>
              <button type="button" onClick={() => deleteBanner(b.id)} className="text-[#9B2C2C]">Xóa</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MediaLibraryPanel: React.FC = () => {
  const { mediaAssets, addMediaAsset, deleteMediaAsset } = useStore();
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Thư viện Media ({mediaAssets.length})</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim() || !url.trim()) return;
          addMediaAsset({ title, url, alt: title, category: 'editorial' });
          setTitle('');
          setUrl('');
        }}
        className="bg-white border border-[#203C30]/12 p-5 flex flex-wrap gap-3"
      >
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tên / Alt text" className="px-3 py-2 border border-[#203C30]/20 text-sm flex-1 min-w-[180px]" />
        <input required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="URL hình ảnh" className="px-3 py-2 border border-[#203C30]/20 text-sm flex-1 min-w-[220px]" />
        <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Thêm</button>
      </form>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {mediaAssets.map((m) => (
          <div key={m.id} className="bg-white border border-[#203C30]/12 overflow-hidden">
            <img src={m.url} alt={m.alt} className="w-full aspect-[4/3] object-cover" />
            <div className="p-3 flex justify-between items-center gap-2 text-xs">
              <span className="truncate font-medium">{m.title}</span>
              <button type="button" onClick={() => deleteMediaAsset(m.id)} className="text-[#9B2C2C] shrink-0">Xóa</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StoreLocationsPanel: React.FC = () => {
  const { stores, upsertStore, deleteStore } = useStore();
  const [name, setName] = useState('');
  const [city, setCity] = useState('TP. Hồ Chí Minh');
  const [address, setAddress] = useState('');

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Hệ thống điểm bán</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !address.trim()) return;
          const s: StoreLocation = {
            id: generateId('store'),
            name,
            city,
            address,
            region: city === 'Hà Nội' ? 'north' : city === 'Đà Nẵng' ? 'central' : 'south',
            phone: '0900 000 000',
            hours: '08:30 – 20:00',
            type: 'showroom',
            active: true,
          };
          upsertStore(s);
          setName('');
          setAddress('');
        }}
        className="bg-white border border-[#203C30]/12 p-5 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên điểm bán" className="px-3 py-2 border border-[#203C30]/20 text-sm" />
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Thành phố" className="px-3 py-2 border border-[#203C30]/20 text-sm" />
        <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Địa chỉ" className="px-3 py-2 border border-[#203C30]/20 text-sm" />
        <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Thêm điểm bán</button>
      </form>
      <div className="space-y-2.5">
        {stores.map((s) => (
          <div key={s.id} className="bg-white border border-[#203C30]/12 p-4 flex justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold text-[#142C24]">{s.name}</p>
              <p className="text-xs text-[#616D65]">{s.address} · {s.city}</p>
            </div>
            <button type="button" onClick={() => deleteStore(s.id)} className="text-xs text-[#9B2C2C]">Xóa</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const QualityDocsPanel: React.FC = () => {
  const { qualityDocuments, upsertQualityDoc, deleteQualityDoc } = useStore();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Hồ sơ chất lượng &amp; chứng nhận</h1>
      <p className="text-xs text-[#8A5A1A]">Chỉ các hồ sơ bật “Đã xác minh hiển thị” mới xuất hiện trên trang /quality công khai.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim() || !title.trim()) return;
          const doc: QualityDocument = {
            id: generateId('doc'),
            code: code.trim().toUpperCase(),
            title: { vi: title, en: title },
            issuer: 'Cần bổ sung',
            category: 'disclosure',
            issueDate: new Date().toISOString().slice(0, 10),
            verifiedByAdmin: false,
            isDemoPlaceholder: true,
            notes: { vi: 'Hồ sơ chờ xác minh.', en: 'Pending verification.' },
          };
          upsertQualityDoc(doc);
          setCode('');
          setTitle('');
        }}
        className="bg-white border border-[#203C30]/12 p-5 flex flex-wrap gap-3"
      >
        <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Mã hồ sơ" className="px-3 py-2 border border-[#203C30]/20 text-sm font-mono" />
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tên tài liệu" className="flex-1 px-3 py-2 border border-[#203C30]/20 text-sm" />
        <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Thêm hồ sơ</button>
      </form>
      <div className="space-y-3">
        {qualityDocuments.map((d) => (
          <div key={d.id} className="bg-white border border-[#203C30]/12 p-5 flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="font-mono text-xs text-[#74877A]">{d.code} · {d.category}</p>
              <p className="font-semibold text-sm text-[#142C24]">{d.title.vi}</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => upsertQualityDoc({ ...d, verifiedByAdmin: !d.verifiedByAdmin })}
                className="underline text-[#203C30]"
              >
                {d.verifiedByAdmin ? 'Đã xác minh hiển thị' : 'Chưa duyệt (đang ẩn)'}
              </button>
              <button type="button" onClick={() => deleteQualityDoc(d.id)} className="text-[#9B2C2C]">Xóa</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SeoSettingsPanel: React.FC = () => {
  const { brandSettings, updateBrandSettings, trackingSettings, updateTrackingSettings } = useStore();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Cấu hình SEO &amp; Tracking</h1>
      <div className="bg-white border border-[#203C30]/12 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#142C24]">SEO mặc định toàn trang</h2>
        <input value={brandSettings.seoTitle} onChange={(e) => updateBrandSettings({ seoTitle: e.target.value })} placeholder="SEO Title" className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        <textarea rows={2} value={brandSettings.seoDescription} onChange={(e) => updateBrandSettings({ seoDescription: e.target.value })} placeholder="SEO Description" className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        <input value={brandSettings.seoKeywords} onChange={(e) => updateBrandSettings({ seoKeywords: e.target.value })} placeholder="Keywords" className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
      </div>
      <div className="bg-white border border-[#203C30]/12 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#142C24]">Mã theo dõi (chỉ kích hoạt khi đã cấu hình + có sự đồng ý)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input value={trackingSettings.ga4Id} onChange={(e) => updateTrackingSettings({ ga4Id: e.target.value })} placeholder="GA4 Measurement ID (G-...)" className="px-3 py-2 border border-[#203C30]/20 text-sm font-mono" />
          <input value={trackingSettings.gtmId} onChange={(e) => updateTrackingSettings({ gtmId: e.target.value })} placeholder="GTM ID (GTM-...)" className="px-3 py-2 border border-[#203C30]/20 text-sm font-mono" />
          <input value={trackingSettings.metaPixelId} onChange={(e) => updateTrackingSettings({ metaPixelId: e.target.value })} placeholder="Meta Pixel ID" className="px-3 py-2 border border-[#203C30]/20 text-sm font-mono" />
          <input value={trackingSettings.tiktokPixelId} onChange={(e) => updateTrackingSettings({ tiktokPixelId: e.target.value })} placeholder="TikTok Pixel ID" className="px-3 py-2 border border-[#203C30]/20 text-sm font-mono" />
        </div>
      </div>
    </div>
  );
};

export const ReportsPanel: React.FC = () => {
  const { orders } = useStore();
  const statusCounts = ['pending', 'confirmed', 'preparing', 'shipping', 'delivered', 'cancelled'].map((st) => ({
    name: st,
    value: orders.filter((o) => o.status === st).length,
  })).filter((i) => i.value > 0);
  const colors = ['#C8A96B', '#74877A', '#203C30', '#142C24', '#3D6351', '#A68080'];
  const totalRev = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Báo cáo doanh thu (Demo Data)</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#203C30]/12 p-6">
          <p className="text-xs text-[#74877A]">Tổng doanh thu hợp lệ</p>
          <p className="text-3xl font-semibold text-[#142C24] tabular-nums mt-1">{formatCurrency(totalRev, 'vi')}</p>
          <p className="text-xs text-[#616D65] mt-2">Số đơn hàng: {orders.length}</p>
        </div>
        <div className="bg-white border border-[#203C30]/12 p-6 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusCounts} dataKey="value" nameKey="name" outerRadius={75} label>
                {statusCounts.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const UsersRolesPanel: React.FC = () => (
  <div className="space-y-6">
    <h1 className="font-display text-3xl text-[#142C24]">Phân quyền RBAC</h1>
    <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#203C30]/12 text-left text-xs text-[#74877A]">
            <th className="py-3 px-4">Vai trò</th>
            <th className="py-3 px-4">Phạm vi quyền hạn</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#203C30]/8">
          <tr><td className="py-3 px-4 font-mono">super_admin</td><td className="py-3 px-4">Toàn quyền quản trị, System Settings, Brand Settings, Audit Logs.</td></tr>
          <tr><td className="py-3 px-4 font-mono">administrator</td><td className="py-3 px-4">Quản lý sản phẩm, đơn hàng, đại lý, chứng nhận, báo cáo.</td></tr>
          <tr><td className="py-3 px-4 font-mono">sales_staff</td><td className="py-3 px-4">Xem sản phẩm, xử lý đơn hàng, khách hàng và hồ sơ đại lý.</td></tr>
          <tr><td className="py-3 px-4 font-mono">content_editor</td><td className="py-3 px-4">Quản lý bài viết, trang tĩnh, banners, media library, đánh giá.</td></tr>
          <tr><td className="py-3 px-4 font-mono">customer</td><td className="py-3 px-4">Mua hàng, quản lý địa chỉ cá nhân, lịch sử đơn hàng.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
);

export const BrandSettingsPanel: React.FC = () => {
  const { brandSettings, updateBrandSettings } = useStore();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#142C24]">Brand Settings</h1>
        <p className="text-xs text-[#616D65]">Mọi thay đổi được đồng bộ trực tiếp lên header, footer, màu sắc và typography toàn website.</p>
      </div>
      <div className="bg-white border border-[#203C30]/12 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium mb-1">Tên thương hiệu</label>
          <input value={brandSettings.brandName} onChange={(e) => updateBrandSettings({ brandName: e.target.value })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Tên pháp nhân</label>
          <input value={brandSettings.legalName} onChange={(e) => updateBrandSettings({ legalName: e.target.value })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Mã số thuế</label>
          <input value={brandSettings.taxCode} onChange={(e) => updateBrandSettings({ taxCode: e.target.value })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Hotline</label>
          <input value={brandSettings.hotline} onChange={(e) => updateBrandSettings({ hotline: e.target.value })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Email</label>
          <input value={brandSettings.email} onChange={(e) => updateBrandSettings({ email: e.target.value })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Font tiêu đề</label>
          <select value={brandSettings.displayFont} onChange={(e) => updateBrandSettings({ displayFont: e.target.value as 'Cormorant Garamond' | 'Be Vietnam Pro' })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm bg-white">
            <option value="Cormorant Garamond">Cormorant Garamond (Serif cao cấp)</option>
            <option value="Be Vietnam Pro">Be Vietnam Pro (Sans hiện đại)</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium mb-1">Địa chỉ</label>
          <input value={brandSettings.address} onChange={(e) => updateBrandSettings({ address: e.target.value })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Màu chính (Primary)</label>
          <input type="color" value={brandSettings.primaryColor} onChange={(e) => updateBrandSettings({ primaryColor: e.target.value })} className="w-full h-10 border border-[#203C30]/20" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Màu nhấn (Accent)</label>
          <input type="color" value={brandSettings.accentColor} onChange={(e) => updateBrandSettings({ accentColor: e.target.value })} className="w-full h-10 border border-[#203C30]/20" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium mb-1">Thông báo thanh Announcement Bar</label>
          <input value={brandSettings.announcementText.vi} onChange={(e) => updateBrandSettings({ announcementText: { ...brandSettings.announcementText, vi: e.target.value } })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
        </div>
      </div>

      <div className="bg-white border border-[#203C30]/12 p-6 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[#142C24]">Tùy biến tối ưu Mobile</h2>
          <p className="text-xs text-[#616D65] mt-0.5">Điều chỉnh trải nghiệm trên điện thoại theo thời gian thực.</p>
        </div>
        <label className="flex items-start gap-3 cursor-pointer py-2 border-b border-[#203C30]/8">
          <input
            type="checkbox"
            checked={brandSettings.mobileHeroCompact ?? true}
            onChange={(e) => updateBrandSettings({ mobileHeroCompact: e.target.checked })}
            className="mt-0.5 accent-[#203C30]"
          />
          <div>
            <p className="text-sm font-medium text-[#142C24]">Hero Banner vừa khít 1 màn hình Mobile</p>
            <p className="text-xs text-[#616D65]">Hiển thị ảnh nền toàn khung kèm lớp phủ tương phản, tiêu đề và nút kêu gọi hành động gọn trong một viewport điện thoại.</p>
          </div>
        </label>
        <label className="flex items-start gap-3 cursor-pointer py-2">
          <input
            type="checkbox"
            checked={brandSettings.mobileBottomNavEnabled ?? true}
            onChange={(e) => updateBrandSettings({ mobileBottomNavEnabled: e.target.checked })}
            className="mt-0.5 accent-[#203C30]"
          />
          <div>
            <p className="text-sm font-medium text-[#142C24]">Hiển thị thanh điều hướng dưới (Mobile Bottom Nav)</p>
            <p className="text-xs text-[#616D65]">Thanh 5 nút thao tác ngón cái (Trang chủ, Sản phẩm, Quà tặng, Giỏ hàng, Tài khoản), tự ẩn ở trang chi tiết sản phẩm và thanh toán.</p>
          </div>
        </label>
      </div>
    </div>
  );
};

export const SystemSettingsPanel: React.FC = () => {
  const { appMode, integrations, updateIntegration, auditLogs, resetDemoData } = useStore();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-[#142C24]">System Settings &amp; Adapters</h1>
          <p className="text-xs text-[#616D65]">Chế độ hiện tại: <strong>{appMode === 'demo' ? 'Demo Mode (Supabase chưa kết nối)' : 'Production Mode'}</strong></p>
        </div>
        <button type="button" onClick={resetDemoData} className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#9B2C2C] text-[#9B2C2C] text-xs font-medium">
          <RotateCcw className="w-3.5 h-3.5" /> Khôi phục dữ liệu Demo
        </button>
      </div>

      <div className="bg-white border border-[#203C30]/12 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[#142C24]">Adapters thanh toán, vận chuyển &amp; mở rộng tương lai</h2>
        <div className="divide-y divide-[#203C30]/8">
          {integrations.map((it) => (
            <div key={it.key} className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-[#142C24]">{it.name} <span className="text-xs text-[#74877A]">({it.category})</span></p>
                <p className="text-xs text-[#616D65]">{it.description}</p>
              </div>
              <button
                type="button"
                onClick={() => updateIntegration(it.key, { enabled: !it.enabled, status: !it.enabled ? 'sandbox' : 'unconfigured' })}
                className="text-xs underline text-[#203C30]"
              >
                {it.enabled ? 'Adapter đang bật (Sandbox)' : 'Chưa kích hoạt'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-[#203C30]/12 p-6 space-y-3">
        <h2 className="text-sm font-semibold text-[#142C24]">Nhật ký thao tác (Audit Logs)</h2>
        <div className="divide-y divide-[#203C30]/8 max-h-60 overflow-y-auto text-xs">
          {auditLogs.slice(0, 15).map((log) => (
            <div key={log.id} className="py-2 flex justify-between gap-4">
              <span><strong>{log.actor}</strong> ({log.role}) — {log.action}</span>
              <span className="text-[#74877A] shrink-0">{log.entity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

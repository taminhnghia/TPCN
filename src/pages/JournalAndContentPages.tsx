import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, Copy, MapPin, Phone, Search } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { useSeoMeta } from '@/src/lib/seo';
import { formatCurrency, formatDate, pickLang } from '@/src/lib/utils';
import { SafeImage } from '@/src/components/ui/SafeImage';
import { ProductCard } from '@/src/components/ui/ProductCard';

export const JournalPage: React.FC = () => {
  const { journalPosts, brandSettings } = useStore();
  const { lang } = useI18n();
  const [cat, setCat] = useState('all');

  useSeoMeta({
    title: `${lang === 'vi' ? 'Kiến thức & tin tức' : 'Journal'} | ${brandSettings.brandName}`,
    description: lang === 'vi'
      ? 'Bài viết về nguyên liệu sâm, hướng dẫn đọc nhãn, bảo quản cao và quà tặng sức khỏe.'
      : 'Editorial guides on ginseng ingredients, label literacy, and corporate gifting.',
  });

  const published = useMemo(
    () =>
      journalPosts
        .filter((p) => p.status === 'published')
        .filter((p) => (cat === 'all' ? true : p.category === cat)),
    [journalPosts, cat]
  );

  const cats = [
    { id: 'all', vi: 'Tất cả', en: 'All' },
    { id: 'knowledge', vi: 'Kiến thức', en: 'Guides' },
    { id: 'ingredients', vi: 'Nguyên liệu', en: 'Ingredients' },
    { id: 'label-guide', vi: 'Đọc nhãn', en: 'Label guide' },
    { id: 'gifting', vi: 'Quà tặng', en: 'Gifting' },
    { id: 'brand-news', vi: 'Tin thương hiệu', en: 'Brand news' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="pb-8 border-b border-[#203C30]/12 mb-8">
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-3">
          {lang === 'vi' ? 'Kiến thức & tin tức' : 'Journal & editorial'}
        </h1>
        <p className="text-sm text-[#555555] max-w-2xl">
          {lang === 'vi'
            ? 'Tổng hợp bài viết hướng dẫn đọc nhãn sản phẩm, kiến thức nguyên liệu và thông tin doanh nghiệp.'
            : 'Articles on product label literacy, botanical origins, and brand updates.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-10">
        {cats.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              cat === c.id
                ? 'bg-[#203C30] text-[#F8F5EC] border-[#203C30]'
                : 'bg-white border-[#203C30]/15 text-[#4A584F] hover:border-[#203C30]'
            }`}
          >
            {lang === 'vi' ? c.vi : c.en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {published.map((post) => (
          <article key={post.id} className="group flex flex-col">
            <Link to={`/journal/${post.slug}`} className="block mb-4">
              <SafeImage
                src={post.imageUrl}
                alt={pickLang(post.title, lang)}
                aspectClass="aspect-[4/3]"
                className="group-hover:[&_img]:scale-[1.03]"
              />
            </Link>
            <div className="flex items-center gap-2 text-xs text-[#74877A] mb-2">
              <span>{formatDate(post.publishedAt, lang)}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTimeMinutes} {lang === 'vi' ? 'phút đọc' : 'min read'}</span>
            </div>
            <Link
              to={`/journal/${post.slug}`}
              className="text-lg font-semibold text-[#142C24] hover:text-[#203C30] leading-snug mb-2"
            >
              {pickLang(post.title, lang)}
            </Link>
            <p className="text-sm text-[#555555] leading-relaxed line-clamp-3">
              {pickLang(post.excerpt, lang)}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
};

export const JournalDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { journalPosts, brandSettings } = useStore();
  const { lang } = useI18n();

  const post = journalPosts.find((p) => p.slug === slug);

  useSeoMeta({
    title: post ? `${post.seoTitle || pickLang(post.title, lang)} | ${brandSettings.brandName}` : brandSettings.seoTitle,
    description: post ? post.seoDescription || pickLang(post.excerpt, lang) : brandSettings.seoDescription,
    jsonLd: post
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: pickLang(post.title, lang),
          author: { '@type': 'Organization', name: post.author },
          datePublished: post.publishedAt,
        }
      : undefined,
  });

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-4xl text-[#142C24] mb-4">Không tìm thấy bài viết</h1>
        <Link to="/journal" className="px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm inline-block">
          Quay lại Kiến thức
        </Link>
      </div>
    );
  }

  const related = journalPosts.filter((p) => p.id !== post.id && p.status === 'published').slice(0, 3);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <nav className="text-xs text-[#74877A] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#142C24]">{lang === 'vi' ? 'Trang chủ' : 'Home'}</Link>
        <span>/</span>
        <Link to="/journal" className="hover:text-[#142C24]">{lang === 'vi' ? 'Kiến thức' : 'Journal'}</Link>
      </nav>
      <div className="flex items-center gap-2 text-xs text-[#74877A] mb-3">
        <span>{post.author}</span>
        <span>·</span>
        <span>{formatDate(post.publishedAt, lang)}</span>
        <span>·</span>
        <span>{post.readTimeMinutes} {lang === 'vi' ? 'phút đọc' : 'min read'}</span>
      </div>
      <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] leading-tight mb-6">
        {pickLang(post.title, lang)}
      </h1>
      <p className="text-lg text-[#4A584F] leading-relaxed mb-8">{pickLang(post.excerpt, lang)}</p>
      <SafeImage src={post.imageUrl} alt={pickLang(post.title, lang)} aspectClass="aspect-[16/9]" className="mb-10" />
      <div className="prose max-w-none text-[16px] leading-[1.8] text-[#2B332E] whitespace-pre-line mb-14">
        {pickLang(post.content, lang)}
      </div>
      <div className="border-t border-[#203C30]/12 pt-10">
        <h2 className="font-display text-2xl text-[#142C24] mb-6">
          {lang === 'vi' ? 'Bài viết liên quan' : 'Related articles'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {related.map((r) => (
            <Link key={r.id} to={`/journal/${r.slug}`} className="group block">
              <SafeImage src={r.imageUrl} alt={pickLang(r.title, lang)} aspectClass="aspect-[4/3]" className="mb-2.5" />
              <p className="text-sm font-semibold text-[#142C24] group-hover:underline leading-snug">
                {pickLang(r.title, lang)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
};

export const PromotionsPage: React.FC = () => {
  const { coupons, products, notify, brandSettings } = useStore();
  const { lang } = useI18n();

  useSeoMeta({
    title: `${lang === 'vi' ? 'Khuyến mãi' : 'Promotions'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Mã ưu đãi và sản phẩm đang áp dụng chương trình khuyến mãi mẫu.' : 'Active demo coupon codes and promotional items.',
  });

  const saleProducts = products.filter((p) => p.status === 'published' && p.salePrice);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => undefined);
    notify(`Đã sao chép mã ${code}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div>
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-3">
          {lang === 'vi' ? 'Ưu đãi & khuyến mãi' : 'Promotions & offers'}
        </h1>
        <p className="text-sm text-[#555555]">
          {lang === 'vi' ? 'Áp dụng thử nghiệm tại bước Giỏ hàng / Đặt hàng (Demo Mode).' : 'Test these demo codes inside Cart or Checkout.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {coupons.filter((c) => c.active).map((c) => (
          <div key={c.id} className="bg-white border border-[#203C30]/15 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-lg font-semibold text-[#142C24] mb-1">{c.code}</p>
              <p className="text-sm text-[#4A584F]">{pickLang(c.title, lang)}</p>
              <p className="text-xs text-[#74877A] mt-1 tabular-nums">
                {lang === 'vi'
                  ? `Đơn tối thiểu ${formatCurrency(c.minOrderValue, lang)} · HSD ${c.expiresAt}`
                  : `Min order ${formatCurrency(c.minOrderValue, lang)} · Valid until ${c.expiresAt}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyCode(c.code)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#203C30] text-[#F8F5EC] text-xs font-medium whitespace-nowrap shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Sao chép' : 'Copy'}
            </button>
          </div>
        ))}
      </div>

      <div>
        <h2 className="font-display text-3xl text-[#142C24] mb-6">
          {lang === 'vi' ? 'Sản phẩm đang ưu đãi' : 'Featured sale items'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {saleProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const GiftPage: React.FC = () => {
  const { giftCollections, products, brandSettings } = useStore();
  const { lang } = useI18n();

  useSeoMeta({
    title: `${lang === 'vi' ? 'Quà tặng sức khỏe' : 'Wellness gifts'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Bộ sưu tập quà biếu cha mẹ, quà Tết, quà doanh nghiệp và quà đối tác.' : 'Curated presentation hampers for family and corporate gifting.',
  });

  const combos = products.filter((p) => p.status === 'published' && p.isCombo);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#74877A] mb-2">
          {lang === 'vi' ? 'Nghệ thuật biếu tặng' : 'Presentation hampers'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-4">
          {lang === 'vi' ? 'Quà tặng sức khỏe' : 'Wellness gift collections'}
        </h1>
        <p className="text-base text-[#4A584F] leading-relaxed">
          {lang === 'vi'
            ? 'Thiết kế hộp cứng bọc vải lanh tông xanh rừng và vàng champagne. Phù hợp biếu cha mẹ, dịp lễ Tết, tri ân khách hàng và đối tác doanh nghiệp.'
            : 'Rigid forest-green linen boxes lined in ivory silk, suited for family occasions and executive gifting.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {giftCollections.filter((g) => g.active).map((col) => (
          <Link
            key={col.id}
            to={`/collections/${col.slug}`}
            className="group bg-white border border-[#203C30]/12 hover:border-[#203C30]/35 transition-colors flex flex-col"
          >
            <SafeImage src={col.imageUrl} alt={pickLang(col.name, lang)} aspectClass="aspect-[16/10]" className="group-hover:[&_img]:scale-[1.03]" />
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#74877A] mb-1">{pickLang(col.audience, lang)}</p>
              <h2 className="font-display text-3xl text-[#142C24] mb-2">{pickLang(col.name, lang)}</h2>
              <p className="text-sm text-[#4A584F] leading-relaxed mb-4">{pickLang(col.description, lang)}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#203C30]">
                {lang === 'vi' ? 'Xem bộ sưu tập' : 'Explore collection'}
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="font-display text-3xl text-[#142C24]">
            {lang === 'vi' ? 'Combo & hộp quà sẵn có' : 'Curated combo sets'}
          </h2>
          <Link to="/distributors" className="text-sm font-medium text-[#203C30] border-b border-[#C8A96B] pb-0.5 self-start">
            {lang === 'vi' ? 'Đặt quà doanh nghiệp số lượng lớn' : 'Bulk corporate inquiry'}
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {combos.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const StoresPage: React.FC = () => {
  const { stores, brandSettings } = useStore();
  const { lang } = useI18n();
  const [region, setRegion] = useState<'all' | 'north' | 'central' | 'south'>('all');

  useSeoMeta({
    title: `${lang === 'vi' ? 'Hệ thống điểm bán' : 'Store locations'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Danh sách showroom và điểm bán ủy quyền mẫu.' : 'Sample showroom and authorized stockist directory.',
  });

  const filtered = stores.filter((s) => s.active && (region === 'all' ? true : s.region === region));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div>
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-3">
          {lang === 'vi' ? 'Hệ thống điểm bán' : 'Store locations'}
        </h1>
        <p className="text-sm text-[#555555]">
          {lang === 'vi' ? 'Danh sách mẫu phục vụ kiểm thử Demo Mode.' : 'Illustrative locations for Demo Mode preview.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', vi: 'Tất cả khu vực', en: 'All regions' },
          { id: 'north', vi: 'Miền Bắc', en: 'North' },
          { id: 'central', vi: 'Miền Trung', en: 'Central' },
          { id: 'south', vi: 'Miền Nam', en: 'South' },
        ].map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRegion(r.id as typeof region)}
            className={`px-4 py-2 text-xs font-medium border ${
              region === r.id ? 'bg-[#203C30] text-[#F8F5EC] border-[#203C30]' : 'bg-white border-[#203C30]/15 text-[#4A584F]'
            }`}
          >
            {lang === 'vi' ? r.vi : r.en}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((s) => (
          <div key={s.id} className="bg-white border border-[#203C30]/12 p-6 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-[#74877A]">
              <span>{s.city}</span>
              <span className="capitalize">{s.type}</span>
            </div>
            <h2 className="font-display text-2xl text-[#142C24]">{s.name}</h2>
            <p className="text-sm text-[#4A584F] flex items-start gap-2">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#203C30]" />
              <span>{s.address}</span>
            </p>
            <p className="text-sm text-[#4A584F] flex items-center gap-2 tabular-nums">
              <Phone className="w-4 h-4 shrink-0 text-[#203C30]" />
              <span>{s.phone}</span>
            </p>
            <p className="text-xs text-[#74877A] pt-2 border-t border-[#203C30]/8">{s.hours}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { faqs, brandSettings } = useStore();
  const { lang } = useI18n();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  useSeoMeta({
    title: `${lang === 'vi' ? 'Câu hỏi thường gặp' : 'FAQ'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Giải đáp về sản phẩm, đặt hàng, vận chuyển, chất lượng và chương trình đại lý.' : 'Answers on products, orders, shipping, quality, and wholesale.',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-3">
        {lang === 'vi' ? 'Câu hỏi thường gặp' : 'Frequently asked questions'}
      </h1>
      <p className="text-sm text-[#555555] mb-10">
        {lang === 'vi' ? 'Thông tin minh bạch về sản phẩm, đơn hàng và quy chế vận hành.' : 'Clear answers covering ordering, policies, and demo transparency.'}
      </p>
      <div className="border-t border-[#203C30]/15">
        {faqs.map((f) => {
          const isOpen = openId === f.id;
          return (
            <div key={f.id} className="border-b border-[#203C30]/15">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : f.id)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-semibold text-[#142C24]"
              >
                <span>{pickLang(f.question, lang)}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <p className="pb-5 text-sm text-[#4A584F] leading-relaxed">{pickLang(f.answer, lang)}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const { products, journalPosts, ingredients, brandSettings } = useStore();
  const { lang } = useI18n();
  const [q, setQ] = useState('');

  useSeoMeta({
    title: `${lang === 'vi' ? 'Tìm kiếm' : 'Search'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Tìm kiếm sản phẩm, nguyên liệu và bài viết kiến thức.' : 'Search products, ingredients, and articles.',
  });

  const term = q.trim().toLowerCase();
  const matchedProducts = products.filter(
    (p) => p.status === 'published' && (!term || p.name.vi.toLowerCase().includes(term) || p.name.en.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term))
  );
  const matchedPosts = journalPosts.filter(
    (p) => p.status === 'published' && term && (p.title.vi.toLowerCase().includes(term) || p.title.en.toLowerCase().includes(term))
  );
  const matchedIng = ingredients.filter(
    (i) => term && (i.name.vi.toLowerCase().includes(term) || i.name.en.toLowerCase().includes(term) || i.scientificName.toLowerCase().includes(term))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div>
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-5">
          {lang === 'vi' ? 'Tìm kiếm' : 'Search catalog & journal'}
        </h1>
        <div className="relative max-w-2xl">
          <Search className="w-5 h-5 text-[#74877A] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={lang === 'vi' ? 'Nhập tên sản phẩm, mã SKU, nguyên liệu hoặc bài viết...' : 'Search by product name, SKU, ingredient, or article...'}
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-[#203C30]/25 text-base"
          />
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl text-[#142C24] mb-5">
          {lang === 'vi' ? `Sản phẩm (${matchedProducts.length})` : `Products (${matchedProducts.length})`}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {matchedProducts.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>

      {matchedIng.length > 0 && (
        <div>
          <h2 className="font-display text-2xl text-[#142C24] mb-4">
            {lang === 'vi' ? 'Nguyên liệu' : 'Ingredients'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {matchedIng.map((i) => (
              <Link key={i.id} to={`/ingredients#${i.slug}`} className="bg-white border border-[#203C30]/12 p-5 hover:border-[#203C30]">
                <p className="text-xs italic text-[#74877A]">{i.scientificName}</p>
                <p className="font-semibold text-[#142C24]">{pickLang(i.name, lang)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {matchedPosts.length > 0 && (
        <div>
          <h2 className="font-display text-2xl text-[#142C24] mb-4">
            {lang === 'vi' ? 'Bài viết' : 'Articles'}
          </h2>
          <div className="space-y-3">
            {matchedPosts.map((p) => (
              <Link key={p.id} to={`/journal/${p.slug}`} className="block bg-white border border-[#203C30]/12 p-5 hover:border-[#203C30]">
                <p className="font-semibold text-[#142C24]">{pickLang(p.title, lang)}</p>
                <p className="text-xs text-[#616D65] mt-1">{pickLang(p.excerpt, lang)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const WishlistPage: React.FC = () => {
  const { wishlist, products, brandSettings } = useStore();
  const { lang } = useI18n();

  useSeoMeta({
    title: `${lang === 'vi' ? 'Sản phẩm yêu thích' : 'Wishlist'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Danh sách sản phẩm bạn đã lưu để cân nhắc mua sắm.' : 'Saved favorite products.',
  });

  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-8">
        {lang === 'vi' ? 'Sản phẩm yêu thích' : 'Wishlist'} ({saved.length})
      </h1>
      {saved.length === 0 ? (
        <div className="bg-white border border-[#203C30]/12 p-12 text-center">
          <p className="text-base text-[#142C24] mb-4">
            {lang === 'vi' ? 'Bạn chưa lưu sản phẩm yêu thích nào.' : 'Your wishlist is empty.'}
          </p>
          <Link to="/shop" className="px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-medium inline-block">
            {lang === 'vi' ? 'Khám phá cửa hàng' : 'Browse shop'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

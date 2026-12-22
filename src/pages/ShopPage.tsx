import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { useSeoMeta } from '@/src/lib/seo';
import { pickLang } from '@/src/lib/utils';
import { ProductCard } from '@/src/components/ui/ProductCard';

export const ShopPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { products, categories, giftCollections, brandSettings } = useStore();
  const { lang } = useI18n();

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [onlyCombo, setOnlyCombo] = useState(false);
  const [onlySale, setOnlySale] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const matchedCategory = slug ? categories.find((c) => c.slug === slug) : undefined;
  const matchedGiftCol = slug ? giftCollections.find((g) => g.slug === slug) : undefined;

  const pageTitle = matchedCategory
    ? pickLang(matchedCategory.name, lang)
    : matchedGiftCol
      ? pickLang(matchedGiftCol.name, lang)
      : lang === 'vi'
        ? 'Cửa hàng sản phẩm'
        : 'Product catalog';

  const pageDesc = matchedCategory
    ? pickLang(matchedCategory.description, lang)
    : matchedGiftCol
      ? pickLang(matchedGiftCol.description, lang)
      : lang === 'vi'
        ? 'Khám phá cao hồng sâm, cao hắc sâm, sâm dạng stick, cao thảo dược và bộ quà tặng sức khỏe.'
        : 'Browse red ginseng extracts, black ginseng, travel sticks, and curated gift sets.';

  useSeoMeta({
    title: `${pageTitle} | ${brandSettings.brandName}`,
    description: pageDesc,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.status === 'published')
      .filter((p) => {
        if (matchedCategory) return p.categoryId === matchedCategory.id;
        if (matchedGiftCol) return matchedGiftCol.productIds.includes(p.id);
        if (selectedCat !== 'all') return p.categoryId === selectedCat;
        return true;
      })
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.vi.toLowerCase().includes(q) ||
          p.name.en.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.shortDescription.vi.toLowerCase().includes(q)
        );
      })
      .filter((p) => (!onlyCombo ? true : p.isCombo))
      .filter((p) => (!onlySale ? true : Boolean(p.salePrice)))
      .filter((p) => (!onlyInStock ? true : p.stock > 0))
      .sort((a, b) => {
        const priceA = a.salePrice ?? a.price;
        const priceB = b.salePrice ?? b.price;
        if (sortBy === 'price-asc') return priceA - priceB;
        if (sortBy === 'price-desc') return priceB - priceA;
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        return Number(b.isFeatured) - Number(a.isFeatured);
      });
  }, [products, matchedCategory, matchedGiftCol, selectedCat, query, onlyCombo, onlySale, onlyInStock, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCat('all');
    setOnlyCombo(false);
    setOnlySale(false);
    setOnlyInStock(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#74877A] mb-6 flex items-center gap-2" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-[#142C24]">{lang === 'vi' ? 'Trang chủ' : 'Home'}</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#142C24]">{lang === 'vi' ? 'Cửa hàng' : 'Shop'}</Link>
        {(matchedCategory || matchedGiftCol) && (
          <>
            <span>/</span>
            <span className="text-[#142C24]">{pageTitle}</span>
          </>
        )}
      </nav>

      {/* Header */}
      <div className="pb-8 border-b border-[#203C30]/12 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-2">{pageTitle}</h1>
          <p className="text-sm text-[#555555] max-w-2xl leading-relaxed">{pageDesc}</p>
        </div>
        <p className="text-xs text-[#74877A] tabular-nums whitespace-nowrap shrink-0">
          {filtered.length} {lang === 'vi' ? 'sản phẩm' : 'products'}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#74877A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'vi' ? 'Tìm theo tên sản phẩm hoặc mã SKU...' : 'Search by name or SKU...'}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#203C30]/20 text-sm focus:border-[#203C30]"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#203C30]/20 text-sm"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {lang === 'vi' ? 'Bộ lọc' : 'Filters'}
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label={lang === 'vi' ? 'Sắp xếp' : 'Sort by'}
            className="px-4 py-2.5 bg-white border border-[#203C30]/20 text-sm text-[#142C24]"
          >
            <option value="featured">{lang === 'vi' ? 'Nổi bật' : 'Featured'}</option>
            <option value="price-asc">{lang === 'vi' ? 'Giá tăng dần' : 'Price: Low to High'}</option>
            <option value="price-desc">{lang === 'vi' ? 'Giá giảm dần' : 'Price: High to Low'}</option>
            <option value="newest">{lang === 'vi' ? 'Mới cập nhật' : 'Newest'}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`${
            showFiltersMobile ? 'block' : 'hidden'
          } lg:block lg:col-span-3 bg-white border border-[#203C30]/12 p-6 space-y-6`}
        >
          {!slug && (
            <div>
              <h2 className="text-xs font-semibold text-[#142C24] mb-3">
                {lang === 'vi' ? 'Danh mục' : 'Categories'}
              </h2>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCat('all')}
                  className={`block w-full text-left py-1.5 text-sm transition-colors ${
                    selectedCat === 'all' ? 'font-semibold text-[#142C24]' : 'text-[#616D65] hover:text-[#142C24]'
                  }`}
                >
                  {lang === 'vi' ? 'Tất cả danh mục' : 'All categories'}
                </button>
                {categories
                  .filter((c) => c.active)
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCat(cat.id)}
                      className={`block w-full text-left py-1.5 text-sm transition-colors ${
                        selectedCat === cat.id
                          ? 'font-semibold text-[#142C24]'
                          : 'text-[#616D65] hover:text-[#142C24]'
                      }`}
                    >
                      {pickLang(cat.name, lang)}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {slug && (
            <div>
              <h2 className="text-xs font-semibold text-[#142C24] mb-3">
                {lang === 'vi' ? 'Bộ sưu tập khác' : 'Collections'}
              </h2>
              <div className="space-y-1.5">
                <Link to="/shop" className="block py-1 text-sm text-[#616D65] hover:text-[#142C24]">
                  ← {lang === 'vi' ? 'Tất cả sản phẩm' : 'All products'}
                </Link>
                {giftCollections.map((col) => (
                  <Link
                    key={col.id}
                    to={`/collections/${col.slug}`}
                    className={`block py-1 text-sm ${
                      col.slug === slug ? 'font-semibold text-[#142C24]' : 'text-[#616D65] hover:text-[#142C24]'
                    }`}
                  >
                    {pickLang(col.name, lang)}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="pt-5 border-t border-[#203C30]/10 space-y-2.5">
            <h2 className="text-xs font-semibold text-[#142C24] mb-2">
              {lang === 'vi' ? 'Lọc nhanh' : 'Quick filters'}
            </h2>
            <label className="flex items-center gap-2 text-sm text-[#4A584F] cursor-pointer">
              <input type="checkbox" checked={onlyCombo} onChange={(e) => setOnlyCombo(e.target.checked)} className="accent-[#203C30]" />
              <span>{lang === 'vi' ? 'Chỉ xem Combo / Hộp quà' : 'Combos & gift sets'}</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-[#4A584F] cursor-pointer">
              <input type="checkbox" checked={onlySale} onChange={(e) => setOnlySale(e.target.checked)} className="accent-[#203C30]" />
              <span>{lang === 'vi' ? 'Đang khuyến mãi' : 'On promotion'}</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-[#4A584F] cursor-pointer">
              <input type="checkbox" checked={onlyInStock} onChange={(e) => setOnlyInStock(e.target.checked)} className="accent-[#203C30]" />
              <span>{lang === 'vi' ? 'Còn hàng' : 'In stock only'}</span>
            </label>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs text-[#74877A] hover:text-[#142C24] pt-2"
          >
            <X className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Đặt lại bộ lọc' : 'Reset filters'}
          </button>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="bg-white border border-[#203C30]/12 p-12 text-center">
              <p className="font-display text-2xl text-[#142C24] mb-2">
                {lang === 'vi' ? 'Không tìm thấy sản phẩm phù hợp' : 'No matching products'}
              </p>
              <p className="text-sm text-[#616D65] mb-6">
                {lang === 'vi'
                  ? 'Hãy thử xóa từ khóa tìm kiếm hoặc nới lỏng điều kiện lọc.'
                  : 'Try clearing your search keyword or adjusting filters.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium"
              >
                {lang === 'vi' ? 'Xem tất cả sản phẩm' : 'Show all products'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

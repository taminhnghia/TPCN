import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ChevronDown, Heart, Minus, Plus, ShieldAlert, Star, Truck, X, ZoomIn } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { useSeoMeta } from '@/src/lib/seo';
import { formatCurrency, pickLang } from '@/src/lib/utils';
import { trackEvent } from '@/src/lib/adapters';
import { SafeImage } from '@/src/components/ui/SafeImage';
import { ProductCard } from '@/src/components/ui/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    products,
    categories,
    faqs,
    reviews,
    qualityDocuments,
    brandSettings,
    wishlist,
    toggleWishlist,
    addToCart,
    addReview,
  } = useStore();
  const { lang, t } = useI18n();

  const product = products.find((p) => p.slug === slug);

  const [imgIdx, setImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [revName, setRevName] = useState('');
  const [revLocation, setRevLocation] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  useSeoMeta({
    title: product ? `${product.seoTitle || pickLang(product.name, lang)} | ${brandSettings.brandName}` : `Sản phẩm | ${brandSettings.brandName}`,
    description: product ? product.seoDescription || pickLang(product.shortDescription, lang) : brandSettings.seoDescription,
    jsonLd: product
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: pickLang(product.name, lang),
          sku: product.sku,
          description: pickLang(product.shortDescription, lang),
          offers: {
            '@type': 'Offer',
            price: product.salePrice ?? product.price,
            priceCurrency: 'VND',
            availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        }
      : undefined,
  });

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.status === 'published' && p.categoryId === product.categoryId)
      .slice(0, 3);
  }, [product, products]);

  const comboSuggestions = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.status === 'published' && p.isCombo)
      .slice(0, 3);
  }, [product, products]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-4xl text-[#142C24] mb-4">
          {lang === 'vi' ? 'Không tìm thấy sản phẩm' : 'Product not found'}
        </h1>
        <Link to="/shop" className="inline-block px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-medium">
          {lang === 'vi' ? 'Quay lại cửa hàng' : 'Back to shop'}
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const variant = product.variants[variantIdx] || product.variants[0];
  const price = variant?.salePrice ?? product.salePrice ?? variant?.price ?? product.price;
  const originalPrice = variant?.salePrice || product.salePrice ? variant?.price ?? product.price : undefined;
  const stockCount = variant?.stock ?? product.stock;
  const isWishlisted = wishlist.includes(product.id);

  const productReviews = reviews.filter((r) => r.productId === product.id && r.status === 'approved');
  const productFaqs = faqs.filter((f) => f.category === 'product' || f.category === 'quality').slice(0, 4);
  const verifiedDocs = qualityDocuments.filter(
    (d) => product.qualityDocIds.includes(d.id) && d.verifiedByAdmin
  );

  const productUrl = typeof window !== 'undefined' ? window.location.href : `/products/${product.slug}`;

  const handleAdd = (goCheckout = false) => {
    if (stockCount <= 0) return;
    trackEvent('add_to_cart', { sku: variant?.sku || product.sku, price, qty });
    addToCart(
      {
        productId: product.id,
        variantId: variant?.id || product.id,
        slug: product.slug,
        name: product.name,
        variantLabel: variant?.label || { vi: product.netWeight, en: product.netWeight },
        imageUrl: product.images[0] || '',
        unitPrice: price,
        maxStock: stockCount,
      },
      qty
    );
    if (goCheckout) navigate('/checkout');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addReview({
      productId: product.id,
      authorName: revName.trim(),
      location: revLocation.trim() || 'Việt Nam',
      rating: revRating,
      comment: revComment.trim(),
      verifiedPurchase: false,
    });
    setRevName('');
    setRevLocation('');
    setRevComment('');
  };

  return (
    <div className="pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#74877A] mb-6 flex flex-wrap items-center gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-[#142C24]">{lang === 'vi' ? 'Trang chủ' : 'Home'}</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#142C24]">{lang === 'vi' ? 'Cửa hàng' : 'Shop'}</Link>
          {category && (
            <>
              <span>/</span>
              <Link to={`/collections/${category.slug}`} className="hover:text-[#142C24]">
                {pickLang(category.name, lang)}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#142C24]">{pickLang(product.name, lang)}</span>
        </nav>

        {/* Main Split Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-16">
          {/* Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
            <div className="relative bg-white border border-[#203C30]/12">
              <SafeImage
                src={product.images[imgIdx] || product.images[0]}
                alt={pickLang(product.name, lang)}
                aspectClass="aspect-[4/3]"
                loading="eager"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Phóng to hình ảnh"
                className="absolute bottom-3 right-3 w-10 h-10 bg-white border border-[#203C30]/20 flex items-center justify-center text-[#142C24] hover:bg-[#203C30] hover:text-[#F8F5EC] transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={`border transition-colors ${
                      i === imgIdx ? 'border-[#203C30]' : 'border-[#203C30]/12 hover:border-[#203C30]/40'
                    }`}
                  >
                    <SafeImage src={img} alt={`${pickLang(product.name, lang)} ${i + 1}`} aspectClass="aspect-square" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#74877A] mb-2 font-mono">
                <span>SKU: {variant?.sku || product.sku}</span>
                {category && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans">{pickLang(category.name, lang)}</span>
                  </>
                )}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#142C24] leading-tight mb-3">
                {pickLang(product.name, lang)}
              </h1>
              <p className="text-[15px] text-[#4A584F] leading-relaxed">
                {pickLang(product.shortDescription, lang)}
              </p>
            </div>

            <div className="flex items-baseline gap-3 pb-5 border-b border-[#203C30]/12">
              <span className="text-3xl font-semibold text-[#142C24] tabular-nums">
                {formatCurrency(price, lang)}
              </span>
              {originalPrice && (
                <span className="text-base text-[#74877A] line-through tabular-nums">
                  {formatCurrency(originalPrice, lang)}
                </span>
              )}
              <span className="ml-auto text-xs font-medium text-[#203C30]">
                {stockCount > 0
                  ? `${t('stock.in')} (${stockCount})`
                  : t('stock.out')}
              </span>
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#142C24] mb-2.5">
                  {lang === 'vi' ? 'Quy cách đóng gói' : 'Select packaging'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, i) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setVariantIdx(i);
                        setQty(1);
                      }}
                      className={`px-4 py-2 text-sm border transition-colors whitespace-nowrap shrink-0 ${
                        i === variantIdx
                          ? 'bg-[#203C30] text-[#F8F5EC] border-[#203C30]'
                          : 'bg-white border-[#203C30]/20 text-[#252525] hover:border-[#203C30]'
                      }`}
                    >
                      {pickLang(v.label, lang)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty + Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#203C30]/25 bg-white h-12">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F8F5EC]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-medium tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, stockCount), q + 1))}
                  aria-label="Tăng số lượng"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F8F5EC]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleAdd(false)}
                disabled={stockCount <= 0}
                className="flex-1 min-w-[160px] h-12 px-6 bg-[#203C30] text-[#F8F5EC] text-sm font-semibold hover:bg-[#142C24] disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                {t('action.addToCart')}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Lưu yêu thích"
                className="w-12 h-12 bg-white border border-[#203C30]/25 flex items-center justify-center text-[#142C24] hover:border-[#203C30]"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-[#203C30]' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleAdd(true)}
                disabled={stockCount <= 0}
                className="h-11 bg-[#C8A96B] text-[#142C24] text-sm font-semibold hover:bg-[#d8bc82] disabled:opacity-40 transition-colors"
              >
                {t('action.buyNow')}
              </button>
              <Link
                to="/contact"
                className="h-11 border border-[#203C30]/25 bg-white text-[#142C24] text-sm font-medium flex items-center justify-center hover:bg-[#F8F5EC] transition-colors"
              >
                {t('action.consult')}
              </Link>
            </div>

            {/* Shipping Summary */}
            <div className="bg-white border border-[#203C30]/12 p-4 flex items-start gap-3 text-xs text-[#4A584F] leading-relaxed">
              <Truck className="w-4 h-4 text-[#203C30] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#142C24] mb-0.5">
                  {lang === 'vi' ? 'Thông tin giao hàng (Demo Mode)' : 'Shipping info (Demo Mode)'}
                </p>
                <p>
                  {lang === 'vi'
                    ? 'Miễn phí vận chuyển cho đơn từ 2.000.000₫. Dự kiến giao 1–2 ngày nội thành, 2–5 ngày tỉnh thành khác.'
                    : 'Complimentary shipping over 2,000,000 VND. Estimated 1–5 business days.'}
                </p>
              </div>
            </div>

            {/* Mandatory Legal Disclaimer for Health Supplements */}
            {product.classification === 'health_supplement' && (
              <div className="bg-[#EFEADF] border border-[#C8A96B]/50 p-4 flex items-start gap-3 text-xs text-[#142C24] leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-[#203C30] shrink-0 mt-0.5" />
                <p>
                  <strong>{lang === 'vi' ? 'Cảnh báo quy định: ' : 'Regulatory notice: '}</strong>
                  {pickLang(brandSettings.legalDisclaimer, lang)}
                </p>
              </div>
            )}

            {/* QR Code (Honest description — NOT claimed anti-counterfeit) */}
            <div className="bg-white border border-[#203C30]/12 p-4 flex items-center gap-4">
              <div className="p-1.5 bg-white border border-[#203C30]/15 shrink-0">
                <QRCodeSVG value={productUrl} size={64} fgColor="#142C24" />
              </div>
              <div className="text-xs text-[#555555] leading-relaxed">
                <p className="font-semibold text-[#142C24] mb-0.5">
                  {lang === 'vi' ? 'Mã QR tra cứu thông tin sản phẩm' : 'Product information QR code'}
                </p>
                <p>
                  {lang === 'vi'
                    ? 'Quét để mở trang thông tin chi tiết này. Mã QR hiện tại phục vụ tra cứu nội dung, không thay thế xác thực chống hàng giả theo từng lô.'
                    : 'Scan to open this product sheet. Not claimed as batch anti-counterfeit verification.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Regulatory Specifications */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-14 border-b border-[#203C30]/12 mb-14">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h2 className="font-display text-3xl text-[#142C24] mb-3">
                {lang === 'vi' ? 'Mô tả sản phẩm' : 'Product overview'}
              </h2>
              <p className="text-[15px] text-[#3B443E] leading-relaxed whitespace-pre-line">
                {pickLang(product.description, lang)}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                  {lang === 'vi' ? 'Thành phần' : 'Ingredients'}
                </h3>
                <p className="text-sm text-[#4A584F] leading-relaxed">{pickLang(product.ingredientsText, lang)}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                  {lang === 'vi' ? 'Công dụng được phép công bố' : 'Permitted claims'}
                </h3>
                <p className="text-sm text-[#4A584F] leading-relaxed">{pickLang(product.permittedClaims, lang)}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                  {lang === 'vi' ? 'Đối tượng sử dụng' : 'Intended audience'}
                </h3>
                <p className="text-sm text-[#4A584F] leading-relaxed">{pickLang(product.targetUsers, lang)}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                  {lang === 'vi' ? 'Hướng dẫn sử dụng' : 'Usage instructions'}
                </h3>
                <p className="text-sm text-[#4A584F] leading-relaxed">{pickLang(product.usageInstructions, lang)}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                  {lang === 'vi' ? 'Cảnh báo an toàn' : 'Safety warnings'}
                </h3>
                <p className="text-sm text-[#4A584F] leading-relaxed">{pickLang(product.warnings, lang)}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                  {lang === 'vi' ? 'Bảo quản' : 'Storage'}
                </h3>
                <p className="text-sm text-[#4A584F] leading-relaxed">{pickLang(product.storageInstructions, lang)}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#203C30]/12 p-6 space-y-4">
            <h2 className="font-display text-2xl text-[#142C24] pb-3 border-b border-[#203C30]/10">
              {lang === 'vi' ? 'Thông tin hồ sơ kỹ thuật' : 'Technical & legal dossier'}
            </h2>
            <dl className="space-y-3 text-sm">
              {[
                { label: lang === 'vi' ? 'Mã SKU' : 'SKU', value: variant?.sku || product.sku },
                { label: 'Barcode', value: product.barcode },
                { label: lang === 'vi' ? 'Khối lượng tịnh' : 'Net weight', value: variant?.netWeight || product.netWeight },
                { label: lang === 'vi' ? 'Quy cách' : 'Packaging', value: variant?.packaging || product.packaging },
                { label: lang === 'vi' ? 'Xuất xứ' : 'Origin', value: product.origin },
                { label: lang === 'vi' ? 'Nhà sản xuất' : 'Manufacturer', value: product.manufacturer },
                { label: lang === 'vi' ? 'Đơn vị chịu trách nhiệm' : 'Responsible entity', value: product.responsibleEntity },
                { label: lang === 'vi' ? 'Mã hồ sơ công bố' : 'Disclosure ref.', value: product.disclosureDocRef },
                { label: lang === 'vi' ? 'Phiếu kiểm nghiệm' : 'Lab test ref.', value: product.testReportRef },
              ].map((row, idx) => (
                <div key={idx} className="flex justify-between gap-4 pb-2 border-b border-[#203C30]/8">
                  <dt className="text-[#74877A]">{row.label}</dt>
                  <dd className="text-[#142C24] text-right font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="pt-2 text-xs text-[#616D65]">
              {verifiedDocs.length > 0
                ? `${verifiedDocs.length} hồ sơ đã xác minh bởi quản trị viên.`
                : lang === 'vi'
                  ? 'Chưa có hồ sơ chứng nhận thực tế được xác minh công khai.'
                  : 'No verified commercial certificates attached yet.'}
            </div>
          </div>
        </section>

        {/* Product FAQ */}
        <section className="pb-14 border-b border-[#203C30]/12 mb-14 max-w-4xl">
          <h2 className="font-display text-3xl text-[#142C24] mb-6">
            {lang === 'vi' ? 'Câu hỏi thường gặp' : 'Frequently asked questions'}
          </h2>
          <div className="border-t border-[#203C30]/12">
            {productFaqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id} className="border-b border-[#203C30]/12">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm font-semibold text-[#142C24]"
                  >
                    <span>{pickLang(faq.question, lang)}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[#4A584F] leading-relaxed">{pickLang(faq.answer, lang)}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Moderated Reviews */}
        <section className="pb-14 border-b border-[#203C30]/12 mb-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl text-[#142C24] mb-6">
              {lang === 'vi' ? 'Đánh giá khách hàng' : 'Customer reviews'}
            </h2>
            {productReviews.length === 0 ? (
              <p className="text-sm text-[#616D65]">
                {lang === 'vi'
                  ? 'Chưa có đánh giá nào được kiểm duyệt cho sản phẩm này.'
                  : 'No approved reviews yet for this product.'}
              </p>
            ) : (
              <div className="space-y-4">
                {productReviews.map((r) => (
                  <div key={r.id} className="bg-white border border-[#203C30]/12 p-5">
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="text-sm font-semibold text-[#142C24]">{r.authorName}</span>
                      <div className="flex items-center gap-0.5 text-[#C8A96B]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-current' : 'text-[#DCD8CE]'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[#4A584F] leading-relaxed">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={handleReviewSubmit} className="lg:col-span-5 bg-white border border-[#203C30]/12 p-6 space-y-4">
            <h3 className="font-display text-2xl text-[#142C24]">
              {lang === 'vi' ? 'Gửi đánh giá trải nghiệm' : 'Submit a review'}
            </h3>
            <p className="text-xs text-[#74877A]">
              {lang === 'vi'
                ? 'Đánh giá sẽ được kiểm duyệt trước khi xuất bản; vui lòng không nêu công dụng chữa bệnh.'
                : 'Reviews are moderated prior to publication.'}
            </p>
            <input
              type="text"
              required
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              placeholder={lang === 'vi' ? 'Họ và tên' : 'Full name'}
              className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm"
            />
            <input
              type="text"
              value={revLocation}
              onChange={(e) => setRevLocation(e.target.value)}
              placeholder={lang === 'vi' ? 'Tỉnh / Thành phố' : 'City'}
              className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm"
            />
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm bg-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} sao</option>
              ))}
            </select>
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder={lang === 'vi' ? 'Chia sẻ cảm nhận về bao bì, hương vị, giao hàng...' : 'Share your experience...'}
              className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm"
            />
            <button type="submit" className="w-full py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium hover:bg-[#142C24]">
              {lang === 'vi' ? 'Gửi chờ kiểm duyệt' : 'Submit for moderation'}
            </button>
          </form>
        </section>

        {/* Related & Combos */}
        {related.length > 0 && (
          <section className="mb-14">
            <h2 className="font-display text-3xl text-[#142C24] mb-6">
              {lang === 'vi' ? 'Sản phẩm liên quan' : 'Related products'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {comboSuggestions.length > 0 && !product.isCombo && (
          <section>
            <h2 className="font-display text-3xl text-[#142C24] mb-6">
              {lang === 'vi' ? 'Combo & hộp quà đề xuất' : 'Recommended combos & gifts'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {comboSuggestions.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Add-to-Cart */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#203C30]/15 px-4 py-3 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] text-[#74877A] truncate max-w-[140px]">{pickLang(variant?.label || product.netWeight, lang)}</p>
          <p className="text-base font-semibold text-[#142C24] tabular-nums">{formatCurrency(price, lang)}</p>
        </div>
        <button
          type="button"
          onClick={() => handleAdd(false)}
          disabled={stockCount <= 0}
          className="px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-semibold whitespace-nowrap shrink-0"
        >
          {t('action.addToCart')}
        </button>
      </div>

      {/* Zoom Modal */}
      {zoomOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4" onClick={() => setZoomOpen(false)}>
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Đóng ảnh phóng to"
            className="absolute top-5 right-5 w-10 h-10 bg-white text-[#142C24] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={product.images[imgIdx] || product.images[0]}
            alt={pickLang(product.name, lang)}
            className="max-w-full max-h-[85vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

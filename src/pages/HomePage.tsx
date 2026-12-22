import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, FileCheck2, ShieldCheck, Star } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { useSeoMeta } from '@/src/lib/seo';
import { formatDate, pickLang } from '@/src/lib/utils';
import { trackEvent } from '@/src/lib/adapters';
import { SafeImage } from '@/src/components/ui/SafeImage';
import { ProductCard } from '@/src/components/ui/ProductCard';
import { MarqueeTicker, ParallaxImage, Reveal } from '@/src/components/ui/Motion';
import { ASSETS } from '@/src/data/seedData';

export const HomePage: React.FC = () => {
  const {
    brandSettings,
    banners,
    categories,
    products,
    ingredients,
    qualityDocuments,
    giftCollections,
    reviews,
    journalPosts,
    homepageSections,
    addSubscriber,
  } = useStore();
  const { lang } = useI18n();

  const activeBanners = useMemo(
    () =>
      banners
        .filter((b) => b.active)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .slice(0, 5),
    [banners]
  );
  const [bannerIdx, setBannerIdx] = useState(0);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % activeBanners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [activeBanners.length, bannerIdx]);

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || activeBanners.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 45) return;
    if (delta < 0) {
      setBannerIdx((prev) => (prev + 1) % activeBanners.length);
    } else {
      setBannerIdx((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
    }
  };

  useSeoMeta({
    title: brandSettings.seoTitle,
    description: brandSettings.seoDescription,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: brandSettings.brandName,
      description: brandSettings.seoDescription,
      url: typeof window !== 'undefined' ? window.location.origin : '/',
    },
  });

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const featuredProducts = useMemo(
    () => products.filter((p) => p.status === 'published' && p.isFeatured).slice(0, 6),
    [products]
  );

  const verifiedDocs = useMemo(
    () => qualityDocuments.filter((d) => d.verifiedByAdmin),
    [qualityDocuments]
  );

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'approved').slice(0, 3),
    [reviews]
  );

  const latestPosts = useMemo(
    () => journalPosts.filter((p) => p.status === 'published').slice(0, 3),
    [journalPosts]
  );

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !consent) return;
    const ok = addSubscriber(email.trim(), consent);
    if (ok) {
      trackEvent('newsletter_subscription', { consented: true });
      setEmail('');
      setConsent(false);
    }
  };

  const currentBanner = activeBanners[bannerIdx] || activeBanners[0];

  const orderedSections = useMemo(
    () => [...homepageSections].filter((s) => s.enabled).sort((a, b) => a.sortOrder - b.sortOrder),
    [homepageSections]
  );

  const marqueeItems =
    lang === 'vi'
      ? [
          'Nguồn gốc minh bạch',
          'Kiểm soát chất lượng theo quy trình',
          'Không tuyên bố chữa bệnh',
          'Hộp quà doanh nghiệp cao cấp',
          'Phân phối chính ngạch toàn quốc',
          'Hỗ trợ hóa đơn VAT đầy đủ',
        ]
      : [
          'Traceable sourcing',
          'Documented quality control',
          'Non-medical claim compliance',
          'Executive corporate gifting',
          'Authorized nationwide distribution',
          'Formal VAT invoicing support',
        ];

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero': {
        if (!currentBanner) return null;
        const isMobileCompact = brandSettings.mobileHeroCompact ?? true;
        const hasBottomNav = brandSettings.mobileBottomNavEnabled ?? true;
        const hasAnnouncement = brandSettings.announcementEnabled;
        const mobileHeightClass = isMobileCompact
          ? hasAnnouncement && hasBottomNav
            ? 'h-[calc(100svh-154px)] min-h-[450px] max-h-[680px]'
            : hasBottomNav
              ? 'h-[calc(100svh-118px)] min-h-[450px] max-h-[700px]'
              : hasAnnouncement
                ? 'h-[calc(100svh-94px)] min-h-[460px] max-h-[720px]'
                : 'h-[calc(100svh-58px)] min-h-[460px] max-h-[740px]'
          : 'min-h-[520px]';

        const desktopHeightClass = hasAnnouncement
          ? 'lg:h-[calc(100svh-104px)] lg:min-h-[520px] lg:max-h-[860px]'
          : 'lg:h-[calc(100svh-68px)] lg:min-h-[520px] lg:max-h-[880px]';

        return (
          <section
            key="hero"
            onTouchStart={handleHeroTouchStart}
            onTouchEnd={handleHeroTouchEnd}
            className="relative bg-[#142C24] text-[#F8F5EC] overflow-hidden select-none lg:select-auto"
          >
            {/* Mobile full-bleed background image + high-contrast dark green scrim */}
            {isMobileCompact && (
              <div className="lg:hidden absolute inset-0 z-0 overflow-hidden">
                <img
                  key={`m-img-${currentBanner.id}`}
                  src={currentBanner.imageUrl}
                  alt=""
                  aria-hidden="true"
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="animate-ken-burns w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-[#142C24]/60" />
              </div>
            )}

            <div
              className={`max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch relative z-10 ${mobileHeightClass} ${desktopHeightClass}`}
            >
              <div
                key={`copy-${currentBanner.id}`}
                className={`lg:col-span-6 flex flex-col px-5 sm:px-10 lg:px-12 relative z-10 ${
                  isMobileCompact
                    ? 'justify-end pb-6 pt-8 sm:pb-10 lg:justify-center lg:py-10 xl:py-14'
                    : 'justify-center py-12 lg:py-10 xl:py-14'
                }`}
              >
                <p className="animate-hero-up text-[11px] sm:text-xs font-medium tracking-wider text-[#C8A96B] mb-2.5 sm:mb-4">
                  {pickLang(currentBanner.eyebrow, lang)}
                </p>
                <h1 className="animate-hero-up-1 font-display text-[32px] sm:text-5xl lg:text-[52px] xl:text-6xl leading-[1.08] font-semibold text-[#F8F5EC] mb-3 sm:mb-5 [text-wrap:balance]">
                  {pickLang(currentBanner.title, lang)}
                </h1>
                <p className="animate-hero-up-2 text-sm sm:text-lg lg:text-base xl:text-lg text-[#F8F5EC]/85 leading-relaxed max-w-xl mb-5 sm:mb-7 line-clamp-2 sm:line-clamp-none">
                  {pickLang(currentBanner.subtitle, lang)}
                </p>
                <div className="animate-hero-up-3 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <Link
                    to={currentBanner.primaryCtaHref}
                    className="btn-luxury group inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 min-h-[44px] bg-[#C8A96B] text-[#142C24] text-sm font-semibold hover:bg-[#d8bc82] whitespace-nowrap shrink-0"
                  >
                    {pickLang(currentBanner.primaryCtaLabel, lang)}
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to={currentBanner.secondaryCtaHref}
                    className="btn-luxury inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 min-h-[44px] border border-[#F8F5EC]/45 text-[#F8F5EC] text-sm font-medium hover:bg-[#F8F5EC]/10 whitespace-nowrap shrink-0"
                  >
                    {pickLang(currentBanner.secondaryCtaLabel, lang)}
                  </Link>
                </div>

                {activeBanners.length > 1 && (
                  <div className="mt-5 sm:mt-8 flex items-center justify-between sm:justify-start gap-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBannerIdx((i) => (i - 1 + activeBanners.length) % activeBanners.length)}
                        aria-label="Banner trước"
                        className="w-10 h-10 sm:w-9 sm:h-9 border border-[#F8F5EC]/30 flex items-center justify-center hover:border-[#C8A96B] hover:text-[#C8A96B] active:scale-95 transition-all"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setBannerIdx((i) => (i + 1) % activeBanners.length)}
                        aria-label="Banner tiếp theo"
                        className="w-10 h-10 sm:w-9 sm:h-9 border border-[#F8F5EC]/30 flex items-center justify-center hover:border-[#C8A96B] hover:text-[#C8A96B] active:scale-95 transition-all"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-[#F8F5EC]/80 tabular-nums">
                        <span>{String(bannerIdx + 1).padStart(2, '0')}</span>
                        <span aria-hidden="true">/</span>
                        <span>{String(activeBanners.length).padStart(2, '0')}</span>
                      </div>
                      <div className="w-16 sm:w-20 h-[2px] bg-[#F8F5EC]/25 overflow-hidden">
                        <div key={`prog-${bannerIdx}`} className="animate-progress-fill h-full bg-[#C8A96B]" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div
                className={`lg:col-span-6 relative overflow-hidden ${
                  isMobileCompact ? 'hidden lg:block lg:min-h-full' : 'min-h-[280px] lg:min-h-full'
                }`}
              >
                <img
                  key={`img-${currentBanner.id}`}
                  src={currentBanner.imageUrl}
                  alt={pickLang(currentBanner.title, lang)}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="animate-ken-burns absolute inset-0 w-full h-full object-cover"
                />
              </div>
            </div>
          </section>
        );
      }

      case 'trust':
        return (
          <React.Fragment key="trust">
            <section className="bg-white border-b border-[#203C30]/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
                  {[
                    {
                      title: lang === 'vi' ? 'Nguồn gốc minh bạch' : 'Traceable sourcing',
                      desc: lang === 'vi' ? 'Cấu trúc truy xuất hồ sơ nguyên liệu theo từng đợt.' : 'Batch-level ingredient documentation ready.',
                    },
                    {
                      title: lang === 'vi' ? 'Kiểm soát chất lượng' : 'Quality governance',
                      desc: lang === 'vi' ? 'Chỉ hiển thị hồ sơ đã qua kiểm duyệt.' : 'Only admin-verified dossiers are published.',
                    },
                    {
                      title: lang === 'vi' ? 'Thông tin trung thực' : 'Transparent labeling',
                      desc: lang === 'vi' ? 'Không phóng đại công dụng chữa bệnh.' : 'Strict non-medical claim compliance.',
                    },
                    {
                      title: lang === 'vi' ? 'Phân phối chính ngạch' : 'Authorized channels',
                      desc: lang === 'vi' ? 'Hệ thống đại lý & quà tặng doanh nghiệp rõ ràng.' : 'Direct retail & B2B distribution.',
                    },
                    {
                      title: lang === 'vi' ? 'Chăm sóc tận tâm' : 'Dedicated care',
                      desc: lang === 'vi' ? 'Hỗ trợ tư vấn bảo quản, đọc nhãn & đơn hàng.' : 'Clear guidance for orders & gifting.',
                    },
                  ].map((item, idx) => (
                    <Reveal key={idx} delayMs={idx * 70} className="flex flex-col gap-1.5">
                      <span className="font-mono text-xs text-[#C8A96B] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <h2 className="text-sm font-semibold text-[#142C24]">{item.title}</h2>
                      <p className="text-xs text-[#616D65] leading-relaxed">{item.desc}</p>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
            <MarqueeTicker items={marqueeItems} />
          </React.Fragment>
        );

      case 'categories':
        return (
          <section key="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 lg:mb-10">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl text-[#142C24] mb-2">
                  {lang === 'vi' ? 'Danh mục sản phẩm' : 'Product categories'}
                </h2>
                <p className="text-sm text-[#616D65]">
                  {lang === 'vi'
                    ? 'Đa dạng dòng cao sâm cô đặc, dạng stick tiện lợi và bộ quà tặng doanh nghiệp.'
                    : 'Concentrated extracts, daily travel sticks, and presentation gift hampers.'}
                </p>
              </div>
              <Link
                to="/shop"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#203C30] hover:text-[#142C24] border-b border-[#C8A96B] pb-0.5 self-start sm:self-auto whitespace-nowrap shrink-0"
              >
                {lang === 'vi' ? 'Xem cửa hàng' : 'View shop'}
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Reveal>
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 -mx-4 px-4 pb-2 no-scrollbar md:grid md:grid-cols-4 md:gap-5 md:mx-0 md:px-0 md:pb-0 md:overflow-visible">
              {activeCategories.map((cat, idx) => (
                <Reveal
                  key={cat.id}
                  delayMs={idx * 55}
                  className="w-[62vw] max-w-[230px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
                >
                  <Link
                    to={`/collections/${cat.slug}`}
                    className="group bg-white border border-[#203C30]/10 hover:border-[#C8A96B]/70 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
                  >
                    <SafeImage
                      src={cat.imageUrl}
                      alt={pickLang(cat.name, lang)}
                      aspectClass="aspect-[4/3]"
                      className="group-hover:[&_img]:scale-[1.06]"
                    />
                    <div className="p-3.5 md:p-4 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#142C24] truncate">
                        {pickLang(cat.name, lang)}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#74877A] group-hover:text-[#142C24] transition-transform duration-300 group-hover:translate-x-1 shrink-0" />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        );

      case 'featured':
        return (
          <section key="featured" className="bg-white border-y border-[#203C30]/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
              <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#142C24] mb-2">
                    {lang === 'vi' ? 'Sản phẩm nổi bật' : 'Featured selections'}
                  </h2>
                  <p className="text-sm text-[#616D65]">
                    {lang === 'vi'
                      ? 'Dữ liệu minh họa cấu trúc danh mục chuẩn — thông tin sản phẩm thực tế cập nhật trong Admin.'
                      : 'Illustrative sample listings ready to be replaced via the Admin catalog.'}
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#203C30] border-b border-[#C8A96B] pb-0.5 self-start sm:self-auto whitespace-nowrap shrink-0"
                >
                  {lang === 'vi' ? 'Tất cả sản phẩm' : 'All products'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {featuredProducts.map((product, idx) => (
                  <Reveal key={product.id} delayMs={idx * 70}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        );

      case 'story':
        return (
          <section key="story" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <Reveal direction="left" className="lg:col-span-6">
                <ParallaxImage
                  src={ASSETS.ingredients}
                  alt={lang === 'vi' ? 'Nguyên liệu thảo dược chọn lọc' : 'Curated herbal ingredients'}
                  aspectClass="aspect-[4/3]"
                />
              </Reveal>
              <Reveal direction="right" delayMs={120} className="lg:col-span-6 space-y-5">
                <p className="text-xs font-medium text-[#74877A]">
                  {lang === 'vi' ? 'Câu chuyện thương hiệu' : 'Brand story'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl text-[#142C24] leading-tight [text-wrap:balance]">
                  {lang === 'vi'
                    ? 'Chuẩn mực thẩm mỹ đi cùng sự minh bạch thông tin'
                    : 'Quiet craftsmanship guided by transparent standards'}
                </h2>
                <p className="text-[15px] text-[#4A584F] leading-relaxed">
                  {lang === 'vi'
                    ? 'Chúng tôi tin rằng niềm tin trong ngành thực phẩm thảo dược không đến từ lời quảng cáo hoa mỹ, mà được xây dựng từ từng thông tin thành phần rõ ràng, quy trình kiểm soát nghiêm túc và trải nghiệm chăm sóc khách hàng điềm đạm.'
                    : 'Lasting trust in herbal wellness stems from clear ingredient disclosures, disciplined quality review, and respectful customer guidance rather than exaggerated promises.'}
                </p>
                <div className="pt-2">
                  <Link
                    to="/about"
                    className="btn-luxury group inline-flex items-center gap-2 px-5 py-2.5 border border-[#203C30] text-[#203C30] text-sm font-medium hover:bg-[#203C30] hover:text-[#F8F5EC]"
                  >
                    {lang === 'vi' ? 'Tìm hiểu doanh nghiệp' : 'About our company'}
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </section>
        );

      case 'ingredients':
        return (
          <section key="ingredients" className="bg-[#142C24] text-[#F8F5EC]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
              <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 lg:mb-10">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#F8F5EC] mb-2">
                    {lang === 'vi' ? 'Khám phá nguyên liệu' : 'Ingredient discovery'}
                  </h2>
                  <p className="text-sm text-[#F8F5EC]/75">
                    {lang === 'vi'
                      ? 'Tìm hiểu đặc tính cảm quan, nguồn nguyên liệu và cách sử dụng của từng vị thảo dược.'
                      : 'Explore the botanical character and traditional preparation of each ingredient.'}
                  </p>
                </div>
                <Link
                  to="/ingredients"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#C8A96B] border-b border-[#C8A96B] pb-0.5 self-start sm:self-auto whitespace-nowrap shrink-0"
                >
                  {lang === 'vi' ? 'Thư viện nguyên liệu' : 'Full library'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-4 px-4 pb-2 no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6 md:mx-0 md:px-0 md:pb-0 md:overflow-visible">
                {ingredients.slice(0, 4).map((ing, idx) => (
                  <Reveal
                    key={ing.id}
                    delayMs={idx * 75}
                    className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
                  >
                    <Link
                      to={`/ingredients#${ing.slug}`}
                      className="group border border-[#F8F5EC]/15 hover:border-[#C8A96B] hover:-translate-y-1 transition-all duration-300 flex flex-col bg-[#203C30]/50 h-full"
                    >
                      <SafeImage
                        src={ing.imageUrl}
                        alt={pickLang(ing.name, lang)}
                        aspectClass="aspect-[4/3]"
                        className="group-hover:[&_img]:scale-[1.06]"
                      />
                      <div className="p-4 lg:p-5 flex-1 flex flex-col">
                        <p className="text-xs text-[#C8A96B] italic mb-1">{ing.scientificName}</p>
                        <h3 className="text-base font-semibold text-[#F8F5EC] mb-2">
                          {pickLang(ing.name, lang)}
                        </h3>
                        <p className="text-xs text-[#F8F5EC]/75 leading-relaxed line-clamp-3">
                          {pickLang(ing.summary, lang)}
                        </p>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        );

      case 'quality':
        return (
          <section key="quality" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <Reveal direction="left" className="lg:col-span-5">
                <h2 className="font-display text-3xl sm:text-4xl text-[#142C24] mb-4">
                  {lang === 'vi' ? 'Chất lượng & quy trình' : 'Quality & governance'}
                </h2>
                <p className="text-sm text-[#4A584F] leading-relaxed mb-6">
                  {lang === 'vi'
                    ? 'Hệ thống chỉ công khai các hồ sơ, tiêu chuẩn và chứng nhận đã được Quản trị viên kiểm tra và phê duyệt. Mọi tài liệu mẫu Demo đều được đánh dấu rõ ràng.'
                    : 'Only records reviewed and approved by administrators appear in our public Quality portal. Placeholder demo files remain clearly labeled.'}
                </p>
                <Link
                  to="/quality"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-[#203C30] border-b border-[#C8A96B] pb-0.5"
                >
                  {lang === 'vi' ? 'Xem hồ sơ chất lượng' : 'View quality records'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Reveal delayMs={60}>
                  <div className="bg-white border border-[#203C30]/12 hover:border-[#C8A96B]/70 hover:-translate-y-0.5 transition-all duration-300 p-6 h-full">
                    <ShieldCheck className="w-5 h-5 text-[#203C30] mb-3" />
                    <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                      {lang === 'vi' ? 'Kiểm duyệt nội dung pháp lý' : 'Legal content review'}
                    </h3>
                    <p className="text-xs text-[#616D65] leading-relaxed">
                      {lang === 'vi'
                        ? 'Mọi bài viết và công dụng công bố đi qua quy trình Nháp → Duyệt → Xuất bản.'
                        : 'Articles and claims pass through Draft, Review, and Published approval states.'}
                    </p>
                  </div>
                </Reveal>
                <Reveal delayMs={140}>
                  <div className="bg-white border border-[#203C30]/12 hover:border-[#C8A96B]/70 hover:-translate-y-0.5 transition-all duration-300 p-6 h-full">
                    <FileCheck2 className="w-5 h-5 text-[#203C30] mb-3" />
                    <h3 className="text-sm font-semibold text-[#142C24] mb-1.5">
                      {lang === 'vi' ? 'Hồ sơ công khai đã duyệt' : 'Verified public dossiers'}
                    </h3>
                    <p className="text-xs text-[#616D65] leading-relaxed">
                      {verifiedDocs.length > 0
                        ? lang === 'vi'
                          ? `Hiện có ${verifiedDocs.length} tài liệu quy trình mẫu được đánh dấu hiển thị.`
                          : `${verifiedDocs.length} sample SOP record(s) enabled for layout preview.`
                        : lang === 'vi'
                          ? 'Chưa có chứng nhận thật nào được xuất bản trong Demo Mode.'
                          : 'No live certificates are published in Demo Mode.'}
                    </p>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
        );

      case 'gifts':
        return (
          <section key="gifts" className="bg-white border-y border-[#203C30]/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
              <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 lg:mb-10">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#142C24] mb-2">
                    {lang === 'vi' ? 'Bộ sưu tập quà tặng' : 'Gift collections'}
                  </h2>
                  <p className="text-sm text-[#616D65]">
                    {lang === 'vi'
                      ? 'Quà biếu cha mẹ, quà Tết, quà doanh nghiệp và quà tri ân đối tác.'
                      : 'Curated hampers for parents, seasonal holidays, corporate teams, and partners.'}
                  </p>
                </div>
                <Link
                  to="/gift"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#203C30] border-b border-[#C8A96B] pb-0.5 self-start sm:self-auto whitespace-nowrap shrink-0"
                >
                  {lang === 'vi' ? 'Khám phá quà tặng' : 'Explore gifts'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-4 px-4 pb-2 no-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-6 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible">
                {giftCollections.filter((g) => g.active).map((col, idx) => (
                  <Reveal
                    key={col.id}
                    delayMs={idx * 70}
                    className="w-[74vw] max-w-[270px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:shrink"
                  >
                    <Link
                      to={`/collections/${col.slug}`}
                      className="group flex flex-col border border-[#203C30]/10 hover:border-[#C8A96B]/70 hover:-translate-y-1 transition-all duration-300 bg-[#F8F5EC] h-full"
                    >
                      <SafeImage
                        src={col.imageUrl}
                        alt={pickLang(col.name, lang)}
                        aspectClass="aspect-[4/3]"
                        className="group-hover:[&_img]:scale-[1.06]"
                      />
                      <div className="p-4 lg:p-5 flex-1 flex flex-col">
                        <p className="text-xs text-[#74877A] mb-1">{pickLang(col.audience, lang)}</p>
                        <h3 className="text-base font-semibold text-[#142C24] mb-2">
                          {pickLang(col.name, lang)}
                        </h3>
                        <p className="text-xs text-[#555555] leading-relaxed line-clamp-2">
                          {pickLang(col.description, lang)}
                        </p>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        );

      case 'reviews':
        return (
          <section key="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <Reveal className="mb-10">
              <h2 className="font-display text-3xl sm:text-4xl text-[#142C24] mb-2">
                {lang === 'vi' ? 'Phản hồi đã kiểm duyệt' : 'Moderated customer reviews'}
              </h2>
              <p className="text-sm text-[#616D65]">
                {lang === 'vi'
                  ? 'Chỉ hiển thị đánh giá trải nghiệm thực tế/mẫu đã được duyệt; không đăng lời chứng thực về điều trị bệnh.'
                  : 'Only approved experience feedback is displayed; no medical cure testimonials.'}
              </p>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {approvedReviews.map((rev, idx) => (
                <Reveal key={rev.id} delayMs={idx * 80}>
                  <figure className="bg-white border border-[#203C30]/12 hover:border-[#C8A96B]/60 hover:-translate-y-0.5 transition-all duration-300 p-6 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center gap-0.5 text-[#C8A96B] mb-4" aria-label={`${rev.rating} trên 5 sao`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < rev.rating ? 'fill-current' : 'text-[#DCD8CE]'}`} />
                        ))}
                      </div>
                      <blockquote className="text-sm text-[#333333] leading-relaxed mb-5">
                        “{rev.comment}”
                      </blockquote>
                    </div>
                    <figcaption className="text-xs text-[#616D65] pt-3 border-t border-[#203C30]/10">
                      <span className="font-semibold text-[#142C24]">{rev.authorName}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{rev.location}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </section>
        );

      case 'journal':
        return (
          <section key="journal" className="bg-white border-y border-[#203C30]/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
              <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#142C24] mb-2">
                    {lang === 'vi' ? 'Kiến thức & tin tức' : 'Journal & guides'}
                  </h2>
                  <p className="text-sm text-[#616D65]">
                    {lang === 'vi'
                      ? 'Hướng dẫn đọc nhãn, bảo quản cao sâm và câu chuyện nguyên liệu.'
                      : 'Label-reading guides, preparation notes, and botanical heritage stories.'}
                  </p>
                </div>
                <Link
                  to="/journal"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#203C30] border-b border-[#C8A96B] pb-0.5 self-start sm:self-auto whitespace-nowrap shrink-0"
                >
                  {lang === 'vi' ? 'Xem tất cả bài viết' : 'Read all articles'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {latestPosts.map((post, idx) => (
                  <Reveal key={post.id} delayMs={idx * 75}>
                    <article className="group flex flex-col">
                      <Link to={`/journal/${post.slug}`} className="block mb-4 overflow-hidden">
                        <SafeImage
                          src={post.imageUrl}
                          alt={pickLang(post.title, lang)}
                          aspectClass="aspect-[4/3]"
                          className="group-hover:[&_img]:scale-[1.05]"
                        />
                      </Link>
                      <div className="flex items-center gap-2 text-xs text-[#74877A] mb-2">
                        <span>{formatDate(post.publishedAt, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {post.readTimeMinutes} {lang === 'vi' ? 'phút đọc' : 'min read'}
                        </span>
                      </div>
                      <Link
                        to={`/journal/${post.slug}`}
                        className="text-lg font-semibold text-[#142C24] hover:text-[#203C30] leading-snug mb-2 transition-colors"
                      >
                        {pickLang(post.title, lang)}
                      </Link>
                      <p className="text-sm text-[#555555] leading-relaxed line-clamp-2">
                        {pickLang(post.excerpt, lang)}
                      </p>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        );

      case 'distributor':
        return (
          <section key="distributor" className="bg-[#203C30] text-[#F8F5EC]">
            <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <p className="text-xs font-medium text-[#C8A96B] mb-3">
                  {lang === 'vi' ? 'Hợp tác phân phối & B2B' : 'Distribution & corporate partnerships'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl text-[#F8F5EC] leading-tight mb-3 [text-wrap:balance]">
                  {lang === 'vi'
                    ? 'Đồng hành cùng hệ thống đại lý, nhà thuốc & doanh nghiệp'
                    : 'Partner with our wholesale, pharmacy & gifting network'}
                </h2>
                <p className="text-sm sm:text-base text-[#F8F5EC]/80 max-w-2xl leading-relaxed">
                  {lang === 'vi'
                    ? 'Chính sách nhập hàng thương mại truyền thống, hỗ trợ tài liệu thông tin sản phẩm minh bạch và xuất hóa đơn đầy đủ. Không mô hình hoa hồng đa cấp.'
                    : 'Straightforward commercial wholesale partnerships backed by transparent product documentation and formal invoicing.'}
                </p>
              </div>
              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <Link
                  to="/distributors"
                  className="btn-luxury group inline-flex items-center gap-2 px-7 py-3.5 bg-[#C8A96B] text-[#142C24] text-sm font-semibold hover:bg-[#d8bc82] whitespace-nowrap shrink-0"
                >
                  {lang === 'vi' ? 'Đăng ký đại lý ngay' : 'Apply as distributor'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </section>
        );

      case 'newsletter':
        return (
          <section key="newsletter" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <Reveal direction="scale" className="bg-white border border-[#203C30]/12 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl text-[#142C24] mb-2">
                  {lang === 'vi' ? 'Đăng ký nhận tin & ưu đãi' : 'Subscribe to our journal & offers'}
                </h2>
                <p className="text-sm text-[#616D65] leading-relaxed">
                  {lang === 'vi'
                    ? 'Cập nhật kiến thức sử dụng thảo dược, bộ sưu tập quà tặng theo mùa và thông báo từ doanh nghiệp.'
                    : 'Receive seasonal gifting releases, care guides, and verified brand announcements.'}
                </p>
              </div>
              <form onSubmit={handleNewsletter} className="lg:col-span-6 space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={lang === 'vi' ? 'Nhập email của bạn' : 'Enter your email address'}
                    className="flex-1 px-4 py-3 border border-[#203C30]/25 bg-[#F8F5EC]/50 text-sm text-[#142C24] focus:border-[#203C30] transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!consent}
                    className="btn-luxury px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-medium hover:bg-[#142C24] disabled:opacity-45 whitespace-nowrap shrink-0"
                  >
                    {lang === 'vi' ? 'Đăng ký' : 'Subscribe'}
                  </button>
                </div>
                <label className="flex items-start gap-2.5 text-xs text-[#616D65] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#203C30]"
                    required
                  />
                  <span>
                    {lang === 'vi'
                      ? 'Tôi đồng ý nhận email thông tin & ưu đãi theo Chính sách bảo mật dữ liệu cá nhân.'
                      : 'I consent to receive marketing emails under the Privacy Policy.'}
                  </span>
                </label>
              </form>
            </Reveal>
          </section>
        );

      default:
        return null;
    }
  };

  return <div>{orderedSections.map((sec) => renderSection(sec.id))}</div>;
};

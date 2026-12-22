import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Gift, Heart, Home, LayoutGrid, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { pickLang } from '@/src/lib/utils';
import { CartDrawer, QuickViewModal } from '@/src/components/ui/CartAndQuickView';
import { OfflineIndicator, PWAInstallButton } from '@/src/components/ui/PWAControls';
import { ScrollProgressBar, ScrollToTopFab } from '@/src/components/ui/Motion';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { brandSettings, cartCount, setCartDrawerOpen, wishlist, appMode } = useStore();
  const { lang, setLang, t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/shop', label: t('nav.shop') },
    { to: '/quality', label: t('nav.quality') },
    { to: '/journal', label: t('nav.journal') },
    { to: '/distributors', label: t('nav.distributors') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const hideBottomNav =
    location.pathname.startsWith('/products/') || location.pathname.startsWith('/checkout');
  const showBottomNav = (brandSettings.mobileBottomNavEnabled ?? true) && !hideBottomNav;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EC] text-[#252525]">
      {/* Section 01: Slim Dismissible Announcement Bar */}
      {brandSettings.announcementEnabled && !announcementDismissed && (
        <div className="bg-[#142C24] text-[#F8F5EC] text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <Link
              to={brandSettings.announcementLink || '/shipping'}
              className="truncate hover:text-[#C8A96B] transition-colors"
            >
              {pickLang(brandSettings.announcementText, lang)}
            </Link>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
                className="text-xs font-medium text-[#C8A96B] hover:text-white transition-colors whitespace-nowrap shrink-0"
                aria-label="Chuyển đổi ngôn ngữ"
              >
                {lang === 'vi' ? 'EN' : 'VI'}
              </button>
              <button
                type="button"
                onClick={() => setAnnouncementDismissed(true)}
                aria-label="Ẩn thông báo"
                className="text-[#F8F5EC]/70 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section 02: Sticky Clean 3-Zone Header */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#203C30]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#142C24] whitespace-nowrap shrink-0"
          >
            {brandSettings.brandName}
          </Link>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Điều hướng chính">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-underline text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                  isActive(link.to)
                    ? 'is-active text-[#142C24]'
                    : 'text-[#4A584F] hover:text-[#142C24]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Utility Controls & Cart */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/search"
              aria-label={t('nav.search')}
              className="w-9 h-9 flex items-center justify-center text-[#142C24] hover:text-[#203C30] hover:bg-[#F8F5EC] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </Link>
            <Link
              to="/wishlist"
              aria-label={t('nav.wishlist')}
              className="hidden sm:flex relative w-9 h-9 items-center justify-center text-[#142C24] hover:bg-[#F8F5EC] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1 text-[10px] font-semibold text-[#203C30] tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              to="/account"
              aria-label={t('nav.account')}
              className="hidden sm:flex w-9 h-9 items-center justify-center text-[#142C24] hover:bg-[#F8F5EC] transition-colors"
            >
              <User className="w-[18px] h-[18px]" />
            </Link>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={t('nav.cart')}
              className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#203C30] text-[#F8F5EC] text-xs font-medium hover:bg-[#142C24] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu"
              className="lg:hidden w-9 h-9 flex items-center justify-center text-[#142C24]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
        <ScrollProgressBar />
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="animate-backdrop fixed inset-0 bg-black/45" onClick={() => setMobileOpen(false)} />
          <div className="animate-drawer-left relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#203C30]/12">
              <span className="font-display text-2xl font-semibold text-[#142C24]">
                {brandSettings.brandName}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Đóng menu"
                className="w-10 h-10 flex items-center justify-center text-[#142C24]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 text-base font-medium text-[#142C24] border-b border-[#203C30]/8"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/gift"
                onClick={() => setMobileOpen(false)}
                className="block py-3 text-base font-medium text-[#142C24] border-b border-[#203C30]/8"
              >
                {lang === 'vi' ? 'Quà tặng sức khỏe' : 'Wellness gifts'}
              </Link>
              <Link
                to="/ingredients"
                onClick={() => setMobileOpen(false)}
                className="block py-3 text-base font-medium text-[#142C24] border-b border-[#203C30]/8"
              >
                {lang === 'vi' ? 'Thư viện nguyên liệu' : 'Ingredients'}
              </Link>
              <Link
                to="/order-tracking"
                onClick={() => setMobileOpen(false)}
                className="block py-3 text-base font-medium text-[#142C24] border-b border-[#203C30]/8"
              >
                {t('action.trackOrder')}
              </Link>
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="block py-3 text-base font-medium text-[#142C24] border-b border-[#203C30]/8"
              >
                {t('nav.account')}
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="block py-3 text-base font-medium text-[#74877A]"
              >
                {t('nav.admin')}
              </Link>
            </nav>
            <div className="p-5 border-t border-[#203C30]/12 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
                className="px-4 py-2 border border-[#203C30]/20 text-xs font-medium text-[#142C24]"
              >
                {lang === 'vi' ? 'Ngôn ngữ: Tiếng Việt' : 'Language: English'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main key={location.pathname} className="flex-1 animate-page-enter">{children}</main>

      {/* Section 15: Corporate Footer */}
      <footer className={`bg-[#142C24] text-[#F8F5EC] ${showBottomNav ? 'pb-20 lg:pb-0' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#F8F5EC]/12">
            <div>
              <p className="font-display text-3xl text-[#F8F5EC] mb-3">{brandSettings.brandName}</p>
              <p className="text-sm text-[#F8F5EC]/75 leading-relaxed mb-4">
                {pickLang(brandSettings.slogan, lang)}
              </p>
              <p className="text-xs text-[#F8F5EC]/60 leading-relaxed">
                {brandSettings.legalName}
                <br />
                {lang === 'vi' ? 'MST: ' : 'Tax ID: '}
                {brandSettings.taxCode}
                <br />
                {brandSettings.address}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#C8A96B] mb-4">
                {lang === 'vi' ? 'Khám phá' : 'Explore'}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F8F5EC]/80">
                <li><Link to="/shop" className="hover:text-[#C8A96B]">{t('nav.shop')}</Link></li>
                <li><Link to="/gift" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Quà tặng sức khỏe' : 'Gift sets'}</Link></li>
                <li><Link to="/promotions" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Khuyến mãi' : 'Promotions'}</Link></li>
                <li><Link to="/ingredients" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Thư viện nguyên liệu' : 'Ingredients'}</Link></li>
                <li><Link to="/stores" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Hệ thống điểm bán' : 'Store locations'}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#C8A96B] mb-4">
                {lang === 'vi' ? 'Hỗ trợ & chính sách' : 'Support & Policies'}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F8F5EC]/80">
                <li><Link to="/order-tracking" className="hover:text-[#C8A96B]">{t('action.trackOrder')}</Link></li>
                <li><Link to="/faq" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Câu hỏi thường gặp' : 'FAQ'}</Link></li>
                <li><Link to="/shipping" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Chính sách giao hàng' : 'Shipping policy'}</Link></li>
                <li><Link to="/returns" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Chính sách đổi trả' : 'Returns policy'}</Link></li>
                <li><Link to="/payment-policy" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Chính sách thanh toán' : 'Payment policy'}</Link></li>
                <li><Link to="/privacy" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Chính sách bảo mật' : 'Privacy policy'}</Link></li>
                <li><Link to="/terms" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Điều khoản sử dụng' : 'Terms of use'}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#C8A96B] mb-4">
                {lang === 'vi' ? 'Liên hệ & hợp tác' : 'Contact & B2B'}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F8F5EC]/80">
                <li className="tabular-nums">Hotline: {brandSettings.hotline}</li>
                <li>Email: {brandSettings.email}</li>
                <li><Link to="/distributors" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Đăng ký đại lý / nhà phân phối' : 'Become a distributor'}</Link></li>
                <li><Link to="/admin" className="hover:text-[#C8A96B]">{lang === 'vi' ? 'Trang quản trị CMS' : 'Admin Dashboard'}</Link></li>
              </ul>
              <div className="mt-5 flex items-center gap-4 text-xs text-[#F8F5EC]/70">
                <a href={brandSettings.zalo} target="_blank" rel="noreferrer" className="hover:text-[#C8A96B]">Zalo</a>
                <a href={brandSettings.facebook} target="_blank" rel="noreferrer" className="hover:text-[#C8A96B]">Facebook</a>
                <a href={brandSettings.tiktok} target="_blank" rel="noreferrer" className="hover:text-[#C8A96B]">TikTok</a>
                <a href={brandSettings.youtube} target="_blank" rel="noreferrer" className="hover:text-[#C8A96B]">YouTube</a>
              </div>
              <div className="mt-4">
                <PWAInstallButton variant="footer" />
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#F8F5EC]/60">
            <p>
              {pickLang(brandSettings.legalDisclaimer, lang)}
              {appMode === 'demo' && ' · Demo Mode'}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:justify-end shrink-0">
              <span className="whitespace-nowrap">© {new Date().getFullYear()} {brandSettings.brandName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-[#F8F5EC]/75 whitespace-nowrap">v1.0.0</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">
                Powered by <span className="text-[#C8A96B] font-medium">NEXO ONE</span>
              </span>
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      {showBottomNav && (
        <nav
          aria-label="Điều hướng di động"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#203C30]/12 safe-pb"
        >
          <div className="grid grid-cols-5 h-[60px]">
            {[
              { to: '/', label: lang === 'vi' ? 'Trang chủ' : 'Home', icon: Home },
              { to: '/shop', label: lang === 'vi' ? 'Sản phẩm' : 'Shop', icon: LayoutGrid },
              { to: '/gift', label: lang === 'vi' ? 'Quà tặng' : 'Gifts', icon: Gift },
            ].map(({ to, label, icon: Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    active ? 'text-[#142C24]' : 'text-[#74877A] active:text-[#142C24]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 inset-x-0 mx-auto w-8 h-[2px] bg-[#C8A96B]"
                    />
                  )}
                  <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.1 : 1.7} />
                  <span>{label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-[#74877A] active:text-[#142C24] whitespace-nowrap transition-colors"
            >
              <span className="relative inline-flex items-center">
                <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.7} />
                {cartCount > 0 && (
                  <span className="ml-0.5 text-[10px] font-semibold text-[#142C24] tabular-nums leading-none">
                    {cartCount}
                  </span>
                )}
              </span>
              <span>{lang === 'vi' ? 'Giỏ hàng' : 'Cart'}</span>
            </button>

            <Link
              to="/account"
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                isActive('/account') ? 'text-[#142C24]' : 'text-[#74877A] active:text-[#142C24]'
              }`}
            >
              {isActive('/account') && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 mx-auto w-8 h-[2px] bg-[#C8A96B]"
                />
              )}
              <User className="w-[18px] h-[18px]" strokeWidth={isActive('/account') ? 2.1 : 1.7} />
              <span>{lang === 'vi' ? 'Tài khoản' : 'Account'}</span>
            </Link>
          </div>
        </nav>
      )}

      <CartDrawer />
      <QuickViewModal />
      <ScrollToTopFab />
      <OfflineIndicator />
    </div>
  );
};

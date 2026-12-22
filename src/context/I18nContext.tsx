import React, { createContext, useContext, useState } from 'react';
import type { Language } from '@/src/types/domain';

type Dict = Record<string, { vi: string; en: string }>;

const TRANSLATIONS: Dict = {
  'nav.home': { vi: 'Trang chủ', en: 'Home' },
  'nav.about': { vi: 'Giới thiệu', en: 'About' },
  'nav.shop': { vi: 'Sản phẩm', en: 'Shop' },
  'nav.quality': { vi: 'Chất lượng', en: 'Quality' },
  'nav.journal': { vi: 'Kiến thức', en: 'Journal' },
  'nav.distributors': { vi: 'Đại lý', en: 'Distributors' },
  'nav.contact': { vi: 'Liên hệ', en: 'Contact' },
  'nav.search': { vi: 'Tìm kiếm', en: 'Search' },
  'nav.account': { vi: 'Tài khoản', en: 'Account' },
  'nav.cart': { vi: 'Giỏ hàng', en: 'Cart' },
  'nav.wishlist': { vi: 'Yêu thích', en: 'Wishlist' },
  'nav.admin': { vi: 'Quản trị', en: 'Admin' },
  'action.addToCart': { vi: 'Thêm giỏ hàng', en: 'Add to cart' },
  'action.buyNow': { vi: 'Mua ngay', en: 'Buy now' },
  'action.quickView': { vi: 'Xem nhanh', en: 'Quick view' },
  'action.viewAll': { vi: 'Xem tất cả', en: 'View all' },
  'action.learnMore': { vi: 'Tìm hiểu thêm', en: 'Learn more' },
  'action.consult': { vi: 'Liên hệ tư vấn', en: 'Consultation' },
  'action.checkout': { vi: 'Tiến hành đặt hàng', en: 'Proceed to checkout' },
  'action.trackOrder': { vi: 'Tra cứu đơn hàng', en: 'Track order' },
  'stock.in': { vi: 'Còn hàng', en: 'In stock' },
  'stock.low': { vi: 'Sắp hết', en: 'Low stock' },
  'stock.out': { vi: 'Tạm hết hàng', en: 'Out of stock' },
  'demo.notice': {
    vi: 'Chế độ Demo: Dữ liệu mẫu phục vụ kiểm thử, không phát sinh giao dịch tài chính thật.',
    en: 'Demo Mode: Sample data for evaluation; no real financial transactions are processed.',
  },
};

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  supportedLanguages: { code: Language; label: string }[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ginseng_lang');
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem('ginseng_lang', next);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = next;
  };

  const t = (key: string): string => {
    const entry = TRANSLATIONS[key];
    if (!entry) return key;
    return entry[lang] || entry.vi;
  };

  return (
    <I18nContext.Provider
      value={{
        lang,
        setLang,
        t,
        supportedLanguages: [
          { code: 'vi', label: 'VI' },
          { code: 'en', label: 'EN' },
        ],
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

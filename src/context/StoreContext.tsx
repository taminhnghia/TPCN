import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEMO_CUSTOMER_ACCOUNT,
  INITIAL_BANNERS,
  INITIAL_BRAND_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_DISTRIBUTOR_LEADS,
  INITIAL_FAQS,
  INITIAL_GIFT_COLLECTIONS,
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_INGREDIENTS,
  INITIAL_INTEGRATIONS,
  INITIAL_JOURNAL_POSTS,
  INITIAL_MEDIA_ASSETS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_QUALITY_DOCUMENTS,
  INITIAL_REVIEWS,
  INITIAL_STATIC_PAGES,
  INITIAL_STORES,
  INITIAL_TRACKING_SETTINGS,
} from '@/src/data/seedData';
import { APP_MODE } from '@/src/lib/supabase';
import { generateId } from '@/src/lib/utils';
import type {
  AuditLogEntry,
  BrandSettings,
  CartItem,
  Category,
  ContactMessage,
  Coupon,
  CustomerAccount,
  DistributorLead,
  FAQItem,
  GiftCollection,
  HeroBanner,
  HomepageSectionConfig,
  Ingredient,
  IntegrationConfig,
  JournalPost,
  MediaAsset,
  NewsletterSubscriber,
  Order,
  Product,
  QualityDocument,
  ReviewItem,
  StaticPageRecord,
  StoreLocation,
  TrackingSettings,
  UserRole,
} from '@/src/types/domain';

interface ToastMessage {
  id: string;
  text: string;
  type: 'info' | 'success' | 'error';
}

interface StoreData {
  brandSettings: BrandSettings;
  categories: Category[];
  products: Product[];
  ingredients: Ingredient[];
  giftCollections: GiftCollection[];
  banners: HeroBanner[];
  qualityDocuments: QualityDocument[];
  journalPosts: JournalPost[];
  faqs: FAQItem[];
  reviews: ReviewItem[];
  coupons: Coupon[];
  stores: StoreLocation[];
  orders: Order[];
  distributorLeads: DistributorLead[];
  staticPages: StaticPageRecord[];
  homepageSections: HomepageSectionConfig[];
  mediaAssets: MediaAsset[];
  subscribers: NewsletterSubscriber[];
  contactMessages: ContactMessage[];
  auditLogs: AuditLogEntry[];
  trackingSettings: TrackingSettings;
  integrations: IntegrationConfig[];
  cart: CartItem[];
  wishlist: string[];
  adminSession: { authenticated: boolean; name: string; email: string; role: UserRole } | null;
  customerSession: CustomerAccount | null;
}

const STORAGE_KEY = 'ginseng_corporate_store_v1';

const DEFAULT_DATA: StoreData = {
  brandSettings: INITIAL_BRAND_SETTINGS,
  categories: INITIAL_CATEGORIES,
  products: INITIAL_PRODUCTS,
  ingredients: INITIAL_INGREDIENTS,
  giftCollections: INITIAL_GIFT_COLLECTIONS,
  banners: INITIAL_BANNERS,
  qualityDocuments: INITIAL_QUALITY_DOCUMENTS,
  journalPosts: INITIAL_JOURNAL_POSTS,
  faqs: INITIAL_FAQS,
  reviews: INITIAL_REVIEWS,
  coupons: INITIAL_COUPONS,
  stores: INITIAL_STORES,
  orders: INITIAL_ORDERS,
  distributorLeads: INITIAL_DISTRIBUTOR_LEADS,
  staticPages: INITIAL_STATIC_PAGES,
  homepageSections: INITIAL_HOMEPAGE_SECTIONS,
  mediaAssets: INITIAL_MEDIA_ASSETS,
  subscribers: [],
  contactMessages: [],
  auditLogs: [
    {
      id: 'log-1',
      actor: 'System',
      role: 'super_admin',
      action: 'Khởi tạo dữ liệu mẫu Demo Mode',
      entity: 'StoreState',
      createdAt: new Date().toISOString(),
    },
  ],
  trackingSettings: INITIAL_TRACKING_SETTINGS,
  integrations: INITIAL_INTEGRATIONS,
  cart: [],
  wishlist: ['prod-1', 'prod-4'],
  adminSession: null,
  customerSession: null,
};

function loadInitialState(): StoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return { ...DEFAULT_DATA, ...parsed };
  } catch {
    return DEFAULT_DATA;
  }
}

interface StoreContextValue extends StoreData {
  appMode: 'demo' | 'production';
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  toasts: ToastMessage[];
  notify: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Cart & Wishlist
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // Orders & Customer
  createOrder: (order: Order) => void;
  updateOrder: (orderId: string, patch: Partial<Order>) => void;
  loginCustomerDemo: (name?: string, email?: string) => void;
  logoutCustomer: () => void;

  // Admin Session
  loginAdminDemo: (role: UserRole, name: string) => void;
  logoutAdmin: () => void;

  // CRUD Mutators
  updateBrandSettings: (patch: Partial<BrandSettings>) => void;
  upsertProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  upsertCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;
  upsertBanner: (banner: HeroBanner) => void;
  deleteBanner: (id: string) => void;
  upsertPost: (post: JournalPost) => void;
  deletePost: (id: string) => void;
  upsertCoupon: (coupon: Coupon) => void;
  deleteCoupon: (id: string) => void;
  upsertStore: (store: StoreLocation) => void;
  deleteStore: (id: string) => void;
  upsertGiftCollection: (col: GiftCollection) => void;
  deleteGiftCollection: (id: string) => void;
  upsertQualityDoc: (doc: QualityDocument) => void;
  deleteQualityDoc: (id: string) => void;
  updateReviewStatus: (id: string, status: ReviewItem['status']) => void;
  deleteReview: (id: string) => void;
  addReview: (review: Omit<ReviewItem, 'id' | 'status' | 'createdAt'>) => void;
  addDistributorLead: (lead: Omit<DistributorLead, 'id' | 'status' | 'assignee' | 'notes' | 'createdAt' | 'updatedAt'>) => void;
  updateDistributorLead: (id: string, patch: Partial<DistributorLead>) => void;
  addDistributorNote: (id: string, author: string, content: string) => void;
  upsertStaticPage: (page: StaticPageRecord) => void;
  updateHomepageSections: (sections: HomepageSectionConfig[]) => void;
  addMediaAsset: (asset: Omit<MediaAsset, 'id' | 'uploadedAt'>) => void;
  deleteMediaAsset: (id: string) => void;
  addSubscriber: (email: string, consentMarketing: boolean) => boolean;
  addContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
  updateTrackingSettings: (patch: Partial<TrackingSettings>) => void;
  updateIntegration: (key: IntegrationConfig['key'], patch: Partial<IntegrationConfig>) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<StoreData>(loadInitialState);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  // Live-sync Brand Settings to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    const bs = data.brandSettings;
    root.style.setProperty('--brand-primary', bs.primaryColor);
    root.style.setProperty('--brand-deep', bs.deepColor);
    root.style.setProperty('--brand-accent', bs.accentColor);
    root.style.setProperty('--brand-ivory', bs.ivoryColor);
    root.style.setProperty(
      '--brand-font-display',
      bs.displayFont === 'Cormorant Garamond'
        ? '"Cormorant Garamond", "Be Vietnam Pro", Georgia, serif'
        : '"Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif'
    );
  }, [data.brandSettings]);

  const notify = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const logAction = (prev: StoreData, action: string, entity: string): AuditLogEntry[] => [
    {
      id: generateId('log'),
      actor: prev.adminSession?.name || 'System',
      role: prev.adminSession?.role || 'customer',
      action,
      entity,
      createdAt: new Date().toISOString(),
    },
    ...prev.auditLogs.slice(0, 49),
  ];

  const addToCart = (item: Omit<CartItem, 'quantity'>, quantity = 1) => {
    setData((prev) => {
      const idx = prev.cart.findIndex(
        (c) => c.productId === item.productId && c.variantId === item.variantId
      );
      const nextCart = [...prev.cart];
      if (idx >= 0) {
        const nextQty = Math.min(nextCart[idx].quantity + quantity, item.maxStock);
        nextCart[idx] = { ...nextCart[idx], quantity: nextQty };
      } else {
        nextCart.push({ ...item, quantity: Math.min(quantity, item.maxStock) });
      }
      return { ...prev, cart: nextCart };
    });
    notify(`Đã thêm "${item.name.vi}" vào giỏ hàng.`);
    setCartDrawerOpen(true);
  };

  const updateCartQuantity = (productId: string, variantId: string, quantity: number) => {
    setData((prev) => ({
      ...prev,
      cart: prev.cart
        .map((c) =>
          c.productId === productId && c.variantId === variantId
            ? { ...c, quantity: Math.max(0, Math.min(quantity, c.maxStock)) }
            : c
        )
        .filter((c) => c.quantity > 0),
    }));
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setData((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => !(c.productId === productId && c.variantId === variantId)),
    }));
  };

  const clearCart = () => setData((prev) => ({ ...prev, cart: [] }));

  const toggleWishlist = (productId: string) => {
    let added = false;
    setData((prev) => {
      const exists = prev.wishlist.includes(productId);
      added = !exists;
      return {
        ...prev,
        wishlist: exists ? prev.wishlist.filter((id) => id !== productId) : [...prev.wishlist, productId],
      };
    });
    notify(added ? 'Đã lưu vào danh sách yêu thích.' : 'Đã xóa khỏi danh sách yêu thích.', 'info');
  };

  const createOrder = (order: Order) => {
    setData((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      cart: [],
      auditLogs: logAction(prev, `Tạo đơn hàng Demo ${order.orderCode}`, 'Order'),
    }));
  };

  const updateOrder = (orderId: string, patch: Partial<Order>) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o
      ),
      auditLogs: logAction(prev, `Cập nhật đơn hàng ${orderId}`, 'Order'),
    }));
    notify('Đã cập nhật trạng thái đơn hàng.');
  };

  const loginCustomerDemo = (name?: string, email?: string) => {
    setData((prev) => ({
      ...prev,
      customerSession: {
        ...DEMO_CUSTOMER_ACCOUNT,
        fullName: name || DEMO_CUSTOMER_ACCOUNT.fullName,
        email: email || DEMO_CUSTOMER_ACCOUNT.email,
      },
    }));
    notify('Đã đăng nhập tài khoản Demo.');
  };

  const logoutCustomer = () => {
    setData((prev) => ({ ...prev, customerSession: null }));
    notify('Đã đăng xuất tài khoản.', 'info');
  };

  const loginAdminDemo = (role: UserRole, name: string) => {
    setData((prev) => ({
      ...prev,
      adminSession: {
        authenticated: true,
        name,
        email: `${role}@demo-ginseng.vn`,
        role,
      },
    }));
    notify(`Đăng nhập quản trị Demo với vai trò ${role}.`);
  };

  const logoutAdmin = () => {
    setData((prev) => ({ ...prev, adminSession: null }));
    notify('Đã đăng xuất trang quản trị.', 'info');
  };

  const updateBrandSettings = (patch: Partial<BrandSettings>) => {
    setData((prev) => ({
      ...prev,
      brandSettings: { ...prev.brandSettings, ...patch },
      auditLogs: logAction(prev, 'Cập nhật Brand Settings', 'BrandSettings'),
    }));
    notify('Đã đồng bộ cấu hình thương hiệu trên toàn website.');
  };

  const upsertProduct = (product: Product) => {
    setData((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      return {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev.products],
        auditLogs: logAction(prev, `${exists ? 'Cập nhật' : 'Thêm'} sản phẩm ${product.sku}`, 'Product'),
      };
    });
    notify('Đã lưu sản phẩm.');
  };

  const deleteProduct = (id: string) => {
    setData((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      auditLogs: logAction(prev, `Xóa sản phẩm ${id}`, 'Product'),
    }));
    notify('Đã xóa sản phẩm.', 'info');
  };

  const upsertCategory = (cat: Category) => {
    setData((prev) => {
      const exists = prev.categories.some((c) => c.id === cat.id);
      return {
        ...prev,
        categories: exists
          ? prev.categories.map((c) => (c.id === cat.id ? cat : c))
          : [...prev.categories, cat],
        auditLogs: logAction(prev, `${exists ? 'Sửa' : 'Thêm'} danh mục ${cat.slug}`, 'Category'),
      };
    });
    notify('Đã lưu danh mục sản phẩm.');
  };

  const deleteCategory = (id: string) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    notify('Đã xóa danh mục.', 'info');
  };

  const upsertBanner = (banner: HeroBanner) => {
    setData((prev) => {
      const exists = prev.banners.some((b) => b.id === banner.id);
      if (!exists && prev.banners.length >= 5) {
        return prev;
      }
      return {
        ...prev,
        banners: exists
          ? prev.banners.map((b) => (b.id === banner.id ? banner : b))
          : [...prev.banners, banner],
        auditLogs: logAction(prev, `${exists ? 'Sửa' : 'Thêm'} Hero Banner`, 'Banner'),
      };
    });
    notify('Đã lưu banner trang chủ.');
  };

  const deleteBanner = (id: string) => {
    setData((prev) => ({
      ...prev,
      banners: prev.banners.filter((b) => b.id !== id),
    }));
    notify('Đã xóa banner.', 'info');
  };

  const upsertPost = (post: JournalPost) => {
    setData((prev) => {
      const exists = prev.journalPosts.some((p) => p.id === post.id);
      return {
        ...prev,
        journalPosts: exists
          ? prev.journalPosts.map((p) => (p.id === post.id ? post : p))
          : [post, ...prev.journalPosts],
        auditLogs: logAction(prev, `${exists ? 'Sửa' : 'Thêm'} bài viết ${post.slug}`, 'JournalPost'),
      };
    });
    notify('Đã lưu bài viết.');
  };

  const deletePost = (id: string) => {
    setData((prev) => ({
      ...prev,
      journalPosts: prev.journalPosts.filter((p) => p.id !== id),
    }));
    notify('Đã xóa bài viết.', 'info');
  };

  const upsertCoupon = (coupon: Coupon) => {
    setData((prev) => {
      const exists = prev.coupons.some((c) => c.id === coupon.id);
      return {
        ...prev,
        coupons: exists
          ? prev.coupons.map((c) => (c.id === coupon.id ? coupon : c))
          : [coupon, ...prev.coupons],
      };
    });
    notify('Đã lưu mã khuyến mãi.');
  };

  const deleteCoupon = (id: string) => {
    setData((prev) => ({ ...prev, coupons: prev.coupons.filter((c) => c.id !== id) }));
    notify('Đã xóa mã khuyến mãi.', 'info');
  };

  const upsertStore = (store: StoreLocation) => {
    setData((prev) => {
      const exists = prev.stores.some((s) => s.id === store.id);
      return {
        ...prev,
        stores: exists ? prev.stores.map((s) => (s.id === store.id ? store : s)) : [...prev.stores, store],
      };
    });
    notify('Đã lưu điểm bán.');
  };

  const deleteStore = (id: string) => {
    setData((prev) => ({ ...prev, stores: prev.stores.filter((s) => s.id !== id) }));
    notify('Đã xóa điểm bán.', 'info');
  };

  const upsertGiftCollection = (col: GiftCollection) => {
    setData((prev) => {
      const exists = prev.giftCollections.some((c) => c.id === col.id);
      return {
        ...prev,
        giftCollections: exists
          ? prev.giftCollections.map((c) => (c.id === col.id ? col : c))
          : [...prev.giftCollections, col],
      };
    });
    notify('Đã lưu bộ quà tặng.');
  };

  const deleteGiftCollection = (id: string) => {
    setData((prev) => ({
      ...prev,
      giftCollections: prev.giftCollections.filter((c) => c.id !== id),
    }));
    notify('Đã xóa bộ quà tặng.', 'info');
  };

  const upsertQualityDoc = (doc: QualityDocument) => {
    setData((prev) => {
      const exists = prev.qualityDocuments.some((d) => d.id === doc.id);
      return {
        ...prev,
        qualityDocuments: exists
          ? prev.qualityDocuments.map((d) => (d.id === doc.id ? doc : d))
          : [doc, ...prev.qualityDocuments],
        auditLogs: logAction(prev, `Cập nhật hồ sơ chất lượng ${doc.code}`, 'QualityDocument'),
      };
    });
    notify('Đã lưu hồ sơ chất lượng.');
  };

  const deleteQualityDoc = (id: string) => {
    setData((prev) => ({
      ...prev,
      qualityDocuments: prev.qualityDocuments.filter((d) => d.id !== id),
    }));
    notify('Đã xóa hồ sơ.', 'info');
  };

  const updateReviewStatus = (id: string, status: ReviewItem['status']) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
    notify('Đã cập nhật trạng thái kiểm duyệt đánh giá.');
  };

  const deleteReview = (id: string) => {
    setData((prev) => ({ ...prev, reviews: prev.reviews.filter((r) => r.id !== id) }));
    notify('Đã xóa đánh giá.', 'info');
  };

  const addReview = (review: Omit<ReviewItem, 'id' | 'status' | 'createdAt'>) => {
    setData((prev) => ({
      ...prev,
      reviews: [
        {
          ...review,
          id: generateId('rev'),
          status: 'pending',
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.reviews,
      ],
    }));
    notify('Cảm ơn bạn! Đánh giá đã được gửi và đang chờ kiểm duyệt trước khi hiển thị.');
  };

  const addDistributorLead = (
    lead: Omit<DistributorLead, 'id' | 'status' | 'assignee' | 'notes' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      distributorLeads: [
        {
          ...lead,
          id: generateId('dist'),
          status: 'new',
          assignee: 'Chưa phân công',
          notes: [],
          createdAt: now,
          updatedAt: now,
        },
        ...prev.distributorLeads,
      ],
      auditLogs: logAction(prev, `Tiếp nhận đăng ký đại lý: ${lead.companyName}`, 'DistributorLead'),
    }));
  };

  const updateDistributorLead = (id: string, patch: Partial<DistributorLead>) => {
    setData((prev) => ({
      ...prev,
      distributorLeads: prev.distributorLeads.map((l) =>
        l.id === id ? { ...l, ...patch, updatedAt: new Date().toISOString() } : l
      ),
    }));
    notify('Đã cập nhật hồ sơ đại lý.');
  };

  const addDistributorNote = (id: string, author: string, content: string) => {
    setData((prev) => ({
      ...prev,
      distributorLeads: prev.distributorLeads.map((l) =>
        l.id === id
          ? {
              ...l,
              notes: [{ id: generateId('dn'), author, content, createdAt: new Date().toISOString() }, ...l.notes],
              updatedAt: new Date().toISOString(),
            }
          : l
      ),
    }));
    notify('Đã thêm ghi chú trao đổi.');
  };

  const upsertStaticPage = (page: StaticPageRecord) => {
    setData((prev) => ({
      ...prev,
      staticPages: prev.staticPages.map((p) => (p.slug === page.slug ? page : p)),
    }));
    notify('Đã cập nhật nội dung trang.');
  };

  const updateHomepageSections = (sections: HomepageSectionConfig[]) => {
    setData((prev) => ({
      ...prev,
      homepageSections: sections,
    }));
    notify('Đã cập nhật bố cục trang chủ.');
  };

  const addMediaAsset = (asset: Omit<MediaAsset, 'id' | 'uploadedAt'>) => {
    setData((prev) => ({
      ...prev,
      mediaAssets: [
        { ...asset, id: generateId('med'), uploadedAt: new Date().toISOString().slice(0, 10) },
        ...prev.mediaAssets,
      ],
    }));
    notify('Đã thêm tài nguyên media.');
  };

  const deleteMediaAsset = (id: string) => {
    setData((prev) => ({
      ...prev,
      mediaAssets: prev.mediaAssets.filter((m) => m.id !== id),
    }));
    notify('Đã xóa media.', 'info');
  };

  const addSubscriber = (email: string, consentMarketing: boolean): boolean => {
    if (data.subscribers.some((s) => s.email.toLowerCase() === email.toLowerCase())) {
      notify('Email này đã đăng ký nhận tin trước đó.', 'info');
      return false;
    }
    setData((prev) => ({
      ...prev,
      subscribers: [
        { id: generateId('sub'), email, consentMarketing, createdAt: new Date().toISOString() },
        ...prev.subscribers,
      ],
    }));
    notify('Đăng ký nhận bản tin thành công (Demo Mode).');
    return true;
  };

  const addContactMessage = (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => {
    setData((prev) => ({
      ...prev,
      contactMessages: [{ ...msg, id: generateId('msg'), createdAt: new Date().toISOString() }, ...prev.contactMessages],
    }));
    notify('Đã tiếp nhận thông tin liên hệ của bạn.');
  };

  const updateTrackingSettings = (patch: Partial<TrackingSettings>) => {
    setData((prev) => ({ ...prev, trackingSettings: { ...prev.trackingSettings, ...patch } }));
    notify('Đã lưu cấu hình SEO & Tracking.');
  };

  const updateIntegration = (key: IntegrationConfig['key'], patch: Partial<IntegrationConfig>) => {
    setData((prev) => ({
      ...prev,
      integrations: prev.integrations.map((i) => (i.key === key ? { ...i, ...patch } : i)),
    }));
    notify('Đã cập nhật trạng thái adapter kết nối.');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setData(DEFAULT_DATA);
    notify('Đã khôi phục toàn bộ dữ liệu mẫu Demo.', 'info');
  };

  const cartCount = data.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = data.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        ...data,
        appMode: APP_MODE,
        cartCount,
        cartSubtotal,
        cartDrawerOpen,
        setCartDrawerOpen,
        quickViewProduct,
        setQuickViewProduct,
        toasts,
        notify,
        dismissToast,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        createOrder,
        updateOrder,
        loginCustomerDemo,
        logoutCustomer,
        loginAdminDemo,
        logoutAdmin,
        updateBrandSettings,
        upsertProduct,
        deleteProduct,
        upsertCategory,
        deleteCategory,
        upsertBanner,
        deleteBanner,
        upsertPost,
        deletePost,
        upsertCoupon,
        deleteCoupon,
        upsertStore,
        deleteStore,
        upsertGiftCollection,
        deleteGiftCollection,
        upsertQualityDoc,
        deleteQualityDoc,
        updateReviewStatus,
        deleteReview,
        addReview,
        addDistributorLead,
        updateDistributorLead,
        addDistributorNote,
        upsertStaticPage,
        updateHomepageSections,
        addMediaAsset,
        deleteMediaAsset,
        addSubscriber,
        addContactMessage,
        updateTrackingSettings,
        updateIntegration,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

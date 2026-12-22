export type Language = 'vi' | 'en';

export type UserRole =
  | 'super_admin'
  | 'administrator'
  | 'sales_staff'
  | 'content_editor'
  | 'customer';

export type PublishStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export type ProductClassification =
  | 'health_supplement' // Thực phẩm bảo vệ sức khỏe (requires mandatory legal notice)
  | 'food'              // Thực phẩm thường
  | 'herbal_gift';      // Quà tặng thảo dược / combo

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipping'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'payos' | 'vnpay' | 'momo';

export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid' | 'refunded';

export type ShippingCarrier = 'standard' | 'ghn' | 'ghtk' | 'viettel_post';

export type DistributorStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'negotiating'
  | 'approved'
  | 'rejected';

export interface BilingualText {
  vi: string;
  en: string;
}

export interface BrandSettings {
  brandName: string;
  legalName: string;
  logoHorizontalUrl: string;
  logoVerticalUrl: string;
  faviconUrl: string;
  slogan: BilingualText;
  primaryColor: string;
  deepColor: string;
  accentColor: string;
  ivoryColor: string;
  displayFont: 'Cormorant Garamond' | 'Be Vietnam Pro';
  address: string;
  taxCode: string;
  hotline: string;
  email: string;
  website: string;
  zalo: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  bankBranch: string;
  legalDisclaimer: BilingualText;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  announcementEnabled: boolean;
  announcementText: BilingualText;
  announcementLink: string;
  mobileBottomNavEnabled?: boolean;
  mobileHeroCompact?: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: BilingualText;
  description: BilingualText;
  imageUrl: string;
  sortOrder: number;
  active: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: BilingualText;
  netWeight: string;
  packaging: string;
  price: number;
  salePrice?: number;
  wholesalePrice: number;
  stock: number;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  slug: string;
  name: BilingualText;
  brand: string;
  categoryId: string;
  classification: ProductClassification;
  shortDescription: BilingualText;
  description: BilingualText;
  ingredientsText: BilingualText;
  ingredientIds: string[];
  contentStrength: string;
  permittedClaims: BilingualText;
  targetUsers: BilingualText;
  usageInstructions: BilingualText;
  warnings: BilingualText;
  storageInstructions: BilingualText;
  netWeight: string;
  packaging: string;
  origin: string;
  manufacturer: string;
  responsibleEntity: string;
  disclosureDocRef: string;
  testReportRef: string;
  qualityDocIds: string[];
  certifications: string[];
  images: string[];
  videoUrl?: string;
  price: number;
  salePrice?: number;
  wholesalePrice: number;
  stock: number;
  variants: ProductVariant[];
  isCombo: boolean;
  isFeatured: boolean;
  isNew?: boolean;
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Ingredient {
  id: string;
  slug: string;
  name: BilingualText;
  scientificName: string;
  origin: string;
  summary: BilingualText;
  description: BilingualText;
  sourcingNotes: BilingualText;
  usageContext: BilingualText;
  imageUrl: string;
  featured: boolean;
}

export interface QualityDocument {
  id: string;
  code: string;
  title: BilingualText;
  issuer: string;
  category: 'disclosure' | 'testing' | 'standard' | 'advertising';
  issueDate: string;
  expiryDate?: string;
  verifiedByAdmin: boolean;
  isDemoPlaceholder: boolean;
  fileUrl?: string;
  notes: BilingualText;
}

export interface GiftCollection {
  id: string;
  slug: string;
  name: BilingualText;
  audience: BilingualText;
  description: BilingualText;
  imageUrl: string;
  productIds: string[];
  sortOrder: number;
  active: boolean;
}

export interface HeroBanner {
  id: string;
  eyebrow: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  primaryCtaLabel: BilingualText;
  primaryCtaHref: string;
  secondaryCtaLabel: BilingualText;
  secondaryCtaHref: string;
  imageUrl: string;
  active: boolean;
  startDate?: string;
  endDate?: string;
  sortOrder: number;
}

export interface JournalPost {
  id: string;
  slug: string;
  title: BilingualText;
  category: 'knowledge' | 'ingredients' | 'label-guide' | 'brand-news' | 'gifting';
  excerpt: BilingualText;
  content: BilingualText;
  author: string;
  readTimeMinutes: number;
  imageUrl: string;
  status: PublishStatus;
  publishedAt: string;
  seoTitle: string;
  seoDescription: string;
}

export interface FAQItem {
  id: string;
  category: 'product' | 'order' | 'shipping' | 'quality' | 'distributor';
  question: BilingualText;
  answer: BilingualText;
  sortOrder: number;
}

export interface ReviewItem {
  id: string;
  productId: string;
  authorName: string;
  location: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: BilingualText;
  type: 'percent' | 'fixed';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  active: boolean;
  expiresAt: string;
  usageCount: number;
}

export interface StoreLocation {
  id: string;
  name: string;
  region: 'north' | 'central' | 'south';
  city: string;
  address: string;
  phone: string;
  hours: string;
  type: 'flagship' | 'showroom' | 'authorized';
  active: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: BilingualText;
  variantLabel: BilingualText;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  variantId: string;
  sku: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  province: string;
  district: string;
  ward: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  shippingCarrier: ShippingCarrier;
  status: OrderStatus;
  note?: string;
  requestInvoice: boolean;
  companyName?: string;
  companyTaxCode?: string;
  companyAddress?: string;
  isDemoOrder: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DistributorNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface DistributorLead {
  id: string;
  fullName: string;
  companyName: string;
  phone: string;
  email: string;
  region: string;
  businessType: string;
  storeCount: number;
  interestedProducts: string;
  purchaseVolume: string;
  message: string;
  consentPrivacy: boolean;
  status: DistributorStatus;
  assignee: string;
  notes: DistributorNote[];
  createdAt: string;
  updatedAt: string;
}

export interface StaticPageRecord {
  slug: string;
  title: BilingualText;
  summary: BilingualText;
  body: BilingualText;
  status: PublishStatus;
  pendingLegalReview: boolean;
  updatedAt: string;
}

export interface HomepageSectionConfig {
  id: string;
  label: string;
  enabled: boolean;
  sortOrder: number;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  alt: string;
  category: 'hero' | 'product' | 'editorial' | 'brand';
  uploadedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  consentMarketing: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  role: UserRole;
  action: string;
  entity: string;
  createdAt: string;
}

export interface TrackingSettings {
  ga4Id: string;
  gtmId: string;
  metaPixelId: string;
  tiktokPixelId: string;
  zaloOaId: string;
  messengerId: string;
  requireConsent: boolean;
}

export interface IntegrationConfig {
  key: 'payos' | 'vnpay' | 'momo' | 'ghn' | 'ghtk' | 'viettel_post' | 'nexo_erp' | 'vinaoffice' | 'socivi' | 'n8n';
  name: string;
  category: 'payment' | 'shipping' | 'future_erp';
  enabled: boolean;
  status: 'unconfigured' | 'sandbox' | 'connected';
  description: string;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  savedAddresses: {
    id: string;
    label: string;
    address: string;
    province: string;
    isDefault: boolean;
  }[];
}

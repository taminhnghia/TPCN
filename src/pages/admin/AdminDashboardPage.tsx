import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Archive,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Download,
  ExternalLink,
  FileCheck2,
  Gift,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Palette,
  Percent,
  Settings,
  Shield,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '@/src/context/StoreContext';
import { exportToCsv, formatCurrency, formatDate } from '@/src/lib/utils';
import type { UserRole } from '@/src/types/domain';
import {
  CategoriesPanel,
  CustomersPanel,
  DistributorsPanel,
  GiftCollectionsPanel,
  OrdersPanel,
  ProductsPanel,
  PromotionsPanel,
} from './AdminCatalogPanels';
import {
  BannersPanel,
  BrandSettingsPanel,
  JournalPanel,
  MediaLibraryPanel,
  PagesPanel,
  QualityDocsPanel,
  ReportsPanel,
  ReviewsPanel,
  SeoSettingsPanel,
  StoreLocationsPanel,
  SystemSettingsPanel,
  UsersRolesPanel,
} from './AdminContentAndSettingsPanels';

export type AdminSectionId =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'distributors'
  | 'promotions'
  | 'gifts'
  | 'reviews'
  | 'journal'
  | 'pages'
  | 'banners'
  | 'media'
  | 'stores'
  | 'quality-docs'
  | 'seo'
  | 'reports'
  | 'users'
  | 'brand'
  | 'system';

const SIDEBAR_ITEMS: { id: AdminSectionId; label: string; icon: React.ComponentType<{ className?: string }>; allowedRoles: UserRole[] }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, allowedRoles: ['super_admin', 'administrator', 'sales_staff', 'content_editor'] },
  { id: 'products', label: 'Products', icon: Package, allowedRoles: ['super_admin', 'administrator', 'sales_staff'] },
  { id: 'categories', label: 'Categories', icon: Layers, allowedRoles: ['super_admin', 'administrator'] },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, allowedRoles: ['super_admin', 'administrator', 'sales_staff'] },
  { id: 'customers', label: 'Customers', icon: Users, allowedRoles: ['super_admin', 'administrator', 'sales_staff'] },
  { id: 'distributors', label: 'Distributors', icon: Building2, allowedRoles: ['super_admin', 'administrator', 'sales_staff'] },
  { id: 'promotions', label: 'Promotions', icon: Percent, allowedRoles: ['super_admin', 'administrator'] },
  { id: 'gifts', label: 'Gift Collections', icon: Gift, allowedRoles: ['super_admin', 'administrator', 'content_editor'] },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare, allowedRoles: ['super_admin', 'administrator', 'content_editor'] },
  { id: 'journal', label: 'Journal', icon: BookOpen, allowedRoles: ['super_admin', 'administrator', 'content_editor'] },
  { id: 'pages', label: 'Pages', icon: Archive, allowedRoles: ['super_admin', 'administrator', 'content_editor'] },
  { id: 'banners', label: 'Banners', icon: Award, allowedRoles: ['super_admin', 'administrator', 'content_editor'] },
  { id: 'media', label: 'Media Library', icon: ImageIcon, allowedRoles: ['super_admin', 'administrator', 'content_editor'] },
  { id: 'stores', label: 'Store Locations', icon: MapPin, allowedRoles: ['super_admin', 'administrator'] },
  { id: 'quality-docs', label: 'Quality Documents', icon: FileCheck2, allowedRoles: ['super_admin', 'administrator'] },
  { id: 'seo', label: 'SEO', icon: Globe, allowedRoles: ['super_admin', 'administrator', 'content_editor'] },
  { id: 'reports', label: 'Reports', icon: BarChart3, allowedRoles: ['super_admin', 'administrator'] },
  { id: 'users', label: 'Users & Roles', icon: Shield, allowedRoles: ['super_admin', 'administrator'] },
  { id: 'brand', label: 'Brand Settings', icon: Palette, allowedRoles: ['super_admin', 'administrator'] },
  { id: 'system', label: 'System Settings', icon: Settings, allowedRoles: ['super_admin'] },
];

export const AdminDashboardPage: React.FC = () => {
  const {
    adminSession,
    loginAdminDemo,
    logoutAdmin,
    appMode,
    brandSettings,
    orders,
    products,
    distributorLeads,
    reviews,
  } = useStore();
  const [active, setActive] = useState<AdminSectionId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const [loginName, setLoginName] = useState('Quản trị viên Demo');

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((s, o) => s + o.total, 0);
    const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length;
    const newOrders = orders.filter((o) => o.status === 'pending').length;
    const uniqueCustomers = new Set(orders.map((o) => o.customerPhone)).size;
    const lowStockProducts = products.filter((p) => p.stock <= 15);
    const aov = validOrders.length > 0 ? Math.round(revenue / validOrders.length) : 0;

    const byDateMap = new Map<string, number>();
    validOrders.forEach((o) => {
      const key = formatDate(o.createdAt, 'vi');
      byDateMap.set(key, (byDateMap.get(key) || 0) + o.total);
    });
    const chartData = Array.from(byDateMap.entries())
      .slice(-7)
      .map(([date, total]) => ({ date, total }));

    const productSales = new Map<string, { name: string; qty: number; revenue: number }>();
    validOrders.forEach((o) => {
      o.items.forEach((it) => {
        const cur = productSales.get(it.productId) || { name: it.name, qty: 0, revenue: 0 };
        productSales.set(it.productId, {
          name: it.name,
          qty: cur.qty + it.quantity,
          revenue: cur.revenue + it.subtotal,
        });
      });
    });
    const topProducts = Array.from(productSales.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    return {
      revenue,
      totalOrders: orders.length,
      newOrders,
      pendingOrders,
      uniqueCustomers,
      distributorCount: distributorLeads.length,
      pendingReviews: reviews.filter((r) => r.status === 'pending').length,
      lowStockProducts,
      aov,
      chartData,
      topProducts,
    };
  }, [orders, products, distributorLeads, reviews]);

  if (!adminSession?.authenticated) {
    return (
      <div className="min-h-screen bg-[#F8F5EC] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#203C30]/15 p-8 space-y-6">
          <div>
            <p className="text-xs font-mono text-[#74877A] mb-2">
              {appMode === 'demo' ? 'DEMO MODE · NO REAL AUTH BACKEND' : 'PRODUCTION MODE'}
            </p>
            <h1 className="font-display text-3xl text-[#142C24]">{brandSettings.brandName} Admin</h1>
            <p className="text-xs text-[#616D65] mt-1.5 leading-relaxed">
              Chọn vai trò để kiểm thử phân quyền RBAC trong trang quản trị (Super Admin, Administrator, Sales Staff, Content Editor).
            </p>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#142C24] mb-1">Tên hiển thị</label>
              <input
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#142C24] mb-1">Vai trò (RBAC)</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm bg-white"
              >
                <option value="super_admin">Super Admin (Toàn quyền)</option>
                <option value="administrator">Administrator (Vận hành)</option>
                <option value="sales_staff">Sales Staff (Đơn hàng & Đại lý)</option>
                <option value="content_editor">Content Editor (CMS & Bài viết)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => loginAdminDemo(selectedRole, loginName || 'Quản trị viên Demo')}
              className="w-full py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-semibold hover:bg-[#142C24] transition-colors"
            >
              Vào trang quản trị (Demo Mode)
            </button>
          </div>
          <div className="text-center pt-3 border-t border-[#203C30]/10">
            <Link to="/" className="text-xs text-[#616D65] hover:text-[#142C24] underline">
              ← Quay lại website công khai
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const visibleMenu = SIDEBAR_ITEMS.filter((item) => item.allowedRoles.includes(adminSession.role));
  const currentAllowed = visibleMenu.some((i) => i.id === active);
  const currentSection: AdminSectionId = currentAllowed ? active : 'dashboard';
  const currentMeta = SIDEBAR_ITEMS.find((i) => i.id === currentSection);

  const renderPanel = () => {
    switch (currentSection) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl text-[#142C24]">Tổng quan vận hành</h1>
                <p className="text-xs text-[#74877A] mt-0.5">
                  Tất cả chỉ số được tính trực tiếp từ dữ liệu đơn hàng &amp; danh mục đang lưu (Demo Data).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  exportToCsv(
                    'orders-summary-demo.csv',
                    ['Mã đơn', 'Khách hàng', 'SĐT', 'Tổng tiền', 'Trạng thái', 'Ngày tạo'],
                    orders.map((o) => [o.orderCode, o.customerName, o.customerPhone, o.total, o.status, o.createdAt])
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#203C30]/25 bg-white text-xs font-medium text-[#142C24] hover:bg-[#F8F5EC]"
              >
                <Download className="w-3.5 h-3.5" />
                Xuất CSV đơn hàng
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Doanh thu (Demo)', value: formatCurrency(stats.revenue, 'vi') },
                { label: 'Tổng đơn hàng', value: `${stats.totalOrders} (${stats.newOrders} mới)` },
                { label: 'Đơn chờ xử lý', value: String(stats.pendingOrders) },
                { label: 'Giá trị đơn TB (AOV)', value: formatCurrency(stats.aov, 'vi') },
                { label: 'Khách hàng duy nhất', value: String(stats.uniqueCustomers) },
                { label: 'Đại lý tiềm năng', value: String(stats.distributorCount) },
                { label: 'Đánh giá chờ duyệt', value: String(stats.pendingReviews) },
                { label: 'Sản phẩm sắp hết', value: String(stats.lowStockProducts.length) },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#203C30]/12 p-5">
                  <p className="text-xs text-[#74877A] mb-2">{kpi.label}</p>
                  <p className="text-xl font-semibold text-[#142C24] tabular-nums">{kpi.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#203C30]/12 p-6">
                <h2 className="text-sm font-semibold text-[#142C24] mb-4">Doanh thu theo ngày (Dữ liệu Demo)</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E2D9" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#616D65' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#616D65' }} tickFormatter={(v) => `${Math.round(v / 1_000_000)}M`} />
                      <Tooltip formatter={(val) => formatCurrency(Number(val), 'vi')} />
                      <Bar dataKey="total" fill="#203C30" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-[#203C30]/12 p-6 space-y-5">
                <div>
                  <h2 className="text-sm font-semibold text-[#142C24] mb-3">Sản phẩm bán chạy</h2>
                  <div className="space-y-2.5">
                    {stats.topProducts.map((tp, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs pb-2 border-b border-[#203C30]/8">
                        <span className="truncate pr-3 text-[#142C24]">{tp.name}</span>
                        <span className="tabular-nums font-medium shrink-0">{tp.qty} sp · {formatCurrency(tp.revenue, 'vi')}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {stats.lowStockProducts.length > 0 && (
                  <div>
                    <h2 className="text-sm font-semibold text-[#8A5A1A] flex items-center gap-1.5 mb-2">
                      <AlertTriangle className="w-4 h-4" />
                      Cảnh báo tồn kho thấp
                    </h2>
                    <div className="space-y-1.5">
                      {stats.lowStockProducts.slice(0, 4).map((p) => (
                        <div key={p.id} className="flex justify-between text-xs text-[#4A584F]">
                          <span className="truncate pr-2">{p.name.vi}</span>
                          <span className="tabular-nums font-semibold text-[#8A5A1A]">{p.stock}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'products': return <ProductsPanel />;
      case 'categories': return <CategoriesPanel />;
      case 'orders': return <OrdersPanel />;
      case 'customers': return <CustomersPanel />;
      case 'distributors': return <DistributorsPanel />;
      case 'promotions': return <PromotionsPanel />;
      case 'gifts': return <GiftCollectionsPanel />;
      case 'reviews': return <ReviewsPanel />;
      case 'journal': return <JournalPanel />;
      case 'pages': return <PagesPanel />;
      case 'banners': return <BannersPanel />;
      case 'media': return <MediaLibraryPanel />;
      case 'stores': return <StoreLocationsPanel />;
      case 'quality-docs': return <QualityDocsPanel />;
      case 'seo': return <SeoSettingsPanel />;
      case 'reports': return <ReportsPanel />;
      case 'users': return <UsersRolesPanel />;
      case 'brand': return <BrandSettingsPanel />;
      case 'system': return <SystemSettingsPanel />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3EE] flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#142C24] text-[#F8F5EC] flex flex-col transition-transform lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#F8F5EC]/12 flex items-center justify-between shrink-0">
          <Link to="/admin" className="font-display text-xl font-semibold text-[#F8F5EC] truncate">
            {brandSettings.brandName}
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#F8F5EC]">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {visibleMenu.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === currentSection;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActive(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-left transition-colors ${
                  isActive ? 'bg-[#203C30] text-[#C8A96B]' : 'text-[#F8F5EC]/75 hover:text-white hover:bg-[#203C30]/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-[#F8F5EC]/12 text-xs space-y-2">
          <p className="text-[#F8F5EC]/80 truncate">{adminSession.name}</p>
          <p className="font-mono text-[11px] text-[#C8A96B]">{adminSession.role}</p>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 text-[#F8F5EC]/70 hover:text-white pt-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/45 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#203C30]/12 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 text-[#142C24]">
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs text-[#74877A] whitespace-nowrap shrink-0">Admin</span>
            <span className="text-xs text-[#74877A]">/</span>
            <span className="text-sm font-semibold text-[#142C24] truncate">{currentMeta?.label}</span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-[#8A5A1A]">
              {appMode === 'demo' ? 'Demo Mode (Local Data)' : 'Production Mode'}
            </span>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#203C30]/20 text-xs font-medium text-[#142C24] hover:bg-[#F8F5EC] whitespace-nowrap shrink-0"
            >
              Xem website
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderPanel()}
        </main>
      </div>
    </div>
  );
};

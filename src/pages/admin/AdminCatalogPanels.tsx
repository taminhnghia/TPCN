import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { exportToCsv, formatCurrency, formatDate, generateId, slugify } from '@/src/lib/utils';
import type { Category, Coupon, DistributorStatus, GiftCollection, Order, OrderStatus, Product } from '@/src/types/domain';
import { ASSETS } from '@/src/data/seedData';

export const ProductsPanel: React.FC = () => {
  const { products, categories, upsertProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);

  const filtered = products.filter(
    (p) =>
      p.name.vi.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const startNew = () => {
    const id = generateId('prod');
    setEditing({
      id,
      sku: `SKU-${Math.floor(100 + Math.random() * 900)}`,
      barcode: '8930000000000',
      slug: `san-pham-moi-${id.slice(-4)}`,
      name: { vi: '', en: '' },
      brand: 'Ginseng Heritage (Demo)',
      categoryId: categories[0]?.id || '',
      classification: 'health_supplement',
      shortDescription: { vi: '', en: '' },
      description: { vi: '', en: '' },
      ingredientsText: { vi: '', en: '' },
      ingredientIds: [],
      contentStrength: '',
      permittedClaims: { vi: 'Chỉ hiển thị công dụng theo hồ sơ công bố.', en: '' },
      targetUsers: { vi: 'Người trưởng thành', en: 'Adults' },
      usageInstructions: { vi: 'Theo hướng dẫn trên nhãn sản phẩm.', en: '' },
      warnings: { vi: 'Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.', en: '' },
      storageInstructions: { vi: 'Nơi khô ráo, thoáng mát.', en: 'Store cool and dry.' },
      netWeight: 'Hũ 240g',
      packaging: 'Hũ thủy tinh',
      origin: 'Chờ xác minh',
      manufacturer: 'Chờ cập nhật',
      responsibleEntity: 'Chờ cập nhật',
      disclosureDocRef: 'DEMO-PENDING',
      testReportRef: 'DEMO-PENDING',
      qualityDocIds: [],
      certifications: [],
      images: [ASSETS.redJar],
      price: 2000000,
      wholesalePrice: 1350000,
      stock: 20,
      variants: [],
      isCombo: false,
      isFeatured: false,
      status: 'draft',
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      isDemoData: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.vi.trim()) return;
    const finalized: Product = {
      ...editing,
      slug: editing.slug || slugify(editing.name.vi),
      updatedAt: new Date().toISOString(),
      variants:
        editing.variants.length > 0
          ? editing.variants
          : [
              {
                id: `${editing.id}-v1`,
                sku: editing.sku,
                label: { vi: editing.netWeight, en: editing.netWeight },
                netWeight: editing.netWeight,
                packaging: editing.packaging,
                price: editing.price,
                salePrice: editing.salePrice,
                wholesalePrice: editing.wholesalePrice,
                stock: editing.stock,
              },
            ],
    };
    upsertProduct(finalized);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-[#142C24]">Quản lý sản phẩm ({products.length})</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'products-demo.csv',
                ['SKU', 'Tên VI', 'Giá bán', 'Giá KM', 'Tồn kho', 'Trạng thái'],
                products.map((p) => [p.sku, p.name.vi, p.price, p.salePrice ?? '', p.stock, p.status])
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#203C30]/20 text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm sản phẩm
          </button>
        </div>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Tìm theo tên hoặc SKU..."
        className="w-full max-w-sm px-3.5 py-2 bg-white border border-[#203C30]/20 text-sm"
      />

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#203C30]/20 p-6 space-y-4">
          <h2 className="font-display text-2xl text-[#142C24]">Chỉnh sửa sản phẩm</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Tên tiếng Việt *" value={editing.name.vi} onChange={(e) => setEditing({ ...editing, name: { ...editing.name, vi: e.target.value } })} className="px-3 py-2 border border-[#203C30]/20 text-sm" />
            <input placeholder="Tên tiếng Anh" value={editing.name.en} onChange={(e) => setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })} className="px-3 py-2 border border-[#203C30]/20 text-sm" />
            <input required placeholder="SKU *" value={editing.sku} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} className="px-3 py-2 border border-[#203C30]/20 text-sm font-mono" />
            <select value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })} className="px-3 py-2 border border-[#203C30]/20 text-sm bg-white">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name.vi}</option>)}
            </select>
            <input type="number" placeholder="Giá bán" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} className="px-3 py-2 border border-[#203C30]/20 text-sm tabular-nums" />
            <input type="number" placeholder="Tồn kho" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} className="px-3 py-2 border border-[#203C30]/20 text-sm tabular-nums" />
            <input placeholder="Quy cách (VD: Hũ 240g)" value={editing.netWeight} onChange={(e) => setEditing({ ...editing, netWeight: e.target.value })} className="px-3 py-2 border border-[#203C30]/20 text-sm" />
            <select value={editing.classification} onChange={(e) => setEditing({ ...editing, classification: e.target.value as Product['classification'] })} className="px-3 py-2 border border-[#203C30]/20 text-sm bg-white">
              <option value="health_supplement">Thực phẩm bảo vệ sức khỏe</option>
              <option value="food">Thực phẩm thông thường</option>
              <option value="herbal_gift">Hộp quà thảo dược</option>
            </select>
            <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Product['status'] })} className="px-3 py-2 border border-[#203C30]/20 text-sm bg-white">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <textarea rows={2} placeholder="Mô tả ngắn (VI)" value={editing.shortDescription.vi} onChange={(e) => setEditing({ ...editing, shortDescription: { ...editing.shortDescription, vi: e.target.value } })} className="w-full px-3 py-2 border border-[#203C30]/20 text-sm" />
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Lưu sản phẩm</button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2 border border-[#203C30]/25 text-xs font-medium">Hủy</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#203C30]/12 text-left text-xs text-[#74877A]">
              <th className="py-3 px-4">SKU</th>
              <th className="py-3 px-4">Sản phẩm</th>
              <th className="py-3 px-4">Phân loại</th>
              <th className="py-3 px-4 text-right">Giá bán</th>
              <th className="py-3 px-4 text-right">Kho</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#203C30]/8">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#F8F5EC]/50">
                <td className="py-3 px-4 font-mono text-xs">{p.sku}</td>
                <td className="py-3 px-4 font-medium text-[#142C24]">{p.name.vi}</td>
                <td className="py-3 px-4 text-xs text-[#616D65]">{p.classification}</td>
                <td className="py-3 px-4 text-right tabular-nums">{formatCurrency(p.salePrice ?? p.price, 'vi')}</td>
                <td className="py-3 px-4 text-right tabular-nums">{p.stock}</td>
                <td className="py-3 px-4 text-xs">{p.status}</td>
                <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                  <button type="button" onClick={() => setEditing(p)} className="text-xs text-[#203C30] hover:underline">Sửa</button>
                  <button type="button" onClick={() => deleteProduct(p.id)} className="text-xs text-[#9B2C2C] hover:underline">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const CategoriesPanel: React.FC = () => {
  const { categories, upsertCategory, deleteCategory } = useStore();
  const [nameVi, setNameVi] = useState('');
  const [nameEn, setNameEn] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameVi.trim()) return;
    const cat: Category = {
      id: generateId('cat'),
      slug: slugify(nameVi),
      name: { vi: nameVi.trim(), en: nameEn.trim() || nameVi.trim() },
      description: { vi: '', en: '' },
      imageUrl: ASSETS.redJar,
      sortOrder: categories.length + 1,
      active: true,
    };
    upsertCategory(cat);
    setNameVi('');
    setNameEn('');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Danh mục sản phẩm ({categories.length})</h1>
      <form onSubmit={handleAdd} className="bg-white border border-[#203C30]/12 p-5 flex flex-wrap gap-3">
        <input required value={nameVi} onChange={(e) => setNameVi(e.target.value)} placeholder="Tên danh mục (VI)" className="px-3.5 py-2 border border-[#203C30]/20 text-sm flex-1 min-w-[200px]" />
        <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Tên tiếng Anh (EN)" className="px-3.5 py-2 border border-[#203C30]/20 text-sm flex-1 min-w-[200px]" />
        <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Thêm danh mục</button>
      </form>
      <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#203C30]/12 text-left text-xs text-[#74877A]">
              <th className="py-3 px-4">Thứ tự</th>
              <th className="py-3 px-4">Tên (VI)</th>
              <th className="py-3 px-4">Slug</th>
              <th className="py-3 px-4">Hiển thị</th>
              <th className="py-3 px-4 text-right">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#203C30]/8">
            {categories.sort((a, b) => a.sortOrder - b.sortOrder).map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 tabular-nums">{c.sortOrder}</td>
                <td className="py-3 px-4 font-medium">{c.name.vi}</td>
                <td className="py-3 px-4 font-mono text-xs text-[#616D65]">{c.slug}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => upsertCategory({ ...c, active: !c.active })}
                    className="text-xs underline text-[#203C30]"
                  >
                    {c.active ? 'Đang bật' : 'Đã ẩn'}
                  </button>
                </td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => deleteCategory(c.id)} className="text-[#9B2C2C]"><Trash2 className="w-4 h-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const OrdersPanel: React.FC = () => {
  const { orders, updateOrder } = useStore();
  const [filterStatus, setFilterStatus] = useState<'all' | OrderStatus>('all');
  const [selected, setSelected] = useState<Order | null>(null);

  const filtered = orders.filter((o) => filterStatus === 'all' || o.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-[#142C24]">Đơn hàng ({orders.length})</h1>
        <div className="flex items-center gap-2">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)} className="px-3 py-2 bg-white border border-[#203C30]/20 text-xs">
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">pending</option>
            <option value="confirmed">confirmed</option>
            <option value="preparing">preparing</option>
            <option value="shipping">shipping</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'orders-demo.csv',
                ['Mã đơn', 'Khách hàng', 'SĐT', 'Tỉnh', 'Tổng tiền', 'PT thanh toán', 'Trạng thái'],
                filtered.map((o) => [o.orderCode, o.customerName, o.customerPhone, o.province, o.total, o.paymentMethod, o.status])
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#203C30]/20 text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#203C30]/12 text-left text-xs text-[#74877A]">
              <th className="py-3 px-4">Mã đơn</th>
              <th className="py-3 px-4">Khách hàng</th>
              <th className="py-3 px-4">Ngày đặt</th>
              <th className="py-3 px-4 text-right">Tổng tiền</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#203C30]/8">
            {filtered.map((o) => (
              <tr key={o.id} className="hover:bg-[#F8F5EC]/50">
                <td className="py-3 px-4 font-mono text-xs">{o.orderCode}</td>
                <td className="py-3 px-4">
                  <p className="font-medium text-[#142C24]">{o.customerName}</p>
                  <p className="text-xs text-[#74877A]">{o.customerPhone}</p>
                </td>
                <td className="py-3 px-4 text-xs">{formatDate(o.createdAt, 'vi')}</td>
                <td className="py-3 px-4 text-right tabular-nums font-medium">{formatCurrency(o.total, 'vi')}</td>
                <td className="py-3 px-4">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrder(o.id, { status: e.target.value as OrderStatus })}
                    className="px-2 py-1 border border-[#203C30]/20 text-xs bg-white"
                  >
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="preparing">preparing</option>
                    <option value="shipping">shipping</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => setSelected(o)} className="text-xs text-[#203C30] underline">Xem</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="bg-white border border-[#203C30]/20 p-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <h2 className="font-display text-2xl text-[#142C24]">Chi tiết đơn {selected.orderCode}</h2>
            <button type="button" onClick={() => setSelected(null)} className="text-xs underline">Đóng</button>
          </div>
          <p>{selected.shippingAddress}, {selected.district}, {selected.province}</p>
          {selected.requestInvoice && <p className="text-xs text-[#203C30]">Yêu cầu hóa đơn VAT: {selected.companyName} ({selected.companyTaxCode})</p>}
          <div className="pt-2 border-t border-[#203C30]/10 space-y-1">
            {selected.items.map((it, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <span>{it.name} ({it.variantLabel}) × {it.quantity}</span>
                <span className="tabular-nums">{formatCurrency(it.subtotal, 'vi')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const CustomersPanel: React.FC = () => {
  const { orders } = useStore();
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email: string; count: number; total: number }>();
    orders.forEach((o) => {
      const cur = map.get(o.customerPhone) || { name: o.customerName, phone: o.customerPhone, email: o.customerEmail, count: 0, total: 0 };
      map.set(o.customerPhone, { ...cur, count: cur.count + 1, total: cur.total + (o.status !== 'cancelled' ? o.total : 0) });
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [orders]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Khách hàng ({customers.length})</h1>
      <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#203C30]/12 text-left text-xs text-[#74877A]">
              <th className="py-3 px-4">Khách hàng</th>
              <th className="py-3 px-4">SĐT</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4 text-right">Số đơn</th>
              <th className="py-3 px-4 text-right">Tổng chi tiêu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#203C30]/8">
            {customers.map((c) => (
              <tr key={c.phone}>
                <td className="py-3 px-4 font-medium">{c.name}</td>
                <td className="py-3 px-4 tabular-nums">{c.phone}</td>
                <td className="py-3 px-4 text-xs text-[#616D65]">{c.email}</td>
                <td className="py-3 px-4 text-right tabular-nums">{c.count}</td>
                <td className="py-3 px-4 text-right tabular-nums font-medium">{formatCurrency(c.total, 'vi')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const DistributorsPanel: React.FC = () => {
  const { distributorLeads, updateDistributorLead, addDistributorNote } = useStore();
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-[#142C24]">Đại lý &amp; nhà phân phối ({distributorLeads.length})</h1>
        <button
          type="button"
          onClick={() =>
            exportToCsv(
              'distributors-demo.csv',
              ['Họ tên', 'Doanh nghiệp', 'SĐT', 'Email', 'Khu vực', 'Loại hình', 'Trạng thái', 'Phụ trách'],
              distributorLeads.map((l) => [l.fullName, l.companyName, l.phone, l.email, l.region, l.businessType, l.status, l.assignee])
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#203C30]/20 text-xs font-medium"
        >
          <Download className="w-3.5 h-3.5" /> Xuất CSV
        </button>
      </div>

      <div className="space-y-4">
        {distributorLeads.map((l) => (
          <div key={l.id} className="bg-white border border-[#203C30]/12 p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#142C24]">{l.companyName}</h2>
                <p className="text-xs text-[#616D65]">{l.fullName} · {l.phone} · {l.email} · {l.region} · {l.businessType} ({l.storeCount} điểm)</p>
                <p className="text-xs text-[#4A584F] mt-1">Quan tâm: {l.interestedProducts} · Dự kiến: {l.purchaseVolume}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={l.status}
                  onChange={(e) => updateDistributorLead(l.id, { status: e.target.value as DistributorStatus })}
                  className="px-2.5 py-1.5 border border-[#203C30]/20 text-xs bg-white"
                >
                  {['new', 'contacted', 'qualified', 'negotiating', 'approved', 'rejected'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <input
                  value={l.assignee}
                  onChange={(e) => updateDistributorLead(l.id, { assignee: e.target.value })}
                  placeholder="Phụ trách"
                  className="px-2.5 py-1.5 border border-[#203C30]/20 text-xs w-36"
                />
              </div>
            </div>
            {l.notes.length > 0 && (
              <div className="text-xs text-[#4A584F] space-y-1 pt-2 border-t border-[#203C30]/8">
                {l.notes.map((n) => (
                  <p key={n.id}><strong>{n.author}:</strong> {n.content}</p>
                ))}
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <input
                value={noteInputs[l.id] || ''}
                onChange={(e) => setNoteInputs({ ...noteInputs, [l.id]: e.target.value })}
                placeholder="Thêm ghi chú trao đổi..."
                className="flex-1 px-3 py-1.5 border border-[#203C30]/20 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const text = noteInputs[l.id]?.trim();
                  if (!text) return;
                  addDistributorNote(l.id, 'Sales', text);
                  setNoteInputs({ ...noteInputs, [l.id]: '' });
                }}
                className="px-4 py-1.5 bg-[#203C30] text-[#F8F5EC] text-xs"
              >
                Lưu ghi chú
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PromotionsPanel: React.FC = () => {
  const { coupons, upsertCoupon, deleteCoupon } = useStore();
  const [code, setCode] = useState('');
  const [value, setValue] = useState(10);
  const [type, setType] = useState<'percent' | 'fixed'>('percent');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const c: Coupon = {
      id: generateId('cp'),
      code: code.trim().toUpperCase(),
      title: { vi: `Mã giảm giá ${code.trim().toUpperCase()}`, en: `Promo ${code.trim().toUpperCase()}` },
      type,
      value,
      minOrderValue: 1000000,
      active: true,
      expiresAt: '2027-12-31',
      usageCount: 0,
    };
    upsertCoupon(c);
    setCode('');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Khuyến mãi &amp; mã giảm giá</h1>
      <form onSubmit={handleAdd} className="bg-white border border-[#203C30]/12 p-5 flex flex-wrap gap-3">
        <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Mã code (VD: TET2027)" className="px-3 py-2 border border-[#203C30]/20 text-sm uppercase" />
        <select value={type} onChange={(e) => setType(e.target.value as 'percent' | 'fixed')} className="px-3 py-2 border border-[#203C30]/20 text-sm bg-white">
          <option value="percent">Giảm %</option>
          <option value="fixed">Giảm tiền mặt (₫)</option>
        </select>
        <input type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} className="px-3 py-2 border border-[#203C30]/20 text-sm w-32 tabular-nums" />
        <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Tạo mã</button>
      </form>
      <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#203C30]/12 text-left text-xs text-[#74877A]">
              <th className="py-3 px-4">Mã</th>
              <th className="py-3 px-4">Giá trị</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#203C30]/8">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-mono font-semibold">{c.code}</td>
                <td className="py-3 px-4 tabular-nums">{c.type === 'percent' ? `${c.value}%` : formatCurrency(c.value, 'vi')}</td>
                <td className="py-3 px-4">
                  <button type="button" onClick={() => upsertCoupon({ ...c, active: !c.active })} className="text-xs underline text-[#203C30]">
                    {c.active ? 'Đang chạy' : 'Tạm tắt'}
                  </button>
                </td>
                <td className="py-3 px-4 text-right">
                  <button type="button" onClick={() => deleteCoupon(c.id)} className="text-xs text-[#9B2C2C]">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const GiftCollectionsPanel: React.FC = () => {
  const { giftCollections, upsertGiftCollection, deleteGiftCollection } = useStore();
  const [name, setName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const col: GiftCollection = {
      id: generateId('gift'),
      slug: slugify(name),
      name: { vi: name.trim(), en: name.trim() },
      audience: { vi: 'Doanh nghiệp & gia đình', en: 'Corporate & family' },
      description: { vi: 'Bộ quà tặng sức khỏe thiết kế trang nhã.', en: 'Curated wellness gift box.' },
      imageUrl: ASSETS.giftHamper,
      productIds: ['prod-4', 'prod-16'],
      sortOrder: giftCollections.length + 1,
      active: true,
    };
    upsertGiftCollection(col);
    setName('');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-[#142C24]">Bộ sưu tập quà tặng</h1>
      <form onSubmit={handleAdd} className="bg-white border border-[#203C30]/12 p-5 flex gap-3">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên bộ sưu tập mới..." className="flex-1 px-3 py-2 border border-[#203C30]/20 text-sm" />
        <button type="submit" className="px-5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">Thêm</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {giftCollections.map((g) => (
          <div key={g.id} className="bg-white border border-[#203C30]/12 p-5 flex justify-between items-start gap-4">
            <div>
              <h2 className="font-semibold text-[#142C24]">{g.name.vi}</h2>
              <p className="text-xs text-[#616D65] mt-1">{g.description.vi}</p>
            </div>
            <div className="flex gap-3 text-xs">
              <button type="button" onClick={() => upsertGiftCollection({ ...g, active: !g.active })} className="underline text-[#203C30]">
                {g.active ? 'Bật' : 'Ẩn'}
              </button>
              <button type="button" onClick={() => deleteGiftCollection(g.id)} className="text-[#9B2C2C]">Xóa</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

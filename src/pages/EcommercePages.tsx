import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, Search, Trash2, User } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { useSeoMeta } from '@/src/lib/seo';
import { formatCurrency, formatDate, generateId, generateOrderCode, pickLang } from '@/src/lib/utils';
import { getShippingQuotes, trackEvent } from '@/src/lib/adapters';
import { SafeImage } from '@/src/components/ui/SafeImage';
import type { Order, PaymentMethod, ShippingCarrier } from '@/src/types/domain';

export const CartPage: React.FC = () => {
  const { cart, cartSubtotal, coupons, updateCartQuantity, removeFromCart, notify, brandSettings } = useStore();
  const { lang } = useI18n();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  useSeoMeta({
    title: `${lang === 'vi' ? 'Giỏ hàng' : 'Cart'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Xem và chỉnh sửa các sản phẩm trong giỏ hàng.' : 'Review items in your shopping bag.',
  });

  const activeCoupon = appliedCode
    ? coupons.find((c) => c.code.toUpperCase() === appliedCode.toUpperCase() && c.active)
    : undefined;
  const discount =
    activeCoupon && cartSubtotal >= activeCoupon.minOrderValue
      ? activeCoupon.type === 'percent'
        ? Math.min(Math.round((cartSubtotal * activeCoupon.value) / 100), activeCoupon.maxDiscount ?? Infinity)
        : activeCoupon.value
      : 0;

  const applyCoupon = () => {
    const found = coupons.find((c) => c.code.toUpperCase() === couponInput.trim().toUpperCase() && c.active);
    if (!found) {
      notify('Mã giảm giá không tồn tại hoặc đã hết hạn.', 'error');
      return;
    }
    if (cartSubtotal < found.minOrderValue) {
      notify(`Đơn tối thiểu ${formatCurrency(found.minOrderValue, lang)} để áp dụng mã này.`, 'error');
      return;
    }
    setAppliedCode(found.code);
    notify(`Đã áp dụng mã ${found.code}.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-8">
        {lang === 'vi' ? 'Giỏ hàng của bạn' : 'Shopping cart'}
      </h1>
      {cart.length === 0 ? (
        <div className="bg-white border border-[#203C30]/12 p-14 text-center">
          <p className="text-base text-[#142C24] mb-4">
            {lang === 'vi' ? 'Chưa có sản phẩm nào trong giỏ hàng.' : 'Your cart is currently empty.'}
          </p>
          <Link to="/shop" className="px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-medium inline-block">
            {lang === 'vi' ? 'Tiếp tục mua sắm' : 'Continue shopping'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-[#203C30]/12 divide-y divide-[#203C30]/10">
            {cart.map((item) => (
              <div key={`${item.productId}-${item.variantId}`} className="p-5 flex gap-4 sm:gap-6 items-center">
                <Link to={`/products/${item.slug}`} className="w-20 sm:w-24 shrink-0">
                  <SafeImage src={item.imageUrl} alt={pickLang(item.name, lang)} aspectClass="aspect-square" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.slug}`} className="text-sm sm:text-base font-semibold text-[#142C24] hover:underline line-clamp-2">
                    {pickLang(item.name, lang)}
                  </Link>
                  <p className="text-xs text-[#74877A] mt-0.5">{pickLang(item.variantLabel, lang)}</p>
                  <p className="text-sm font-semibold text-[#203C30] tabular-nums mt-1.5">
                    {formatCurrency(item.unitPrice, lang)}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                  <div className="inline-flex items-center border border-[#203C30]/20">
                    <button type="button" onClick={() => updateCartQuantity(item.productId, item.variantId, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center"><Minus className="w-3.5 h-3.5" /></button>
                    <span className="w-8 text-center text-xs tabular-nums">{item.quantity}</span>
                    <button type="button" onClick={() => updateCartQuantity(item.productId, item.variantId, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
                  </div>
                  <button type="button" onClick={() => removeFromCart(item.productId, item.variantId)} aria-label="Xóa" className="text-[#74877A] hover:text-[#9B2C2C] p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-white border border-[#203C30]/12 p-6 space-y-5">
            <h2 className="font-display text-2xl text-[#142C24]">Tóm tắt đơn hàng</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Mã giảm giá (VD: WELCOME10)"
                className="flex-1 px-3 py-2 border border-[#203C30]/20 text-sm uppercase"
              />
              <button type="button" onClick={applyCoupon} className="px-4 py-2 border border-[#203C30] text-[#203C30] text-xs font-medium whitespace-nowrap shrink-0">
                Áp dụng
              </button>
            </div>
            <div className="space-y-2.5 text-sm pt-3 border-t border-[#203C30]/10">
              <div className="flex justify-between">
                <span className="text-[#616D65]">Tạm tính</span>
                <span className="tabular-nums font-medium">{formatCurrency(cartSubtotal, lang)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#203C30]">
                  <span>Giảm giá ({appliedCode})</span>
                  <span className="tabular-nums">-{formatCurrency(discount, lang)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-[#203C30]/10 text-base font-semibold text-[#142C24]">
                <span>Tạm tính sau giảm</span>
                <span className="tabular-nums">{formatCurrency(Math.max(0, cartSubtotal - discount), lang)}</span>
              </div>
            </div>
            <Link
              to={`/checkout${appliedCode ? `?coupon=${encodeURIComponent(appliedCode)}` : ''}`}
              className="block w-full py-3 text-center bg-[#203C30] text-[#F8F5EC] text-sm font-semibold hover:bg-[#142C24]"
            >
              Tiến hành đặt hàng
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, coupons, customerSession, brandSettings, createOrder, notify, appMode } = useStore();
  const { lang } = useI18n();
  const [name, setName] = useState(customerSession?.fullName || '');
  const [phone, setPhone] = useState(customerSession?.phone || '');
  const [email, setEmail] = useState(customerSession?.email || '');
  const [province, setProvince] = useState('TP. Hồ Chí Minh');
  const [district, setDistrict] = useState('Quận 1');
  const [ward, setWard] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [carrier, setCarrier] = useState<ShippingCarrier>('standard');
  const [couponCode, setCouponCode] = useState(() => new URLSearchParams(window.location.search).get('coupon') || '');
  const [note, setNote] = useState('');
  const [requestInvoice, setRequestInvoice] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [companyTaxCode, setCompanyTaxCode] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useSeoMeta({
    title: `${lang === 'vi' ? 'Đặt hàng' : 'Checkout'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Hoàn tất thông tin giao hàng và phương thức thanh toán.' : 'Complete delivery and payment details.',
  });

  const quotes = getShippingQuotes(cartSubtotal, province);
  const selectedQuote = quotes.find((q) => q.carrier === carrier) || quotes[0];
  const matchedCoupon = couponCode
    ? coupons.find((c) => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active && cartSubtotal >= c.minOrderValue)
    : undefined;
  const discount = matchedCoupon
    ? matchedCoupon.type === 'percent'
      ? Math.min(Math.round((cartSubtotal * matchedCoupon.value) / 100), matchedCoupon.maxDiscount ?? Infinity)
      : matchedCoupon.value
    : 0;
  const total = Math.max(0, cartSubtotal - discount + selectedQuote.fee);

  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white border border-[#203C30]/15 p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#203C30] mx-auto" />
            <p className="text-xs font-mono text-[#74877A]">DEMO ORDER · KHÔNG PHÁT SINH GIAO DỊCH THẬT</p>
            <h1 className="font-display text-4xl text-[#142C24]">
              {lang === 'vi' ? 'Đã ghi nhận đơn hàng mẫu' : 'Demo order recorded'}
            </h1>
            <p className="text-sm text-[#4A584F]">
              Mã đơn hàng: <strong className="font-mono text-[#142C24]">{placedOrder.orderCode}</strong>
            </p>
          </div>
          <div className="border-t border-b border-[#203C30]/12 py-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#616D65]">Người nhận</span>
              <span className="font-medium">{placedOrder.customerName} ({placedOrder.customerPhone})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#616D65]">Địa chỉ</span>
              <span className="text-right max-w-xs">{placedOrder.shippingAddress}, {placedOrder.district}, {placedOrder.province}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#616D65]">Tổng thanh toán</span>
              <span className="font-semibold text-[#142C24] tabular-nums">{formatCurrency(placedOrder.total, lang)}</span>
            </div>
          </div>
          {placedOrder.paymentMethod === 'bank_transfer' && (
            <div className="bg-[#F8F5EC] border border-[#203C30]/15 p-4 text-xs leading-relaxed text-[#142C24]">
              <p className="font-semibold mb-1">Thông tin chuyển khoản minh họa (Demo):</p>
              <p>Ngân hàng: {brandSettings.bankName}</p>
              <p>STK: {brandSettings.bankAccountNumber} — {brandSettings.bankAccountHolder}</p>
              <p>Nội dung: <span className="font-mono font-semibold">{placedOrder.orderCode}</span></p>
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <Link to={`/order-tracking?code=${placedOrder.orderCode}`} className="px-6 py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium">
              Tra cứu đơn hàng
            </Link>
            <Link to="/shop" className="px-6 py-2.5 border border-[#203C30]/25 text-[#142C24] text-sm font-medium">
              Tiếp tục khám phá
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-4xl text-[#142C24] mb-4">Giỏ hàng đang trống</h1>
        <Link to="/shop" className="px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm inline-block">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      notify('Vui lòng điền đầy đủ thông tin nhận hàng.', 'error');
      return;
    }
    trackEvent('begin_checkout', { value: total, items: cart.length });
    const now = new Date().toISOString();
    const order: Order = {
      id: generateId('ord'),
      orderCode: generateOrderCode(),
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim() || 'guest@demo.local',
      shippingAddress: `${address.trim()}${ward ? `, ${ward}` : ''}`,
      province,
      district,
      ward,
      items: cart.map((c) => ({
        productId: c.productId,
        variantId: c.variantId,
        sku: c.variantId,
        name: pickLang(c.name, 'vi'),
        variantLabel: pickLang(c.variantLabel, 'vi'),
        unitPrice: c.unitPrice,
        quantity: c.quantity,
        subtotal: c.unitPrice * c.quantity,
      })),
      subtotal: cartSubtotal,
      discount,
      couponCode: matchedCoupon?.code,
      shippingFee: selectedQuote.fee,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'unpaid' : 'pending_verification',
      shippingCarrier: carrier,
      status: 'pending',
      note,
      requestInvoice,
      companyName: requestInvoice ? companyName : undefined,
      companyTaxCode: requestInvoice ? companyTaxCode : undefined,
      isDemoOrder: appMode === 'demo',
      createdAt: now,
      updatedAt: now,
    };
    createOrder(order);
    trackEvent('purchase', { orderCode: order.orderCode, value: order.total });
    setPlacedOrder(order);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-3">Đặt hàng</h1>
      {appMode === 'demo' && (
        <p className="text-xs text-[#8A5A1A] mb-8">
          Chế độ Demo: Đơn hàng chỉ lưu cục bộ để kiểm thử quy trình, không thực hiện thanh toán tài chính thực tế.
        </p>
      )}
      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#203C30]/12 p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-2xl text-[#142C24]">Thông tin người nhận</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ và tên *" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại *" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email nhận xác nhận" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm sm:col-span-2" />
            <select value={province} onChange={(e) => setProvince(e.target.value)} className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm bg-white">
              <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
              <option value="Hà Nội">Hà Nội</option>
              <option value="Đà Nẵng">Đà Nẵng</option>
              <option value="Bình Dương">Bình Dương</option>
              <option value="Cần Thơ">Cần Thơ</option>
              <option value="Hải Phòng">Hải Phòng</option>
              <option value="Tỉnh thành khác">Tỉnh thành khác</option>
            </select>
            <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Quận / Huyện" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
            <input value={ward} onChange={(e) => setWard(e.target.value)} placeholder="Phường / Xã" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
            <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Số nhà, tên đường *" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
          </div>

          <div className="pt-4 border-t border-[#203C30]/10 space-y-3">
            <h2 className="font-display text-2xl text-[#142C24]">Đơn vị vận chuyển</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {quotes.map((q) => (
                <label
                  key={q.carrier}
                  className={`flex items-start gap-2.5 p-3.5 border text-sm cursor-pointer ${
                    carrier === q.carrier ? 'border-[#203C30] bg-[#F8F5EC]' : 'border-[#203C30]/15'
                  }`}
                >
                  <input type="radio" checked={carrier === q.carrier} onChange={() => setCarrier(q.carrier)} className="mt-1 accent-[#203C30]" />
                  <div>
                    <p className="font-medium text-[#142C24]">{q.label}</p>
                    <p className="text-xs text-[#616D65]">{q.estimatedDays} · {q.fee === 0 ? 'Miễn phí' : formatCurrency(q.fee, lang)}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#203C30]/10 space-y-3">
            <h2 className="font-display text-2xl text-[#142C24]">Phương thức thanh toán</h2>
            <div className="space-y-2.5">
              {[
                { id: 'cod', label: 'Thanh toán khi nhận hàng (COD)' },
                { id: 'bank_transfer', label: 'Chuyển khoản ngân hàng (Thông tin Demo)' },
                { id: 'payos', label: 'PayOS (Adapter sẵn sàng — chưa kích hoạt)' },
                { id: 'vnpay', label: 'VNPay (Adapter sẵn sàng — chưa kích hoạt)' },
                { id: 'momo', label: 'MoMo (Adapter sẵn sàng — chưa kích hoạt)' },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center gap-3 p-3.5 border text-sm cursor-pointer ${
                    paymentMethod === m.id ? 'border-[#203C30] bg-[#F8F5EC]' : 'border-[#203C30]/15'
                  }`}
                >
                  <input
                    type="radio"
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id as PaymentMethod)}
                    className="accent-[#203C30]"
                  />
                  <span>{m.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#203C30]/10 space-y-3">
            <label className="flex items-center gap-2 text-sm text-[#142C24] cursor-pointer">
              <input type="checkbox" checked={requestInvoice} onChange={(e) => setRequestInvoice(e.target.checked)} className="accent-[#203C30]" />
              <span>Yêu cầu xuất hóa đơn VAT cho công ty</span>
            </label>
            {requestInvoice && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Tên công ty" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                <input value={companyTaxCode} onChange={(e) => setCompanyTaxCode(e.target.value)} placeholder="Mã số thuế" className="px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
              </div>
            )}
            <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú đơn hàng (thời gian nhận, lời chúc thiệp...)" className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#203C30]/12 p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl text-[#142C24]">Đơn hàng ({cart.length} mục)</h2>
          <div className="divide-y divide-[#203C30]/10 max-h-72 overflow-y-auto">
            {cart.map((c) => (
              <div key={`${c.productId}-${c.variantId}`} className="py-3 flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-[#142C24]">{pickLang(c.name, lang)}</p>
                  <p className="text-xs text-[#74877A]">{pickLang(c.variantLabel, lang)} × {c.quantity}</p>
                </div>
                <span className="tabular-nums font-medium">{formatCurrency(c.unitPrice * c.quantity, lang)}</span>
              </div>
            ))}
          </div>
          <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Mã giảm giá (VD: WELCOME10)" className="w-full px-3 py-2 border border-[#203C30]/20 text-sm uppercase" />
          <div className="space-y-2 text-sm pt-3 border-t border-[#203C30]/10">
            <div className="flex justify-between">
              <span className="text-[#616D65]">Tạm tính</span>
              <span className="tabular-nums">{formatCurrency(cartSubtotal, lang)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#203C30]">
                <span>Giảm giá ({matchedCoupon?.code})</span>
                <span className="tabular-nums">-{formatCurrency(discount, lang)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#616D65]">Phí vận chuyển</span>
              <span className="tabular-nums">{selectedQuote.fee === 0 ? 'Miễn phí' : formatCurrency(selectedQuote.fee, lang)}</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-[#142C24] pt-3 border-t border-[#203C30]/12">
              <span>Tổng cộng</span>
              <span className="tabular-nums">{formatCurrency(total, lang)}</span>
            </div>
          </div>
          <button type="submit" className="w-full py-3.5 bg-[#203C30] text-[#F8F5EC] text-sm font-semibold hover:bg-[#142C24]">
            Xác nhận đặt hàng (Demo)
          </button>
        </div>
      </form>
    </div>
  );
};

export const OrderTrackingPage: React.FC = () => {
  const { orders, updateOrder, products, addToCart, notify, brandSettings } = useStore();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const [code, setCode] = useState(() => new URLSearchParams(window.location.search).get('code') || '');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<Order | null | undefined>(() => {
    const initialCode = new URLSearchParams(window.location.search).get('code');
    if (!initialCode) return undefined;
    return orders.find((o) => o.orderCode.toUpperCase() === initialCode.toUpperCase()) || null;
  });

  useSeoMeta({
    title: `${lang === 'vi' ? 'Tra cứu đơn hàng' : 'Order tracking'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Kiểm tra trạng thái đơn hàng bằng mã đơn và số điện thoại.' : 'Track order status with your order code.',
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = orders.find(
      (o) =>
        o.orderCode.toUpperCase() === code.trim().toUpperCase() &&
        (!phone.trim() || o.customerPhone.includes(phone.trim()))
    );
    setResult(matched || null);
  };

  const statusLabels: Record<Order['status'], string> = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    preparing: 'Đang chuẩn bị hàng',
    shipping: 'Đang giao hàng',
    delivered: 'Đã giao thành công',
    cancelled: 'Đã hủy',
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((it) => {
      const prod = products.find((p) => p.id === it.productId);
      if (prod) {
        addToCart(
          {
            productId: prod.id,
            variantId: it.variantId,
            slug: prod.slug,
            name: prod.name,
            variantLabel: { vi: it.variantLabel, en: it.variantLabel },
            imageUrl: prod.images[0] || '',
            unitPrice: prod.salePrice ?? prod.price,
            maxStock: Math.max(1, prod.stock),
          },
          it.quantity
        );
      }
    });
    notify('Đã thêm lại các sản phẩm vào giỏ hàng.');
    navigate('/cart');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div>
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-3">Tra cứu đơn hàng</h1>
        <p className="text-sm text-[#555555]">
          Thử mã đơn demo: <span className="font-mono text-[#142C24]">GS260219-1001</span> hoặc <span className="font-mono text-[#142C24]">GS260218-1002</span>
        </p>
      </div>
      <form onSubmit={handleSearch} className="bg-white border border-[#203C30]/12 p-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Mã đơn hàng (VD: GS260219-1001)" className="sm:col-span-5 px-3.5 py-2.5 border border-[#203C30]/20 text-sm font-mono uppercase" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại (tùy chọn)" className="sm:col-span-4 px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
        <button type="submit" className="sm:col-span-3 inline-flex items-center justify-center gap-2 py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium">
          <Search className="w-4 h-4" />
          Tra cứu
        </button>
      </form>

      {result === null && (
        <div className="bg-white border border-[#203C30]/12 p-8 text-center text-sm text-[#616D65]">
          Không tìm thấy đơn hàng phù hợp. Vui lòng kiểm tra lại mã đơn hoặc số điện thoại.
        </div>
      )}

      {result && (
        <div className="bg-white border border-[#203C30]/12 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#203C30]/10">
            <div>
              <p className="font-mono text-lg font-semibold text-[#142C24]">{result.orderCode}</p>
              <p className="text-xs text-[#74877A]">Ngày đặt: {formatDate(result.createdAt, lang)}</p>
            </div>
            <span className="text-sm font-semibold text-[#203C30]">{statusLabels[result.status]}</span>
          </div>
          <div className="space-y-2 text-sm">
            {result.items.map((it, i) => (
              <div key={i} className="flex justify-between gap-3">
                <span>{it.name} ({it.variantLabel}) × {it.quantity}</span>
                <span className="tabular-nums">{formatCurrency(it.subtotal, lang)}</span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-[#203C30]/10 flex justify-between text-base font-semibold">
            <span>Tổng thanh toán</span>
            <span className="tabular-nums">{formatCurrency(result.total, lang)}</span>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            {result.status === 'pending' && (
              <button type="button" onClick={() => { updateOrder(result.id, { status: 'cancelled' }); setResult({ ...result, status: 'cancelled' }); }} className="px-4 py-2 border border-[#9B2C2C] text-[#9B2C2C] text-xs font-medium">
                Hủy đơn hàng
              </button>
            )}
            <button type="button" onClick={() => handleReorder(result)} className="px-4 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium">
              Đặt mua lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const AccountPage: React.FC = () => {
  const { customerSession, loginCustomerDemo, logoutCustomer, orders, brandSettings } = useStore();
  const { lang } = useI18n();
  const [name, setName] = useState('Khách hàng Mẫu');
  const [email, setEmail] = useState('customer.demo@example.com');

  useSeoMeta({
    title: `${lang === 'vi' ? 'Tài khoản' : 'Account'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Quản lý thông tin tài khoản và lịch sử đơn hàng.' : 'Manage your profile and order history.',
  });

  if (!customerSession) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#203C30]/12 p-8 space-y-5">
          <div className="text-center">
            <User className="w-8 h-8 text-[#203C30] mx-auto mb-2" />
            <h1 className="font-display text-3xl text-[#142C24]">Tài khoản khách hàng</h1>
            <p className="text-xs text-[#74877A] mt-1">Đăng nhập Demo để xem lịch sử đơn hàng mẫu</p>
          </div>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ tên" className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
          <button type="button" onClick={() => loginCustomerDemo(name, email)} className="w-full py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-semibold">
            Đăng nhập tài khoản Demo
          </button>
          <div className="text-center pt-2 border-t border-[#203C30]/10">
            <Link to="/admin" className="text-xs text-[#616D65] hover:text-[#142C24] underline">
              Truy cập trang Quản trị (Admin / CMS) →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#203C30]/12">
        <div>
          <h1 className="font-display text-4xl text-[#142C24]">{customerSession.fullName}</h1>
          <p className="text-sm text-[#616D65]">{customerSession.email} · {customerSession.phone}</p>
        </div>
        <button type="button" onClick={logoutCustomer} className="px-4 py-2 border border-[#203C30]/25 text-xs font-medium">
          Đăng xuất
        </button>
      </div>
      <div>
        <h2 className="font-display text-2xl text-[#142C24] mb-4">Lịch sử đơn hàng (Demo)</h2>
        <div className="bg-white border border-[#203C30]/12 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#203C30]/10 text-left text-xs text-[#74877A]">
                <th className="py-3 px-4">Mã đơn</th>
                <th className="py-3 px-4">Ngày đặt</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Tổng tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#203C30]/8">
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id} className="hover:bg-[#F8F5EC]/50">
                  <td className="py-3 px-4 font-mono">
                    <Link to={`/order-tracking?code=${o.orderCode}`} className="underline text-[#203C30]">{o.orderCode}</Link>
                  </td>
                  <td className="py-3 px-4">{formatDate(o.createdAt, lang)}</td>
                  <td className="py-3 px-4">{o.status}</td>
                  <td className="py-3 px-4 text-right tabular-nums font-medium">{formatCurrency(o.total, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

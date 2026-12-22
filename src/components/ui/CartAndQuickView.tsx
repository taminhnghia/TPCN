import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { formatCurrency, pickLang } from '@/src/lib/utils';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    brandSettings,
  } = useStore();
  const { lang, t } = useI18n();

  if (!cartDrawerOpen) return null;

  const freeShippingThreshold = 2_000_000;
  const remaining = Math.max(0, freeShippingThreshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="animate-backdrop fixed inset-0 bg-black/45"
        onClick={() => setCartDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className="animate-drawer-right relative z-10 w-full max-w-md bg-[#F8F5EC] h-full flex flex-col border-l border-[#203C30]/15"
        aria-label={t('nav.cart')}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#203C30]/12 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#203C30]" />
            <h2 className="font-display text-2xl text-[#142C24]">
              {t('nav.cart')} ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Đóng giỏ hàng"
            className="w-9 h-9 flex items-center justify-center text-[#252525] hover:bg-[#F8F5EC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#74877A] stroke-[1.25] mb-4" />
              <p className="text-base text-[#142C24] font-medium mb-2">
                {lang === 'vi' ? 'Giỏ hàng đang trống' : 'Your cart is empty'}
              </p>
              <p className="text-sm text-[#74877A] mb-6">
                {lang === 'vi'
                  ? 'Khám phá các dòng cao sâm và quà tặng sức khỏe cao cấp.'
                  : 'Explore our ginseng extracts and executive gift hampers.'}
              </p>
              <Link
                to="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="px-6 py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium hover:bg-[#142C24] transition-colors"
              >
                {lang === 'vi' ? 'Xem cửa hàng' : 'Browse shop'}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {remaining > 0 ? (
                <p className="text-xs text-[#203C30] pb-3 border-b border-[#203C30]/10">
                  {lang === 'vi'
                    ? `Mua thêm ${formatCurrency(remaining, lang)} để được miễn phí vận chuyển (Demo).`
                    : `Add ${formatCurrency(remaining, lang)} more for complimentary shipping (Demo).`}
                </p>
              ) : (
                <p className="text-xs text-[#203C30] pb-3 border-b border-[#203C30]/10 font-medium">
                  {lang === 'vi'
                    ? 'Đơn hàng đủ điều kiện miễn phí vận chuyển.'
                    : 'Your order qualifies for complimentary shipping.'}
                </p>
              )}
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-4 pb-4 border-b border-[#203C30]/10"
                >
                  <Link
                    to={`/products/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="w-20 shrink-0"
                  >
                    <SafeImage src={item.imageUrl} alt={pickLang(item.name, lang)} aspectClass="aspect-square" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="text-sm font-medium text-[#142C24] line-clamp-2 hover:text-[#203C30]"
                    >
                      {pickLang(item.name, lang)}
                    </Link>
                    <p className="text-xs text-[#74877A] mt-0.5">{pickLang(item.variantLabel, lang)}</p>
                    <p className="text-sm font-semibold text-[#142C24] tabular-nums mt-1">
                      {formatCurrency(item.unitPrice, lang)}
                    </p>
                    <div className="flex items-center justify-between mt-2.5">
                      <div className="inline-flex items-center border border-[#203C30]/20 bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.variantId, item.quantity - 1)}
                          aria-label="Giảm số lượng"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F8F5EC]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.variantId, item.quantity + 1)}
                          aria-label="Tăng số lượng"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F8F5EC]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        aria-label="Xóa sản phẩm"
                        className="text-[#74877A] hover:text-[#9B2C2C] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#203C30]/12 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#555555]">{lang === 'vi' ? 'Tạm tính' : 'Subtotal'}</span>
              <span className="text-lg font-semibold text-[#142C24] tabular-nums">
                {formatCurrency(cartSubtotal, lang)}
              </span>
            </div>
            <p className="text-xs text-[#74877A] leading-relaxed">
              {pickLang(brandSettings.legalDisclaimer, lang)}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="py-2.5 text-center border border-[#203C30]/25 text-[#203C30] text-sm font-medium hover:bg-[#F8F5EC] transition-colors"
              >
                {lang === 'vi' ? 'Xem giỏ hàng' : 'View cart'}
              </Link>
              <Link
                to="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="py-2.5 text-center bg-[#203C30] text-[#F8F5EC] text-sm font-medium hover:bg-[#142C24] transition-colors"
              >
                {lang === 'vi' ? 'Đặt hàng' : 'Checkout'}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart, brandSettings } = useStore();
  const { lang, t } = useI18n();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  if (!quickViewProduct) return null;

  const variant = quickViewProduct.variants[selectedVariantIdx] || quickViewProduct.variants[0];
  const price = variant?.salePrice ?? quickViewProduct.salePrice ?? variant?.price ?? quickViewProduct.price;

  const handleClose = () => {
    setQuickViewProduct(null);
    setSelectedVariantIdx(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="animate-backdrop fixed inset-0 bg-black/50" onClick={handleClose} aria-hidden="true" />
      <div className="animate-modal-pop relative z-10 w-full max-w-3xl bg-white border border-[#203C30]/15 grid grid-cols-1 md:grid-cols-2 overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng xem nhanh"
          className="absolute top-3 right-3 z-20 w-9 h-9 bg-white border border-[#203C30]/15 flex items-center justify-center text-[#142C24]"
        >
          <X className="w-4 h-4" />
        </button>

        <SafeImage
          src={quickViewProduct.images[0]}
          alt={pickLang(quickViewProduct.name, lang)}
          aspectClass="aspect-square md:aspect-auto md:h-full"
        />

        <div className="p-6 md:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#74877A] font-mono mb-2">SKU: {variant?.sku || quickViewProduct.sku}</p>
            <h3 className="font-display text-3xl text-[#142C24] leading-tight mb-3">
              {pickLang(quickViewProduct.name, lang)}
            </h3>
            <p className="text-lg font-semibold text-[#203C30] tabular-nums mb-4">
              {formatCurrency(price, lang)}
            </p>
            <p className="text-sm text-[#444444] leading-relaxed mb-5">
              {pickLang(quickViewProduct.shortDescription, lang)}
            </p>

            {quickViewProduct.variants.length > 1 && (
              <div className="mb-5">
                <p className="text-xs font-medium text-[#142C24] mb-2">
                  {lang === 'vi' ? 'Chọn quy cách:' : 'Select size:'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.variants.map((v, i) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(i)}
                      className={`px-3 py-1.5 text-xs border transition-colors whitespace-nowrap shrink-0 ${
                        i === selectedVariantIdx
                          ? 'bg-[#203C30] text-[#F8F5EC] border-[#203C30]'
                          : 'border-[#203C30]/20 text-[#252525] hover:border-[#203C30]'
                      }`}
                    >
                      {pickLang(v.label, lang)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {quickViewProduct.classification === 'health_supplement' && (
              <p className="text-xs text-[#74877A] leading-relaxed pt-3 border-t border-[#203C30]/10 mb-5">
                {pickLang(brandSettings.legalDisclaimer, lang)}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                addToCart({
                  productId: quickViewProduct.id,
                  variantId: variant?.id || quickViewProduct.id,
                  slug: quickViewProduct.slug,
                  name: quickViewProduct.name,
                  variantLabel: variant?.label || { vi: quickViewProduct.netWeight, en: quickViewProduct.netWeight },
                  imageUrl: quickViewProduct.images[0] || '',
                  unitPrice: price,
                  maxStock: variant?.stock ?? quickViewProduct.stock,
                });
                handleClose();
              }}
              className="w-full py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-medium hover:bg-[#142C24] transition-colors"
            >
              {t('action.addToCart')}
            </button>
            <Link
              to={`/products/${quickViewProduct.slug}`}
              onClick={handleClose}
              className="block w-full py-2.5 text-center border border-[#203C30]/25 text-[#203C30] text-sm font-medium hover:bg-[#F8F5EC] transition-colors"
            >
              {lang === 'vi' ? 'Xem chi tiết sản phẩm' : 'View full details'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

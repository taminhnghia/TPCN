import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/src/types/domain';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { formatCurrency, pickLang } from '@/src/lib/utils';
import { SafeImage } from './SafeImage';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { lang, t } = useI18n();
  const { categories, wishlist, toggleWishlist, addToCart, setQuickViewProduct } = useStore();

  const category = categories.find((c) => c.id === product.categoryId);
  const isWishlisted = wishlist.includes(product.id);
  const defaultVariant = product.variants[0];
  const displayPrice = defaultVariant?.salePrice ?? product.salePrice ?? defaultVariant?.price ?? product.price;
  const originalPrice = defaultVariant?.salePrice || product.salePrice ? (defaultVariant?.price ?? product.price) : undefined;
  const stockCount = defaultVariant?.stock ?? product.stock;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (stockCount <= 0) return;
    addToCart({
      productId: product.id,
      variantId: defaultVariant?.id || product.id,
      slug: product.slug,
      name: product.name,
      variantLabel: defaultVariant?.label || { vi: product.netWeight, en: product.netWeight },
      imageUrl: product.images[0] || '',
      unitPrice: displayPrice,
      maxStock: stockCount,
    });
  };

  return (
    <article className="group flex flex-col h-full bg-white border border-[#203C30]/10 hover:border-[#C8A96B]/70 transition-all duration-300 ease-out hover:-translate-y-1">
      <div className="relative overflow-hidden">
        <Link to={`/products/${product.slug}`} className="block">
          <SafeImage
            src={product.images[0]}
            alt={pickLang(product.name, lang)}
            aspectClass="aspect-[4/3]"
            className="group-hover:[&_img]:scale-[1.06]"
          />
        </Link>
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 transition-all duration-300 sm:opacity-85 sm:group-hover:opacity-100">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
            className="w-9 h-9 flex items-center justify-center bg-white border border-[#203C30]/15 text-[#203C30] hover:bg-[#203C30] hover:text-[#F8F5EC] active:scale-95 transition-all duration-200"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-[#203C30] group-hover:text-[#C8A96B]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={t('action.quickView')}
            className="w-9 h-9 flex items-center justify-center bg-white border border-[#203C30]/15 text-[#203C30] hover:bg-[#203C30] hover:text-[#F8F5EC] active:scale-95 transition-all duration-200"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-[#74877A] mb-2">
          <span>{category ? pickLang(category.name, lang) : 'Thảo dược'}</span>
          <span aria-hidden="true">·</span>
          <span>{product.netWeight}</span>
          {stockCount > 0 && stockCount <= 10 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8A5A1A]">{t('stock.low')}</span>
            </>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="text-base font-semibold text-[#142C24] hover:text-[#203C30] transition-colors leading-snug line-clamp-2 mb-3"
        >
          {pickLang(product.name, lang)}
        </Link>

        <div className="mt-auto pt-3 border-t border-[#203C30]/10 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold text-[#142C24] tabular-nums">
              {formatCurrency(displayPrice, lang)}
            </span>
            {originalPrice && (
              <span className="text-xs text-[#74877A] line-through tabular-nums">
                {formatCurrency(originalPrice, lang)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={stockCount <= 0}
            className="btn-luxury inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#203C30] text-[#F8F5EC] text-xs font-medium hover:bg-[#142C24] disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{stockCount <= 0 ? t('stock.out') : lang === 'vi' ? 'Thêm' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

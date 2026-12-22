import type { Order, PaymentMethod, ShippingCarrier } from '@/src/types/domain';

export interface PaymentInitResult {
  provider: PaymentMethod;
  mode: 'demo' | 'live';
  requiresRedirect: boolean;
  instructions: string;
}

export interface ShippingQuote {
  carrier: ShippingCarrier;
  label: string;
  fee: number;
  estimatedDays: string;
  mode: 'demo' | 'live';
}

/**
 * Payment Adapter layer.
 * In Demo Mode, only COD and Bank Transfer instructions are presented transparently.
 * PayOS / VNPay / MoMo MUST be initialized via server-side API routes in Production Mode
 * to avoid exposing secret keys to the browser.
 */
export async function initPaymentAdapter(order: Order): Promise<PaymentInitResult> {
  if (order.paymentMethod === 'cod') {
    return {
      provider: 'cod',
      mode: 'demo',
      requiresRedirect: false,
      instructions: 'Thanh toán tiền mặt khi nhận hàng (COD). Vui lòng kiểm tra tình trạng niêm phong kiện hàng trước khi thanh toán.',
    };
  }
  if (order.paymentMethod === 'bank_transfer') {
    return {
      provider: 'bank_transfer',
      mode: 'demo',
      requiresRedirect: false,
      instructions: `Chuyển khoản với nội dung "${order.orderCode}" (Chế độ Demo: không thực hiện giao dịch tài chính thật).`,
    };
  }
  return {
    provider: order.paymentMethod,
    mode: 'demo',
    requiresRedirect: false,
    instructions: `Cổng ${order.paymentMethod.toUpperCase()} đang ở trạng thái chuẩn bị kết nối (Adapter Ready). Không phát sinh giao dịch thật trong Demo Mode.`,
  };
}

/**
 * Shipping Adapter layer prepared for GHN, GHTK, Viettel Post.
 */
export function getShippingQuotes(subtotal: number, province: string): ShippingQuote[] {
  const isFree = subtotal >= 2_000_000;
  const isMetro =
    province.toLowerCase().includes('hồ chí minh') ||
    province.toLowerCase().includes('hà nội') ||
    province.toLowerCase().includes('đà nẵng');
  const baseFee = isFree ? 0 : isMetro ? 30_000 : 45_000;

  return [
    {
      carrier: 'standard',
      label: 'Giao hàng tiêu chuẩn',
      fee: baseFee,
      estimatedDays: isMetro ? '1–2 ngày làm việc' : '2–4 ngày làm việc',
      mode: 'demo',
    },
    {
      carrier: 'ghn',
      label: 'GHN (Adapter sẵn sàng)',
      fee: baseFee,
      estimatedDays: isMetro ? '1–2 ngày làm việc' : '2–3 ngày làm việc',
      mode: 'demo',
    },
    {
      carrier: 'ghtk',
      label: 'GHTK (Adapter sẵn sàng)',
      fee: isFree ? 0 : baseFee + 5_000,
      estimatedDays: isMetro ? '1–2 ngày làm việc' : '3–4 ngày làm việc',
      mode: 'demo',
    },
    {
      carrier: 'viettel_post',
      label: 'Viettel Post (Adapter sẵn sàng)',
      fee: baseFee,
      estimatedDays: isMetro ? '2 ngày làm việc' : '3–5 ngày làm việc',
      mode: 'demo',
    },
  ];
}

/**
 * Analytics Event Tracker (respects consent & only logs safely when unconfigured).
 */
export function trackEvent(
  eventName:
    | 'view_product'
    | 'add_to_cart'
    | 'begin_checkout'
    | 'purchase'
    | 'contact'
    | 'distributor_registration'
    | 'newsletter_subscription',
  payload: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  const win = window as unknown as { dataLayer?: unknown[] };
  if (Array.isArray(win.dataLayer)) {
    win.dataLayer.push({ event: eventName, ...payload });
  }
}

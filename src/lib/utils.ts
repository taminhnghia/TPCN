import type { BilingualText, Language } from '@/src/types/domain';

export function formatCurrency(amount: number, lang: Language = 'vi'): string {
  if (lang === 'en') {
    return `${new Intl.NumberFormat('en-US').format(Math.round(amount))} VND`;
  }
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))}₫`;
}

export function formatDate(isoDate: string, lang: Language = 'vi'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function pickLang(text: BilingualText | string, lang: Language): string {
  if (typeof text === 'string') return text;
  return text[lang] || text.vi || text.en || '';
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `GS${y}${m}${d}-${rand}`;
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number | boolean | undefined)[][]): void {
  const escape = (val: string | number | boolean | undefined): string => {
    const str = String(val ?? '');
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function calculateShippingFee(subtotal: number, province: string): number {
  if (subtotal >= 2_000_000) return 0;
  const normalized = province.toLowerCase();
  if (normalized.includes('hồ chí minh') || normalized.includes('hà nội') || normalized.includes('ho chi minh') || normalized.includes('ha noi')) {
    return 30_000;
  }
  return 45_000;
}

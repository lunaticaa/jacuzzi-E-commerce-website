import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, locale: string = 'fa') {
  if (locale === 'fa') {
    return new Intl.NumberFormat('fa-IR').format(price);
  }
  return new Intl.NumberFormat('en-US').format(price);
}

export function getProductName(product: { nameFa: string; nameEn: string }, locale: string) {
  return locale === 'fa' ? product.nameFa : product.nameEn;
}

export function getProductDesc(product: { descriptionFa: string; descriptionEn: string }, locale: string) {
  return locale === 'fa' ? product.descriptionFa : product.descriptionEn;
}

export function slugify(text: string) {
  return text
    .toString()
    .normalize('NFKD')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u0600-\u06FF\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

export function truncate(str: string, n: number) {
  return str.length > n ? str.slice(0, n - 1) + '…' : str;
}

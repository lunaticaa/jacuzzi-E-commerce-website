import {createLocalizedPathnamesNavigation} from 'next-intl/navigation';
import {locales} from './i18n';

export const localePrefix = 'always';

export const pathnames = {
  '/': '/',
  '/products': '/products',
  '/products/[slug]': '/products/[slug]',
  '/cart': '/cart',
  '/checkout': '/checkout',
  '/login': '/login',
  '/signup': '/signup',
  '/dashboard': '/dashboard',
  '/about': '/about',
  '/contact': '/contact',
  '/terms': '/terms',
  '/privacy': '/privacy',
  '/returns': '/returns',
} satisfies Record<string, string>;

export const {Link, redirect, usePathname, useRouter} =
  createLocalizedPathnamesNavigation({locales, localePrefix, pathnames});

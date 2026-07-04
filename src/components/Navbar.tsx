'use client';
import { Link, usePathname } from '@/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useTheme } from './ThemeProvider';
import { Moon, Sun, ShoppingCart, User } from 'lucide-react';
import { useCart } from '@/lib/cart-store';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const t = useTranslations('Nav');
  const locale = useLocale();
  const { theme, toggle } = useTheme();
  const count = useCart(s => s.count());
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/80 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-iran.green flex items-center justify-center text-white">💧</span>
          <span className="text-zinc-900 dark:text-white">Iran</span>
          <span className="text-[10px] text-zinc-500 hidden sm:inline">JACUZZI</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/" className="hover:text-brand-600">{t('home')}</Link>
          <Link href="/products" className="hover:text-brand-600">{t('products')}</Link>
          <Link href={{ pathname: '/products', query: { category: 'jacuzzi' } }} className="hover:text-brand-600">{t('jacuzzi')}</Link>
          <Link href={{ pathname: '/products', query: { category: 'bathtub' } }} className="hover:text-brand-600">{t('bathtub')}</Link>
          <Link href="/about" className="hover:text-brand-600">{t('about')}</Link>
          <Link href="/contact" className="hover:text-brand-600">{t('contact')}</Link>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <button onClick={toggle} aria-label="theme" className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link href="/cart" className="relative p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <ShoppingCart size={20} />
            {count > 0 && <span className="absolute -top-1 -right-1 bg-iran.red text-white text-[10px] rounded-full px-1.5 py-0.5 min-w-[18px] text-center">{count}</span>}
          </Link>
          <Link href="/login" className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <User size={20} />
          </Link>
        </div>
      </div>
    </header>
  );
}

import {useTranslations} from 'next-intl';
import {Link} from '@/navigation';

export default function Footer() {
  const t = useTranslations('Footer');
  const nav = useTranslations('Nav');
  return (
    <footer className="mt-16 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-4 gap-10 text-sm">
        <div>
          <div className="font-bold text-lg mb-3">Iran 💧</div>
          <p className="text-zinc-600 dark:text-zinc-400">{t('aboutText')}</p>
        </div>
        <div>
          <div className="font-semibold mb-3">{t('quickLinks')}</div>
          <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
            <li><Link href="/products">{nav('products')}</Link></li>
            <li><Link href="/about">{nav('about')}</Link></li>
            <li><Link href="/contact">{nav('contact')}</Link></li>
            <li><Link href="/terms">قوانین</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">{t('support')}</div>
          <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
            <li><Link href="/privacy">حریم خصوصی</Link></li>
            <li><Link href="/returns">بازگشت کالا</Link></li>
            <li>پشتیبانی: ۰۲۱-۸۸۸۸۸۸۸۸</li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-3">{t('contactUs')}</div>
          <p className="text-zinc-600 dark:text-zinc-400">{t('address')}<br/>info@iran-jacuzzi.ir</p>
          <div className="mt-3 text-[11px] text-zinc-500">نماد اعتماد الکترونیکی - در حال اخذ eNamad</div>
        </div>
      </div>
      <div className="border-t border-zinc-200 dark:border-zinc-800 py-4 text-center text-xs text-zinc-500">
        {t('rights')}
      </div>
    </footer>
  );
}

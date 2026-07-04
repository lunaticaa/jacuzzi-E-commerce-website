'use client';
import {useLocale} from 'next-intl';
import {usePathname, useRouter} from '@/navigation';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const switchTo = locale === 'fa' ? 'en' : 'fa';

  return (
    <button
      onClick={() => {
        const nextPath = typeof pathname === 'string' ? pathname : '/';
        router.replace(nextPath as any, { locale: switchTo });
      }}
      className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
      aria-label="Switch language"
    >
      {locale === 'fa' ? 'EN' : 'فا'}
    </button>
  );
}

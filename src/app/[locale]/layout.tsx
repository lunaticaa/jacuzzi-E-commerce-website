import type { Metadata } from 'next';
import '../globals.css';
import {NextIntlClientProvider} from 'next-intl';
import {getMessages, getTranslations, unstable_setRequestLocale} from 'next-intl/server';
import {locales} from '@/i18n';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';
import QueryProvider from '@/components/QueryProvider';
import { Toaster } from 'sonner';

export function generateStaticParams() {
  return locales.map((locale) => ({locale}));
}

export async function generateMetadata({params: {locale}}: {params: {locale: string}}): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Home'});
  const isFa = locale === 'fa';
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://iran-jacuzzi.ir'),
    title: {
      default: isFa ? 'ایران - جکوزی و وان حمام لوکس' : 'Iran - Luxury Jacuzzi & Bathtub',
      template: isFa ? '%s | ایران' : '%s | Iran',
    },
    description: isFa 
      ? 'خرید آنلاین جکوزی و وان حمام لوکس ایرانی با ضمانت اصالت، ارسال سریع سراسر ایران'
      : 'Buy luxury Iranian jacuzzi & bathtub online - authenticity guarantee, fast Iran-wide shipping',
    alternates: {
      canonical: '/',
      languages: {
        'fa': '/fa',
        'en': '/en',
        'x-default': '/fa'
      }
    },
    openGraph: {
      type: 'website',
      locale: locale === 'fa' ? 'fa_IR' : 'en_US',
      siteName: 'Iran',
    },
    robots: {
      index: true,
      follow: true,
    },
    verification: {
      // google: 'xxxx'
    }
  };
}

export default async function LocaleLayout({
  children,
  params: {locale}
}: {
  children: React.ReactNode;
  params: {locale: string};
}) {
  unstable_setRequestLocale(locale);
  const messages = await getMessages();
  const dir = locale === 'fa' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('iran-theme');if(!t)t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}})()`
          }}
        />
        <link rel="alternate" hrefLang="fa" href={`${process.env.NEXT_PUBLIC_SITE_URL||''}/fa`} />
        <link rel="alternate" hrefLang="en" href={`${process.env.NEXT_PUBLIC_SITE_URL||''}/en`} />
        <link rel="alternate" hrefLang="x-default" href={`${process.env.NEXT_PUBLIC_SITE_URL||''}/fa`} />
      </head>
      <body className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 antialiased min-h-screen flex flex-col">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <QueryProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <Toaster richColors position={locale==='fa'?'bottom-left':'bottom-right'} />
            </QueryProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

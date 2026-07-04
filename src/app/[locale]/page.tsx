import { prisma } from '@/lib/prisma';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import ProductCard from '@/components/ProductCard';
import { Link } from '@/navigation';
import Image from 'next/image';

export const revalidate = 120;

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('Home');

  const featured = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
    take: 6,
    orderBy: { createdAt: 'desc' }
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Iran Jacuzzi',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://iran-jacuzzi.ir',
    logo: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://iran-jacuzzi.ir'}/logo.png`,
    sameAs: [],
  };
  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Iran',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://iran-jacuzzi.ir',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://iran-jacuzzi.ir'}/products?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sky-50 to-emerald-50 dark:from-zinc-900 dark:to-zinc-950">
        <div className="container-iran py-20 lg:py-28 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-3xl sm:text-5xl font-black leading-tight text-zinc-900 dark:text-white">
              {t('heroTitle')}
            </h1>
            <p className="mt-5 text-lg text-zinc-600 dark:text-zinc-300">
              {t('heroSubtitle')}
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/products" className="btn-primary">{t('ctaShop')}</Link>
              <Link href="/about" className="btn-secondary">{t('whyUs')}</Link>
            </div>
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <div>✓ {t('trust1')}</div>
              <div>✓ {t('trust2')}</div>
              <div>✓ {t('trust3')}</div>
              <div>✓ {t('trust4')}</div>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden shadow-2xl bg-white">
              <Image
                src="https://images.unsplash.com/photo-1540553016722-983e48a2cd10?w=900"
                alt="Iran Jacuzzi"
                width={900}
                height={700}
                priority
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-iran py-16">
        <h2 className="text-2xl font-bold mb-8">{t('categories')}</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <Link href={{ pathname: '/products', query: { category: 'jacuzzi' } }} className="card p-8 hover:shadow-lg transition group">
            <div className="text-4xl mb-3">♨️</div>
            <h3 className="text-xl font-semibold">{t('jacuzziCat')}</h3>
            <p className="text-zinc-500 mt-2 text-sm">6 محصول / ارسال رایگان</p>
          </Link>
          <Link href={{ pathname: '/products', query: { category: 'bathtub' } }} className="card p-8 hover:shadow-lg transition">
            <div className="text-4xl mb-3">🛁</div>
            <h3 className="text-xl font-semibold">{t('bathtubCat')}</h3>
            <p className="text-zinc-500 mt-2 text-sm">12+ مدل مدرن</p>
          </Link>
        </div>
      </section>

      {/* Featured */}
      <section className="container-iran py-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">{t('featured')}</h2>
          <Link href="/products" className="text-brand-600 text-sm">مشاهده همه →</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map(p => <ProductCard key={p.id} product={p as any} locale={locale} />)}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-zinc-50 dark:bg-zinc-900/50 py-16 mt-12">
        <div className="container-iran">
          <h2 className="text-2xl font-bold mb-8 text-center">{t('testimonials')}</h2>
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            {[
              {n:'سارا م.', c:'کیفیت بی‌نظیر، نصب سریع. حتما پیشنهاد می‌کنم.'},
              {n:'محمد ک.', c:'جکوزی ۶ نفره گرفتیم، خانواده عاشقشه.'},
              {n:'نرگس ت.', c:'پشتیبانی عالی، قیمت منصفانه.'},
            ].map((r,i)=>(
              <div key={i} className="card p-6">
                <div className="text-amber-500 mb-2">★★★★★</div>
                <p className="text-zinc-700 dark:text-zinc-300">“{r.c}”</p>
                <div className="mt-3 text-zinc-500">— {r.n}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import FilterBar from './FilterBar';

export const revalidate = 60;

type SearchParams = {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  seats?: string;
  material?: string;
  sort?: string;
  page?: string;
  // any filter param triggers noindex
};

export async function generateMetadata({params:{locale}, searchParams}:{params:{locale:string}, searchParams: SearchParams}) {
  const t = await getTranslations({locale, namespace:'Home'});
  const hasFilters = Object.keys(searchParams).length > 0;
  const title = locale==='fa' ? 'محصولات جکوزی و وان - ایران' : 'Jacuzzi & Bathtub Products - Iran';
  return {
    title,
    description: locale==='fa'
      ? 'لیست کامل جکوزی و وان حمام لوکس ایران با بهترین قیمت'
      : 'Complete list of Iran luxury jacuzzi & bathtub',
    alternates: {
      canonical: '/products',
      languages: { fa: '/fa/products', en: '/en/products' }
    },
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function ProductsPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string },
  searchParams: SearchParams
}) {
  unstable_setRequestLocale(locale);

  const page = parseInt(searchParams.page || '1', 10);
  const take = 12;
  const skip = (page - 1) * take;

  const where: any = { isActive: true };
  if (searchParams.q) {
    where.OR = [
      { nameFa: { contains: searchParams.q, mode: 'insensitive' } },
      { nameEn: { contains: searchParams.q, mode: 'insensitive' } },
    ];
  }
  if (searchParams.category) {
    where.category = { slug: searchParams.category };
  }
  if (searchParams.minPrice || searchParams.maxPrice) {
    where.price = {};
    if (searchParams.minPrice) where.price.gte = parseInt(searchParams.minPrice);
    if (searchParams.maxPrice) where.price.lte = parseInt(searchParams.maxPrice);
  }
  // seats filter via JSON field - simplified
  // material filter left as future

  let orderBy: any = { createdAt: 'desc' };
  if (searchParams.sort === 'price_asc') orderBy = { price: 'asc' };
  if (searchParams.sort === 'price_desc') orderBy = { price: 'desc' };
  if (searchParams.sort === 'bestselling') orderBy = { soldCount: 'desc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { images: { take: 1, orderBy: { sortOrder: 'asc' } } },
      orderBy,
      take,
      skip,
    }),
    prisma.product.count({ where })
  ]);

  const totalPages = Math.ceil(total / take);
  const hasFilters = Object.keys(searchParams).filter(k=>k!=='page').length > 0;

  return (
    <div className="container-iran py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{locale==='fa' ? 'محصولات' : 'Products'}</h1>
        <p className="text-zinc-500 mt-1 text-sm">{total} {locale==='fa' ? 'محصول یافت شد' : 'products found'}</p>
        {hasFilters && (
          <link rel="canonical" href="/products" />
        )}
      </div>

      <div className="grid lg:grid-cols-[280px_1fr] gap-8">
        <aside className="card p-5 h-fit sticky top-20">
          <FilterBar />
        </aside>
        <div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {products.map(p => (
              <ProductCard key={p.id} product={p as any} locale={locale} />
            ))}
          </div>

          {/* pagination SEO */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <a
                  key={n}
                  href={`/products?page=${n}`}
                  rel={n === page + 1 ? 'next' : n === page - 1 ? 'prev' : undefined}
                  className={`px-4 py-2 rounded-xl border ${n===page ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}
                >
                  {n}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

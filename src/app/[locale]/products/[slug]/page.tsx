import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { formatPrice, getProductName, getProductDesc } from '@/lib/utils';
import AddToCartButton from './AddToCartButton';
import { Link } from '@/navigation';

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const products = await prisma.product.findMany({ select: { slug: true }, take: 50 });
    const categories = await prisma.category.findMany({ select: { slug: true } });
    // products + categories share same [slug] route
    return [
      ...products.map(p => ({ slug: p.slug })),
      ...categories.map(c => ({ slug: c.slug })),
      ...['fa','en'].flatMap(locale => [])
    ];
  } catch (e) {
    // DB may not be migrated/seeded yet at build time (e.g. first deploy).
    // Returning an empty list just skips static pre-rendering for this
    // route; pages will still render on-demand once the DB is ready.
    console.warn('generateStaticParams: skipping pre-render, DB not ready:', e);
    return [];
  }
}

export async function generateMetadata({ params }: { params: { locale: string; slug: string }}) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: { category: true }
  });
  if (product) {
    const title = params.locale === 'fa' ? (product.metaTitleFa || product.nameFa) : (product.metaTitleEn || product.nameEn);
    const description = params.locale === 'fa' ? (product.metaDescFa || product.descriptionFa.slice(0,155)) : (product.metaDescEn || product.descriptionEn.slice(0,155));
    return {
      title,
      description,
      alternates: {
        canonical: `/products/${product.slug}`,
        languages: {
          fa: `/fa/products/${product.slug}`,
          en: `/en/products/${product.slug}`,
        }
      },
      openGraph: {
        title,
        description,
        type: 'website',
      }
    };
  }
  // maybe category
  const category = await prisma.category.findUnique({ where: { slug: params.slug }});
  if (category) {
    const title = params.locale === 'fa' ? category.nameFa : category.nameEn;
    return {
      title: title + (params.locale==='fa' ? ' | ایران' : ' | Iran'),
      alternates: { canonical: `/products/${category.slug}` }
    };
  }
  return {};
}

export default async function SlugPage({ params }: { params: { locale: string; slug: string }}) {
  unstable_setRequestLocale(params.locale);

  // First check category
  const category = await prisma.category.findUnique({ where: { slug: params.slug }});
  if (category) {
    // Render category listing
    const products = await prisma.product.findMany({
      where: { categoryId: category.id, isActive: true },
      include: { images: { take: 1, orderBy: { sortOrder: 'asc' } } },
      orderBy: { createdAt: 'desc' }
    });
    const catName = params.locale === 'fa' ? category.nameFa : category.nameEn;
    const breadcrumbLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type':'ListItem', position:1, name: params.locale==='fa' ? 'خانه':'Home', item: '/' },
        { '@type':'ListItem', position:2, name: catName }
      ]
    };
    return (
      <div className="container-iran py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
        <h1 className="text-3xl font-bold mb-6">{catName}</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(p => (
            <div key={p.id} className="card overflow-hidden">
              <Link href={{ pathname: '/products/[slug]', params: { slug: p.slug } }}>
                <div className="relative aspect-[4/3] bg-zinc-100">
                  {p.images[0] && (
                    <Image src={p.images[0].url} alt={params.locale==='fa'?p.images[0].altFa:p.images[0].altEn} fill className="object-cover" />
                  )}
                </div>
                <div className="p-4">
                  <div className="font-medium">{params.locale==='fa'?p.nameFa:p.nameEn}</div>
                  <div className="text-brand-600 font-bold mt-2">{formatPrice(p.price, params.locale)} تومان</div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      category: true,
      reviews: { where: { approved: true }, include: { user: { select: { fullName: true } } } }
    }
  });
  if (!product) return notFound();

  // increment view
  prisma.product.update({ where: {id: product.id}, data:{viewCount:{increment:1}}}).catch(()=>{});

  const name = getProductName(product, params.locale);
  const desc = getProductDesc(product, params.locale);
  const avgRating = product.reviews.length ? (product.reviews.reduce((s,r)=>s+r.rating,0)/product.reviews.length).toFixed(1) : null;
  const specs = product.specs ? JSON.parse(product.specs as string) : {};

  const productLd = {
    '@context':'https://schema.org',
    '@type':'Product',
    name,
    description: desc.slice(0,300),
    image: product.images.map(i=>i.url),
    sku: product.sku || product.id,
    brand: { '@type':'Brand', name: 'Iran' },
    offers: {
      '@type':'Offer',
      priceCurrency: 'IRR',
      price: product.price,
      availability: product.stock>0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/products/${product.slug}`
    },
    aggregateRating: avgRating ? {
      '@type':'AggregateRating',
      ratingValue: avgRating,
      reviewCount: product.reviews.length
    } : undefined
  };

  const breadcrumbLd = {
    '@context':'https://schema.org',
    '@type':'BreadcrumbList',
    itemListElement: [
      { '@type':'ListItem', position:1, name: params.locale==='fa' ? 'خانه' : 'Home', item: `${process.env.NEXT_PUBLIC_SITE_URL}/${params.locale}` },
      { '@type':'ListItem', position:2, name: params.locale==='fa'? product.category.nameFa : product.category.nameEn, item: `${process.env.NEXT_PUBLIC_SITE_URL}/${params.locale}/products/${product.category.slug}` },
      { '@type':'ListItem', position:3, name }
    ]
  };

  return (
    <div className="container-iran py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* breadcrumbs */}
      <nav className="text-xs text-zinc-500 mb-6 flex gap-2">
        <Link href="/">خانه</Link>
        <span>/</span>
        <Link href={{ pathname: '/products/[slug]', params: { slug: product.category.slug } }}>
          {params.locale==='fa'?product.category.nameFa:product.category.nameEn}
        </Link>
        <span>/</span>
        <span className="text-zinc-900 dark:text-zinc-200">{name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* gallery */}
        <div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100">
            <Image
              src={product.images[0]?.url || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?w=900'}
              alt={params.locale==='fa' ? product.images[0]?.altFa || name : product.images[0]?.altEn || name}
              fill
              priority
              className="object-cover"
              sizes="(max-width:1024px) 100vw, 50vw"
            />
          </div>
          <div className="grid grid-cols-4 gap-3 mt-3">
            {product.images.slice(0,4).map((img,i)=>(
              <div key={img.id} className="relative aspect-square rounded-xl overflow-hidden bg-zinc-100">
                <Image src={img.url} alt={params.locale==='fa'?img.altFa:img.altEn} fill className="object-cover" />
              </div>
            ))}
          </div>
        </div>
        {/* info */}
        <div>
          <h1 className="text-3xl font-bold">{name}</h1>
          {avgRating && <div className="mt-2 text-amber-500">★ {avgRating} ({product.reviews.length} نظر)</div>}
          <div className="mt-6 text-3xl font-extrabold text-brand-700 dark:text-brand-400">
            {formatPrice(product.price, params.locale)} <span className="text-base font-medium">تومان</span>
          </div>
          <div className={`mt-2 text-sm ${product.stock>0 ? 'text-green-600':'text-red-500'}`}>
            {product.stock>0 ? `موجود در انبار (${product.stock} عدد)` : 'ناموجود'}
          </div>

          <div className="mt-6">
            <AddToCartButton product={{
              productId: product.id,
              slug: product.slug,
              nameFa: product.nameFa,
              nameEn: product.nameEn,
              price: product.price,
              image: product.images[0]?.url || ''
            }} disabled={product.stock===0} />
          </div>

          <div className="mt-8 card p-5">
            <h3 className="font-semibold mb-3">مشخصات فنی</h3>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {specs?.seats && <tr><td className="py-2 text-zinc-500">نفرات</td><td className="py-2 font-medium">{specs.seats}</td></tr>}
                {specs?.dimensions && <tr><td className="py-2 text-zinc-500">ابعاد</td><td className="py-2 font-medium">{specs.dimensions}</td></tr>}
                {specs?.material && <tr><td className="py-2 text-zinc-500">جنس</td><td className="py-2 font-medium">{params.locale==='fa'?specs.material:specs.materialEn||specs.material}</td></tr>}
                {specs?.jets && <tr><td className="py-2 text-zinc-500">جت‌ها</td><td className="py-2 font-medium">{specs.jets}</td></tr>}
                {specs?.warranty && <tr><td className="py-2 text-zinc-500">گارانتی</td><td className="py-2 font-medium">{params.locale==='fa'?specs.warranty:specs.warrantyEn||specs.warranty}</td></tr>}
                {specs?.brand && <tr><td className="py-2 text-zinc-500">برند</td><td className="py-2 font-medium">{specs.brand}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-12 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-semibold text-lg mb-3">توضیحات</h3>
          <div className="prose prose-zinc dark:prose-invert max-w-none text-[15px] leading-8">
            {desc}
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-3">نظرات ({product.reviews.length})</h3>
          <div className="space-y-4 text-sm">
            {product.reviews.length === 0 && <p className="text-zinc-500">هنوز نظری ثبت نشده.</p>}
            {product.reviews.map(r=>(
              <div key={r.id} className="border-b border-zinc-100 dark:border-zinc-800 pb-3 last:border-0">
                <div className="font-medium">{r.user.fullName}</div>
                <div className="text-amber-500 text-xs">{"★".repeat(r.rating)}</div>
                <p className="text-zinc-600 dark:text-zinc-400 mt-1">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

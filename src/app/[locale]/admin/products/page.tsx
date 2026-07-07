import { prisma } from '@/lib/prisma';
import ProductsClient from './ProductsClient';

export const dynamic = 'force-dynamic';

export default async function AdminProducts() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: true, images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
      take: 100,
    }),
    prisma.category.findMany({ orderBy: { nameFa: 'asc' } }),
  ]);

  return <ProductsClient products={products} categories={categories} />;
}

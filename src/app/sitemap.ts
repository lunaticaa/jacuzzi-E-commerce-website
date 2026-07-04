import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://iran-jacuzzi.ir';
  const products = await prisma.product.findMany({ where:{isActive:true}, select:{slug:true, updatedAt:true}});
  const categories = await prisma.category.findMany({ select:{slug:true, updatedAt:true}});

  const staticPages = ['', '/products', '/about', '/contact', '/terms', '/privacy', '/returns']
    .flatMap(path => [
      { url: `${base}/fa${path}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: path==='' ? 1 : 0.7, alternates: { languages: { en: `${base}/en${path}`, fa: `${base}/fa${path}` } } },
      { url: `${base}/en${path}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: path==='' ? 1 : 0.7 }
    ]);

  const productUrls = products.flatMap(p => [
    { url: `${base}/fa/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${base}/en/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.9 },
  ]);

  const categoryUrls = categories.flatMap(c => [
    { url: `${base}/fa/products/${c.slug}`, lastModified: c.updatedAt || new Date() },
    { url: `${base}/en/products/${c.slug}`, lastModified: c.updatedAt || new Date() },
  ]);

  return [...staticPages, ...productUrls, ...categoryUrls];
}

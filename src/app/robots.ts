import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://iran-jacuzzi.ir';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api', '/cart', '/checkout', '/dashboard', '/*?*'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}

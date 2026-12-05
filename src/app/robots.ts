import type { MetadataRoute } from 'next';
import { getPublicSiteUrl } from '@/lib/cms/server';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/admin/',
          '/api/',
          '/dashboard',
          '/booking/checkout',
          '/booking/status',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

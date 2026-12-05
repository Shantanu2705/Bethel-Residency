import type { MetadataRoute } from 'next';
import { getPublicSiteUrl, getPublishedRooms } from '@/lib/cms/server';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getPublicSiteUrl();
  const rooms = await getPublishedRooms();
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  }> = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' },
    { path: '/stay', priority: 0.9, changeFrequency: 'daily' },
    { path: '/booking', priority: 0.9, changeFrequency: 'daily' },
    { path: '/dining', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/celebrate', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/travel-guide', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/gallery', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/wellness', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  ];

  const roomRoutes: MetadataRoute.Sitemap = rooms.map((room) => ({
    url: `${baseUrl}/stay/${encodeURIComponent(room.slug || room.id)}`,
    lastModified: room.updatedAt ? new Date(room.updatedAt) : now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...roomRoutes,
  ];
}

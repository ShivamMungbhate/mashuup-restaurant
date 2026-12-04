import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const BASE_URL = 'https://www.mashuupcafe.in';

export const revalidate = 3600;

function maxDate(...dates: Array<Date | null | undefined>): Date | undefined {
  const valid = dates.filter((d): d is Date => d instanceof Date && !Number.isNaN(d.getTime()));
  if (valid.length === 0) return undefined;
  return new Date(Math.max(...valid.map((d) => d.getTime())));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let restaurantUpdated: Date | undefined;
  let menuUpdated: Date | undefined;
  let galleryUpdated: Date | undefined;
  let hoursUpdated: Date | undefined;

  try {
    const [restaurant, latestCategory, latestItem, latestGallery, latestHour] = await Promise.all([
      prisma.restaurant.findFirst({ select: { updatedAt: true } }),
      prisma.menuCategory.findFirst({ orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
      prisma.menuItem.findFirst({ orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
      prisma.galleryImage.findFirst({ orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
      prisma.openingHour.findFirst({ orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } }),
    ]);

    restaurantUpdated = restaurant?.updatedAt;
    menuUpdated = maxDate(latestCategory?.updatedAt, latestItem?.updatedAt);
    galleryUpdated = latestGallery?.updatedAt;
    hoursUpdated = latestHour?.updatedAt;
  } catch {
    // Omit lastModified if database is unreachable during build
  }

  const homeLastMod = maxDate(restaurantUpdated, menuUpdated, galleryUpdated, hoursUpdated);
  const contactLastMod = maxDate(restaurantUpdated, hoursUpdated);

  return [
    {
      url: BASE_URL,
      ...(homeLastMod ? { lastModified: homeLastMod } : {}),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/menu`,
      ...(menuUpdated ? { lastModified: menuUpdated } : {}),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about`,
      ...(restaurantUpdated ? { lastModified: restaurantUpdated } : {}),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/gallery`,
      ...(galleryUpdated ? { lastModified: galleryUpdated } : {}),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      ...(contactLastMod ? { lastModified: contactLastMod } : {}),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/location`,
      ...(contactLastMod ? { lastModified: contactLastMod } : {}),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];
}

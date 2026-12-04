import type { Metadata } from 'next';

export const SITE_URL = 'https://www.mashuupcafe.in';
export const SITE_NAME = 'Mashuup Cafe';
export const SITE_LOCALE = 'en_IN';

export const DEFAULT_OG_IMAGE = {
  url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
  width: 1200,
  height: 630,
  alt: 'Mashuup Cafe – 100% Pure Veg Restaurant, Chhindwara',
};

export function createPageMetadata({
  title,
  description,
  path,
  ogTitle,
  ogDescription,
}: {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  ogDescription?: string;
}): Metadata {
  const resolvedOgTitle = ogTitle || title;
  const resolvedOgDescription = ogDescription || description;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      url: path,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

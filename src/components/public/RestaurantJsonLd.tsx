import React from 'react';
import type { OpeningHour, Restaurant } from '@/types';
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo';

interface RestaurantJsonLdProps {
  restaurant: Restaurant | null;
  hours: OpeningHour[];
}

function toHttpsUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  let candidate: string;
  if (trimmed.startsWith('https://')) {
    candidate = trimmed;
  } else if (trimmed.startsWith('http://')) {
    candidate = `https://${trimmed.slice('http://'.length)}`;
  } else if (trimmed.startsWith('/')) {
    candidate = `${SITE_URL}${trimmed}`;
  } else {
    return undefined;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return undefined;
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function to24HourTime(value: string): string | undefined {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return undefined;

  let hours = Number(match[1]);
  const minutes = match[2];
  const period = match[3].toUpperCase();

  if (hours < 1 || hours > 12) return undefined;
  if (period === 'AM' && hours === 12) hours = 0;
  if (period === 'PM' && hours !== 12) hours += 12;

  return `${String(hours).padStart(2, '0')}:${minutes}`;
}

function formatPhone(phone?: string | null): string | undefined {
  if (!phone) return undefined;
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return undefined;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
  return phone.trim();
}

export default function RestaurantJsonLd({ restaurant, hours }: RestaurantJsonLdProps) {
  if (!restaurant) return null;

  const openingHoursSpecification = hours
    .filter((h) => !h.isClosed)
    .map((h) => {
      const opens = to24HourTime(h.openTime);
      const closes = to24HourTime(h.closeTime);
      if (!opens || !closes) return null;
      return {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: h.day,
        opens,
        closes,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const primaryPhotoUrl = toHttpsUrl(restaurant.heroImage) || DEFAULT_OG_IMAGE.url;
  const restaurantImageUrl = toHttpsUrl(restaurant.restaurantImage);
  const logoUrl = toHttpsUrl(restaurant.logo);
  const images = Array.from(
    new Set(
      [primaryPhotoUrl, restaurantImageUrl, logoUrl].filter(
        (u): u is string => Boolean(u)
      )
    )
  );
  const telephone = formatPhone(restaurant.phone);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: restaurant.name,
    url: SITE_URL,
    description: restaurant.description,
    servesCuisine: ['Vegetarian', 'Street Food', 'Cafe'],
    hasMenu: `${SITE_URL}/menu`,
    ...(images.length > 0 ? { image: images } : {}),
    ...(logoUrl ? { logo: logoUrl } : {}),
    ...(telephone ? { telephone } : {}),
    ...(restaurant.email ? { email: restaurant.email } : {}),
    ...(restaurant.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress:
              restaurant.address
                .replace(/,?\s*Chhindwara,\s*Madhya Pradesh\s*$/i, '')
                .trim() || restaurant.address.trim(),
            addressLocality: 'Chhindwara',
            addressRegion: 'Madhya Pradesh',
            addressCountry: 'IN',
          },
        }
      : {}),
    ...(restaurant.instagramUrl ? { sameAs: [restaurant.instagramUrl] } : {}),
    ...(openingHoursSpecification.length > 0 ? { openingHoursSpecification } : {}),
  };

  // Escape '<' to prevent script tag breakout during inline JSON-LD serialization
  const safeJson = JSON.stringify(schema).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}

import type { Metadata } from 'next';
import './globals.css';
import { DEFAULT_OG_IMAGE, SITE_LOCALE, SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Mashuup | 100% Pure Veg Restaurant – Chhindwara',
  description:
    'Welcome to Mashuup – a 100% Pure Veg restaurant in Chhindwara serving fresh grilled pizzas, burgers, sandwiches, thick shakes, beverages, and crispy snacks.',
  alternates: {
    canonical: '/',
  },
  keywords: [
    'Mashuup',
    'Pure Veg Restaurant',
    'Chhindwara',
    'Vegetarian Food',
    'Pizza',
    'Burger',
    'Thick Shakes',
    'Sandwiches',
    'Chhindwara Restaurant',
  ],
  openGraph: {
    title: 'Mashuup | 100% Pure Veg Restaurant – Chhindwara',
    description:
      'Fresh grilled pizzas, burgers, sandwiches, thick shakes and more. 100% Pure Veg. Open daily 11 AM – 11 PM.',
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mashuup | 100% Pure Veg Restaurant – Chhindwara',
    description:
      'Fresh grilled pizzas, burgers, sandwiches, thick shakes and more. 100% Pure Veg. Open daily 11 AM – 11 PM.',
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-white text-green-900 antialiased selection:bg-green-700 selection:text-white">
        {children}
      </body>
    </html>
  );
}

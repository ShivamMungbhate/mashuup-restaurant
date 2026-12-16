import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { DEFAULT_OG_IMAGE, SITE_LOCALE, SITE_NAME, SITE_URL } from '@/lib/seo';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Mashuup | 100% Pure Veg Restaurant – Chhindwara',
  description:
    'Welcome to Mashuup – a 100% Pure Veg restaurant in Chhindwara serving fresh grilled pizzas, burgers, sandwiches, thick shakes, beverages, and crispy snacks.',
  icons: {
    icon: [
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: '48x48 32x32 16x16', type: 'image/x-icon' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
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
    <html lang="en" className={`scroll-smooth ${playfair.variable} ${jakarta.variable}`}>
      <body className="bg-[#fbf8f1] text-[#102a1b] antialiased selection:bg-[#145a32] selection:text-[#fbf8f1]">
        {children}
      </body>
    </html>
  );
}

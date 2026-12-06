import React from 'react';
import Header from '@/components/public/Header';
import Hero from '@/components/public/Hero';
import {
  BestsellersSection,
  ExperienceSection,
  GalleryPreviewSection,
  WhyChooseSection,
} from '@/components/public/HomeSections';
import ContactSection from '@/components/public/ContactSection';
import Footer from '@/components/public/Footer';
import RestaurantJsonLd from '@/components/public/RestaurantJsonLd';
import IntroSplash from '@/components/public/IntroSplash';
import { prisma } from '@/lib/prisma';

export const revalidate = 60;

export default async function HomePage() {
  const [restaurant, featuredItems, availableItems, gallery, hours] = await Promise.all([
    prisma.restaurant.findFirst(),
    prisma.menuItem.findMany({
      where: { isFeatured: true, isAvailable: true },
      include: { category: true },
      orderBy: { displayOrder: 'asc' },
    }),
    prisma.menuItem.findMany({
      where: { isAvailable: true },
      include: { category: true },
      orderBy: { displayOrder: 'asc' },
      take: 8,
    }),
    prisma.galleryImage.findMany({
      take: 6,
      orderBy: { displayOrder: 'asc' },
    }),
    prisma.openingHour.findMany({
      orderBy: { displayOrder: 'asc' },
    }),
  ]);

  // Combine featured items with other available items (deduplicated) so 4 real dish cards are always shown
  const featuredIds = new Set(featuredItems.map((i) => i.id));
  const bestsellers = [
    ...featuredItems,
    ...availableItems.filter((i) => !featuredIds.has(i.id)),
  ].slice(0, 4);

  return (
    <main className="min-h-screen bg-[#fbf8f1] text-[#102a1b]">
      <IntroSplash logoUrl={restaurant?.logo} />
      <RestaurantJsonLd restaurant={restaurant} hours={hours} />

      <Header restaurant={restaurant} />

      {/* A. Premium Hero Section */}
      <Hero restaurant={restaurant} hours={hours} spotlightItems={bestsellers} />

      {/* B. Featured Bestsellers */}
      <BestsellersSection items={bestsellers} />

      {/* C. Why Choose Mashuup Cafe */}
      <WhyChooseSection />

      {/* D. Cafe Experience Section */}
      <ExperienceSection restaurant={restaurant} />

      {/* F. Photo Gallery Preview */}
      <GalleryPreviewSection
        images={gallery}
        restaurant={restaurant}
        fallbackDishes={bestsellers}
      />

      {/* G. Location & Contact Section */}
      <ContactSection restaurant={restaurant} hours={hours} />

      {/* H. Premium Footer */}
      <Footer restaurant={restaurant} hours={hours} />
    </main>
  );
}

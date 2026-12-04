import type { Metadata } from 'next';
import React from 'react';
import Header from '@/components/public/Header';
import ContactSection from '@/components/public/ContactSection';
import Footer from '@/components/public/Footer';
import { prisma } from '@/lib/prisma';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Location & Directions | Mashuup Cafe – Chhindwara',
  description:
    'Find directions to Mashuup Cafe near Pola Ground, Poonam Chamber, Chhindwara, Madhya Pradesh. View our Google Maps location and opening hours.',
  alternates: {
    canonical: '/location',
  },
  openGraph: {
    title: 'Location & Directions | Mashuup Cafe – Chhindwara',
    description:
      'Visit Mashuup Cafe near Pola Ground, Poonam Chamber, Chhindwara. Get Google Maps directions and opening hours.',
    url: '/location',
    type: 'website',
  },
};

export default async function LocationPage() {
  const [restaurant, hours] = await Promise.all([
    prisma.restaurant.findFirst(),
    prisma.openingHour.findMany({
      orderBy: { displayOrder: 'asc' },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#0f140e] text-[#f4e6c9] pt-28">
      <Header restaurant={restaurant} />
      <ContactSection restaurant={restaurant} hours={hours} />
      <Footer restaurant={restaurant} hours={hours} />
    </main>
  );
}

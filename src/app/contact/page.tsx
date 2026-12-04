import type { Metadata } from 'next';
import React from 'react';
import Header from '@/components/public/Header';
import ContactSection from '@/components/public/ContactSection';
import Footer from '@/components/public/Footer';
import { prisma } from '@/lib/prisma';
import { createPageMetadata } from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: 'Contact & Opening Hours | Mashuup Cafe – Chhindwara',
  description:
    'Contact Mashuup Cafe in Chhindwara. Find our phone number, WhatsApp, opening hours, email, and directions near Pola Ground, Poonam Chamber.',
  path: '/contact',
  ogDescription:
    'Get in touch with Mashuup Cafe in Chhindwara — view our address, opening hours, phone, and WhatsApp.',
});

export default async function ContactPage() {
  const [restaurant, hours] = await Promise.all([
    prisma.restaurant.findFirst(),
    prisma.openingHour.findMany({
      orderBy: { displayOrder: 'asc' },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#0f140e] text-[#f4e6c9] pt-28">
      <Header restaurant={restaurant} />
      <ContactSection restaurant={restaurant} hours={hours} headingLevel="h1" />
      <Footer restaurant={restaurant} hours={hours} />
    </main>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coffee,
  Flame,
  Image as ImageIcon,
  Leaf,
  Sparkles,
} from 'lucide-react';
import { GalleryImage, MenuItem, Restaurant } from '@/types';

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

/* ============================================================================
   B. FEATURED BESTSELLERS ("Favourites You Can't Resist")
   ============================================================================ */
export function BestsellersSection({ items }: { items: MenuItem[] }) {
  const displayItems = items.slice(0, 4);
  if (displayItems.length === 0) return null;

  return (
    <section id="featured" className="py-16 sm:py-24 bg-[#fbf8f1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0c3b22]/8 border border-[#0c3b22]/15 text-[#145a32] text-[11px] font-bold uppercase tracking-[0.16em] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#b58d35]" />
              Customer Favourites
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#0c3b22] tracking-tight leading-tight">
              Favourites You Can&apos;t Resist
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#4b6154]">
              Handpicked dishes and signature sips crafted fresh every day at Mashuup Cafe.
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0c3b22] hover:bg-[#145a32] text-[#fbf8f1] text-xs font-bold uppercase tracking-wider shadow-md transition-all shrink-0 group"
          >
            <span>Explore Full Menu</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 4 Bestseller Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayItems.map((item, idx) => (
            <article
              key={item.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#0c3b22]/10 shadow-sm hover:shadow-xl hover:shadow-[#0c3b22]/10 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f0ece1]">
                  <img
                    src={item.image || FALLBACK_FOOD_IMG}
                    alt={item.name}
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
                  />

                  {item.isFeatured && (
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#fbf8f1]/95 text-[#0c3b22] border border-[#e6c87a] text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 shadow-sm">
                      <Sparkles className="w-2.5 h-2.5 text-[#b58d35]" />
                      {idx === 0 ? 'Bestseller' : 'Popular'}
                    </span>
                  )}

                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-xl bg-[#0c3b22] text-[#fbf8f1] font-mono text-sm font-bold shadow-md">
                    ₹{item.price.toFixed(0)}
                  </div>
                </div>

                <div className="p-5">
                  {item.category?.name && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#1a663c] block mb-1">
                      {item.category.name}
                    </span>
                  )}
                  <h3 className="font-serif text-lg font-bold text-[#0c3b22] leading-snug mb-1.5 group-hover:text-[#1a663c] transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#4b6154] leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-4 pt-3 border-t border-[#f0ece1] flex items-center justify-between text-[11px] font-semibold text-[#1a663c]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% Pure Veg
                </span>
                <Link
                  href="/menu"
                  className="text-[#0c3b22] hover:text-[#1a663c] font-bold inline-flex items-center gap-1"
                >
                  Menu <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   C. WHY CHOOSE MASHUUP CAFE
   ============================================================================ */
export function WhyChooseSection() {
  const pillars = [
    {
      icon: Leaf,
      title: '100% Pure Vegetarian',
      desc: 'A dedicated vegetarian kitchen crafted with care and hygiene.',
    },
    {
      icon: Flame,
      title: 'Freshly Prepared',
      desc: 'Every pizza, burger, sandwich, and momo is prepared fresh to order.',
    },
    {
      icon: Award,
      title: 'Great Taste & Quality',
      desc: 'Quality ingredients, bold street-style flavours, and consistent recipes.',
    },
    {
      icon: Coffee,
      title: 'Good Food, Great Vibes',
      desc: 'A warm, welcoming neighbourhood cafe built for friends and family.',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-white border-y border-[#0c3b22]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8a6a21] block mb-2">
            Our Promise
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0c3b22] tracking-tight">
            Why Choose Mashuup Cafe
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-6 rounded-3xl bg-[#fbf8f1] border border-[#0c3b22]/10 hover:border-[#c9a24d]/60 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#0c3b22]/5 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#0c3b22] text-[#e6c87a] flex items-center justify-center mb-4 shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#0c3b22] mb-1.5">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#4b6154] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   D. CAFE EXPERIENCE SECTION ("MORE THAN JUST FOOD. IT'S AN EXPERIENCE.")
   ============================================================================ */
export function ExperienceSection({ restaurant }: { restaurant: Restaurant | null }) {
  const name = restaurant?.name || 'Mashuup Cafe';
  const aboutText =
    restaurant?.about ||
    'Welcome to Mashuup Cafe — Street Eats & Sips! We bring together the best of street food and cafe culture. From crispy momos and loaded fries to rich cold coffees and refreshing mojitos, every item is crafted fresh with quality ingredients. Come hungry, leave happy!';
  const photoUrl =
    restaurant?.restaurantImage ||
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80';
  const logoUrl = restaurant?.logo || '/logo-circle.jpg';

  return (
    <section className="py-16 sm:py-24 bg-[#fbf8f1] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Cafe Photo */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-[2rem] overflow-hidden shadow-xl border border-[#0c3b22]/15 aspect-[4/3]">
              <img
                src={photoUrl}
                alt={`Inside ${name}`}
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0c3b22]/35 via-transparent to-transparent"
              />
            </div>

            {/* Subtle Stamp */}
            <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 left-6 bg-white px-4 py-3 rounded-2xl border border-[#0c3b22]/15 shadow-lg">
              <img
                src={logoUrl}
                alt={`${name} emblem`}
                className="w-10 h-10 rounded-full object-cover border border-[#0c3b22]/15"
              />
              <div>
                <p className="text-xs font-bold text-[#0c3b22] font-serif">{name}</p>
                <p className="text-[11px] text-[#4b6154]">Chhindwara, MP</p>
              </div>
            </div>
          </div>

          {/* Story Text */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0c3b22]/8 border border-[#0c3b22]/15 text-[#145a32] text-[11px] font-bold uppercase tracking-[0.16em]">
              Our Story
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#0c3b22] leading-[1.15] tracking-tight">
              MORE THAN JUST FOOD.{' '}
              <span className="italic text-[#1a663c]">IT&apos;S AN EXPERIENCE.</span>
            </h2>

            <p className="text-sm sm:text-base text-[#4b6154] leading-relaxed">
              {aboutText}
            </p>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#0c3b22] hover:bg-[#145a32] text-[#fbf8f1] text-xs font-bold uppercase tracking-wider shadow-md transition-all group"
              >
                <span>About Us</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   F. PHOTO GALLERY PREVIEW
   ============================================================================ */
export function GalleryPreviewSection({
  images,
  restaurant,
  fallbackDishes = [],
}: {
  images: GalleryImage[];
  restaurant: Restaurant | null;
  fallbackDishes?: MenuItem[];
}) {
  // Show real GalleryImage rows first; if gallery is empty in DB, showcase existing project/dish images so there is no dead placeholder
  const previewTiles: { id: string; src: string; alt: string; caption?: string | null }[] =
    images.length > 0
      ? images.slice(0, 6).map((img, i) => ({
          id: img.id,
          src: img.imageUrl,
          alt: img.caption || `Mashuup Cafe photo ${i + 1}`,
          caption: img.caption,
        }))
      : [
          ...(restaurant?.heroImage
            ? [{ id: 'hero', src: restaurant.heroImage, alt: 'Mashuup Cafe dining space', caption: 'Warm Evening Ambience' }]
            : []),
          ...(restaurant?.restaurantImage
            ? [{ id: 'rest', src: restaurant.restaurantImage, alt: 'Mashuup Cafe kitchen & counter', caption: 'Fresh From Our Kitchen' }]
            : []),
          ...fallbackDishes
            .filter((d) => Boolean(d.image))
            .slice(0, 4)
            .map((d) => ({
              id: d.id,
              src: d.image!,
              alt: d.name,
              caption: d.name,
            })),
        ].slice(0, 6);

  if (previewTiles.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 bg-[#0c3b22] text-[#fbf8f1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-[#e6c87a]/35 text-[#f3dfb0] text-[11px] font-bold uppercase tracking-[0.16em] mb-3">
              <ImageIcon className="w-3.5 h-3.5 text-[#e6c87a]" />
              Ambience &amp; Plates
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#fbf8f1] tracking-tight">
              A Glimpse Inside Mashuup Cafe
            </h2>
          </div>

          <Link
            href="/gallery"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#e6c87a] hover:bg-[#efd898] text-[#0c3b22] text-xs font-bold uppercase tracking-wider shadow-lg transition-all shrink-0 group"
          >
            <span>View Gallery</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {previewTiles.map((tile) => (
            <Link
              key={tile.id}
              href="/gallery"
              className="group relative aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-[#082917] block"
            >
              <img
                src={tile.src}
                alt={tile.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#072113]/80 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity"
              />
              {tile.caption && (
                <p className="absolute bottom-3 left-3.5 right-3.5 text-[11px] sm:text-xs font-medium text-[#fbf8f1] leading-snug line-clamp-2">
                  {tile.caption}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

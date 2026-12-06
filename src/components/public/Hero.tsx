'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Leaf, MapPin } from 'lucide-react';
import { MenuItem, OpeningHour, Restaurant } from '@/types';
import WhatsAppIcon from './WhatsAppIcon';

interface HeroProps {
  restaurant: Restaurant | null;
  hours?: OpeningHour[];
  spotlightItems?: MenuItem[];
}

export default function Hero({ restaurant, hours }: HeroProps) {
  const name = restaurant?.name || 'Mashuup Cafe';
  const phone = restaurant?.phone || '8458885918';
  const whatsappNumber = `91${phone.replace(/[^0-9]/g, '')}`;

  const todayHour =
    hours && hours.length > 0 && !hours[0].isClosed
      ? `${hours[0].openTime} – ${hours[0].closeTime}`
      : '11:00 AM – 11:00 PM';

  return (
    <section className="relative bg-[#0b351e] text-[#fbf8f1] pt-28 sm:pt-32 lg:pt-36 lg:pb-20 overflow-hidden">
      {/* Desktop Full-Bleed Food Photography Background + Seamless Left Fade */}
      <div className="hidden lg:block absolute inset-0 z-0 pointer-events-none">
        <img
          src="/images/hero-spread.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-right"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #0b351e 0%, #0b351e 35%, rgba(11, 53, 30, 0.88) 47%, rgba(11, 53, 30, 0.25) 68%, rgba(11, 53, 30, 0.04) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(11, 53, 30, 0.45) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:w-[54%] xl:w-[50%]">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="space-y-6 text-center lg:text-left"
          >
            {/* Pure Veg Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#e6c87a]/35 text-[#f3dfb0] text-[11px] font-bold uppercase tracking-[0.18em]">
              <Leaf className="w-3.5 h-3.5 text-[#86efac]" />
              <span>100% Pure Vegetarian</span>
            </div>

            {/* Editorial Headline */}
            <h1 className="font-serif text-3xl sm:text-5xl xl:text-[3.35rem] font-bold tracking-tight leading-[1.08] text-[#fbf8f1]">
              GOOD FOOD. <br />
              GREAT VIBES. <br />
              <span className="italic font-semibold text-[#e6c87a]">
                UNFORGETTABLE <br className="hidden sm:inline" />
                MOMENTS.
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="max-w-lg mx-auto lg:mx-0 text-base sm:text-lg text-[#d7e6dc] leading-relaxed font-normal">
              Discover freshly prepared vegetarian favourites, delicious street food and
              refreshing beverages at {name}.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 pt-1">
              <Link
                href="/menu"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#e6c87a] hover:bg-[#efd898] text-[#0b351e] text-sm font-bold tracking-wide shadow-lg shadow-black/25 hover:-translate-y-0.5 transition-all"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/30 text-[#fbf8f1] text-sm font-semibold tracking-wide hover:-translate-y-0.5 transition-all"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#86efac]" />
                <span>Contact on WhatsApp</span>
              </a>
            </div>

            {/* Footer Info Strip */}
            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-[#c5dbd0]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#e6c87a]" />
                Open Daily · {todayHour}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#e6c87a]" />
                Near Pola Ground, Chhindwara
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mobile & Tablet Visual Food Showcase (stacked cleanly beneath left hero content) */}
      <div className="lg:hidden relative mt-6 w-full h-64 sm:h-80 overflow-hidden">
        <img
          src="/images/hero-spread.jpg"
          alt="Vegetarian burger, loaded fries, and chocolate milkshake at Mashuup Cafe"
          className="w-full h-full object-cover object-[78%_center]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-16"
          style={{
            background: 'linear-gradient(180deg, #0b351e 0%, transparent 100%)',
          }}
        />
      </div>
    </section>
  );
}

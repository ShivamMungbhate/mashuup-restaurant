'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, ShieldLock } from 'lucide-react';
import InstagramIcon from '@/components/public/InstagramIcon';
import WhatsAppIcon from '@/components/public/WhatsAppIcon';
import { Restaurant, OpeningHour } from '@/types';

interface FooterProps {
  restaurant: Restaurant | null;
  hours?: OpeningHour[];
}

export default function Footer({ restaurant, hours }: FooterProps) {
  const name = restaurant?.name || 'Mashuup Cafe';
  const tagline = restaurant?.tagline || 'Good Food. Good Vibes. Great Times.';
  const logoUrl = restaurant?.logo || '/logo-circle.jpg';
  const address =
    restaurant?.address || 'Near Pola Ground, Poonam Chamber, Chhindwara, Madhya Pradesh';
  const phone = restaurant?.phone || '8458885918';
  const email = restaurant?.email || 'mashupfoodcart@gmail.com';
  const instagram =
    restaurant?.instagramUrl ||
    'https://www.instagram.com/mashuupcafe_';

  return (
    <footer className="bg-[#0b351e] text-[#dcebe2] pt-16 pb-10 border-t border-[#e6c87a]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Brand Info with actual Mashuup Cafe Logo */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-[#e6c87a]/60 bg-white shrink-0 shadow-md">
                <img
                  src={logoUrl}
                  alt={`${name} logo`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-lg font-bold text-[#fbf8f1] tracking-tight font-serif block leading-none">
                  {name}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[#e6c87a] font-semibold">
                  100% Pure Veg
                </span>
              </div>
            </Link>
            <p className="text-xs text-[#e6c87a] italic">&ldquo;{tagline}&rdquo;</p>
            <p className="text-xs text-[#bdd4c7] leading-relaxed">
              Crafting delicious street food and sips with fresh, quality ingredients — served with warmth every day.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#e6c87a]">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs text-[#dcebe2]">
              <li><Link href="/" className="hover:text-white transition">Home</Link></li>
              <li><Link href="/menu" className="hover:text-white transition">Our Menu</Link></li>
              <li><Link href="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link href="/gallery" className="hover:text-white transition">Photo Gallery</Link></li>
              <li><Link href="/location" className="hover:text-white transition">Location &amp; Directions</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Contact &amp; Inquiry</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#e6c87a]">
              Contact Us
            </h4>
            <div className="space-y-2.5 text-xs text-[#dcebe2]">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#86efac] shrink-0 mt-0.5" />
                <span>{address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#86efac] shrink-0" />
                <a href={`tel:${phone}`} className="hover:text-white font-mono">+91 {phone}</a>
              </p>
              <p className="flex items-center gap-2">
                <WhatsAppIcon className="w-4 h-4 text-[#86efac] shrink-0" />
                <a
                  href={`https://wa.me/91${phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white font-medium"
                >
                  WhatsApp Us
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#86efac] shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white break-all">{email}</a>
              </p>
              <p className="flex items-center gap-2">
                <InstagramIcon className="w-4 h-4 text-pink-300 shrink-0" />
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-pink-200 text-pink-200 font-medium"
                >
                  @mashuupcafe_
                </a>
              </p>
            </div>
          </div>

          {/* Operating Hours */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#e6c87a]">
              Hours of Operation
            </h4>
            <div className="space-y-1.5 text-xs">
              {hours && hours.length > 0 ? (
                hours.map((h) => (
                  <div key={h.id} className="flex justify-between text-[#dcebe2]">
                    <span>{h.day}:</span>
                    <span className="font-mono text-[#fbf8f1]">
                      {h.isClosed ? 'Closed' : `${h.openTime} - ${h.closeTime}`}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#dcebe2]">Open daily 11:00 AM - 11:00 PM</p>
              )}
            </div>

            <div className="pt-3 border-t border-white/15">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold text-[#dcebe2] bg-white/10 border border-white/20 hover:text-white hover:bg-white/20 transition"
              >
                <ShieldLock className="w-3.5 h-3.5" />
                Owner Admin Portal
              </Link>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#a3c2b1] gap-4 text-center sm:text-left">
          <p>© {new Date().getFullYear()} {name}. All rights reserved. · 100% Pure Veg</p>
          <p>Street Eats &amp; Sips · Chhindwara, MP</p>
        </div>
      </div>
    </footer>
  );
}

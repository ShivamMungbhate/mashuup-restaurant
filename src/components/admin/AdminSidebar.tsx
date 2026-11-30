'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Layers,
  Store,
  PhoneCall,
  Clock,
  Image as ImageIcon,
  Users,
  ExternalLink,
  LogOut,
  ShieldLock,
  X,
} from 'lucide-react';
import { useSidebar } from './SidebarContext';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isMobileOpen, isDesktopOpen, closeMobile } = useSidebar();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const navItems = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Menu Items', href: '/admin/menu', icon: UtensilsCrossed },
    { name: 'Categories', href: '/admin/categories', icon: Layers },
    { name: 'Restaurant Profile', href: '/admin/restaurant', icon: Store },
    { name: 'Contact & Location', href: '/admin/contact', icon: PhoneCall },
    { name: 'Opening Hours', href: '/admin/hours', icon: Clock },
    { name: 'Photo Gallery', href: '/admin/gallery', icon: ImageIcon },
    { name: 'Admin Users', href: '/admin/admins', icon: Users },
  ];

  // Lock body scroll when mobile drawer is open & handle Escape key
  useEffect(() => {
    if (!isMobileOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus close button on mobile open
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen, closeMobile]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navContent = (
    <div className="flex flex-col justify-between min-h-full h-full">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-green-900 shadow-lg shrink-0">
              <ShieldLock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-white block leading-none tracking-wide">
                OWNER PANEL
              </span>
              <span className="text-[10px] text-green-300 tracking-widest uppercase font-semibold">
                Mashuup Restaurant
              </span>
            </div>
          </div>

          {/* Close button on mobile drawer */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-2 rounded-xl text-green-200 hover:text-white hover:bg-white/10 transition focus:outline-none focus:ring-2 focus:ring-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Admin Navigation" className="p-3.5 space-y-1">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-green-400">
            Management
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobile}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all min-h-[44px] focus:outline-none focus:ring-2 focus:ring-green-400 ${
                  isActive
                    ? 'bg-white text-green-900 font-bold shadow-md'
                    : 'text-green-100 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-green-700' : 'text-green-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-3.5 border-t border-white/10 space-y-2 mt-auto">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-green-200 bg-white/10 border border-white/20 hover:bg-white/20 transition min-h-[44px] focus:outline-none focus:ring-2 focus:ring-white"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4" /> Live Website
          </span>
          <span className="text-[10px] uppercase font-bold text-green-300">Preview</span>
        </Link>

        <button
          onClick={handleLogout}
          type="button"
          className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition min-h-[44px] focus:outline-none focus:ring-2 focus:ring-rose-400"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (lg and above): conditional width with animated transition */}
      <aside
        aria-label="Desktop sidebar"
        className={`hidden lg:block shrink-0 bg-green-900 transition-all duration-300 ease-in-out shadow-xl z-20 ${
          isDesktopOpen ? 'w-64 opacity-100' : 'w-0 opacity-0 overflow-hidden pointer-events-none'
        }`}
        inert={!isDesktopOpen ? true : undefined}
      >
        <div className="w-64 min-h-screen h-screen sticky top-0 overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile Drawer (below lg) */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${
          isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        inert={!isMobileOpen ? true : undefined}
      >
        {/* Backdrop tap to close */}
        <div
          onClick={closeMobile}
          aria-hidden="true"
          className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        />

        {/* Slide-over drawer container: ensures vertical scroll on short screens */}
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Admin Navigation Drawer"
          className={`relative w-72 max-w-[85vw] h-full bg-green-900 shadow-2xl overflow-y-auto transform transition-transform duration-300 ease-in-out ${
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {navContent}
        </div>
      </div>
    </>
  );
}

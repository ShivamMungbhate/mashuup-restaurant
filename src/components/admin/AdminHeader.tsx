'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Menu, ShieldCheck, User } from 'lucide-react';
import { useSidebar } from './SidebarContext';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
}

export default function AdminHeader({ title, subtitle }: AdminHeaderProps) {
  const [adminUser, setAdminUser] = useState<{ name: string; email: string } | null>(null);
  const { toggleMobile, toggleDesktop, isDesktopOpen } = useSidebar();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user) setAdminUser(data.user);
      })
      .catch(() => {});
  }, []);

  return (
    <header className="bg-white border-b border-green-100 shadow-sm px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 sticky top-0 z-10">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {/* Mobile toggle button (< 1024px) */}
        <button
          type="button"
          onClick={toggleMobile}
          aria-label="Open navigation menu"
          className="lg:hidden p-2.5 -ml-1 rounded-xl text-green-800 bg-green-50 hover:bg-green-100 border border-green-200 transition focus:outline-none focus:ring-2 focus:ring-green-600 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop toggle button (>= 1024px) */}
        <button
          type="button"
          onClick={toggleDesktop}
          aria-label={isDesktopOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          title={isDesktopOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="hidden lg:flex p-2.5 rounded-xl text-green-800 bg-green-50 hover:bg-green-100 border border-green-200 transition focus:outline-none focus:ring-2 focus:ring-green-600 min-h-[44px] min-w-[44px] items-center justify-center shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-green-900 tracking-tight truncate">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-[11px] sm:text-xs text-gray-500 font-light mt-0.5 truncate hidden sm:block">
              {subtitle}
            </p>
          ) : (
            adminUser && (
              <p className="text-[11px] sm:text-xs text-gray-500 font-light mt-0.5 truncate hidden sm:block">
                Logged in as <strong className="text-green-800">{adminUser.name}</strong> ({adminUser.email})
              </p>
            )
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          href="/"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-green-700 bg-green-50 border border-green-200 hover:bg-green-100 transition min-h-[38px] focus:outline-none focus:ring-2 focus:ring-green-600"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Preview</span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-green-50 border border-green-200 shadow-sm max-w-[160px] sm:max-w-none">
          <div className="w-6 h-6 rounded-full bg-green-800 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
            <User className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-green-900 flex items-center gap-1 truncate">
            <span className="truncate">{adminUser ? adminUser.name : 'Owner Admin'}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-green-600 shrink-0" />
          </span>
        </div>
      </div>
    </header>
  );
}

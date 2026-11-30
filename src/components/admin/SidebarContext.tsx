'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type SidebarContextType = {
  isMobileOpen: boolean;
  isDesktopOpen: boolean;
  openMobile: () => void;
  closeMobile: () => void;
  toggleMobile: () => void;
  toggleDesktop: () => void;
};

const SidebarContext = createContext<SidebarContextType>({
  isMobileOpen: false,
  isDesktopOpen: true,
  openMobile: () => {},
  closeMobile: () => {},
  toggleMobile: () => {},
  toggleDesktop: () => {},
});

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDesktopOpen, setIsDesktopOpen] = useState(true);

  // Load saved desktop preference from localStorage safely after mount to avoid hydration mismatch
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mashuup_admin_sidebar_desktop');
      if (saved !== null) {
        setIsDesktopOpen(saved === 'true');
      }
    } catch {
      // Ignore storage errors in private browsing / restricted environments
    }
  }, []);

  const openMobile = () => setIsMobileOpen(true);
  const closeMobile = () => setIsMobileOpen(false);
  const toggleMobile = () => setIsMobileOpen((prev) => !prev);

  const toggleDesktop = () => {
    setIsDesktopOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('mashuup_admin_sidebar_desktop', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <SidebarContext.Provider
      value={{
        isMobileOpen,
        isDesktopOpen,
        openMobile,
        closeMobile,
        toggleMobile,
        toggleDesktop,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  return useContext(SidebarContext);
}

'use client';

import React, { useEffect, useLayoutEffect, useState } from 'react';

interface IntroSplashProps {
  logoUrl?: string | null;
}

const SESSION_KEY = 'mashuup_intro_seen';
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function IntroSplash({ logoUrl }: IntroSplashProps) {
  const [phase, setPhase] = useState<'idle' | 'showing' | 'exiting' | 'done'>('idle');

  useIsomorphicLayoutEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === '1') {
        setPhase('done');
        return;
      }

      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        sessionStorage.setItem(SESSION_KEY, '1');
        setPhase('done');
        return;
      }

      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      setPhase('done');
      return;
    }

    setPhase('showing');

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 1500);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 2000);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'idle' || phase === 'done') {
    return null;
  }

  const resolvedLogo = logoUrl?.trim() || '/logo-circle.jpg';

  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#0b351e] px-6 transition-opacity duration-500 ease-out ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle Architectural Outer Frame Lines */}
      <div className="pointer-events-none absolute inset-4 sm:inset-8 border border-[#e6c87a]/15 rounded-3xl" />

      {/* Warm Candlelight Radial Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background:
            'radial-gradient(circle at center, rgba(230, 200, 122, 0.3) 0%, rgba(11, 53, 30, 0) 60%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        {/* Top Eyebrow Label */}
        <span className="mashuup-intro-eyebrow mb-5 inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-[#b8d4c3]">
          <span className="w-4 h-[1px] bg-[#e6c87a]/60" />
          100% Pure Vegetarian
          <span className="w-4 h-[1px] bg-[#e6c87a]/60" />
        </span>

        {/* Existing Logo Framed Inside Animated Gold Halo Ring */}
        <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center mb-6">
          <svg
            viewBox="0 0 160 160"
            className="absolute inset-0 w-full h-full -rotate-90"
          >
            <circle
              cx="80"
              cy="80"
              r="74"
              fill="none"
              stroke="rgba(230, 200, 122, 0.16)"
              strokeWidth="1"
            />
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="#e6c87a"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="mashuup-intro-ring"
            />
          </svg>

          <div className="mashuup-intro-logo w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white p-0.5 shadow-2xl shadow-black/45 overflow-hidden">
            <img
              src={resolvedLogo}
              alt=""
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        </div>

        {/* Masked Upward Typography Reveal */}
        <div className="overflow-hidden py-0.5">
          <p className="mashuup-intro-title font-serif text-2xl sm:text-4xl font-bold tracking-[0.18em] text-[#fbf8f1] uppercase leading-tight">
            MASHUUP CAFE
          </p>
        </div>

        {/* Animated Gold Accent Divider with Diamond Ornament */}
        <div className="mashuup-intro-gold-line my-4 flex items-center justify-center gap-2.5 w-36">
          <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-[#e6c87a]" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#e6c87a]" />
          <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-[#e6c87a]" />
        </div>

        {/* Tagline */}
        <p className="mashuup-intro-tagline text-[11px] sm:text-xs font-semibold tracking-[0.28em] text-[#e6c87a] uppercase">
          GOOD FOOD. GREAT VIBES.
        </p>
      </div>
    </div>
  );
}

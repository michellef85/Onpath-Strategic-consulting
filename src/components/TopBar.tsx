import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface TopBarProps {
  onConsultationClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onConsultationClick }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#catalogue', label: 'Catalogue' },
    { href: '#diagnostic', label: 'Diagnostic' },
    { href: '#approach', label: 'Approach' },
    { href: '#consultation', label: 'Consultation' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#F6F6F3]/95 backdrop-blur-sm border-b border-[#E2E4DF] no-print">
      <div className="mx-auto max-w-[1200px] px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#"
          className="font-display text-2xl font-semibold tracking-tight text-[#121716] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A4A] rounded"
        >
          OnPath
        </a>

        {/* Zone 2: 4 Single-line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5350]"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#121716] hover:underline underline-offset-4 decoration-[#0E5A4A]/50 transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onConsultationClick}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-[#0E5A4A] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A4639] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A4A] focus-visible:ring-offset-2"
          >
            Book Diagnostic
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D8DBD4] bg-white text-[#121716] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E4DF] bg-[#F6F6F3] px-6 py-4 space-y-3">
          <nav className="flex flex-col gap-2.5 text-sm font-medium text-[#37403D]">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 hover:text-[#0E5A4A]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onConsultationClick();
            }}
            className="w-full rounded-lg bg-[#0E5A4A] px-4 py-2.5 text-sm font-medium text-white cursor-pointer"
          >
            Book Diagnostic
          </button>
        </div>
      )}
    </header>
  );
};

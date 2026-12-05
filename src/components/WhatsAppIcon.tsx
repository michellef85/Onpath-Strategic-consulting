import React from 'react';
import { buildWhatsAppUrl } from '../data/catalogData';

export function WhatsAppSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        fill="currentColor"
        d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.77 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.82-4.2-4.97-4.4-.15-.19-1.19-1.58-1.19-3.02 0-1.44.75-2.14 1.02-2.43.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.36 1.45.29.15.47.12.64-.07.17-.2.74-.86.94-1.15.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38Z"
      />
    </svg>
  );
}

interface WhatsAppButtonProps {
  message: string;
  label?: string;
  variant?: 'primary' | 'outline' | 'dark';
  className?: string;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  message,
  label = 'WhatsApp Advisory',
  variant = 'primary',
  className = '',
}) => {
  const styles =
    variant === 'primary'
      ? 'bg-[#0E5A4A] text-white hover:bg-[#0A4639] border border-[#0E5A4A] shadow-sm'
      : variant === 'dark'
        ? 'bg-[#121716] text-white hover:bg-[#1E2624] border border-[#2B3532]'
        : 'bg-white text-[#0E5A4A] border border-[#0E5A4A]/30 hover:border-[#0E5A4A] hover:bg-[#0E5A4A]/5';

  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A4A] focus-visible:ring-offset-2 ${styles} ${className}`}
    >
      <WhatsAppSvg className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
};

export const FloatingWhatsAppWidget: React.FC<{ shortlistCodes: string[] }> = ({
  shortlistCodes,
}) => {
  const message =
    shortlistCodes.length > 0
      ? `Hello Michelle, I'm reviewing the OnPath Enablement Catalogue and would like to discuss these shortlisted tracks: ${shortlistCodes.join(', ')}.`
      : `Hello Michelle, I'm reviewing the OnPath Strategic Enablement Catalogue and would like to schedule a diagnostic consultation.`;

  return (
    <div className="fixed bottom-5 right-5 z-40 no-print">
      <a
        href={buildWhatsAppUrl(message)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with OnPath on WhatsApp"
        className="group inline-flex items-center gap-2.5 rounded-full bg-[#0E5A4A] text-white pl-3.5 pr-4 py-2.5 text-sm font-medium shadow-lg shadow-[#0E5A4A]/20 border border-white/15 hover:bg-[#0A4639] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A4A] focus-visible:ring-offset-2"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/12">
          <WhatsAppSvg className="w-4 h-4 text-white" />
        </span>
        <span className="hidden sm:inline">WhatsApp Michelle</span>
        <span className="sm:hidden">WhatsApp</span>
      </a>
    </div>
  );
};

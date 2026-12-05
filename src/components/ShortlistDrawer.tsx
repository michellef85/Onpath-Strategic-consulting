import React from 'react';
import { ArrowRight, Trash2, X } from 'lucide-react';
import { CourseTrack } from '../data/catalogData';
import { WhatsAppButton } from './WhatsAppIcon';

interface ShortlistDrawerProps {
  open: boolean;
  tracks: CourseTrack[];
  onClose: () => void;
  onRemoveTrack: (trackId: string) => void;
  onProceedToForm: () => void;
}

export const ShortlistDrawer: React.FC<ShortlistDrawerProps> = ({
  open,
  tracks,
  onClose,
  onRemoveTrack,
  onProceedToForm,
}) => {
  if (!open) return null;

  const trackSummary = tracks.map((t) => `${t.code} (${t.title})`).join(', ');
  const whatsappMessage =
    tracks.length > 0
      ? `Hello Michelle, we've shortlisted the following OnPath Enablement Tracks for our team: ${trackSummary}. Let's schedule a diagnostic call.`
      : `Hello Michelle, I'd like to discuss an OnPath Strategic Enablement sprint for our organization.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enablement Roadmap Shortlist"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#F6F6F3] border-l border-[#DCDFD8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2E4DF] px-6 py-4 bg-white">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#121716]">
              Roadmap Shortlist
            </h2>
            <p className="text-xs text-[#5C6662] tabular-nums">
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist drawer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DBD4] bg-white text-[#37403D] hover:bg-[#ECEEE9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {tracks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#C9CEC3] bg-white/70 p-8 text-center">
              <p className="text-sm font-medium text-[#121716]">
                Your roadmap shortlist is empty
              </p>
              <p className="mt-1.5 text-xs text-[#5C6662] leading-relaxed">
                Select tracks from the OnPath catalogue to assemble a tailored
                single-sprint or multi-track enablement proposal.
              </p>
            </div>
          ) : (
            tracks.map((track) => (
              <div
                key={track.id}
                className="rounded-xl border border-[#DCDFD8] bg-white p-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#0E5A4A]">
                    <span className="font-semibold">{track.code}</span>
                    <span aria-hidden="true" className="text-[#9AA39E]">
                      ·
                    </span>
                    <span className="text-[#5C6662]">{track.labFormat}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#121716] leading-snug">
                    {track.title}
                  </h3>
                  <p className="text-xs text-[#5C6662]">{track.headlineMetric}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveTrack(track.id)}
                  aria-label={`Remove ${track.code}`}
                  className="shrink-0 rounded-lg p-2 text-[#5C6662] hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-[#E2E4DF] bg-white p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#5C6662] tabular-nums">
            <span>Estimated Sprint Delivery</span>
            <span className="font-mono font-medium text-[#121716]">
              {tracks.length > 0 ? '7–10 Business Days / Track' : '—'}
            </span>
          </div>

          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => {
              onClose();
              onProceedToForm();
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#121716] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#232C2A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span>Request Tailored Proposal</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <WhatsAppButton
            label="Send Shortlist via WhatsApp"
            message={whatsappMessage}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};

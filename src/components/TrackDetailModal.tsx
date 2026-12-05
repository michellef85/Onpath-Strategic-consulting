import React, { useState } from 'react';
import { Check, FileDown, Loader2, Plus, X } from 'lucide-react';
import { CourseTrack } from '../data/catalogData';
import { downloadTrackPdf } from '../services/pdfGenerator';
import { CourseVisual } from './CourseVisual';
import { WhatsAppButton } from './WhatsAppIcon';

interface TrackDetailModalProps {
  track: CourseTrack | null;
  isShortlisted: boolean;
  onToggleShortlist: (trackId: string) => void;
  onClose: () => void;
  onBookTrack: (track: CourseTrack) => void;
}

export const TrackDetailModal: React.FC<TrackDetailModalProps> = ({
  track,
  isShortlisted,
  onToggleShortlist,
  onClose,
  onBookTrack,
}) => {
  const [downloading, setDownloading] = useState(false);

  if (!track) return null;

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadTrackPdf(track);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-spec-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#D8DBD4] bg-[#F6F6F3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E2E4DF] bg-[#F6F6F3]/95 backdrop-blur-sm px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-[#4A5350] font-mono tabular-nums min-w-0">
            <span className="font-semibold text-[#0E5A4A] shrink-0">
              {track.code}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{track.trackLabel}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownloadPdf()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E5A4A]/35 bg-white px-3.5 py-2 text-xs font-medium text-[#0E5A4A] hover:bg-[#0E5A4A]/6 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileDown className="w-3.5 h-3.5" />
              )}
              <span>{downloading ? 'Generating PDF…' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close specification sheet"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DBD4] bg-white text-[#37403D] hover:bg-[#ECEEE9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-7">
          {/* Split Spec Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#DCDFD8]">
              <CourseVisual track={track} className="h-full" />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div>
                <h2
                  id="track-spec-title"
                  className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#121716] text-balance"
                >
                  {track.title}
                </h2>
                <p className="mt-2.5 text-base text-[#4A5350] leading-relaxed">
                  {track.subtitle}
                </p>
                <p className="mt-3 text-xs text-[#5C6662] leading-relaxed">
                  <span className="font-semibold text-[#121716]">
                    Ideal Participants:
                  </span>{' '}
                  {track.audience}
                </p>
              </div>

              {/* Technical Spec Grid (Catalogue Data Table) */}
              <div className="grid grid-cols-2 gap-px bg-[#DCDFD8] border border-[#DCDFD8] rounded-xl overflow-hidden">
                <div className="bg-white p-3.5">
                  <div className="text-xs text-[#5C6662]">Live Format</div>
                  <div className="mt-1 text-sm font-semibold text-[#121716] font-mono tabular-nums">
                    {track.labFormat}
                  </div>
                </div>
                <div className="bg-white p-3.5">
                  <div className="text-xs text-[#5C6662]">Cohort Capacity</div>
                  <div className="mt-1 text-sm font-semibold text-[#121716] tabular-nums">
                    {track.maxParticipants}
                  </div>
                </div>
                <div className="bg-white p-3.5">
                  <div className="text-xs text-[#5C6662]">Delivery Model</div>
                  <div className="mt-1 text-sm font-semibold text-[#121716] font-mono tabular-nums">
                    {track.sprintWindow}
                  </div>
                </div>
                <div className="bg-white p-3.5">
                  <div className="text-xs text-[#5C6662]">Asset Ownership</div>
                  <div className="mt-1 text-sm font-semibold text-[#121716]">
                    {track.licenseType}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Concise Brochure Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-3">
              <div className="text-xs font-mono font-medium text-[#0E5A4A]">
                01. When Recommended
              </div>
              <p className="text-sm leading-relaxed text-[#37403D]">
                {track.whenRecommended}
              </p>
              <div className="pt-2 border-t border-[#ECEEE9]">
                <div className="text-xs font-mono font-medium text-[#0E5A4A] mb-1.5">
                  02. How OnPath Enables Your Team
                </div>
                <p className="text-sm leading-relaxed text-[#37403D]">
                  {track.howWeEnable}
                </p>
              </div>
              <div className="pt-2 border-t border-[#ECEEE9]">
                <div className="text-xs font-mono font-medium text-[#5C6662] mb-1">
                  Pre-Lab Diagnostic Inputs
                </div>
                <p className="text-xs leading-relaxed text-[#4A5350]">
                  {track.diagnosticInputs}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-4">
              <div>
                <div className="text-xs font-mono font-medium text-[#0E5A4A] mb-2.5">
                  03. Co-Created Deliverables
                </div>
                <ul className="space-y-2">
                  {track.deliverables.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#121716]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0E5A4A] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#ECEEE9]">
                <div className="text-xs font-mono font-medium text-[#0E5A4A] mb-2.5">
                  04. Business Value Gained
                </div>
                <ul className="space-y-2">
                  {track.outcomes.map((outcome, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#37403D]"
                    >
                      <Check className="w-4 h-4 text-[#0E5A4A] shrink-0 mt-0.5" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Curriculum Breakdown */}
          <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-3">
            <div className="text-xs font-mono font-medium text-[#0E5A4A]">
              05. Live Lab Curriculum Breakdown
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {track.curriculumModules.map((mod) => (
                <div
                  key={mod.moduleCode}
                  className="rounded-lg border border-[#ECEEE9] bg-[#F6F6F3] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[#0E5A4A]">
                      {mod.moduleCode}
                    </span>
                    <span className="text-[#5C6662] tabular-nums">
                      {mod.duration}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[#121716]">
                    {mod.title}
                  </div>
                  <p className="text-xs text-[#4A5350] leading-relaxed">
                    {mod.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#DCDFD8]">
            <button
              type="button"
              onClick={() => onToggleShortlist(track.id)}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isShortlisted
                  ? 'bg-[#121716] text-white hover:bg-[#232C2A]'
                  : 'border border-[#D8DBD4] bg-white text-[#121716] hover:bg-[#ECEEE9]'
              }`}
            >
              {isShortlisted ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Roadmap Shortlist</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add to Roadmap Shortlist</span>
                </>
              )}
            </button>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onBookTrack(track);
                  onClose();
                }}
                className="rounded-lg border border-[#D8DBD4] bg-white px-4 py-2.5 text-sm font-medium text-[#121716] hover:bg-[#ECEEE9] transition-colors cursor-pointer whitespace-nowrap"
              >
                Request Proposal
              </button>
              <WhatsAppButton
                label={`WhatsApp about ${track.code}`}
                message={`Hello Michelle, I'd like to scope ${track.code} (${track.title}) for our team.`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

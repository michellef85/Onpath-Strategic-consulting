import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileDown,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Printer,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ADVISORY_STAGES,
  CATEGORY_FILTERS,
  COURSE_TRACKS,
  CourseTrack,
  GOVERNANCE_COMMITMENTS,
  ONPATH_CONTACT,
  TrackCategory,
  buildWhatsAppUrl,
} from './data/catalogData';
import {
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './services/googleAuth';
import {
  DEFAULT_APPS_SCRIPT_CODE,
  SheetsBackendConfig,
  appendInquiryToSheet,
  fetchPublicSheetTracks,
  findOrCreateOnPathSpreadsheetInDrive,
  getInitialSheetsConfig,
  saveSheetsConfig,
  submitInquiryViaWebhook,
  syncTracksToSheet,
} from './services/sheetsBackend';
import {
  downloadAllTrackPdfs,
  downloadFullBrochurePdf,
  downloadTrackPdf,
} from './services/pdfGenerator';
import { TopBar } from './components/TopBar';
import { CourseVisual } from './components/CourseVisual';
import { TrackDetailModal } from './components/TrackDetailModal';
import { ShortlistDrawer } from './components/ShortlistDrawer';
import { ConfirmActionModal } from './components/ConfirmActionModal';
import {
  FloatingWhatsAppWidget,
  WhatsAppButton,
} from './components/WhatsAppIcon';

export default function App() {
  const [tracks, setTracks] = useState<CourseTrack[]>(COURSE_TRACKS);
  const [activeCategory, setActiveCategory] = useState<TrackCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrack, setSelectedTrack] = useState<CourseTrack | null>(null);
  const [shortlistIds, setShortlistIds] = useState<string[]>(['ai-101']);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [generatingPdfId, setGeneratingPdfId] = useState<string | null>(null);
  const [downloadingAllPdfs, setDownloadingAllPdfs] = useState(false);
  const [printingBrochure, setPrintingBrochure] = useState(false);
  const [printNotice, setPrintNotice] = useState<string | null>(null);

  // Hero image fallback flag
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Google Sheets & Auth state
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sheetsConfig, setSheetsConfig] = useState<SheetsBackendConfig>(() =>
    getInitialSheetsConfig()
  );
  const [driveSyncing, setDriveSyncing] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [driveMessage, setDriveMessage] = useState<string | null>(null);
  const [copiedSheetLink, setCopiedSheetLink] = useState(false);
  const [copiedAppsScript, setCopiedAppsScript] = useState(false);
  const [showWebhookField, setShowWebhookField] = useState(false);
  const [confirmSyncOpen, setConfirmSyncOpen] = useState(false);

  // Consultation form state
  const [formName, setFormName] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formTeamSize, setFormTeamSize] = useState('5–12 participants');
  const [formDelivery, setFormDelivery] = useState(
    'Online (Microsoft Teams / Zoom / Meet)'
  );
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formConfirmation, setFormConfirmation] = useState<{
    message: string;
    whatsappPayload: string;
  } | null>(null);

  // Initialize Firebase Google Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
      },
      (signedInUser) => {
        setUser(signedInUser);
        setAccessToken(getAccessToken());
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Optional cross-host public Google Sheet auto-load on mount
  useEffect(() => {
    if (sheetsConfig.publicReadEnabled && sheetsConfig.spreadsheetId) {
      fetchPublicSheetTracks(
        sheetsConfig.spreadsheetId,
        sheetsConfig.catalogueTab
      )
        .then((loaded) => {
          if (loaded.length > 0) {
            setTracks(loaded);
          }
        })
        .catch(() => {
          // Retain local catalogue tracks if public sheet is unreachable
        });
    }
  }, [
    sheetsConfig.publicReadEnabled,
    sheetsConfig.spreadsheetId,
    sheetsConfig.catalogueTab,
  ]);

  const handleUpdateSheetsConfig = (next: SheetsBackendConfig) => {
    setSheetsConfig(next);
    saveSheetsConfig(next);
  };

  const handleConnectDriveAndCreateSheet = async (token: string) => {
    setDriveSyncing(true);
    setDriveError(null);
    try {
      const sheetInfo = await findOrCreateOnPathSpreadsheetInDrive(
        token,
        tracks
      );
      const nextConfig: SheetsBackendConfig = {
        ...sheetsConfig,
        spreadsheetId: sheetInfo.spreadsheetId,
        spreadsheetTitle: sheetInfo.spreadsheetTitle,
        catalogueTab: sheetInfo.catalogueTab,
        inquiriesTab: sheetInfo.inquiriesTab,
      };
      handleUpdateSheetsConfig(nextConfig);
      setDriveMessage(
        sheetInfo.createdNow
          ? `Created "${sheetInfo.spreadsheetTitle}" in your Google Drive.`
          : `Connected to "${sheetInfo.spreadsheetTitle}" in your Google Drive.`
      );
    } catch (err: unknown) {
      setDriveError(
        err instanceof Error
          ? err.message
          : 'Unable to connect Google Drive and create your Google Sheet.'
      );
    } finally {
      setDriveSyncing(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setDriveError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        await handleConnectDriveAndCreateSheet(result.accessToken);
      }
    } catch (err: unknown) {
      setDriveError(
        err instanceof Error ? err.message : 'Google sign-in failed.'
      );
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setDriveMessage(null);
  };

  const handleConfirmedSyncCatalogue = async () => {
    setConfirmSyncOpen(false);
    if (!accessToken || !sheetsConfig.spreadsheetId) return;
    setDriveSyncing(true);
    setDriveError(null);
    try {
      await syncTracksToSheet(
        accessToken,
        sheetsConfig.spreadsheetId,
        sheetsConfig.catalogueTab,
        tracks
      );
      setDriveMessage(
        `Synced ${tracks.length} tracks to "${sheetsConfig.catalogueTab}".`
      );
    } catch (err: unknown) {
      setDriveError(
        err instanceof Error ? err.message : 'Failed to sync tracks.'
      );
    } finally {
      setDriveSyncing(false);
    }
  };

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tracks.filter((track) => {
      const matchesCat =
        activeCategory === 'all' || track.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        track.code.toLowerCase().includes(q) ||
        track.title.toLowerCase().includes(q) ||
        track.subtitle.toLowerCase().includes(q) ||
        track.diagnosticChallenge.toLowerCase().includes(q) ||
        track.whenRecommended.toLowerCase().includes(q)
      );
    });
  }, [tracks, activeCategory, searchQuery]);

  const shortlistedTracks = useMemo(
    () => tracks.filter((t) => shortlistIds.includes(t.id)),
    [tracks, shortlistIds]
  );

  const toggleShortlist = (trackId: string) => {
    setShortlistIds((prev) =>
      prev.includes(trackId)
        ? prev.filter((id) => id !== trackId)
        : [...prev, trackId]
    );
  };

  const scrollToConsultation = () => {
    const el = document.getElementById('consultation');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookTrack = (track: CourseTrack) => {
    if (!shortlistIds.includes(track.id)) {
      setShortlistIds((prev) => [...prev, track.id]);
    }
    scrollToConsultation();
  };

  const handleConsultationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormConfirmation(null);

    if (!formName.trim() || !formCompany.trim() || !formEmail.trim()) {
      setFormError('Please provide your name, company name, and work email.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formEmail.trim())) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    const trackCodes =
      shortlistedTracks.length > 0
        ? shortlistedTracks.map((t) => t.code).join(', ')
        : 'Diagnostic Scoping';

    const row = {
      timestamp: new Date().toISOString(),
      name: formName.trim(),
      company: formCompany.trim(),
      email: formEmail.trim(),
      whatsapp: formPhone.trim(),
      selectedTracks: trackCodes,
      teamSize: formTeamSize,
      deliveryMode: formDelivery,
      notes: formNotes.trim(),
      source: typeof window !== 'undefined' ? window.location.hostname : 'Web',
    };

    setFormSubmitting(true);
    try {
      if (accessToken && sheetsConfig.spreadsheetId) {
        await appendInquiryToSheet(
          accessToken,
          sheetsConfig.spreadsheetId,
          sheetsConfig.inquiriesTab,
          row
        );
      } else if (sheetsConfig.appsScriptWebhookUrl) {
        await submitInquiryViaWebhook(sheetsConfig.appsScriptWebhookUrl, row);
      }

      const waSummary = `Hello Michelle, I've submitted an OnPath Strategic Enablement inquiry.\nName: ${row.name} (${row.company})\nTracks: ${row.selectedTracks}\nTeam: ${row.teamSize}\nDelivery: ${row.deliveryMode}${
        row.notes ? `\nNotes: ${row.notes}` : ''
      }`;

      setFormConfirmation({
        message:
          'Thank you — your consultation request has been received. Michelle Fernandez (Assoc. CIPD) will respond within 1 business day.',
        whatsappPayload: waSummary,
      });

      setFormName('');
      setFormCompany('');
      setFormEmail('');
      setFormPhone('');
      setFormNotes('');
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your request right now. Please message Michelle directly on WhatsApp below.'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F3] text-[#121716]">
      <TopBar onConsultationClick={scrollToConsultation} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="mx-auto max-w-[1200px] px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4A5350]">
                  <span className="text-[#0E5A4A] font-semibold">
                    OnPath Strategic Enablement
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>UAE &amp; India</span>
                  <span aria-hidden="true">·</span>
                  <span>Michelle Fernandez (Assoc. CIPD)</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-semibold leading-[1.08] tracking-tight text-[#121716] text-balance">
                  Diagnose First. Enable Always.
                </h1>

                <p className="text-base sm:text-lg text-[#4A5350] leading-relaxed max-w-xl">
                  An executive enablement catalogue of AI workflows, commercial
                  conversion engines, operational SOPs, and KPI decision
                  systems—co-created and embedded with your team through focused
                  short project sprints.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#catalogue"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#121716] px-5 py-3 text-sm font-medium text-white hover:bg-[#232C2A] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Browse Track Catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <WhatsAppButton
                  label="WhatsApp Advisory"
                  message="Hello Michelle, I'm exploring the OnPath Strategic Enablement Catalogue for our organization."
                  className="py-3 px-5"
                />

                <button
                  type="button"
                  disabled={printingBrochure}
                  onClick={async () => {
                    setPrintNotice(null);
                    const isEmbedded = (() => {
                      try {
                        return window.self !== window.top;
                      } catch {
                        return true;
                      }
                    })();

                    if (!isEmbedded) {
                      window.print();
                      return;
                    }

                    setPrintingBrochure(true);
                    try {
                      await downloadFullBrochurePdf(tracks);
                      setPrintNotice(
                        'Full print-ready Brochure PDF downloaded. Open the PDF to print directly.'
                      );
                    } finally {
                      setPrintingBrochure(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D8DBD4] bg-white px-4 py-3 text-sm font-medium text-[#37403D] hover:bg-[#ECEEE9] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 no-print"
                >
                  {printingBrochure ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Printer className="w-4 h-4" />
                  )}
                  <span>
                    {printingBrochure ? 'Preparing Brochure…' : 'Print Brochure'}
                  </span>
                </button>
              </div>

              {printNotice && (
                <p className="text-xs text-[#0E5A4A] font-medium no-print">
                  {printNotice}
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-[#DCDFD8] bg-[#E5E8E2]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_ai_enablement_1796465289276.jpg"
                    alt="OnPath Strategic Enablement & Applied AI executive workshop in Dubai"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 bg-[#E5E8E2] text-[#37403D] text-sm">
                    OnPath Executive Enablement Studio — Dubai &amp; India
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
                  <p className="text-xs font-mono text-white/80">
                    CO-CREATED SYSTEMS, NOT JUST SLIDES
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-medium text-white max-w-md">
                    Tailored to your actual scripts, spreadsheets, and customer
                    journeys.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Executive Proof Strip (Full width below hero split) */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DCDFD8] border border-[#DCDFD8] rounded-xl overflow-hidden">
            <div className="bg-white p-5">
              <div className="text-2xl font-display font-semibold text-[#121716] tabular-nums">
                Short Sprints
              </div>
              <div className="mt-1 text-xs text-[#5C6662]">
                Delivered as focused project sprints without disrupting daily
                operations
              </div>
            </div>
            <div className="bg-white p-5">
              <div className="text-2xl font-display font-semibold text-[#0E5A4A] tabular-nums">
                30–50%
              </div>
              <div className="mt-1 text-xs text-[#5C6662]">
                Routine admin capacity reclaimed via safe AI workflows
              </div>
            </div>
            <div className="bg-white p-5">
              <div className="text-2xl font-display font-semibold text-[#121716] tabular-nums">
                14+ Years
              </div>
              <div className="mt-1 text-xs text-[#5C6662]">
                Led by Michelle Fernandez (Assoc. CIPD) across UAE &amp; India
              </div>
            </div>
            <div className="bg-white p-5">
              <div className="text-2xl font-display font-semibold text-[#121716] tabular-nums">
                100%
              </div>
              <div className="mt-1 text-xs text-[#5C6662]">
                Perpetual internal license to all custom assets &amp; recordings
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT CATALOGUE SECTION */}
        <section
          id="catalogue"
          className="border-t border-[#E2E4DF] bg-[#EFEFE9]/55 py-14 lg:py-18"
        >
          <div className="mx-auto max-w-[1200px] px-6 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="text-xs font-mono font-medium text-[#0E5A4A]">
                  01. Enablement Product Catalogue
                </div>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121716]">
                  Core Enablement Tracks
                </h2>
              </div>
              <p className="text-sm text-[#4A5350] max-w-md">
                Inspect specification sheets and shortlist single or multi-track
                sprints for a tailored enablement roadmap.
              </p>
            </div>

            {/* Workspace Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-[#DCDFD8] bg-white p-3">
              {/* Category Segmented Tabs */}
              <div className="flex flex-wrap items-center gap-1">
                {CATEGORY_FILTERS.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#0E5A4A] text-white'
                          : 'text-[#4A5350] hover:bg-[#F6F6F3] hover:text-[#121716]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Search + Shortlist + Google Sheets Backend Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-3.5 h-3.5 text-[#7A837F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by code or bottleneck..."
                    aria-label="Filter course tracks"
                    className="w-full sm:w-52 rounded-lg border border-[#DCDFD8] bg-[#F6F6F3] pl-8 pr-3 py-2 text-xs text-[#121716] placeholder:text-[#7A837F] focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  disabled={downloadingAllPdfs}
                  onClick={async () => {
                    setDownloadingAllPdfs(true);
                    try {
                      await downloadAllTrackPdfs(tracks);
                    } finally {
                      setDownloadingAllPdfs(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#0E5A4A]/35 bg-white px-3.5 py-2 text-xs font-medium text-[#0E5A4A] hover:bg-[#0E5A4A]/6 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {downloadingAllPdfs ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {downloadingAllPdfs
                      ? 'Generating PDFs…'
                      : `Download All ${tracks.length} PDFs`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShortlistOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DCDFD8] bg-white px-3.5 py-2 text-xs font-medium text-[#121716] hover:bg-[#F6F6F3] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#0E5A4A]" />
                  <span>Shortlist ({shortlistIds.length})</span>
                </button>
              </div>
            </div>

            {/* 3-Column Product Catalogue Grid */}
            {filteredTracks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#C9CEC3] bg-white p-12 text-center">
                <p className="text-sm font-medium text-[#121716]">
                  No enablement tracks match &ldquo;{searchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 rounded-lg border border-[#D8DBD4] px-4 py-2 text-xs font-medium text-[#121716] hover:bg-[#F6F6F3] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredTracks.map((track) => {
                  const isShortlisted = shortlistIds.includes(track.id);
                  return (
                    <article
                      key={track.id}
                      className="group flex flex-col rounded-xl border border-[#DCDFD8] bg-white overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedTrack(track)}
                        className="block text-left cursor-pointer focus-visible:outline-none"
                      >
                        <CourseVisual track={track} />
                      </button>

                      <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                          {/* Clean Unboxed Metadata */}
                          <div className="flex items-center gap-2 text-xs text-[#5C6662] font-mono tabular-nums">
                            <span className="font-semibold text-[#0E5A4A]">
                              {track.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{track.labFormat}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">
                              {track.maxParticipants}
                            </span>
                          </div>

                          <h3 className="text-lg font-semibold text-[#121716] leading-snug">
                            <button
                              type="button"
                              onClick={() => setSelectedTrack(track)}
                              className="text-left hover:text-[#0E5A4A] transition-colors cursor-pointer"
                            >
                              {track.title}
                            </button>
                          </h3>

                          <p className="text-sm text-[#4A5350] leading-relaxed">
                            {track.subtitle}
                          </p>
                        </div>

                        <div className="space-y-4 pt-3 border-t border-[#ECEEE9]">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#5C6662]">Key Impact</span>
                            <span className="font-medium text-[#121716] tabular-nums">
                              {track.headlineMetric}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedTrack(track)}
                              className="flex-1 rounded-lg bg-[#121716] px-3 py-2 text-xs font-medium text-white hover:bg-[#232C2A] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              View Spec
                            </button>

                            <button
                              type="button"
                              disabled={generatingPdfId === track.id}
                              onClick={async () => {
                                setGeneratingPdfId(track.id);
                                try {
                                  await downloadTrackPdf(track);
                                } finally {
                                  setGeneratingPdfId(null);
                                }
                              }}
                              aria-label={`Download ${track.code} PDF specification`}
                              title={`Download ${track.code} PDF`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0E5A4A]/35 bg-white px-3 py-2 text-xs font-medium text-[#0E5A4A] hover:bg-[#0E5A4A]/6 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {generatingPdfId === track.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <FileDown className="w-3.5 h-3.5" />
                              )}
                              <span>PDF</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleShortlist(track.id)}
                              aria-label={
                                isShortlisted
                                  ? `Remove ${track.code} from shortlist`
                                  : `Add ${track.code} to shortlist`
                              }
                              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                isShortlisted
                                  ? 'bg-[#0E5A4A] text-white'
                                  : 'border border-[#D8DBD4] bg-white text-[#121716] hover:bg-[#F6F6F3]'
                              }`}
                            >
                              {isShortlisted ? (
                                <>
                                  <BookmarkCheck className="w-3.5 h-3.5" />
                                  <span>Saved</span>
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus className="w-3.5 h-3.5" />
                                  <span>Shortlist</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* STRATEGIC CHALLENGE & DIAGNOSTIC MATRIX */}
        <section
          id="diagnostic"
          className="mx-auto max-w-[1200px] px-6 py-14 lg:py-18 space-y-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono font-medium text-[#0E5A4A]">
                02. Bottleneck-to-Track Diagnostic
              </div>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121716]">
                Match Your Bottleneck to the Right Sprint
              </h2>
            </div>
            <p className="text-sm text-[#4A5350] max-w-md">
              Select any operational or commercial friction point below to open
              the corresponding enablement specification.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#DCDFD8] bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E4DF] bg-[#F6F6F3] text-xs font-medium text-[#4A5350]">
                  <th className="py-3.5 px-5">Business Challenge</th>
                  <th className="py-3.5 px-5">Recommended Track</th>
                  <th className="py-3.5 px-5">Strategic Outcome</th>
                  <th className="py-3.5 px-5 text-right">Specification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEE9] text-sm">
                {tracks.map((track) => (
                  <tr
                    key={track.id}
                    onClick={() => setSelectedTrack(track)}
                    className="hover:bg-[#F6F6F3]/80 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-5 align-top max-w-sm">
                      <div className="font-semibold text-[#121716]">
                        {track.diagnosticChallenge}
                      </div>
                      <div className="mt-1 text-xs text-[#5C6662] leading-relaxed">
                        {track.whenRecommended}
                      </div>
                    </td>
                    <td className="py-4 px-5 align-top whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-[#0E5A4A]">
                        {track.code}
                      </span>
                      <div className="mt-0.5 font-medium text-[#121716]">
                        {track.title}
                      </div>
                    </td>
                    <td className="py-4 px-5 align-top text-xs sm:text-sm text-[#37403D] max-w-xs">
                      {track.outcomes[0]}
                    </td>
                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0E5A4A]">
                        Inspect <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4-STAGE ADVISORY APPROACH & GOVERNANCE */}
        <section
          id="approach"
          className="border-t border-[#E2E4DF] bg-[#EFEFE9]/55 py-14 lg:py-18"
        >
          <div className="mx-auto max-w-[1200px] px-6 space-y-12">
            <div className="space-y-6">
              <div>
                <div className="text-xs font-mono font-medium text-[#0E5A4A]">
                  03. Execution Model
                </div>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121716]">
                  Our 4-Stage Advisory Approach
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {ADVISORY_STAGES.map((item) => (
                  <div
                    key={item.stage}
                    className="rounded-xl border border-[#DCDFD8] bg-white p-5 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-semibold text-[#0E5A4A]">
                          {item.stage}
                        </span>
                        <span className="text-[#5C6662] tabular-nums">
                          {item.window}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold text-[#121716] leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#4A5350] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#DCDFD8] space-y-5">
              <h3 className="font-display text-2xl font-semibold text-[#121716]">
                Partnership &amp; Governance Commitments
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {GOVERNANCE_COMMITMENTS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[#DCDFD8] bg-white p-5"
                  >
                    <h4 className="text-sm font-semibold text-[#121716]">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 text-sm text-[#4A5350] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CONSULTATION & GOOGLE SHEETS LEAD CAPTURE */}
        <section
          id="consultation"
          className="mx-auto max-w-[1200px] px-6 py-14 lg:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Lead Info & Direct WhatsApp */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="text-xs font-mono font-medium text-[#0E5A4A]">
                  04. Strategic Consultation
                </div>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#121716] text-balance">
                  Map Your Tailored Enablement Plan
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#4A5350] leading-relaxed">
                  Identify your highest-leverage operational or commercial
                  bottleneck and launch a focused short project sprint.
                </p>
              </div>

              <div className="rounded-xl border border-[#DCDFD8] bg-white p-6 space-y-4">
                <div>
                  <div className="text-base font-semibold text-[#121716]">
                    {ONPATH_CONTACT.leadName}
                  </div>
                  <div className="text-xs text-[#5C6662]">
                    {ONPATH_CONTACT.leadRole}, {ONPATH_CONTACT.brand}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#ECEEE9] text-sm text-[#37403D]">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#0E5A4A] shrink-0" />
                    <span>{ONPATH_CONTACT.location}</span>
                  </div>
                  <a
                    href={`mailto:${ONPATH_CONTACT.email}`}
                    className="flex items-center gap-2.5 hover:text-[#0E5A4A] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#0E5A4A] shrink-0" />
                    <span>{ONPATH_CONTACT.email}</span>
                  </a>
                  <a
                    href={`tel:${ONPATH_CONTACT.phoneDisplay.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2.5 font-mono text-xs sm:text-sm tabular-nums hover:text-[#0E5A4A] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#0E5A4A] shrink-0" />
                    <span>{ONPATH_CONTACT.phoneDisplay}</span>
                  </a>
                </div>

                <div className="pt-2">
                  <WhatsAppButton
                    label="Message Michelle on WhatsApp"
                    message={
                      shortlistedTracks.length > 0
                        ? `Hello Michelle, I'd like to schedule a Strategic Enablement Consultation for: ${shortlistedTracks
                            .map((t) => t.code)
                            .join(', ')}.`
                        : `Hello Michelle, I'd like to schedule a Strategic Enablement Consultation for our team.`
                    }
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* Right Consultation Request Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={(e) => void handleConsultationSubmit(e)}
                className="rounded-2xl border border-[#DCDFD8] bg-white p-6 sm:p-8 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECEEE9]">
                  <div>
                    <h3 className="text-base font-semibold text-[#121716]">
                      Request Diagnostic &amp; Proposal
                    </h3>
                    <p className="text-xs text-[#5C6662]">
                      Receive a tailored sprint scope within 1 business day
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#0E5A4A] tabular-nums">
                    {shortlistIds.length} track
                    {shortlistIds.length === 1 ? '' : 's'} selected
                  </span>
                </div>

                {/* Interactive Track Selector */}
                <div>
                  <label className="block text-xs font-medium text-[#37403D] mb-2">
                    Select Tracks of Interest
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {tracks.map((track) => {
                      const active = shortlistIds.includes(track.id);
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => toggleShortlist(track.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#0E5A4A] text-white'
                              : 'border border-[#D8DBD4] bg-[#F6F6F3] text-[#37403D] hover:bg-[#ECEEE9]'
                          }`}
                        >
                          {track.code}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-xs font-medium text-[#37403D] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="lead-name"
                      required
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Tariq Al Mansoori"
                      className="w-full rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#121716] focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lead-company"
                      className="block text-xs font-medium text-[#37403D] mb-1.5"
                    >
                      Organization *
                    </label>
                    <input
                      id="lead-company"
                      required
                      type="text"
                      value={formCompany}
                      onChange={(e) => setFormCompany(e.target.value)}
                      placeholder="Company name"
                      className="w-full rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#121716] focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="lead-email"
                      className="block text-xs font-medium text-[#37403D] mb-1.5"
                    >
                      Work Email *
                    </label>
                    <input
                      id="lead-email"
                      required
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="name@company.ae"
                      className="w-full rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#121716] focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block text-xs font-medium text-[#37403D] mb-1.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="+971 50 ..."
                      className="w-full rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#121716] font-mono focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="lead-team"
                      className="block text-xs font-medium text-[#37403D] mb-1.5"
                    >
                      Participant Cohort Size
                    </label>
                    <select
                      id="lead-team"
                      value={formTeamSize}
                      onChange={(e) => setFormTeamSize(e.target.value)}
                      className="w-full rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#121716] focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                    >
                      <option>1–5 leaders</option>
                      <option>5–12 participants</option>
                      <option>12–25 participants</option>
                      <option>Company-wide rollout</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="lead-delivery"
                      className="block text-xs font-medium text-[#37403D] mb-1.5"
                    >
                      Preferred Delivery Mode
                    </label>
                    <select
                      id="lead-delivery"
                      value={formDelivery}
                      onChange={(e) => setFormDelivery(e.target.value)}
                      className="w-full rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#121716] focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                    >
                      <option>Online (Microsoft Teams / Zoom / Meet)</option>
                      <option>On-Site (Dubai / Sharjah)</option>
                      <option>Hybrid Sprint</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-notes"
                    className="block text-xs font-medium text-[#37403D] mb-1.5"
                  >
                    Primary Bottleneck or Goal
                  </label>
                  <textarea
                    id="lead-notes"
                    rows={3}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Briefly describe the operational or commercial friction you want to solve first..."
                    className="w-full rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#121716] focus:border-[#0E5A4A] focus:bg-white focus:outline-none"
                  />
                </div>

                {formError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                    {formError}
                  </div>
                )}

                {formConfirmation && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                    <div className="flex items-start gap-2.5 text-sm text-emerald-950">
                      <CheckCircle2 className="w-4 h-4 text-[#0E5A4A] mt-0.5 shrink-0" />
                      <span>{formConfirmation.message}</span>
                    </div>
                    <a
                      href={buildWhatsAppUrl(formConfirmation.whatsappPayload)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#0E5A4A] hover:underline"
                    >
                      <span>Also send this summary to WhatsApp</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-[#5C6662]">
                    Strict confidentiality guaranteed.
                  </span>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="rounded-lg bg-[#0E5A4A] px-6 py-3 text-sm font-medium text-white hover:bg-[#0A4639] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {formSubmitting
                      ? 'Submitting Request…'
                      : 'Submit Consultation Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="border-t border-[#E2E4DF] bg-white py-8 no-print">
        <div className="mx-auto max-w-[1200px] px-6 space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C6662]">
            <div>
              <span className="font-display font-semibold text-[#121716] text-sm mr-2">
                OnPath
              </span>
              <span>
                Strategic Enablement &amp; Advisory · Michelle Fernandez (Assoc.
                CIPD) · Dubai, UAE &amp; India
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#catalogue" className="hover:text-[#121716]">
                Track Catalogue
              </a>
              <a href="#diagnostic" className="hover:text-[#121716]">
                Diagnostic
              </a>
              <a
                href={`mailto:${ONPATH_CONTACT.email}`}
                className="hover:text-[#121716]"
              >
                {ONPATH_CONTACT.email}
              </a>

              {!accessToken ? (
                <button
                  type="button"
                  disabled={driveSyncing}
                  onClick={() => void handleGoogleSignIn()}
                  className="inline-flex items-center gap-2 rounded-md border border-[#747775]/50 bg-white px-3 py-1.5 text-xs font-medium text-[#1f1f1f] hover:bg-[#f8f9fa] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>
                    {driveSyncing ? 'Connecting Drive…' : 'Sign in with Google'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGoogleSignOut()}
                  className="inline-flex items-center gap-1.5 text-xs text-[#5C6662] hover:text-[#121716] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out ({user?.email})</span>
                </button>
              )}
            </div>
          </div>

          {/* Direct Google Drive Sheet Bar (shown only when signed in or on Drive errors) */}
          {(accessToken || driveError) && (
            <div className="rounded-xl border border-[#DCDFD8] bg-[#F6F6F3] p-4 space-y-3 text-xs">
              {driveError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-800">
                  {driveError}
                </div>
              )}

              {accessToken && (
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="font-medium text-[#121716]">
                      {driveMessage ||
                        (sheetsConfig.spreadsheetId
                          ? `Connected to "${sheetsConfig.spreadsheetTitle || 'OnPath Catalogue & Inquiries'}" in Google Drive`
                          : 'Google Drive connected')}
                    </div>
                    {sheetsConfig.spreadsheetId && (
                      <div className="font-mono text-[11px] text-[#5C6662] truncate max-w-xl">
                        https://docs.google.com/spreadsheets/d/
                        {sheetsConfig.spreadsheetId}/edit
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!sheetsConfig.spreadsheetId ? (
                      <button
                        type="button"
                        disabled={driveSyncing}
                        onClick={() =>
                          void handleConnectDriveAndCreateSheet(accessToken)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E5A4A] px-3 py-1.5 font-medium text-white hover:bg-[#0A4639] cursor-pointer"
                      >
                        {driveSyncing && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        )}
                        <span>Create Google Sheet in Drive</span>
                      </button>
                    ) : (
                      <>
                        <a
                          href={`https://docs.google.com/spreadsheets/d/${sheetsConfig.spreadsheetId}/edit`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E5A4A] px-3 py-1.5 font-medium text-white hover:bg-[#0A4639]"
                        >
                          <span>Open Google Sheet</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(
                              `https://docs.google.com/spreadsheets/d/${sheetsConfig.spreadsheetId}/edit`
                            );
                            setCopiedSheetLink(true);
                            setTimeout(() => setCopiedSheetLink(false), 2000);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3 py-1.5 font-medium text-[#121716] hover:bg-[#ECEEE9] cursor-pointer"
                        >
                          {copiedSheetLink ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#0E5A4A]" />
                              <span>Copied Link</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={driveSyncing}
                          onClick={() => setConfirmSyncOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3 py-1.5 font-medium text-[#121716] hover:bg-[#ECEEE9] cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              driveSyncing ? 'animate-spin' : ''
                            }`}
                          />
                          <span>Sync Catalogue</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowWebhookField((v) => !v)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3 py-1.5 font-medium text-[#4A5350] hover:bg-[#ECEEE9] cursor-pointer"
                        >
                          <span>Public Host Webhook</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {accessToken && showWebhookField && (
                <div className="pt-3 border-t border-[#DCDFD8] space-y-2.5">
                  <p className="text-[11px] text-[#5C6662]">
                    Optional for static hosting: paste a deployed Apps Script
                    Web App URL so visitors can submit inquiries into your Sheet
                    without signing into Google.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={sheetsConfig.appsScriptWebhookUrl}
                      onChange={(e) =>
                        handleUpdateSheetsConfig({
                          ...sheetsConfig,
                          appsScriptWebhookUrl: e.target.value.trim(),
                        })
                      }
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="flex-1 rounded-lg border border-[#D8DBD4] bg-white px-3 py-1.5 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(
                          DEFAULT_APPS_SCRIPT_CODE
                        );
                        setCopiedAppsScript(true);
                        setTimeout(() => setCopiedAppsScript(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3 py-1.5 text-xs font-medium text-[#121716] hover:bg-[#ECEEE9] cursor-pointer whitespace-nowrap"
                    >
                      {copiedAppsScript ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0E5A4A]" />
                          <span>Script Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Apps Script</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </footer>

      {/* THEME-MATCHED FLOATING WHATSAPP ACTION */}
      <FloatingWhatsAppWidget
        shortlistCodes={shortlistedTracks.map((t) => t.code)}
      />

      {/* MODALS & DRAWERS */}
      <TrackDetailModal
        track={selectedTrack}
        isShortlisted={
          selectedTrack ? shortlistIds.includes(selectedTrack.id) : false
        }
        onToggleShortlist={toggleShortlist}
        onClose={() => setSelectedTrack(null)}
        onBookTrack={handleBookTrack}
      />

      <ShortlistDrawer
        open={shortlistOpen}
        tracks={shortlistedTracks}
        onClose={() => setShortlistOpen(false)}
        onRemoveTrack={toggleShortlist}
        onProceedToForm={scrollToConsultation}
      />

      <ConfirmActionModal
        open={confirmSyncOpen}
        title="Update Google Sheet Catalogue?"
        description={`This will overwrite the "${sheetsConfig.catalogueTab}" tab in "${
          sheetsConfig.spreadsheetTitle || sheetsConfig.spreadsheetId
        }" with the current ${tracks.length} OnPath course tracks.`}
        confirmLabel="Confirm Sync"
        onConfirm={() => void handleConfirmedSyncCatalogue()}
        onCancel={() => setConfirmSyncOpen(false)}
      />
    </div>
  );
}

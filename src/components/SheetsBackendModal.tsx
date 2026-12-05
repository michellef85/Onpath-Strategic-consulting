import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Copy,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  LogOut,
  Plus,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { CourseTrack, TrackCategory } from '../data/catalogData';
import {
  DEFAULT_APPS_SCRIPT_CODE,
  SheetInquiryRow,
  SheetsBackendConfig,
  createOnPathSpreadsheet,
  extractSpreadsheetId,
  fetchInquiriesFromSheet,
  fetchPublicSheetTracks,
  fetchTracksFromSheet,
  inspectSpreadsheet,
  syncTracksToSheet,
} from '../services/sheetsBackend';
import { ConfirmActionModal } from './ConfirmActionModal';

interface SheetsBackendModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  accessToken: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  config: SheetsBackendConfig;
  onUpdateConfig: (next: SheetsBackendConfig) => void;
  tracks: CourseTrack[];
  onReplaceTracks: (tracks: CourseTrack[]) => void;
  inquiries: SheetInquiryRow[];
  onSetInquiries: (rows: SheetInquiryRow[]) => void;
}

export const SheetsBackendModal: React.FC<SheetsBackendModalProps> = ({
  open,
  onClose,
  user,
  accessToken,
  onSignIn,
  onSignOut,
  config,
  onUpdateConfig,
  tracks,
  onReplaceTracks,
  inquiries,
  onSetInquiries,
}) => {
  const [activeTab, setActiveTab] = useState<'oauth' | 'portable' | 'inquiries'>(
    'oauth'
  );
  const [sheetInput, setSheetInput] = useState(config.spreadsheetId);
  const [availableTabs, setAvailableTabs] = useState<string[]>([]);
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  // Explicit confirmation dialog state for mutating Sheet operations
  const [confirmPushOpen, setConfirmPushOpen] = useState(false);
  const [pendingTracksToPush, setPendingTracksToPush] =
    useState<CourseTrack[]>(tracks);

  // Add new course track form
  const [showAddTrack, setShowAddTrack] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] =
    useState<Exclude<TrackCategory, 'all'>>('applied-ai');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newFormat, setNewFormat] = useState('90-min Live Lab');
  const [newMetric, setNewMetric] = useState('');

  if (!open) return null;

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusyMessage(label);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await fn();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Google Sheets operation failed.'
      );
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCreateSheet = () =>
    runAction('Creating OnPath Google Sheet…', async () => {
      if (!accessToken) throw new Error('Please sign in with Google first.');
      const res = await createOnPathSpreadsheet(accessToken, tracks);
      setSheetInput(res.spreadsheetId);
      setAvailableTabs([res.catalogueTab, res.inquiriesTab]);
      onUpdateConfig({
        ...config,
        spreadsheetId: res.spreadsheetId,
        spreadsheetTitle: res.spreadsheetTitle,
        catalogueTab: res.catalogueTab,
        inquiriesTab: res.inquiriesTab,
      });
      setStatusMsg(
        `Created "${res.spreadsheetTitle}" and seeded ${tracks.length} tracks.`
      );
    });

  const handleConnectAndInspect = () =>
    runAction('Inspecting spreadsheet tabs…', async () => {
      if (!accessToken) throw new Error('Please sign in with Google first.');
      const id = extractSpreadsheetId(sheetInput);
      if (!id) throw new Error('Enter a valid Google Sheets URL or ID.');
      const meta = await inspectSpreadsheet(accessToken, id);
      setAvailableTabs(meta.sheetNames);
      const catTab = meta.sheetNames.includes(config.catalogueTab)
        ? config.catalogueTab
        : meta.sheetNames[0] || 'Catalogue';
      const inqTab = meta.sheetNames.includes(config.inquiriesTab)
        ? config.inquiriesTab
        : meta.sheetNames.includes('Inquiries')
          ? 'Inquiries'
          : meta.sheetNames[0] || 'Inquiries';

      onUpdateConfig({
        ...config,
        spreadsheetId: id,
        spreadsheetTitle: meta.title,
        catalogueTab: catTab,
        inquiriesTab: inqTab,
      });
      setStatusMsg(
        `Connected "${meta.title}" (${meta.sheetNames.length} tab${
          meta.sheetNames.length === 1 ? '' : 's'
        } detected).`
      );
    });

  const handleLoadFromSheet = () =>
    runAction('Loading course tracks from Google Sheets…', async () => {
      if (!accessToken) throw new Error('Please sign in with Google first.');
      const id = extractSpreadsheetId(sheetInput || config.spreadsheetId);
      if (!id) throw new Error('Connect or create a spreadsheet first.');
      const loaded = await fetchTracksFromSheet(
        accessToken,
        id,
        config.catalogueTab
      );
      if (loaded.length === 0) {
        throw new Error(
          `No course tracks found in tab "${config.catalogueTab}". Push current catalogue first or select another tab.`
        );
      }
      onReplaceTracks(loaded);
      setStatusMsg(
        `Loaded ${loaded.length} course track${loaded.length === 1 ? '' : 's'} from "${config.catalogueTab}".`
      );
    });

  const handleLoadInquiries = () =>
    runAction('Reading inquiries from Google Sheets…', async () => {
      if (!accessToken) throw new Error('Please sign in with Google first.');
      const id = extractSpreadsheetId(sheetInput || config.spreadsheetId);
      if (!id) throw new Error('Connect or create a spreadsheet first.');
      const rows = await fetchInquiriesFromSheet(
        accessToken,
        id,
        config.inquiriesTab
      );
      onSetInquiries(rows);
      setStatusMsg(
        `Loaded ${rows.length} inquiry record${rows.length === 1 ? '' : 's'} from "${config.inquiriesTab}".`
      );
    });

  const requestConfirmPush = (tracksList: CourseTrack[]) => {
    setPendingTracksToPush(tracksList);
    setConfirmPushOpen(true);
  };

  const executeConfirmedPush = () => {
    setConfirmPushOpen(false);
    void runAction('Syncing catalogue to Google Sheets…', async () => {
      if (!accessToken) throw new Error('Please sign in with Google first.');
      const id = extractSpreadsheetId(sheetInput || config.spreadsheetId);
      if (!id) throw new Error('Connect or create a spreadsheet first.');
      await syncTracksToSheet(
        accessToken,
        id,
        config.catalogueTab,
        pendingTracksToPush
      );
      setStatusMsg(
        `Synced ${pendingTracksToPush.length} tracks to "${config.catalogueTab}".`
      );
    });
  };

  const handleTestPublicRead = () =>
    runAction('Testing cross-host public Google Sheet read…', async () => {
      const id = extractSpreadsheetId(config.spreadsheetId || sheetInput);
      if (!id) throw new Error('Enter a Google Sheet ID or URL first.');
      const loaded = await fetchPublicSheetTracks(id, config.catalogueTab);
      if (loaded.length > 0) {
        onReplaceTracks(loaded);
      }
      onUpdateConfig({
        ...config,
        spreadsheetId: id,
        publicReadEnabled: true,
      });
      setStatusMsg(
        `Public Sheet read verified (${loaded.length} tracks loaded without login). Works on any static host.`
      );
    });

  const handleAddTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newTitle.trim()) return;
    const created: CourseTrack = {
      id: newCode.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      code: newCode.trim().toUpperCase(),
      trackLabel: `Custom Track · ${newCategory}`,
      category: newCategory,
      title: newTitle.trim(),
      subtitle:
        newSubtitle.trim() ||
        'Tailored enterprise enablement sprint co-designed with your leadership.',
      visualType: 'cvm-orbital',
      labFormat: newFormat.trim() || '90-min Live Lab',
      maxParticipants: 'Up to 10 participants',
      sprintWindow: '7–10 Business Days',
      licenseType: 'Perpetual Internal License',
      headlineMetric: newMetric.trim() || 'Measurable operational lift',
      whenRecommended:
        'Recommended when internal bottlenecks require a focused 7–10 day enablement sprint.',
      howWeEnable:
        'Diagnose workflows, co-design custom playbooks, and embed via a Live Implementation Lab.',
      deliverables: [
        'Operational diagnostic & workflow audit',
        'Custom co-created playbook & templates',
        'Live Implementation Lab & recorded handover',
      ],
      outcomes: [
        newMetric.trim() || 'Faster execution and standardized team capability',
      ],
      diagnosticChallenge: newTitle.trim(),
    };
    const nextTracks = [...tracks, created];
    onReplaceTracks(nextTracks);
    setNewCode('');
    setNewTitle('');
    setNewSubtitle('');
    setNewMetric('');
    setShowAddTrack(false);

    if (accessToken && config.spreadsheetId) {
      requestConfirmPush(nextTracks);
    } else {
      setStatusMsg(
        `Added ${created.code} locally. Sign in and sync to persist it to Google Sheets.`
      );
    }
  };

  const handleCopyScript = async () => {
    await navigator.clipboard.writeText(DEFAULT_APPS_SCRIPT_CODE);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheets-backend-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#D8DBD4] bg-[#F6F6F3] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E2E4DF] bg-white px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0E5A4A]/10 text-[#0E5A4A]">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h2
                  id="sheets-backend-title"
                  className="font-display text-lg font-semibold text-[#121716]"
                >
                  Google Sheets Backend & Portable Hosting
                </h2>
                <p className="text-xs text-[#5C6662]">
                  Manage live course tracks and consultation leads directly in
                  Google Sheets
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Google Sheets settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8DBD4] bg-white text-[#37403D] hover:bg-[#ECEEE9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Auth & Mode Bar */}
          <div className="border-b border-[#E2E4DF] bg-[#ECEEE9]/70 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('oauth')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'oauth'
                    ? 'bg-[#121716] text-white'
                    : 'bg-white text-[#4A5350] border border-[#D8DBD4] hover:text-[#121716]'
                }`}
              >
                Google Sheets Sync
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('portable')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'portable'
                    ? 'bg-[#121716] text-white'
                    : 'bg-white text-[#4A5350] border border-[#D8DBD4] hover:text-[#121716]'
                }`}
              >
                Host Anywhere Setup
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'inquiries'
                    ? 'bg-[#121716] text-white'
                    : 'bg-white text-[#4A5350] border border-[#D8DBD4] hover:text-[#121716]'
                }`}
              >
                Leads Log ({inquiries.length})
              </button>
            </div>

            <div>
              {user && accessToken ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#37403D] truncate max-w-[200px]">
                    {user.email || user.displayName}
                  </span>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3 py-1.5 text-xs font-medium text-[#37403D] hover:bg-[#F6F6F3] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                /* Official Google Sign-In Button Style */
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-2.5 rounded-md border border-[#747775] bg-white px-3.5 py-1.5 text-sm font-medium text-[#1f1f1f] shadow-xs hover:bg-[#f8f9fa] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="w-4 h-4 shrink-0"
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
                  <span>Sign in with Google</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Feedback Alerts */}
            {busyMessage && (
              <div className="rounded-lg border border-[#0E5A4A]/30 bg-[#0E5A4A]/5 px-4 py-3 text-sm text-[#0E5A4A] flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                <span>{busyMessage}</span>
              </div>
            )}
            {errorMsg && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            {/* TAB 1: OAUTH SHEETS SYNC */}
            {activeTab === 'oauth' && (
              <div className="space-y-5">
                {!accessToken && (
                  <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[#121716]">
                        Connect Your Google Account
                      </h3>
                      <p className="mt-1 text-xs text-[#5C6662] leading-relaxed max-w-xl">
                        Sign in with Google to create a new OnPath Catalogue
                        spreadsheet in one click, sync course tracks, and view
                        consultation inquiries directly from Google Sheets.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onSignIn()}
                      className="rounded-lg bg-[#0E5A4A] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A4639] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Sign in with Google
                    </button>
                  </div>
                )}

                <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#121716]">
                        Spreadsheet Connection
                      </h3>
                      <p className="text-xs text-[#5C6662]">
                        {config.spreadsheetTitle
                          ? `Connected: ${config.spreadsheetTitle}`
                          : 'Create a new OnPath Sheet or paste an existing Google Sheets URL'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!accessToken || Boolean(busyMessage)}
                        onClick={handleCreateSheet}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E5A4A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0A4639] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create New Catalogue Sheet</span>
                      </button>

                      {config.spreadsheetId && (
                        <a
                          href={`https://docs.google.com/spreadsheets/d/${config.spreadsheetId}/edit`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3 py-2 text-xs font-medium text-[#121716] hover:bg-[#F6F6F3] whitespace-nowrap"
                        >
                          <span>Open Sheet</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={sheetInput}
                      onChange={(e) => setSheetInput(e.target.value)}
                      placeholder="Paste Google Sheets URL or Spreadsheet ID..."
                      className="flex-1 rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3.5 py-2 text-sm text-[#121716] placeholder:text-[#7A837F] focus:border-[#0E5A4A] focus:bg-white focus:outline-none font-mono"
                    />
                    <button
                      type="button"
                      disabled={!accessToken || Boolean(busyMessage)}
                      onClick={handleConnectAndInspect}
                      className="rounded-lg border border-[#D8DBD4] bg-white px-4 py-2 text-xs font-medium text-[#121716] hover:bg-[#ECEEE9] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      Inspect Tabs
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-medium text-[#4A5350] mb-1">
                        Catalogue Tab Name
                      </label>
                      {availableTabs.length > 0 ? (
                        <select
                          value={config.catalogueTab}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...config,
                              catalogueTab: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#D8DBD4] bg-white px-3 py-2 text-xs text-[#121716]"
                        >
                          {availableTabs.map((tab) => (
                            <option key={tab} value={tab}>
                              {tab}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={config.catalogueTab}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...config,
                              catalogueTab: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#D8DBD4] bg-white px-3 py-2 text-xs text-[#121716]"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#4A5350] mb-1">
                        Inquiries Tab Name
                      </label>
                      {availableTabs.length > 0 ? (
                        <select
                          value={config.inquiriesTab}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...config,
                              inquiriesTab: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#D8DBD4] bg-white px-3 py-2 text-xs text-[#121716]"
                        >
                          {availableTabs.map((tab) => (
                            <option key={tab} value={tab}>
                              {tab}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={config.inquiriesTab}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...config,
                              inquiriesTab: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#D8DBD4] bg-white px-3 py-2 text-xs text-[#121716]"
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#ECEEE9]">
                    <button
                      type="button"
                      disabled={!accessToken || Boolean(busyMessage)}
                      onClick={handleLoadFromSheet}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3.5 py-2 text-xs font-medium text-[#121716] hover:bg-[#ECEEE9] disabled:opacity-45 cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>Load Tracks from Sheet</span>
                    </button>

                    <button
                      type="button"
                      disabled={!accessToken || Boolean(busyMessage)}
                      onClick={() => requestConfirmPush(tracks)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#121716] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#232C2A] disabled:opacity-45 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Push Catalogue to Sheet ({tracks.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAddTrack((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E5A4A]/30 bg-[#0E5A4A]/5 px-3.5 py-2 text-xs font-medium text-[#0E5A4A] hover:bg-[#0E5A4A]/10 cursor-pointer ml-auto"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Course Track</span>
                    </button>
                  </div>
                </div>

                {/* Add Course Track Form */}
                {showAddTrack && (
                  <form
                    onSubmit={handleAddTrack}
                    className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-4"
                  >
                    <h4 className="text-sm font-semibold text-[#121716]">
                      Add New Track to Catalogue
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-[#5C6662] mb-1">
                          Track Code *
                        </label>
                        <input
                          required
                          value={newCode}
                          onChange={(e) => setNewCode(e.target.value)}
                          placeholder="e.g. AI-202"
                          className="w-full rounded-lg border border-[#D8DBD4] px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-[#5C6662] mb-1">
                          Course Title *
                        </label>
                        <input
                          required
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="e.g. Executive AI Governance & Automation"
                          className="w-full rounded-lg border border-[#D8DBD4] px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-[#5C6662] mb-1">
                          Category
                        </label>
                        <select
                          value={newCategory}
                          onChange={(e) =>
                            setNewCategory(
                              e.target.value as Exclude<TrackCategory, 'all'>
                            )
                          }
                          className="w-full rounded-lg border border-[#D8DBD4] px-3 py-2 text-xs"
                        >
                          <option value="applied-ai">Applied AI</option>
                          <option value="commercial">
                            Commercial & Retention
                          </option>
                          <option value="operations-data">
                            Operations & BI
                          </option>
                          <option value="leadership">Leadership</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#5C6662] mb-1">
                          Lab Format
                        </label>
                        <input
                          value={newFormat}
                          onChange={(e) => setNewFormat(e.target.value)}
                          className="w-full rounded-lg border border-[#D8DBD4] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#5C6662] mb-1">
                          Key Outcome Metric
                        </label>
                        <input
                          value={newMetric}
                          onChange={(e) => setNewMetric(e.target.value)}
                          placeholder="e.g. 40% faster reporting"
                          className="w-full rounded-lg border border-[#D8DBD4] px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-[#5C6662] mb-1">
                        Concise Summary
                      </label>
                      <input
                        value={newSubtitle}
                        onChange={(e) => setNewSubtitle(e.target.value)}
                        placeholder="One-line outcome summary for catalogue card"
                        className="w-full rounded-lg border border-[#D8DBD4] px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddTrack(false)}
                        className="rounded-lg border border-[#D8DBD4] px-3.5 py-1.5 text-xs font-medium text-[#4A5350] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0E5A4A] px-4 py-1.5 text-xs font-medium text-white cursor-pointer"
                      >
                        Add Track
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB 2: PORTABLE HOST ANYWHERE SETUP */}
            {activeTab === 'portable' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-[#0E5A4A] mt-0.5 shrink-0" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#121716]">
                        Cross-Platform Static Hosting Support
                      </h3>
                      <p className="mt-1 text-xs text-[#5C6662] leading-relaxed">
                        Because all Google Sheets API calls run directly from
                        the browser or via Google Apps Script, this brochure
                        works identically on AI Studio, Vercel, Netlify, GitHub
                        Pages, Cloudflare Pages, or Cloud Run.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="rounded-lg border border-[#E2E4DF] bg-[#F6F6F3] p-4 space-y-2.5">
                      <div className="text-xs font-semibold text-[#121716]">
                        1. Public Catalogue Read (No Login Needed)
                      </div>
                      <p className="text-xs text-[#5C6662] leading-relaxed">
                        Share your Google Sheet as{' '}
                        <span className="font-medium text-[#121716]">
                          Anyone with link can view
                        </span>{' '}
                        to let public visitors read live track updates anywhere.
                      </p>
                      <input
                        type="text"
                        value={config.spreadsheetId}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...config,
                            spreadsheetId: extractSpreadsheetId(e.target.value),
                          })
                        }
                        placeholder="Public Spreadsheet ID"
                        className="w-full rounded-lg border border-[#D8DBD4] bg-white px-3 py-2 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleTestPublicRead}
                        className="rounded-lg bg-[#121716] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#232C2A] cursor-pointer"
                      >
                        Verify & Enable Public Read
                      </button>
                    </div>

                    <div className="rounded-lg border border-[#E2E4DF] bg-[#F6F6F3] p-4 space-y-2.5">
                      <div className="text-xs font-semibold text-[#121716]">
                        2. Public Inquiry Webhook (Apps Script)
                      </div>
                      <p className="text-xs text-[#5C6662] leading-relaxed">
                        Paste a deployed Google Apps Script Web App URL so
                        prospective clients can submit inquiries into your
                        Google Sheet without signing into Google.
                      </p>
                      <input
                        type="url"
                        value={config.appsScriptWebhookUrl}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...config,
                            appsScriptWebhookUrl: e.target.value.trim(),
                          })
                        }
                        placeholder="https://script.google.com/macros/s/.../exec"
                        className="w-full rounded-lg border border-[#D8DBD4] bg-white px-3 py-2 text-xs font-mono"
                      />
                      <div className="text-[11px] text-[#5C6662]">
                        Optional build env vars:{' '}
                        <code className="font-mono text-[#0E5A4A]">
                          VITE_PUBLIC_SHEET_ID
                        </code>{' '}
                        and{' '}
                        <code className="font-mono text-[#0E5A4A]">
                          VITE_SHEETS_WEBHOOK_URL
                        </code>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-semibold text-[#121716]">
                        Google Apps Script Receiver (Extensions → Apps Script)
                      </h4>
                      <p className="text-[11px] text-[#5C6662]">
                        Paste inside your Google Sheet, deploy as Web App (Who
                        has access: Anyone), and paste the `/exec` URL above.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyScript()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-[#F6F6F3] px-3 py-1.5 text-xs font-medium text-[#121716] hover:bg-[#ECEEE9] cursor-pointer shrink-0"
                    >
                      {copiedScript ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0E5A4A]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Script</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg bg-[#121716] p-4 text-[11px] leading-relaxed text-[#E5E8E6] font-mono">
                    {DEFAULT_APPS_SCRIPT_CODE}
                  </pre>
                </div>
              </div>
            )}

            {/* TAB 3: INQUIRIES LOG */}
            {activeTab === 'inquiries' && (
              <div className="rounded-xl border border-[#DCDFD8] bg-white p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#121716]">
                      Consultation Leads & Inquiries
                    </h3>
                    <p className="text-xs text-[#5C6662]">
                      Synced with tab &ldquo;{config.inquiriesTab}&rdquo;
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!accessToken || Boolean(busyMessage)}
                    onClick={handleLoadInquiries}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DBD4] bg-white px-3.5 py-2 text-xs font-medium text-[#121716] hover:bg-[#ECEEE9] disabled:opacity-45 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh from Sheet</span>
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#D8DBD4] p-8 text-center text-xs text-[#5C6662]">
                    No consultation inquiries loaded yet. Submit the
                    consultation form below or refresh from your connected
                    Google Sheet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#E2E4DF] text-[#5C6662]">
                          <th className="py-2.5 pr-4 font-medium">Date</th>
                          <th className="py-2.5 pr-4 font-medium">Contact</th>
                          <th className="py-2.5 pr-4 font-medium">Company</th>
                          <th className="py-2.5 pr-4 font-medium">Tracks</th>
                          <th className="py-2.5 pr-4 font-medium">Mode</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEEE9]">
                        {inquiries.map((row, i) => (
                          <tr key={i} className="text-[#121716]">
                            <td className="py-2.5 pr-4 font-mono tabular-nums text-[#5C6662] whitespace-nowrap">
                              {row.timestamp.slice(0, 10)}
                            </td>
                            <td className="py-2.5 pr-4">
                              <div className="font-medium">{row.name}</div>
                              <div className="text-[#5C6662]">{row.email}</div>
                            </td>
                            <td className="py-2.5 pr-4">{row.company}</td>
                            <td className="py-2.5 pr-4 font-mono text-[#0E5A4A]">
                              {row.selectedTracks || 'General Diagnostic'}
                            </td>
                            <td className="py-2.5 pr-4">{row.deliveryMode}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmActionModal
        open={confirmPushOpen}
        title="Overwrite Google Sheet Catalogue?"
        description={`This will replace rows in the "${config.catalogueTab}" tab of "${
          config.spreadsheetTitle || config.spreadsheetId
        }" with ${pendingTracksToPush.length} course tracks.`}
        confirmLabel="Confirm Sync to Sheet"
        onConfirm={executeConfirmedPush}
        onCancel={() => setConfirmPushOpen(false)}
      />
    </>
  );
};

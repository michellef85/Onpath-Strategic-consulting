import { COURSE_TRACKS, CourseTrack, TrackCategory } from '../data/catalogData';

export interface SheetInquiryRow {
  timestamp: string;
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  selectedTracks: string;
  teamSize: string;
  deliveryMode: string;
  notes: string;
  source: string;
}

export interface SheetsBackendConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  catalogueTab: string;
  inquiriesTab: string;
  appsScriptWebhookUrl: string;
  publicReadEnabled: boolean;
}

const STORAGE_KEY = 'onpath_sheets_backend_config_v1';

export const DEFAULT_APPS_SCRIPT_CODE = `// Deploy as Web App (Execute as: Me, Who has access: Anyone)
// Works with any static host (Vercel, Netlify, GitHub Pages, Cloud Run)
function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Inquiries') || ss.insertSheet('Inquiries');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp', 'Name', 'Company', 'Email', 'WhatsApp',
      'Selected Tracks', 'Team Size', 'Delivery Mode', 'Notes', 'Source'
    ]);
  }
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.name || '',
    data.company || '',
    data.email || '',
    data.whatsapp || '',
    data.selectedTracks || '',
    data.teamSize || '',
    data.deliveryMode || '',
    data.notes || '',
    data.source || 'Web Catalogue'
  ]);
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export const DEFAULT_SHEET_ID =
  '18FY7xRXnr9QTPABvIPTQCnyVe5z0vIiaNnyaJM1twsI';

export function getInitialSheetsConfig(): SheetsBackendConfig {
  const envSheetId =
    (import.meta.env.VITE_PUBLIC_SHEET_ID as string | undefined) ||
    DEFAULT_SHEET_ID;
  const envWebhook =
    (import.meta.env.VITE_SHEETS_WEBHOOK_URL as string | undefined) || '';

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SheetsBackendConfig>;
      return {
        spreadsheetId: parsed.spreadsheetId || envSheetId,
        spreadsheetTitle:
          parsed.spreadsheetTitle ||
          'OnPath Strategic Enablement Catalogue & Inquiries',
        catalogueTab: parsed.catalogueTab || 'Catalogue',
        inquiriesTab: parsed.inquiriesTab || 'Inquiries',
        appsScriptWebhookUrl: parsed.appsScriptWebhookUrl || envWebhook,
        publicReadEnabled: Boolean(
          parsed.publicReadEnabled ?? Boolean(envSheetId)
        ),
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    spreadsheetId: envSheetId,
    spreadsheetTitle: 'OnPath Strategic Enablement Catalogue & Inquiries',
    catalogueTab: 'Catalogue',
    inquiriesTab: 'Inquiries',
    appsScriptWebhookUrl: envWebhook,
    publicReadEnabled: Boolean(envSheetId),
  };
}

export function saveSheetsConfig(config: SheetsBackendConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage write errors
  }
}

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
}

const CATALOGUE_HEADERS = [
  'Code',
  'Track Label',
  'Category',
  'Title',
  'Subtitle',
  'Lab Format',
  'Max Participants',
  'Sprint Window',
  'License Type',
  'Headline Metric',
  'When Recommended',
  'How We Enable',
  'Deliverables',
  'Outcomes',
  'Diagnostic Challenge',
  'Image URL',
];

const INQUIRY_HEADERS = [
  'Timestamp',
  'Name',
  'Company',
  'Email',
  'WhatsApp',
  'Selected Tracks',
  'Team Size',
  'Delivery Mode',
  'Notes',
  'Source',
];

function trackToRow(track: CourseTrack): string[] {
  return [
    track.code,
    track.trackLabel,
    track.category,
    track.title,
    track.subtitle,
    track.labFormat,
    track.maxParticipants,
    track.sprintWindow,
    track.licenseType,
    track.headlineMetric,
    track.whenRecommended,
    track.howWeEnable,
    track.deliverables.join(' | '),
    track.outcomes.join(' | '),
    track.diagnosticChallenge,
    track.imageUrl || '',
  ];
}

function rowToTrack(row: string[], index: number): CourseTrack | null {
  const code = (row[0] || '').trim();
  const title = (row[3] || '').trim();
  if (!code || !title || code.toLowerCase() === 'code') return null;

  const validCategory = (val: string): Exclude<TrackCategory, 'all'> => {
    const normalized = val.trim().toLowerCase();
    if (
      normalized === 'applied-ai' ||
      normalized === 'commercial' ||
      normalized === 'operations-data' ||
      normalized === 'leadership'
    ) {
      return normalized;
    }
    if (code.startsWith('AI')) return 'applied-ai';
    if (code.startsWith('SLS') || code.startsWith('CVM')) return 'commercial';
    if (code.startsWith('OPS') || code.startsWith('DAT'))
      return 'operations-data';
    return 'leadership';
  };

  const splitList = (val?: string): string[] =>
    (val || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

  const imageUrl = (row[15] || '').trim();
  const baseMatch = COURSE_TRACKS.find(
    (t) => t.code.toUpperCase() === code.toUpperCase()
  );

  return {
    id: code.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `track-${index}`,
    code,
    trackLabel: row[1] || baseMatch?.trackLabel || 'OnPath Enablement Track',
    category: validCategory(row[2] || ''),
    title,
    subtitle: row[4] || baseMatch?.subtitle || '',
    labFormat: row[5] || baseMatch?.labFormat || '60–90 min Live Lab',
    maxParticipants:
      row[6] || baseMatch?.maxParticipants || 'Up to 10 participants',
    sprintWindow: row[7] || baseMatch?.sprintWindow || 'Short Project Sprint',
    licenseType:
      row[8] || baseMatch?.licenseType || 'Perpetual Internal License',
    headlineMetric:
      row[9] || baseMatch?.headlineMetric || 'Tailored enterprise outcome',
    audience:
      baseMatch?.audience ||
      'Leadership, operational leads, and functional execution teams.',
    diagnosticInputs:
      baseMatch?.diagnosticInputs ||
      'Existing team workflows, templates, and operational trackers.',
    whenRecommended: row[10] || baseMatch?.whenRecommended || '',
    howWeEnable: row[11] || baseMatch?.howWeEnable || '',
    deliverables:
      splitList(row[12]).length > 0
        ? splitList(row[12])
        : baseMatch?.deliverables || [],
    outcomes:
      splitList(row[13]).length > 0
        ? splitList(row[13])
        : baseMatch?.outcomes || [],
    curriculumModules: baseMatch?.curriculumModules || [
      {
        moduleCode: 'M1',
        duration: '30 min',
        title: 'Workflow Diagnostic & Asset Alignment',
        focus: 'Reviewing real operational inputs and custom playbooks.',
      },
      {
        moduleCode: 'M2',
        duration: '45 min',
        title: 'Hands-On Live Implementation Lab',
        focus: 'Applying co-created tools directly to live scenarios.',
      },
    ],
    sprintTimeline: baseMatch?.sprintTimeline || [
      {
        phase: 'Stage 1 · Discovery',
        activity: 'Diagnostic review of workflows and team friction points.',
      },
      {
        phase: 'Stage 2 · Co-Design',
        activity: 'Co-design of custom SOPs, playbooks, and templates.',
      },
      {
        phase: 'Stage 3 · Live Lab',
        activity: 'Facilitated Live Implementation Lab with your team.',
      },
      {
        phase: 'Stage 4 · Handover',
        activity: 'Editable asset handover and refinement pass.',
      },
    ],
    diagnosticChallenge:
      row[14] || baseMatch?.diagnosticChallenge || title,
    imageUrl: imageUrl || baseMatch?.imageUrl || undefined,
    visualType:
      code === 'CVM-401' && !imageUrl
        ? 'cvm-orbital'
        : imageUrl || baseMatch?.imageUrl
          ? 'image'
          : 'cvm-orbital',
  };
}

async function sheetsFetch(
  url: string,
  accessToken: string,
  init?: RequestInit
) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data?.error?.message || `Google Sheets API error (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export async function inspectSpreadsheet(
  accessToken: string,
  spreadsheetId: string
): Promise<{ title: string; sheetNames: string[] }> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const data = await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}?fields=properties.title,sheets.properties.title`,
    accessToken
  );
  const title = data?.properties?.title || 'Connected Spreadsheet';
  const sheetNames: string[] = (data?.sheets || [])
    .map((s: { properties?: { title?: string } }) => s?.properties?.title)
    .filter(Boolean);
  return { title, sheetNames };
}

export async function createOnPathSpreadsheet(
  accessToken: string,
  initialTracks: CourseTrack[]
): Promise<{
  spreadsheetId: string;
  spreadsheetTitle: string;
  catalogueTab: string;
  inquiriesTab: string;
  spreadsheetUrl: string;
}> {
  const title = 'OnPath Strategic Enablement Catalogue & Inquiries';
  const created = await sheetsFetch(
    'https://sheets.googleapis.com/v4/spreadsheets',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        properties: { title },
        sheets: [
          {
            properties: {
              title: 'Catalogue',
              gridProperties: { frozenRowCount: 1 },
            },
          },
          {
            properties: {
              title: 'Inquiries',
              gridProperties: { frozenRowCount: 1 },
            },
          },
        ],
      }),
    }
  );

  const spreadsheetId = created.spreadsheetId as string;
  const spreadsheetUrl =
    (created.spreadsheetUrl as string) ||
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // Seed Catalogue & Inquiries headers
  await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: `'Catalogue'!A1`,
            values: [CATALOGUE_HEADERS, ...initialTracks.map(trackToRow)],
          },
          {
            range: `'Inquiries'!A1`,
            values: [INQUIRY_HEADERS],
          },
        ],
      }),
    }
  );

  return {
    spreadsheetId,
    spreadsheetTitle: title,
    catalogueTab: 'Catalogue',
    inquiriesTab: 'Inquiries',
    spreadsheetUrl,
  };
}

export async function findOrCreateOnPathSpreadsheetInDrive(
  accessToken: string,
  initialTracks: CourseTrack[]
): Promise<{
  spreadsheetId: string;
  spreadsheetTitle: string;
  catalogueTab: string;
  inquiriesTab: string;
  spreadsheetUrl: string;
  createdNow: boolean;
}> {
  const targetName = 'OnPath Strategic Enablement Catalogue & Inquiries';
  const query = encodeURIComponent(
    `name='${targetName}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`
  );
  const driveRes = await sheetsFetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,webViewLink)&pageSize=5`,
    accessToken
  );

  const existing = (driveRes?.files || [])[0] as
    | { id?: string; name?: string; webViewLink?: string }
    | undefined;

  if (existing?.id) {
    const meta = await inspectSpreadsheet(accessToken, existing.id);
    const catalogueTab = meta.sheetNames.includes('Catalogue')
      ? 'Catalogue'
      : meta.sheetNames[0] || 'Catalogue';
    const inquiriesTab = meta.sheetNames.includes('Inquiries')
      ? 'Inquiries'
      : 'Inquiries';

    return {
      spreadsheetId: existing.id,
      spreadsheetTitle: existing.name || meta.title,
      catalogueTab,
      inquiriesTab,
      spreadsheetUrl:
        existing.webViewLink ||
        `https://docs.google.com/spreadsheets/d/${existing.id}/edit`,
      createdNow: false,
    };
  }

  const created = await createOnPathSpreadsheet(accessToken, initialTracks);
  return {
    ...created,
    createdNow: true,
  };
}

export async function fetchTracksFromSheet(
  accessToken: string,
  spreadsheetId: string,
  tabName: string
): Promise<CourseTrack[]> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const range = encodeURIComponent(`'${tabName}'!A1:P100`);
  const data = await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${range}`,
    accessToken
  );
  const rows: string[][] = data?.values || [];
  if (rows.length <= 1) return [];
  return rows
    .slice(1)
    .map((r, idx) => rowToTrack(r, idx))
    .filter((t): t is CourseTrack => t !== null);
}

export async function syncTracksToSheet(
  accessToken: string,
  spreadsheetId: string,
  tabName: string,
  tracks: CourseTrack[]
): Promise<void> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const clearRange = encodeURIComponent(`'${tabName}'!A1:P200`);
  await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${clearRange}:clear`,
    accessToken,
    { method: 'POST', body: JSON.stringify({}) }
  );

  const writeRange = encodeURIComponent(`'${tabName}'!A1`);
  await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${writeRange}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({
        values: [CATALOGUE_HEADERS, ...tracks.map(trackToRow)],
      }),
    }
  );
}

export async function ensureTabExists(
  accessToken: string,
  spreadsheetId: string,
  tabName: string,
  headers: string[]
): Promise<void> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const meta = await inspectSpreadsheet(accessToken, cleanId);
  if (!meta.sheetNames.includes(tabName)) {
    await sheetsFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        cleanId
      )}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          requests: [
            {
              addSheet: {
                properties: {
                  title: tabName,
                  gridProperties: { frozenRowCount: 1 },
                },
              },
            },
          ],
        }),
      }
    );
    const writeRange = encodeURIComponent(`'${tabName}'!A1`);
    await sheetsFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        cleanId
      )}/values/${writeRange}?valueInputOption=USER_ENTERED`,
      accessToken,
      {
        method: 'PUT',
        body: JSON.stringify({ values: [headers] }),
      }
    );
  }
}

export async function appendInquiryToSheet(
  accessToken: string,
  spreadsheetId: string,
  tabName: string,
  inquiry: SheetInquiryRow
): Promise<void> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  await ensureTabExists(accessToken, cleanId, tabName, INQUIRY_HEADERS);
  const range = encodeURIComponent(`'${tabName}'!A1`);
  await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: [
          [
            inquiry.timestamp,
            inquiry.name,
            inquiry.company,
            inquiry.email,
            inquiry.whatsapp,
            inquiry.selectedTracks,
            inquiry.teamSize,
            inquiry.deliveryMode,
            inquiry.notes,
            inquiry.source,
          ],
        ],
      }),
    }
  );
}

export async function fetchInquiriesFromSheet(
  accessToken: string,
  spreadsheetId: string,
  tabName: string
): Promise<SheetInquiryRow[]> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const meta = await inspectSpreadsheet(accessToken, cleanId);
  if (!meta.sheetNames.includes(tabName)) return [];
  const range = encodeURIComponent(`'${tabName}'!A1:J100`);
  const data = await sheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${range}`,
    accessToken
  );
  const rows: string[][] = data?.values || [];
  if (rows.length <= 1) return [];
  return rows
    .slice(1)
    .reverse()
    .map((r) => ({
      timestamp: r[0] || '',
      name: r[1] || '',
      company: r[2] || '',
      email: r[3] || '',
      whatsapp: r[4] || '',
      selectedTracks: r[5] || '',
      teamSize: r[6] || '',
      deliveryMode: r[7] || '',
      notes: r[8] || '',
      source: r[9] || '',
    }));
}

/**
 * Cross-host public Google Sheet reader via Google Visualization JSON endpoint.
 * Allows any static host (Vercel, Netlify, GitHub Pages, Cloud Run) to display live
 * Google Sheet rows when the spreadsheet is shared as "Anyone with the link can view".
 */
export async function fetchPublicSheetTracks(
  spreadsheetId: string,
  sheetName = 'Catalogue'
): Promise<CourseTrack[]> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  if (!cleanId) return [];
  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
    cleanId
  )}/gviz/tq?tqx=out:json&headers=1&sheet=${encodeURIComponent(sheetName)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(
      'Unable to read public sheet. Ensure the Google Sheet is shared as "Anyone with link can view".'
    );
  }
  const text = await res.text();
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?/);
  if (!match || !match[1]) {
    throw new Error('Unexpected response format from public Google Sheet.');
  }
  const payload = JSON.parse(match[1]);
  const tableRows = payload?.table?.rows || [];
  const rows: string[][] = tableRows.map(
    (r: { c?: Array<{ v?: unknown } | null> }) =>
      (r.c || []).map((cell) => (cell?.v != null ? String(cell.v) : ''))
  );
  return rows
    .map((r, idx) => rowToTrack(r, idx))
    .filter((t): t is CourseTrack => t !== null);
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/**
 * Reads the attached Google Drive sheet snapshot saved in public assets as a fallback
 * when the live Google Sheet is private or offline.
 */
export async function fetchAttachedSheetSnapshotTracks(): Promise<
  CourseTrack[]
> {
  const res = await fetch(
    '/assets/aistudio/OnPath_Strategic_Enablement_Catalogue___Inquiries_c6b897a1'
  );
  if (!res.ok) return [];
  const csvText = await res.text();
  const rows = parseCsvRows(csvText);
  if (rows.length <= 1) return [];
  return rows
    .slice(1)
    .map((r, idx) => rowToTrack(r, idx))
    .filter((t): t is CourseTrack => t !== null);
}

/**
 * Cross-host Apps Script Web App submission (works on any static platform without OAuth).
 */
export async function submitInquiryViaWebhook(
  webhookUrl: string,
  inquiry: SheetInquiryRow
): Promise<void> {
  await fetch(webhookUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(inquiry),
  });
}

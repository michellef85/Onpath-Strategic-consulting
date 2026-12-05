import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';

const PORT = Number(process.env.PORT || 3000);
const WHATSAPP_NUMBER = '971501288593';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const INQUIRIES_CSV_PATH = path.resolve(DATA_DIR, 'inquiries.csv');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

if (!INQUIRIES_CSV_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid inquiry storage path');
}

const CSV_HEADER =
  'Timestamp,Name,Company,Email,WhatsApp,Selected Tracks,Team Size,Delivery Mode,Notes,Source\n';

function sanitizeCsvCell(value: string): string {
  const normalized = value.replace(/[\r\n]+/g, ' ').trim();
  const safe = /^[=+\-@\t]/.test(normalized) ? `'${normalized}` : normalized;
  return `"${safe.replace(/"/g, '""')}"`;
}

function cleanField(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isAllowedAppsScriptUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'script.google.com' || host === 'script.googleusercontent.com'
    );
  } catch {
    return false;
  }
}

async function appendInquiryToCsv(row: {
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
}): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  let needsHeader = false;
  try {
    await fs.access(INQUIRIES_CSV_PATH);
  } catch {
    needsHeader = true;
  }

  const line =
    [
      row.timestamp,
      row.name,
      row.company,
      row.email,
      row.whatsapp,
      row.selectedTracks,
      row.teamSize,
      row.deliveryMode,
      row.notes,
      row.source,
    ]
      .map(sanitizeCsvCell)
      .join(',') + '\n';

  if (needsHeader) {
    await fs.writeFile(INQUIRIES_CSV_PATH, CSV_HEADER + line, 'utf8');
  } else {
    await fs.appendFile(INQUIRIES_CSV_PATH, line, 'utf8');
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/inquiries', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const name = cleanField(body.name, 120);
      const company = cleanField(body.company, 160);
      const email = cleanField(body.email, 160);
      const whatsapp = cleanField(body.whatsapp, 40);
      const selectedTracks =
        cleanField(body.selectedTracks, 200) || 'Diagnostic Scoping';
      const teamSize = cleanField(body.teamSize, 80) || '5-12 participants';
      const deliveryMode =
        cleanField(body.deliveryMode, 120) || 'Online';
      const notes = cleanField(body.notes, 1000);
      const source = cleanField(body.source, 120) || 'Web';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!name || !company || !emailRegex.test(email)) {
        res.status(400).json({
          ok: false,
          error: 'Valid name, organization, and work email are required.',
        });
        return;
      }

      const timestamp = new Date().toISOString();
      const row = {
        timestamp,
        name,
        company,
        email,
        whatsapp,
        selectedTracks,
        teamSize,
        deliveryMode,
        notes,
        source,
      };

      await appendInquiryToCsv(row);

      let savedToSheet = false;
      const webhookUrl =
        process.env.SHEETS_WEBHOOK_URL ||
        process.env.VITE_SHEETS_WEBHOOK_URL ||
        '';
      if (webhookUrl && isAllowedAppsScriptUrl(webhookUrl)) {
        try {
          const sheetRes = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(row),
          });
          savedToSheet = sheetRes.ok;
        } catch {
          savedToSheet = false;
        }
      }

      const waSummary = [
        `Hello Michelle, I'd like to request an OnPath Strategic Enablement Consultation:`,
        `Name: ${name}`,
        `Organization: ${company}`,
        `Email: ${email}`,
        whatsapp ? `Phone / WhatsApp: ${whatsapp}` : '',
        `Tracks: ${selectedTracks}`,
        `Team Size: ${teamSize}`,
        `Delivery Mode: ${deliveryMode}`,
        notes ? `Bottleneck / Goal: ${notes}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        waSummary
      )}`;

      res.json({
        ok: true,
        recordedAt: timestamp,
        savedToSheet,
        whatsappUrl,
      });
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Unable to record consultation inquiry.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.resolve(DIST_DIR, 'index.html');
      if (!indexFile.startsWith(DIST_DIR + path.sep)) {
        res.status(403).end();
        return;
      }
      res.sendFile(indexFile);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OnPath server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

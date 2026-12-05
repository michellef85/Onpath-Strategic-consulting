import { jsPDF } from 'jspdf';
import {
  ADVISORY_STAGES,
  CourseTrack,
  GOVERNANCE_COMMITMENTS,
  ONPATH_CONTACT,
  buildWhatsAppUrl,
} from '../data/catalogData';

const COLORS = {
  obsidian: [18, 23, 22] as const,
  emerald: [14, 90, 74] as const,
  emeraldSoft: [236, 243, 240] as const,
  stoneBg: [246, 246, 243] as const,
  cardBorder: [216, 219, 212] as const,
  slateText: [74, 83, 80] as const,
  mutedText: [92, 102, 98] as const,
  white: [255, 255, 255] as const,
};

async function fetchImageDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const y = pageHeight - 12;

  doc.setDrawColor(...COLORS.cardBorder);
  doc.setLineWidth(0.3);
  doc.line(16, y - 4, pageWidth - 16, y - 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.mutedText);
  doc.text(
    `${ONPATH_CONTACT.brand} · ${ONPATH_CONTACT.leadName}  |  ${ONPATH_CONTACT.email}  |  WhatsApp: ${ONPATH_CONTACT.phoneDisplay}`,
    16,
    y
  );
  doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - 16, y, {
    align: 'right',
  });
}

function drawCvmOrbitalBanner(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  code: string
) {
  // Architectural stone panel for CVM-401
  doc.setFillColor(234, 236, 230);
  doc.setDrawColor(...COLORS.cardBorder);
  doc.roundedRect(x, y, w, h, 2, 2, 'FD');

  const cx = x + w / 2;
  const cy = y + h / 2;

  doc.setDrawColor(180, 188, 182);
  doc.setLineWidth(0.35);
  doc.circle(cx, cy, 21, 'S');

  doc.setDrawColor(...COLORS.emerald);
  doc.setLineWidth(0.8);
  doc.circle(cx, cy, 14, 'S');

  doc.setFillColor(...COLORS.emeraldSoft);
  doc.circle(cx, cy, 7.5, 'FD');

  doc.setFillColor(...COLORS.emerald);
  doc.circle(cx, cy - 14, 1.8, 'F');
  doc.circle(cx, cy + 14, 1.8, 'F');
  doc.setFillColor(...COLORS.obsidian);
  doc.circle(cx + 14, cy, 1.8, 'F');
  doc.circle(cx - 14, cy, 1.8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.emerald);
  doc.text(code, cx, cy + 1.2, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...COLORS.slateText);
  doc.text('DAY 01 · ONBOARD', cx, cy - 17, { align: 'center' });
  doc.text('DAY 30 · VALUE', cx + 18, cy + 1, { align: 'left' });
  doc.text('DAY 90 · QBR', cx, cy + 19.5, { align: 'center' });
  doc.text('RENEW + LTV', cx - 18, cy + 1, { align: 'right' });
}

function drawWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

async function appendTrackPages(
  doc: jsPDF,
  track: CourseTrack,
  startPageNum: number,
  totalPages: number,
  addLeadingPageBreak: boolean
): Promise<void> {
  if (addLeadingPageBreak) {
    doc.addPage();
  }

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 16;
  const contentWidth = pageWidth - margin * 2; // 178mm

  // =========================================================================
  // TRACK PAGE 1: EXECUTIVE SPECIFICATION & CAPABILITY OVERVIEW
  // =========================================================================

  // Top Header Band
  doc.setFillColor(...COLORS.obsidian);
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setFillColor(...COLORS.emerald);
  doc.rect(0, 26, pageWidth, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...COLORS.white);
  doc.text('OnPath', margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(210, 218, 215);
  doc.text(
    'STRATEGIC ENABLEMENT & ADVISORY  ·  COURSE SPECIFICATION SHEET',
    margin,
    19
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(170, 224, 208);
  doc.text(
    `${track.code}  |  ${ONPATH_CONTACT.regions}  |  ${ONPATH_CONTACT.leadName}`,
    pageWidth - margin,
    15.5,
    {
      align: 'right',
    }
  );

  // Title & Kicker
  let cursorY = 36;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.emerald);
  doc.text(track.trackLabel.toUpperCase(), margin, cursorY);

  cursorY += 6.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(...COLORS.obsidian);
  const titleLines = doc.splitTextToSize(track.title, contentWidth) as string[];
  doc.text(titleLines, margin, cursorY);
  cursorY += titleLines.length * 7.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.slateText);
  cursorY = drawWrappedText(doc, track.subtitle, margin, cursorY + 1, contentWidth, 5);
  cursorY += 4;

  // Embedded Visual Banner (Right-aligned or full-width framed 178 x 54)
  const bannerHeight = 52;
  if (track.imageUrl) {
    const dataUrl = await fetchImageDataUrl(track.imageUrl);
    if (dataUrl) {
      // Crop/fit cleanly inside framed container
      doc.setFillColor(...COLORS.stoneBg);
      doc.setDrawColor(...COLORS.cardBorder);
      doc.roundedRect(margin, cursorY, contentWidth, bannerHeight, 2, 2, 'FD');
      // Center 4:3 visual on left 72mm + Executive Impact summary on right 106mm
      const imgWidth = 70;
      doc.addImage(
        dataUrl,
        'JPEG',
        margin + 1.5,
        cursorY + 1.5,
        imgWidth,
        bannerHeight - 3
      );

      // Impact summary inside right side of banner card
      const infoX = margin + imgWidth + 7;
      const infoW = contentWidth - imgWidth - 11;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.emerald);
      doc.text('PRIMARY STRATEGIC OUTCOME', infoX, cursorY + 9);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...COLORS.obsidian);
      const metricEnd = drawWrappedText(
        doc,
        track.headlineMetric,
        infoX,
        cursorY + 15.5,
        infoW,
        5.5
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...COLORS.mutedText);
      doc.text('IDEAL PARTICIPANTS', infoX, metricEnd + 3);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...COLORS.slateText);
      drawWrappedText(doc, track.audience, infoX, metricEnd + 7.5, infoW, 4);
    } else {
      drawCvmOrbitalBanner(doc, margin, cursorY, contentWidth, bannerHeight, track.code);
    }
  } else {
    // Custom architectural vector visual for CVM-401 + right summary
    doc.setFillColor(...COLORS.stoneBg);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.roundedRect(margin, cursorY, contentWidth, bannerHeight, 2, 2, 'FD');
    drawCvmOrbitalBanner(doc, margin + 1.5, cursorY + 1.5, 70, bannerHeight - 3, track.code);

    const infoX = margin + 70 + 7;
    const infoW = contentWidth - 70 - 11;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.emerald);
    doc.text('PRIMARY STRATEGIC OUTCOME', infoX, cursorY + 9);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.obsidian);
    const metricEnd = drawWrappedText(
      doc,
      track.headlineMetric,
      infoX,
      cursorY + 15.5,
      infoW,
      5.5
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.mutedText);
    doc.text('IDEAL PARTICIPANTS', infoX, metricEnd + 3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.slateText);
    drawWrappedText(doc, track.audience, infoX, metricEnd + 7.5, infoW, 4);
  }

  cursorY += bannerHeight + 5;

  // 4-Column Quick Spec Grid
  const specW = contentWidth / 4;
  const specH = 16;
  const specs = [
    { label: 'Live Format', value: track.labFormat },
    { label: 'Cohort Capacity', value: track.maxParticipants },
    { label: 'Delivery Model', value: track.sprintWindow },
    { label: 'Asset Ownership', value: track.licenseType },
  ];
  specs.forEach((s, idx) => {
    const sx = margin + idx * specW;
    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.rect(sx, cursorY, specW, specH, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.mutedText);
    doc.text(s.label, sx + 3, cursorY + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.obsidian);
    const valLines = doc.splitTextToSize(s.value, specW - 6) as string[];
    doc.text(valLines[0] || s.value, sx + 3, cursorY + 11.5);
  });

  cursorY += specH + 7;

  // Two-Column Body: Diagnostic & Enablement (Left) | Deliverables & Value (Right)
  const colGap = 7;
  const colW = (contentWidth - colGap) / 2;
  const leftX = margin;
  const rightX = margin + colW + colGap;

  let leftY = cursorY;
  let rightY = cursorY;

  // LEFT COLUMN
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.emerald);
  doc.text('01. WHEN WE RECOMMEND THIS', leftX, leftY);
  leftY += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(...COLORS.obsidian);
  leftY = drawWrappedText(doc, track.whenRecommended, leftX, leftY, colW, 4.4);
  leftY += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.emerald);
  doc.text('02. HOW ONPATH ENABLES YOUR TEAM', leftX, leftY);
  leftY += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(...COLORS.obsidian);
  leftY = drawWrappedText(doc, track.howWeEnable, leftX, leftY, colW, 4.4);
  leftY += 5;

  doc.setFillColor(...COLORS.stoneBg);
  doc.setDrawColor(...COLORS.cardBorder);
  const inputLines = doc.splitTextToSize(
    track.diagnosticInputs,
    colW - 6
  ) as string[];
  const inputBoxH = 10 + inputLines.length * 4.2;
  doc.roundedRect(leftX, leftY, colW, inputBoxH, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.mutedText);
  doc.text('PRE-LAB DIAGNOSTIC INPUTS', leftX + 3, leftY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.slateText);
  doc.text(inputLines, leftX + 3, leftY + 9.5);

  // RIGHT COLUMN
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.emerald);
  doc.text('03. CO-CREATED DELIVERABLES', rightX, rightY);
  rightY += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.obsidian);
  track.deliverables.forEach((item) => {
    doc.setFillColor(...COLORS.emerald);
    doc.circle(rightX + 1.5, rightY - 1.1, 0.9, 'F');
    rightY = drawWrappedText(doc, item, rightX + 5, rightY, colW - 5, 4.3);
    rightY += 2;
  });

  rightY += 3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.emerald);
  doc.text('04. THE VALUE YOUR BUSINESS GAINS', rightX, rightY);
  rightY += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.obsidian);
  track.outcomes.forEach((outcome) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.emerald);
    doc.text('+', rightX + 0.5, rightY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.obsidian);
    rightY = drawWrappedText(doc, outcome, rightX + 5, rightY, colW - 5, 4.3);
    rightY += 2.2;
  });

  drawFooter(doc, startPageNum, totalPages);

  // =========================================================================
  // TRACK PAGE 2: DETAILED CURRICULUM, SPRINT ROADMAP & GOVERNANCE
  // =========================================================================
  doc.addPage();

  // Compact Page 2 Masthead
  doc.setFillColor(...COLORS.stoneBg);
  doc.rect(0, 0, pageWidth, 20, 'F');
  doc.setDrawColor(...COLORS.cardBorder);
  doc.line(0, 20, pageWidth, 20);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.obsidian);
  doc.text(`${track.code} — ${track.title}`, margin, 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.emerald);
  doc.text(
    'IMPLEMENTATION CURRICULUM, SHORT PROJECT SPRINT MODEL & GOVERNANCE',
    margin,
    15.5
  );

  let y2 = 29;

  // 05. Curriculum Module Breakdown
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.emerald);
  doc.text('05. LIVE IMPLEMENTATION LAB CURRICULUM', margin, y2);
  y2 += 4.5;

  track.curriculumModules.forEach((mod) => {
    const focusLines = doc.splitTextToSize(mod.focus, contentWidth - 36) as string[];
    const boxH = 9.5 + focusLines.length * 4.2;

    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.roundedRect(margin, y2, contentWidth, boxH, 1.5, 1.5, 'FD');

    // Module Badge Column
    doc.setFillColor(...COLORS.emeraldSoft);
    doc.rect(margin, y2, 26, boxH, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.emerald);
    doc.text(mod.moduleCode, margin + 13, y2 + 6.5, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.slateText);
    doc.text(mod.duration, margin + 13, y2 + 11.2, { align: 'center' });

    // Module Content
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.obsidian);
    doc.text(mod.title, margin + 30, y2 + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.slateText);
    doc.text(focusLines, margin + 30, y2 + 11);

    y2 += boxH + 3;
  });

  y2 += 4;

  // 06. Short Project Sprint Execution
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.emerald);
  doc.text('06. SHORT PROJECT SPRINT EXECUTION', margin, y2);
  y2 += 4.5;

  const stepW = (contentWidth - 6) / 2;
  track.sprintTimeline.forEach((step, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = margin + col * (stepW + 6);
    const sy = y2 + row * 23;

    doc.setFillColor(...COLORS.stoneBg);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.roundedRect(sx, sy, stepW, 20, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.emerald);
    doc.text(step.phase, sx + 3.5, sy + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(...COLORS.obsidian);
    drawWrappedText(doc, step.activity, sx + 3.5, sy + 10.5, stepW - 7, 4);
  });

  y2 += 51;

  // 07. Governance Commitments
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.emerald);
  doc.text('07. PARTNERSHIP & GOVERNANCE COMMITMENTS', margin, y2);
  y2 += 4.5;

  GOVERNANCE_COMMITMENTS.forEach((item) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(...COLORS.obsidian);
    doc.text(`${item.title}:`, margin, y2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(...COLORS.slateText);
    y2 = drawWrappedText(doc, item.detail, margin, y2 + 4, contentWidth, 3.9);
    y2 += 2.5;
  });

  y2 += 3;

  // Bottom Executive Consultation Callout Card
  const ctaH = 33;
  doc.setFillColor(...COLORS.obsidian);
  doc.roundedRect(margin, y2, contentWidth, ctaH, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(...COLORS.white);
  doc.text(
    `Start with a Strategic Diagnostic for ${track.code}`,
    margin + 6,
    y2 + 9
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(215, 224, 220);
  doc.text(
    `${ONPATH_CONTACT.leadName}  |  ${ONPATH_CONTACT.leadRole}, ${ONPATH_CONTACT.brand}  |  ${ONPATH_CONTACT.location}`,
    margin + 6,
    y2 + 15.5
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(156, 224, 200);
  const waText = `WhatsApp: ${ONPATH_CONTACT.phoneDisplay}`;
  const emailText = `Email: ${ONPATH_CONTACT.email}`;
  doc.text(waText, margin + 6, y2 + 23.5);
  doc.text(emailText, margin + 68, y2 + 23.5);

  // Add clickable hyperlinks inside the PDF
  const waUrl = buildWhatsAppUrl(
    `Hello Michelle, I reviewed the ${track.code} (${track.title}) PDF specification and would like to book a diagnostic.`
  );
  doc.link(margin + 6, y2 + 19.5, 58, 7, { url: waUrl });
  doc.link(margin + 68, y2 + 19.5, 65, 7, {
    url: `mailto:${ONPATH_CONTACT.email}?subject=${encodeURIComponent(
      `OnPath ${track.code} Enablement Inquiry`
    )}`,
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(175, 185, 182);
  doc.text(
    'Click WhatsApp or Email above to scope your short project sprint directly.',
    margin + 6,
    y2 + 29
  );

  drawFooter(doc, startPageNum + 1, totalPages);
}

export async function generateTrackPdf(track: CourseTrack): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  await appendTrackPages(doc, track, 1, 2, false);
  return doc;
}

export async function downloadTrackPdf(track: CourseTrack): Promise<void> {
  const doc = await generateTrackPdf(track);
  const safeTitle = track.title
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  doc.save(`OnPath_${track.code}_${safeTitle}.pdf`);
}

export async function downloadAllTrackPdfs(
  tracks: CourseTrack[]
): Promise<void> {
  for (const track of tracks) {
    await downloadTrackPdf(track);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

export async function downloadFullBrochurePdf(
  tracks: CourseTrack[]
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const totalPages = 1 + tracks.length * 2;

  // =========================================================================
  // COVER PAGE: EXECUTIVE OVERVIEW, DIAGNOSTIC MATRIX & 4-STAGE APPROACH
  // =========================================================================
  doc.setFillColor(...COLORS.obsidian);
  doc.rect(0, 0, pageWidth, 32, 'F');
  doc.setFillColor(...COLORS.emerald);
  doc.rect(0, 32, pageWidth, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...COLORS.white);
  doc.text('OnPath', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(210, 218, 215);
  doc.text(
    'STRATEGIC ENABLEMENT & ADVISORY CAPABILITY CATALOGUE',
    margin,
    22
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(170, 224, 208);
  doc.text('Michelle Fernandez (Assoc. CIPD)  |  UAE & India', pageWidth - margin, 17, {
    align: 'right',
  });

  let y = 43;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...COLORS.obsidian);
  doc.text('Diagnose First. Enable Always.', margin, y);

  y += 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  doc.setTextColor(...COLORS.slateText);
  y = drawWrappedText(
    doc,
    'Co-created AI workflows, commercial prospecting engines, retention architectures, visual SOPs, and executive KPI systems embedded with your team through focused short project sprints.',
    margin,
    y,
    contentWidth,
    4.6
  );

  y += 4;
  const heroDataUrl = await fetchImageDataUrl(
    '/src/assets/images/hero_ai_enablement_1796465289276.jpg'
  );
  if (heroDataUrl) {
    doc.setDrawColor(...COLORS.cardBorder);
    doc.roundedRect(margin, y, contentWidth, 46, 2, 2, 'D');
    doc.addImage(heroDataUrl, 'JPEG', margin + 1, y + 1, contentWidth - 2, 44);
    y += 51;
  } else {
    y += 3;
  }

  // 4-Metric Strip
  const metricW = contentWidth / 4;
  const metrics = [
    { val: 'Short Sprints', lbl: 'Focused Project Delivery' },
    { val: '30–50%', lbl: 'Admin Capacity Freed' },
    { val: '14+ Years', lbl: 'Assoc. CIPD Advisory' },
    { val: '100%', lbl: 'Perpetual License' },
  ];
  metrics.forEach((m, idx) => {
    const mx = margin + idx * metricW;
    doc.setFillColor(...COLORS.stoneBg);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.rect(mx, y, metricW, 15, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.emerald);
    doc.text(m.val, mx + 3, y + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.slateText);
    doc.text(m.lbl, mx + 3, y + 11.5);
  });

  y += 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.emerald);
  doc.text('STRATEGIC BOTTLENECK-TO-TRACK INDEX', margin, y);
  y += 4;

  tracks.forEach((t) => {
    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.rect(margin, y, contentWidth, 11.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.emerald);
    doc.text(t.code, margin + 3, y + 5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.obsidian);
    doc.text(t.title, margin + 21, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.slateText);
    doc.text(`${t.diagnosticChallenge}  ·  ${t.headlineMetric}`, margin + 21, y + 9.2);

    y += 11.5;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.emerald);
  doc.text('4-STAGE ADVISORY APPROACH', margin, y);
  y += 4;

  const stW = (contentWidth - 9) / 4;
  ADVISORY_STAGES.forEach((st, idx) => {
    const sx = margin + idx * (stW + 3);
    doc.setFillColor(...COLORS.stoneBg);
    doc.setDrawColor(...COLORS.cardBorder);
    doc.roundedRect(sx, y, stW, 25, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.emerald);
    doc.text(`${st.stage} · ${st.window}`, sx + 2.5, y + 5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...COLORS.obsidian);
    drawWrappedText(doc, st.title, sx + 2.5, y + 9.5, stW - 5, 3.6);
  });

  drawFooter(doc, 1, totalPages);

  // Append all individual course pages sequentially
  for (let i = 0; i < tracks.length; i++) {
    await appendTrackPages(doc, tracks[i], 2 + i * 2, totalPages, true);
  }

  doc.save('OnPath_Strategic_Enablement_Brochure.pdf');
}

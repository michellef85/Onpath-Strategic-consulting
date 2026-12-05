export type TrackCategory =
  | 'all'
  | 'applied-ai'
  | 'commercial'
  | 'operations-data'
  | 'leadership';

export interface CourseTrack {
  id: string;
  code: string;
  trackLabel: string;
  category: Exclude<TrackCategory, 'all'>;
  title: string;
  subtitle: string;
  imageUrl?: string;
  visualType: 'image' | 'cvm-orbital';
  labFormat: string;
  maxParticipants: string;
  sprintWindow: string;
  licenseType: string;
  headlineMetric: string;
  whenRecommended: string;
  howWeEnable: string;
  deliverables: string[];
  outcomes: string[];
  diagnosticChallenge: string;
}

export interface AdvisoryStage {
  stage: string;
  window: string;
  title: string;
  summary: string;
}

export interface GovernanceCommitment {
  title: string;
  detail: string;
}

export const ONPATH_CONTACT = {
  brand: 'OnPath',
  fullTitle: 'OnPath Strategic Enablement & Advisory',
  leadName: 'Michelle Fernandez',
  leadRole: 'Strategic Enablement & Advisory Lead',
  location: 'Dubai, United Arab Emirates',
  regions: 'UAE & UK',
  experience: '14+ Years Associate CIPD-Qualified L&D & Applied AI Leadership',
  email: 'Michelle@onpath.ae',
  phoneDisplay: '+971 50 128 8593',
  whatsappDigits: '971501288593',
};

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${ONPATH_CONTACT.whatsappDigits}?text=${encoded}`;
}

export const COURSE_TRACKS: CourseTrack[] = [
  {
    id: 'ai-101',
    code: 'AI-101',
    trackLabel: 'Track 1 · Applied AI & Operational Productivity',
    category: 'applied-ai',
    title: 'Applied AI & Workflow Acceleration',
    subtitle: 'Safe, standardized prompt workflows that reclaim routine capacity.',
    imageUrl: '/src/assets/images/track_ai_101_1796465290539.jpg',
    visualType: 'image',
    labFormat: '90-min Live Lab',
    maxParticipants: 'Up to 10 participants',
    sprintWindow: '7–10 Business Days',
    licenseType: 'Perpetual Internal License',
    headlineMetric: '30–50% admin capacity reclaimed',
    whenRecommended:
      'Teams spend hours drafting routine emails, reports, and minutes—or use AI informally without quality standards or data-privacy guardrails.',
    howWeEnable:
      'We audit core administrative workflows, co-design a custom 15-prompt operational playbook and SOP generator tailored to your roles, and embed safe data-governance rules live.',
    deliverables: [
      'Core administrative workflow audit',
      'Custom 15-prompt operational playbook',
      'Role-tailored AI SOP generator',
      'Practical data-privacy & AI usage guardrails',
    ],
    outcomes: [
      'Reclaims 30–50% of routine administrative and documentation time without adding headcount',
      'Elevates consistency and clarity across internal reports and external client communications',
      'Protects sensitive company and client data with enforceable AI usage boundaries',
    ],
    diagnosticChallenge: 'Administrative Overload & Fragmented AI Use',
  },
  {
    id: 'sls-201',
    code: 'SLS-201',
    trackLabel: 'Track 2 · Commercial & Customer Growth',
    category: 'commercial',
    title: 'Commercial Prospecting & Conversion Engine',
    subtitle: 'AI-assisted account research, call scripts, and margin protection.',
    imageUrl: '/src/assets/images/track_sls_201_1796465289387.jpg',
    visualType: 'image',
    labFormat: '2 × 45-min Live Labs',
    maxParticipants: 'Up to 8 participants',
    sprintWindow: '7–10 Business Days',
    licenseType: 'Perpetual Internal License',
    headlineMetric: '<10 min prospect personalization',
    whenRecommended:
      'Outbound prospecting feels inconsistent, leads go cold from missed follow-ups, or sales reps default to discounting under price pushback.',
    howWeEnable:
      'We review pitch and pipeline bottlenecks, equip reps with AI-assisted account research workflows, custom call scripts, and a 7-day multi-channel cadence (phone, email, WhatsApp).',
    deliverables: [
      'AI-assisted account research & personalization workflow',
      'Custom outbound call scripts & value-led objection matrix',
      '7-day multi-channel cadence (phone, email, WhatsApp)',
      'Two 45-minute live coaching & roleplay labs',
    ],
    outcomes: [
      'Cuts prospect research and personalization time to under 10 minutes',
      'Protects gross margins through structured, value-led objection handling',
      'Eliminates lead leakage with a disciplined, repeatable follow-up rhythm',
    ],
    diagnosticChallenge: 'Unpredictable Outbound Pipeline & Discounting',
  },
  {
    id: 'cvm-401',
    code: 'CVM-401',
    trackLabel: 'Track 2 · Commercial & Customer Growth',
    category: 'commercial',
    title: 'Customer Lifecycle & Retention Architecture',
    subtitle: 'Structured 90-day onboarding, QBR decks, and expansion playbooks.',
    visualType: 'cvm-orbital',
    labFormat: '60-min Live Lab',
    maxParticipants: 'Up to 8 participants',
    sprintWindow: '7–10 Business Days',
    licenseType: 'Perpetual Internal License',
    headlineMetric: 'Protected LTV & structured upsells',
    whenRecommended:
      'Post-sale onboarding feels ad-hoc, account managers remain purely reactive, or renewal and cross-sell opportunities are left on the table.',
    howWeEnable:
      'We map your first-90-days client journey, architect a structured onboarding tracker, Quarterly Business Review (QBR) deck, and churn-prevention scripts embedded in a live lab.',
    deliverables: [
      'First-90-days client journey & milestone map',
      'Structured client onboarding tracker',
      'Executive Quarterly Business Review (QBR) deck',
      'Proactive churn-prevention & expansion scripts',
    ],
    outcomes: [
      'Increases Customer Lifetime Value (LTV) and safeguards recurring revenue',
      'Delivers faster time-to-value for new clients, preventing early drop-off',
      'Turns routine account check-ins into predictable renewal and expansion conversations',
    ],
    diagnosticChallenge: 'Silent Churn & Reactive Account Management',
  },
  {
    id: 'ops-301',
    code: 'OPS-301',
    trackLabel: 'Track 3 · Operations, Systems & Decision Intelligence',
    category: 'operations-data',
    title: 'Operational SOP & Onboarding Blueprint',
    subtitle: 'Visual SOPs and a 14-day self-guided ramp-up system.',
    imageUrl: '/src/assets/images/track_ops_301_1796465290822.jpg',
    visualType: 'image',
    labFormat: '60-min Leadership Handover',
    maxParticipants: 'Company-wide license',
    sprintWindow: '7–10 Business Days',
    licenseType: 'Company-Wide Internal License',
    headlineMetric: '50% faster new-hire ramp-up',
    whenRecommended:
      'Growth is straining daily coordination, new hires take too long to become productive, or founders and department heads remain stuck solving routine issues.',
    howWeEnable:
      'We map critical workflows to remove handoff friction, author 3 core visual SOPs alongside a master 14-day new-hire onboarding roadmap, and run a leadership handover session.',
    deliverables: [
      'Critical workflow & handoff bottleneck map',
      '3 core visual Standard Operating Procedures (SOPs)',
      'Master Day-1 to Day-14 new-hire onboarding roadmap',
      '60-minute recorded leadership handover session',
    ],
    outcomes: [
      'Cuts new-hire time-to-productivity in half with a self-guided 14-day ramp system',
      'Reduces costly operational rework and cross-team handoff errors',
      'Frees leadership capacity for strategic growth instead of daily firefighting',
    ],
    diagnosticChallenge: 'Founder Bottlenecks & Slow New-Hire Ramp-Up',
  },
  {
    id: 'dat-601',
    code: 'DAT-601',
    trackLabel: 'Track 3 · Operations, Systems & Decision Intelligence',
    category: 'operations-data',
    title: 'Executive KPI & Decision Dashboard Enablement',
    subtitle: 'Single automated source of truth in Excel or Power BI.',
    imageUrl: '/src/assets/images/track_dat_601_1796465290164.jpg',
    visualType: 'image',
    labFormat: '60-min Recorded Handover',
    maxParticipants: 'Up to 6 participants',
    sprintWindow: '7–10 Business Days',
    licenseType: 'Perpetual Internal License',
    headlineMetric: '5–7 core KPIs, zero manual copy-paste',
    whenRecommended:
      'Weekly performance reviews rely on manual copy-pasting across conflicting spreadsheets, delaying visibility into pipeline health, margins, or overdue receivables.',
    howWeEnable:
      'We align leadership on 5–7 core commercial and operational KPIs, build an automated Excel or Power BI decision dashboard with a clean data-input SOP, and record handover.',
    deliverables: [
      'Leadership alignment on 5–7 core commercial & operational KPIs',
      'Automated Excel or Power BI executive decision dashboard',
      'Clean standardized data-input SOP',
      '60-minute recorded handover & walkthrough session',
    ],
    outcomes: [
      'Saves hours of manual spreadsheet consolidation every single week',
      'Surfaces margin erosion, cash-flow delays, and pipeline bottlenecks early',
      'Establishes a reliable, single source of truth for faster weekly decisions',
    ],
    diagnosticChallenge: 'Blind Spots in Margins, Sales & Receivables',
  },
  {
    id: 'ldr-501',
    code: 'LDR-501',
    trackLabel: 'Track 4 · Leadership & Workforce Enablement',
    category: 'leadership',
    title: 'Frontline Leadership & Emotional Intelligence Lab',
    subtitle: 'Coaching toolkits, 15-min daily huddles, and cross-cultural leadership.',
    imageUrl: '/src/assets/images/track_ldr_501_1796465293002.jpg',
    visualType: 'image',
    labFormat: '90-min Live Lab',
    maxParticipants: 'Up to 12 participants',
    sprintWindow: '7–10 Business Days',
    licenseType: 'Perpetual Internal License',
    headlineMetric: 'Disciplined huddles & lower turnover',
    whenRecommended:
      'Newly promoted supervisors or branch leads struggle to shift from individual contributors to confident leaders who delegate, coach, and navigate cross-cultural teams.',
    howWeEnable:
      'We equip supervisors with a practical Manager Coaching Toolkit, structured 1-on-1 and 15-minute daily huddle templates, and facilitate an interactive 90-minute live lab.',
    deliverables: [
      'Practical Manager Coaching Toolkit',
      'Structured 1-on-1 & difficult conversation frameworks',
      '15-minute daily huddle execution templates',
      '90-minute interactive Live Implementation Lab',
    ],
    outcomes: [
      'Strengthens frontline accountability and removes management bottlenecks',
      'Lowers workplace friction and staff turnover via high-trust feedback and EQ',
      'Establishes consistent daily team alignment without micromanagement',
    ],
    diagnosticChallenge: 'Supervisors Acting as Doers Instead of Leaders',
  },
];

export const CATEGORY_FILTERS: { id: TrackCategory; label: string }[] = [
  { id: 'all', label: 'All Tracks' },
  { id: 'applied-ai', label: 'Applied AI' },
  { id: 'commercial', label: 'Commercial & Retention' },
  { id: 'operations-data', label: 'Operations & BI' },
  { id: 'leadership', label: 'Leadership' },
];

export const ADVISORY_STAGES: AdvisoryStage[] = [
  {
    stage: 'Stage 01',
    window: 'Discovery',
    title: 'Strategic Discovery & Bottleneck Diagnostic',
    summary:
      'We consult with leadership to clarify commercial goals, audit existing workflows and scripts, and isolate the highest-leverage enablement priority.',
  },
  {
    stage: 'Stage 02',
    window: 'Days 1–5',
    title: 'Co-Design of Custom Assets',
    summary:
      'Using your real business inputs, OnPath architects tailored playbooks, visual SOPs, AI prompt kits, or KPI trackers built for your market.',
  },
  {
    stage: 'Stage 03',
    window: 'Days 6–8',
    title: 'Hands-On Live Implementation Lab',
    summary:
      'An interactive, practical workshop where your team applies the new systems directly to live accounts, objections, and operational workflows.',
  },
  {
    stage: 'Stage 04',
    window: 'Days 9–10',
    title: 'Handover, Refinement & Internal Ownership',
    summary:
      'Full editable source assets and session recordings delivered to your internal library, followed by a 5-day post-lab adoption refinement pass.',
  },
];

export const GOVERNANCE_COMMITMENTS: GovernanceCommitment[] = [
  {
    title: 'Consultative Scoping First',
    detail:
      'Every engagement begins with a focused discovery conversation to recommend the right single sprint or multi-track roadmap—never an off-the-shelf pitch.',
  },
  {
    title: 'Flexible Hybrid Delivery',
    detail:
      'Delivered live online via Microsoft Teams, Zoom, or Google Meet (with full internal recordings), or on-site in Dubai and Sharjah upon request.',
  },
  {
    title: 'Post-Lab Adoption Support',
    detail:
      'Includes a dedicated refinement pass within 5 business days of handover to fine-tune playbooks, SOPs, or dashboards once in live use.',
  },
  {
    title: 'Strict Confidentiality & Perpetual License',
    detail:
      'All shared data and workflows remain strictly confidential, with a perpetual internal-use license to every custom asset created.',
  },
];

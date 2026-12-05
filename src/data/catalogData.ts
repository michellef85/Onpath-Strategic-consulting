export type TrackCategory =
  | 'all'
  | 'applied-ai'
  | 'commercial'
  | 'operations-data'
  | 'leadership';

export interface CurriculumModule {
  moduleCode: string;
  duration: string;
  title: string;
  focus: string;
}

export interface SprintStep {
  phase: string;
  activity: string;
}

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
  audience: string;
  diagnosticInputs: string;
  whenRecommended: string;
  howWeEnable: string;
  deliverables: string[];
  outcomes: string[];
  curriculumModules: CurriculumModule[];
  sprintTimeline: SprintStep[];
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
  leadName: 'Michelle Fernandez (Assoc. CIPD)',
  leadRole: 'Strategic Enablement & Advisory Lead',
  location: 'Dubai, United Arab Emirates',
  regions: 'UAE & India',
  experience: '14+ Years Assoc. CIPD L&D & Applied AI Leadership',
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
    sprintWindow: 'Short Project Sprint',
    licenseType: 'Perpetual Internal License',
    headlineMetric: '30–50% admin capacity reclaimed',
    audience:
      'Operations coordinators, executive assistants, account teams, managers, and department leads.',
    diagnosticInputs:
      'Sample routine emails, recurring weekly reporting templates, meeting notes, and draft SOPs.',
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
    curriculumModules: [
      {
        moduleCode: 'M1',
        duration: '20 min',
        title: 'Administrative Bottleneck Audit & High-ROI Use Cases',
        focus:
          'Pinpointing repetitive drafting, summarizing, and coordination tasks across your team.',
      },
      {
        moduleCode: 'M2',
        duration: '30 min',
        title: '15-Prompt Operational Playbook Live Execution',
        focus:
          'Applying structured, role-specific prompts directly to real emails, updates, and minutes.',
      },
      {
        moduleCode: 'M3',
        duration: '25 min',
        title: 'SOP Generator & Tone Calibration',
        focus:
          'Converting raw operational notes into repeatable, brand-consistent internal documentation.',
      },
      {
        moduleCode: 'M4',
        duration: '15 min',
        title: 'Data-Privacy Guardrails & Verification Protocol',
        focus:
          'Practical anonymization rules, accuracy checks, and safe organizational AI boundaries.',
      },
    ],
    sprintTimeline: [
      {
        phase: 'Stage 1 · Discovery',
        activity:
          'Audit administrative workflows, reporting templates, and current AI usage gaps.',
      },
      {
        phase: 'Stage 2 · Co-Design',
        activity:
          'Co-design your 15-prompt operational playbook, SOP generator, and data-governance checklist.',
      },
      {
        phase: 'Stage 3 · Live Lab',
        activity:
          'Facilitate the 90-minute Live Implementation Lab using your live team documents.',
      },
      {
        phase: 'Stage 4 · Handover',
        activity:
          'Deliver editable playbooks, session recording, and a 5-day post-lab refinement pass.',
      },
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
    sprintWindow: 'Short Project Sprint',
    licenseType: 'Perpetual Internal License',
    headlineMetric: '<10 min prospect personalization',
    audience:
      'Telesales teams, business development executives, and B2B commercial account reps.',
    diagnosticInputs:
      'Existing pitch decks, outbound call scripts, email/WhatsApp templates, and common price objections.',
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
    curriculumModules: [
      {
        moduleCode: 'Lab 1A',
        duration: '25 min',
        title: 'AI-Assisted Account Research (<10-Min Prep)',
        focus:
          'Rapid prospect intelligence, commercial trigger mapping, and personalized opening hooks.',
      },
      {
        moduleCode: 'Lab 1B',
        duration: '20 min',
        title: 'Custom Call Scripts & Opening Structure',
        focus:
          'Structured outbound conversation openers tailored to decision-maker priorities.',
      },
      {
        moduleCode: 'Lab 2A',
        duration: '25 min',
        title: '7-Day Multi-Channel Cadence Execution',
        focus:
          'Synchronized phone, email, and WhatsApp follow-ups that prevent lead drop-off.',
      },
      {
        moduleCode: 'Lab 2B',
        duration: '20 min',
        title: 'Value-Led Objection Handling & Margin Defense',
        focus:
          'Live coaching replacing reactive price discounting with commercial value framing.',
      },
    ],
    sprintTimeline: [
      {
        phase: 'Stage 1 · Discovery',
        activity:
          'Review current pitch scripts, pipeline drop-off points, and competitor discounting.',
      },
      {
        phase: 'Stage 2 · Co-Design',
        activity:
          'Architect AI research workflows, custom call scripts, and 7-day multi-channel cadence.',
      },
      {
        phase: 'Stage 3 · Live Lab',
        activity:
          'Run two 45-minute Live Implementation Labs with real prospect scenarios and roleplay.',
      },
      {
        phase: 'Stage 4 · Handover',
        activity:
          'Hand over editable scripts, recordings, and complete a 5-day post-lab refinement pass.',
      },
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
    sprintWindow: 'Short Project Sprint',
    licenseType: 'Perpetual Internal License',
    headlineMetric: 'Protected LTV & structured upsells',
    audience:
      'Account managers, customer success leads, and post-sale delivery coordinators.',
    diagnosticInputs:
      'Current sales-to-delivery handover notes, client onboarding steps, and renewal/churn history.',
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
    curriculumModules: [
      {
        moduleCode: 'M1',
        duration: '15 min',
        title: 'First-90-Days Client Journey Blueprint',
        focus:
          'Mapping critical value milestones from contract sign-off to Day-90 stabilization.',
      },
      {
        moduleCode: 'M2',
        duration: '15 min',
        title: 'Structured Onboarding Tracker Rollout',
        focus:
          'Eliminating ad-hoc post-sale handoffs to accelerate client time-to-value.',
      },
      {
        moduleCode: 'M3',
        duration: '15 min',
        title: 'Quarterly Business Review (QBR) Deck Mastery',
        focus:
          'Structuring outcome-led account reviews that unlock renewal and cross-sell growth.',
      },
      {
        moduleCode: 'M4',
        duration: '15 min',
        title: 'Proactive Churn-Prevention Scripts',
        focus:
          'Early warning cadence and structured retention conversations before renewal risk escalates.',
      },
    ],
    sprintTimeline: [
      {
        phase: 'Stage 1 · Discovery',
        activity:
          'Diagnose post-sale onboarding friction, early drop-off triggers, and renewal blind spots.',
      },
      {
        phase: 'Stage 2 · Co-Design',
        activity:
          'Build your 90-day journey map, onboarding tracker, QBR deck, and retention scripts.',
      },
      {
        phase: 'Stage 3 · Live Lab',
        activity:
          'Deliver the 60-minute Live Implementation Lab applied to active client accounts.',
      },
      {
        phase: 'Stage 4 · Handover',
        activity:
          'Deliver editable templates, session recording, and a 5-day post-lab refinement pass.',
      },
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
    sprintWindow: 'Short Project Sprint',
    licenseType: 'Company-Wide Internal License',
    headlineMetric: '50% faster new-hire ramp-up',
    audience:
      'Founders, department heads, operations leads, and people/HR coordinators.',
    diagnosticInputs:
      'Informal process notes, recurring escalation bottlenecks, and current new-hire training checklists.',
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
    curriculumModules: [
      {
        moduleCode: 'M1',
        duration: '15 min',
        title: 'Critical Workflow & Handoff Bottleneck Map',
        focus:
          'Extracting undocumented operational knowledge and isolating cross-team error points.',
      },
      {
        moduleCode: 'M2',
        duration: '20 min',
        title: '3 Core Visual SOP Walkthrough',
        focus:
          'Reviewing clear, audit-ready visual workflows built around your real daily operations.',
      },
      {
        moduleCode: 'M3',
        duration: '15 min',
        title: 'Master 14-Day New-Hire Onboarding Roadmap',
        focus:
          'Self-guided Day-1 to Day-14 ramp milestones cutting time-to-productivity in half.',
      },
      {
        moduleCode: 'M4',
        duration: '10 min',
        title: 'Leadership Ownership & Maintenance Cadence',
        focus:
          'Embedding internal document governance so founders stay out of routine operational rework.',
      },
    ],
    sprintTimeline: [
      {
        phase: 'Stage 1 · Discovery',
        activity:
          'Audit critical operational handoffs, rework loops, and current new-hire ramp delays.',
      },
      {
        phase: 'Stage 2 · Co-Design',
        activity:
          'Author 3 core visual SOPs and your master Day-1 to Day-14 onboarding blueprint.',
      },
      {
        phase: 'Stage 3 · Live Lab',
        activity:
          'Facilitate the 60-minute leadership handover session with live SOP walkthroughs.',
      },
      {
        phase: 'Stage 4 · Handover',
        activity:
          'Deliver company-wide source assets, recording, and a 5-day refinement pass.',
      },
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
    sprintWindow: 'Short Project Sprint',
    licenseType: 'Perpetual Internal License',
    headlineMetric: '5–7 core KPIs, zero manual copy-paste',
    audience:
      'Founders, finance leads, commercial directors, and operational reporting owners.',
    diagnosticInputs:
      'Current weekly sales sheets, margin trackers, receivables aging logs, and KPI definitions.',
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
    curriculumModules: [
      {
        moduleCode: 'M1',
        duration: '15 min',
        title: '5–7 Core Commercial & Operational KPI Alignment',
        focus:
          'Standardizing metric definitions across sales pipeline, gross margin, and receivables.',
      },
      {
        moduleCode: 'M2',
        duration: '20 min',
        title: 'Automated Excel / Power BI Dashboard Walkthrough',
        focus:
          'Navigating your single-source-of-truth executive dashboard without manual copy-pasting.',
      },
      {
        moduleCode: 'M3',
        duration: '15 min',
        title: 'Clean Data-Input SOP & Validation',
        focus:
          'Installing simple input discipline so weekly refreshes stay accurate and conflict-free.',
      },
      {
        moduleCode: 'M4',
        duration: '10 min',
        title: 'Weekly Margin & Cash-Flow Decision Cadence',
        focus:
          'Using early-warning dashboard flags during weekly leadership reviews.',
      },
    ],
    sprintTimeline: [
      {
        phase: 'Stage 1 · Discovery',
        activity:
          'Inspect fragmented spreadsheets and align leadership on 5–7 decision-critical KPIs.',
      },
      {
        phase: 'Stage 2 · Co-Design',
        activity:
          'Engineer the automated Excel or Power BI dashboard and clean data-input SOP.',
      },
      {
        phase: 'Stage 3 · Live Lab',
        activity:
          'Conduct the 60-minute recorded handover session (up to 6 key stakeholders).',
      },
      {
        phase: 'Stage 4 · Handover',
        activity:
          'Deliver editable workbook/BI files, recording, and a 5-day live-data refinement pass.',
      },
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
    sprintWindow: 'Short Project Sprint',
    licenseType: 'Perpetual Internal License',
    headlineMetric: 'Disciplined huddles & lower turnover',
    audience:
      'Newly promoted supervisors, branch managers, and frontline team leads.',
    diagnosticInputs:
      'Team structure, recurring delegation/accountability challenges, and cross-cultural feedback dynamics.',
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
    curriculumModules: [
      {
        moduleCode: 'M1',
        duration: '20 min',
        title: 'The Shift from Doer to Accountable Leader',
        focus:
          'Delegating outcomes clearly without slipping back into individual firefighting.',
      },
      {
        moduleCode: 'M2',
        duration: '25 min',
        title: '15-Minute Daily Huddle Rhythm',
        focus:
          'Running disciplined daily alignment huddles that keep teams on track without micromanagement.',
      },
      {
        moduleCode: 'M3',
        duration: '25 min',
        title: 'Emotional Intelligence & Cross-Cultural Feedback',
        focus:
          'Handling difficult conversations with clarity, empathy, and high-trust accountability.',
      },
      {
        moduleCode: 'M4',
        duration: '20 min',
        title: 'Manager Coaching Toolkit Live Practice',
        focus:
          'Applying structured 1-on-1 templates to real frontline supervisory scenarios.',
      },
    ],
    sprintTimeline: [
      {
        phase: 'Stage 1 · Discovery',
        activity:
          'Diagnose frontline delegation hurdles, supervisor friction, and team alignment gaps.',
      },
      {
        phase: 'Stage 2 · Co-Design',
        activity:
          'Tailor the Manager Coaching Toolkit, 1-on-1 scripts, and 15-min daily huddle templates.',
      },
      {
        phase: 'Stage 3 · Live Lab',
        activity:
          'Facilitate the interactive 90-minute Live Implementation Lab (up to 12 leads).',
      },
      {
        phase: 'Stage 4 · Handover',
        activity:
          'Deliver toolkits, session recording, and a 5-day post-lab adoption refinement pass.',
      },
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
    window: 'Co-Design',
    title: 'Co-Design of Custom Assets',
    summary:
      'Using your real business inputs, OnPath architects tailored playbooks, visual SOPs, AI prompt kits, or KPI trackers built for your market.',
  },
  {
    stage: 'Stage 03',
    window: 'Live Lab',
    title: 'Hands-On Live Implementation Lab',
    summary:
      'An interactive, practical workshop where your team applies the new systems directly to live accounts, objections, and operational workflows.',
  },
  {
    stage: 'Stage 04',
    window: 'Handover',
    title: 'Handover, Refinement & Internal Ownership',
    summary:
      'Full editable source assets and session recordings delivered to your internal library, followed by a post-lab adoption refinement pass.',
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

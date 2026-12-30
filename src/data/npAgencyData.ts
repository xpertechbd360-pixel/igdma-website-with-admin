export interface SolutionModel {
  id: string;
  tier: string;
  name: string;
  tagline: string;
  summary: string;
  idealFor: string;
  cadence: string;
  budgetRange: string;
  defaultServices: string[];
  deliverables: string[];
  outcomeFocus: string;
}

export const SOLUTIONS_MODELS: SolutionModel[] = [
  {
    id: 'enterprise',
    tier: '01',
    name: 'Enterprise Omnichannel',
    tagline: 'Multi-market scale for global brands',
    summary:
      'Dedicated cross-functional pods unifying Technical SEO, AI Search (GEO), global paid media, digital PR, CRO, and BigQuery attribution across dozens of regions and millions of URLs.',
    idealFor: 'Public, enterprise, and high-SKU organizations with internal engineering & legal teams.',
    cadence: 'Embedded weekly sprints + executive board reviews',
    budgetRange: '$25k–$50k+ / month',
    defaultServices: [
      'Technical & Enterprise SEO',
      'AI Search & GEO Optimization',
      'International & Hreflang SEO',
      'Paid Search & Google Shopping',
      'Analytics, GA4 & Attribution',
    ],
    deliverables: [
      'Cross-region hreflang & domain migration governance',
      'CI/CD SEO regression checks & server log monitoring',
      'Global paid search, Shopping & CTV orchestration',
      'CRM & warehouse revenue reconciliation in BigQuery',
      'Quarterly AI Search (GEO) competitive share-of-voice audits',
    ],
    outcomeFocus: 'Incremental non-brand market share & global CAC efficiency',
  },
  {
    id: 'smb',
    tier: '02',
    name: 'SMB Growth Program',
    tagline: 'Focused performance without enterprise bloat',
    summary:
      'Streamlined, transparent growth packages built specifically for growing businesses that need qualified leads, faster rankings, and profitable Google & Meta ads without oversized retainers.',
    idealFor: 'Owner-led businesses, regional leaders, and lean marketing teams seeking clear monthly ROI.',
    cadence: 'Bi-weekly execution sprints + live Looker dashboard',
    budgetRange: '$5k–$10k / month',
    defaultServices: [
      'Local & Multi-Location SEO',
      'Paid Search & Google Shopping',
      'Content Strategy & Editorial SEO',
    ],
    deliverables: [
      'Foundational technical SEO & Core Web Vitals cleanup',
      'High-intent Google Ads & Local Services management',
      'Monthly service/comparison page publishing cadence',
      'Google Business Profile optimization & review playbooks',
      'Clean call, form, and revenue tracking setup in GA4',
    ],
    outcomeFocus: 'Steady inbound leads, calls, and measurable monthly payback',
  },
  {
    id: 'franchise',
    tier: '03',
    name: 'Franchise & Multi-Location',
    tagline: 'National brand control meets local demand',
    summary:
      'Win local Map Pack searches and regional paid ads across 10 to 500+ clinics, branches, or franchise territories while keeping brand messaging, schema, and reporting strictly standardized.',
    idealFor: 'Healthcare groups, home service networks, retail chains, fitness studios, and legal franchises.',
    cadence: 'Centralized playbook + branch-level dashboards',
    budgetRange: '$10k–$25k / month',
    defaultServices: [
      'Local & Multi-Location SEO',
      'Paid Search & Google Shopping',
      'Web Design, UX & Landing Pages',
      'Analytics, GA4 & Attribution',
    ],
    deliverables: [
      'Scalable local landing templates with real branch attributes',
      'Bulk Google Business Profile & citation accuracy sync',
      'Geo-fenced paid search & social budget allocation per market',
      'Automated post-visit review collection & response governance',
      'Executive roll-up plus individual franchisee ROI scorecards',
    ],
    outcomeFocus: 'Top-3 local visibility & booked appointments at every location',
  },
  {
    id: 'scaleup',
    tier: '04',
    name: 'Startup & B2B Scale-up',
    tagline: 'Pipeline velocity from Series A to category leader',
    summary:
      'Pair SEO-native product marketing pages, AI citation authority, LinkedIn ABM, and rapid landing page experimentation to lower blended CAC as you scale out of founder-led sales.',
    idealFor: 'Funded B2B SaaS, fintech, developer tools, and fast-moving DTC challengers.',
    cadence: 'High-tempo weekly experiments & Slack integration',
    budgetRange: '$10k–$25k / month',
    defaultServices: [
      'Technical & Enterprise SEO',
      'AI Search & GEO Optimization',
      'Paid Social Advertising',
      'Conversion Rate Optimization (CRO)',
    ],
    deliverables: [
      'Comparison, integration, and use-case landing systems',
      'AI Overview & ChatGPT buyer-prompt optimization',
      'LinkedIn ABM & high-intent search demand capture',
      'HubSpot/Salesforce offline conversion value feedback loops',
      'Rapid A/B messaging & onboarding funnel experiments',
    ],
    outcomeFocus: 'Qualified demo volume, shorter payback & category visibility',
  },
];

export interface CareerRole {
  id: string;
  title: string;
  department: 'Search & AI' | 'Paid Media' | 'Content & PR' | 'Engineering & Data';
  location: string;
  type: string;
  summary: string;
  requirements: string[];
}

export const CAREER_ROLES: CareerRole[] = [
  {
    id: 'senior-tech-seo',
    title: 'Senior Technical SEO Engineer',
    department: 'Search & AI',
    location: 'Gazipur HQ / Remote (Global)',
    type: 'Full-time',
    summary:
      'Lead server-log diagnostics, JavaScript rendering audits, Core Web Vitals optimization, and zero-loss migrations for enterprise SaaS and e-commerce clients.',
    requirements: [
      '4+ years managing technical SEO on 50k+ URL sites',
      'Hands-on comfort with HTML, CSS, JavaScript, SQL/BigQuery, and CDN rules',
      'Proven track record shipping migrations with zero organic traffic loss',
    ],
  },
  {
    id: 'geo-strategist',
    title: 'AI Search & GEO Strategist',
    department: 'Search & AI',
    location: 'Remote (Global)',
    type: 'Full-time',
    summary:
      'Design answer-first content architectures, entity schema graphs, and prompt benchmarking programs that grow client visibility in Google AI Overviews, ChatGPT, and Perplexity.',
    requirements: [
      'Deep expertise in semantic SEO, structured data (JSON-LD), and content systems',
      'Analytical rigor measuring share-of-voice across evolving search surfaces',
      'Strong client communication translating complex shifts into clear roadmaps',
    ],
  },
  {
    id: 'paid-media-director',
    title: 'Associate Director, Paid Search & Shopping',
    department: 'Paid Media',
    location: 'Gazipur HQ / Hybrid',
    type: 'Full-time',
    summary:
      'Own strategy and incrementality across high-budget Google Ads, Microsoft Ads, and Merchant Center Shopping portfolios synced directly with SEO query data.',
    requirements: [
      '5+ years managing $100k+/mo search & Shopping accounts',
      'Experience importing offline CRM conversion values to Smart Bidding',
      'Fluent with Merchant Center feed optimization and margin segmentation',
    ],
  },
  {
    id: 'digital-pr-lead',
    title: 'Content & Digital PR Lead',
    department: 'Content & PR',
    location: 'Remote (Global)',
    type: 'Full-time',
    summary:
      'Turn proprietary data studies and executive perspectives into high-authority earned media placements and trusted industry backlinks.',
    requirements: [
      'Demonstrated portfolio of earned placements in respected trade/national press',
      'Strong editorial instincts for research storytelling and journalist outreach',
      'Familiarity aligning link equity toward commercial pillar pages',
    ],
  },
  {
    id: 'analytics-engineer',
    title: 'Marketing Analytics & Tagging Engineer',
    department: 'Engineering & Data',
    location: 'Gazipur HQ / Remote',
    type: 'Full-time',
    summary:
      'Architect first-party server-side GTM deployments, Consent Mode v2 setups, BigQuery pipelines, and executive Looker Studio revenue dashboards.',
    requirements: [
      'Hands-on production experience with GA4, Server-Side GTM, and BigQuery SQL',
      'Comfort reconciling ad platforms against Salesforce, HubSpot, or Shopify orders',
      'Working knowledge of privacy-compliant measurement standards',
    ],
  },
  {
    id: 'cro-designer',
    title: 'Senior UX & Conversion Designer',
    department: 'Engineering & Data',
    location: 'Remote (Global)',
    type: 'Full-time',
    summary:
      'Design accessible, fast-loading landing pages, modular Figma design systems, and hypothesis-backed A/B experiments for high-growth client sites.',
    requirements: [
      'Strong portfolio showcasing conversion-focused web design and landing systems',
      'Experience pairing qualitative session analysis with quantitative test readouts',
      'Working familiarity with WCAG AA contrast, responsive grids, and Web Vitals',
    ],
  },
];

export const TOOL_ECOSYSTEM_GROUPS = [
  {
    group: 'Search & Intelligence',
    tools: ['Google Search Console API', 'Screaming Frog', 'Ahrefs', 'CrUX Field Data'],
  },
  {
    group: 'Paid Media & Retail',
    tools: ['Google Ads', 'Microsoft Ads', 'Merchant Center', 'Meta Ads', 'LinkedIn Ads', 'Amazon Ads'],
  },
  {
    group: 'Analytics & Cloud Data',
    tools: ['GA4', 'Server-Side GTM', 'BigQuery', 'Looker Studio', 'Cloud Run', 'PostHog'],
  },
  {
    group: 'Web, Commerce & CRM',
    tools: ['Shopify Plus', 'Next.js / React', 'Webflow', 'Klaviyo', 'HubSpot', 'Salesforce'],
  },
];

export const READINESS_CHECKLIST_ITEMS = [
  {
    id: 'crawl',
    area: 'Technical SEO',
    label: 'Important pages render core content cleanly in initial HTML and return 200 OK',
    weight: 10,
  },
  {
    id: 'cwv',
    area: 'Technical SEO',
    label: 'Core Web Vitals pass "Good" on mobile field data (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1)',
    weight: 10,
  },
  {
    id: 'schema',
    area: 'Technical SEO',
    label: 'Connected JSON-LD schema covers Organization, Service/Product, Breadcrumb, and FAQ',
    weight: 10,
  },
  {
    id: 'redirects',
    area: 'Technical SEO',
    label: 'No index bloat from filter parameters, orphan routes, or redirect chains',
    weight: 10,
  },
  {
    id: 'answer-first',
    area: 'AI Search (GEO)',
    label: 'Key commercial & guide pages open sections with concise, factual 40–60 word answers',
    weight: 10,
  },
  {
    id: 'citations',
    area: 'AI Search (GEO)',
    label: 'Brand publishes original data or benchmarks cited on third-party sites and press',
    weight: 10,
  },
  {
    id: 'ai-crawlers',
    area: 'AI Search (GEO)',
    label: 'robots.txt explicitly allows relevant search & retrieval crawlers to index public pages',
    weight: 10,
  },
  {
    id: 'paid-sync',
    area: 'Paid & Organic',
    label: 'Google Ads search terms and Search Console organic positions are audited together',
    weight: 10,
  },
  {
    id: 'ss-tracking',
    area: 'Data & Attribution',
    label: 'First-party server-side tagging and Consent Mode v2 are deployed and QA-tested',
    weight: 10,
  },
  {
    id: 'crm-join',
    area: 'Data & Attribution',
    label: 'Organic and paid leads reconcile directly against closed CRM revenue or net store margin',
    weight: 10,
  },
] as const;

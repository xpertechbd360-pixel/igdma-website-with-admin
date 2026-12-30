export const SITE_IMAGES = {
  aboutTeam: '/src/assets/images/about_team_collaboration_1798669342299.jpg',
  contactLounge: '/src/assets/images/contact_office_lounge_1798669342105.jpg',
} as const;

export interface PagePlanItem {
  route: string;
  pageName: string;
  intent: string;
  primaryCta: string;
  sections: { name: string; draftCopy: string }[];
}

export const WEBSITE_PAGES: PagePlanItem[] = [
  {
    route: '/',
    pageName: 'Home',
    intent: 'Brand & full-service digital marketing agency overview',
    primaryCta: 'Get Free Growth Audit',
    sections: [
      { name: 'Hero Split & Proof Bar', draftCopy: 'Lead with search-first full-funnel positioning, 4 verified KPIs, and client roster.' },
      { name: 'Services Architecture Overview', draftCopy: 'Showcase flagship Technical SEO plus 6 channel category cards linking directly into dedicated pages.' },
      { name: 'Interactive SEO & AI Search Lab', draftCopy: '5-pillar live diagnostic covering SERP Schema, AI Overviews (GEO), Core Web Vitals, Crawl Hygiene, and Attribution.' },
      { name: 'Featured Case Studies', draftCopy: 'Surface 2 lead client outcomes with adjacent quote linking out to /results.' },
      { name: '4-Phase Process & Insights', draftCopy: 'Show quarterly execution reel, 3 pillar playbooks, and closing audit invitation.' },
    ],
  },
  {
    route: '/services',
    pageName: 'Services Directory',
    intent: 'Commercial catalog for SEO, AI search, paid media, content, social, email, web & CRO',
    primaryCta: 'View Full Service Page',
    sections: [
      { name: 'Directory Header & Search', draftCopy: 'Live keyword search and 7 category tabs covering all 18 core marketing disciplines.' },
      { name: '18 Service Cards Grid', draftCopy: 'Asymmetric flagship card plus crisp unboxed cards routing to individual /services/:slug pages.' },
      { name: '4 Specialized Channels Strip', draftCopy: 'Quick-add buttons for Amazon Ads, ASO, ABM, and Reputation Management.' },
      { name: 'Engagement Model Matrix', draftCopy: 'Compare single-channel sprint, integrated retainer, and full-funnel partner scopes.' },
    ],
  },
  {
    route: '/services/:slug',
    pageName: 'Service Detail Pages (x18)',
    intent: 'High-intent commercial landing pages per discipline (SEO silos)',
    primaryCta: 'Include Service in Audit',
    sections: [
      { name: 'Service Hero & Fit', draftCopy: 'Breadcrumb, headline, business outcome, ideal buyer profile, and matched studio photography.' },
      { name: 'Deliverables & 3-Step Roadmap', draftCopy: 'Concrete outputs paired with Days 1–14, Days 15–60, and ongoing scale cadence.' },
      { name: 'Tooling, FAQ & Adjacent Proof', draftCopy: 'Actual platform stack, buyer objection answer, and matching client case study.' },
      { name: 'Prev / Next Service Navigation', draftCopy: 'Internal cross-links passing authority cleanly across related services.' },
    ],
  },
  {
    route: '/results',
    pageName: 'Case Studies & Industries',
    intent: 'Proof & vertical validation queries',
    primaryCta: 'Read Full Case Study',
    sections: [
      { name: 'Aggregate Proof Header', draftCopy: '$64.8M attributed revenue, +214% median lift, 98/100 CWV pass rate, 140+ migrations.' },
      { name: 'Filterable Case Studies Grid', draftCopy: 'Filter by E-commerce, B2B SaaS, Healthcare, or Paid & Email with full Challenge/Strategy summaries.' },
      { name: 'Executive Testimonials', draftCopy: 'Attributable quotes from VP Growth, CMO, and Head of E-commerce.' },
      { name: '6 Industry Playbooks', draftCopy: 'Tailored channel mixes and vertical benchmarks for SaaS, DTC, Health, Fintech, Travel, and EdTech.' },
    ],
  },
  {
    route: '/results/:id',
    pageName: 'Case Study Detail Pages (x4)',
    intent: 'Deep-dive conversion validation for bottom-funnel buyers',
    primaryCta: 'Request Similar Roadmap',
    sections: [
      { name: 'Photographic Hero & Metrics', draftCopy: 'Industry, timeframe, primary/secondary verified lift stats, and services deployed.' },
      { name: 'Challenge & Execution Breakdown', draftCopy: 'Before-state diagnosis, exact engineering/creative interventions, and attribution model.' },
      { name: 'Next Case Study & CTA', draftCopy: 'Seamless browsing across proof pages with direct audit pre-fill.' },
    ],
  },
  {
    route: '/insights',
    pageName: 'Insights & Playbooks Hub',
    intent: 'Topical authority, editorial guides & AI search citations',
    primaryCta: 'Read Full Guide',
    sections: [
      { name: 'Editorial Header & Topic Filter', draftCopy: 'Open practitioner methodology—no email gates required.' },
      { name: 'Featured Guide + Archive Grid', draftCopy: '4 pillar articles covering Technical SEO, GEO/AI Overviews, Paid+Organic Synergy, and Server-Side GA4.' },
      { name: 'Site Architecture Banner', draftCopy: 'Direct link to /blueprint showcasing this website’s full sitemap and design specs.' },
    ],
  },
  {
    route: '/insights/:id',
    pageName: 'Article / Guide Pages (x4)',
    intent: 'Long-form organic acquisition & E-E-A-T authority',
    primaryCta: 'Audit These Items on My Site',
    sections: [
      { name: 'Article Header & Author', draftCopy: 'Category, updated year, read time, and named senior practitioner attribution.' },
      { name: 'Key Takeaways Summary', draftCopy: 'Concise 3-point answer-first summary structured for readers and AI citation engines.' },
      { name: 'Structured Prose & Checklist', draftCopy: 'Readable 65ch column width with practical implementation checklist and related guides.' },
    ],
  },
  {
    route: '/pricing',
    pageName: 'Pricing & Growth Estimator',
    intent: 'Retainer transparency & budget qualification queries',
    primaryCta: 'Use This Plan in Free Audit',
    sections: [
      { name: '3 Engagement Tiers', draftCopy: 'Audit & Foundation Sprint, Growth Retainer, and Full-Funnel Partner with clear deliverables.' },
      { name: 'Interactive Channel-Mix Estimator', draftCopy: 'Pick industry, focus, and monthly budget to model channel split and 12-month revenue ranges.' },
      { name: 'Buyer FAQ Accordion', draftCopy: 'Direct answers on contracts, ownership, timelines, AI search, and dev collaboration.' },
    ],
  },
  {
    route: '/about',
    pageName: 'About & Leadership',
    intent: 'Agency trust, team E-E-A-T & global office discovery',
    primaryCta: 'Meet With Our Team',
    sections: [
      { name: 'Studio Hero & Story', draftCopy: 'Two friends, Avijit Shill and Hridoy Hossain, building IGDMA to simplify digital growth.' },
      { name: '4 Operating Principles', draftCopy: 'Code-level execution, CRM-reconciled proof, zero lock-ins, and 100% client account ownership.' },
      { name: 'Founders & Leadership', draftCopy: 'Real IGDMA founders and senior specialists matched directly to published guides and client delivery.' },
      { name: 'Office & Coverage', draftCopy: 'Gazipur, Bangladesh HQ serving international clients across global time zones.' },
    ],
  },
  {
    route: '/contact',
    pageName: 'Free Audit & Contact',
    intent: 'High-intent proposal submission & consultation booking',
    primaryCta: 'Request Free Audit',
    sections: [
      { name: 'Audit Expectations & Office Photo', draftCopy: 'Three-step breakdown of what ships before call #1, plus sunlit lounge photography.' },
      { name: 'Pre-filled Multi-Service Form', draftCopy: 'Supports all 22 services, budget tier selector, inline validation, and confirmation receipt.' },
      { name: 'Direct Contact Directory', draftCopy: 'Direct email, response time guarantee, and global office addresses.' },
    ],
  },
  {
    route: '/solutions',
    pageName: 'Solutions by Business Stage',
    intent: 'Enterprise, SMB, Franchise & Scale-up tailored agency programs',
    primaryCta: 'Scope This Program',
    sections: [
      { name: '4 Operating Models', draftCopy: 'Dedicated programs for Enterprise Omnichannel, SMB Growth, Franchise/Multi-Location, and Startup Scale-ups.' },
      { name: 'Technology Ecosystem', draftCopy: 'Search, Paid Media, Analytics/Cloud, and Web/CRM platform integration matrix.' },
      { name: 'Industries We Serve', draftCopy: 'Vertical playbooks across SaaS, E-commerce, Healthcare, Fintech, Travel, and EdTech.' },
    ],
  },
  {
    route: '/tools',
    pageName: 'Free Interactive Marketing Tools',
    intent: 'Lead-magnet utilities modeled on top SEO agency software ecosystems',
    primaryCta: 'Have Our Team Audit These Gaps',
    sections: [
      { name: 'SERP Snippet Previewer', draftCopy: 'Live Google desktop/mobile title & description preview with character counters and HTML export.' },
      { name: 'SEO & AI Readiness Check', draftCopy: '10-point interactive Technical SEO, GEO, Paid Sync, and Attribution self-assessment.' },
      { name: 'Channel-Mix Planner', draftCopy: 'Budget and industry allocation model feeding straight into /contact.' },
    ],
  },
  {
    route: '/careers',
    pageName: 'Careers & Open Roles',
    intent: 'Employer branding & senior talent recruitment across global studios',
    primaryCta: 'Apply Now',
    sections: [
      { name: 'Culture & Benefits', draftCopy: 'Senior-first pods, hybrid/remote flexibility, learning stipends, and health coverage.' },
      { name: 'Department-Filtered Roles', draftCopy: '6 open positions across Search & AI, Paid Media, Content & PR, and Engineering & Data.' },
      { name: 'Validated Application Modal', draftCopy: 'Direct role submission with link validation and instant confirmation receipt.' },
    ],
  },
  {
    route: '/blueprint',
    pageName: 'Website Plan & Design System',
    intent: 'Transparent sitemap, section drafts & engineering specification',
    primaryCta: 'Request Custom Site Architecture',
    sections: [
      { name: 'Full 14-Route Page Plan & Drafts', draftCopy: 'Interactive table documenting every page route, intent, section draft, and CTA.' },
      { name: 'Interactive Engineering Blueprint', draftCopy: 'Color tokens, typography scale, live cubic-bezier motion demo, Schema JSON-LD, and media specs.' },
    ],
  },
];

export interface LeadershipProfile {
  name: string;
  role: string;
  focus: string;
  bio: string;
  location: string;
}

export const LEADERSHIP_TEAM: LeadershipProfile[] = [
  {
    name: 'Avijit Shill',
    role: 'Co-Founder & Growth Lead',
    focus: 'SEO Strategy · AI Search (GEO) · Digital Growth',
    bio: 'Co-founded IGDMA after over two years collaborating on real-world digital growth projects—helping businesses navigate evolving search engines and AI discovery platforms.',
    location: 'Gazipur, Bangladesh',
  },
  {
    name: 'Hridoy Hossain',
    role: 'Co-Founder & Strategy Lead',
    focus: 'Technical SEO · Web Development · Paid Acquisition',
    bio: 'Co-founded IGDMA to turn complex marketing channels into practical, scalable systems combining modern web technology, creative strategy, and measurable performance.',
    location: 'Gazipur, Bangladesh',
  },
  {
    name: 'Search & AI Team',
    role: 'SEO & GEO Specialists',
    focus: 'On-Page · Off-Page · Schema · Content Clusters',
    bio: 'Dedicated practitioners focused on organic traffic growth, keyword architectures, structured data, and visibility across Google AI Overviews, ChatGPT, and Perplexity.',
    location: 'Remote · Worldwide',
  },
  {
    name: 'Media & Analytics Team',
    role: 'Performance & Data Specialists',
    focus: 'Paid Ads · Social Media · GA4 · Conversion Tracking',
    bio: 'Connects paid search, social media marketing, landing page UX, and analytics reporting directly to qualified leads and sustainable revenue.',
    location: 'Remote · Worldwide',
  },
];

export interface OfficeLocation {
  city: string;
  region: string;
  address: string;
  hours: string;
  timezone: string;
}

export const OFFICES: OfficeLocation[] = [
  {
    city: 'Gazipur, Bangladesh',
    region: 'IGDMA Headquarters',
    address: '174/1 North Chayabithi, Gazipur 1700, Bangladesh',
    hours: 'Sun–Thu · 9:00 AM – 7:00 PM BST',
    timezone: 'UTC+6',
  },
  {
    city: 'Direct Support',
    region: 'Phone & WhatsApp',
    address: 'Phone & WhatsApp: +880 19 560 029 896',
    hours: 'Email: contact@igdma.com',
    timezone: 'Fast response',
  },
  {
    city: 'Worldwide Clients',
    region: 'Global Remote Delivery',
    address: 'Serving businesses across North America, Europe, Middle East & Asia-Pacific',
    hours: 'Flexible international scheduling',
    timezone: 'igdma.com',
  },
];

export interface PricingTier {
  id: string;
  name: string;
  badge: string;
  priceLabel: string;
  billingNote: string;
  summary: string;
  budgetValue: string;
  defaultServices: string[];
  features: string[];
  highlighted?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'seo-starter',
    name: 'Search Engine Optimization (SEO)',
    badge: 'Flexible monthly · Starting rate',
    priceLabel: '$300+',
    billingNote: 'Per month · Long-term organic growth',
    summary:
      'Tailored SEO programs to boost search rankings, drive qualified organic traffic, and build stronger brand visibility and trust over time.',
    budgetValue: 'One-time audit or project',
    defaultServices: [
      'Technical & Enterprise SEO',
      'Content Strategy & Editorial SEO',
      'Local & Multi-Location SEO',
    ],
    features: [
      'Technical SEO audit, crawl fixes & on-page optimization',
      'High-intent keyword research & search mapping',
      'Meta tags, internal linking & structured data improvements',
      'Local SEO & Google Business Profile optimization',
      'Monthly progress reporting & growth recommendations',
    ],
  },
  {
    id: 'ai-search',
    name: 'AI Search Optimization (GEO)',
    badge: 'Most popular · Future-ready search',
    priceLabel: '$500+',
    billingNote: 'Per month · SEO + AI visibility',
    summary:
      'Smarter AI-powered search solutions built to help your business get discovered and cited across Google AI Overviews, ChatGPT, and Perplexity.',
    budgetValue: '$5k–$10k / month',
    highlighted: true,
    defaultServices: [
      'Technical & Enterprise SEO',
      'AI Search & GEO Optimization',
      'Content Strategy & Editorial SEO',
      'Analytics, GA4 & Attribution',
    ],
    features: [
      'Full SEO foundation plus Generative Engine Optimization (GEO)',
      'Answer-first content architecture & entity schema graphs',
      'AI-powered digital marketing & prompt visibility tracking',
      'Off-page brand corroboration & authority building',
      'Bi-weekly updates & unified search analytics dashboard',
    ],
  },
  {
    id: 'partner',
    name: 'Full Digital Marketing Partner',
    badge: 'Custom scope · Multi-channel',
    priceLabel: 'Custom',
    billingNote: 'Monthly, project, or hourly partnership',
    summary:
      'Comprehensive digital marketing combining SEO, AI search, social media marketing, paid advertising (PPC), web development, and conversion tracking.',
    budgetValue: '$10k–$25k / month',
    defaultServices: [
      'Technical & Enterprise SEO',
      'AI Search & GEO Optimization',
      'Paid Search & Google Shopping',
      'Paid Social Advertising',
      'Web Design & Landing Pages',
      'Conversion Rate Optimization (CRO)',
    ],
    features: [
      'Dedicated strategy combining SEO, PPC & Social Media Marketing',
      'Website design, development & landing page optimization',
      'Lead generation funnels & email marketing automation',
      'Performance tracking across Facebook, Instagram, LinkedIn & TikTok',
      'Direct founder consultation & scalable growth roadmap',
    ],
  },
];

export const OPERATING_PRINCIPLES = [
  {
    index: '01',
    title: 'Ship implementations, not slide decks',
    description:
      'Advice buried in a 90-page PDF rarely ships. Our team delivers repo-ready pull requests, schema JSON-LD, creative variations, email flows, and ad rebuilds directly inside your tools.',
  },
  {
    index: '02',
    title: 'Reconcile every channel to net revenue',
    description:
      'Impressions and vanity rankings hide wasted spend. Every channel reports into BigQuery or your CRM so marketing, product, and finance share one source of truth.',
  },
  {
    index: '03',
    title: 'Zero lock-ins, 100% client ownership',
    description:
      'Every ad account, GA4 property, creative raw file, and line of code lives directly in your company’s infrastructure from day one.',
  },
  {
    index: '04',
    title: 'Unify organic, AI search & paid media',
    description:
      'Siloed agencies bid against your own organic rankings and send mixed messages. One shared keyword and audience ledger keeps every dollar compounding.',
  },
];

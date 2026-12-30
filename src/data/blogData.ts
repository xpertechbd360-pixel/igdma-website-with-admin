import { IMAGES } from './agencyData';

export const BLOG_IMAGES = {
  aiPrism: '/src/assets/images/blog_ai_search_editorial_1798670119236.jpg',
  analyticsDesk: '/src/assets/images/blog_analytics_blueprint_1798670119685.jpg',
} as const;

export type BlogCategory =
  | 'All'
  | 'AI Search & GEO'
  | 'Technical SEO'
  | 'Paid Media'
  | 'Analytics & Data'
  | 'Creative & Content'
  | 'Company News'
  | 'Saved';

export interface BlogArticle {
  id: string;
  category: Exclude<BlogCategory, 'All' | 'Saved'>;
  publishedDate: string;
  readTime: string;
  featured?: boolean;
  editorsPick?: boolean;
  title: string;
  deck: string;
  excerpt: string;
  author: string;
  authorRole: string;
  authorLocation: string;
  image: string;
  quickSummary: string[];
  keyStat: { value: string; label: string; context: string };
  pullQuote: { text: string; attribution: string };
  sections: { heading: string; paragraphs: string[] }[];
  checklist: string[];
  topics: string[];
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'All',
  'AI Search & GEO',
  'Technical SEO',
  'Paid Media',
  'Analytics & Data',
  'Creative & Content',
  'Company News',
  'Saved',
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'geo-ai-search-guide',
    category: 'AI Search & GEO',
    publishedDate: 'Dec 18, 2026',
    readTime: '7 min read',
    featured: true,
    title: 'Inside the new era of search: How brands earn citations across AI answers',
    deck: 'From answer-first structuring to third-party corroboration, what our study of 150 commercial buyer prompts reveals about visibility inside Google AI Overviews, ChatGPT, and Perplexity.',
    excerpt:
      'What actually influences generative engine citations—from concise answer formatting and original research to third-party digital PR corroboration.',
    author: 'Elena Park',
    authorRole: 'Director of Search & AI Strategy',
    authorLocation: 'Remote · UK',
    image: BLOG_IMAGES.aiPrism,
    quickSummary: [
      'Pages that open key sections with concise 40–60 word direct answers earn significantly higher citation accuracy.',
      'Independent third-party corroboration across press, review sites, and industry reports matters as much as on-page copy.',
      'Fast server-rendered HTML and clean robots.txt access remain the non-negotiable foundation for real-time AI retrieval.',
    ],
    keyStat: {
      value: '3.2x',
      label: 'Higher share of AI citations',
      context: 'Across brands publishing original benchmarks & structured FAQ graphs',
    },
    pullQuote: {
      text: 'Generative engines don’t reward whoever repeats a keyword most often—they cite whoever states the clearest, most verifiable fact.',
      attribution: 'Elena Park, Director of Search & AI Strategy',
    },
    sections: [
      {
        heading: '1. Lead with clear, verifiable answers',
        paragraphs: [
          'Traditional blog posts often buried the actual answer beneath 400 words of throat-clearing introduction. Modern retrieval models extract compact, high-confidence passages directly beneath question-led headings.',
          'We structure core commercial pages and playbooks with an immediate 40–60 word summary followed by concrete methodology, transparent ranges, and real-world caveats that help both humans and models trust the claim.',
        ],
      },
      {
        heading: '2. Build entity authority beyond your own domain',
        paragraphs: [
          'AI answer engines constantly cross-check vendor descriptions against independent third-party mentions—trade publications, customer review directories, partner ecosystems, and original industry studies.',
          'Pairing technical entity schema with earned Digital PR ensures that what your site says about your pricing, capabilities, and differentiators matches what the rest of the web corroborates.',
        ],
      },
      {
        heading: '3. Measure prompt share alongside revenue',
        paragraphs: [
          'Rather than chasing vanity traffic screenshots, track 100–200 high-intent buyer prompts every month. Record whether engines cite you accurately, mention competitors instead, or surface outdated claims—then connect those findings straight to CRM-assisted pipeline.',
        ],
      },
    ],
    checklist: [
      'Verify relevant search & retrieval crawlers are permitted in robots.txt',
      'Publish at least one original benchmark or data study each year',
      'Align brand facts, pricing, and positioning across G2, Clutch, and press',
      'Format product comparisons cleanly with semantic HTML tables',
    ],
    topics: ['AI Overviews', 'GEO', 'Entity Schema', 'Digital PR'],
  },
  {
    id: 'technical-seo-checklist',
    category: 'Technical SEO',
    publishedDate: 'Dec 11, 2026',
    readTime: '9 min read',
    editorsPick: true,
    title: 'The 2026 Technical SEO & Core Web Vitals field manual',
    deck: 'How engineering-first teams eliminate crawl bloat, hit sub-1.5s mobile LCP, and ship CI/CD SEO guardrails before every deploy.',
    excerpt:
      'A practical engineering playbook covering crawl budget diagnostics, JavaScript rendering, structured data validation, and field LCP/INP targets.',
    author: 'Martin Alvarez',
    authorRole: 'Principal Search Engineer',
    authorLocation: 'Gazipur HQ',
    image: IMAGES.seoArchitecture,
    quickSummary: [
      'Prioritize real CrUX mobile field telemetry at p75 over synthetic desktop Lighthouse runs.',
      'Audit raw server logs quarterly to catch bots wasting budget on filter parameters and 404 chains.',
      'Automate canonical, robots.txt, and JSON-LD validation in pull requests before code hits production.',
    ],
    keyStat: {
      value: '-62%',
      label: 'Wasted crawler requests',
      context: 'Median drop within 60 days of faceted navigation cleanup',
    },
    pullQuote: {
      text: 'The highest-ROI technical SEO fix is rarely a new plugin—it’s removing friction between your product team’s deployments and Googlebot.',
      attribution: 'Martin Alvarez, Principal Search Engineer',
    },
    sections: [
      {
        heading: '1. Clean indexation before scaling content',
        paragraphs: [
          'Publishing hundreds of new articles on top of duplicate filter URLs or orphaned tag archives dilutes authority across your entire domain. Compare server-log crawl hits against your top revenue templates first.',
        ],
      },
      {
        heading: '2. Engineer server-rendered HTML and fast LCP',
        paragraphs: [
          'Ensure primary headings, descriptions, prices, and internal links exist in initial server HTML. Preload your single above-the-fold hero visual, size images responsively, and trim unused JavaScript blocking interaction on mid-tier mobile hardware.',
        ],
      },
      {
        heading: '3. Ship connected JSON-LD entity graphs',
        paragraphs: [
          'Connect Organization, Service or Product, Offer, BreadcrumbList, and FAQPage nodes using stable @id references so search engines parse your site hierarchy unambiguously.',
        ],
      },
    ],
    checklist: [
      'XML sitemaps list 200 OK canonical URLs exclusively',
      'Mobile LCP ≤ 1.8s, INP ≤ 100ms, CLS ≤ 0.05 in CrUX',
      'Redirect maps verified 1:1 for top 500 backlinked URLs',
      'Zero accidental noindex directives on commercial templates',
    ],
    topics: ['Core Web Vitals', 'Log Analysis', 'Migrations', 'Schema'],
  },
  {
    id: 'server-side-ga4-guide',
    category: 'Analytics & Data',
    publishedDate: 'Dec 04, 2026',
    readTime: '8 min read',
    editorsPick: true,
    title: 'Rebuilding marketing trust with server-side GA4 & warehouse attribution',
    deck: 'How modern data teams retire brittle browser pixels and align marketing, product, and finance on one reconciled net-revenue ledger.',
    excerpt:
      'A non-jargon guide to recovering lost conversion visibility, protecting user privacy, and aligning marketing dashboards with finance.',
    author: 'Sonia Desai',
    authorRole: 'Head of Marketing Data',
    authorLocation: 'Remote · APAC',
    image: BLOG_IMAGES.analyticsDesk,
    quickSummary: [
      'First-party server-side tagging reduces third-party script weight and improves mobile INP scores.',
      'Joining raw GA4 events with CRM closed-won deals in BigQuery settles channel-credit disputes.',
      'Automated QA anomaly alerts catch broken checkout or lead forms hours instead of weeks later.',
    ],
    keyStat: {
      value: '+29%',
      label: 'Recovered conversion visibility',
      context: 'Average improvement after Consent Mode v2 & server-side rollout',
    },
    pullQuote: {
      text: 'When every channel reports against backend cash instead of platform-claimed conversions, wasted spend disappears overnight.',
      attribution: 'Sonia Desai, Head of Marketing Data',
    },
    sections: [
      {
        heading: '1. Move tracking off the browser main thread',
        paragraphs: [
          'Loading dozens of pixels directly inside client-side tag managers degrades interaction speed and drops events silently. Proxying essential measurement pings through your own first-party subdomain protects reliability and privacy.',
        ],
      },
      {
        heading: '2. Reconcile marketing KPIs to net revenue',
        paragraphs: [
          'Export raw GA4 tables to BigQuery alongside Salesforce or HubSpot opportunities and store refunds. Report blended MER, net-new CAC, and payback window rather than inflated platform metrics.',
        ],
      },
    ],
    checklist: [
      'Configure first-party custom subdomain for server-side GTM',
      'Validate Consent Mode v2 signals across regional test sessions',
      'Automate Slack/email alerts for sudden conversion volume drops',
      'Keep ad platform revenue within 5% variance of backend orders',
    ],
    topics: ['GA4', 'Server-Side GTM', 'BigQuery', 'Attribution'],
  },
  {
    id: 'paid-organic-synergy',
    category: 'Paid Media',
    publishedDate: 'Nov 26, 2026',
    readTime: '6 min read',
    editorsPick: true,
    title: 'Stop paying for clicks you already own organically',
    deck: 'Inside the shared Search Console + Google Ads ledger our performance teams use to reallocate wasted branded spend into incremental growth.',
    excerpt:
      'How leading marketing teams connect Search Console query reports with Google Ads accounts to lift incremental revenue without raising ad spend.',
    author: 'Marcus Bennett',
    authorRole: 'VP of Performance Media',
    authorLocation: 'Remote · Global',
    image: IMAGES.paidCreative,
    quickSummary: [
      'Brands commonly spend 15%–28% of search budgets defending uncontested #1 organic positions.',
      'Importing offline CRM qualified pipeline values shifts Smart Bidding from cheap leads to real margin.',
      'High-CTR ad headlines accelerate organic title-tag experimentation from months to days.',
    ],
    keyStat: {
      value: '3.4x',
      label: 'Median Shopping ROAS',
      context: 'Across unified organic + paid search client portfolios',
    },
    pullQuote: {
      text: 'SEO and PPC shouldn’t compete for credit inside separate agency decks—they should share one keyword ledger.',
      attribution: 'Marcus Bennett, VP of Performance Media',
    },
    sections: [
      {
        heading: '1. Build one shared commercial query ledger',
        paragraphs: [
          'Join Google Ads search terms with Search Console organic positions in Looker Studio. Flag high-spend terms where you rank #1 organically with weak competitor ad pressure, then validate savings with geo-holdout tests.',
        ],
      },
      {
        heading: '2. Feed winning copy in both directions',
        paragraphs: [
          'Paid media produces statistically valid click-through reads in days. Promote winning value propositions straight into SEO title tags, and recycle converting organic FAQ objections into Google Ads sitelinks.',
        ],
      },
    ],
    checklist: [
      'Audit branded search spend against live auction insights',
      'Connect CRM lifecycle stages via offline conversion imports',
      'Prune low-intent research queries with shared negative lists',
      'Segment Shopping campaigns by gross margin tier',
    ],
    topics: ['Google Ads', 'Shopping', 'Incrementality', 'CRO'],
  },
  {
    id: 'editorial-content-compounding',
    category: 'Creative & Content',
    publishedDate: 'Nov 14, 2026',
    readTime: '6 min read',
    title: 'Why calm, authoritative editorial hubs outlast high-volume content mills',
    deck: 'Thin automated articles fade quickly. Here is how expert-led pillar guides, original visuals, and comparison pages compound qualified demos.',
    excerpt:
      'A practical framework for replacing generic blog calendars with reference-grade content systems that readers bookmark and journalists link to.',
    author: 'Elena Park',
    authorRole: 'Director of Search & AI Strategy',
    authorLocation: 'Remote · UK',
    image: IMAGES.contentStudio,
    quickSummary: [
      'Ten deeply researched practitioner guides consistently outperform a hundred generic summaries.',
      'Visual frameworks, original checklists, and candid comparison tables earn the most bookmarks and links.',
      'Quarterly refreshes of decaying winners frequently yield faster ROI than publishing net-new URLs.',
    ],
    keyStat: {
      value: '4.1x',
      label: 'Faster top-3 acquisition',
      context: 'Expert-edited topical clusters vs. standalone blog posts',
    },
    pullQuote: {
      text: 'Write the single page a senior practitioner would actually send to a teammate—and search performance follows.',
      attribution: 'Elena Park, Director of Search & AI Strategy',
    },
    sections: [
      {
        heading: '1. Start with bottom-of-funnel buyer clarity',
        paragraphs: [
          'Build comparison pages, migration guides, pricing explainers, and technical architecture walkthroughs before expanding into broad top-of-funnel tutorials.',
        ],
      },
      {
        heading: '2. Design for scanning and bookmarking',
        paragraphs: [
          'Pair comfortable 65-character prose measures with concise takeaway cards, clear subheadings, tabular data, and custom visuals that simplify complex decisions immediately.',
        ],
      },
    ],
    checklist: [
      'Interview internal subject-matter experts before drafting',
      'Link every pillar guide directly to its commercial service page',
      'Refresh top 20 traffic-decaying URLs every quarter',
      'Include transparent author bios and last-updated dates',
    ],
    topics: ['Content Strategy', 'E-E-A-T', 'Editorial UX', 'Digital PR'],
  },
  {
    id: 'igdma-ai-search-expansion',
    category: 'Company News',
    publishedDate: 'Oct 30, 2026',
    readTime: '4 min read',
    title: 'Introducing IGDMA’s expanded SEO, AI Search (GEO) & digital growth practices',
    deck: 'How founders Avijit Shill and Hridoy Hossain built IGDMA to bring SEO, Generative Engine Optimization, paid media, social media, and web development under one roof at igdma.com.',
    excerpt:
      'An update on our expanded AI Search Optimization (GEO) service, open-access marketing tools, and flexible partnership plans for growing businesses worldwide.',
    author: 'Avijit Shill',
    authorRole: 'Co-Founder, IGDMA',
    authorLocation: 'Gazipur, Bangladesh',
    image: IMAGES.heroStudio,
    quickSummary: [
      'SEO programs start from $300/month and AI Search Optimization (GEO) starts from $500/month with flexible partnerships.',
      'Free diagnostic tools—including our SERP Snippet Previewer and 10-point Readiness Check—are open with no sign-up.',
      'Direct founder-led communication via contact@igdma.com, phone, and WhatsApp for global clients.',
    ],
    keyStat: {
      value: '18+',
      label: 'Integrated growth services',
      context: 'Unified at igdma.com · Gazipur HQ serving businesses worldwide',
    },
    pullQuote: {
      text: 'We built IGDMA to take the complexity out of digital growth—so business owners can stay ahead of search and AI changes with confidence.',
      attribution: 'Avijit Shill & Hridoy Hossain, Co-Founders of IGDMA',
    },
    sections: [
      {
        heading: 'Built around how businesses actually grow today',
        paragraphs: [
          'Over the past years, business owners stopped asking for isolated SEO checklists or disconnected ad buying. They asked for one dependable growth partner able to improve search rankings, earn AI search citations, manage social media, and turn visits into measurable revenue.',
        ],
      },
      {
        heading: 'Open playbooks and free practitioner tools',
        paragraphs: [
          'Alongside our client work, we publish our exact SEO, GEO, and analytics playbooks plus free interactive tools openly on igdma.com—no gated PDFs, no gimmicks.',
        ],
      },
    ],
    checklist: [
      'Explore our 18 full service pages inside the Services Mega-Menu',
      'Try the free SERP Previewer and SEO/AI Readiness Check under Tools',
      'Reach us directly at contact@igdma.com or WhatsApp for a free audit report',
    ],
    topics: ['Announcement', 'IGDMA', 'AI Search'],
  },
];

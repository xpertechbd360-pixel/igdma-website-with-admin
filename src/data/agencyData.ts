export const IMAGES = {
  heroStudio: '/src/assets/images/hero_google_studio_1798662927431.jpg',
  seoArchitecture: '/src/assets/images/seo_architecture_feature_1798662928054.jpg',
  reelResearch: '/src/assets/images/reel_search_research_1798662929049.jpg',
  reelEngineering: '/src/assets/images/reel_technical_engineering_1798662928094.jpg',
  caseCommerce: '/src/assets/images/case_study_commerce_1798662929419.jpg',
  caseSaas: '/src/assets/images/case_study_saas_workspace_1798668999360.jpg',
  contentStudio: '/src/assets/images/content_editorial_studio_1798668999462.jpg',
  paidCreative: '/src/assets/images/paid_media_creative_shoot_1798668999844.jpg',
  caseHealthcare: '/src/assets/images/case_study_healthcare_clinic_1798668999799.jpg',
} as const;

export const CLIENT_BRANDS = [
  'Northfield Hardware',
  'Kestrel Data Systems',
  'Aurora Health Network',
  'Harborline Goods',
  'Solis Climate Tech',
  'Oakridge Financial',
] as const;

export interface HeroMetric {
  value: string;
  label: string;
  context: string;
}

export const HERO_METRICS: HeroMetric[] = [
  {
    value: '+214%',
    label: 'Organic pipeline growth',
    context: 'Median 12-month client lift',
  },
  {
    value: '98 / 100',
    label: 'Core Web Vitals pass rate',
    context: 'Field data at p75 mobile',
  },
  {
    value: '$64.8M',
    label: 'Attributed client revenue',
    context: 'Reconciled across GA4 & CRM',
  },
  {
    value: '18+',
    label: 'Integrated growth disciplines',
    context: 'SEO, AI search, paid, content & CRO',
  },
];

export interface SeoPillar {
  id: 'serp' | 'geo' | 'vitals' | 'crawl' | 'attribution';
  index: string;
  title: string;
  summary: string;
  engineeringNote: string;
  outcome: string;
}

export const SEO_PILLARS: SeoPillar[] = [
  {
    id: 'serp',
    index: '01',
    title: 'Entity & Rich Result Architecture',
    summary:
      'We structure pages around how search engines parse entities, buyer questions, and product attributes—winning high-CTR placements across classic and rich SERPs.',
    engineeringNote:
      'Validated JSON-LD graphs, canonical internal linking, and intent-matched title systems tested against Search Console CTR curves.',
    outcome: '+38% average organic click-through rate',
  },
  {
    id: 'geo',
    index: '02',
    title: 'AI Search & GEO Visibility',
    summary:
      'Buyers now discover vendors through Google AI Overviews, ChatGPT, and Perplexity. We engineer citation-worthy facts, original research, and structured entity signals.',
    engineeringNote:
      'Brand entity alignment, answer-first content formatting, clean crawler access rules, and third-party corroboration through digital PR.',
    outcome: '3.2x higher share of brand citations in AI answers',
  },
  {
    id: 'vitals',
    index: '03',
    title: 'Core Web Vitals & Edge Delivery',
    summary:
      'Speed is both a ranking signal and a conversion multiplier. Our engineers tune rendering paths, fonts, images, and caching directly beside your developers.',
    engineeringNote:
      'Sub-1.5s LCP, responsive INP interactions, and near-zero CLS engineered against real CrUX mobile field telemetry.',
    outcome: '98% of client templates pass all three metrics',
  },
  {
    id: 'crawl',
    index: '04',
    title: 'Crawl Budget & Indexation Hygiene',
    summary:
      'Large sites silently lose rankings to duplicate parameters, orphaned routes, and heavy JavaScript rendering. We diagnose raw server logs directly.',
    engineeringNote:
      'Server-log analysis, dynamic XML sitemaps, clean hreflang matrices, and automated CI checks before every production deploy.',
    outcome: '-62% wasted crawler requests on average',
  },
  {
    id: 'attribution',
    index: '05',
    title: 'Search-to-Revenue Attribution',
    summary:
      'Rankings only matter when finance trusts the pipeline report. We connect organic, AI referral, and paid sessions straight to qualified revenue.',
    engineeringNote:
      'First-party server-side tagging, BigQuery warehouse exports, and cohort-level payback models separating brand from non-brand demand.',
    outcome: '100% CRM-reconciled monthly reporting',
  },
];

export type ServiceCategory =
  | 'all'
  | 'seo'
  | 'paid'
  | 'content'
  | 'social'
  | 'web'
  | 'data';

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  whoItsFor: string;
  flagship?: boolean;
  metaNote: string;
  deliverables: string[];
  processSteps: string[];
  stack: string[];
  timeline: string;
  typicalOutcome: string;
  image?: string;
  faq: ServiceFaq;
}

export const SERVICE_CATEGORIES: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'seo', label: 'SEO & AI Search' },
  { id: 'paid', label: 'Paid Media' },
  { id: 'content', label: 'Content & PR' },
  { id: 'social', label: 'Social & Email' },
  { id: 'web', label: 'Web & CRO' },
  { id: 'data', label: 'Data & Tech' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'technical-seo',
    index: '01',
    category: 'seo',
    categoryLabel: 'SEO & AI Search',
    title: 'Technical & Enterprise SEO',
    shortDescription:
      'Our flagship discipline. Full-stack site architecture, log-file crawl diagnostics, JavaScript rendering audits, structured schema, and zero-loss migrations.',
    fullDescription:
      'Most marketing agencies stop at meta tags. Our search engineers work inside your codebase, CDN rules, and deployment pipeline to remove every structural barrier between your pages and search crawlers.',
    whoItsFor: 'Enterprise websites, SaaS platforms, marketplaces, and publishers with 1,000+ indexed URLs.',
    flagship: true,
    metaNote: 'Flagship service · Chosen first by 78% of new clients',
    deliverables: [
      'Complete crawl, indexation, and raw server log-file diagnostic',
      'Core Web Vitals engineering tickets prioritized by revenue value',
      'Automated JSON-LD schema templates (Product, FAQ, Organization, Article)',
      'Zero-loss domain, CMS, and headless architecture migrations',
      'CI/CD SEO regression checks preventing accidental de-indexing',
    ],
    processSteps: [
      'Days 1–14: Full crawl, log file, and rendering diagnostic with revenue sizing.',
      'Days 15–60: High-priority pull requests shipped beside your engineering team.',
      'Days 60+: Continuous monitoring, template optimization, and internal linking scale.',
    ],
    stack: ['Search Console API', 'BigQuery', 'Screaming Frog', 'Cloudflare', 'CrUX'],
    timeline: 'Ongoing retainer · First audit shipped in 14 days',
    typicalOutcome: '+140% to +260% non-brand organic traffic in 12 months',
    image: IMAGES.seoArchitecture,
    faq: {
      question: 'Do you implement technical fixes or only send audit decks?',
      answer:
        'We write production-ready tickets, schema JSON-LD, redirect maps, and—when granted repository access—open pull requests directly alongside your engineers.',
    },
  },
  {
    id: 'ai-search-geo',
    index: '02',
    category: 'seo',
    categoryLabel: 'SEO & AI Search',
    title: 'AI Search & GEO Optimization',
    shortDescription:
      'Generative Engine Optimization for Google AI Overviews, ChatGPT, Perplexity, and Gemini so your brand is cited directly in buyer answers.',
    fullDescription:
      'Zero-click and conversational search require a new playbook. We align your entity footprint, concise answer architecture, structured data, and third-party authority mentions so large language models recommend your brand accurately.',
    whoItsFor: 'B2B software, healthcare, financial, and consumer brands competing in high-research buying journeys.',
    metaNote: 'GEO · AEO · AI Overviews',
    deliverables: [
      'Baseline AI visibility audit across 150+ commercial buyer prompts',
      'Answer-first page restructuring and verifiable citation formatting',
      'Knowledge Graph, Wikidata, and third-party entity consistency cleanup',
      'Original data assets engineered to earn authoritative web citations',
      'Monthly prompt-share tracking alongside Search Console impressions',
    ],
    processSteps: [
      'Audit how major AI engines currently describe you versus top competitors.',
      'Rebuild core commercial and comparison pages for clear factual retrieval.',
      'Expand third-party corroboration via digital PR and expert contributor quotes.',
    ],
    stack: ['Search Console', 'Structured Schema', 'Prompt Benchmarking', 'Digital PR'],
    timeline: '90-day visibility sprint · Monthly share-of-voice reporting',
    typicalOutcome: '3.2x more brand citations across AI answers in 6 months',
    faq: {
      question: 'Does optimizing for AI search hurt traditional Google SEO?',
      answer:
        'No—clarity, strong technical crawlability, original data, and authoritative citations compound rankings in both classic Google results and AI Overviews.',
    },
  },
  {
    id: 'ecommerce-seo',
    index: '03',
    category: 'seo',
    categoryLabel: 'SEO & AI Search',
    title: 'E-commerce & Programmatic SEO',
    shortDescription:
      'Scalable category taxonomies, faceted navigation control, product schema parity, and programmatic landing pages built to convert commercial queries.',
    fullDescription:
      'Online stores leave millions on the table through duplicate filter URLs, thin product descriptions, and orphaned seasonal collections. We turn large catalogs into clean, high-converting search engines.',
    whoItsFor: 'Shopify Plus, headless commerce, and multi-brand retailers scaling SKU-level organic revenue.',
    metaNote: 'Shopify · Headless · Scale',
    deliverables: [
      'Faceted filter canonicalization and crawl-trap elimination',
      'Collection page hierarchy built around non-brand purchase intent',
      'Product, Review, Shipping, and Return Offer schema validation',
      'Programmatic comparison, compatibility, and use-case landing systems',
      'Out-of-stock handling and seasonal URL retention workflows',
    ],
    processSteps: [
      'Map catalog attributes against real search demand and gross margin tiers.',
      'Clean index bloat from tags, colors, pagination, and internal search pages.',
      'Deploy enriched collection templates and internal cross-linking blocks.',
    ],
    stack: ['Shopify Plus', 'Merchant Center', 'BigQuery', 'Ahrefs', 'Screaming Frog'],
    timeline: 'Ongoing retainer · Catalog rebuild in 45 days',
    typicalOutcome: '+165% median non-brand organic revenue growth',
    faq: {
      question: 'How do you handle thousands of product variants without duplicate content?',
      answer:
        'We canonicalize pure variants to primary parent URLs while promoting high-demand attribute combinations into clean, indexable landing pages with unique copy and links.',
    },
  },
  {
    id: 'local-seo',
    index: '04',
    category: 'seo',
    categoryLabel: 'SEO & AI Search',
    title: 'Local & Multi-Location SEO',
    shortDescription:
      'Google Business Profile optimization, Map Pack visibility, review velocity workflows, and location landing pages across 5 to 500+ branches.',
    fullDescription:
      'High-intent local buyers call or book directly from the map pack. We standardize NAP citations, build localized service pages that rank beyond your street block, and turn happy customers into steady review signals.',
    whoItsFor: 'Healthcare networks, home services, legal groups, retail chains, and hospitality brands.',
    metaNote: 'Map Pack · GBP · Reviews',
    deliverables: [
      'Google Business Profile audit, category tuning, and posting cadence',
      'Automated local citation accuracy across Apple, Bing, and core directories',
      'Fast, localized landing page templates with LocalBusiness schema',
      'QR and SMS post-visit review generation & response playbooks',
      'Geo-grid ranking heatmaps segmented by neighborhood and service',
    ],
    processSteps: [
      'Verify and unify every location profile, service area, and phone tracking number.',
      'Launch high-converting local pages with genuine branch imagery and team bios.',
      'Scale review volume and local community links to defend top-3 Map Pack slots.',
    ],
    stack: ['Google Business Profile API', 'BrightLocal', 'CallRail', 'Looker Studio'],
    timeline: '6-week foundation · Monthly multi-location growth',
    typicalOutcome: '+118% increase in calls, directions, and local bookings',
    faq: {
      question: 'Can you manage hundreds of locations without generic doorway pages?',
      answer:
        'Yes. Every location page draws from real local attributes—staff, services, patient/client reviews, transit notes, and localized FAQs.',
    },
  },
  {
    id: 'international-seo',
    index: '05',
    category: 'seo',
    categoryLabel: 'SEO & AI Search',
    title: 'International & Hreflang SEO',
    shortDescription:
      'Multi-region URL architecture, hreflang governance, native-speaker keyword transcreation, and regional search engine expansion.',
    fullDescription:
      'Direct word-for-word translation fails to rank internationally. We design subfolder, subdomain, or ccTLD strategies tailored to each market so your regional sites support rather than cannibalize each other.',
    whoItsFor: 'Global SaaS, travel, and e-commerce teams expanding across North America, Europe, and APAC.',
    metaNote: 'Global · Multi-language',
    deliverables: [
      'Domain architecture selection (ccTLD vs. subfolder) and migration plan',
      'Automated XML sitemap and HTML hreflang validation matrix',
      'Native-market keyword research and search intent localization',
      'Regional SERP competitor benchmarking and local link acquisition',
    ],
    processSteps: [
      'Model addressable demand per country and language before launch.',
      'Implement error-free hreflang tags and localized currency/unit formatting.',
      'Build market-specific editorial hubs with native subject-matter editors.',
    ],
    stack: ['Search Console', 'DeepL Pro + Native Editors', 'Screaming Frog', 'Cloudflare'],
    timeline: '6–8 week market rollout · Quarterly regional sprints',
    typicalOutcome: '+92% qualified international organic sessions',
    faq: {
      question: 'Should we use subfolders or country-code domains?',
      answer:
        'Subfolders usually consolidate authority fastest for B2B and SaaS brands, while established consumer brands in competitive regions sometimes benefit from ccTLDs. We model the tradeoff with your engineering team.',
    },
  },
  {
    id: 'paid-search-shopping',
    index: '06',
    category: 'paid',
    categoryLabel: 'Paid Media',
    title: 'Paid Search & Google Shopping',
    shortDescription:
      'High-intent Google Ads, Microsoft Ads, Performance Max, and Merchant Center feed engineering calibrated against organic SEO rankings.',
    fullDescription:
      'Instead of bidding against your own #1 organic positions, we unify paid and organic query reports so every dollar captures incremental commercial demand and feeds real CRM margin data back to bidding algorithms.',
    whoItsFor: 'Lead generation, B2B SaaS, and e-commerce teams spending $15k–$500k+/month in search.',
    metaNote: 'Google Ads · PMax · Bing',
    deliverables: [
      'Incrementality-focused Search, Microsoft Ads & Shopping rebuild',
      'Merchant Center feed enrichment, title testing, and margin labels',
      'Shared negative keyword governance synced with organic rankings',
      'Offline CRM conversion imports (HubSpot/Salesforce) to Smart Bidding',
      'Weekly pacing, auction-insights, and wasted-spend pruning',
    ],
    processSteps: [
      'Audit historical query waste, conversion tracking errors, and brand overlap.',
      'Rebuild account structure by commercial margin and buyer readiness.',
      'Test ad copy, assets, and landing pages weekly with profit-based targets.',
    ],
    stack: ['Google Ads', 'Microsoft Ads', 'Merchant Center', 'Server-Side GTM'],
    timeline: 'Continuous management · Weekly optimization cadence',
    typicalOutcome: '3.4x median ROAS · -28% cost per qualified lead',
    faq: {
      question: 'How do you keep Performance Max from cannibalizing branded search?',
      answer:
        'We apply strict brand exclusions, separate branded search campaigns, optimize feed quality, and measure true net-new revenue inside your analytics warehouse.',
    },
  },
  {
    id: 'paid-social',
    index: '07',
    category: 'paid',
    categoryLabel: 'Paid Media',
    title: 'Paid Social Advertising',
    shortDescription:
      'Full-funnel Meta, LinkedIn, TikTok, and Pinterest campaigns pairing sharp creative testing with clean server-side conversion signals.',
    fullDescription:
      'Creative is now the primary targeting lever across social platforms. We run structured creative sprints alongside disciplined audience and funnel economics to acquire net-new buyers profitably.',
    whoItsFor: 'DTC e-commerce, consumer apps, and B2B teams targeting exact job titles and buying committees.',
    metaNote: 'Meta · LinkedIn · TikTok',
    deliverables: [
      'Channel mix strategy across Meta, LinkedIn, TikTok, and Pinterest',
      'Monthly static, motion, and short-form video creative testing briefs',
      'Conversions API (CAPI) and Enhanced Conversions setup',
      'B2B LinkedIn ABM matched audiences synced straight from CRM stages',
      'Creative fatigue tracking and cohort CAC/LTV reporting',
    ],
    processSteps: [
      'Diagnose hook-rate, hold-rate, and landing page conversion drop-offs.',
      'Launch weekly creative batches testing angles, proof points, and formats.',
      'Scale winning ad sets only when blended MER and payback stay healthy.',
    ],
    stack: ['Meta Ads', 'LinkedIn Campaign Manager', 'TikTok Ads', 'Conversions API'],
    timeline: 'Bi-weekly creative testing · Weekly budget pacing',
    typicalOutcome: '+47% paid social return on ad spend in 90 days',
    image: IMAGES.paidCreative,
    faq: {
      question: 'Do you produce ad creative or only manage media buying?',
      answer:
        'Both. Our studio writes scripts, builds static/carousel systems, directs product shoots, and edits performance variations engineered for each placement.',
    },
  },
  {
    id: 'programmatic-display',
    index: '08',
    category: 'paid',
    categoryLabel: 'Paid Media',
    title: 'Programmatic Display & Retargeting',
    shortDescription:
      'Brand-safe display, connected TV (CTV), Demand Gen, and dynamic retargeting that keeps high-value prospects moving toward purchase.',
    fullDescription:
      'Most buyers need multiple touchpoints before converting. We cut spammy ad placements, cap wasted frequency, and orchestrate calm, relevant remarketing across display, Gmail, Discover, and streaming screens.',
    whoItsFor: 'Brands with longer sales cycles, considered purchases, or high-LTV returning customers.',
    metaNote: 'CTV · Demand Gen · Display',
    deliverables: [
      'Google Demand Gen, DV360, and dynamic product retargeting setup',
      'Strict placement exclusion lists and brand-safety governance',
      'Frequency capping and sequential storytelling by funnel stage',
      'Geo-lift and view-through incrementality verification',
    ],
    processSteps: [
      'Segment high-intent visitors by product viewed, time on site, and stage.',
      'Match clean display and CTV creative to the next logical buyer objection.',
      'Eliminate low-quality inventory weekly using log-level placement checks.',
    ],
    stack: ['Google Demand Gen', 'DV360', 'StackAdapt', 'GA4'],
    timeline: 'Ongoing campaign management · Monthly lift reviews',
    typicalOutcome: '-31% blended retargeting CPA with higher assist rate',
    faq: {
      question: 'How do you avoid wasting budget on low-quality mobile apps and games?',
      answer:
        'We exclude mobile app categories and made-for-advertising domains up front, relying on curated publisher allowlists and regular placement audits.',
    },
  },
  {
    id: 'content-marketing',
    index: '09',
    category: 'content',
    categoryLabel: 'Content & PR',
    title: 'Content Strategy & Editorial SEO',
    shortDescription:
      'Pillar-cluster editorial hubs, bottom-of-funnel comparison pages, original research reports, and product-led articles built for real buyers.',
    fullDescription:
      'We reject thin, generic blog posts. Subject-matter editors collaborate with search data analysts to publish reference-grade guides, comparison matrices, and tools that rank, earn citations, and drive demos.',
    whoItsFor: 'Brands building defensible organic demand, authority, and lower blended CAC.',
    metaNote: 'Editorial · Pillar Hubs',
    deliverables: [
      'Topical authority map prioritizing commercial and bottom-funnel terms',
      'Detailed content briefs aligned to SERP intent and E-E-A-T standards',
      'Expert-edited long-form guides, product comparisons, and landing pages',
      'Quarterly content refresh sprints reviving decaying traffic winners',
      'Custom visual explainers, diagrams, and interactive tables',
    ],
    processSteps: [
      'Audit existing content for traffic decay, gaps, and keyword cannibalization.',
      'Build revenue-first pillar pages linked tightly to commercial service pages.',
      'Review performance every 60 days to update winners and prune dead weight.',
    ],
    stack: ['Ahrefs', 'Clearscope', 'Custom NLP Clustering', 'Editorial CMS'],
    timeline: 'Monthly publishing cadence · 4–12 assets/month',
    typicalOutcome: '4.1x faster top-3 keyword acquisition and demo assists',
    image: IMAGES.contentStudio,
    faq: {
      question: 'How do you ensure articles sound authoritative and human?',
      answer:
        'Every piece starts with an interview or brief from real practitioners, includes original examples or data, and passes strict editorial fact-checking before publishing.',
    },
  },
  {
    id: 'digital-pr-links',
    index: '10',
    category: 'content',
    categoryLabel: 'Content & PR',
    title: 'Digital PR & Link Building',
    shortDescription:
      'Data-driven PR campaigns, journalist outreach, and white-hat editorial placements that build real domain authority and brand mentions.',
    fullDescription:
      'Links and unlinked brand mentions remain critical trust signals for both Google Search and AI answer engines. We earn placements in respected industry and national publications—never spammy link farms.',
    whoItsFor: 'Ambitious sites stuck on page two behind stronger legacy competitors.',
    metaNote: 'Earned Media · Backlinks',
    deliverables: [
      'Backlink gap and anchor-text safety audit against top 5 competitors',
      'Original survey and proprietary data studies pitched to journalists',
      'Reactive newsroom commentary and expert quote placements',
      'Unlinked brand mention reclamation and broken-link recovery',
      'Transparent monthly coverage report with DR, traffic, and link status',
    ],
    processSteps: [
      'Analyze which authoritative publications already link to your category peers.',
      'Package genuinely newsworthy data stories and executive perspectives.',
      'Point earned authority strategically to commercial pillar pages.',
    ],
    stack: ['Muck Rack', 'Ahrefs', 'Google Trends', 'Census & Survey Panels'],
    timeline: 'Ongoing monthly outreach · First placements in 3–5 weeks',
    typicalOutcome: '18–45 high-authority earned placements per quarter',
    faq: {
      question: 'Do you ever buy links or use private blog networks (PBNs)?',
      answer:
        'Never. Paid link schemes risk severe manual penalties. Every backlink comes from legitimate editorial coverage earned through data, research, and expert commentary.',
    },
  },
  {
    id: 'video-youtube-seo',
    index: '11',
    category: 'content',
    categoryLabel: 'Content & PR',
    title: 'Video Production & YouTube SEO',
    shortDescription:
      'Search-indexed YouTube strategy, product explainers, short-form reels, and video ads engineered to grow branded search demand.',
    fullDescription:
      'YouTube is the world’s second-largest search engine and a prime surface inside Google video carousels and AI summaries. We script, optimize, and distribute video that teaches buyers and builds lasting trust.',
    whoItsFor: 'Software, consumer hardware, education, and services explaining complex value clearly.',
    metaNote: 'YouTube · Reels · Creative',
    deliverables: [
      'YouTube keyword research, channel architecture, and playlist silos',
      'Retention-focused scripting, hooks, chaptering, and thumbnail A/B tests',
      'Cross-platform short-form cutdowns for Reels, Shorts, and LinkedIn',
      'VideoObject schema markup and embedded landing page video players',
    ],
    processSteps: [
      'Identify high-intent tutorial, comparison, and review topics on YouTube.',
      'Produce clear educational videos with tested titles and clean visuals.',
      'Embed videos inside ranking blog and product pages to boost engagement.',
    ],
    stack: ['YouTube Studio', 'Google Video Ads', 'Figma', 'Adobe Premiere'],
    timeline: 'Monthly creative sprint · Bi-weekly retention review',
    typicalOutcome: '+54% year-over-year branded search demand',
    faq: {
      question: 'Can you optimize videos our internal team already recorded?',
      answer:
        'Yes. We handle packaging—keyword titles, descriptions, chapters, transcripts, thumbnails, and video schema—as well as full production when needed.',
    },
  },
  {
    id: 'organic-social-media',
    index: '12',
    category: 'social',
    categoryLabel: 'Social & Email',
    title: 'Organic Social & Community',
    shortDescription:
      'Strategic LinkedIn, Instagram, TikTok, and X programs focused on audience trust, executive thought leadership, and social search discovery.',
    fullDescription:
      'Organic social works when it shares real insight instead of filler holiday posts. We build repeatable content engines, founder-led LinkedIn programs, and responsive community management that warms up pipeline.',
    whoItsFor: 'B2B brands scaling founder authority and consumer brands nurturing loyal communities.',
    metaNote: 'LinkedIn · Instagram · TikTok',
    deliverables: [
      'Platform-specific voice guidelines, content pillars, and monthly calendars',
      'Executive ghostwriting and carousel design for LinkedIn growth',
      'Social SEO caption keyword strategy for TikTok and Instagram search',
      'Active comment engagement, DM routing, and monthly sentiment snapshots',
    ],
    processSteps: [
      'Audit top-performing formats, audience questions, and competitor gaps.',
      'Batch-produce cohesive editorial calendars reviewed once per month.',
      'Turn high-engagement organic posts straight into tested paid social ads.',
    ],
    stack: ['Sprout Social', 'LinkedIn Analytics', 'Figma', 'Notion'],
    timeline: 'Monthly retainer · Weekly publishing cadence',
    typicalOutcome: '+126% average organic engagement and profile conversions',
    faq: {
      question: 'How do you measure ROI from organic social media?',
      answer:
        'We track qualified website referrals, branded search lift, newsletter signups, and self-reported "how did you hear about us" pipeline attribution alongside engagement.',
    },
  },
  {
    id: 'email-crm-automation',
    index: '13',
    category: 'social',
    categoryLabel: 'Social & Email',
    title: 'Email, SMS & Lifecycle Automation',
    shortDescription:
      'Retention flows, behavioral segmentation, deliverability engineering, and newsletter programs inside Klaviyo, HubSpot, and Braze.',
    fullDescription:
      'Acquiring traffic is expensive; turning first-time visitors into repeat buyers is where margins compound. We architect automated welcome, abandon, onboarding, win-back, and VIP flows with crisp copy and spotless deliverability.',
    whoItsFor: 'E-commerce brands maximizing repeat LTV and B2B teams nurturing long-cycle leads.',
    metaNote: 'Klaviyo · HubSpot · SMS',
    deliverables: [
      'Full lifecycle audit covering deliverability, DMARC/SPF/DKIM, and list health',
      'Automated welcome, browse/cart recovery, post-purchase, and win-back flows',
      'Behavioral segmentation by purchase frequency, margin, and engagement',
      'Design-system email templates tested cleanly across dark and mobile clients',
      'Monthly campaign calendar with subject-line and send-time testing',
    ],
    processSteps: [
      'Stabilize sender reputation and fix broken checkout or signup triggers.',
      'Launch high-ROI core automated flows within the first 30 days.',
      'Layer segmented campaigns and SMS drops around launches and seasonal peaks.',
    ],
    stack: ['Klaviyo', 'HubSpot', 'Braze', 'Postmark', 'Litmus'],
    timeline: 'Core flows live in 30 days · Ongoing optimization',
    typicalOutcome: '28%–38% of total store revenue driven by email & SMS',
    faq: {
      question: 'How do you protect email deliverability with stricter Gmail/Yahoo rules?',
      answer:
        'We configure strict SPF, DKIM, and DMARC alignment, one-click unsubscribe headers, engagement-based suppression windows, and gradual warming for new segments.',
    },
  },
  {
    id: 'influencer-affiliate',
    index: '14',
    category: 'social',
    categoryLabel: 'Social & Email',
    title: 'Influencer, Creator & Affiliate',
    shortDescription:
      'Vetted creator partnerships, UGC whitelisting, and performance-based affiliate programs driving trusted third-party recommendations.',
    fullDescription:
      'Shoppers trust independent voices before clicking ads. We recruit brand-aligned creators, negotiate usage rights for paid amplification, and manage clean affiliate commission structures.',
    whoItsFor: 'DTC consumer, SaaS partner ecosystems, and lifestyle brands scaling word-of-mouth.',
    metaNote: 'Creators · UGC · Affiliates',
    deliverables: [
      'Creator discovery, audience authenticity checks, and contracting',
      'Creative briefs allowing natural storytelling that retains viewer trust',
      'Paid usage licensing for Spark Ads and Meta Partnership Ads',
      'Affiliate platform onboarding, coupon control, and payout tracking',
    ],
    processSteps: [
      'Build a curated roster matching your exact buyer demographic and tone.',
      'Ship products or trial access with structured tracking links and briefs.',
      'Amplify top-converting organic creator posts with paid budget.',
    ],
    stack: ['Impact', 'PartnerStack', 'GRIN', 'TikTok Creator Marketplace'],
    timeline: 'Monthly seeding & campaign waves',
    typicalOutcome: '2.9x blended creator & affiliate return on investment',
    faq: {
      question: 'How do you avoid fake followers and inflated creator metrics?',
      answer:
        'We inspect comment quality, audience geography, historical view consistency, and past sponsor retention—never relying on follower counts alone.',
    },
  },
  {
    id: 'cro-experimentation',
    index: '15',
    category: 'web',
    categoryLabel: 'Web & CRO',
    title: 'Conversion Rate Optimization (CRO)',
    shortDescription:
      'Qualitative UX research, funnel diagnostics, checkout simplification, and statistically valid A/B testing turning existing traffic into revenue.',
    fullDescription:
      'Doubling your conversion rate cuts acquisition costs in half across every channel simultaneously. We diagnose friction through heatmaps, session replays, and user polls—then validate improvements with disciplined experiments.',
    whoItsFor: 'High-traffic sites (20k+ monthly visits) looking to maximize ROI from SEO and paid ads.',
    metaNote: 'A/B Testing · UX Audits',
    deliverables: [
      'Heuristic, scroll-depth, form-drop-off, and checkout friction audit',
      'Quantitative funnel mapping in GA4/PostHog paired with session replays',
      'Prioritized hypothesis backlog scored by impact, confidence, and effort',
      'Low-flicker A/B and multivariate test implementation and QA',
      'Clear test readouts documenting wins, losses, and rollout specs',
    ],
    processSteps: [
      'Pinpoint the exact templates and device viewports leaking the most revenue.',
      'Design and ship 2–4 clean, hypothesis-driven experiments each month.',
      'Roll winning variants into your core design system permanently.',
    ],
    stack: ['PostHog', 'VWO', 'Microsoft Clarity', 'GA4', 'Figma'],
    timeline: '2–4 validated experiments shipped per month',
    typicalOutcome: '+31% average lift in demo, lead, and checkout conversion',
    faq: {
      question: 'What if our site does not have enough traffic for classic A/B tests?',
      answer:
        'We combine qualitative usability testing, five-second clarity tests, form simplification, and sequential before/after cohorts so you still capture measurable lift.',
    },
  },
  {
    id: 'web-design-landing-pages',
    index: '16',
    category: 'web',
    categoryLabel: 'Web & CRO',
    title: 'Web Design, UX & Landing Pages',
    shortDescription:
      'SEO-native websites, high-converting PPC landing pages, and modular design systems built for accessibility, clarity, and speed.',
    fullDescription:
      'Beautiful websites still fail when built without search hierarchy and conversion structure. Our designers and frontend engineers build calm, accessible marketing sites and campaign landing pages engineered to rank from day one.',
    whoItsFor: 'Growing brands replatforming outdated sites or scaling paid acquisition landing tests.',
    metaNote: 'UX/UI · Webflow · React',
    deliverables: [
      'Information architecture, wireframes, and SEO-safe URL mapping',
      'Responsive Figma component libraries built for WCAG AA contrast',
      'High-speed builds in React/Next.js, Webflow, or Shopify Plus',
      'Dedicated message-matched landing page templates for Google & Meta Ads',
      'Pre-launch technical SEO QA and redirect verification',
    ],
    processSteps: [
      'Align page architecture with top commercial keywords and buyer questions.',
      'Design modular, accessible layouts focusing on one clear action per band.',
      'Engineer fast, lightweight templates passing Core Web Vitals before launch.',
    ],
    stack: ['Figma', 'React', 'Next.js', 'Webflow', 'Shopify Plus'],
    timeline: '4–10 week site builds · 5-day landing page sprints',
    typicalOutcome: '+42% higher lead conversion post-redesign',
    faq: {
      question: 'Do you protect our existing SEO rankings during a website redesign?',
      answer:
        'Yes. Every redesign includes a full URL inventory, 1:1 redirect map, preserved heading hierarchy, structured schema migration, and post-launch crawl verification.',
    },
  },
  {
    id: 'analytics-attribution',
    index: '17',
    category: 'data',
    categoryLabel: 'Data & Tech',
    title: 'Analytics, GA4 & Attribution',
    shortDescription:
      'Clean GA4 event taxonomies, Consent Mode v2 compliance, server-side GTM, BigQuery pipelines, and executive Looker Studio dashboards.',
    fullDescription:
      'Growth stalls when marketing, product, and finance report different numbers. We build durable, privacy-first measurement infrastructure so every channel decision rests on reconciled revenue truth.',
    whoItsFor: 'Teams tired of broken tags, missing ad conversions, and conflicting spreadsheet reports.',
    metaNote: 'GA4 · BigQuery · GTM',
    deliverables: [
      'Complete analytics audit and documented GA4 event taxonomy',
      'First-party server-side tagging hosted in your own cloud project',
      'Consent Mode v2 and regional privacy compliance setup',
      'CRM-to-warehouse joins powering Looker Studio revenue dashboards',
      'Multi-touch and incrementality modeling separating brand vs. non-brand',
    ],
    processSteps: [
      'Audit existing trackers, duplicate events, and attribution discrepancies.',
      'Deploy clean server-side containers with automated QA validation.',
      'Deliver role-based dashboards tailored to executives and channel leads.',
    ],
    stack: ['GA4', 'BigQuery', 'Server-Side GTM', 'Cloud Run', 'Looker Studio'],
    timeline: '4-week implementation · Ongoing governance',
    typicalOutcome: '+29% recovered conversion visibility under consent rules',
    faq: {
      question: 'Do we keep full ownership of our analytics accounts and data warehouse?',
      answer:
        '100%. Everything is deployed inside your own GA4 properties, GTM containers, and cloud billing project with clean documentation.',
    },
  },
  {
    id: 'web-performance',
    index: '18',
    category: 'data',
    categoryLabel: 'Data & Tech',
    title: 'Web Performance & Core Web Vitals',
    shortDescription:
      'Frontend engineering sprints focused on LCP, INP, JS bundle trimming, responsive media pipelines, and resilient edge caching.',
    fullDescription:
      'Every extra second of mobile load time quietly taxes both organic visibility and paid ROAS. We refactor blocking scripts, fonts, and images directly inside modern frontend stacks.',
    whoItsFor: 'Engineering and marketing teams seeing poor mobile CrUX scores or sluggish pages.',
    metaNote: 'LCP · INP · CLS · Edge',
    deliverables: [
      'JavaScript bundle audit, tree-shaking, and code-splitting refactor',
      'Responsive AVIF/WebP image pipelines and critical font subsetting',
      'CDN edge caching headers and stale-while-revalidate rules',
      'Third-party tag governance to eliminate main-thread blocking',
      'Continuous Lighthouse CI and real-user monitoring (RUM) alerts',
    ],
    processSteps: [
      'Benchmark p75 mobile field bottlenecks template by template.',
      'Ship highest-impact rendering and payload fixes in weekly sprints.',
      'Lock in performance budgets inside CI so future releases stay fast.',
    ],
    stack: ['TypeScript', 'React', 'Next.js', 'Vite', 'Lighthouse CI'],
    timeline: '4–8 week engineering sprint',
    typicalOutcome: '-41% median mobile LCP reduction',
    faq: {
      question: 'Will lab scores improve only, or real user Core Web Vitals too?',
      answer:
        'We optimize specifically for real-user CrUX field metrics across mid-tier mobile hardware and real networks—not synthetic desktop scores alone.',
    },
  },
];

export interface SpecializedService {
  title: string;
  scope: string;
  note: string;
}

export const SPECIALIZED_SERVICES: SpecializedService[] = [
  {
    title: 'Amazon & Marketplace Ads',
    scope: 'Sponsored Products, DSP, A+ content & retail SEO across Amazon and Walmart.',
    note: 'Retail media',
  },
  {
    title: 'App Store Optimization (ASO)',
    scope: 'iOS App Store & Google Play keyword indexing, screenshot CRO & ratings growth.',
    note: 'Mobile growth',
  },
  {
    title: 'Account-Based Marketing (ABM)',
    scope: 'Target-account LinkedIn orchestration, custom microsites & sales-aligned alerts.',
    note: 'Enterprise B2B',
  },
  {
    title: 'Online Reputation Management',
    scope: 'SERP sentiment protection, review defense, and authoritative brand asset creation.',
    note: 'Brand trust',
  },
];

export interface IndustryPlaybook {
  id: string;
  name: string;
  summary: string;
  focusChannels: string[];
  proofStat: string;
  proofContext: string;
}

export const INDUSTRIES: IndustryPlaybook[] = [
  {
    id: 'b2b-saas',
    name: 'B2B SaaS & Cloud',
    summary:
      'Turn product docs, comparison hubs, LinkedIn ABM, and CRM-linked Google Ads into predictable qualified demo pipeline.',
    focusChannels: ['Technical SEO', 'AI Search (GEO)', 'Paid Search', 'ABM & LinkedIn'],
    proofStat: '+242%',
    proofContext: 'Qualified organic demos (Kestrel Data)',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce & DTC',
    summary:
      'Scale SKU-level organic traffic, high-margin Shopping feeds, Meta creative testing, and automated Klaviyo retention revenue.',
    focusChannels: ['E-commerce SEO', 'Google Shopping', 'Paid Social', 'Email & SMS'],
    proofStat: '3.4x',
    proofContext: 'Google Shopping ROAS (Northfield)',
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Multi-Location',
    summary:
      'Win local Map Pack searches, build clinician-reviewed educational content, and deploy privacy-safe booking attribution.',
    focusChannels: ['Local SEO', 'Content & E-E-A-T', 'Server-Side GA4', 'CRO'],
    proofStat: '+118%',
    proofContext: 'Local appointment bookings (Aurora Health)',
  },
  {
    id: 'fintech',
    name: 'Fintech & Enterprise',
    summary:
      'Navigate YMYL compliance while earning authoritative digital PR links, clean schema trust signals, and high-intent search share.',
    focusChannels: ['Enterprise SEO', 'Digital PR', 'AI Search (GEO)', 'Analytics'],
    proofStat: '-34%',
    proofContext: 'Blended customer acquisition cost',
  },
  {
    id: 'travel',
    name: 'Travel & Hospitality',
    summary:
      'Capture direct booking demand away from high-fee OTAs through international hreflang SEO, fast mobile UX, and seasonal demand ads.',
    focusChannels: ['International SEO', 'Core Web Vitals', 'Video Ads', 'Email'],
    proofStat: '1.1s',
    proofContext: 'Mobile LCP across booking flows',
  },
  {
    id: 'education',
    name: 'Education & EdTech',
    summary:
      'Map enrollment search journeys across organic pillar guides, YouTube explainers, retargeting, and automated inquiry nurturing.',
    focusChannels: ['Content Strategy', 'YouTube SEO', 'Paid Search', 'Lifecycle CRM'],
    proofStat: '+164%',
    proofContext: 'Organic qualified enrollment inquiries',
  },
];

export interface ReelChapter {
  id: string;
  index: string;
  title: string;
  duration: string;
  durationSec: number;
  caption: string;
  speaker: string;
  image: string;
  keyTakeaway: string;
}

export const REEL_CHAPTERS: ReelChapter[] = [
  {
    id: 'research',
    index: '01',
    title: 'Audit & intent discovery',
    duration: '00:08',
    durationSec: 8,
    caption:
      'Every engagement starts with raw query logs, server crawl data, paid waste audits, and buyer interview transcripts—never recycled templates.',
    speaker: 'Strategy Lead · Weeks 1–2',
    image: IMAGES.reelResearch,
    keyTakeaway: '1,200+ intent clusters mapped prior to launch',
  },
  {
    id: 'architecture',
    index: '02',
    title: 'Technical & tracking foundation',
    duration: '00:08',
    durationSec: 8,
    caption:
      'Our engineers partner directly with your developers to streamline crawl paths, structured schema, Core Web Vitals, and server-side GA4 tracking.',
    speaker: 'Principal Engineer · Weeks 3–6',
    image: IMAGES.reelEngineering,
    keyTakeaway: 'Sub-1.4s p75 mobile load times verified in CrUX',
  },
  {
    id: 'collaboration',
    index: '03',
    title: 'Integrated channel execution',
    duration: '00:08',
    durationSec: 8,
    caption:
      'SEO, AI search, paid media, editorial, email, and CRO teams execute from one shared keyword and revenue ledger—zero siloed guesswork.',
    speaker: 'Channel Directors · Months 2–4',
    image: IMAGES.contentStudio,
    keyTakeaway: 'Unified growth sprints across every active channel',
  },
  {
    id: 'scale',
    index: '04',
    title: 'Compounding revenue governance',
    duration: '00:08',
    durationSec: 8,
    caption:
      'Every experiment and content release is measured straight against CRM pipeline and contribution margin so growth compounds predictably.',
    speaker: 'Executive Review · Quarterly Scale',
    image: IMAGES.heroStudio,
    keyTakeaway: '+214% median organic pipeline across 12 months',
  },
];

export type CaseStudyCategory = 'all' | 'ecommerce' | 'saas' | 'healthcare' | 'paid';

export interface CaseStudy {
  id: string;
  client: string;
  industry: string;
  category: Exclude<CaseStudyCategory, 'all'>;
  timeframe: string;
  headline: string;
  challenge: string;
  strategy: string;
  summary: string;
  metricPrimary: string;
  metricPrimaryLabel: string;
  metricSecondary: string;
  metricSecondaryLabel: string;
  servicesUsed: string[];
  image?: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'northfield-devices',
    client: 'Northfield Consumer Hardware',
    industry: 'Consumer Electronics & DTC',
    category: 'ecommerce',
    timeframe: '9 Months',
    headline: 'Re-architected 18,000 product SKUs to own non-brand category search.',
    challenge:
      'Fragmented faceted URLs and slow client-side hydration kept high-margin categories buried on page two while Google Ads bid heavily on branded queries.',
    strategy:
      'Shipped SSR product templates, canonicalized filter traps, enriched Merchant Center feeds, and rebuilt Shopping campaigns around true gross margin.',
    summary:
      'Northfield had fragmented faceted URLs and slow client-side hydration blocking Googlebot. We rebuilt their SSR product templates, added Merchant Center schema parity, and restructured Shopping campaigns.',
    metricPrimary: '+186%',
    metricPrimaryLabel: 'Non-brand organic revenue',
    metricSecondary: '3.4x',
    metricSecondaryLabel: 'Google Shopping ROAS',
    servicesUsed: ['Technical SEO', 'Google Shopping', 'Web Performance'],
    image: IMAGES.caseCommerce,
  },
  {
    id: 'kestrel-cloud',
    client: 'Kestrel Data Systems',
    industry: 'B2B Cloud Software',
    category: 'saas',
    timeframe: '12 Months',
    headline: 'Turned technical docs and comparison guides into the #1 demo engine.',
    challenge:
      'Reliance on expensive paid keywords drove rising CAC while product documentation sat unindexed on a disconnected subdomain.',
    strategy:
      'Consolidated docs onto the main domain, launched AI-citation-ready comparison hubs, connected HubSpot revenue to BigQuery, and ran LinkedIn ABM.',
    summary:
      'By unifying product docs, comparison guides, and BigQuery-verified attribution, Kestrel tripled qualified demos without increasing paid acquisition spend.',
    metricPrimary: '+242%',
    metricPrimaryLabel: 'Qualified organic demos',
    metricSecondary: '-34%',
    metricSecondaryLabel: 'Blended CAC',
    servicesUsed: ['AI Search (GEO)', 'Content Strategy', 'GA4 Attribution'],
    image: IMAGES.caseSaas,
  },
  {
    id: 'aurora-health',
    client: 'Aurora Health Network',
    industry: 'Multi-Location Healthcare',
    category: 'healthcare',
    timeframe: '6 Months',
    headline: 'Migrated 46 regional clinic sites with zero traffic drop and 1.1s LCP.',
    challenge:
      'Legacy microsites split local domain authority and lacked privacy-safe tracking for online patient appointment bookings.',
    strategy:
      'Executed 1:1 redirect mapping, built clinician-reviewed service hubs with LocalBusiness schema, optimized all 46 GBPs, and deployed server-side GTM.',
    summary:
      'Consolidating legacy microsites required strict redirect mapping, local schema for every physician profile, and server-side conversion tracking compliant with privacy standards.',
    metricPrimary: '1.1s',
    metricPrimaryLabel: 'Mobile LCP at p75',
    metricSecondary: '+118%',
    metricSecondaryLabel: 'Local appointment bookings',
    servicesUsed: ['Local SEO', 'Technical Migration', 'Server-Side GTM'],
    image: IMAGES.caseHealthcare,
  },
  {
    id: 'harborline-goods',
    client: 'Harborline Home Goods',
    industry: 'Home & Lifestyle DTC',
    category: 'paid',
    timeframe: '8 Months',
    headline: 'Paired studio creative testing with Klaviyo retention to scale profitably.',
    challenge:
      'Meta acquisition slowed sharply under rising CPMs, and repeat purchase rate lagged below 18% due to generic batch-and-blast newsletters.',
    strategy:
      'Launched bi-weekly studio ad creative sprints, rebuilt landing pages for mobile speed, and deployed 9 behavioral Klaviyo welcome, recovery, and VIP flows.',
    summary:
      'Unifying paid social acquisition with fast landing pages and segmented email/SMS automation lifted blended MER while doubling repeat customer revenue.',
    metricPrimary: '4.1x',
    metricPrimaryLabel: 'Blended paid social MER',
    metricSecondary: '34%',
    metricSecondaryLabel: 'Revenue from email & SMS',
    servicesUsed: ['Paid Social', 'Landing Pages & CRO', 'Email & SMS'],
    image: IMAGES.paidCreative,
  },
];

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Before IGDMA, our SEO agency sent PDF checklists our engineers ignored. IGDMA opened pull requests, fixed our rendering bottlenecks, and grew non-brand revenue by 186% in nine months.',
    author: 'Hannah Lindholm',
    role: 'VP of Digital Growth',
    company: 'Northfield Consumer Hardware',
  },
  {
    quote:
      'They are the first marketing partner our CFO and CTO both trust. Every organic, AI search, and paid improvement is reconciled straight against Salesforce pipeline in BigQuery.',
    author: 'David Okafor',
    role: 'Chief Marketing Officer',
    company: 'Kestrel Data Systems',
  },
  {
    quote:
      'Consolidating paid social, creative testing, and Klaviyo under one team cut wasted agency overlap immediately. Our retention channel now drives a third of monthly sales.',
    author: 'Priya Ramanathan',
    role: 'Head of E-commerce',
    company: 'Harborline Home Goods',
  },
];

export interface InsightGuide {
  id: string;
  category: string;
  readTime: string;
  updated: string;
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  image?: string;
  keyTakeaways: string[];
  sections: { heading: string; body: string }[];
  checklist: string[];
}

export const INSIGHT_GUIDES: InsightGuide[] = [
  {
    id: 'technical-seo-checklist',
    category: 'Technical SEO',
    readTime: '9 min read',
    updated: 'Updated 2026',
    title: 'The Complete Enterprise Technical SEO & Core Web Vitals Checklist',
    excerpt:
      'A practical engineering playbook covering crawl budget diagnostics, JavaScript rendering, structured data validation, and field LCP/INP targets.',
    author: 'Martin Alvarez',
    authorRole: 'Principal Search Engineer',
    image: IMAGES.seoArchitecture,
    keyTakeaways: [
      'Prioritize real CrUX field metrics at p75 mobile over synthetic desktop Lighthouse runs.',
      'Audit raw server logs quarterly to spot bots burning budget on filter parameters and 404 loops.',
      'Run automated canonical, robots.txt, and schema regression checks in CI before every deploy.',
    ],
    sections: [
      {
        heading: '1. Clean indexation before scaling content',
        body: 'Publishing more articles on top of duplicate faceted URLs or thin tag archives dilutes authority across your entire domain. Start by comparing server-log Googlebot requests against your highest-margin URL groups, then consolidate or noindex non-commercial bloat.',
      },
      {
        heading: '2. Engineer server-rendered HTML and fast LCP',
        body: 'Ensure primary headings, copy, prices, and internal links exist in initial server HTML. Preload your single above-the-fold hero asset, serve responsive AVIF/WebP sizing, and trim unused JavaScript blocking hydration on mid-tier mobile CPUs.',
      },
      {
        heading: '3. Ship connected JSON-LD entity graphs',
        body: 'Move past isolated schema tags. Connect Organization, Service or Product, Offer, BreadcrumbList, and FAQPage nodes using consistent @id references so search engines parse brand relationships unambiguously.',
      },
    ],
    checklist: [
      'XML sitemaps return 200 OK canonical URLs only',
      'Mobile LCP <= 1.8s, INP <= 100ms, CLS <= 0.05 in CrUX',
      'Automated redirect map verified for top 500 backlinked URLs',
      'Zero accidental noindex tags across revenue templates',
    ],
  },
  {
    id: 'geo-ai-search-guide',
    category: 'AI Search & GEO',
    readTime: '7 min read',
    updated: 'Updated 2026',
    title: 'How to Earn Citations in Google AI Overviews, ChatGPT & Perplexity',
    excerpt:
      'What actually influences generative engine citations—from concise answer formatting and original research to third-party digital PR corroboration.',
    author: 'Elena Park',
    authorRole: 'Director of Search & AI Strategy',
    image: IMAGES.contentStudio,
    keyTakeaways: [
      'LLMs strongly favor clear factual answers supported by primary statistics and third-party corroboration.',
      'Comparison matrices, original benchmark studies, and structured FAQs earn the highest citation share.',
      'Strong classic SEO crawlability remains the prerequisite for entering real-time retrieval indexes.',
    ],
    sections: [
      {
        heading: '1. Lead sections with direct, verifiable answers',
        body: 'Buried intros reduce retrieval accuracy. State the clear answer in 40–60 words immediately beneath question-led headings, then back it up with concrete data, timeframes, and real-world methodology.',
      },
      {
        heading: '2. Build brand mentions beyond your own site',
        body: 'AI answer engines cross-check claims against independent publications, review directories, forums, and industry reports. Digital PR studies and active customer reviews turn your brand name into a trusted entity.',
      },
      {
        heading: '3. Track prompt share alongside organic revenue',
        body: 'Benchmark 100–200 commercial buyer prompts monthly to track whether AI engines recommend you, cite outdated pricing, or omit you entirely—then map every content sprint directly to those gaps.',
      },
    ],
    checklist: [
      'Verify key crawler user agents are allowed in robots.txt',
      'Publish at least one original data study or benchmark annually',
      'Align brand facts, pricing, and positioning across G2, Clutch, and press',
      'Structure comparison tables cleanly with semantic HTML',
    ],
  },
  {
    id: 'paid-organic-synergy',
    category: 'Paid Media',
    readTime: '6 min read',
    updated: 'Updated 2026',
    title: 'Unifying Google Ads, Shopping & SEO to Stop Paying for Existing Clicks',
    excerpt:
      'How leading marketing teams connect Search Console query reports with Google Ads accounts to lift incremental revenue without raising ad spend.',
    author: 'Marcus Bennett',
    authorRole: 'VP of Performance Media',
    image: IMAGES.paidCreative,
    keyTakeaways: [
      'Brands regularly waste 15%–28% of search spend bidding aggressively on uncontested #1 organic terms.',
      'Importing offline CRM qualified pipeline values transforms Smart Bidding from lead volume to profit.',
      'High-converting paid search copy gives immediate headline testing insights for organic title tags.',
    ],
    sections: [
      {
        heading: '1. Build a shared commercial query ledger',
        body: 'Merge Google Ads search terms with Search Console organic positions inside one Looker Studio view. Identify queries where you rank top 2 organically with no competitor ads—and run controlled holdout tests before scaling spend.',
      },
      {
        heading: '2. Share winning copy in both directions',
        body: 'Paid ads test headlines in days instead of quarters. Feed top-CTR value propositions into SEO title tags, and export top-converting organic FAQ objections into ad extensions and landing pages.',
      },
    ],
    checklist: [
      'Audit branded search spend with strict competitor auction insights',
      'Connect HubSpot/Salesforce lifecycle stages via offline conversion imports',
      'Apply negative keyword exclusions protecting low-intent research queries',
      'Segment Shopping campaigns by gross margin tier, not vanity ROAS',
    ],
  },
  {
    id: 'server-side-ga4-guide',
    category: 'Analytics & Data',
    readTime: '8 min read',
    updated: 'Updated 2026',
    title: 'Server-Side GA4, Consent Mode v2 & CRM Attribution Architecture',
    excerpt:
      'A non-jargon guide to recovering lost conversion visibility, protecting user privacy, and aligning marketing dashboards with finance.',
    author: 'Sonia Desai',
    authorRole: 'Head of Marketing Data',
    keyTakeaways: [
      'First-party server-side tagging reduces client script bloat while improving attribution durability.',
      'Connecting BigQuery directly to CRM opportunities settles cross-channel credit disputes.',
      'Documented QA event schemas prevent broken reporting after every website release.',
    ],
    sections: [
      {
        heading: '1. Move tracking off the browser main thread',
        body: 'Running dozens of third-party pixels inside client-side GTM slows mobile interaction times and drops events under ad blockers. Proxying essential conversion pings through your own subdomain restores reliability and speeds up INP.',
      },
      {
        heading: '2. Reconcile marketing KPIs to net revenue',
        body: 'Export raw GA4 events to BigQuery alongside CRM closed-won deals and e-commerce refunds. Report blended MER, net-new CAC, and payback period rather than isolated platform-claimed conversions.',
      },
    ],
    checklist: [
      'Configure first-party custom subdomain for server-side GTM',
      'Validate Consent Mode v2 signals across EEA/UK test sessions',
      'Automate weekly anomaly alerts for sudden conversion drops',
      'Reconcile platform-reported sales vs. backend orders within 5% variance',
    ],
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Do we have to hire IGDMA for full-service marketing, or can we start with SEO only?',
    answer:
      '78% of new clients start with a focused engagement—most often Technical SEO, AI Search (GEO), Paid Search, or Analytics—and expand into content, paid social, email, and CRO once initial revenue milestones are proven.',
  },
  {
    question: 'How long does it take to see measurable ROI from SEO and digital marketing?',
    answer:
      'Paid search, Shopping, paid social, email flows, and CRO typically generate measurable conversion gains within 30 to 60 days. Technical SEO and AI search fixes surface in Search Console within 2 to 4 weeks, compounding into major non-brand pipeline between months 4 and 12.',
  },
  {
    question: 'How are retainers and project engagements structured?',
    answer:
      'Single-channel sprints and audits start as fixed-scope engagements delivered in 2 to 6 weeks. Ongoing multi-channel growth retainers are scoped transparently by engineering hours, content velocity, and active channels—with no deceptive multi-year lock-in contracts.',
  },
  {
    question: 'Can you collaborate directly with our internal developers and marketing team?',
    answer:
      'Yes. We plug directly into Slack, Jira/Linear, GitHub, Figma, and Looker Studio. Instead of dropping vague slide decks on your desk, our specialists ship implementation specs, creative assets, and code PRs ready for review.',
  },
  {
    question: 'Do you optimize websites for AI search engines like ChatGPT, Perplexity, and Google AI Overviews?',
    answer:
      'Yes—every SEO engagement now includes Generative Engine Optimization (GEO): prompt visibility benchmarking, citation-friendly answer structure, connected JSON-LD entity graphs, and authoritative digital PR corroboration.',
  },
  {
    question: 'Who owns the ad accounts, analytics data, content, and code you produce?',
    answer:
      'You retain 100% ownership from day one. All ad accounts, GA4/BigQuery warehouses, content files, creative raw assets, and repository improvements live directly inside your organization’s accounts.',
  },
  {
    question: 'Which platforms and CMS stacks do you work with?',
    answer:
      'We regularly engineer growth programs across Shopify Plus, custom React/Next.js headless stacks, Webflow, WordPress Enterprise, HubSpot, Salesforce, Klaviyo, Google Ads, Microsoft Ads, Meta, LinkedIn, TikTok, and Amazon.',
  },
];

export interface BlueprintSection {
  step: string;
  section: string;
  purpose: string;
  googlePrinciple: string;
  components: string;
  perfBudget: string;
}

export const BLUEPRINT_SECTIONS: BlueprintSection[] = [
  {
    step: '01',
    section: 'Global Top Navigation',
    purpose: 'Instant orientation and one-click audit access without visual clutter.',
    googlePrinciple: '3-zone contract: wordmark, 5 concise links, 1 primary CTA.',
    components: 'Sticky 64px bar, hairline border, keyboard focus-visible states.',
    perfBudget: '0 KB JS runtime overhead · CLS 0.00',
  },
  {
    step: '02',
    section: 'Hero Split & Proof Strip',
    purpose: 'Position IGDMA as an SEO-focused, full-service digital growth partner.',
    googlePrinciple: 'One focal visual anchor, balanced display headline, calm white canvas.',
    components: 'Asymmetric 2-col split, priority image, 4-col KPI row & client roster.',
    perfBudget: 'LCP target <= 1.2s · Priority preload',
  },
  {
    step: '03',
    section: 'SEO & AI Search Lab',
    purpose: 'Demonstrate technical SEO and Generative Engine Optimization mastery.',
    googlePrinciple: 'Interactive progressive disclosure over walls of agency prose.',
    components: '5-pillar switcher, SERP preview, GEO citation view, CWV meters, SVG crawl flow.',
    perfBudget: 'Zero chart library bloat · Pure CSS/SVG',
  },
  {
    step: '04',
    section: 'Complete Services Hub',
    purpose: 'Catalog 18 core services + 4 specialties across every major channel.',
    googlePrinciple: 'Filterable asymmetric grid with dedicated detail-page modal views.',
    components: 'Category tabs, live search, flagship card, scope/FAQ modal, specialty strip.',
    perfBudget: 'Lazy modal rendering · Instant client filtering',
  },
  {
    step: '05',
    section: 'Growth Estimator & Process',
    purpose: 'Provide honest channel-mix planning alongside clear quarterly execution.',
    googlePrinciple: 'Transparent range calculations and compositor-only film reel motion.',
    components: 'Interactive budget/goal planner, 4-chapter showreel, 6 industry playbooks.',
    perfBudget: 'Poster-first motion · prefers-reduced-motion safe',
  },
  {
    step: '06',
    section: 'Case Studies & Social Proof',
    purpose: 'Ground every capability claim in quantified, CRM-reconciled evidence.',
    googlePrinciple: 'Claim-to-proof adjacency with exact units, timeframes, and attribution.',
    components: 'Filterable case studies (Challenge/Strategy/Result) + 3 executive quotes.',
    perfBudget: 'Below-the-fold images lazy-decoded',
  },
  {
    step: '07',
    section: 'Insights Hub & Buyer FAQ',
    purpose: 'Mirror top-tier SEO agencies with pillar guides and direct objection handling.',
    googlePrinciple: 'Readable editorial typography, unboxed metadata, structured FAQPage parity.',
    components: '4 clickable guides with full article reader modal + accessible FAQ accordion.',
    perfBudget: 'Static local guide content · 0 external requests',
  },
  {
    step: '08',
    section: 'Audit Proposal & Blueprint',
    purpose: 'Convert high-intent visitors with pre-filled service scoping and full transparency.',
    googlePrinciple: 'Inline validation, clear next-step confirmation, open design documentation.',
    components: 'Multi-service toggle form, budget selector, blueprint tabs, 5-col footer.',
    perfBudget: 'Zero third-party form scripts',
  },
];

export interface ColorToken {
  name: string;
  hex: string;
  role: string;
  share: '60%' | '30%' | '10%';
  contrast: string;
  lightText: boolean;
}

export const COLOR_TOKENS: ColorToken[] = [
  {
    name: 'Canvas White',
    hex: '#FFFFFF',
    role: 'Primary page canvas & card background',
    share: '60%',
    contrast: '16.1:1 vs #202124',
    lightText: false,
  },
  {
    name: 'Surface Gray',
    hex: '#F8F9FA',
    role: 'Alternating editorial bands & footer',
    share: '60%',
    contrast: '15.3:1 vs #202124',
    lightText: false,
  },
  {
    name: 'Ink Primary',
    hex: '#202124',
    role: 'Headlines, body copy, and key figures',
    share: '30%',
    contrast: '16.1:1 on #FFFFFF',
    lightText: true,
  },
  {
    name: 'Ink Secondary',
    hex: '#5F6368',
    role: 'Supporting prose, nav links, metadata',
    share: '30%',
    contrast: '6.0:1 on #FFFFFF',
    lightText: true,
  },
  {
    name: 'Hairline Outline',
    hex: '#DADCE0',
    role: 'Material 3 single-level card borders',
    share: '30%',
    contrast: 'Structural divider',
    lightText: false,
  },
  {
    name: 'Google Blue',
    hex: '#1A73E8',
    role: 'Primary CTAs, active tabs, focus rings',
    share: '10%',
    contrast: '4.6:1 with #FFFFFF',
    lightText: true,
  },
  {
    name: 'Semantic Green',
    hex: '#1E8E3E',
    role: 'Good Core Web Vitals & positive deltas',
    share: '10%',
    contrast: '4.5:1 with #FFFFFF',
    lightText: true,
  },
  {
    name: 'Semantic Amber',
    hex: '#F9AB00',
    role: 'Needs-improvement CWV indicator bar',
    share: '10%',
    contrast: 'Paired with dark text',
    lightText: false,
  },
  {
    name: 'Semantic Red',
    hex: '#D93025',
    role: 'Validation errors & critical crawl alerts',
    share: '10%',
    contrast: '5.1:1 with #FFFFFF',
    lightText: true,
  },
];

export interface MotionSpec {
  id: string;
  name: string;
  bezier: string;
  duration: string;
  usage: string;
}

export const MOTION_SPECS: MotionSpec[] = [
  {
    id: 'standard',
    name: 'Standard Easing',
    bezier: 'cubic-bezier(0.2, 0, 0, 1)',
    duration: '200ms',
    usage: 'Default state changes, card hovers, and interactive tab underlines.',
  },
  {
    id: 'emphasized',
    name: 'Emphasized Decelerate',
    bezier: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
    duration: '360ms',
    usage: 'Entering panels, service detail dialogs, and article reader drawers.',
  },
  {
    id: 'snappy',
    name: 'Snappy Feedback',
    bezier: 'cubic-bezier(0.16, 1, 0.3, 1)',
    duration: '160ms',
    usage: 'Button presses, focus rings, copy confirmations, and filter switches.',
  },
];

export const MEDIA_INVENTORY = [
  {
    asset: 'Hero Studio Architecture',
    ratio: '16:9',
    format: 'AVIF / WebP (srcset 640–1920w)',
    loading: 'eager + fetchPriority="high"',
    fallback: 'Neutral gradient mesh + inline architectural grid',
  },
  {
    asset: 'Flagship SEO & Content Studio Photos',
    ratio: '4:3',
    format: 'AVIF / WebP (lazy srcset)',
    loading: 'lazy + decoding="async"',
    fallback: 'Surface gray frame + subtle blueprint motif',
  },
  {
    asset: 'Paid Media Creative Studio Photography',
    ratio: '4:3',
    format: 'AVIF / WebP (max 1200px wide)',
    loading: 'lazy + decoding="async"',
    fallback: 'Neutral tonal surface + descriptive label',
  },
  {
    asset: 'Case Study Photography (Commerce, SaaS, Health)',
    ratio: '4:3',
    format: 'AVIF / WebP (max 1200px wide)',
    loading: 'lazy + decoding="async"',
    fallback: 'Clean typographic summary container',
  },
];

export const SCHEMA_SNIPPET = `{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "name": "IGDMA",
      "alternateName": "International Growth & Digital Marketing Agency",
      "url": "https://igdma.com",
      "description": "Full-service digital marketing and SEO agency specializing in Technical SEO, AI Search (GEO), Paid Search & Social, Content Strategy, Digital PR, Email Automation, CRO, Web Design, and GA4 Analytics.",
      "areaServed": "Global",
      "serviceType": [
        "Technical & Enterprise SEO",
        "AI Search & GEO Optimization",
        "E-commerce & Programmatic SEO",
        "Local & Multi-Location SEO",
        "International SEO",
        "Paid Search & Google Shopping",
        "Paid Social Advertising",
        "Programmatic Display & Retargeting",
        "Content Strategy & Editorial SEO",
        "Digital PR & Link Building",
        "Video Production & YouTube SEO",
        "Organic Social & Community",
        "Email, SMS & Lifecycle Automation",
        "Influencer, Creator & Affiliate",
        "Conversion Rate Optimization (CRO)",
        "Web Design, UX & Landing Pages",
        "Analytics, GA4 & Attribution",
        "Web Performance & Core Web Vitals"
      ]
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Can we start with SEO only before expanding into other digital marketing channels?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. 78% of clients start with Technical SEO, AI Search (GEO), Paid Search, or Analytics and expand into full-funnel channels as initial revenue milestones compound."
          }
        }
      ]
    }
  ]
}`;

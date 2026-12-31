export type SchemaType =
  | 'Article'
  | 'BlogPosting'
  | 'NewsArticle'
  | 'HowTo'
  | 'FAQPage'
  | 'Service'
  | 'Product'
  | 'LocalBusiness'
  | 'WebPage'
  | 'Course'
  | 'SoftwareApplication'
  | 'Event'
  | 'Person';

export const SCHEMA_TYPES: { value: SchemaType; label: string; group: string }[] = [
  { value: 'BlogPosting', label: 'Blog Posting', group: 'Content' },
  { value: 'Article', label: 'Article', group: 'Content' },
  { value: 'NewsArticle', label: 'News Article', group: 'Content' },
  { value: 'HowTo', label: 'How-To Guide', group: 'Rich Result' },
  { value: 'FAQPage', label: 'FAQ Page', group: 'Rich Result' },
  { value: 'Service', label: 'Service', group: 'Business' },
  { value: 'LocalBusiness', label: 'Local Business', group: 'Business' },
  { value: 'Product', label: 'Product / Offer', group: 'Commercial' },
  { value: 'SoftwareApplication', label: 'Software / Tool', group: 'Commercial' },
  { value: 'Course', label: 'Course / Training', group: 'Education' },
  { value: 'Event', label: 'Event / Webinar', group: 'Other' },
  { value: 'WebPage', label: 'Web Page', group: 'Other' },
  { value: 'Person', label: 'Author / Person', group: 'Other' },
];

export type AiCrawlerPolicy = 'allowAll' | 'allowSearchOnly' | 'restrictTraining';
export type RedirectCode = '301' | '302' | '307' | '410' | '451';
export type RedirectMatchType = 'exact' | 'prefix' | 'regex';

export interface SeoRobots {
  index: boolean;
  follow: boolean;
  noarchive: boolean;
  nosnippet: boolean;
  maxSnippet: string;
  maxImagePreview: 'none' | 'standard' | 'large';
}

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoHowToStep {
  name: string;
  text: string;
}

export interface EntitySeo {
  metaTitle: string;
  metaDescription: string;
  focusKeywords: string[];
  canonicalUrl: string;
  robots: SeoRobots;
  schemaType: SchemaType;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: 'summary_large_image' | 'summary';
  breadcrumbTitle: string;
  pillarContent: boolean;
  faqs: SeoFaqItem[];
  howToSteps: SeoHowToStep[];
  ratingValue: string;
  ratingCount: string;
}

export interface HreflangEntry {
  lang: string;
  url: string;
}

export interface GlobalSeoConfig {
  titleSeparator: string;
  homeTitle: string;
  homeDescription: string;
  postTitleTemplate: string;
  serviceTitleTemplate: string;
  defaultOgImage: string;
  twitterHandle: string;
  googleVerification: string;
  bingVerification: string;
  yandexVerification: string;
  pinterestVerification: string;
  baiduVerification: string;
  orgType: string;
  orgName: string;
  orgAlternateName: string;
  orgLogo: string;
  priceRange: string;
  streetAddress: string;
  locality: string;
  postalCode: string;
  country: string;
  latitude: string;
  longitude: string;
  openingHours: string;
  foundingDate: string;
  founders: string[];
  areaServed: string;
  sameAs: string[];
  includePosts: boolean;
  includeServices: boolean;
  includeStaticPages: boolean;
  includeImages: boolean;
  excludedPaths: string[];
  defaultChangeFreq: string;
  defaultPriority: string;
  robotsTxtCustom: string;
  aiCrawlersPolicy: AiCrawlerPolicy;
  enableLlmsTxt: boolean;
  brandEntityBio: string;
  llmsTxtCustomNotes: string;
  hreflangEntries: HreflangEntry[];
  enable404Monitor: boolean;
  enableClientRedirects: boolean;
  autoInternalLinking: boolean;
}

export interface SeoRedirect {
  id: string;
  sourcePath: string;
  targetUrl: string;
  code: RedirectCode;
  matchType: RedirectMatchType;
  enabled: boolean;
  notes: string;
  hits: number;
  createdAt: string;
  updatedAt: string;
}

export interface InternalLinkRule {
  id: string;
  keyword: string;
  targetPath: string;
  titleAttr: string;
  maxPerPage: number;
  nofollow: boolean;
  openInNewTab: boolean;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotFoundLog {
  id: string;
  path: string;
  referrer: string;
  hits: number;
  lastSeen: string;
  createdAt: string;
}

export interface SeoCheck {
  id: string;
  group: 'Basic SEO' | 'Additional' | 'Title Readability' | 'Content & E-E-A-T' | 'AI / GEO Search';
  label: string;
  detail: string;
  status: 'pass' | 'warn' | 'fail';
  weight: number;
}

export interface LinkSuggestion {
  targetType: 'post' | 'service' | 'page';
  targetId: string;
  targetTitle: string;
  targetPath: string;
  anchorText: string;
  reason: string;
}

export interface SeoAnalysisResult {
  overallScore: number;
  basicScore: number;
  readabilityScore: number;
  geoScore: number;
  wordCount: number;
  titleChars: number;
  titlePixels: number;
  descChars: number;
  keywordDensity: number;
  keywordCount: number;
  primaryKeyword: string;
  resolvedTitle: string;
  resolvedDescription: string;
  checks: SeoCheck[];
  linkSuggestions: LinkSuggestion[];
}

export interface CannibalizationIssue {
  keyword: string;
  items: {
    id: string;
    type: 'post' | 'service';
    title: string;
    path: string;
    role: 'Primary' | 'Secondary';
  }[];
}

export interface LinkGraphNode {
  id: string;
  type: 'post' | 'service';
  title: string;
  path: string;
  inboundCount: number;
  outboundCount: number;
  isOrphan: boolean;
  pillar: boolean;
}

export interface ContentDecayItem {
  id: string;
  title: string;
  category: string;
  publishedDate: string;
  ageDays: number;
  wordCount: number;
  seoScore: number;
  geoScore: number;
  reasons: string[];
  priority: 'High' | 'Medium' | 'Low';
}

export interface SeoSettingsInput {
  brandName: string;
  fullName: string;
  domain: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  officeHours: string;
  facebook: string;
  instagram: string;
  youtube: string;
  pinterest: string;
}

export interface SeoPostInput {
  id: string;
  title: string;
  category: string;
  publishedDate: string;
  readTime: string;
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
  status: 'published' | 'draft';
  updatedAt?: string;
  seo?: Partial<EntitySeo>;
}

export interface SeoServiceInput {
  id: string;
  title: string;
  categoryLabel: string;
  shortDescription: string;
  fullDescription: string;
  whoItsFor: string;
  deliverables: string[];
  processSteps: string[];
  stack: string[];
  timeline: string;
  typicalOutcome: string;
  image?: string;
  faq: { question: string; answer: string };
  enabled: boolean;
  seo?: Partial<EntitySeo>;
}

export interface SeoPageInput {
  id: string;
  title: string;
  headline?: string;
  subheadline?: string;
  eyebrow?: string;
  sections?: { heading: string; body: string }[];
  heroImage?: string;
  ctaLabel?: string;
  ctaPath?: string;
  status?: 'published' | 'draft';
  noindex?: boolean;
  updatedAt?: string;
  routePath?: string;
  seo?: Partial<EntitySeo>;
}

export const DEFAULT_ROBOTS: SeoRobots = {
  index: true,
  follow: true,
  noarchive: false,
  nosnippet: false,
  maxSnippet: '-1',
  maxImagePreview: 'large',
};

export function createDefaultEntitySeo(schemaType: SchemaType = 'BlogPosting'): EntitySeo {
  return {
    metaTitle: '',
    metaDescription: '',
    focusKeywords: [],
    canonicalUrl: '',
    robots: { ...DEFAULT_ROBOTS },
    schemaType,
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    twitterCard: 'summary_large_image',
    breadcrumbTitle: '',
    pillarContent: false,
    faqs: [],
    howToSteps: [],
    ratingValue: '',
    ratingCount: '',
  };
}

export function mergeEntitySeo(
  partial: Partial<EntitySeo> | undefined,
  defaultSchema: SchemaType
): EntitySeo {
  const base = createDefaultEntitySeo(defaultSchema);
  if (!partial) return base;
  return {
    metaTitle: typeof partial.metaTitle === 'string' ? partial.metaTitle : '',
    metaDescription: typeof partial.metaDescription === 'string' ? partial.metaDescription : '',
    focusKeywords: Array.isArray(partial.focusKeywords)
      ? partial.focusKeywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 8)
      : [],
    canonicalUrl: typeof partial.canonicalUrl === 'string' ? partial.canonicalUrl : '',
    robots: {
      index: partial.robots?.index !== false,
      follow: partial.robots?.follow !== false,
      noarchive: Boolean(partial.robots?.noarchive),
      nosnippet: Boolean(partial.robots?.nosnippet),
      maxSnippet:
        typeof partial.robots?.maxSnippet === 'string' ? partial.robots.maxSnippet : '-1',
      maxImagePreview:
        partial.robots?.maxImagePreview === 'none' || partial.robots?.maxImagePreview === 'standard'
          ? partial.robots.maxImagePreview
          : 'large',
    },
    schemaType: partial.schemaType || defaultSchema,
    ogTitle: typeof partial.ogTitle === 'string' ? partial.ogTitle : '',
    ogDescription: typeof partial.ogDescription === 'string' ? partial.ogDescription : '',
    ogImage: typeof partial.ogImage === 'string' ? partial.ogImage : '',
    twitterCard: partial.twitterCard === 'summary' ? 'summary' : 'summary_large_image',
    breadcrumbTitle: typeof partial.breadcrumbTitle === 'string' ? partial.breadcrumbTitle : '',
    pillarContent: Boolean(partial.pillarContent),
    faqs: Array.isArray(partial.faqs)
      ? partial.faqs
          .map((item) => ({
            question: String(item?.question ?? ''),
            answer: String(item?.answer ?? ''),
          }))
          .slice(0, 20)
      : [],
    howToSteps: Array.isArray(partial.howToSteps)
      ? partial.howToSteps
          .map((item) => ({
            name: String(item?.name ?? ''),
            text: String(item?.text ?? ''),
          }))
          .slice(0, 20)
      : [],
    ratingValue: typeof partial.ratingValue === 'string' ? partial.ratingValue : '',
    ratingCount: typeof partial.ratingCount === 'string' ? partial.ratingCount : '',
  };
}

export const DEFAULT_GLOBAL_SEO: GlobalSeoConfig = {
  titleSeparator: '—',
  homeTitle: 'IGDMA — International Growth & Digital Marketing Agency',
  homeDescription:
    'International Growth & Digital Marketing Agency (IGDMA) helps businesses improve search rankings, increase organic traffic, strengthen AI search visibility (GEO), and scale through SEO, paid media, social media, and web development.',
  postTitleTemplate: '%title% %sep% %sitename%',
  serviceTitleTemplate: '%title% Services %sep% %sitename%',
  defaultOgImage: '/src/assets/images/igdma-logo.png',
  twitterHandle: '@igdma',
  googleVerification: '',
  bingVerification: '',
  yandexVerification: '',
  pinterestVerification: '',
  baiduVerification: '',
  orgType: 'ProfessionalService',
  orgName: 'IGDMA',
  orgAlternateName: 'International Growth & Digital Marketing Agency',
  orgLogo: 'https://igdma.com/wp-content/uploads/2026/11/cropped-igdma-fav-site-icon.png',
  priceRange: '$$',
  streetAddress: '174/1 North Chayabithi',
  locality: 'Gazipur',
  postalCode: '1700',
  country: 'BD',
  latitude: '23.9999',
  longitude: '90.4203',
  openingHours: 'Su-Th 09:00-19:00',
  foundingDate: '2021',
  founders: ['Avijit Shill', 'Hridoy Hossain'],
  areaServed: 'Global',
  sameAs: [
    'https://www.facebook.com/igdmas/',
    'https://www.instagram.com/igdma.co',
    'https://www.youtube.com/@IGDMAV',
    'https://www.pinterest.com/igdmapin/',
  ],
  includePosts: true,
  includeServices: true,
  includeStaticPages: true,
  includeImages: true,
  excludedPaths: ['/#/admin'],
  defaultChangeFreq: 'monthly',
  defaultPriority: '0.8',
  robotsTxtCustom: '',
  aiCrawlersPolicy: 'allowSearchOnly',
  enableLlmsTxt: true,
  brandEntityBio:
    'IGDMA (International Growth & Digital Marketing Agency) is a global full-funnel digital marketing and SEO agency specializing in Technical SEO, AI Search Optimization (GEO), Content Strategy, Paid Media, Digital PR, CRO, Web Development, and GA4 Attribution.',
  llmsTxtCustomNotes: '',
  hreflangEntries: [
    { lang: 'en', url: 'https://igdma.com/' },
    { lang: 'x-default', url: 'https://igdma.com/' },
  ],
  enable404Monitor: true,
  enableClientRedirects: true,
  autoInternalLinking: true,
};

export const POWER_WORDS = [
  'ultimate',
  'complete',
  'proven',
  'guide',
  'checklist',
  'framework',
  'blueprint',
  'playbook',
  'essential',
  'step-by-step',
  'strategy',
  'audit',
  'benchmark',
  'master',
  'scale',
  'fast',
  'best',
  'growth',
  'actionable',
  'practical',
];

export const STATIC_SITE_PATHS = [
  '/',
  '/services',
  '/solutions',
  '/results',
  '/tools',
  '/insights',
  '/pricing',
  '/about',
  '/careers',
  '/contact',
  '/blueprint',
];

export function cleanDomainUrl(domain: string): string {
  const clean = (domain || 'igdma.com').replace(/^https?:\/\//, '').replace(/\/+$/, '');
  return `https://${clean}`;
}

export function resolveTemplate(
  template: string,
  vars: {
    title: string;
    sitename: string;
    sep: string;
    category?: string;
    year?: string;
  }
): string {
  const year = vars.year || String(new Date().getFullYear());
  return (template || '%title% %sep% %sitename%')
    .replace(/%title%/g, vars.title)
    .replace(/%sitename%/g, vars.sitename)
    .replace(/%sep%/g, vars.sep)
    .replace(/%category%/g, vars.category || '')
    .replace(/%year%/g, year)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildRobotsContent(robots: SeoRobots): string {
  const parts: string[] = [];
  parts.push(robots.index ? 'index' : 'noindex');
  parts.push(robots.follow ? 'follow' : 'nofollow');
  if (robots.noarchive) parts.push('noarchive');
  if (robots.nosnippet) parts.push('nosnippet');
  if (robots.maxSnippet && !robots.nosnippet) parts.push(`max-snippet:${robots.maxSnippet}`);
  if (robots.maxImagePreview) parts.push(`max-image-preview:${robots.maxImagePreview}`);
  return parts.join(', ');
}

// Approximate Google desktop SERP title pixel width (Arial 20px average char widths)
export function estimateTitlePixels(title: string): number {
  let width = 0;
  for (const ch of title) {
    if ('ilIjtfr.,:;!| '.includes(ch)) width += 4.5;
    else if ('mwMW@%&'.includes(ch)) width += 14.5;
    else if (ch >= 'A' && ch <= 'Z') width += 11.2;
    else width += 8.6;
  }
  return Math.round(width);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countKeywordOccurrences(text: string, keyword: string): number {
  const cleanKw = keyword.trim().toLowerCase();
  if (!cleanKw) return 0;
  try {
    const regex = new RegExp(`\\b${escapeRegex(cleanKw)}\\b`, 'gi');
    return (text.match(regex) || []).length;
  } catch {
    return text.toLowerCase().split(cleanKw).length - 1;
  }
}

function getPostBodyText(post: SeoPostInput): string {
  return [
    post.title,
    post.deck,
    post.excerpt,
    ...post.quickSummary,
    post.keyStat?.value || '',
    post.keyStat?.label || '',
    post.keyStat?.context || '',
    post.pullQuote?.text || '',
    ...post.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ...post.checklist,
  ]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getPostWordCount(post: SeoPostInput): number {
  const text = getPostBodyText(post);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

function computeGroupScore(checks: SeoCheck[], groups: SeoCheck['group'][]): number {
  const subset = checks.filter((c) => groups.includes(c.group));
  const max = subset.reduce((sum, c) => sum + c.weight, 0);
  if (max === 0) return 0;
  const earned = subset.reduce((sum, c) => {
    if (c.status === 'pass') return sum + c.weight;
    if (c.status === 'warn') return sum + c.weight * 0.5;
    return sum;
  }, 0);
  return Math.round((earned / max) * 100);
}

export function analyzePostSeo(
  post: SeoPostInput,
  config: GlobalSeoConfig,
  settings: SeoSettingsInput,
  allPosts: SeoPostInput[] = [],
  allServices: SeoServiceInput[] = []
): SeoAnalysisResult {
  const seo = mergeEntitySeo(post.seo, 'BlogPosting');
  const sitename = settings.brandName.toUpperCase() || 'IGDMA';
  const resolvedTitle = resolveTemplate(
    seo.metaTitle.trim() || config.postTitleTemplate,
    {
      title: post.title || 'Untitled Article',
      sitename,
      sep: config.titleSeparator || '—',
      category: post.category,
    }
  );
  const resolvedDescription = (seo.metaDescription.trim() || post.excerpt || post.deck || '').trim();
  const bodyText = getPostBodyText(post);
  const bodyLower = bodyText.toLowerCase();
  const words = bodyText ? bodyText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const first100Words = words.slice(0, 100).join(' ').toLowerCase();
  const headingsText = post.sections.map((s) => s.heading).join(' ').toLowerCase();
  const slugLower = (post.id || '').toLowerCase();

  // Derive fallback keyword hint if none set yet (does NOT pass focus-keyword-set check!)
  const primaryKeyword = (seo.focusKeywords[0] || '').trim();
  const kwLower = primaryKeyword.toLowerCase();
  const secondaryKeywords = seo.focusKeywords.slice(1).filter(Boolean);

  const keywordCount = kwLower ? countKeywordOccurrences(bodyText, kwLower) : 0;
  const kwWordCount = kwLower ? kwLower.split(/\s+/).length : 1;
  const keywordDensity =
    wordCount > 0 && kwLower ? Number((((keywordCount * kwWordCount) / wordCount) * 100).toFixed(2)) : 0;

  const titlePixels = estimateTitlePixels(resolvedTitle);
  const titleChars = resolvedTitle.length;
  const descChars = resolvedDescription.length;
  const titleLower = resolvedTitle.toLowerCase();

  const allParagraphs = post.sections.flatMap((s) => s.paragraphs).filter((p) => p.trim().length > 0);
  const avgParagraphWords =
    allParagraphs.length > 0
      ? Math.round(
          allParagraphs.reduce((sum, p) => sum + p.trim().split(/\s+/).length, 0) /
            allParagraphs.length
        )
      : 0;

  const hasNumberInTitle = /\d+/.test(resolvedTitle);
  const hasPowerWord = POWER_WORDS.some((w) => titleLower.includes(w));
  const kwIndexInTitle = kwLower ? titleLower.indexOf(kwLower) : -1;
  const faqCount = (seo.faqs || []).filter((f) => f.question.trim() && f.answer.trim()).length;

  const checks: SeoCheck[] = [
    // BASIC SEO
    {
      id: 'basic-kw-set',
      group: 'Basic SEO',
      label: 'Focus keyword configured',
      detail: primaryKeyword
        ? `Primary keyword: "${primaryKeyword}"${secondaryKeywords.length ? ` (+${secondaryKeywords.length} secondary)` : ''}`
        : 'Add a primary focus keyword to unlock full RankMath analysis.',
      status: primaryKeyword ? 'pass' : 'fail',
      weight: 10,
    },
    {
      id: 'basic-kw-title',
      group: 'Basic SEO',
      label: 'Focus keyword in SEO title',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : titleLower.includes(kwLower)
          ? 'Found in SEO title.'
          : `Include "${primaryKeyword}" inside the SEO title.`,
      status: primaryKeyword && titleLower.includes(kwLower) ? 'pass' : 'fail',
      weight: 10,
    },
    {
      id: 'basic-kw-desc',
      group: 'Basic SEO',
      label: 'Focus keyword in meta description',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : resolvedDescription.toLowerCase().includes(kwLower)
          ? 'Found in meta description.'
          : 'Add the focus keyword naturally in the meta description.',
      status: primaryKeyword && resolvedDescription.toLowerCase().includes(kwLower) ? 'pass' : 'fail',
      weight: 8,
    },
    {
      id: 'basic-kw-url',
      group: 'Basic SEO',
      label: 'Focus keyword in URL slug',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : slugLower.includes(kwLower.replace(/\s+/g, '-')) ||
            slugLower.includes(kwLower.split(/\s+/)[0])
          ? `Matched in slug "/insights/${post.id}".`
          : 'Use your primary keyword words in the URL slug.',
      status:
        primaryKeyword &&
        (slugLower.includes(kwLower.replace(/\s+/g, '-')) ||
          slugLower.includes(kwLower.split(/\s+/)[0]))
          ? 'pass'
          : 'warn',
      weight: 6,
    },
    {
      id: 'basic-kw-intro',
      group: 'Basic SEO',
      label: 'Focus keyword in first 100 words',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : first100Words.includes(kwLower)
          ? 'Appears early in the introduction.'
          : 'Mention the primary keyword within the opening 100 words.',
      status: primaryKeyword && first100Words.includes(kwLower) ? 'pass' : 'warn',
      weight: 6,
    },
    {
      id: 'basic-word-count',
      group: 'Basic SEO',
      label: 'Content length & topical depth',
      detail: `${wordCount} words (recommended: 600+ good, 1,200+ comprehensive).`,
      status: wordCount >= 600 ? 'pass' : wordCount >= 300 ? 'warn' : 'fail',
      weight: 8,
    },

    // ADDITIONAL
    {
      id: 'add-kw-heading',
      group: 'Additional',
      label: 'Focus keyword in subheadings (H2)',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : headingsText.includes(kwLower)
          ? 'Primary keyword appears in at least one section heading.'
          : 'Include the focus keyword in a section heading.',
      status: primaryKeyword && headingsText.includes(kwLower) ? 'pass' : 'warn',
      weight: 6,
    },
    {
      id: 'add-kw-density',
      group: 'Additional',
      label: 'Keyword density balance',
      detail: primaryKeyword
        ? `${keywordDensity}% (${keywordCount} exact matches · ideal 0.5%–2.5%).`
        : 'Set a focus keyword to measure density.',
      status:
        primaryKeyword && keywordDensity >= 0.4 && keywordDensity <= 2.6
          ? 'pass'
          : primaryKeyword && keywordCount > 0
            ? 'warn'
            : 'fail',
      weight: 6,
    },
    {
      id: 'add-image',
      group: 'Additional',
      label: 'Featured / OpenGraph image ready',
      detail: post.image || seo.ogImage ? 'Image URL configured.' : 'Add a featured image or OG override.',
      status: post.image || seo.ogImage ? 'pass' : 'fail',
      weight: 5,
    },
    {
      id: 'add-secondary-kws',
      group: 'Additional',
      label: 'Secondary focus keywords used',
      detail:
        secondaryKeywords.length === 0
          ? 'Optional: add 1–4 secondary keywords for broader coverage.'
          : `${secondaryKeywords.filter((k) => bodyLower.includes(k.toLowerCase())).length} of ${secondaryKeywords.length} found in content.`,
      status:
        secondaryKeywords.length > 0 &&
        secondaryKeywords.some((k) => bodyLower.includes(k.toLowerCase()))
          ? 'pass'
          : 'warn',
      weight: 4,
    },
    {
      id: 'add-desc-len',
      group: 'Additional',
      label: 'Meta description length',
      detail: `${descChars} chars (target 120–160 characters for snippets).`,
      status: descChars >= 110 && descChars <= 165 ? 'pass' : descChars >= 60 ? 'warn' : 'fail',
      weight: 6,
    },

    // TITLE READABILITY
    {
      id: 'title-length',
      group: 'Title Readability',
      label: 'SERP title pixel width & length',
      detail: `${titleChars} chars · ~${titlePixels}px (ideal 30–60 chars, <= 580px).`,
      status:
        titleChars >= 30 && titleChars <= 62 && titlePixels <= 600
          ? 'pass'
          : titleChars >= 20 && titleChars <= 72
            ? 'warn'
            : 'fail',
      weight: 6,
    },
    {
      id: 'title-front',
      group: 'Title Readability',
      label: 'Focus keyword near start of title',
      detail:
        kwIndexInTitle >= 0 && kwIndexInTitle <= Math.max(20, Math.floor(resolvedTitle.length * 0.5))
          ? 'Front-loaded in the first half of the title.'
          : 'Place the primary keyword earlier in the title.',
      status:
        kwIndexInTitle >= 0 && kwIndexInTitle <= Math.max(20, Math.floor(resolvedTitle.length * 0.5))
          ? 'pass'
          : 'warn',
      weight: 4,
    },
    {
      id: 'title-power',
      group: 'Title Readability',
      label: 'Power word or number in title',
      detail:
        hasNumberInTitle || hasPowerWord
          ? `${hasNumberInTitle ? 'Contains a number' : ''}${hasNumberInTitle && hasPowerWord ? ' & ' : ''}${hasPowerWord ? 'power word' : ''}.`
          : 'Add a specific year, number, or power word (Guide, Checklist, Proven) to lift CTR.',
      status: hasNumberInTitle || hasPowerWord ? 'pass' : 'warn',
      weight: 4,
    },

    // CONTENT & E-E-A-T
    {
      id: 'eeat-toc',
      group: 'Content & E-E-A-T',
      label: 'Structured sections for Table of Contents',
      detail: `${post.sections.length} H2 sections (3+ creates crisp jump links).`,
      status: post.sections.length >= 3 ? 'pass' : post.sections.length >= 2 ? 'warn' : 'fail',
      weight: 5,
    },
    {
      id: 'eeat-para',
      group: 'Content & E-E-A-T',
      label: 'Scannable paragraph length',
      detail: `Average ${avgParagraphWords} words per paragraph (target <= 90 words).`,
      status: avgParagraphWords > 0 && avgParagraphWords <= 95 ? 'pass' : avgParagraphWords <= 130 ? 'warn' : 'fail',
      weight: 4,
    },
    {
      id: 'eeat-author',
      group: 'Content & E-E-A-T',
      label: 'Author E-E-A-T credentials complete',
      detail:
        post.author && post.authorRole && post.authorLocation
          ? `${post.author} · ${post.authorRole} · ${post.authorLocation}`
          : 'Add author name, role, and location for trust signals.',
      status: post.author && post.authorRole && post.authorLocation ? 'pass' : 'warn',
      weight: 5,
    },
    {
      id: 'eeat-pillar',
      group: 'Content & E-E-A-T',
      label: 'Checklist & actionable steps',
      detail: `${post.checklist.length} action items included.`,
      status: post.checklist.length >= 2 ? 'pass' : 'warn',
      weight: 3,
    },

    // AI / GEO SEARCH (BEYOND RANKMATH)
    {
      id: 'geo-summary',
      group: 'AI / GEO Search',
      label: 'Direct-answer summary block (AI Overviews)',
      detail: `${post.quickSummary.length} quick takeaways ready for LLM citation extraction.`,
      status: post.quickSummary.length >= 3 ? 'pass' : post.quickSummary.length >= 1 ? 'warn' : 'fail',
      weight: 8,
    },
    {
      id: 'geo-stat',
      group: 'AI / GEO Search',
      label: 'Original metric / citeable stat',
      detail:
        post.keyStat?.value && post.keyStat?.label
          ? `Highlighted: ${post.keyStat.value} — ${post.keyStat.label}`
          : 'Add a concrete stat or benchmark AI engines love to cite.',
      status: post.keyStat?.value && post.keyStat?.label ? 'pass' : 'warn',
      weight: 6,
    },
    {
      id: 'geo-quote',
      group: 'AI / GEO Search',
      label: 'Attributable expert pull quote',
      detail:
        post.pullQuote?.text && post.pullQuote?.attribution
          ? `Attributed to ${post.pullQuote.attribution}.`
          : 'Add an attributable expert quote for entity authority.',
      status: post.pullQuote?.text && post.pullQuote?.attribution ? 'pass' : 'warn',
      weight: 4,
    },
    {
      id: 'geo-schema',
      group: 'AI / GEO Search',
      label: 'Structured JSON-LD schema & FAQ',
      detail: `Schema: ${seo.schemaType}${faqCount > 0 ? ` + ${faqCount} FAQ rich snippet Q&As` : ''}`,
      status: seo.schemaType && (faqCount > 0 || post.checklist.length >= 2) ? 'pass' : 'warn',
      weight: 6,
    },
    {
      id: 'geo-topics',
      group: 'AI / GEO Search',
      label: 'Topical entity tags',
      detail: `${post.topics.length} tags configured for semantic clustering.`,
      status: post.topics.length >= 3 ? 'pass' : post.topics.length >= 1 ? 'warn' : 'fail',
      weight: 4,
    },
    {
      id: 'geo-indexable',
      group: 'AI / GEO Search',
      label: 'Search & AI indexability allowed',
      detail: seo.robots.index ? 'robots: index, follow' : 'Currently set to NOINDEX.',
      status: seo.robots.index ? 'pass' : 'warn',
      weight: 4,
    },
  ];

  // Real internal link suggestions based on matching topics/titles of OTHER posts & services
  const linkSuggestions: LinkSuggestion[] = [];
  allServices.forEach((svc) => {
    const keyPhrase = svc.title.split('&')[0].trim().toLowerCase();
    if (keyPhrase.length >= 4 && bodyLower.includes(keyPhrase)) {
      linkSuggestions.push({
        targetType: 'service',
        targetId: svc.id,
        targetTitle: svc.title,
        targetPath: `/services/${svc.id}`,
        anchorText: svc.title.split('&')[0].trim(),
        reason: 'Matches service keyword in article body',
      });
    }
  });
  allPosts.forEach((other) => {
    if (other.id === post.id) return;
    const otherKw = other.seo?.focusKeywords?.[0]?.trim();
    const sharedTopics = other.topics.filter((t) =>
      post.topics.some((pt) => pt.toLowerCase() === t.toLowerCase())
    );
    if (otherKw && bodyLower.includes(otherKw.toLowerCase())) {
      linkSuggestions.push({
        targetType: 'post',
        targetId: other.id,
        targetTitle: other.title,
        targetPath: `/insights/${other.id}`,
        anchorText: otherKw,
        reason: `Mentions "${otherKw}" focus keyword`,
      });
    } else if (sharedTopics.length >= 2) {
      linkSuggestions.push({
        targetType: 'post',
        targetId: other.id,
        targetTitle: other.title,
        targetPath: `/insights/${other.id}`,
        anchorText: sharedTopics[0],
        reason: `Shares ${sharedTopics.length} topics (${sharedTopics.slice(0, 2).join(', ')})`,
      });
    }
  });

  return {
    overallScore: computeGroupScore(checks, [
      'Basic SEO',
      'Additional',
      'Title Readability',
      'Content & E-E-A-T',
      'AI / GEO Search',
    ]),
    basicScore: computeGroupScore(checks, ['Basic SEO', 'Additional']),
    readabilityScore: computeGroupScore(checks, ['Title Readability', 'Content & E-E-A-T']),
    geoScore: computeGroupScore(checks, ['AI / GEO Search']),
    wordCount,
    titleChars,
    titlePixels,
    descChars,
    keywordDensity,
    keywordCount,
    primaryKeyword,
    resolvedTitle,
    resolvedDescription,
    checks,
    linkSuggestions: linkSuggestions.slice(0, 6),
  };
}

export function analyzeServiceSeo(
  service: SeoServiceInput,
  config: GlobalSeoConfig,
  settings: SeoSettingsInput
): SeoAnalysisResult {
  const seo = mergeEntitySeo(service.seo, 'Service');
  const sitename = settings.brandName.toUpperCase() || 'IGDMA';
  const resolvedTitle = resolveTemplate(
    seo.metaTitle.trim() || config.serviceTitleTemplate,
    {
      title: service.title || 'Agency Service',
      sitename,
      sep: config.titleSeparator || '—',
      category: service.categoryLabel,
    }
  );
  const resolvedDescription = (
    seo.metaDescription.trim() ||
    service.shortDescription ||
    service.fullDescription.slice(0, 160)
  ).trim();

  const bodyText = [
    service.title,
    service.shortDescription,
    service.fullDescription,
    service.whoItsFor,
    ...service.deliverables,
    ...service.processSteps,
    service.typicalOutcome,
    service.faq?.question || '',
    service.faq?.answer || '',
  ]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = bodyText ? bodyText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const primaryKeyword = (seo.focusKeywords[0] || '').trim();
  const kwLower = primaryKeyword.toLowerCase();
  const keywordCount = kwLower ? countKeywordOccurrences(bodyText, kwLower) : 0;
  const keywordDensity =
    wordCount > 0 && kwLower
      ? Number((((keywordCount * kwLower.split(/\s+/).length) / wordCount) * 100).toFixed(2))
      : 0;
  const titlePixels = estimateTitlePixels(resolvedTitle);
  const titleLower = resolvedTitle.toLowerCase();
  const faqTotal =
    (service.faq?.question && service.faq?.answer ? 1 : 0) +
    (seo.faqs || []).filter((f) => f.question.trim() && f.answer.trim()).length;

  const checks: SeoCheck[] = [
    {
      id: 'svc-kw-set',
      group: 'Basic SEO',
      label: 'Focus keyword configured',
      detail: primaryKeyword ? `Primary: "${primaryKeyword}"` : 'Add a target commercial keyword.',
      status: primaryKeyword ? 'pass' : 'fail',
      weight: 10,
    },
    {
      id: 'svc-kw-title',
      group: 'Basic SEO',
      label: 'Keyword in SEO title',
      detail: primaryKeyword && titleLower.includes(kwLower) ? 'Matched.' : 'Add keyword to SEO title.',
      status: primaryKeyword && titleLower.includes(kwLower) ? 'pass' : 'fail',
      weight: 10,
    },
    {
      id: 'svc-kw-desc',
      group: 'Basic SEO',
      label: 'Keyword in meta description',
      detail:
        primaryKeyword && resolvedDescription.toLowerCase().includes(kwLower)
          ? 'Matched.'
          : 'Mention target keyword in meta description.',
      status:
        primaryKeyword && resolvedDescription.toLowerCase().includes(kwLower) ? 'pass' : 'warn',
      weight: 8,
    },
    {
      id: 'svc-desc-len',
      group: 'Additional',
      label: 'Meta description length',
      detail: `${resolvedDescription.length} chars (target 120–160).`,
      status:
        resolvedDescription.length >= 110 && resolvedDescription.length <= 165
          ? 'pass'
          : resolvedDescription.length >= 60
            ? 'warn'
            : 'fail',
      weight: 8,
    },
    {
      id: 'svc-title-len',
      group: 'Title Readability',
      label: 'SERP title pixel width',
      detail: `${resolvedTitle.length} chars · ~${titlePixels}px (<= 580px).`,
      status: resolvedTitle.length >= 25 && resolvedTitle.length <= 65 && titlePixels <= 600 ? 'pass' : 'warn',
      weight: 8,
    },
    {
      id: 'svc-depth',
      group: 'Content & E-E-A-T',
      label: 'Service deliverables & process detail',
      detail: `${service.deliverables.length} deliverables · ${service.processSteps.length} steps · ${wordCount} words.`,
      status: service.deliverables.length >= 4 && service.processSteps.length >= 3 ? 'pass' : 'warn',
      weight: 10,
    },
    {
      id: 'svc-outcome',
      group: 'AI / GEO Search',
      label: 'Typical outcome & audience clarity',
      detail:
        service.whoItsFor && service.typicalOutcome
          ? `Outcome: ${service.typicalOutcome}`
          : 'Fill both "Who it’s for" and "Typical outcome" for AI answers.',
      status: service.whoItsFor && service.typicalOutcome ? 'pass' : 'warn',
      weight: 10,
    },
    {
      id: 'svc-faq',
      group: 'AI / GEO Search',
      label: 'FAQ rich snippet structured data',
      detail: `${faqTotal} FAQ item(s) active.`,
      status: faqTotal >= 1 ? 'pass' : 'fail',
      weight: 10,
    },
    {
      id: 'svc-image',
      group: 'Additional',
      label: 'Social / OpenGraph image',
      detail: service.image || seo.ogImage ? 'Image configured.' : 'Add service or OG image.',
      status: service.image || seo.ogImage ? 'pass' : 'warn',
      weight: 6,
    },
    {
      id: 'svc-schema',
      group: 'AI / GEO Search',
      label: 'Schema.org Service markup',
      detail: `Active schema: ${seo.schemaType}.`,
      status: seo.schemaType ? 'pass' : 'warn',
      weight: 6,
    },
  ];

  return {
    overallScore: computeGroupScore(checks, [
      'Basic SEO',
      'Additional',
      'Title Readability',
      'Content & E-E-A-T',
      'AI / GEO Search',
    ]),
    basicScore: computeGroupScore(checks, ['Basic SEO', 'Additional']),
    readabilityScore: computeGroupScore(checks, ['Title Readability', 'Content & E-E-A-T']),
    geoScore: computeGroupScore(checks, ['AI / GEO Search']),
    wordCount,
    titleChars: resolvedTitle.length,
    titlePixels,
    descChars: resolvedDescription.length,
    keywordDensity,
    keywordCount,
    primaryKeyword,
    resolvedTitle,
    resolvedDescription,
    checks,
    linkSuggestions: [],
  };
}

export function getPageWordCount(page: SeoPageInput): number {
  const text = [
    page.title,
    page.eyebrow || '',
    page.headline || '',
    page.subheadline || '',
    ...(page.sections || []).flatMap((s) => [s.heading, s.body]),
    ...(page.seo?.faqs || []).flatMap((f) => [f.question, f.answer]),
    ...(page.seo?.howToSteps || []).flatMap((s) => [s.name, s.text]),
  ]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export function analyzePageSeo(
  page: SeoPageInput,
  config: GlobalSeoConfig,
  settings: SeoSettingsInput,
  allPosts: SeoPostInput[] = [],
  allServices: SeoServiceInput[] = []
): SeoAnalysisResult {
  const seo = mergeEntitySeo(page.seo, 'WebPage');
  const sitename = settings.brandName.toUpperCase() || 'IGDMA';
  const resolvedTitle = resolveTemplate(
    seo.metaTitle.trim() || '%title% %sep% %sitename%',
    {
      title: page.title || page.headline || 'Untitled Page',
      sitename,
      sep: config.titleSeparator || '—',
      category: page.eyebrow || 'Page',
    }
  );
  const firstBody = (page.sections?.[0]?.body || '').trim().slice(0, 160);
  const resolvedDescription = (
    seo.metaDescription.trim() ||
    page.subheadline?.trim() ||
    firstBody
  ).trim();

  const bodyText = [
    page.title,
    page.eyebrow || '',
    page.headline || '',
    page.subheadline || '',
    ...(page.sections || []).flatMap((s) => [s.heading, s.body]),
    ...(seo.faqs || []).flatMap((f) => [f.question, f.answer]),
  ]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  const bodyLower = bodyText.toLowerCase();
  const words = bodyText ? bodyText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const first100Words = words.slice(0, 100).join(' ').toLowerCase();
  const headingsText = [
    page.headline || '',
    ...(page.sections || []).map((s) => s.heading),
  ]
    .join(' ')
    .toLowerCase();
  const slugLower = (page.routePath || `/p/${page.id || ''}`).toLowerCase();

  const primaryKeyword = (seo.focusKeywords[0] || '').trim();
  const kwLower = primaryKeyword.toLowerCase();
  const secondaryKeywords = seo.focusKeywords.slice(1).filter(Boolean);

  const keywordCount = kwLower ? countKeywordOccurrences(bodyText, kwLower) : 0;
  const kwWordCount = kwLower ? kwLower.split(/\s+/).length : 1;
  const keywordDensity =
    wordCount > 0 && kwLower
      ? Number((((keywordCount * kwWordCount) / wordCount) * 100).toFixed(2))
      : 0;

  const titlePixels = estimateTitlePixels(resolvedTitle);
  const titleChars = resolvedTitle.length;
  const descChars = resolvedDescription.length;
  const titleLower = resolvedTitle.toLowerCase();

  const hasNumberInTitle = /\d+/.test(resolvedTitle);
  const hasPowerWord = POWER_WORDS.some((w) => titleLower.includes(w));
  const kwIndexInTitle = kwLower ? titleLower.indexOf(kwLower) : -1;
  const faqCount = (seo.faqs || []).filter((f) => f.question.trim() && f.answer.trim()).length;
  const sectionCount = (page.sections || []).filter((s) => s.heading.trim() || s.body.trim()).length;

  const checks: SeoCheck[] = [
    {
      id: 'page-kw-set',
      group: 'Basic SEO',
      label: 'Focus keyword configured',
      detail: primaryKeyword
        ? `Primary keyword: "${primaryKeyword}"${secondaryKeywords.length ? ` (+${secondaryKeywords.length} secondary)` : ''}`
        : 'Add a primary focus keyword to analyze this page.',
      status: primaryKeyword ? 'pass' : 'fail',
      weight: 10,
    },
    {
      id: 'page-kw-title',
      group: 'Basic SEO',
      label: 'Focus keyword in SEO title',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : titleLower.includes(kwLower)
          ? 'Found in SEO title.'
          : `Include "${primaryKeyword}" inside the SEO title.`,
      status: primaryKeyword && titleLower.includes(kwLower) ? 'pass' : 'fail',
      weight: 10,
    },
    {
      id: 'page-kw-desc',
      group: 'Basic SEO',
      label: 'Focus keyword in meta description',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : resolvedDescription.toLowerCase().includes(kwLower)
          ? 'Found in meta description.'
          : 'Add the focus keyword naturally in the meta description.',
      status:
        primaryKeyword && resolvedDescription.toLowerCase().includes(kwLower) ? 'pass' : 'fail',
      weight: 8,
    },
    {
      id: 'page-kw-url',
      group: 'Basic SEO',
      label: 'Focus keyword in page URL slug',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : slugLower.includes(kwLower.replace(/\s+/g, '-')) ||
            slugLower.includes(kwLower.split(/\s+/)[0])
          ? `Matched in URL "${page.routePath || `/p/${page.id}`}".`
          : 'Consider aligning the URL slug with your primary keyword.',
      status:
        primaryKeyword &&
        (slugLower.includes(kwLower.replace(/\s+/g, '-')) ||
          slugLower.includes(kwLower.split(/\s+/)[0]))
          ? 'pass'
          : 'warn',
      weight: 6,
    },
    {
      id: 'page-kw-intro',
      group: 'Basic SEO',
      label: 'Focus keyword in opening hero/intro copy',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : first100Words.includes(kwLower)
          ? 'Appears in the opening 100 words.'
          : 'Mention your focus keyword early in the headline or subheadline.',
      status: primaryKeyword && first100Words.includes(kwLower) ? 'pass' : 'warn',
      weight: 6,
    },
    {
      id: 'page-word-count',
      group: 'Basic SEO',
      label: 'Landing page copy depth',
      detail: `${wordCount} words (recommended: 300+ for landing pages, 600+ for pillar pages).`,
      status: wordCount >= 300 ? 'pass' : wordCount >= 140 ? 'warn' : 'fail',
      weight: 8,
    },
    {
      id: 'page-kw-heading',
      group: 'Additional',
      label: 'Focus keyword in H1/H2 headings',
      detail: !primaryKeyword
        ? 'No focus keyword set.'
        : headingsText.includes(kwLower)
          ? 'Primary keyword appears in page headings.'
          : 'Include the focus keyword in the H1 headline or a section H2.',
      status: primaryKeyword && headingsText.includes(kwLower) ? 'pass' : 'warn',
      weight: 6,
    },
    {
      id: 'page-kw-density',
      group: 'Additional',
      label: 'Keyword density balance',
      detail: primaryKeyword
        ? `${keywordDensity}% (${keywordCount} exact matches · ideal 0.4%–2.5%).`
        : 'Set a focus keyword to measure density.',
      status:
        primaryKeyword && keywordDensity >= 0.4 && keywordDensity <= 2.6
          ? 'pass'
          : primaryKeyword && keywordCount > 0
            ? 'warn'
            : 'fail',
      weight: 6,
    },
    {
      id: 'page-image',
      group: 'Additional',
      label: 'Hero / OpenGraph social image ready',
      detail:
        page.heroImage || seo.ogImage
          ? 'Social / hero image configured.'
          : 'Add a hero image or OpenGraph social image.',
      status: page.heroImage || seo.ogImage ? 'pass' : 'warn',
      weight: 5,
    },
    {
      id: 'page-desc-len',
      group: 'Additional',
      label: 'Meta description length',
      detail: `${descChars} chars (target 110–160 characters for snippets).`,
      status: descChars >= 110 && descChars <= 165 ? 'pass' : descChars >= 60 ? 'warn' : 'fail',
      weight: 6,
    },
    {
      id: 'page-title-len',
      group: 'Title Readability',
      label: 'SERP title pixel width & length',
      detail: `${titleChars} chars · ~${titlePixels}px (ideal 30–60 chars, <= 580px).`,
      status:
        titleChars >= 30 && titleChars <= 62 && titlePixels <= 600
          ? 'pass'
          : titleChars >= 20 && titleChars <= 72
            ? 'warn'
            : 'fail',
      weight: 6,
    },
    {
      id: 'page-title-front',
      group: 'Title Readability',
      label: 'Focus keyword near start of title',
      detail:
        kwIndexInTitle >= 0 && kwIndexInTitle <= Math.max(20, Math.floor(resolvedTitle.length * 0.5))
          ? 'Front-loaded in the first half of the title.'
          : 'Place the primary keyword earlier in the title.',
      status:
        kwIndexInTitle >= 0 && kwIndexInTitle <= Math.max(20, Math.floor(resolvedTitle.length * 0.5))
          ? 'pass'
          : 'warn',
      weight: 4,
    },
    {
      id: 'page-title-power',
      group: 'Title Readability',
      label: 'Power word or number in title',
      detail:
        hasNumberInTitle || hasPowerWord
          ? `${hasNumberInTitle ? 'Contains a number' : ''}${hasNumberInTitle && hasPowerWord ? ' & ' : ''}${hasPowerWord ? 'power word' : ''}.`
          : 'Add a specific year, number, or conversion power word to lift CTR.',
      status: hasNumberInTitle || hasPowerWord ? 'pass' : 'warn',
      weight: 4,
    },
    {
      id: 'page-sections',
      group: 'Content & E-E-A-T',
      label: 'Structured content sections',
      detail: `${sectionCount} section(s) on this page (2+ helps users & crawlers scan key topics).`,
      status: sectionCount >= 2 ? 'pass' : sectionCount >= 1 ? 'warn' : 'fail',
      weight: 6,
    },
    {
      id: 'page-cta',
      group: 'Content & E-E-A-T',
      label: 'Conversion CTA configured',
      detail: page.ctaLabel
        ? `Primary CTA "${page.ctaLabel}" → ${page.ctaPath || '/contact'}`
        : 'Add a clear CTA button label and destination path.',
      status: page.ctaLabel ? 'pass' : 'warn',
      weight: 4,
    },
    {
      id: 'page-geo-schema',
      group: 'AI / GEO Search',
      label: 'Structured JSON-LD schema & FAQ rich snippet',
      detail: `Schema: ${seo.schemaType}${faqCount > 0 ? ` + ${faqCount} FAQ rich snippet Q&As` : ''}`,
      status: seo.schemaType && faqCount > 0 ? 'pass' : 'warn',
      weight: 8,
    },
    {
      id: 'page-geo-indexable',
      group: 'AI / GEO Search',
      label: 'Search & AI indexability allowed',
      detail:
        seo.robots.index && !page.noindex
          ? 'robots: index, follow'
          : 'Currently set to NOINDEX.',
      status: seo.robots.index && !page.noindex ? 'pass' : 'warn',
      weight: 5,
    },
  ];

  const linkSuggestions: LinkSuggestion[] = [];
  allServices.forEach((svc) => {
    const keyPhrase = svc.title.split('&')[0].trim().toLowerCase();
    if (keyPhrase.length >= 4 && bodyLower.includes(keyPhrase)) {
      linkSuggestions.push({
        targetType: 'service',
        targetId: svc.id,
        targetTitle: svc.title,
        targetPath: `/services/${svc.id}`,
        anchorText: svc.title.split('&')[0].trim(),
        reason: 'Matches service keyword in page copy',
      });
    }
  });
  allPosts.forEach((other) => {
    const otherKw = other.seo?.focusKeywords?.[0]?.trim();
    if (otherKw && bodyLower.includes(otherKw.toLowerCase())) {
      linkSuggestions.push({
        targetType: 'post',
        targetId: other.id,
        targetTitle: other.title,
        targetPath: `/insights/${other.id}`,
        anchorText: otherKw,
        reason: `Mentions "${otherKw}" focus keyword`,
      });
    }
  });

  return {
    overallScore: computeGroupScore(checks, [
      'Basic SEO',
      'Additional',
      'Title Readability',
      'Content & E-E-A-T',
      'AI / GEO Search',
    ]),
    basicScore: computeGroupScore(checks, ['Basic SEO', 'Additional']),
    readabilityScore: computeGroupScore(checks, ['Title Readability', 'Content & E-E-A-T']),
    geoScore: computeGroupScore(checks, ['AI / GEO Search']),
    wordCount,
    titleChars,
    titlePixels,
    descChars,
    keywordDensity,
    keywordCount,
    primaryKeyword,
    resolvedTitle,
    resolvedDescription,
    checks,
    linkSuggestions: linkSuggestions.slice(0, 6),
  };
}

// Beyond RankMath: Keyword Cannibalization Detector
export function detectCannibalization(
  posts: SeoPostInput[],
  services: SeoServiceInput[]
): CannibalizationIssue[] {
  const map = new Map<string, CannibalizationIssue['items']>();

  const register = (
    keyword: string,
    item: CannibalizationIssue['items'][number]
  ) => {
    const clean = keyword.trim().toLowerCase();
    if (!clean) return;
    const list = map.get(clean) || [];
    if (!list.some((x) => x.id === item.id && x.type === item.type)) {
      list.push(item);
      map.set(clean, list);
    }
  };

  posts.forEach((p) => {
    (p.seo?.focusKeywords || []).forEach((kw, idx) => {
      register(kw, {
        id: p.id,
        type: 'post',
        title: p.title,
        path: `/insights/${p.id}`,
        role: idx === 0 ? 'Primary' : 'Secondary',
      });
    });
  });

  services.forEach((s) => {
    (s.seo?.focusKeywords || []).forEach((kw, idx) => {
      register(kw, {
        id: s.id,
        type: 'service',
        title: s.title,
        path: `/services/${s.id}`,
        role: idx === 0 ? 'Primary' : 'Secondary',
      });
    });
  });

  return Array.from(map.entries())
    .filter(([, items]) => items.length > 1)
    .map(([keyword, items]) => ({ keyword, items }))
    .sort((a, b) => b.items.length - a.items.length);
}

// Beyond RankMath: Internal Link Graph & Orphan Page Detector
export function buildLinkGraph(
  posts: SeoPostInput[],
  services: SeoServiceInput[],
  linkRules: InternalLinkRule[]
): LinkGraphNode[] {
  const inbound = new Map<string, number>();
  const outbound = new Map<string, number>();
  const activeRules = linkRules.filter((r) => r.enabled && r.keyword.trim() && r.targetPath.trim());

  const bump = (map: Map<string, number>, key: string) => {
    map.set(key, (map.get(key) || 0) + 1);
  };

  posts.forEach((post) => {
    const sourceKey = `post:${post.id}`;
    const bodyLower = getPostBodyText(post).toLowerCase();

    // Match explicit internal link rules
    activeRules.forEach((rule) => {
      if (bodyLower.includes(rule.keyword.toLowerCase())) {
        bump(outbound, sourceKey);
        if (rule.targetPath.startsWith('/insights/')) {
          bump(inbound, `post:${rule.targetPath.replace('/insights/', '')}`);
        } else if (rule.targetPath.startsWith('/services/')) {
          bump(inbound, `service:${rule.targetPath.replace('/services/', '')}`);
        }
      }
    });

    // Match topical cross-references between posts
    posts.forEach((other) => {
      if (other.id === post.id) return;
      const sharedTopics = other.topics.filter((t) =>
        post.topics.some((pt) => pt.toLowerCase() === t.toLowerCase())
      );
      if (sharedTopics.length >= 2) {
        bump(outbound, sourceKey);
        bump(inbound, `post:${other.id}`);
      }
    });
  });

  const nodes: LinkGraphNode[] = [
    ...posts.map((p) => {
      const key = `post:${p.id}`;
      const inCount = inbound.get(key) || 0;
      const outCount = outbound.get(key) || 0;
      return {
        id: p.id,
        type: 'post' as const,
        title: p.title,
        path: `/insights/${p.id}`,
        inboundCount: inCount,
        outboundCount: outCount,
        isOrphan: inCount === 0,
        pillar: Boolean(p.seo?.pillarContent),
      };
    }),
    ...services.map((s) => {
      const key = `service:${s.id}`;
      const inCount = inbound.get(key) || 0;
      const outCount = outbound.get(key) || 0;
      return {
        id: s.id,
        type: 'service' as const,
        title: s.title,
        path: `/services/${s.id}`,
        inboundCount: inCount,
        outboundCount: outCount,
        isOrphan: inCount === 0,
        pillar: Boolean(s.seo?.pillarContent),
      };
    }),
  ];

  return nodes.sort((a, b) => a.inboundCount - b.inboundCount);
}

// Beyond RankMath: Content Decay & Refresh Queue
export function detectContentDecay(
  posts: SeoPostInput[],
  config: GlobalSeoConfig,
  settings: SeoSettingsInput
): ContentDecayItem[] {
  const nowMs = Date.now();
  const items: ContentDecayItem[] = [];

  posts.forEach((post) => {
    const analysis = analyzePostSeo(post, config, settings);
    const parsed = Date.parse(post.publishedDate);
    const ageDays = Number.isNaN(parsed)
      ? 0
      : Math.max(0, Math.floor((nowMs - parsed) / (1000 * 60 * 60 * 24)));
    const reasons: string[] = [];

    if (ageDays > 180) reasons.push(`Published ${ageDays} days ago (> 6 months)`);
    if (analysis.wordCount < 500) reasons.push(`Thin content (${analysis.wordCount} words)`);
    if (!analysis.primaryKeyword) reasons.push('Missing focus keyword');
    if (analysis.geoScore < 65) reasons.push(`Low AI/GEO readiness (${analysis.geoScore}/100)`);
    if (analysis.overallScore < 60) reasons.push(`SEO score below 60 (${analysis.overallScore}/100)`);

    if (reasons.length > 0) {
      const priority: ContentDecayItem['priority'] =
        analysis.overallScore < 50 || reasons.length >= 3
          ? 'High'
          : reasons.length >= 2
            ? 'Medium'
            : 'Low';
      items.push({
        id: post.id,
        title: post.title,
        category: post.category,
        publishedDate: post.publishedDate,
        ageDays,
        wordCount: analysis.wordCount,
        seoScore: analysis.overallScore,
        geoScore: analysis.geoScore,
        reasons,
        priority,
      });
    }
  });

  const weight = { High: 3, Medium: 2, Low: 1 };
  return items.sort((a, b) => weight[b.priority] - weight[a.priority] || a.seoScore - b.seoScore);
}

// Rich @graph Schema.org JSON-LD Builder
export function buildSiteOrganizationSchema(
  config: GlobalSeoConfig,
  settings: SeoSettingsInput
) {
  const baseUrl = cleanDomainUrl(settings.domain);
  const sameAs = (config.sameAs.length > 0
    ? config.sameAs
    : [settings.facebook, settings.instagram, settings.youtube, settings.pinterest]
  ).filter(Boolean);

  return {
    '@type': config.orgType || 'ProfessionalService',
    '@id': `${baseUrl}/#organization`,
    name: config.orgName || settings.brandName.toUpperCase(),
    alternateName: config.orgAlternateName || settings.fullName,
    url: baseUrl,
    logo: config.orgLogo || `${baseUrl}/src/assets/images/igdma-logo.png`,
    description: config.brandEntityBio || config.homeDescription || settings.tagline,
    email: settings.email,
    telephone: settings.phone,
    priceRange: config.priceRange || undefined,
    foundingDate: config.foundingDate || undefined,
    openingHours: config.openingHours || undefined,
    areaServed: config.areaServed || 'Global',
    address: {
      '@type': 'PostalAddress',
      streetAddress: config.streetAddress || settings.address,
      addressLocality: config.locality || 'Gazipur',
      postalCode: config.postalCode || '1700',
      addressCountry: config.country || 'BD',
    },
    ...(config.latitude && config.longitude
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: config.latitude,
            longitude: config.longitude,
          },
        }
      : {}),
    ...(config.founders.filter(Boolean).length > 0
      ? {
          founder: config.founders.filter(Boolean).map((name) => ({
            '@type': 'Person',
            name,
          })),
        }
      : {}),
    sameAs,
  };
}

export function generateJsonLdGraph(params: {
  pageKind: 'home' | 'post' | 'service' | 'page';
  routePath: string;
  title: string;
  description: string;
  config: GlobalSeoConfig;
  settings: SeoSettingsInput;
  post?: SeoPostInput;
  service?: SeoServiceInput;
  page?: SeoPageInput;
}) {
  const { pageKind, routePath, title, description, config, settings, post, service, page } = params;
  const baseUrl = cleanDomainUrl(settings.domain);
  const pageUrl = `${baseUrl}/#${routePath}`;
  const graph: Record<string, unknown>[] = [
    buildSiteOrganizationSchema(config, settings),
    {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      url: baseUrl,
      name: config.orgName || settings.brandName.toUpperCase(),
      description: config.homeDescription || settings.tagline,
      publisher: { '@id': `${baseUrl}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${baseUrl}/#/insights?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  // BreadcrumbList
  const crumbs: { name: string; item: string }[] = [{ name: 'Home', item: `${baseUrl}/#/` }];
  if (pageKind === 'post' && post) {
    crumbs.push({ name: 'Insights', item: `${baseUrl}/#/insights` });
    crumbs.push({
      name: post.seo?.breadcrumbTitle || post.title,
      item: pageUrl,
    });
  } else if (pageKind === 'service' && service) {
    crumbs.push({ name: 'Services', item: `${baseUrl}/#/services` });
    crumbs.push({
      name: service.seo?.breadcrumbTitle || service.title,
      item: pageUrl,
    });
  } else if (pageKind === 'page' && page && routePath !== '/') {
    crumbs.push({
      name: page.seo?.breadcrumbTitle || page.title || title.split('—')[0].trim(),
      item: pageUrl,
    });
  } else if (routePath !== '/') {
    crumbs.push({ name: title.split('—')[0].trim(), item: pageUrl });
  }
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: c.name,
      item: c.item,
    })),
  });

  if (pageKind === 'post' && post) {
    const seo = mergeEntitySeo(post.seo, 'BlogPosting');
    const entityNode: Record<string, unknown> = {
      '@type': seo.schemaType,
      '@id': `${pageUrl}#primary`,
      headline: title,
      description,
      url: pageUrl,
      image: seo.ogImage || post.image || config.defaultOgImage,
      author: {
        '@type': 'Person',
        name: post.author,
        jobTitle: post.authorRole || undefined,
      },
      publisher: { '@id': `${baseUrl}/#organization` },
      datePublished: post.publishedDate,
      dateModified: post.updatedAt || post.publishedDate,
      articleSection: post.category,
      keywords: [...seo.focusKeywords, ...post.topics].filter(Boolean).join(', '),
      mainEntityOfPage: pageUrl,
    };

    if (seo.schemaType === 'HowTo' && seo.howToSteps.length > 0) {
      entityNode.step = seo.howToSteps
        .filter((s) => s.name.trim())
        .map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.name,
          text: s.text,
        }));
    }

    if (seo.ratingValue && seo.ratingCount) {
      entityNode.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: seo.ratingValue,
        reviewCount: seo.ratingCount,
      };
    }

    graph.push(entityNode);

    const faqItems = (seo.faqs || []).filter((f) => f.question.trim() && f.answer.trim());
    if (faqItems.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqItems.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      });
    }
  } else if (pageKind === 'service' && service) {
    const seo = mergeEntitySeo(service.seo, 'Service');
    const svcNode: Record<string, unknown> = {
      '@type': seo.schemaType === 'BlogPosting' ? 'Service' : seo.schemaType,
      '@id': `${pageUrl}#service`,
      name: service.title,
      description,
      provider: { '@id': `${baseUrl}/#organization` },
      areaServed: config.areaServed || 'Global',
      serviceType: service.categoryLabel,
      url: pageUrl,
    };
    if (seo.ratingValue && seo.ratingCount) {
      svcNode.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: seo.ratingValue,
        reviewCount: seo.ratingCount,
      };
    }
    graph.push(svcNode);

    const faqs: SeoFaqItem[] = [];
    if (service.faq?.question && service.faq?.answer) faqs.push(service.faq);
    (seo.faqs || []).forEach((f) => {
      if (f.question.trim() && f.answer.trim()) faqs.push(f);
    });
    if (faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      });
    }
  } else if (pageKind === 'page' && page) {
    const seo = mergeEntitySeo(page.seo, 'WebPage');
    const pageNode: Record<string, unknown> = {
      '@type': seo.schemaType || 'WebPage',
      '@id': `${pageUrl}#primary`,
      name: page.headline || page.title,
      headline: title,
      description,
      url: pageUrl,
      image: seo.ogImage || page.heroImage || config.defaultOgImage,
      publisher: { '@id': `${baseUrl}/#organization` },
      dateModified: page.updatedAt || undefined,
      keywords: seo.focusKeywords.filter(Boolean).join(', ') || undefined,
      isPartOf: { '@id': `${baseUrl}/#website` },
    };

    if (seo.schemaType === 'HowTo' && seo.howToSteps.length > 0) {
      pageNode.step = seo.howToSteps
        .filter((s) => s.name.trim())
        .map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.name,
          text: s.text,
        }));
    }

    if (seo.ratingValue && seo.ratingCount) {
      pageNode.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: seo.ratingValue,
        reviewCount: seo.ratingCount,
      };
    }

    graph.push(pageNode);

    const faqItems = (seo.faqs || []).filter((f) => f.question.trim() && f.answer.trim());
    if (faqItems.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqItems.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

// Advanced XML Sitemap Generator (Image + Hreflang + Exclusion Controls)
export function generateSitemapXml(
  config: GlobalSeoConfig,
  settings: SeoSettingsInput,
  posts: SeoPostInput[],
  services: SeoServiceInput[],
  customPages: SeoPageInput[] = []
): string {
  const baseUrl = cleanDomainUrl(settings.domain);
  const today = new Date().toISOString().slice(0, 10);
  const excluded = new Set(config.excludedPaths.map((p) => p.trim().toLowerCase()).filter(Boolean));
  const useImages = config.includeImages;
  const useHreflang = config.hreflangEntries.filter((e) => e.lang && e.url).length > 0;

  const entries: {
    loc: string;
    changefreq: string;
    priority: string;
    lastmod: string;
    image?: string;
    imageTitle?: string;
  }[] = [];

  if (config.includeStaticPages) {
    STATIC_SITE_PATHS.forEach((p) => {
      const loc = `${baseUrl}/#${p}`;
      if (excluded.has(p.toLowerCase()) || excluded.has(`/#${p}`.toLowerCase())) return;
      entries.push({
        loc,
        changefreq: p === '/' || p === '/insights' ? 'weekly' : config.defaultChangeFreq || 'monthly',
        priority: p === '/' ? '1.0' : config.defaultPriority || '0.8',
        lastmod: today,
      });
    });
  }

  if (config.includeServices) {
    services
      .filter((s) => s.enabled && s.seo?.robots?.index !== false)
      .forEach((s) => {
        const path = `/services/${s.id}`;
        if (excluded.has(path.toLowerCase())) return;
        entries.push({
          loc: `${baseUrl}/#${path}`,
          changefreq: config.defaultChangeFreq || 'monthly',
          priority: '0.8',
          lastmod: today,
          image: s.seo?.ogImage || s.image,
          imageTitle: s.title,
        });
      });
  }

  if (config.includePosts) {
    posts
      .filter((p) => p.status === 'published' && p.seo?.robots?.index !== false)
      .forEach((p) => {
        const path = `/insights/${p.id}`;
        if (excluded.has(path.toLowerCase())) return;
        entries.push({
          loc: `${baseUrl}/#${path}`,
          changefreq: 'weekly',
          priority: p.seo?.pillarContent ? '0.9' : '0.7',
          lastmod: p.updatedAt ? p.updatedAt.slice(0, 10) : today,
          image: p.seo?.ogImage || p.image,
          imageTitle: p.title,
        });
      });
  }

  customPages
    .filter((cp) => cp.status === 'published' && !cp.noindex && cp.seo?.robots?.index !== false)
    .forEach((cp) => {
      const path = `/p/${cp.id}`;
      if (excluded.has(path.toLowerCase())) return;
      entries.push({
        loc: `${baseUrl}/#${path}`,
        changefreq: config.defaultChangeFreq || 'monthly',
        priority: cp.seo?.pillarContent ? '0.9' : '0.8',
        lastmod: cp.updatedAt ? cp.updatedAt.slice(0, 10) : today,
        image: cp.seo?.ogImage || cp.heroImage,
        imageTitle: cp.title,
      });
    });

  const ns = [
    'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    useImages ? 'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : '',
    useHreflang ? 'xmlns:xhtml="http://www.w3.org/1999/xhtml"' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const xmlEsc = (val: string) =>
    val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const body = entries
    .map((e) => {
      const lines = [
        '  <url>',
        `    <loc>${xmlEsc(e.loc)}</loc>`,
        `    <lastmod>${e.lastmod}</lastmod>`,
        `    <changefreq>${e.changefreq}</changefreq>`,
        `    <priority>${e.priority}</priority>`,
      ];
      if (useHreflang) {
        config.hreflangEntries
          .filter((h) => h.lang && h.url)
          .forEach((h) => {
            lines.push(
              `    <xhtml:link rel="alternate" hreflang="${xmlEsc(h.lang)}" href="${xmlEsc(h.url)}" />`
            );
          });
      }
      if (useImages && e.image && /^https?:\/\//i.test(e.image)) {
        lines.push('    <image:image>');
        lines.push(`      <image:loc>${xmlEsc(e.image)}</image:loc>`);
        if (e.imageTitle) {
          lines.push(`      <image:title>${xmlEsc(e.imageTitle)}</image:title>`);
        }
        lines.push('    </image:image>');
      }
      lines.push('  </url>');
      return lines.join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${ns}>\n${body}\n</urlset>`;
}

// Robots.txt with AI Crawler Governance (Beyond RankMath)
export function generateRobotsTxt(config: GlobalSeoConfig, settings: SeoSettingsInput): string {
  const baseUrl = cleanDomainUrl(settings.domain);
  if (config.robotsTxtCustom.trim().length > 0) {
    return config.robotsTxtCustom.trim();
  }

  const lines = ['User-agent: *', 'Allow: /'];
  config.excludedPaths.filter(Boolean).forEach((p) => {
    lines.push(`Disallow: ${p.trim()}`);
  });
  lines.push('');

  if (config.aiCrawlersPolicy === 'allowSearchOnly') {
    lines.push('# AI Search Bots Allowed for Live Citation');
    lines.push('User-agent: OAI-SearchBot');
    lines.push('Allow: /');
    lines.push('User-agent: PerplexityBot');
    lines.push('Allow: /');
    lines.push('');
    lines.push('# AI Training Scrapers Restricted');
    lines.push('User-agent: GPTBot');
    lines.push('Disallow: /');
    lines.push('User-agent: ClaudeBot');
    lines.push('Disallow: /');
    lines.push('User-agent: Google-Extended');
    lines.push('Disallow: /');
    lines.push('');
  } else if (config.aiCrawlersPolicy === 'restrictTraining') {
    lines.push('# Restrict All AI Crawlers');
    ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended', 'CCBot'].forEach(
      (bot) => {
        lines.push(`User-agent: ${bot}`);
        lines.push('Disallow: /');
      }
    );
    lines.push('');
  } else {
    lines.push('# All Search & AI Crawlers Permitted');
    lines.push('User-agent: GPTBot');
    lines.push('Allow: /');
    lines.push('User-agent: OAI-SearchBot');
    lines.push('Allow: /');
    lines.push('User-agent: PerplexityBot');
    lines.push('Allow: /');
    lines.push('User-agent: ClaudeBot');
    lines.push('Allow: /');
    lines.push('');
  }

  lines.push(`Sitemap: ${baseUrl}/sitemap.xml`);
  if (config.enableLlmsTxt) {
    lines.push(`# AI Context Index: ${baseUrl}/llms.txt`);
  }
  return lines.join('\n');
}

// Emerging Standard: /llms.txt and /llms-full.txt Generator (Beyond RankMath)
export function generateLlmsTxt(
  config: GlobalSeoConfig,
  settings: SeoSettingsInput,
  posts: SeoPostInput[],
  services: SeoServiceInput[],
  full = false
): string {
  const baseUrl = cleanDomainUrl(settings.domain);
  const lines: string[] = [
    `# ${config.orgName || settings.brandName.toUpperCase()} — ${config.orgAlternateName || settings.fullName}`,
    '',
    `> ${config.brandEntityBio || config.homeDescription || settings.tagline}`,
    '',
    `- Website: ${baseUrl}`,
    `- Contact: ${settings.email}`,
    `- Phone: ${settings.phone}`,
    `- Location: ${settings.address}`,
    `- Area Served: ${config.areaServed || 'Global'}`,
    '',
    '## Core Services',
  ];

  services
    .filter((s) => s.enabled)
    .forEach((s) => {
      lines.push(`- [${s.title}](${baseUrl}/#/services/${s.id}): ${s.shortDescription}`);
      if (full && s.deliverables.length > 0) {
        lines.push(`  - Deliverables: ${s.deliverables.slice(0, 5).join(', ')}`);
      }
    });

  lines.push('');
  lines.push('## Featured Insights & Guides');
  posts
    .filter((p) => p.status === 'published' && p.seo?.robots?.index !== false)
    .forEach((p) => {
      lines.push(`- [${p.title}](${baseUrl}/#/insights/${p.id}): ${p.excerpt || p.deck}`);
      if (full && p.quickSummary.length > 0) {
        p.quickSummary.forEach((q) => lines.push(`  - ${q}`));
      }
    });

  if (config.llmsTxtCustomNotes.trim()) {
    lines.push('');
    lines.push('## Additional Context');
    lines.push(config.llmsTxtCustomNotes.trim());
  }

  return lines.join('\n');
}

// Multi-Server Redirect Export (.htaccess, Nginx, Cloudflare _redirects, vercel.json)
export function generateRedirectExports(redirects: SeoRedirect[]) {
  const active = redirects.filter((r) => r.enabled && r.sourcePath.trim());

  const htaccess = [
    '# Generated by IGDMA SEO Command Center',
    'RewriteEngine On',
    ...active.map((r) => {
      const src = r.sourcePath.replace(/^\/+/, '');
      if (r.code === '410') return `RewriteRule ^${src}$ - [G,L]`;
      if (r.matchType === 'prefix') {
        return `RewriteRule ^${src}(.*)$ ${r.targetUrl}$1 [R=${r.code},L]`;
      }
      return `RewriteRule ^${src}/?$ ${r.targetUrl} [R=${r.code},L]`;
    }),
  ].join('\n');

  const nginx = [
    '# Generated by IGDMA SEO Command Center',
    ...active.map((r) => {
      if (r.code === '410') return `location = ${r.sourcePath} { return 410; }`;
      if (r.code === '451') return `location = ${r.sourcePath} { return 451; }`;
      const permanent = r.code === '301' ? 'permanent' : 'redirect';
      return `rewrite ^${r.sourcePath}$ ${r.targetUrl} ${permanent};`;
    }),
  ].join('\n');

  const cloudflare = [
    '# Cloudflare Pages / Netlify _redirects',
    ...active.map((r) => {
      const src = r.matchType === 'prefix' ? `${r.sourcePath}*` : r.sourcePath;
      return r.code === '410' ? `${src} /404.html 410` : `${src} ${r.targetUrl} ${r.code}`;
    }),
  ].join('\n');

  const vercelJson = JSON.stringify(
    {
      redirects: active
        .filter((r) => r.code !== '410' && r.code !== '451')
        .map((r) => ({
          source: r.sourcePath,
          destination: r.targetUrl || '/',
          permanent: r.code === '301',
        })),
    },
    null,
    2
  );

  return { htaccess, nginx, cloudflare, vercelJson };
}

export function generateSeoCsvReport(
  posts: SeoPostInput[],
  services: SeoServiceInput[],
  config: GlobalSeoConfig,
  settings: SeoSettingsInput
): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows: string[] = [
    [
      'Type',
      'Slug',
      'Title',
      'Focus Keyword',
      'Overall Score',
      'Basic Score',
      'Readability Score',
      'AI/GEO Score',
      'Words',
      'Schema',
      'Indexable',
      'SEO Title',
      'Meta Description',
    ]
      .map(esc)
      .join(','),
  ];

  posts.forEach((p) => {
    const res = analyzePostSeo(p, config, settings, posts, services);
    const seo = mergeEntitySeo(p.seo, 'BlogPosting');
    rows.push(
      [
        'Post',
        `/insights/${p.id}`,
        p.title,
        res.primaryKeyword,
        res.overallScore,
        res.basicScore,
        res.readabilityScore,
        res.geoScore,
        res.wordCount,
        seo.schemaType,
        seo.robots.index ? 'index' : 'noindex',
        res.resolvedTitle,
        res.resolvedDescription,
      ]
        .map(esc)
        .join(',')
    );
  });

  services.forEach((s) => {
    const res = analyzeServiceSeo(s, config, settings);
    const seo = mergeEntitySeo(s.seo, 'Service');
    rows.push(
      [
        'Service',
        `/services/${s.id}`,
        s.title,
        res.primaryKeyword,
        res.overallScore,
        res.basicScore,
        res.readabilityScore,
        res.geoScore,
        res.wordCount,
        seo.schemaType,
        seo.robots.index ? 'index' : 'noindex',
        res.resolvedTitle,
        res.resolvedDescription,
      ]
        .map(esc)
        .join(',')
    );
  });

  return rows.join('\n');
}

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  DocumentData,
  DocumentReference,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BLOG_ARTICLES,
  BLOG_IMAGES,
  BlogArticle,
} from '../data/blogData';
import {
  CASE_STUDIES,
  CaseStudy,
  CLIENT_BRANDS,
  HERO_METRICS,
  IMAGES,
  SERVICES,
  ServiceItem,
  TESTIMONIALS,
} from '../data/agencyData';
import { SITE_IMAGES } from '../data/sitePlanData';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  FIREBASE_PROJECT_ID,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';

import {
  DEFAULT_GLOBAL_SEO,
  EntitySeo,
  GlobalSeoConfig,
  InternalLinkRule,
  mergeEntitySeo,
  NotFoundLog,
  RedirectCode,
  RedirectMatchType,
  SeoRedirect,
} from './seoEngine';

export type PostStatus = 'published' | 'draft';

export interface CmsPost extends BlogArticle {
  status: PostStatus;
  updatedAt: string;
  seo?: EntitySeo;
}

export interface CmsService extends ServiceItem {
  enabled: boolean;
  seo?: EntitySeo;
}

export interface CmsCaseStudy extends CaseStudy {
  featured: boolean;
  enabled: boolean;
}

export interface IntegrationsConfig {
  ga4MeasurementId: string;
  gtmContainerId: string;
  googleAdsConversionId: string;
  clarityProjectId: string;
  enableFirstPartyAnalytics: boolean;
  announcementEnabled: boolean;
  announcementText: string;
  announcementCtaLabel: string;
  announcementCtaPath: string;
  headerCtaLabel: string;
  headerCtaPath: string;
  footerNewsletterHeading: string;
  maintenanceNoticeEnabled: boolean;
  maintenanceNoticeText: string;
  customHeadMeta: { name: string; content: string }[];
}

export interface PageEvent {
  id: string;
  path: string;
  eventType: 'pageview' | 'cta_click' | 'audit_submit';
  referrer: string;
  device: 'desktop' | 'mobile' | 'tablet';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'Proposal' | 'Won' | 'Closed';
export type LeadSource = 'Audit Form' | 'Manual Entry' | 'Popup';

export interface CrmLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  website: string;
  services: string[];
  budget: string;
  message: string;
  source: LeadSource;
  status: LeadStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmSubscriber {
  id: string;
  email: string;
  source: string;
  pagePath: string;
  createdAt: string;
}

export type BuiltInPageStatus = 'live' | 'hidden' | 'maintenance';

export interface BuiltInPageControl {
  id: string;
  path: string;
  label: string;
  defaultTitle: string;
  customTitle: string;
  status: BuiltInPageStatus;
  showInNav: boolean;
  showInFooter: boolean;
  navOrder: number;
  noindex: boolean;
  maintenanceMessage: string;
  seo?: EntitySeo;
}

export interface HeroMetricItem {
  value: string;
  label: string;
  context: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  company: string;
}

export interface PageControlConfig {
  pages: BuiltInPageControl[];
  heroMetrics: HeroMetricItem[];
  clientBrands: string[];
  testimonials: TestimonialItem[];
}

export interface CustomPageSection {
  heading: string;
  body: string;
}

export interface CmsCustomPage {
  id: string;
  title: string;
  navLabel: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  heroImage?: string;
  sections: CustomPageSection[];
  ctaLabel: string;
  ctaPath: string;
  status: 'published' | 'draft';
  showInNav: boolean;
  showInFooter: boolean;
  noindex: boolean;
  seo?: EntitySeo;
  createdAt: string;
  updatedAt: string;
}

export type PopupLayout = 'center_modal' | 'bottom_right' | 'bottom_left' | 'top_banner';
export type PopupTheme = 'light' | 'blue_accent' | 'dark_slate';
export type PopupLeadFormMode = 'none' | 'email_only' | 'audit_mini';
export type PopupTriggerType = 'delay' | 'scroll' | 'exit_intent' | 'immediate';
export type PopupTargetScope = 'all' | 'specific';
export type PopupDeviceTarget = 'all' | 'desktop' | 'mobile';
export type PopupFrequency =
  | 'once_per_session'
  | 'once_per_day'
  | 'once_per_week'
  | 'every_visit';

export interface CmsPopup {
  id: string;
  name: string;
  enabled: boolean;
  priority: number;
  layout: PopupLayout;
  theme: PopupTheme;
  eyebrow: string;
  headline: string;
  description: string;
  bullets: string[];
  image?: string;
  ctaLabel: string;
  ctaPath: string;
  dismissLabel: string;
  includeLeadForm: boolean;
  leadFormMode: PopupLeadFormMode;
  successMessage: string;
  showCloseButton: boolean;
  backdropBlur: boolean;
  triggerType: PopupTriggerType;
  triggerDelaySeconds: number;
  triggerScrollPercent: number;
  targetScope: PopupTargetScope;
  targetPaths: string[];
  excludePaths: string[];
  deviceTarget: PopupDeviceTarget;
  frequency: PopupFrequency;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  label: string;
  url: string;
  category: string;
  builtIn?: boolean;
  addedAt: string;
}

export interface SiteSettings {
  brandName: string;
  fullName: string;
  domain: string;
  tagline: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  email: string;
  phone: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  address: string;
  officeHours: string;
  facebook: string;
  instagram: string;
  youtube: string;
  pinterest: string;
}

export interface AdminRecord {
  uid: string;
  email: string;
  addedBy: string;
  createdAt: string;
}

export interface AiAgentRunActionSummary {
  type: string;
  targetId: string;
  label: string;
  status: string;
}

export interface AiAgentRun {
  id: string;
  actorUid: string;
  actorEmail: string;
  modelId: string;
  prompt: string;
  reply: string;
  actionsSummary: AiAgentRunActionSummary[];
  createdAt: string;
}

interface CmsState {
  posts: CmsPost[];
  services: CmsService[];
  caseStudies: CmsCaseStudy[];
  leads: CrmLead[];
  media: MediaAsset[];
  settings: SiteSettings;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'igdma',
  fullName: 'International Growth & Digital Marketing Agency',
  domain: 'igdma.com',
  tagline:
    'We help businesses grow through SEO, digital marketing, social media, web development, and AI-powered search visibility.',
  heroEyebrow: 'IGDMA · International Growth & Digital Marketing Agency',
  heroHeadline: 'Full-funnel marketing. Built to win search.',
  heroSubheadline:
    'IGDMA — International Growth & Digital Marketing Agency — unites SEO, AI Search Optimization (GEO), Paid Search & Social, Content Strategy, Digital PR, Email Automation, CRO, Web Development, and GA4 Attribution inside one accountable team.',
  email: 'contact@igdma.com',
  phone: '+880 19 560 029 896',
  whatsappDisplay: '+880 19 560 029 896',
  whatsappUrl: 'https://wa.me/8801560029896',
  address: '174/1 North Chayabithi, Gazipur 1700, Bangladesh',
  officeHours: 'Sun–Thu · 9:00 AM – 7:00 PM BST',
  facebook: 'https://www.facebook.com/igdmas/',
  instagram: 'https://www.instagram.com/igdma.co',
  youtube: 'https://www.youtube.com/@IGDMAV',
  pinterest: 'https://www.pinterest.com/igdmapin/',
};

const DEFAULT_MEDIA: MediaAsset[] = [
  {
    id: 'media-logo',
    label: 'IGDMA Official Ribbon Logo',
    url: '/src/assets/images/igdma-logo.png',
    category: 'Branding',
    builtIn: true,
    addedAt: '2026-12-01',
  },
  {
    id: 'media-icon',
    label: 'IGDMA Site Favicon Icon',
    url: '/src/assets/images/igdma-icon.png',
    category: 'Branding',
    builtIn: true,
    addedAt: '2026-12-01',
  },
  {
    id: 'media-blog-ai',
    label: 'AI Search & GEO Editorial',
    url: BLOG_IMAGES.aiPrism,
    category: 'Blog',
    builtIn: true,
    addedAt: '2026-12-18',
  },
  {
    id: 'media-blog-analytics',
    label: 'Analytics & Blueprint Desk',
    url: BLOG_IMAGES.analyticsDesk,
    category: 'Blog',
    builtIn: true,
    addedAt: '2026-12-04',
  },
  {
    id: 'media-hero-studio',
    label: 'Agency Hero Studio',
    url: IMAGES.heroStudio,
    category: 'Pages',
    builtIn: true,
    addedAt: '2026-11-20',
  },
  {
    id: 'media-seo-arch',
    label: 'Technical SEO Architecture',
    url: IMAGES.seoArchitecture,
    category: 'Services',
    builtIn: true,
    addedAt: '2026-11-18',
  },
  {
    id: 'media-content-studio',
    label: 'Content Editorial Studio',
    url: IMAGES.contentStudio,
    category: 'Services',
    builtIn: true,
    addedAt: '2026-11-14',
  },
  {
    id: 'media-paid-creative',
    label: 'Paid Media Creative Shoot',
    url: IMAGES.paidCreative,
    category: 'Services',
    builtIn: true,
    addedAt: '2026-11-12',
  },
  {
    id: 'media-about-team',
    label: 'Team Collaboration',
    url: SITE_IMAGES.aboutTeam,
    category: 'Pages',
    builtIn: true,
    addedAt: '2026-11-10',
  },
  {
    id: 'media-contact-lounge',
    label: 'Consultation Lounge',
    url: SITE_IMAGES.contactLounge,
    category: 'Pages',
    builtIn: true,
    addedAt: '2026-11-08',
  },
];

export const DEFAULT_INTEGRATIONS: IntegrationsConfig = {
  ga4MeasurementId: '',
  gtmContainerId: '',
  googleAdsConversionId: '',
  clarityProjectId: '',
  enableFirstPartyAnalytics: true,
  announcementEnabled: false,
  announcementText:
    'Free 90-day SEO, AI Search (GEO) & Paid Media growth audit for qualified teams',
  announcementCtaLabel: 'Request Audit',
  announcementCtaPath: '/contact',
  headerCtaLabel: 'Free Audit',
  headerCtaPath: '/contact',
  footerNewsletterHeading: 'Monthly Search & Growth Briefing',
  maintenanceNoticeEnabled: false,
  maintenanceNoticeText: '',
  customHeadMeta: [],
};

export const DEFAULT_BUILT_IN_PAGES: BuiltInPageControl[] = [
  {
    id: 'home',
    path: '/',
    label: 'Home',
    defaultTitle: 'Home',
    customTitle: '',
    status: 'live',
    showInNav: true,
    showInFooter: false,
    navOrder: 1,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'services',
    path: '/services',
    label: 'Services',
    defaultTitle: 'Digital Marketing & SEO Services',
    customTitle: '',
    status: 'live',
    showInNav: true,
    showInFooter: true,
    navOrder: 2,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'solutions',
    path: '/solutions',
    label: 'Solutions',
    defaultTitle: 'Solutions by Industry & Growth Stage',
    customTitle: '',
    status: 'live',
    showInNav: true,
    showInFooter: true,
    navOrder: 3,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'results',
    path: '/results',
    label: 'Case Studies',
    defaultTitle: 'Case Studies & Client Results',
    customTitle: '',
    status: 'live',
    showInNav: true,
    showInFooter: true,
    navOrder: 4,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'tools',
    path: '/tools',
    label: 'Tools',
    defaultTitle: 'SEO Audit & Growth Tools',
    customTitle: '',
    status: 'live',
    showInNav: true,
    showInFooter: true,
    navOrder: 5,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'insights',
    path: '/insights',
    label: 'Blog',
    defaultTitle: 'Insights & SEO Guides',
    customTitle: '',
    status: 'live',
    showInNav: true,
    showInFooter: true,
    navOrder: 6,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'pricing',
    path: '/pricing',
    label: 'Pricing',
    defaultTitle: 'Pricing & Retainer Plans',
    customTitle: '',
    status: 'live',
    showInNav: false,
    showInFooter: true,
    navOrder: 7,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'about',
    path: '/about',
    label: 'About & Leadership',
    defaultTitle: 'About IGDMA',
    customTitle: '',
    status: 'live',
    showInNav: false,
    showInFooter: true,
    navOrder: 8,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'careers',
    path: '/careers',
    label: 'Careers',
    defaultTitle: 'Careers',
    customTitle: '',
    status: 'live',
    showInNav: false,
    showInFooter: true,
    navOrder: 9,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'blueprint',
    path: '/blueprint',
    label: 'Site Plan & Blueprint',
    defaultTitle: 'Growth Blueprint',
    customTitle: '',
    status: 'live',
    showInNav: false,
    showInFooter: false,
    navOrder: 10,
    noindex: false,
    maintenanceMessage: '',
  },
  {
    id: 'contact',
    path: '/contact',
    label: 'Contact & Audit',
    defaultTitle: 'Contact & Free Audit',
    customTitle: '',
    status: 'live',
    showInNav: false,
    showInFooter: true,
    navOrder: 11,
    noindex: false,
    maintenanceMessage: '',
  },
];

export const DEFAULT_PAGE_CONTROL_CONFIG: PageControlConfig = {
  pages: DEFAULT_BUILT_IN_PAGES,
  heroMetrics: HERO_METRICS.map((m) => ({ ...m })),
  clientBrands: [...CLIENT_BRANDS],
  testimonials: TESTIMONIALS.map((t) => ({ ...t })),
};

function buildDefaultState(): CmsState {
  const now = new Date().toISOString();
  return {
    posts: BLOG_ARTICLES.map((article) => ({
      ...article,
      status: 'published',
      updatedAt: now,
    })),
    services: SERVICES.map((service) => ({
      ...service,
      enabled: true,
    })),
    caseStudies: CASE_STUDIES.map((study, idx) => ({
      ...study,
      featured: idx < 2,
      enabled: true,
    })),
    leads: [],
    media: DEFAULT_MEDIA,
    settings: DEFAULT_SETTINGS,
  };
}

const utf8Encoder = new TextEncoder();

export function utf8Slice(value: unknown, maxBytes: number): string {
  const str = String(value ?? '');
  if (!str || maxBytes <= 0) return '';
  if (utf8Encoder.encode(str).length <= maxBytes) return str;
  let lo = 0;
  let hi = str.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (utf8Encoder.encode(str.slice(0, mid)).length <= maxBytes) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  let sliced = str.slice(0, lo);
  if (sliced.length > 0) {
    const lastCode = sliced.charCodeAt(sliced.length - 1);
    if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
      sliced = sliced.slice(0, -1);
    }
  }
  return sliced;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

function toIsoString(value: unknown, fallback = new Date().toISOString()): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return fallback;
}

function cleanEntitySeoPayload(
  seo: EntitySeo | undefined,
  defaultSchema: 'BlogPosting' | 'Service' | 'WebPage'
) {
  const m = mergeEntitySeo(seo, defaultSchema);
  return {
    metaTitle: utf8Slice(m.metaTitle, 200),
    metaDescription: utf8Slice(m.metaDescription, 500),
    focusKeywords: m.focusKeywords.slice(0, 8).map((k) => utf8Slice(k, 80)),
    canonicalUrl: utf8Slice(m.canonicalUrl, 2048),
    robots: {
      index: Boolean(m.robots.index),
      follow: Boolean(m.robots.follow),
      noarchive: Boolean(m.robots.noarchive),
      nosnippet: Boolean(m.robots.nosnippet),
      maxSnippet: utf8Slice(m.robots.maxSnippet || '-1', 16),
      maxImagePreview: m.robots.maxImagePreview,
    },
    schemaType: m.schemaType,
    ogTitle: utf8Slice(m.ogTitle, 200),
    ogDescription: utf8Slice(m.ogDescription, 500),
    ogImage: utf8Slice(m.ogImage, 2048),
    twitterCard: m.twitterCard,
    breadcrumbTitle: utf8Slice(m.breadcrumbTitle, 120),
    pillarContent: Boolean(m.pillarContent),
    faqs: m.faqs.slice(0, 20).map((f) => ({
      question: utf8Slice(f.question, 300),
      answer: utf8Slice(f.answer, 1200),
    })),
    howToSteps: m.howToSteps.slice(0, 20).map((s) => ({
      name: utf8Slice(s.name, 200),
      text: utf8Slice(s.text, 1000),
    })),
    ratingValue: utf8Slice(m.ratingValue, 16),
    ratingCount: utf8Slice(m.ratingCount, 16),
  };
}

function cleanSeoConfigPayload(config: GlobalSeoConfig) {
  return {
    titleSeparator: utf8Slice(config.titleSeparator || '—', 8),
    homeTitle: utf8Slice(config.homeTitle, 160),
    homeDescription: utf8Slice(config.homeDescription, 400),
    postTitleTemplate: utf8Slice(config.postTitleTemplate || '%title% %sep% %sitename%', 160),
    serviceTitleTemplate: utf8Slice(config.serviceTitleTemplate || '%title% %sep% %sitename%', 160),
    defaultOgImage: utf8Slice(config.defaultOgImage, 2048),
    twitterHandle: utf8Slice(config.twitterHandle, 64),
    googleVerification: utf8Slice(config.googleVerification, 160),
    bingVerification: utf8Slice(config.bingVerification, 160),
    yandexVerification: utf8Slice(config.yandexVerification, 160),
    pinterestVerification: utf8Slice(config.pinterestVerification, 160),
    baiduVerification: utf8Slice(config.baiduVerification, 160),
    orgType: utf8Slice(config.orgType || 'ProfessionalService', 64),
    orgName: utf8Slice(config.orgName, 160),
    orgAlternateName: utf8Slice(config.orgAlternateName, 200),
    orgLogo: utf8Slice(config.orgLogo, 2048),
    priceRange: utf8Slice(config.priceRange, 40),
    streetAddress: utf8Slice(config.streetAddress, 240),
    locality: utf8Slice(config.locality, 100),
    postalCode: utf8Slice(config.postalCode, 32),
    country: utf8Slice(config.country, 64),
    latitude: utf8Slice(config.latitude, 32),
    longitude: utf8Slice(config.longitude, 32),
    openingHours: utf8Slice(config.openingHours, 120),
    foundingDate: utf8Slice(config.foundingDate, 32),
    founders: (config.founders || []).map((f) => String(f).trim()).filter(Boolean).slice(0, 10),
    areaServed: utf8Slice(config.areaServed, 120),
    sameAs: (config.sameAs || []).map((s) => String(s).trim()).filter(Boolean).slice(0, 15),
    includePosts: Boolean(config.includePosts),
    includeServices: Boolean(config.includeServices),
    includeStaticPages: Boolean(config.includeStaticPages),
    includeImages: Boolean(config.includeImages),
    excludedPaths: (config.excludedPaths || []).map((p) => String(p).trim()).filter(Boolean).slice(0, 50),
    defaultChangeFreq: utf8Slice(config.defaultChangeFreq || 'monthly', 24),
    defaultPriority: utf8Slice(config.defaultPriority || '0.8', 8),
    robotsTxtCustom: utf8Slice(config.robotsTxtCustom, 4000),
    aiCrawlersPolicy:
      config.aiCrawlersPolicy === 'allowAll' || config.aiCrawlersPolicy === 'restrictTraining'
        ? config.aiCrawlersPolicy
        : 'allowSearchOnly',
    enableLlmsTxt: Boolean(config.enableLlmsTxt),
    brandEntityBio: utf8Slice(config.brandEntityBio, 2000),
    llmsTxtCustomNotes: utf8Slice(config.llmsTxtCustomNotes, 4000),
    hreflangEntries: (config.hreflangEntries || [])
      .slice(0, 20)
      .map((e) => ({ lang: utf8Slice(e.lang, 24), url: utf8Slice(e.url, 512) })),
    enable404Monitor: Boolean(config.enable404Monitor),
    enableClientRedirects: Boolean(config.enableClientRedirects),
    autoInternalLinking: Boolean(config.autoInternalLinking),
    updatedAt: serverTimestamp(),
  };
}

function cleanPostPayload(
  post: CmsPost,
  cleanId: string,
  createdAtValue?: unknown
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    id: cleanId,
    category: utf8Slice(post.category || 'SEO & AI Search', 64) || 'SEO & AI Search',
    publishedDate: utf8Slice(post.publishedDate, 40) || 'Dec 30, 2026',
    readTime: utf8Slice(post.readTime, 32) || '5 min read',
    featured: Boolean(post.featured),
    editorsPick: Boolean(post.editorsPick),
    title: utf8Slice(post.title.trim(), 200) || 'Untitled post',
    deck: utf8Slice((post.deck || '').trim(), 600),
    excerpt: utf8Slice((post.excerpt || '').trim(), 500),
    author: utf8Slice((post.author || 'IGDMA Team').trim(), 100) || 'IGDMA Team',
    authorRole: utf8Slice((post.authorRole || '').trim(), 120),
    authorLocation: utf8Slice((post.authorLocation || '').trim(), 100),
    image: utf8Slice((post.image || '').trim(), 2048),
    quickSummary: (post.quickSummary || []).map((s) => String(s)).slice(0, 10),
    keyStat: {
      value: String(post.keyStat?.value ?? ''),
      label: String(post.keyStat?.label ?? ''),
      context: String(post.keyStat?.context ?? ''),
    },
    pullQuote: {
      text: String(post.pullQuote?.text ?? ''),
      attribution: String(post.pullQuote?.attribution ?? ''),
    },
    sections: (post.sections || []).slice(0, 20).map((sec) => ({
      heading: String(sec.heading ?? ''),
      paragraphs: (sec.paragraphs || []).map((p) => String(p)),
    })),
    checklist: (post.checklist || []).map((c) => String(c)).slice(0, 15),
    topics: (post.topics || []).map((t) => String(t)).slice(0, 10),
    status: post.status === 'draft' ? 'draft' : 'published',
    updatedAt: serverTimestamp(),
  };
  if (createdAtValue !== undefined) {
    base.createdAt = createdAtValue;
  }
  if (post.seo) {
    base.seo = cleanEntitySeoPayload(post.seo, 'BlogPosting');
  }
  return base;
}

function cleanServicePayload(
  service: CmsService,
  createdAtValue?: unknown,
  forUpdate = false
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    id: service.id,
    index: utf8Slice(service.index || '', 16),
    category: utf8Slice(service.category || 'seo', 32) || 'seo',
    categoryLabel: utf8Slice(service.categoryLabel || 'SEO & AI Search', 64) || 'SEO & AI Search',
    title: utf8Slice(service.title.trim(), 140) || 'Untitled Service',
    shortDescription: utf8Slice((service.shortDescription || '').trim(), 500),
    fullDescription: utf8Slice((service.fullDescription || '').trim(), 2500),
    whoItsFor: utf8Slice((service.whoItsFor || '').trim(), 500),
    flagship: Boolean(service.flagship),
    metaNote: utf8Slice((service.metaNote || '').trim(), 200),
    deliverables: (service.deliverables || []).map((d) => String(d)).slice(0, 20),
    processSteps: (service.processSteps || []).map((p) => String(p)).slice(0, 12),
    stack: (service.stack || []).map((s) => String(s)).slice(0, 20),
    timeline: utf8Slice((service.timeline || '').trim(), 100),
    typicalOutcome: utf8Slice((service.typicalOutcome || '').trim(), 200),
    faq: {
      question: String(service.faq?.question ?? ''),
      answer: String(service.faq?.answer ?? ''),
    },
    enabled: Boolean(service.enabled),
    updatedAt: serverTimestamp(),
  };
  if (createdAtValue !== undefined) {
    base.createdAt = createdAtValue;
  }
  if (service.image && service.image.trim()) {
    base.image = utf8Slice(service.image.trim(), 2048);
  } else if (forUpdate) {
    base.image = deleteField();
  }
  if (service.seo) {
    base.seo = cleanEntitySeoPayload(service.seo, 'Service');
  }
  return base;
}

function cleanCaseStudyPayload(
  study: CmsCaseStudy,
  cleanId: string,
  createdAtValue?: unknown,
  forUpdate = false
): Record<string, unknown> {
  const validCategory =
    study.category === 'ecommerce' ||
    study.category === 'saas' ||
    study.category === 'healthcare' ||
    study.category === 'paid'
      ? study.category
      : 'saas';

  const base: Record<string, unknown> = {
    id: cleanId,
    client: utf8Slice(study.client.trim(), 140) || 'Client Case Study',
    industry: utf8Slice(study.industry.trim(), 120) || 'Digital Growth',
    category: validCategory,
    timeframe: utf8Slice((study.timeframe || '6 Months').trim(), 64) || '6 Months',
    headline: utf8Slice(study.headline.trim(), 220) || 'Verified Growth Case Study',
    challenge: utf8Slice((study.challenge || '').trim(), 1500),
    strategy: utf8Slice((study.strategy || '').trim(), 1500),
    summary: utf8Slice((study.summary || '').trim(), 1500),
    metricPrimary: utf8Slice((study.metricPrimary || '+100%').trim(), 40) || '+100%',
    metricPrimaryLabel:
      utf8Slice((study.metricPrimaryLabel || 'Primary outcome').trim(), 100) || 'Primary outcome',
    metricSecondary: utf8Slice((study.metricSecondary || '').trim(), 40),
    metricSecondaryLabel: utf8Slice((study.metricSecondaryLabel || '').trim(), 100),
    servicesUsed: (study.servicesUsed || []).map((s) => String(s)).slice(0, 12),
    featured: Boolean(study.featured),
    enabled: Boolean(study.enabled),
    updatedAt: serverTimestamp(),
  };
  if (createdAtValue !== undefined) {
    base.createdAt = createdAtValue;
  }
  if (study.image && study.image.trim()) {
    base.image = utf8Slice(study.image.trim(), 2048);
  } else if (forUpdate) {
    base.image = deleteField();
  }
  return base;
}

function cleanCustomPagePayload(
  page: CmsCustomPage,
  cleanId: string,
  createdAtValue?: unknown,
  forUpdate = false
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    id: cleanId,
    title: utf8Slice(page.title.trim(), 160) || 'Custom Page',
    navLabel: utf8Slice((page.navLabel || page.title).trim(), 48) || 'Page',
    eyebrow: utf8Slice((page.eyebrow || '').trim(), 120),
    headline: utf8Slice((page.headline || page.title).trim(), 200) || 'Custom Page',
    subheadline: utf8Slice((page.subheadline || '').trim(), 600),
    sections: (page.sections || []).slice(0, 20).map((s) => ({
      heading: utf8Slice(s.heading, 160),
      body: utf8Slice(s.body, 2500),
    })),
    ctaLabel: utf8Slice((page.ctaLabel || '').trim(), 60),
    ctaPath: utf8Slice((page.ctaPath || '/contact').trim(), 256),
    status: page.status === 'draft' ? 'draft' : 'published',
    showInNav: Boolean(page.showInNav),
    showInFooter: Boolean(page.showInFooter),
    noindex: Boolean(page.noindex),
    updatedAt: serverTimestamp(),
  };
  if (createdAtValue !== undefined) {
    base.createdAt = createdAtValue;
  }
  if (page.heroImage && page.heroImage.trim()) {
    base.heroImage = utf8Slice(page.heroImage.trim(), 2048);
  } else if (forUpdate) {
    base.heroImage = deleteField();
  }
  if (page.seo) {
    base.seo = cleanEntitySeoPayload(page.seo, 'WebPage');
  }
  return base;
}

function cleanPopupPayload(
  popup: CmsPopup,
  cleanId: string,
  createdAtValue?: unknown,
  forUpdate = false
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    id: cleanId,
    name: utf8Slice(popup.name.trim(), 120) || 'Conversion Popup',
    enabled: Boolean(popup.enabled),
    priority: Math.min(100, Math.max(0, Math.round(Number(popup.priority ?? 10)))),
    layout: (
      ['center_modal', 'bottom_right', 'bottom_left', 'top_banner'] as PopupLayout[]
    ).includes(popup.layout)
      ? popup.layout
      : 'center_modal',
    theme: (['light', 'blue_accent', 'dark_slate'] as PopupTheme[]).includes(popup.theme)
      ? popup.theme
      : 'light',
    eyebrow: utf8Slice((popup.eyebrow || '').trim(), 100),
    headline: utf8Slice((popup.headline || popup.name).trim(), 180) || 'Get your free audit',
    description: utf8Slice((popup.description || '').trim(), 600),
    bullets: (popup.bullets || []).map((b) => utf8Slice(b, 140)).filter(Boolean).slice(0, 8),
    ctaLabel: utf8Slice((popup.ctaLabel || '').trim(), 60),
    ctaPath: utf8Slice((popup.ctaPath || '/contact').trim(), 256),
    dismissLabel: utf8Slice((popup.dismissLabel || 'No thanks').trim(), 60),
    includeLeadForm: Boolean(popup.includeLeadForm),
    leadFormMode: (['none', 'email_only', 'audit_mini'] as PopupLeadFormMode[]).includes(
      popup.leadFormMode
    )
      ? popup.leadFormMode
      : 'none',
    successMessage: utf8Slice(
      (popup.successMessage || 'Thanks! Our team will follow up shortly.').trim(),
      240
    ),
    showCloseButton: Boolean(popup.showCloseButton),
    backdropBlur: Boolean(popup.backdropBlur),
    triggerType: (['delay', 'scroll', 'exit_intent', 'immediate'] as PopupTriggerType[]).includes(
      popup.triggerType
    )
      ? popup.triggerType
      : 'delay',
    triggerDelaySeconds: Math.min(
      300,
      Math.max(0, Math.round(Number(popup.triggerDelaySeconds ?? 6)))
    ),
    triggerScrollPercent: Math.min(
      100,
      Math.max(5, Math.round(Number(popup.triggerScrollPercent ?? 45)))
    ),
    targetScope: popup.targetScope === 'specific' ? 'specific' : 'all',
    targetPaths: (popup.targetPaths || [])
      .map((p) => utf8Slice(p.trim(), 120))
      .filter(Boolean)
      .slice(0, 25),
    excludePaths: (popup.excludePaths || [])
      .map((p) => utf8Slice(p.trim(), 120))
      .filter(Boolean)
      .slice(0, 25),
    deviceTarget: (['all', 'desktop', 'mobile'] as PopupDeviceTarget[]).includes(popup.deviceTarget)
      ? popup.deviceTarget
      : 'all',
    frequency: (
      ['once_per_session', 'once_per_day', 'once_per_week', 'every_visit'] as PopupFrequency[]
    ).includes(popup.frequency)
      ? popup.frequency
      : 'once_per_session',
    updatedAt: serverTimestamp(),
  };
  if (createdAtValue !== undefined) {
    base.createdAt = createdAtValue;
  }
  if (popup.image && popup.image.trim()) {
    base.image = utf8Slice(popup.image.trim(), 2048);
  } else if (forUpdate) {
    base.image = deleteField();
  }
  return base;
}

function mergePageControlConfig(raw?: Partial<PageControlConfig> | null): PageControlConfig {
  const incomingPages = Array.isArray(raw?.pages) ? raw!.pages : [];
  const mergedPages = DEFAULT_BUILT_IN_PAGES.map((def) => {
    const match = incomingPages.find((p) => p && (p.id === def.id || p.path === def.path));
    if (!match) return { ...def };
    return {
      ...def,
      label: utf8Slice(match.label || def.label, 48) || def.label,
      customTitle: utf8Slice(match.customTitle || '', 160),
      status:
        match.status === 'hidden' || match.status === 'maintenance' ? match.status : ('live' as const),
      showInNav: typeof match.showInNav === 'boolean' ? match.showInNav : def.showInNav,
      showInFooter: typeof match.showInFooter === 'boolean' ? match.showInFooter : def.showInFooter,
      navOrder: typeof match.navOrder === 'number' ? match.navOrder : def.navOrder,
      noindex: typeof match.noindex === 'boolean' ? match.noindex : def.noindex,
      maintenanceMessage: utf8Slice(match.maintenanceMessage || '', 240),
      seo: match.seo ? mergeEntitySeo(match.seo as Partial<EntitySeo>, 'WebPage') : undefined,
    };
  }).sort((a, b) => a.navOrder - b.navOrder);

  return {
    pages: mergedPages,
    heroMetrics:
      Array.isArray(raw?.heroMetrics) && raw!.heroMetrics.length > 0
        ? raw!.heroMetrics.slice(0, 8).map((m) => ({
            value: utf8Slice(m.value, 40),
            label: utf8Slice(m.label, 80),
            context: utf8Slice(m.context, 120),
          }))
        : DEFAULT_PAGE_CONTROL_CONFIG.heroMetrics,
    clientBrands:
      Array.isArray(raw?.clientBrands) && raw!.clientBrands.length > 0
        ? raw!.clientBrands.slice(0, 20).map((b) => utf8Slice(b, 80)).filter(Boolean)
        : DEFAULT_PAGE_CONTROL_CONFIG.clientBrands,
    testimonials:
      Array.isArray(raw?.testimonials) && raw!.testimonials.length > 0
        ? raw!.testimonials.slice(0, 12).map((t) => ({
            quote: utf8Slice(t.quote, 600),
            author: utf8Slice(t.author, 80),
            role: utf8Slice(t.role, 80),
            company: utf8Slice(t.company, 100),
          }))
        : DEFAULT_PAGE_CONTROL_CONFIG.testimonials,
  };
}

function cleanPagesConfigPayload(config: PageControlConfig) {
  return {
    pages: (config.pages || []).slice(0, 30).map((p, idx) => ({
      id: utf8Slice(p.id, 64),
      path: utf8Slice(p.path, 120),
      label: utf8Slice(p.label, 48) || 'Page',
      defaultTitle: utf8Slice(p.defaultTitle, 160),
      customTitle: utf8Slice(p.customTitle, 160),
      status: p.status === 'hidden' || p.status === 'maintenance' ? p.status : 'live',
      showInNav: Boolean(p.showInNav),
      showInFooter: Boolean(p.showInFooter),
      navOrder: Number(p.navOrder ?? idx + 1),
      noindex: Boolean(p.noindex),
      maintenanceMessage: utf8Slice(p.maintenanceMessage, 240),
      ...(p.seo ? { seo: cleanEntitySeoPayload(p.seo, 'WebPage') } : {}),
    })),
    heroMetrics: (config.heroMetrics || []).slice(0, 8).map((m) => ({
      value: utf8Slice(m.value, 40),
      label: utf8Slice(m.label, 80),
      context: utf8Slice(m.context, 120),
    })),
    clientBrands: (config.clientBrands || []).slice(0, 20).map((b) => utf8Slice(b, 80)).filter(Boolean),
    testimonials: (config.testimonials || []).slice(0, 12).map((t) => ({
      quote: utf8Slice(t.quote, 600),
      author: utf8Slice(t.author, 80),
      role: utf8Slice(t.role, 80),
      company: utf8Slice(t.company, 100),
    })),
    updatedAt: serverTimestamp(),
  };
}

function cleanIntegrationsPayload(config: IntegrationsConfig) {
  return {
    ga4MeasurementId: utf8Slice((config.ga4MeasurementId || '').trim(), 32),
    gtmContainerId: utf8Slice((config.gtmContainerId || '').trim(), 32),
    googleAdsConversionId: utf8Slice((config.googleAdsConversionId || '').trim(), 40),
    clarityProjectId: utf8Slice((config.clarityProjectId || '').trim(), 32),
    enableFirstPartyAnalytics: Boolean(config.enableFirstPartyAnalytics),
    announcementEnabled: Boolean(config.announcementEnabled),
    announcementText: utf8Slice((config.announcementText || '').trim(), 180),
    announcementCtaLabel: utf8Slice((config.announcementCtaLabel || '').trim(), 40),
    announcementCtaPath: utf8Slice((config.announcementCtaPath || '').trim(), 256),
    headerCtaLabel: utf8Slice((config.headerCtaLabel || 'Free Audit').trim(), 40),
    headerCtaPath: utf8Slice((config.headerCtaPath || '/contact').trim(), 256),
    footerNewsletterHeading:
      utf8Slice((config.footerNewsletterHeading || 'Monthly Search & Growth Briefing').trim(), 120),
    maintenanceNoticeEnabled: Boolean(config.maintenanceNoticeEnabled),
    maintenanceNoticeText: utf8Slice((config.maintenanceNoticeText || '').trim(), 240),
    customHeadMeta: (config.customHeadMeta || [])
      .filter((m) => m.name.trim() && m.content.trim())
      .slice(0, 10)
      .map((m) => ({
        name: utf8Slice(m.name.trim(), 64),
        content: utf8Slice(m.content.trim(), 300),
      })),
    updatedAt: serverTimestamp(),
  };
}

function cleanSettingsPayload(settings: SiteSettings) {
  return {
    brandName: utf8Slice(settings.brandName.trim(), 60) || 'igdma',
    fullName: utf8Slice(settings.fullName.trim(), 160) || DEFAULT_SETTINGS.fullName,
    domain: utf8Slice(settings.domain.trim(), 120) || DEFAULT_SETTINGS.domain,
    tagline: utf8Slice(settings.tagline.trim(), 400),
    heroEyebrow: utf8Slice(settings.heroEyebrow.trim(), 160),
    heroHeadline: utf8Slice(settings.heroHeadline.trim(), 180) || DEFAULT_SETTINGS.heroHeadline,
    heroSubheadline: utf8Slice(settings.heroSubheadline.trim(), 600),
    email: utf8Slice(settings.email.trim(), 180) || DEFAULT_SETTINGS.email,
    phone: utf8Slice(settings.phone.trim(), 40),
    whatsappDisplay: utf8Slice(settings.whatsappDisplay.trim(), 40),
    whatsappUrl: utf8Slice(settings.whatsappUrl.trim(), 256),
    address: utf8Slice(settings.address.trim(), 240),
    officeHours: utf8Slice(settings.officeHours.trim(), 120),
    facebook: utf8Slice(settings.facebook.trim(), 256),
    instagram: utf8Slice(settings.instagram.trim(), 256),
    youtube: utf8Slice(settings.youtube.trim(), 256),
    pinterest: utf8Slice(settings.pinterest.trim(), 256),
    updatedAt: serverTimestamp(),
  };
}

interface CmsContextValue {
  posts: CmsPost[];
  publishedPosts: CmsPost[];
  services: CmsService[];
  activeServices: CmsService[];
  caseStudies: CmsCaseStudy[];
  activeCaseStudies: CmsCaseStudy[];
  customPages: CmsCustomPage[];
  publishedCustomPages: CmsCustomPage[];
  pageControl: PageControlConfig;
  popups: CmsPopup[];
  activePopups: CmsPopup[];
  subscribers: CrmSubscriber[];
  leads: CrmLead[];
  media: MediaAsset[];
  settings: SiteSettings;
  integrations: IntegrationsConfig;
  pageEvents: PageEvent[];
  activityLogs: ActivityLog[];
  aiAgentRuns: AiAgentRun[];
  storageError: string | null;
  clearStorageError: () => void;
  // Firebase Auth & Sync status
  projectId: string;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  firestoreLoading: boolean;
  adminDataLoading: boolean;
  firestoreSeeded: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  seedDefaultsToFirestore: () => Promise<{ ok: boolean; error?: string }>;
  // CRUD
  savePost: (post: CmsPost, originalId?: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  togglePostStatus: (postId: string) => Promise<void>;
  duplicatePost: (postId: string) => Promise<CmsPost | null>;
  bulkUpdatePostStatus: (postIds: string[], status: PostStatus) => Promise<void>;
  bulkDeletePosts: (postIds: string[]) => Promise<void>;
  saveService: (service: CmsService) => Promise<void>;
  deleteService: (serviceId: string) => Promise<void>;
  toggleServiceEnabled: (serviceId: string) => Promise<void>;
  saveCaseStudy: (study: CmsCaseStudy, originalId?: string) => Promise<void>;
  deleteCaseStudy: (studyId: string) => Promise<void>;
  toggleCaseStudyEnabled: (studyId: string) => Promise<void>;
  toggleCaseStudyFeatured: (studyId: string) => Promise<void>;
  // Page Control & Custom Landing Pages
  updatePageControl: (patch: Partial<PageControlConfig>) => Promise<void>;
  saveCustomPage: (page: CmsCustomPage, originalId?: string) => Promise<void>;
  deleteCustomPage: (pageId: string) => Promise<void>;
  toggleCustomPageStatus: (pageId: string) => Promise<void>;
  duplicateCustomPage: (pageId: string) => Promise<CmsCustomPage | null>;
  bulkUpdateCustomPageStatus: (pageIds: string[], status: 'published' | 'draft') => Promise<void>;
  bulkDeleteCustomPages: (pageIds: string[]) => Promise<void>;
  // Popups & Subscribers
  savePopup: (popup: CmsPopup, originalId?: string) => Promise<void>;
  deletePopup: (popupId: string) => Promise<void>;
  togglePopupEnabled: (popupId: string) => Promise<void>;
  addSubscriber: (email: string, source: string, pagePath: string) => Promise<CrmSubscriber>;
  deleteSubscriber: (subId: string) => Promise<void>;
  exportSubscribersCsv: () => void;
  addLead: (input: {
    name: string;
    email: string;
    phone?: string;
    website: string;
    services: string[];
    budget: string;
    message: string;
    source?: LeadSource;
    status?: LeadStatus;
    internalNotes?: string;
  }) => Promise<CrmLead>;
  updateLead: (leadId: string, patch: Partial<Omit<CrmLead, 'id' | 'createdAt'>>) => Promise<void>;
  deleteLead: (leadId: string) => Promise<void>;
  addMedia: (input: { label: string; url: string; category: string }) => Promise<void>;
  updateMedia: (
    mediaId: string,
    patch: { label?: string; category?: string; url?: string }
  ) => Promise<void>;
  deleteMedia: (mediaId: string) => Promise<void>;
  admins: AdminRecord[];
  addAdmin: (uid: string, email: string) => Promise<void>;
  removeAdmin: (uid: string) => Promise<void>;
  updateSettings: (patch: Partial<SiteSettings>) => Promise<void>;
  updateIntegrations: (patch: Partial<IntegrationsConfig>) => Promise<void>;
  recordPageEvent: (
    path: string,
    eventType?: 'pageview' | 'cta_click' | 'audit_submit'
  ) => Promise<void>;
  clearPageEvents: () => Promise<void>;
  // RankMath Pro+ SEO Suite
  seoConfig: GlobalSeoConfig;
  updateSeoConfig: (patch: Partial<GlobalSeoConfig>) => Promise<void>;
  redirects: SeoRedirect[];
  saveRedirect: (input: {
    id?: string;
    sourcePath: string;
    targetUrl: string;
    code: RedirectCode;
    matchType: RedirectMatchType;
    enabled: boolean;
    notes: string;
    hits?: number;
  }) => Promise<SeoRedirect>;
  deleteRedirect: (redirectId: string) => Promise<void>;
  toggleRedirect: (redirectId: string) => Promise<void>;
  linkRules: InternalLinkRule[];
  saveLinkRule: (input: {
    id?: string;
    keyword: string;
    targetPath: string;
    titleAttr: string;
    maxPerPage: number;
    nofollow: boolean;
    openInNewTab: boolean;
    enabled: boolean;
  }) => Promise<InternalLinkRule>;
  deleteLinkRule: (ruleId: string) => Promise<void>;
  toggleLinkRule: (ruleId: string) => Promise<void>;
  notFoundLogs: NotFoundLog[];
  logNotFoundPath: (path: string) => Promise<void>;
  deleteNotFoundLog: (logId: string) => Promise<void>;
  clearNotFoundLogs: () => Promise<void>;
  bulkUpdatePostSeo: (updates: { id: string; seo: EntitySeo }[]) => Promise<void>;
  bulkUpdateServiceSeo: (updates: { id: string; seo: EntitySeo }[]) => Promise<void>;
  saveAiAgentRun: (input: {
    modelId: string;
    prompt: string;
    reply: string;
    actionsSummary: AiAgentRunActionSummary[];
  }) => Promise<AiAgentRun | null>;
  deleteAiAgentRun: (runId: string) => Promise<void>;
  clearAiAgentRuns: () => Promise<void>;
  exportBackupJson: () => void;
  importBackupJson: (jsonText: string) => Promise<{ ok: boolean; error?: string }>;
  exportLeadsCsv: () => void;
  resetToDefaults: () => Promise<void>;
}

async function upsertFirestoreDoc(
  docRef: DocumentReference<DocumentData>,
  createdAtCache: Map<string, Timestamp>,
  cleanId: string,
  buildCreatePayload: () => Record<string, unknown>,
  buildUpdatePayload: () => Record<string, unknown>
): Promise<{ isExisting: boolean; createdAt?: Timestamp }> {
  let cachedCreated = createdAtCache.get(cleanId);
  let existsOnServer = Boolean(cachedCreated);
  let hasServerCreatedAt = Boolean(cachedCreated);

  if (!existsOnServer) {
    const snap = await getDoc(docRef);
    existsOnServer = snap.exists();
    if (existsOnServer) {
      const rawCreated = snap.data()?.createdAt;
      if (rawCreated instanceof Timestamp) {
        cachedCreated = rawCreated;
        hasServerCreatedAt = true;
        createdAtCache.set(cleanId, rawCreated);
      }
    }
  }

  if (existsOnServer) {
    try {
      const payload = hasServerCreatedAt
        ? buildUpdatePayload()
        : { ...buildUpdatePayload(), createdAt: serverTimestamp() };
      await updateDoc(docRef, payload);
      return { isExisting: true, createdAt: cachedCreated };
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'not-found') {
        existsOnServer = false;
      } else {
        throw err;
      }
    }
  }

  await setDoc(docRef, buildCreatePayload());
  const freshSnap = await getDoc(docRef);
  const serverCreated = freshSnap.data()?.createdAt;
  if (serverCreated instanceof Timestamp) {
    createdAtCache.set(cleanId, serverCreated);
    return { isExisting: existsOnServer, createdAt: serverCreated };
  }
  return { isExisting: existsOnServer };
}

async function patchFirestoreDocField(
  docRef: DocumentReference<DocumentData>,
  createdAtCache: Map<string, Timestamp>,
  cleanId: string,
  partialFields: Record<string, unknown>,
  buildCreatePayload: () => Record<string, unknown>,
  buildFullUpdatePayload: () => Record<string, unknown>
): Promise<void> {
  let hasServerCreatedAt = createdAtCache.has(cleanId);
  if (!hasServerCreatedAt) {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      await setDoc(docRef, buildCreatePayload());
      const fresh = await getDoc(docRef);
      const ts = fresh.data()?.createdAt;
      if (ts instanceof Timestamp) createdAtCache.set(cleanId, ts);
      return;
    }
    const rawCreated = snap.data()?.createdAt;
    if (rawCreated instanceof Timestamp) {
      createdAtCache.set(cleanId, rawCreated);
      hasServerCreatedAt = true;
    }
  }

  if (hasServerCreatedAt) {
    try {
      await updateDoc(docRef, { ...partialFields, updatedAt: serverTimestamp() });
      return;
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'not-found') {
        await setDoc(docRef, buildCreatePayload());
        return;
      }
      // If lightweight update was rejected due to missing/legacy required field on server doc, self-heal via full clean update
      await updateDoc(docRef, buildFullUpdatePayload());
      return;
    }
  }

  await updateDoc(docRef, { ...buildFullUpdatePayload(), createdAt: serverTimestamp() });
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CmsState>(() => buildDefaultState());
  const [pageControl, setPageControl] = useState<PageControlConfig>(DEFAULT_PAGE_CONTROL_CONFIG);
  const [customPages, setCustomPages] = useState<CmsCustomPage[]>([]);
  const [popups, setPopups] = useState<CmsPopup[]>([]);
  const [subscribers, setSubscribers] = useState<CrmSubscriber[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [seoConfig, setSeoConfig] = useState<GlobalSeoConfig>(DEFAULT_GLOBAL_SEO);
  const [integrations, setIntegrations] = useState<IntegrationsConfig>(DEFAULT_INTEGRATIONS);
  const [redirects, setRedirects] = useState<SeoRedirect[]>([]);
  const [linkRules, setLinkRules] = useState<InternalLinkRule[]>([]);
  const [notFoundLogs, setNotFoundLogs] = useState<NotFoundLog[]>([]);
  const [pageEvents, setPageEvents] = useState<PageEvent[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [aiAgentRuns, setAiAgentRuns] = useState<AiAgentRun[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [firestoreLoading, setFirestoreLoading] = useState(true);
  const [adminDataLoading, setAdminDataLoading] = useState(false);
  const [firestoreSeeded, setFirestoreSeeded] = useState(false);

  // Preserve original Firestore Timestamp createdAt values for updates
  const postCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());
  const serviceCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());
  const caseStudyCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());
  const customPageCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());
  const popupCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());
  const leadCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());
  const redirectCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());
  const linkRuleCreatedAtRef = useRef<Map<string, Timestamp>>(new Map());

  const recordActivity = useCallback(
    (action: string, target: string, details = '') => {
      const current = auth.currentUser;
      if (!current || !isAdmin) return;
      const logId = `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: ActivityLog = {
        id: logId,
        actorUid: current.uid,
        actorEmail: current.email || 'admin@igdma.com',
        action: action.slice(0, 64),
        target: target.slice(0, 160),
        details: details.slice(0, 400),
        createdAt: new Date().toISOString(),
      };
      setActivityLogs((prev) => [entry, ...prev].slice(0, 150));
      void setDoc(doc(db, 'activityLogs', logId), {
        actorUid: entry.actorUid,
        actorEmail: entry.actorEmail,
        action: entry.action,
        target: entry.target,
        details: entry.details,
        createdAt: serverTimestamp(),
      }).catch(() => {
        // Non-blocking audit log write
      });
    },
    [isAdmin]
  );

  // 1. Track Firebase Auth state & resolve admin role
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch (error) {
        console.error('Failed to check admin grant:', error);
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // 2. Public one-time load (bounded queries, falls back cleanly to bundled defaults if empty)
  useEffect(() => {
    let active = true;
    const loadPublicData = async () => {
      setFirestoreLoading(true);
      const fallback = buildDefaultState();
      try {
        const [
          postsSnap,
          servicesSnap,
          caseStudiesSnap,
          pagesSnap,
          popupsSnap,
          settingsSnap,
          seoSnap,
          integrationsSnap,
          pagesConfigSnap,
          redirectsSnap,
          linkRulesSnap,
        ] = await Promise.all([
          getDocs(query(collection(db, 'posts'), where('status', '==', 'published'), limit(100))),
          getDocs(query(collection(db, 'services'), where('enabled', '==', true), limit(100))),
          getDocs(query(collection(db, 'caseStudies'), where('enabled', '==', true), limit(100))),
          getDocs(query(collection(db, 'pages'), where('status', '==', 'published'), limit(100))),
          getDocs(query(collection(db, 'popups'), where('enabled', '==', true), limit(50))),
          getDoc(doc(db, 'settings', 'site')),
          getDoc(doc(db, 'settings', 'seo')),
          getDoc(doc(db, 'settings', 'integrations')),
          getDoc(doc(db, 'settings', 'pages')),
          getDocs(query(collection(db, 'redirects'), where('enabled', '==', true), limit(100))),
          getDocs(query(collection(db, 'linkRules'), where('enabled', '==', true), limit(100))),
        ]);

        if (!active) return;

        let anySeeded = false;
        const nextPosts: CmsPost[] = [];
        postsSnap.forEach((docSnap) => {
          anySeeded = true;
          const data = docSnap.data();
          if (data.createdAt instanceof Timestamp) {
            postCreatedAtRef.current.set(docSnap.id, data.createdAt);
          }
          nextPosts.push({
            id: String(data.id ?? docSnap.id),
            category: data.category,
            publishedDate: String(data.publishedDate ?? ''),
            readTime: String(data.readTime ?? '5 min read'),
            featured: Boolean(data.featured),
            editorsPick: Boolean(data.editorsPick),
            title: String(data.title ?? ''),
            deck: String(data.deck ?? ''),
            excerpt: String(data.excerpt ?? ''),
            author: String(data.author ?? ''),
            authorRole: String(data.authorRole ?? ''),
            authorLocation: String(data.authorLocation ?? ''),
            image: String(data.image ?? ''),
            quickSummary: Array.isArray(data.quickSummary) ? data.quickSummary : [],
            keyStat: data.keyStat ?? { value: '', label: '', context: '' },
            pullQuote: data.pullQuote ?? { text: '', attribution: '' },
            sections: Array.isArray(data.sections) ? data.sections : [],
            checklist: Array.isArray(data.checklist) ? data.checklist : [],
            topics: Array.isArray(data.topics) ? data.topics : [],
            status: data.status === 'draft' ? 'draft' : 'published',
            updatedAt: toIsoString(data.updatedAt),
            seo: data.seo ? mergeEntitySeo(data.seo as Partial<EntitySeo>, 'BlogPosting') : undefined,
          });
        });

        const nextServices: CmsService[] = [];
        servicesSnap.forEach((docSnap) => {
          anySeeded = true;
          const data = docSnap.data();
          if (data.createdAt instanceof Timestamp) {
            serviceCreatedAtRef.current.set(docSnap.id, data.createdAt);
          }
          nextServices.push({
            id: String(data.id ?? docSnap.id),
            index: String(data.index ?? ''),
            category: data.category,
            categoryLabel: String(data.categoryLabel ?? ''),
            title: String(data.title ?? ''),
            shortDescription: String(data.shortDescription ?? ''),
            fullDescription: String(data.fullDescription ?? ''),
            whoItsFor: String(data.whoItsFor ?? ''),
            flagship: Boolean(data.flagship),
            metaNote: String(data.metaNote ?? ''),
            deliverables: Array.isArray(data.deliverables) ? data.deliverables : [],
            processSteps: Array.isArray(data.processSteps) ? data.processSteps : [],
            stack: Array.isArray(data.stack) ? data.stack : [],
            timeline: String(data.timeline ?? ''),
            typicalOutcome: String(data.typicalOutcome ?? ''),
            image: typeof data.image === 'string' ? data.image : undefined,
            faq: data.faq ?? { question: '', answer: '' },
            enabled: Boolean(data.enabled),
            seo: data.seo ? mergeEntitySeo(data.seo as Partial<EntitySeo>, 'Service') : undefined,
          });
        });

        nextServices.sort((a, b) => a.index.localeCompare(b.index));

        const nextCaseStudies: CmsCaseStudy[] = [];
        caseStudiesSnap.forEach((docSnap) => {
          anySeeded = true;
          const d = docSnap.data();
          if (d.createdAt instanceof Timestamp) {
            caseStudyCreatedAtRef.current.set(docSnap.id, d.createdAt);
          }
          nextCaseStudies.push({
            id: String(d.id ?? docSnap.id),
            client: String(d.client ?? ''),
            industry: String(d.industry ?? ''),
            category: d.category,
            timeframe: String(d.timeframe ?? ''),
            headline: String(d.headline ?? ''),
            challenge: String(d.challenge ?? ''),
            strategy: String(d.strategy ?? ''),
            summary: String(d.summary ?? ''),
            metricPrimary: String(d.metricPrimary ?? ''),
            metricPrimaryLabel: String(d.metricPrimaryLabel ?? ''),
            metricSecondary: String(d.metricSecondary ?? ''),
            metricSecondaryLabel: String(d.metricSecondaryLabel ?? ''),
            servicesUsed: Array.isArray(d.servicesUsed) ? d.servicesUsed : [],
            image: typeof d.image === 'string' ? d.image : undefined,
            featured: Boolean(d.featured),
            enabled: Boolean(d.enabled),
          });
        });

        let nextSettings = fallback.settings;
        if (settingsSnap.exists()) {
          anySeeded = true;
          const s = settingsSnap.data();
          nextSettings = {
            ...DEFAULT_SETTINGS,
            brandName: String(s.brandName ?? DEFAULT_SETTINGS.brandName),
            fullName: String(s.fullName ?? DEFAULT_SETTINGS.fullName),
            domain: String(s.domain ?? DEFAULT_SETTINGS.domain),
            tagline: String(s.tagline ?? DEFAULT_SETTINGS.tagline),
            heroEyebrow: String(s.heroEyebrow ?? DEFAULT_SETTINGS.heroEyebrow),
            heroHeadline: String(s.heroHeadline ?? DEFAULT_SETTINGS.heroHeadline),
            heroSubheadline: String(s.heroSubheadline ?? DEFAULT_SETTINGS.heroSubheadline),
            email: String(s.email ?? DEFAULT_SETTINGS.email),
            phone: String(s.phone ?? DEFAULT_SETTINGS.phone),
            whatsappDisplay: String(s.whatsappDisplay ?? DEFAULT_SETTINGS.whatsappDisplay),
            whatsappUrl: String(s.whatsappUrl ?? DEFAULT_SETTINGS.whatsappUrl),
            address: String(s.address ?? DEFAULT_SETTINGS.address),
            officeHours: String(s.officeHours ?? DEFAULT_SETTINGS.officeHours),
            facebook: String(s.facebook ?? DEFAULT_SETTINGS.facebook),
            instagram: String(s.instagram ?? DEFAULT_SETTINGS.instagram),
            youtube: String(s.youtube ?? DEFAULT_SETTINGS.youtube),
            pinterest: String(s.pinterest ?? DEFAULT_SETTINGS.pinterest),
          };
        }

        if (seoSnap.exists()) {
          const raw = seoSnap.data() as Partial<GlobalSeoConfig>;
          setSeoConfig({ ...DEFAULT_GLOBAL_SEO, ...raw });
        }

        if (integrationsSnap.exists()) {
          const rawInt = integrationsSnap.data() as Partial<IntegrationsConfig>;
          setIntegrations({ ...DEFAULT_INTEGRATIONS, ...rawInt });
        }

        if (pagesConfigSnap.exists()) {
          setPageControl(mergePageControlConfig(pagesConfigSnap.data() as Partial<PageControlConfig>));
        }

        const publicCustomPages: CmsCustomPage[] = [];
        pagesSnap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.createdAt instanceof Timestamp) {
            customPageCreatedAtRef.current.set(docSnap.id, d.createdAt);
          }
          publicCustomPages.push({
            id: String(d.id ?? docSnap.id),
            title: String(d.title ?? ''),
            navLabel: String(d.navLabel ?? ''),
            eyebrow: String(d.eyebrow ?? ''),
            headline: String(d.headline ?? ''),
            subheadline: String(d.subheadline ?? ''),
            heroImage: typeof d.heroImage === 'string' ? d.heroImage : undefined,
            sections: Array.isArray(d.sections)
              ? d.sections.map((s: Record<string, unknown>) => ({
                  heading: String(s?.heading ?? ''),
                  body: String(s?.body ?? ''),
                }))
              : [],
            ctaLabel: String(d.ctaLabel ?? ''),
            ctaPath: String(d.ctaPath ?? '/contact'),
            status: d.status === 'draft' ? 'draft' : 'published',
            showInNav: Boolean(d.showInNav),
            showInFooter: Boolean(d.showInFooter),
            noindex: Boolean(d.noindex),
            seo: d.seo ? mergeEntitySeo(d.seo as Partial<EntitySeo>, 'WebPage') : undefined,
            createdAt: toIsoString(d.createdAt),
            updatedAt: toIsoString(d.updatedAt),
          });
        });
        setCustomPages(publicCustomPages);

        const publicPopups: CmsPopup[] = [];
        popupsSnap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.createdAt instanceof Timestamp) {
            popupCreatedAtRef.current.set(docSnap.id, d.createdAt);
          }
          publicPopups.push({
            id: String(d.id ?? docSnap.id),
            name: String(d.name ?? ''),
            enabled: Boolean(d.enabled),
            priority: Number(d.priority ?? 10),
            layout: (d.layout as PopupLayout) || 'center_modal',
            theme: (d.theme as PopupTheme) || 'light',
            eyebrow: String(d.eyebrow ?? ''),
            headline: String(d.headline ?? ''),
            description: String(d.description ?? ''),
            bullets: Array.isArray(d.bullets) ? d.bullets.map(String) : [],
            image: typeof d.image === 'string' ? d.image : undefined,
            ctaLabel: String(d.ctaLabel ?? ''),
            ctaPath: String(d.ctaPath ?? '/contact'),
            dismissLabel: String(d.dismissLabel ?? 'No thanks'),
            includeLeadForm: Boolean(d.includeLeadForm),
            leadFormMode: (d.leadFormMode as PopupLeadFormMode) || 'none',
            successMessage: String(d.successMessage ?? 'Thanks! Check your inbox shortly.'),
            showCloseButton: d.showCloseButton !== false,
            backdropBlur: d.backdropBlur !== false,
            triggerType: (d.triggerType as PopupTriggerType) || 'delay',
            triggerDelaySeconds: Number(d.triggerDelaySeconds ?? 6),
            triggerScrollPercent: Number(d.triggerScrollPercent ?? 45),
            targetScope: d.targetScope === 'specific' ? 'specific' : 'all',
            targetPaths: Array.isArray(d.targetPaths) ? d.targetPaths.map(String) : [],
            excludePaths: Array.isArray(d.excludePaths) ? d.excludePaths.map(String) : [],
            deviceTarget: (d.deviceTarget as PopupDeviceTarget) || 'all',
            frequency: (d.frequency as PopupFrequency) || 'once_per_session',
            createdAt: toIsoString(d.createdAt),
            updatedAt: toIsoString(d.updatedAt),
          });
        });
        publicPopups.sort((a, b) => a.priority - b.priority);
        setPopups(publicPopups);

        const publicRedirects: SeoRedirect[] = [];
        redirectsSnap.forEach((docSnap) => {
          const d = docSnap.data();
          publicRedirects.push({
            id: String(d.id ?? docSnap.id),
            sourcePath: String(d.sourcePath ?? ''),
            targetUrl: String(d.targetUrl ?? ''),
            code: (d.code as RedirectCode) || '301',
            matchType: (d.matchType as RedirectMatchType) || 'exact',
            enabled: Boolean(d.enabled),
            notes: String(d.notes ?? ''),
            hits: Number(d.hits ?? 0),
            createdAt: toIsoString(d.createdAt),
            updatedAt: toIsoString(d.updatedAt),
          });
        });
        setRedirects(publicRedirects);

        const publicRules: InternalLinkRule[] = [];
        linkRulesSnap.forEach((docSnap) => {
          const d = docSnap.data();
          publicRules.push({
            id: String(d.id ?? docSnap.id),
            keyword: String(d.keyword ?? ''),
            targetPath: String(d.targetPath ?? ''),
            titleAttr: String(d.titleAttr ?? ''),
            maxPerPage: Number(d.maxPerPage ?? 2),
            nofollow: Boolean(d.nofollow),
            openInNewTab: Boolean(d.openInNewTab),
            enabled: Boolean(d.enabled),
            createdAt: toIsoString(d.createdAt),
            updatedAt: toIsoString(d.updatedAt),
          });
        });
        setLinkRules(publicRules);

        setFirestoreSeeded(anySeeded);
        setState((prev) => ({
          ...prev,
          posts: nextPosts.length > 0 ? nextPosts : prev.posts,
          services: nextServices.length > 0 ? nextServices : prev.services,
          caseStudies: nextCaseStudies.length > 0 ? nextCaseStudies : prev.caseStudies,
          settings: nextSettings,
        }));
      } catch (error) {
        // Log cleanly; public site keeps bundled defaults if rules/network reject
        console.warn('Public Firestore fetch fell back to bundled defaults:', error);
      } finally {
        if (active) setFirestoreLoading(false);
      }
    };

    void loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  // 3. Load full admin dataset once authenticated & verified as admin
  const refreshAdminData = useCallback(async () => {
    if (!auth.currentUser || !isAdmin) return;
    setAdminDataLoading(true);
    try {
      const [
        postsSnap,
        servicesSnap,
        caseStudiesSnap,
        pagesSnap,
        popupsSnap,
        subscribersSnap,
        leadsSnap,
        mediaSnap,
        settingsSnap,
        adminsSnap,
        seoSnap,
        integrationsSnap,
        pagesConfigSnap,
        redirectsSnap,
        linkRulesSnap,
        notFoundSnap,
        pageEventsSnap,
        activityLogsSnap,
        aiAgentRunsSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'posts'), limit(100))),
        getDocs(query(collection(db, 'services'), limit(100))),
        getDocs(query(collection(db, 'caseStudies'), limit(100))),
        getDocs(query(collection(db, 'pages'), limit(100))),
        getDocs(query(collection(db, 'popups'), limit(100))),
        getDocs(query(collection(db, 'subscribers'), limit(200))),
        getDocs(query(collection(db, 'leads'), limit(100))),
        getDocs(query(collection(db, 'media'), limit(100))),
        getDoc(doc(db, 'settings', 'site')),
        getDocs(query(collection(db, 'admins'), limit(100))),
        getDoc(doc(db, 'settings', 'seo')),
        getDoc(doc(db, 'settings', 'integrations')),
        getDoc(doc(db, 'settings', 'pages')),
        getDocs(query(collection(db, 'redirects'), limit(100))),
        getDocs(query(collection(db, 'linkRules'), limit(100))),
        getDocs(query(collection(db, 'notFoundLogs'), limit(100))),
        getDocs(query(collection(db, 'pageEvents'), limit(250))),
        getDocs(query(collection(db, 'activityLogs'), limit(150))),
        getDocs(query(collection(db, 'aiAgentRuns'), limit(40))),
      ]);

      let anySeeded = false;
      const loadedPosts: CmsPost[] = [];
      postsSnap.forEach((docSnap) => {
        anySeeded = true;
        const data = docSnap.data();
        if (data.createdAt instanceof Timestamp) {
          postCreatedAtRef.current.set(docSnap.id, data.createdAt);
        }
        loadedPosts.push({
          id: String(data.id ?? docSnap.id),
          category: data.category,
          publishedDate: String(data.publishedDate ?? ''),
          readTime: String(data.readTime ?? '5 min read'),
          featured: Boolean(data.featured),
          editorsPick: Boolean(data.editorsPick),
          title: String(data.title ?? ''),
          deck: String(data.deck ?? ''),
          excerpt: String(data.excerpt ?? ''),
          author: String(data.author ?? ''),
          authorRole: String(data.authorRole ?? ''),
          authorLocation: String(data.authorLocation ?? ''),
          image: String(data.image ?? ''),
          quickSummary: Array.isArray(data.quickSummary) ? data.quickSummary : [],
          keyStat: data.keyStat ?? { value: '', label: '', context: '' },
          pullQuote: data.pullQuote ?? { text: '', attribution: '' },
          sections: Array.isArray(data.sections) ? data.sections : [],
          checklist: Array.isArray(data.checklist) ? data.checklist : [],
          topics: Array.isArray(data.topics) ? data.topics : [],
          status: data.status === 'draft' ? 'draft' : 'published',
          updatedAt: toIsoString(data.updatedAt),
          seo: data.seo ? mergeEntitySeo(data.seo as Partial<EntitySeo>, 'BlogPosting') : undefined,
        });
      });

      const loadedServices: CmsService[] = [];
      servicesSnap.forEach((docSnap) => {
        anySeeded = true;
        const data = docSnap.data();
        if (data.createdAt instanceof Timestamp) {
          serviceCreatedAtRef.current.set(docSnap.id, data.createdAt);
        }
        loadedServices.push({
          id: String(data.id ?? docSnap.id),
          index: String(data.index ?? ''),
          category: data.category,
          categoryLabel: String(data.categoryLabel ?? ''),
          title: String(data.title ?? ''),
          shortDescription: String(data.shortDescription ?? ''),
          fullDescription: String(data.fullDescription ?? ''),
          whoItsFor: String(data.whoItsFor ?? ''),
          flagship: Boolean(data.flagship),
          metaNote: String(data.metaNote ?? ''),
          deliverables: Array.isArray(data.deliverables) ? data.deliverables : [],
          processSteps: Array.isArray(data.processSteps) ? data.processSteps : [],
          stack: Array.isArray(data.stack) ? data.stack : [],
          timeline: String(data.timeline ?? ''),
          typicalOutcome: String(data.typicalOutcome ?? ''),
          image: typeof data.image === 'string' ? data.image : undefined,
          faq: data.faq ?? { question: '', answer: '' },
          enabled: Boolean(data.enabled),
          seo: data.seo ? mergeEntitySeo(data.seo as Partial<EntitySeo>, 'Service') : undefined,
        });
      });
      loadedServices.sort((a, b) => a.index.localeCompare(b.index));

      const loadedCaseStudies: CmsCaseStudy[] = [];
      caseStudiesSnap.forEach((docSnap) => {
        anySeeded = true;
        const d = docSnap.data();
        if (d.createdAt instanceof Timestamp) {
          caseStudyCreatedAtRef.current.set(docSnap.id, d.createdAt);
        }
        loadedCaseStudies.push({
          id: String(d.id ?? docSnap.id),
          client: String(d.client ?? ''),
          industry: String(d.industry ?? ''),
          category: d.category,
          timeframe: String(d.timeframe ?? ''),
          headline: String(d.headline ?? ''),
          challenge: String(d.challenge ?? ''),
          strategy: String(d.strategy ?? ''),
          summary: String(d.summary ?? ''),
          metricPrimary: String(d.metricPrimary ?? ''),
          metricPrimaryLabel: String(d.metricPrimaryLabel ?? ''),
          metricSecondary: String(d.metricSecondary ?? ''),
          metricSecondaryLabel: String(d.metricSecondaryLabel ?? ''),
          servicesUsed: Array.isArray(d.servicesUsed) ? d.servicesUsed : [],
          image: typeof d.image === 'string' ? d.image : undefined,
          featured: Boolean(d.featured),
          enabled: Boolean(d.enabled),
        });
      });

      const loadedLeads: CrmLead[] = [];
      leadsSnap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.createdAt instanceof Timestamp) {
          leadCreatedAtRef.current.set(docSnap.id, data.createdAt);
        }
        loadedLeads.push({
          id: docSnap.id,
          name: String(data.name ?? ''),
          email: String(data.email ?? ''),
          phone: String(data.phone ?? ''),
          website: String(data.website ?? ''),
          services: Array.isArray(data.services) ? data.services : [],
          budget: String(data.budget ?? ''),
          message: String(data.message ?? ''),
          source:
            data.source === 'Popup'
              ? 'Popup'
              : data.source === 'Manual Entry'
                ? 'Manual Entry'
                : 'Audit Form',
          status: (data.status as LeadStatus) || 'New',
          internalNotes: String(data.internalNotes ?? ''),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        });
      });
      loadedLeads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      const loadedCustomPages: CmsCustomPage[] = [];
      pagesSnap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.createdAt instanceof Timestamp) {
          customPageCreatedAtRef.current.set(docSnap.id, d.createdAt);
        }
        loadedCustomPages.push({
          id: String(d.id ?? docSnap.id),
          title: String(d.title ?? ''),
          navLabel: String(d.navLabel ?? ''),
          eyebrow: String(d.eyebrow ?? ''),
          headline: String(d.headline ?? ''),
          subheadline: String(d.subheadline ?? ''),
          heroImage: typeof d.heroImage === 'string' ? d.heroImage : undefined,
          sections: Array.isArray(d.sections)
            ? d.sections.map((s: Record<string, unknown>) => ({
                heading: String(s?.heading ?? ''),
                body: String(s?.body ?? ''),
              }))
            : [],
          ctaLabel: String(d.ctaLabel ?? ''),
          ctaPath: String(d.ctaPath ?? '/contact'),
          status: d.status === 'draft' ? 'draft' : 'published',
          showInNav: Boolean(d.showInNav),
          showInFooter: Boolean(d.showInFooter),
          noindex: Boolean(d.noindex),
          seo: d.seo ? mergeEntitySeo(d.seo as Partial<EntitySeo>, 'WebPage') : undefined,
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        });
      });
      loadedCustomPages.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      setCustomPages(loadedCustomPages);

      const loadedPopups: CmsPopup[] = [];
      popupsSnap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.createdAt instanceof Timestamp) {
          popupCreatedAtRef.current.set(docSnap.id, d.createdAt);
        }
        loadedPopups.push({
          id: String(d.id ?? docSnap.id),
          name: String(d.name ?? ''),
          enabled: Boolean(d.enabled),
          priority: Number(d.priority ?? 10),
          layout: (d.layout as PopupLayout) || 'center_modal',
          theme: (d.theme as PopupTheme) || 'light',
          eyebrow: String(d.eyebrow ?? ''),
          headline: String(d.headline ?? ''),
          description: String(d.description ?? ''),
          bullets: Array.isArray(d.bullets) ? d.bullets.map(String) : [],
          image: typeof d.image === 'string' ? d.image : undefined,
          ctaLabel: String(d.ctaLabel ?? ''),
          ctaPath: String(d.ctaPath ?? '/contact'),
          dismissLabel: String(d.dismissLabel ?? 'No thanks'),
          includeLeadForm: Boolean(d.includeLeadForm),
          leadFormMode: (d.leadFormMode as PopupLeadFormMode) || 'none',
          successMessage: String(d.successMessage ?? 'Thanks! Check your inbox shortly.'),
          showCloseButton: d.showCloseButton !== false,
          backdropBlur: d.backdropBlur !== false,
          triggerType: (d.triggerType as PopupTriggerType) || 'delay',
          triggerDelaySeconds: Number(d.triggerDelaySeconds ?? 6),
          triggerScrollPercent: Number(d.triggerScrollPercent ?? 45),
          targetScope: d.targetScope === 'specific' ? 'specific' : 'all',
          targetPaths: Array.isArray(d.targetPaths) ? d.targetPaths.map(String) : [],
          excludePaths: Array.isArray(d.excludePaths) ? d.excludePaths.map(String) : [],
          deviceTarget: (d.deviceTarget as PopupDeviceTarget) || 'all',
          frequency: (d.frequency as PopupFrequency) || 'once_per_session',
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        });
      });
      loadedPopups.sort((a, b) => a.priority - b.priority);
      setPopups(loadedPopups);

      const loadedSubscribers: CrmSubscriber[] = [];
      subscribersSnap.forEach((docSnap) => {
        const d = docSnap.data();
        loadedSubscribers.push({
          id: docSnap.id,
          email: String(d.email ?? ''),
          source: String(d.source ?? 'Footer'),
          pagePath: String(d.pagePath ?? '/'),
          createdAt: toIsoString(d.createdAt),
        });
      });
      loadedSubscribers.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setSubscribers(loadedSubscribers);

      const loadedMedia: MediaAsset[] = [];
      mediaSnap.forEach((docSnap) => {
        const data = docSnap.data();
        loadedMedia.push({
          id: docSnap.id,
          label: String(data.label ?? ''),
          url: String(data.url ?? ''),
          category: String(data.category ?? 'Uploads'),
          builtIn: Boolean(data.builtIn),
          addedAt: String(data.addedAt ?? ''),
        });
      });

      let loadedSettings = DEFAULT_SETTINGS;
      if (settingsSnap.exists()) {
        anySeeded = true;
        const s = settingsSnap.data();
        loadedSettings = {
          ...DEFAULT_SETTINGS,
          brandName: String(s.brandName ?? DEFAULT_SETTINGS.brandName),
          fullName: String(s.fullName ?? DEFAULT_SETTINGS.fullName),
          domain: String(s.domain ?? DEFAULT_SETTINGS.domain),
          tagline: String(s.tagline ?? DEFAULT_SETTINGS.tagline),
          heroEyebrow: String(s.heroEyebrow ?? DEFAULT_SETTINGS.heroEyebrow),
          heroHeadline: String(s.heroHeadline ?? DEFAULT_SETTINGS.heroHeadline),
          heroSubheadline: String(s.heroSubheadline ?? DEFAULT_SETTINGS.heroSubheadline),
          email: String(s.email ?? DEFAULT_SETTINGS.email),
          phone: String(s.phone ?? DEFAULT_SETTINGS.phone),
          whatsappDisplay: String(s.whatsappDisplay ?? DEFAULT_SETTINGS.whatsappDisplay),
          whatsappUrl: String(s.whatsappUrl ?? DEFAULT_SETTINGS.whatsappUrl),
          address: String(s.address ?? DEFAULT_SETTINGS.address),
          officeHours: String(s.officeHours ?? DEFAULT_SETTINGS.officeHours),
          facebook: String(s.facebook ?? DEFAULT_SETTINGS.facebook),
          instagram: String(s.instagram ?? DEFAULT_SETTINGS.instagram),
          youtube: String(s.youtube ?? DEFAULT_SETTINGS.youtube),
          pinterest: String(s.pinterest ?? DEFAULT_SETTINGS.pinterest),
        };
      }

      const loadedAdmins: AdminRecord[] = [];
      adminsSnap.forEach((docSnap) => {
        const data = docSnap.data();
        loadedAdmins.push({
          uid: docSnap.id,
          email: String(data.email ?? ''),
          addedBy: String(data.addedBy ?? ''),
          createdAt: toIsoString(data.createdAt),
        });
      });
      setAdmins(loadedAdmins);

      if (seoSnap.exists()) {
        setSeoConfig({ ...DEFAULT_GLOBAL_SEO, ...(seoSnap.data() as Partial<GlobalSeoConfig>) });
      }

      if (integrationsSnap.exists()) {
        setIntegrations({
          ...DEFAULT_INTEGRATIONS,
          ...(integrationsSnap.data() as Partial<IntegrationsConfig>),
        });
      }

      if (pagesConfigSnap.exists()) {
        setPageControl(mergePageControlConfig(pagesConfigSnap.data() as Partial<PageControlConfig>));
      }

      const loadedRedirects: SeoRedirect[] = [];
      redirectsSnap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.createdAt instanceof Timestamp) {
          redirectCreatedAtRef.current.set(docSnap.id, d.createdAt);
        }
        loadedRedirects.push({
          id: String(d.id ?? docSnap.id),
          sourcePath: String(d.sourcePath ?? ''),
          targetUrl: String(d.targetUrl ?? ''),
          code: (d.code as RedirectCode) || '301',
          matchType: (d.matchType as RedirectMatchType) || 'exact',
          enabled: Boolean(d.enabled),
          notes: String(d.notes ?? ''),
          hits: Number(d.hits ?? 0),
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        });
      });
      setRedirects(loadedRedirects);

      const loadedRules: InternalLinkRule[] = [];
      linkRulesSnap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.createdAt instanceof Timestamp) {
          linkRuleCreatedAtRef.current.set(docSnap.id, d.createdAt);
        }
        loadedRules.push({
          id: String(d.id ?? docSnap.id),
          keyword: String(d.keyword ?? ''),
          targetPath: String(d.targetPath ?? ''),
          titleAttr: String(d.titleAttr ?? ''),
          maxPerPage: Number(d.maxPerPage ?? 2),
          nofollow: Boolean(d.nofollow),
          openInNewTab: Boolean(d.openInNewTab),
          enabled: Boolean(d.enabled),
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        });
      });
      setLinkRules(loadedRules);

      const loaded404s: NotFoundLog[] = [];
      notFoundSnap.forEach((docSnap) => {
        const d = docSnap.data();
        loaded404s.push({
          id: docSnap.id,
          path: String(d.path ?? ''),
          referrer: String(d.referrer ?? ''),
          hits: Number(d.hits ?? 1),
          lastSeen: toIsoString(d.lastSeen),
          createdAt: toIsoString(d.createdAt),
        });
      });
      loaded404s.sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
      setNotFoundLogs(loaded404s);

      const loadedEvents: PageEvent[] = [];
      pageEventsSnap.forEach((docSnap) => {
        const d = docSnap.data();
        loadedEvents.push({
          id: docSnap.id,
          path: String(d.path ?? '/'),
          eventType: (d.eventType as PageEvent['eventType']) || 'pageview',
          referrer: String(d.referrer ?? ''),
          device: (d.device as PageEvent['device']) || 'desktop',
          createdAt: toIsoString(d.createdAt),
        });
      });
      loadedEvents.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setPageEvents(loadedEvents);

      const loadedLogs: ActivityLog[] = [];
      activityLogsSnap.forEach((docSnap) => {
        const d = docSnap.data();
        loadedLogs.push({
          id: docSnap.id,
          actorUid: String(d.actorUid ?? ''),
          actorEmail: String(d.actorEmail ?? ''),
          action: String(d.action ?? ''),
          target: String(d.target ?? ''),
          details: String(d.details ?? ''),
          createdAt: toIsoString(d.createdAt),
        });
      });
      loadedLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setActivityLogs(loadedLogs);

      const loadedAgentRuns: AiAgentRun[] = [];
      aiAgentRunsSnap.forEach((docSnap) => {
        const d = docSnap.data();
        loadedAgentRuns.push({
          id: String(d.id ?? docSnap.id),
          actorUid: String(d.actorUid ?? ''),
          actorEmail: String(d.actorEmail ?? ''),
          modelId: String(d.modelId ?? 'gemini-helium'),
          prompt: String(d.prompt ?? ''),
          reply: String(d.reply ?? ''),
          actionsSummary: Array.isArray(d.actionsSummary)
            ? d.actionsSummary.map((item: Record<string, unknown>) => ({
                type: String(item?.type ?? ''),
                targetId: String(item?.targetId ?? ''),
                label: String(item?.label ?? ''),
                status: String(item?.status ?? ''),
              }))
            : [],
          createdAt: toIsoString(d.createdAt),
        });
      });
      loadedAgentRuns.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setAiAgentRuns(loadedAgentRuns);

      setFirestoreSeeded(anySeeded);
      setState((prev) => ({
        posts: loadedPosts.length > 0 ? loadedPosts : prev.posts,
        services: loadedServices.length > 0 ? loadedServices : prev.services,
        caseStudies: loadedCaseStudies.length > 0 ? loadedCaseStudies : prev.caseStudies,
        leads: loadedLeads,
        media: loadedMedia.length > 0 ? loadedMedia : DEFAULT_MEDIA,
        settings: settingsSnap.exists() ? loadedSettings : prev.settings,
      }));
      setStorageError(null);
    } catch (error) {
      setStorageError('Could not load admin data from Firestore. Check your permissions.');
      handleFirestoreError(error, OperationType.LIST, 'admin-sync');
    } finally {
      setAdminDataLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      void refreshAdminData();
    }
  }, [authReady, user, isAdmin, refreshAdminData]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      setAuthError(msg);
      throw error;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
    setAiAgentRuns([]);
    setState((prev) => ({ ...prev, leads: [] }));
  }, []);

  const seedDefaultsToFirestore = useCallback(async () => {
    if (!auth.currentUser || !isAdmin) {
      return { ok: false, error: 'Sign in with an authorized admin account first.' };
    }
    const defaults = buildDefaultState();
    try {
      const [existingPostsSnap, existingServicesSnap, existingCasesSnap, existingMediaSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'posts'), limit(200))),
          getDocs(query(collection(db, 'services'), limit(200))),
          getDocs(query(collection(db, 'caseStudies'), limit(200))),
          getDocs(query(collection(db, 'media'), limit(200))),
        ]);

      const postCreatedMap = new Map<string, boolean>();
      existingPostsSnap.forEach((d) => {
        const ts = d.data()?.createdAt;
        postCreatedMap.set(d.id, ts instanceof Timestamp);
        if (ts instanceof Timestamp) postCreatedAtRef.current.set(d.id, ts);
      });

      const serviceCreatedMap = new Map<string, boolean>();
      existingServicesSnap.forEach((d) => {
        const ts = d.data()?.createdAt;
        serviceCreatedMap.set(d.id, ts instanceof Timestamp);
        if (ts instanceof Timestamp) serviceCreatedAtRef.current.set(d.id, ts);
      });

      const caseCreatedMap = new Map<string, boolean>();
      existingCasesSnap.forEach((d) => {
        const ts = d.data()?.createdAt;
        caseCreatedMap.set(d.id, ts instanceof Timestamp);
        if (ts instanceof Timestamp) caseStudyCreatedAtRef.current.set(d.id, ts);
      });

      const existingMediaIds = new Set<string>();
      existingMediaSnap.forEach((d) => existingMediaIds.add(d.id));

      const batch = writeBatch(db);
      defaults.posts.forEach((post) => {
        const ref = doc(db, 'posts', post.id);
        if (postCreatedMap.get(post.id)) {
          batch.update(ref, cleanPostPayload(post, post.id));
        } else {
          batch.set(ref, cleanPostPayload(post, post.id, serverTimestamp()));
        }
      });
      defaults.services.forEach((service) => {
        const ref = doc(db, 'services', service.id);
        if (serviceCreatedMap.get(service.id)) {
          batch.update(ref, cleanServicePayload(service, undefined, true));
        } else {
          batch.set(ref, cleanServicePayload(service, serverTimestamp()));
        }
      });
      defaults.caseStudies.forEach((study) => {
        const ref = doc(db, 'caseStudies', study.id);
        if (caseCreatedMap.get(study.id)) {
          batch.update(ref, cleanCaseStudyPayload(study, study.id, undefined, true));
        } else {
          batch.set(ref, cleanCaseStudyPayload(study, study.id, serverTimestamp()));
        }
      });
      defaults.media.forEach((asset) => {
        const ref = doc(db, 'media', asset.id);
        if (existingMediaIds.has(asset.id)) {
          batch.update(ref, {
            label: asset.label.slice(0, 140),
            url: asset.url.slice(0, 2048),
            category: asset.category.slice(0, 40),
          });
        } else {
          batch.set(ref, {
            label: asset.label.slice(0, 140),
            url: asset.url.slice(0, 2048),
            category: asset.category.slice(0, 40),
            builtIn: Boolean(asset.builtIn),
            addedAt: asset.addedAt.slice(0, 32),
            createdAt: serverTimestamp(),
          });
        }
      });
      batch.set(doc(db, 'settings', 'site'), cleanSettingsPayload(defaults.settings));
      batch.set(doc(db, 'settings', 'integrations'), cleanIntegrationsPayload(DEFAULT_INTEGRATIONS));
      batch.set(doc(db, 'settings', 'pages'), cleanPagesConfigPayload(DEFAULT_PAGE_CONTROL_CONFIG));
      await batch.commit();
      recordActivity('system.seed', 'Firestore defaults', 'Seeded starter posts, services, case studies & settings');
      setFirestoreSeeded(true);
      await refreshAdminData();
      setStorageError(null);
      return { ok: true };
    } catch (error) {
      setStorageError('Failed to seed default content into Firestore.');
      try {
        handleFirestoreError(error, OperationType.WRITE, 'seed-defaults');
      } catch (wrapped) {
        return {
          ok: false,
          error: wrapped instanceof Error ? wrapped.message : 'Seed failed.',
        };
      }
    }
  }, [isAdmin, refreshAdminData, recordActivity]);

  const publishedPosts = useMemo(
    () => state.posts.filter((post) => post.status === 'published'),
    [state.posts]
  );

  const activeServices = useMemo(
    () => state.services.filter((service) => service.enabled),
    [state.services]
  );

  const activeCaseStudies = useMemo(
    () => state.caseStudies.filter((study) => study.enabled),
    [state.caseStudies]
  );

  const publishedCustomPages = useMemo(
    () => customPages.filter((page) => page.status === 'published'),
    [customPages]
  );

  const activePopups = useMemo(
    () => popups.filter((popup) => popup.enabled).sort((a, b) => a.priority - b.priority),
    [popups]
  );

  const savePost = useCallback(async (post: CmsPost, originalId?: string) => {
    const cleanId = slugify(originalId || post.id || post.title) || `post-${Date.now()}`;
    const docRef = doc(db, 'posts', cleanId);
    const path = `posts/${cleanId}`;
    const wasCached = postCreatedAtRef.current.has(cleanId);
    try {
      const { isExisting } = await upsertFirestoreDoc(
        docRef,
        postCreatedAtRef.current,
        cleanId,
        () => cleanPostPayload(post, cleanId, serverTimestamp()),
        () => cleanPostPayload(post, cleanId)
      );
      const updated: CmsPost = {
        ...post,
        id: cleanId,
        featured: Boolean(post.featured),
        editorsPick: Boolean(post.editorsPick),
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const exists = prev.posts.some((item) => item.id === cleanId);
        return {
          ...prev,
          posts: exists
            ? prev.posts.map((item) => (item.id === cleanId ? updated : item))
            : [updated, ...prev.posts],
        };
      });
      setFirestoreSeeded(true);
      setStorageError(null);
      recordActivity(
        isExisting ? 'post.update' : 'post.create',
        updated.title,
        `Status: ${updated.status} · ID: ${cleanId}`
      );
    } catch (error) {
      setStorageError(`Failed to save post "${post.title}" to Firestore.`);
      handleFirestoreError(error, wasCached ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  }, [recordActivity]);

  const deletePost = useCallback(async (postId: string) => {
    const path = `posts/${postId}`;
    try {
      await deleteDoc(doc(db, 'posts', postId));
      postCreatedAtRef.current.delete(postId);
      setState((prev) => ({
        ...prev,
        posts: prev.posts.filter((item) => item.id !== postId),
      }));
      setStorageError(null);
      recordActivity('post.delete', postId, 'Removed blog article from Firestore');
    } catch (error) {
      setStorageError('Failed to delete post from Firestore.');
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, [recordActivity]);

  const togglePostStatus = useCallback(
    async (postId: string) => {
      const target = state.posts.find((item) => item.id === postId);
      if (!target) return;
      const nextStatus: PostStatus = target.status === 'published' ? 'draft' : 'published';
      const updated = { ...target, status: nextStatus, updatedAt: new Date().toISOString() };
      const docRef = doc(db, 'posts', postId);
      try {
        await patchFirestoreDocField(
          docRef,
          postCreatedAtRef.current,
          postId,
          { status: nextStatus },
          () => cleanPostPayload(updated, postId, serverTimestamp()),
          () => cleanPostPayload(updated, postId)
        );
        setState((prev) => ({
          ...prev,
          posts: prev.posts.map((item) => (item.id === postId ? updated : item)),
        }));
        setStorageError(null);
        recordActivity('post.status', updated.title, `Status -> ${nextStatus}`);
      } catch (error) {
        setStorageError(`Failed to update status for "${target.title}".`);
        handleFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
      }
    },
    [state.posts, recordActivity]
  );

  const duplicatePost = useCallback(
    async (postId: string) => {
      const target = state.posts.find((item) => item.id === postId);
      if (!target) return null;
      const newId = `${slugify(target.id).slice(0, 95)}-copy-${Date.now().toString(36).slice(-4)}`;
      const cloned: CmsPost = {
        ...target,
        id: newId,
        title: `${target.title} (Copy)`.slice(0, 200),
        status: 'draft',
        featured: false,
        updatedAt: new Date().toISOString(),
      };
      await savePost(cloned);
      return cloned;
    },
    [state.posts, savePost]
  );

  const bulkUpdatePostStatus = useCallback(
    async (postIds: string[], status: PostStatus) => {
      if (postIds.length === 0) return;
      const targets = state.posts.filter((item) => postIds.includes(item.id));
      try {
        const missingCache = targets.some((p) => !postCreatedAtRef.current.has(p.id));
        const serverHasCreated = new Map<string, boolean>();
        if (missingCache) {
          const snap = await getDocs(query(collection(db, 'posts'), limit(200)));
          snap.forEach((d) => {
            const ts = d.data()?.createdAt;
            serverHasCreated.set(d.id, ts instanceof Timestamp);
            if (ts instanceof Timestamp) postCreatedAtRef.current.set(d.id, ts);
          });
        }
        const batch = writeBatch(db);
        targets.forEach((post) => {
          const ref = doc(db, 'posts', post.id);
          const hasCreated = postCreatedAtRef.current.has(post.id) || serverHasCreated.get(post.id);
          if (hasCreated) {
            batch.update(ref, { status, updatedAt: serverTimestamp() });
          } else {
            batch.set(ref, cleanPostPayload({ ...post, status }, post.id, serverTimestamp()));
          }
        });
        await batch.commit();
        const nowIso = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          posts: prev.posts.map((item) =>
            postIds.includes(item.id) ? { ...item, status, updatedAt: nowIso } : item
          ),
        }));
        setStorageError(null);
      } catch (error) {
        setStorageError('Failed to bulk update posts in Firestore.');
        handleFirestoreError(error, OperationType.UPDATE, 'posts/bulk-status');
      }
    },
    [state.posts]
  );

  const bulkDeletePosts = useCallback(async (postIds: string[]) => {
    if (postIds.length === 0) return;
    try {
      const batch = writeBatch(db);
      postIds.forEach((id) => {
        batch.delete(doc(db, 'posts', id));
      });
      await batch.commit();
      postIds.forEach((id) => postCreatedAtRef.current.delete(id));
      setState((prev) => ({
        ...prev,
        posts: prev.posts.filter((item) => !postIds.includes(item.id)),
      }));
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to bulk delete posts from Firestore.');
      handleFirestoreError(error, OperationType.DELETE, 'posts/bulk-delete');
    }
  }, []);

  const saveService = useCallback(async (service: CmsService) => {
    const cleanId = slugify(service.id || service.title) || `service-${Date.now()}`;
    const normalized: CmsService = { ...service, id: cleanId };
    const docRef = doc(db, 'services', cleanId);
    const path = `services/${cleanId}`;
    const wasCached = serviceCreatedAtRef.current.has(cleanId);
    try {
      const { isExisting } = await upsertFirestoreDoc(
        docRef,
        serviceCreatedAtRef.current,
        cleanId,
        () => cleanServicePayload(normalized, serverTimestamp()),
        () => cleanServicePayload(normalized, undefined, true)
      );
      setState((prev) => {
        const exists = prev.services.some((item) => item.id === cleanId);
        const nextServices = exists
          ? prev.services.map((item) => (item.id === cleanId ? normalized : item))
          : [...prev.services, normalized];
        nextServices.sort((a, b) => a.index.localeCompare(b.index));
        return {
          ...prev,
          services: nextServices,
        };
      });
      setFirestoreSeeded(true);
      setStorageError(null);
      recordActivity(
        isExisting ? 'service.update' : 'service.create',
        normalized.title,
        `Enabled: ${normalized.enabled ? 'yes' : 'no'}`
      );
    } catch (error) {
      setStorageError(`Failed to save service "${service.title}" to Firestore.`);
      handleFirestoreError(error, wasCached ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  }, [recordActivity]);

  const deleteService = useCallback(async (serviceId: string) => {
    const path = `services/${serviceId}`;
    try {
      await deleteDoc(doc(db, 'services', serviceId));
      serviceCreatedAtRef.current.delete(serviceId);
      setState((prev) => ({
        ...prev,
        services: prev.services.filter((item) => item.id !== serviceId),
      }));
      setStorageError(null);
      recordActivity('service.delete', serviceId, 'Removed service item');
    } catch (error) {
      setStorageError('Failed to delete service from Firestore.');
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, [recordActivity]);

  const toggleServiceEnabled = useCallback(
    async (serviceId: string) => {
      const target = state.services.find((item) => item.id === serviceId);
      if (!target) return;
      const nextEnabled = !target.enabled;
      const updated = { ...target, enabled: nextEnabled };
      const docRef = doc(db, 'services', serviceId);
      try {
        await patchFirestoreDocField(
          docRef,
          serviceCreatedAtRef.current,
          serviceId,
          { enabled: nextEnabled },
          () => cleanServicePayload(updated, serverTimestamp()),
          () => cleanServicePayload(updated, undefined, true)
        );
        setState((prev) => ({
          ...prev,
          services: prev.services.map((item) => (item.id === serviceId ? updated : item)),
        }));
        setStorageError(null);
        recordActivity('service.visibility', updated.title, `Enabled -> ${nextEnabled}`);
      } catch (error) {
        setStorageError(`Failed to toggle visibility for "${target.title}".`);
        handleFirestoreError(error, OperationType.UPDATE, `services/${serviceId}`);
      }
    },
    [state.services, recordActivity]
  );

  const saveCaseStudy = useCallback(
    async (study: CmsCaseStudy, originalId?: string) => {
      const cleanId = slugify(originalId || study.id || study.client) || `case-${Date.now()}`;
      const normalized: CmsCaseStudy = { ...study, id: cleanId };
      const docRef = doc(db, 'caseStudies', cleanId);
      const path = `caseStudies/${cleanId}`;
      const wasCached = caseStudyCreatedAtRef.current.has(cleanId);
      try {
        const { isExisting } = await upsertFirestoreDoc(
          docRef,
          caseStudyCreatedAtRef.current,
          cleanId,
          () => cleanCaseStudyPayload(normalized, cleanId, serverTimestamp()),
          () => cleanCaseStudyPayload(normalized, cleanId, undefined, true)
        );
        setState((prev) => {
          const exists = prev.caseStudies.some((item) => item.id === cleanId);
          return {
            ...prev,
            caseStudies: exists
              ? prev.caseStudies.map((item) => (item.id === cleanId ? normalized : item))
              : [normalized, ...prev.caseStudies],
          };
        });
        setFirestoreSeeded(true);
        setStorageError(null);
        recordActivity(
          isExisting ? 'caseStudy.update' : 'caseStudy.create',
          normalized.client,
          `${normalized.metricPrimary} · Featured: ${normalized.featured ? 'yes' : 'no'}`
        );
      } catch (error) {
        setStorageError(`Failed to save case study "${study.client}" to Firestore.`);
        handleFirestoreError(error, wasCached ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [recordActivity]
  );

  const deleteCaseStudy = useCallback(
    async (studyId: string) => {
      const path = `caseStudies/${studyId}`;
      try {
        await deleteDoc(doc(db, 'caseStudies', studyId));
        caseStudyCreatedAtRef.current.delete(studyId);
        setState((prev) => ({
          ...prev,
          caseStudies: prev.caseStudies.filter((item) => item.id !== studyId),
        }));
        setStorageError(null);
        recordActivity('caseStudy.delete', studyId, 'Deleted case study');
      } catch (error) {
        setStorageError('Failed to delete case study from Firestore.');
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [recordActivity]
  );

  const toggleCaseStudyEnabled = useCallback(
    async (studyId: string) => {
      const target = state.caseStudies.find((item) => item.id === studyId);
      if (!target) return;
      const nextEnabled = !target.enabled;
      const updated = { ...target, enabled: nextEnabled };
      try {
        await patchFirestoreDocField(
          doc(db, 'caseStudies', studyId),
          caseStudyCreatedAtRef.current,
          studyId,
          { enabled: nextEnabled },
          () => cleanCaseStudyPayload(updated, studyId, serverTimestamp()),
          () => cleanCaseStudyPayload(updated, studyId, undefined, true)
        );
        setState((prev) => ({
          ...prev,
          caseStudies: prev.caseStudies.map((item) => (item.id === studyId ? updated : item)),
        }));
        setStorageError(null);
        recordActivity('caseStudy.visibility', updated.client, `Enabled -> ${nextEnabled}`);
      } catch (error) {
        setStorageError(`Failed to update case study "${target.client}".`);
        handleFirestoreError(error, OperationType.UPDATE, `caseStudies/${studyId}`);
      }
    },
    [state.caseStudies, recordActivity]
  );

  const toggleCaseStudyFeatured = useCallback(
    async (studyId: string) => {
      const target = state.caseStudies.find((item) => item.id === studyId);
      if (!target) return;
      const nextFeatured = !target.featured;
      const updated = { ...target, featured: nextFeatured };
      try {
        await patchFirestoreDocField(
          doc(db, 'caseStudies', studyId),
          caseStudyCreatedAtRef.current,
          studyId,
          { featured: nextFeatured },
          () => cleanCaseStudyPayload(updated, studyId, serverTimestamp()),
          () => cleanCaseStudyPayload(updated, studyId, undefined, true)
        );
        setState((prev) => ({
          ...prev,
          caseStudies: prev.caseStudies.map((item) => (item.id === studyId ? updated : item)),
        }));
        setStorageError(null);
        recordActivity('caseStudy.featured', updated.client, `Featured -> ${nextFeatured}`);
      } catch (error) {
        setStorageError(`Failed to feature case study "${target.client}".`);
        handleFirestoreError(error, OperationType.UPDATE, `caseStudies/${studyId}`);
      }
    },
    [state.caseStudies, recordActivity]
  );

  // --- Page Control & Custom Landing Pages Mutations ---
  const updatePageControl = useCallback(
    async (patch: Partial<PageControlConfig>) => {
      const next = mergePageControlConfig({ ...pageControl, ...patch });
      try {
        await setDoc(doc(db, 'settings', 'pages'), cleanPagesConfigPayload(next));
        setPageControl(next);
        setStorageError(null);
        recordActivity('pages.config', 'Navigation & Page Control', 'Updated page visibility, nav & homepage blocks');
      } catch (error) {
        setStorageError('Failed to save page control settings to Firestore.');
        handleFirestoreError(error, OperationType.WRITE, 'settings/pages');
      }
    },
    [pageControl, recordActivity]
  );

  const saveCustomPage = useCallback(
    async (page: CmsCustomPage, originalId?: string) => {
      const cleanId = slugify(originalId || page.id || page.title) || `page-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const normalized: CmsCustomPage = {
        ...page,
        id: cleanId,
        navLabel: page.navLabel.trim() || page.title.trim(),
        updatedAt: nowIso,
      };
      const wasCached = customPageCreatedAtRef.current.has(cleanId);
      try {
        const { isExisting, createdAt } = await upsertFirestoreDoc(
          doc(db, 'pages', cleanId),
          customPageCreatedAtRef.current,
          cleanId,
          () => cleanCustomPagePayload(normalized, cleanId, serverTimestamp()),
          () => cleanCustomPagePayload(normalized, cleanId, undefined, true)
        );
        const saved: CmsCustomPage = {
          ...normalized,
          createdAt: createdAt ? createdAt.toDate().toISOString() : normalized.createdAt || nowIso,
        };
        setCustomPages((prev) => {
          const exists = prev.some((p) => p.id === cleanId);
          return exists ? prev.map((p) => (p.id === cleanId ? saved : p)) : [saved, ...prev];
        });
        setStorageError(null);
        recordActivity(
          isExisting ? 'page.update' : 'page.create',
          saved.title,
          `Status: ${saved.status} · Route: /p/${cleanId}`
        );
      } catch (error) {
        setStorageError(`Failed to save custom page "${page.title}".`);
        handleFirestoreError(error, wasCached ? OperationType.UPDATE : OperationType.CREATE, `pages/${cleanId}`);
      }
    },
    [recordActivity]
  );

  const deleteCustomPage = useCallback(
    async (pageId: string) => {
      try {
        await deleteDoc(doc(db, 'pages', pageId));
        customPageCreatedAtRef.current.delete(pageId);
        setCustomPages((prev) => prev.filter((p) => p.id !== pageId));
        setStorageError(null);
        recordActivity('page.delete', pageId, 'Deleted custom landing page');
      } catch (error) {
        setStorageError('Failed to delete custom page.');
        handleFirestoreError(error, OperationType.DELETE, `pages/${pageId}`);
      }
    },
    [recordActivity]
  );

  const toggleCustomPageStatus = useCallback(
    async (pageId: string) => {
      const target = customPages.find((p) => p.id === pageId);
      if (!target) return;
      const nextStatus: 'published' | 'draft' = target.status === 'published' ? 'draft' : 'published';
      const updated = { ...target, status: nextStatus, updatedAt: new Date().toISOString() };
      try {
        await patchFirestoreDocField(
          doc(db, 'pages', pageId),
          customPageCreatedAtRef.current,
          pageId,
          { status: nextStatus },
          () => cleanCustomPagePayload(updated, pageId, serverTimestamp()),
          () => cleanCustomPagePayload(updated, pageId, undefined, true)
        );
        setCustomPages((prev) => prev.map((p) => (p.id === pageId ? updated : p)));
        setStorageError(null);
        recordActivity('page.status', updated.title, `Status -> ${nextStatus}`);
      } catch (error) {
        setStorageError(`Failed to toggle custom page "${target.title}".`);
        handleFirestoreError(error, OperationType.UPDATE, `pages/${pageId}`);
      }
    },
    [customPages, recordActivity]
  );

  const duplicateCustomPage = useCallback(
    async (pageId: string) => {
      const target = customPages.find((item) => item.id === pageId);
      if (!target) return null;
      const newId = `${slugify(target.id).slice(0, 95)}-copy-${Date.now().toString(36).slice(-4)}`;
      const cloned: CmsCustomPage = {
        ...target,
        id: newId,
        title: `${target.title} (Copy)`.slice(0, 160),
        status: 'draft',
        showInNav: false,
        showInFooter: false,
        updatedAt: new Date().toISOString(),
      };
      await saveCustomPage(cloned);
      return cloned;
    },
    [customPages, saveCustomPage]
  );

  const bulkUpdateCustomPageStatus = useCallback(
    async (pageIds: string[], status: 'published' | 'draft') => {
      if (pageIds.length === 0) return;
      const targets = customPages.filter((item) => pageIds.includes(item.id));
      try {
        const missingCache = targets.some((p) => !customPageCreatedAtRef.current.has(p.id));
        const serverHasCreated = new Map<string, boolean>();
        if (missingCache) {
          const snap = await getDocs(query(collection(db, 'pages'), limit(100)));
          snap.forEach((d) => {
            const ts = d.data()?.createdAt;
            serverHasCreated.set(d.id, ts instanceof Timestamp);
            if (ts instanceof Timestamp) customPageCreatedAtRef.current.set(d.id, ts);
          });
        }
        const batch = writeBatch(db);
        targets.forEach((page) => {
          const ref = doc(db, 'pages', page.id);
          const hasCreated =
            customPageCreatedAtRef.current.has(page.id) || serverHasCreated.get(page.id);
          if (hasCreated) {
            batch.update(ref, { status, updatedAt: serverTimestamp() });
          } else {
            batch.set(ref, cleanCustomPagePayload({ ...page, status }, page.id, serverTimestamp()));
          }
        });
        await batch.commit();
        const nowIso = new Date().toISOString();
        setCustomPages((prev) =>
          prev.map((item) =>
            pageIds.includes(item.id) ? { ...item, status, updatedAt: nowIso } : item
          )
        );
        setStorageError(null);
      } catch (error) {
        setStorageError('Failed to bulk update pages in Firestore.');
        handleFirestoreError(error, OperationType.UPDATE, 'pages/bulk-status');
      }
    },
    [customPages]
  );

  const bulkDeleteCustomPages = useCallback(async (pageIds: string[]) => {
    if (pageIds.length === 0) return;
    try {
      const batch = writeBatch(db);
      pageIds.forEach((id) => {
        batch.delete(doc(db, 'pages', id));
      });
      await batch.commit();
      pageIds.forEach((id) => customPageCreatedAtRef.current.delete(id));
      setCustomPages((prev) => prev.filter((item) => !pageIds.includes(item.id)));
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to bulk delete pages from Firestore.');
      handleFirestoreError(error, OperationType.DELETE, 'pages/bulk-delete');
    }
  }, []);

  // --- Conversion Popups & Subscribers Mutations ---
  const savePopup = useCallback(
    async (popup: CmsPopup, originalId?: string) => {
      const cleanId = slugify(originalId || popup.id || popup.name) || `popup-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const normalized: CmsPopup = { ...popup, id: cleanId, updatedAt: nowIso };
      const wasCached = popupCreatedAtRef.current.has(cleanId);
      try {
        const { isExisting, createdAt } = await upsertFirestoreDoc(
          doc(db, 'popups', cleanId),
          popupCreatedAtRef.current,
          cleanId,
          () => cleanPopupPayload(normalized, cleanId, serverTimestamp()),
          () => cleanPopupPayload(normalized, cleanId, undefined, true)
        );
        const saved: CmsPopup = {
          ...normalized,
          createdAt: createdAt ? createdAt.toDate().toISOString() : normalized.createdAt || nowIso,
        };
        setPopups((prev) => {
          const exists = prev.some((p) => p.id === cleanId);
          const next = exists ? prev.map((p) => (p.id === cleanId ? saved : p)) : [saved, ...prev];
          return next.sort((a, b) => a.priority - b.priority);
        });
        setStorageError(null);
        recordActivity(
          isExisting ? 'popup.update' : 'popup.create',
          saved.name,
          `Enabled: ${saved.enabled ? 'yes' : 'no'} · Trigger: ${saved.triggerType}`
        );
      } catch (error) {
        setStorageError(`Failed to save popup "${popup.name}".`);
        handleFirestoreError(error, wasCached ? OperationType.UPDATE : OperationType.CREATE, `popups/${cleanId}`);
      }
    },
    [recordActivity]
  );

  const deletePopup = useCallback(
    async (popupId: string) => {
      try {
        await deleteDoc(doc(db, 'popups', popupId));
        popupCreatedAtRef.current.delete(popupId);
        setPopups((prev) => prev.filter((p) => p.id !== popupId));
        setStorageError(null);
        recordActivity('popup.delete', popupId, 'Deleted popup campaign');
      } catch (error) {
        setStorageError('Failed to delete popup.');
        handleFirestoreError(error, OperationType.DELETE, `popups/${popupId}`);
      }
    },
    [recordActivity]
  );

  const togglePopupEnabled = useCallback(
    async (popupId: string) => {
      const target = popups.find((p) => p.id === popupId);
      if (!target) return;
      const nextEnabled = !target.enabled;
      const updated = { ...target, enabled: nextEnabled, updatedAt: new Date().toISOString() };
      try {
        await patchFirestoreDocField(
          doc(db, 'popups', popupId),
          popupCreatedAtRef.current,
          popupId,
          { enabled: nextEnabled },
          () => cleanPopupPayload(updated, popupId, serverTimestamp()),
          () => cleanPopupPayload(updated, popupId, undefined, true)
        );
        setPopups((prev) => prev.map((p) => (p.id === popupId ? updated : p)));
        setStorageError(null);
        recordActivity('popup.toggle', updated.name, `Enabled -> ${nextEnabled}`);
      } catch (error) {
        setStorageError(`Failed to toggle popup "${target.name}".`);
        handleFirestoreError(error, OperationType.UPDATE, `popups/${popupId}`);
      }
    },
    [popups, recordActivity]
  );

  const addSubscriber = useCallback<CmsContextValue['addSubscriber']>(
    async (email, source, pagePath) => {
      const cleanEmail = utf8Slice(email.trim().toLowerCase(), 180);
      const subId = `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const nowIso = new Date().toISOString();
      const payload = {
        email: cleanEmail,
        source: utf8Slice(source.trim() || 'Newsletter', 80),
        pagePath: utf8Slice(pagePath.trim() || '/', 256),
        createdAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'subscribers', subId), payload);
        const created: CrmSubscriber = {
          id: subId,
          email: payload.email,
          source: payload.source,
          pagePath: payload.pagePath,
          createdAt: nowIso,
        };
        setSubscribers((prev) => [created, ...prev]);
        setStorageError(null);
        return created;
      } catch (error) {
        setStorageError('Failed to save newsletter subscription.');
        handleFirestoreError(error, OperationType.CREATE, `subscribers/${subId}`);
      }
    },
    []
  );

  const deleteSubscriber = useCallback(
    async (subId: string) => {
      try {
        await deleteDoc(doc(db, 'subscribers', subId));
        setSubscribers((prev) => prev.filter((s) => s.id !== subId));
        setStorageError(null);
        recordActivity('subscriber.delete', subId, 'Removed newsletter subscriber');
      } catch (error) {
        setStorageError('Failed to remove subscriber.');
        handleFirestoreError(error, OperationType.DELETE, `subscribers/${subId}`);
      }
    },
    [recordActivity]
  );

  const exportSubscribersCsv = useCallback(() => {
    const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const headers = ['Email', 'Source', 'Page Path', 'Subscribed At'];
    const rows = subscribers.map((s) =>
      [s.email, s.source, s.pagePath, s.createdAt].map(escapeCell).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igdma-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [subscribers]);

  const addLead = useCallback<CmsContextValue['addLead']>(async (input) => {
    const leadId = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nowIso = new Date().toISOString();
    const leadPayload = {
      name: utf8Slice(input.name.trim(), 120),
      email: utf8Slice(input.email.trim(), 180),
      phone: utf8Slice((input.phone ?? '').trim(), 40),
      website: utf8Slice(input.website.trim(), 256),
      services: input.services.slice(0, 25).map((s) => utf8Slice(s, 100)),
      budget: utf8Slice(input.budget, 80),
      message: utf8Slice(input.message.trim(), 2000),
      source: (input.source ?? 'Audit Form') as LeadSource,
      status: input.status ?? 'New',
      internalNotes: utf8Slice((input.internalNotes ?? '').trim(), 2000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const path = `leads/${leadId}`;
    try {
      await setDoc(doc(db, 'leads', leadId), leadPayload);
      const lead: CrmLead = {
        id: leadId,
        name: leadPayload.name,
        email: leadPayload.email,
        phone: leadPayload.phone,
        website: leadPayload.website,
        services: leadPayload.services,
        budget: leadPayload.budget,
        message: leadPayload.message,
        source: leadPayload.source,
        status: leadPayload.status,
        internalNotes: leadPayload.internalNotes,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        leads: [lead, ...prev.leads],
      }));
      setStorageError(null);
      return lead;
    } catch (error) {
      setStorageError('Failed to save lead inquiry to Firestore.');
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  const updateLead = useCallback(
    async (leadId: string, patch: Partial<Omit<CrmLead, 'id' | 'createdAt'>>) => {
      const target = state.leads.find((item) => item.id === leadId);
      if (!target) return;
      const allowedPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (patch.status !== undefined) allowedPatch.status = patch.status;
      if (patch.internalNotes !== undefined) {
        allowedPatch.internalNotes = patch.internalNotes.slice(0, 2000);
      }
      if (patch.phone !== undefined) allowedPatch.phone = patch.phone.slice(0, 40);
      if (patch.website !== undefined) allowedPatch.website = patch.website.slice(0, 256);
      if (patch.budget !== undefined) allowedPatch.budget = patch.budget.slice(0, 80);
      if (patch.message !== undefined) allowedPatch.message = patch.message.slice(0, 2000);
      if (patch.services !== undefined) allowedPatch.services = patch.services.slice(0, 25);

      const path = `leads/${leadId}`;
      try {
        await updateDoc(doc(db, 'leads', leadId), allowedPatch);
        setState((prev) => ({
          ...prev,
          leads: prev.leads.map((item) =>
            item.id === leadId
              ? { ...item, ...patch, updatedAt: new Date().toISOString() }
              : item
          ),
        }));
        setStorageError(null);
        recordActivity(
          'lead.update',
          target.name,
          patch.status ? `Status -> ${patch.status}` : 'Updated CRM details'
        );
      } catch (error) {
        setStorageError('Failed to update lead in Firestore.');
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [state.leads, recordActivity]
  );

  const deleteLead = useCallback(async (leadId: string) => {
    const path = `leads/${leadId}`;
    try {
      await deleteDoc(doc(db, 'leads', leadId));
      leadCreatedAtRef.current.delete(leadId);
      setState((prev) => ({
        ...prev,
        leads: prev.leads.filter((item) => item.id !== leadId),
      }));
      setStorageError(null);
      recordActivity('lead.delete', leadId, 'Removed CRM inquiry');
    } catch (error) {
      setStorageError('Failed to delete lead from Firestore.');
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, [recordActivity]);

  const addMedia = useCallback(async (input: { label: string; url: string; category: string }) => {
    const mediaId = `media-${Date.now()}`;
    const addedAt = new Date().toISOString().slice(0, 10);
    const cleanUrl = input.url.trim().slice(0, 2048);
    const assetPayload = {
      label: (input.label.trim() || 'Untitled asset').slice(0, 140),
      url: cleanUrl,
      category: (input.category || 'Uploads').slice(0, 40),
      builtIn: false,
      addedAt,
      createdAt: serverTimestamp(),
    };
    const path = `media/${mediaId}`;
    try {
      await setDoc(doc(db, 'media', mediaId), assetPayload);
      const asset: MediaAsset = {
        id: mediaId,
        label: assetPayload.label,
        url: assetPayload.url,
        category: assetPayload.category,
        builtIn: false,
        addedAt,
      };
      setState((prev) => ({
        ...prev,
        media: [asset, ...prev.media],
      }));
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to add media asset to Firestore.');
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  const updateMedia = useCallback(
    async (mediaId: string, patch: { label?: string; category?: string; url?: string }) => {
      const allowedPatch: Record<string, unknown> = {};
      if (patch.label !== undefined) allowedPatch.label = patch.label.trim().slice(0, 140);
      if (patch.category !== undefined) allowedPatch.category = patch.category.trim().slice(0, 40);
      if (patch.url !== undefined) allowedPatch.url = patch.url.trim().slice(0, 2048);
      const path = `media/${mediaId}`;
      try {
        await updateDoc(doc(db, 'media', mediaId), allowedPatch);
        setState((prev) => ({
          ...prev,
          media: prev.media.map((item) =>
            item.id === mediaId
              ? {
                  ...item,
                  label:
                    patch.label !== undefined ? String(allowedPatch.label) : item.label,
                  category:
                    patch.category !== undefined ? String(allowedPatch.category) : item.category,
                  url: patch.url !== undefined ? String(allowedPatch.url) : item.url,
                }
              : item
          ),
        }));
        setStorageError(null);
      } catch (error) {
        setStorageError('Failed to update media asset in Firestore.');
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    []
  );

  const deleteMedia = useCallback(async (mediaId: string) => {
    const target = state.media.find((item) => item.id === mediaId);
    if (!target || target.builtIn) return;
    const path = `media/${mediaId}`;
    try {
      await deleteDoc(doc(db, 'media', mediaId));
      setState((prev) => ({
        ...prev,
        media: prev.media.filter((item) => item.id !== mediaId),
      }));
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to delete media asset from Firestore.');
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, [state.media]);

  const addAdmin = useCallback(async (uid: string, email: string) => {
    const cleanUid = uid.trim();
    const cleanEmail = email.trim().toLowerCase();
    const currentUid = auth.currentUser?.uid;
    if (!currentUid) throw new Error('Must be signed in as admin.');
    const path = `admins/${cleanUid}`;
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        email: cleanEmail,
        addedBy: currentUid,
        createdAt: serverTimestamp(),
      });
      setAdmins((prev) => [
        {
          uid: cleanUid,
          email: cleanEmail,
          addedBy: currentUid,
          createdAt: new Date().toISOString(),
        },
        ...prev.filter((item) => item.uid !== cleanUid),
      ]);
      setStorageError(null);
      recordActivity('admin.grant', cleanEmail, `UID: ${cleanUid}`);
    } catch (error) {
      setStorageError('Failed to add admin user to Firestore.');
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, [recordActivity]);

  const removeAdmin = useCallback(async (uid: string) => {
    const path = `admins/${uid}`;
    try {
      await deleteDoc(doc(db, 'admins', uid));
      setAdmins((prev) => prev.filter((item) => item.uid !== uid));
      setStorageError(null);
      recordActivity('admin.revoke', uid, 'Revoked admin access');
    } catch (error) {
      setStorageError('Failed to remove admin access.');
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, [recordActivity]);

  const updateSettings = useCallback(
    async (patch: Partial<SiteSettings>) => {
      const nextSettings: SiteSettings = { ...state.settings, ...patch };
      const path = 'settings/site';
      try {
        await setDoc(doc(db, 'settings', 'site'), cleanSettingsPayload(nextSettings));
        setState((prev) => ({
          ...prev,
          settings: nextSettings,
        }));
        setFirestoreSeeded(true);
        setStorageError(null);
        recordActivity('settings.site', nextSettings.domain, 'Updated brand & hero settings');
      } catch (error) {
        setStorageError('Failed to save site settings to Firestore.');
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [state.settings, recordActivity]
  );

  const updateIntegrations = useCallback(
    async (patch: Partial<IntegrationsConfig>) => {
      const next: IntegrationsConfig = { ...integrations, ...patch };
      try {
        await setDoc(doc(db, 'settings', 'integrations'), cleanIntegrationsPayload(next));
        setIntegrations(next);
        setStorageError(null);
        recordActivity(
          'settings.integrations',
          next.ga4MeasurementId || next.gtmContainerId || 'Google Tags & Chrome',
          `Banner: ${next.announcementEnabled ? 'on' : 'off'} · First-party analytics: ${next.enableFirstPartyAnalytics ? 'on' : 'off'}`
        );
      } catch (error) {
        setStorageError('Failed to save Google integrations & site chrome settings.');
        handleFirestoreError(error, OperationType.WRITE, 'settings/integrations');
      }
    },
    [integrations, recordActivity]
  );

  const recordPageEvent = useCallback(
    async (rawPath: string, eventType: 'pageview' | 'cta_click' | 'audit_submit' = 'pageview') => {
      if (!integrations.enableFirstPartyAnalytics) return;
      const cleanPath = (rawPath || '/').trim().slice(0, 256);
      if (cleanPath.startsWith('/admin')) return;
      if (eventType === 'pageview' && typeof window !== 'undefined') {
        const key = `igdma_pv_${cleanPath}`;
        if (window.sessionStorage.getItem(key)) return;
        window.sessionStorage.setItem(key, '1');
      }
      const eventId = `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const device: 'desktop' | 'mobile' | 'tablet' =
        width < 640 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop';
      const refHost =
        typeof document !== 'undefined' && document.referrer
          ? (() => {
              try {
                return new URL(document.referrer).hostname.slice(0, 256);
              } catch {
                return document.referrer.slice(0, 256);
              }
            })()
          : 'direct';
      try {
        await setDoc(doc(db, 'pageEvents', eventId), {
          path: cleanPath,
          eventType,
          referrer: refHost,
          device,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking first-party telemetry
      }
    },
    [integrations.enableFirstPartyAnalytics]
  );

  const clearPageEvents = useCallback(async () => {
    if (pageEvents.length === 0) return;
    try {
      const batch = writeBatch(db);
      pageEvents.forEach((ev) => {
        batch.delete(doc(db, 'pageEvents', ev.id));
      });
      await batch.commit();
      setPageEvents([]);
      setStorageError(null);
      recordActivity('analytics.clear', 'pageEvents', `Cleared ${pageEvents.length} telemetry events`);
    } catch (error) {
      setStorageError('Failed to clear analytics event log.');
      handleFirestoreError(error, OperationType.DELETE, 'pageEvents/clear');
    }
  }, [pageEvents, recordActivity]);

  // --- RankMath Pro+ SEO Store Mutations ---
  const updateSeoConfig = useCallback(
    async (patch: Partial<GlobalSeoConfig>) => {
      const next: GlobalSeoConfig = { ...seoConfig, ...patch };
      try {
        await setDoc(doc(db, 'settings', 'seo'), cleanSeoConfigPayload(next));
        setSeoConfig(next);
        setStorageError(null);
        recordActivity('seo.config', 'Global SEO Config', 'Updated Schema, robots, sitemap or AI/GEO rules');
      } catch (error) {
        setStorageError('Failed to save SEO configuration to Firestore.');
        handleFirestoreError(error, OperationType.WRITE, 'settings/seo');
      }
    },
    [seoConfig, recordActivity]
  );

  const saveRedirect = useCallback<CmsContextValue['saveRedirect']>(async (input) => {
    const cleanId =
      input.id && /^[a-zA-Z0-9_-]+$/.test(input.id)
        ? input.id
        : `redir-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const sourcePath = input.sourcePath.trim().startsWith('/')
      ? input.sourcePath.trim().slice(0, 512)
      : `/${input.sourcePath.trim()}`.slice(0, 512);
    const baseFields = {
      id: cleanId,
      sourcePath,
      targetUrl: input.targetUrl.trim().slice(0, 2048),
      code: input.code,
      matchType: input.matchType,
      enabled: Boolean(input.enabled),
      notes: input.notes.trim().slice(0, 500),
      hits: Math.max(0, Number(input.hits ?? 0)),
      updatedAt: serverTimestamp(),
    };
    const wasCached = redirectCreatedAtRef.current.has(cleanId);
    try {
      const { isExisting, createdAt } = await upsertFirestoreDoc(
        doc(db, 'redirects', cleanId),
        redirectCreatedAtRef.current,
        cleanId,
        () => ({ ...baseFields, createdAt: serverTimestamp() }),
        () => ({ ...baseFields })
      );
      const nowIso = new Date().toISOString();
      const saved: SeoRedirect = {
        id: cleanId,
        sourcePath: baseFields.sourcePath,
        targetUrl: baseFields.targetUrl,
        code: baseFields.code,
        matchType: baseFields.matchType,
        enabled: baseFields.enabled,
        notes: baseFields.notes,
        hits: baseFields.hits,
        createdAt: createdAt ? createdAt.toDate().toISOString() : nowIso,
        updatedAt: nowIso,
      };
      setRedirects((prev) => {
        const exists = prev.some((r) => r.id === cleanId);
        return exists ? prev.map((r) => (r.id === cleanId ? saved : r)) : [saved, ...prev];
      });
      setStorageError(null);
      recordActivity(
        isExisting ? 'redirect.update' : 'redirect.create',
        baseFields.sourcePath,
        `${baseFields.code} -> ${baseFields.targetUrl || 'gone'}`
      );
      return saved;
    } catch (error) {
      setStorageError('Failed to save redirect rule.');
      handleFirestoreError(error, wasCached ? OperationType.UPDATE : OperationType.CREATE, `redirects/${cleanId}`);
    }
  }, [recordActivity]);

  const deleteRedirect = useCallback(async (redirectId: string) => {
    try {
      await deleteDoc(doc(db, 'redirects', redirectId));
      redirectCreatedAtRef.current.delete(redirectId);
      setRedirects((prev) => prev.filter((r) => r.id !== redirectId));
      setStorageError(null);
      recordActivity('redirect.delete', redirectId, 'Deleted redirect rule');
    } catch (error) {
      setStorageError('Failed to delete redirect rule.');
      handleFirestoreError(error, OperationType.DELETE, `redirects/${redirectId}`);
    }
  }, [recordActivity]);

  const toggleRedirect = useCallback(
    async (redirectId: string) => {
      const target = redirects.find((r) => r.id === redirectId);
      if (!target) return;
      await saveRedirect({ ...target, enabled: !target.enabled });
    },
    [redirects, saveRedirect]
  );

  const saveLinkRule = useCallback<CmsContextValue['saveLinkRule']>(async (input) => {
    const cleanId =
      input.id && /^[a-zA-Z0-9_-]+$/.test(input.id)
        ? input.id
        : `link-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const baseFields = {
      id: cleanId,
      keyword: input.keyword.trim().slice(0, 120),
      targetPath: input.targetPath.trim().slice(0, 512),
      titleAttr: input.titleAttr.trim().slice(0, 160),
      maxPerPage: Math.min(10, Math.max(1, Number(input.maxPerPage || 2))),
      nofollow: Boolean(input.nofollow),
      openInNewTab: Boolean(input.openInNewTab),
      enabled: Boolean(input.enabled),
      updatedAt: serverTimestamp(),
    };
    const wasCached = linkRuleCreatedAtRef.current.has(cleanId);
    try {
      const { createdAt } = await upsertFirestoreDoc(
        doc(db, 'linkRules', cleanId),
        linkRuleCreatedAtRef.current,
        cleanId,
        () => ({ ...baseFields, createdAt: serverTimestamp() }),
        () => ({ ...baseFields })
      );
      const nowIso = new Date().toISOString();
      const saved: InternalLinkRule = {
        id: cleanId,
        keyword: baseFields.keyword,
        targetPath: baseFields.targetPath,
        titleAttr: baseFields.titleAttr,
        maxPerPage: baseFields.maxPerPage,
        nofollow: baseFields.nofollow,
        openInNewTab: baseFields.openInNewTab,
        enabled: baseFields.enabled,
        createdAt: createdAt ? createdAt.toDate().toISOString() : nowIso,
        updatedAt: nowIso,
      };
      setLinkRules((prev) => {
        const exists = prev.some((r) => r.id === cleanId);
        return exists ? prev.map((r) => (r.id === cleanId ? saved : r)) : [saved, ...prev];
      });
      setStorageError(null);
      recordActivity('linkRule.save', baseFields.keyword, `Target -> ${baseFields.targetPath}`);
      return saved;
    } catch (error) {
      setStorageError('Failed to save internal link rule.');
      handleFirestoreError(error, wasCached ? OperationType.UPDATE : OperationType.CREATE, `linkRules/${cleanId}`);
    }
  }, [recordActivity]);

  const deleteLinkRule = useCallback(async (ruleId: string) => {
    try {
      await deleteDoc(doc(db, 'linkRules', ruleId));
      linkRuleCreatedAtRef.current.delete(ruleId);
      setLinkRules((prev) => prev.filter((r) => r.id !== ruleId));
      setStorageError(null);
      recordActivity('linkRule.delete', ruleId, 'Deleted auto-link rule');
    } catch (error) {
      setStorageError('Failed to delete internal link rule.');
      handleFirestoreError(error, OperationType.DELETE, `linkRules/${ruleId}`);
    }
  }, [recordActivity]);

  const toggleLinkRule = useCallback(
    async (ruleId: string) => {
      const target = linkRules.find((r) => r.id === ruleId);
      if (!target) return;
      await saveLinkRule({ ...target, enabled: !target.enabled });
    },
    [linkRules, saveLinkRule]
  );

  const logNotFoundPath = useCallback(async (rawPath: string) => {
    const cleanPath = rawPath.trim().slice(0, 512);
    if (!cleanPath || cleanPath === '/' || cleanPath.startsWith('/admin')) return;
    const logId = `nf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'notFoundLogs', logId), {
        path: cleanPath,
        referrer: (typeof document !== 'undefined' ? document.referrer : '').slice(0, 512),
        hits: 1,
        createdAt: serverTimestamp(),
        lastSeen: serverTimestamp(),
      });
    } catch {
      // Silently ignore telemetry write failures for anonymous visitors
    }
  }, []);

  const deleteNotFoundLog = useCallback(async (logId: string) => {
    try {
      await deleteDoc(doc(db, 'notFoundLogs', logId));
      setNotFoundLogs((prev) => prev.filter((l) => l.id !== logId));
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to delete 404 log entry.');
      handleFirestoreError(error, OperationType.DELETE, `notFoundLogs/${logId}`);
    }
  }, []);

  const clearNotFoundLogs = useCallback(async () => {
    if (notFoundLogs.length === 0) return;
    try {
      const batch = writeBatch(db);
      notFoundLogs.forEach((log) => {
        batch.delete(doc(db, 'notFoundLogs', log.id));
      });
      await batch.commit();
      setNotFoundLogs([]);
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to clear 404 logs.');
      handleFirestoreError(error, OperationType.DELETE, 'notFoundLogs/clear');
    }
  }, [notFoundLogs]);

  const bulkUpdatePostSeo = useCallback(
    async (updates: { id: string; seo: EntitySeo }[]) => {
      if (updates.length === 0) return;
      try {
        const map = new Map(updates.map((u) => [u.id, u.seo]));
        const missingCache = updates.some((u) => !postCreatedAtRef.current.has(u.id));
        const serverHasCreated = new Map<string, boolean>();
        if (missingCache) {
          const snap = await getDocs(query(collection(db, 'posts'), limit(200)));
          snap.forEach((d) => {
            const ts = d.data()?.createdAt;
            serverHasCreated.set(d.id, ts instanceof Timestamp);
            if (ts instanceof Timestamp) postCreatedAtRef.current.set(d.id, ts);
          });
        }
        const batch = writeBatch(db);
        state.posts.forEach((post) => {
          const nextSeo = map.get(post.id);
          if (!nextSeo) return;
          const ref = doc(db, 'posts', post.id);
          const hasCreated = postCreatedAtRef.current.has(post.id) || serverHasCreated.get(post.id);
          if (hasCreated) {
            batch.update(ref, {
              seo: cleanEntitySeoPayload(nextSeo, 'BlogPosting'),
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(
              ref,
              cleanPostPayload({ ...post, seo: nextSeo }, post.id, serverTimestamp())
            );
          }
        });
        await batch.commit();
        const nowIso = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          posts: prev.posts.map((p) =>
            map.has(p.id) ? { ...p, seo: map.get(p.id), updatedAt: nowIso } : p
          ),
        }));
        setStorageError(null);
      } catch (error) {
        setStorageError('Failed to bulk save post SEO settings.');
        handleFirestoreError(error, OperationType.UPDATE, 'posts/bulk-seo');
      }
    },
    [state.posts]
  );

  const bulkUpdateServiceSeo = useCallback(
    async (updates: { id: string; seo: EntitySeo }[]) => {
      if (updates.length === 0) return;
      try {
        const map = new Map(updates.map((u) => [u.id, u.seo]));
        const missingCache = updates.some((u) => !serviceCreatedAtRef.current.has(u.id));
        const serverHasCreated = new Map<string, boolean>();
        if (missingCache) {
          const snap = await getDocs(query(collection(db, 'services'), limit(200)));
          snap.forEach((d) => {
            const ts = d.data()?.createdAt;
            serverHasCreated.set(d.id, ts instanceof Timestamp);
            if (ts instanceof Timestamp) serviceCreatedAtRef.current.set(d.id, ts);
          });
        }
        const batch = writeBatch(db);
        state.services.forEach((service) => {
          const nextSeo = map.get(service.id);
          if (!nextSeo) return;
          const ref = doc(db, 'services', service.id);
          const hasCreated =
            serviceCreatedAtRef.current.has(service.id) || serverHasCreated.get(service.id);
          if (hasCreated) {
            batch.update(ref, {
              seo: cleanEntitySeoPayload(nextSeo, 'Service'),
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(
              ref,
              cleanServicePayload({ ...service, seo: nextSeo }, serverTimestamp())
            );
          }
        });
        await batch.commit();
        setState((prev) => ({
          ...prev,
          services: prev.services.map((s) => (map.has(s.id) ? { ...s, seo: map.get(s.id) } : s)),
        }));
        setStorageError(null);
      } catch (error) {
        setStorageError('Failed to bulk save service SEO settings.');
        handleFirestoreError(error, OperationType.UPDATE, 'services/bulk-seo');
      }
    },
    [state.services]
  );

  const saveAiAgentRun = useCallback<CmsContextValue['saveAiAgentRun']>(
    async (input) => {
      const current = auth.currentUser;
      if (!current || !isAdmin) return null;
      const runId = `airun-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const nowIso = new Date().toISOString();
      const sanitizedActions = (input.actionsSummary || []).slice(0, 12).map((a) => ({
        type: utf8Slice(a.type || 'action', 64),
        targetId: utf8Slice(a.targetId || '', 128),
        label: utf8Slice(a.label || a.type || 'Change', 160),
        status: utf8Slice(a.status || 'planned', 32),
      }));
      const payload = {
        id: runId,
        actorUid: utf8Slice(current.uid, 128),
        actorEmail: utf8Slice(current.email || 'admin@igdma.com', 180),
        modelId: utf8Slice(input.modelId || 'gemini-helium', 120) || 'gemini-helium',
        prompt: utf8Slice(input.prompt.trim() || 'Admin request', 4000) || 'Admin request',
        reply: utf8Slice(input.reply.trim(), 4000),
        actionsSummary: sanitizedActions,
        createdAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'aiAgentRuns', runId), payload);
        const created: AiAgentRun = {
          id: runId,
          actorUid: payload.actorUid,
          actorEmail: payload.actorEmail,
          modelId: payload.modelId,
          prompt: payload.prompt,
          reply: payload.reply,
          actionsSummary: sanitizedActions,
          createdAt: nowIso,
        };
        setAiAgentRuns((prev) => [created, ...prev].slice(0, 40));
        return created;
      } catch (error) {
        console.warn('Could not persist AI agent run log:', error);
        return null;
      }
    },
    [isAdmin]
  );

  const deleteAiAgentRun = useCallback(async (runId: string) => {
    try {
      await deleteDoc(doc(db, 'aiAgentRuns', runId));
      setAiAgentRuns((prev) => prev.filter((r) => r.id !== runId));
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to delete AI agent run log.');
      handleFirestoreError(error, OperationType.DELETE, `aiAgentRuns/${runId}`);
    }
  }, []);

  const clearAiAgentRuns = useCallback(async () => {
    if (aiAgentRuns.length === 0) return;
    try {
      const batch = writeBatch(db);
      aiAgentRuns.forEach((run) => {
        batch.delete(doc(db, 'aiAgentRuns', run.id));
      });
      await batch.commit();
      setAiAgentRuns([]);
      setStorageError(null);
    } catch (error) {
      setStorageError('Failed to clear AI agent run history.');
      handleFirestoreError(error, OperationType.DELETE, 'aiAgentRuns/clear');
    }
  }, [aiAgentRuns]);

  const exportBackupJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igdma-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importBackupJson = useCallback(
    async (jsonText: string) => {
      if (!auth.currentUser || !isAdmin) {
        return { ok: false, error: 'Sign in as admin before importing a backup.' };
      }
      try {
        const parsed = JSON.parse(jsonText) as Partial<CmsState>;
        if (!parsed || typeof parsed !== 'object') {
          return { ok: false, error: 'Backup file must be a valid JSON object.' };
        }
        const fallback = buildDefaultState();
        const nextPosts = Array.isArray(parsed.posts) ? parsed.posts : fallback.posts;
        const nextServices = Array.isArray(parsed.services) ? parsed.services : fallback.services;
        const nextCaseStudies = Array.isArray(parsed.caseStudies)
          ? parsed.caseStudies
          : fallback.caseStudies;
        const nextMedia = Array.isArray(parsed.media) ? parsed.media : fallback.media;
        const nextSettings = parsed.settings
          ? { ...DEFAULT_SETTINGS, ...parsed.settings }
          : DEFAULT_SETTINGS;

        const [existingPostsSnap, existingServicesSnap, existingCasesSnap, existingMediaSnap] =
          await Promise.all([
            getDocs(query(collection(db, 'posts'), limit(200))),
            getDocs(query(collection(db, 'services'), limit(200))),
            getDocs(query(collection(db, 'caseStudies'), limit(200))),
            getDocs(query(collection(db, 'media'), limit(200))),
          ]);

        const postCreatedMap = new Map<string, boolean>();
        existingPostsSnap.forEach((d) => {
          const ts = d.data()?.createdAt;
          postCreatedMap.set(d.id, ts instanceof Timestamp);
          if (ts instanceof Timestamp) postCreatedAtRef.current.set(d.id, ts);
        });

        const serviceCreatedMap = new Map<string, boolean>();
        existingServicesSnap.forEach((d) => {
          const ts = d.data()?.createdAt;
          serviceCreatedMap.set(d.id, ts instanceof Timestamp);
          if (ts instanceof Timestamp) serviceCreatedAtRef.current.set(d.id, ts);
        });

        const caseCreatedMap = new Map<string, boolean>();
        existingCasesSnap.forEach((d) => {
          const ts = d.data()?.createdAt;
          caseCreatedMap.set(d.id, ts instanceof Timestamp);
          if (ts instanceof Timestamp) caseStudyCreatedAtRef.current.set(d.id, ts);
        });

        const existingMediaIds = new Set<string>();
        existingMediaSnap.forEach((d) => existingMediaIds.add(d.id));

        const batch = writeBatch(db);
        nextPosts.forEach((post) => {
          const cleanId = slugify(post.id || post.title) || `post-${Date.now()}`;
          const ref = doc(db, 'posts', cleanId);
          if (postCreatedMap.get(cleanId)) {
            batch.update(ref, cleanPostPayload(post, cleanId));
          } else {
            batch.set(ref, cleanPostPayload(post, cleanId, serverTimestamp()));
          }
        });
        nextServices.forEach((service) => {
          const cleanId = slugify(service.id || service.title) || `service-${Date.now()}`;
          const normalized = { ...service, id: cleanId };
          const ref = doc(db, 'services', cleanId);
          if (serviceCreatedMap.get(cleanId)) {
            batch.update(ref, cleanServicePayload(normalized, undefined, true));
          } else {
            batch.set(ref, cleanServicePayload(normalized, serverTimestamp()));
          }
        });
        nextCaseStudies.forEach((study) => {
          const cleanId = slugify(study.id || study.client) || `case-${Date.now()}`;
          const ref = doc(db, 'caseStudies', cleanId);
          if (caseCreatedMap.get(cleanId)) {
            batch.update(ref, cleanCaseStudyPayload(study, cleanId, undefined, true));
          } else {
            batch.set(ref, cleanCaseStudyPayload(study, cleanId, serverTimestamp()));
          }
        });
        nextMedia.forEach((asset) => {
          if (asset.url && asset.url.length <= 2048) {
            const ref = doc(db, 'media', asset.id);
            if (existingMediaIds.has(asset.id)) {
              batch.update(ref, {
                label: String(asset.label || 'Asset').slice(0, 140),
                url: asset.url.slice(0, 2048),
                category: String(asset.category || 'Uploads').slice(0, 40),
              });
            } else {
              batch.set(ref, {
                label: String(asset.label || 'Asset').slice(0, 140),
                url: asset.url.slice(0, 2048),
                category: String(asset.category || 'Uploads').slice(0, 40),
                builtIn: Boolean(asset.builtIn),
                addedAt: String(asset.addedAt || new Date().toISOString().slice(0, 10)).slice(0, 32),
                createdAt: serverTimestamp(),
              });
            }
          }
        });
        batch.set(doc(db, 'settings', 'site'), cleanSettingsPayload(nextSettings));
        await batch.commit();
        recordActivity(
          'backup.import',
          nextSettings.domain,
          `${nextPosts.length} posts, ${nextServices.length} services, ${nextCaseStudies.length} case studies`
        );
        await refreshAdminData();
        return { ok: true };
      } catch (error) {
        console.error('Import backup failed:', error);
        return { ok: false, error: 'Could not import JSON backup into Firestore.' };
      }
    },
    [isAdmin, refreshAdminData, recordActivity]
  );

  const exportLeadsCsv = useCallback(() => {
    const headers = [
      'Name',
      'Email',
      'Phone',
      'Website',
      'Status',
      'Budget',
      'Services',
      'Source',
      'Message',
      'Internal Notes',
      'Created At',
    ];
    const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = state.leads.map((lead) =>
      [
        lead.name,
        lead.email,
        lead.phone,
        lead.website,
        lead.status,
        lead.budget,
        lead.services.join('; '),
        lead.source,
        lead.message,
        lead.internalNotes,
        lead.createdAt,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igdma-crm-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state.leads]);

  const resetToDefaults = useCallback(async () => {
    await seedDefaultsToFirestore();
  }, [seedDefaultsToFirestore]);

  const value = useMemo<CmsContextValue>(
    () => ({
      posts: state.posts,
      publishedPosts,
      services: state.services,
      activeServices,
      caseStudies: state.caseStudies,
      activeCaseStudies,
      customPages,
      publishedCustomPages,
      pageControl,
      popups,
      activePopups,
      subscribers,
      leads: state.leads,
      media: state.media,
      settings: state.settings,
      integrations,
      pageEvents,
      activityLogs,
      aiAgentRuns,
      storageError,
      clearStorageError: () => setStorageError(null),
      projectId: FIREBASE_PROJECT_ID,
      user,
      authReady,
      isAdmin,
      authError,
      firestoreLoading,
      adminDataLoading,
      firestoreSeeded,
      signInWithGoogle,
      signOutUser,
      refreshAdminData,
      seedDefaultsToFirestore,
      savePost,
      deletePost,
      togglePostStatus,
      duplicatePost,
      bulkUpdatePostStatus,
      bulkDeletePosts,
      saveService,
      deleteService,
      toggleServiceEnabled,
      saveCaseStudy,
      deleteCaseStudy,
      toggleCaseStudyEnabled,
      toggleCaseStudyFeatured,
      updatePageControl,
      saveCustomPage,
      deleteCustomPage,
      toggleCustomPageStatus,
      duplicateCustomPage,
      bulkUpdateCustomPageStatus,
      bulkDeleteCustomPages,
      savePopup,
      deletePopup,
      togglePopupEnabled,
      addSubscriber,
      deleteSubscriber,
      exportSubscribersCsv,
      addLead,
      updateLead,
      deleteLead,
      addMedia,
      updateMedia,
      deleteMedia,
      admins,
      addAdmin,
      removeAdmin,
      updateSettings,
      updateIntegrations,
      recordPageEvent,
      clearPageEvents,
      seoConfig,
      updateSeoConfig,
      redirects,
      saveRedirect,
      deleteRedirect,
      toggleRedirect,
      linkRules,
      saveLinkRule,
      deleteLinkRule,
      toggleLinkRule,
      notFoundLogs,
      logNotFoundPath,
      deleteNotFoundLog,
      clearNotFoundLogs,
      bulkUpdatePostSeo,
      bulkUpdateServiceSeo,
      saveAiAgentRun,
      deleteAiAgentRun,
      clearAiAgentRuns,
      exportBackupJson,
      importBackupJson,
      exportLeadsCsv,
      resetToDefaults,
    }),
    [
      state,
      customPages,
      publishedCustomPages,
      pageControl,
      popups,
      activePopups,
      subscribers,
      admins,
      seoConfig,
      integrations,
      pageEvents,
      activityLogs,
      aiAgentRuns,
      redirects,
      linkRules,
      notFoundLogs,
      publishedPosts,
      activeServices,
      activeCaseStudies,
      storageError,
      user,
      authReady,
      isAdmin,
      authError,
      firestoreLoading,
      adminDataLoading,
      firestoreSeeded,
      signInWithGoogle,
      signOutUser,
      refreshAdminData,
      seedDefaultsToFirestore,
      savePost,
      deletePost,
      togglePostStatus,
      duplicatePost,
      bulkUpdatePostStatus,
      bulkDeletePosts,
      saveService,
      deleteService,
      toggleServiceEnabled,
      saveCaseStudy,
      deleteCaseStudy,
      toggleCaseStudyEnabled,
      toggleCaseStudyFeatured,
      updatePageControl,
      saveCustomPage,
      deleteCustomPage,
      toggleCustomPageStatus,
      duplicateCustomPage,
      bulkUpdateCustomPageStatus,
      bulkDeleteCustomPages,
      savePopup,
      deletePopup,
      togglePopupEnabled,
      addSubscriber,
      deleteSubscriber,
      exportSubscribersCsv,
      addLead,
      updateLead,
      deleteLead,
      addMedia,
      updateMedia,
      deleteMedia,
      addAdmin,
      removeAdmin,
      updateSettings,
      updateIntegrations,
      recordPageEvent,
      clearPageEvents,
      updateSeoConfig,
      saveRedirect,
      deleteRedirect,
      toggleRedirect,
      saveLinkRule,
      deleteLinkRule,
      toggleLinkRule,
      logNotFoundPath,
      deleteNotFoundLog,
      clearNotFoundLogs,
      bulkUpdatePostSeo,
      bulkUpdateServiceSeo,
      saveAiAgentRun,
      deleteAiAgentRun,
      clearAiAgentRuns,
      exportBackupJson,
      importBackupJson,
      exportLeadsCsv,
      resetToDefaults,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside CmsProvider');
  }
  return ctx;
}

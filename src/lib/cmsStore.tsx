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
import { BLOG_ARTICLES, BLOG_IMAGES, BlogArticle } from '../data/blogData';
import { CASE_STUDIES, CaseStudy, IMAGES, SERVICES, ServiceItem } from '../data/agencyData';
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

export interface CrmLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  website: string;
  services: string[];
  budget: string;
  message: string;
  source: 'Audit Form' | 'Manual Entry';
  status: LeadStatus;
  internalNotes: string;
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

function cleanEntitySeoPayload(seo: EntitySeo | undefined, defaultSchema: 'BlogPosting' | 'Service') {
  const m = mergeEntitySeo(seo, defaultSchema);
  return {
    metaTitle: m.metaTitle.slice(0, 200),
    metaDescription: m.metaDescription.slice(0, 500),
    focusKeywords: m.focusKeywords.slice(0, 8),
    canonicalUrl: m.canonicalUrl.slice(0, 2048),
    robots: {
      index: Boolean(m.robots.index),
      follow: Boolean(m.robots.follow),
      noarchive: Boolean(m.robots.noarchive),
      nosnippet: Boolean(m.robots.nosnippet),
      maxSnippet: String(m.robots.maxSnippet || '-1').slice(0, 16),
      maxImagePreview: m.robots.maxImagePreview,
    },
    schemaType: m.schemaType,
    ogTitle: m.ogTitle.slice(0, 200),
    ogDescription: m.ogDescription.slice(0, 500),
    ogImage: m.ogImage.slice(0, 2048),
    twitterCard: m.twitterCard,
    breadcrumbTitle: m.breadcrumbTitle.slice(0, 120),
    pillarContent: Boolean(m.pillarContent),
    faqs: m.faqs.slice(0, 20).map((f) => ({
      question: String(f.question ?? '').slice(0, 300),
      answer: String(f.answer ?? '').slice(0, 1200),
    })),
    howToSteps: m.howToSteps.slice(0, 20).map((s) => ({
      name: String(s.name ?? '').slice(0, 200),
      text: String(s.text ?? '').slice(0, 1000),
    })),
    ratingValue: String(m.ratingValue ?? '').slice(0, 16),
    ratingCount: String(m.ratingCount ?? '').slice(0, 16),
  };
}

function cleanSeoConfigPayload(config: GlobalSeoConfig) {
  return {
    titleSeparator: (config.titleSeparator || '—').slice(0, 8),
    homeTitle: (config.homeTitle || '').slice(0, 160),
    homeDescription: (config.homeDescription || '').slice(0, 400),
    postTitleTemplate: (config.postTitleTemplate || '%title% %sep% %sitename%').slice(0, 160),
    serviceTitleTemplate: (config.serviceTitleTemplate || '%title% %sep% %sitename%').slice(0, 160),
    defaultOgImage: (config.defaultOgImage || '').slice(0, 2048),
    twitterHandle: (config.twitterHandle || '').slice(0, 64),
    googleVerification: (config.googleVerification || '').slice(0, 160),
    bingVerification: (config.bingVerification || '').slice(0, 160),
    yandexVerification: (config.yandexVerification || '').slice(0, 160),
    pinterestVerification: (config.pinterestVerification || '').slice(0, 160),
    baiduVerification: (config.baiduVerification || '').slice(0, 160),
    orgType: (config.orgType || 'ProfessionalService').slice(0, 64),
    orgName: (config.orgName || '').slice(0, 160),
    orgAlternateName: (config.orgAlternateName || '').slice(0, 200),
    orgLogo: (config.orgLogo || '').slice(0, 2048),
    priceRange: (config.priceRange || '').slice(0, 40),
    streetAddress: (config.streetAddress || '').slice(0, 240),
    locality: (config.locality || '').slice(0, 100),
    postalCode: (config.postalCode || '').slice(0, 32),
    country: (config.country || '').slice(0, 64),
    latitude: (config.latitude || '').slice(0, 32),
    longitude: (config.longitude || '').slice(0, 32),
    openingHours: (config.openingHours || '').slice(0, 120),
    foundingDate: (config.foundingDate || '').slice(0, 32),
    founders: (config.founders || []).map((f) => String(f).trim()).filter(Boolean).slice(0, 10),
    areaServed: (config.areaServed || '').slice(0, 120),
    sameAs: (config.sameAs || []).map((s) => String(s).trim()).filter(Boolean).slice(0, 15),
    includePosts: Boolean(config.includePosts),
    includeServices: Boolean(config.includeServices),
    includeStaticPages: Boolean(config.includeStaticPages),
    includeImages: Boolean(config.includeImages),
    excludedPaths: (config.excludedPaths || []).map((p) => String(p).trim()).filter(Boolean).slice(0, 50),
    defaultChangeFreq: (config.defaultChangeFreq || 'monthly').slice(0, 24),
    defaultPriority: (config.defaultPriority || '0.8').slice(0, 8),
    robotsTxtCustom: (config.robotsTxtCustom || '').slice(0, 4000),
    aiCrawlersPolicy:
      config.aiCrawlersPolicy === 'allowAll' || config.aiCrawlersPolicy === 'restrictTraining'
        ? config.aiCrawlersPolicy
        : 'allowSearchOnly',
    enableLlmsTxt: Boolean(config.enableLlmsTxt),
    brandEntityBio: (config.brandEntityBio || '').slice(0, 2000),
    llmsTxtCustomNotes: (config.llmsTxtCustomNotes || '').slice(0, 4000),
    hreflangEntries: (config.hreflangEntries || [])
      .slice(0, 20)
      .map((e) => ({ lang: String(e.lang ?? '').slice(0, 24), url: String(e.url ?? '').slice(0, 512) })),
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
    category: post.category.slice(0, 64),
    publishedDate: (post.publishedDate || '').slice(0, 40) || 'Dec 30, 2026',
    readTime: (post.readTime || '').slice(0, 32) || '5 min read',
    featured: Boolean(post.featured),
    editorsPick: Boolean(post.editorsPick),
    title: post.title.trim().slice(0, 200),
    deck: (post.deck || '').trim().slice(0, 600),
    excerpt: (post.excerpt || '').trim().slice(0, 500),
    author: (post.author || 'IGDMA Team').trim().slice(0, 100),
    authorRole: (post.authorRole || '').trim().slice(0, 120),
    authorLocation: (post.authorLocation || '').trim().slice(0, 100),
    image: (post.image || '').trim().slice(0, 2048),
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
    index: (service.index || '').slice(0, 16),
    category: service.category.slice(0, 32),
    categoryLabel: service.categoryLabel.slice(0, 64),
    title: service.title.trim().slice(0, 140),
    shortDescription: (service.shortDescription || '').trim().slice(0, 500),
    fullDescription: (service.fullDescription || '').trim().slice(0, 2500),
    whoItsFor: (service.whoItsFor || '').trim().slice(0, 500),
    flagship: Boolean(service.flagship),
    metaNote: (service.metaNote || '').trim().slice(0, 200),
    deliverables: (service.deliverables || []).map((d) => String(d)).slice(0, 20),
    processSteps: (service.processSteps || []).map((p) => String(p)).slice(0, 12),
    stack: (service.stack || []).map((s) => String(s)).slice(0, 20),
    timeline: (service.timeline || '').trim().slice(0, 100),
    typicalOutcome: (service.typicalOutcome || '').trim().slice(0, 200),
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
    base.image = service.image.trim().slice(0, 2048);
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
  const base: Record<string, unknown> = {
    id: cleanId,
    client: study.client.trim().slice(0, 140),
    industry: study.industry.trim().slice(0, 120),
    category: study.category,
    timeframe: (study.timeframe || '6 Months').trim().slice(0, 64),
    headline: study.headline.trim().slice(0, 220),
    challenge: (study.challenge || '').trim().slice(0, 1500),
    strategy: (study.strategy || '').trim().slice(0, 1500),
    summary: (study.summary || '').trim().slice(0, 1500),
    metricPrimary: (study.metricPrimary || '+100%').trim().slice(0, 40),
    metricPrimaryLabel: (study.metricPrimaryLabel || 'Primary outcome').trim().slice(0, 100),
    metricSecondary: (study.metricSecondary || '').trim().slice(0, 40),
    metricSecondaryLabel: (study.metricSecondaryLabel || '').trim().slice(0, 100),
    servicesUsed: (study.servicesUsed || []).map((s) => String(s)).slice(0, 12),
    featured: Boolean(study.featured),
    enabled: Boolean(study.enabled),
    updatedAt: serverTimestamp(),
  };
  if (createdAtValue !== undefined) {
    base.createdAt = createdAtValue;
  }
  if (study.image && study.image.trim()) {
    base.image = study.image.trim().slice(0, 2048);
  } else if (forUpdate) {
    base.image = deleteField();
  }
  return base;
}

function cleanIntegrationsPayload(config: IntegrationsConfig) {
  return {
    ga4MeasurementId: (config.ga4MeasurementId || '').trim().slice(0, 32),
    gtmContainerId: (config.gtmContainerId || '').trim().slice(0, 32),
    googleAdsConversionId: (config.googleAdsConversionId || '').trim().slice(0, 40),
    clarityProjectId: (config.clarityProjectId || '').trim().slice(0, 32),
    enableFirstPartyAnalytics: Boolean(config.enableFirstPartyAnalytics),
    announcementEnabled: Boolean(config.announcementEnabled),
    announcementText: (config.announcementText || '').trim().slice(0, 180),
    announcementCtaLabel: (config.announcementCtaLabel || '').trim().slice(0, 40),
    announcementCtaPath: (config.announcementCtaPath || '').trim().slice(0, 256),
    headerCtaLabel: (config.headerCtaLabel || 'Free Audit').trim().slice(0, 40),
    headerCtaPath: (config.headerCtaPath || '/contact').trim().slice(0, 256),
    footerNewsletterHeading: (
      config.footerNewsletterHeading || 'Monthly Search & Growth Briefing'
    )
      .trim()
      .slice(0, 120),
    maintenanceNoticeEnabled: Boolean(config.maintenanceNoticeEnabled),
    maintenanceNoticeText: (config.maintenanceNoticeText || '').trim().slice(0, 240),
    customHeadMeta: (config.customHeadMeta || [])
      .filter((m) => m.name.trim() && m.content.trim())
      .slice(0, 10)
      .map((m) => ({
        name: String(m.name).trim().slice(0, 64),
        content: String(m.content).trim().slice(0, 300),
      })),
    updatedAt: serverTimestamp(),
  };
}

function cleanSettingsPayload(settings: SiteSettings) {
  return {
    brandName: settings.brandName.trim().slice(0, 60) || 'igdma',
    fullName: settings.fullName.trim().slice(0, 160) || DEFAULT_SETTINGS.fullName,
    domain: settings.domain.trim().slice(0, 120) || DEFAULT_SETTINGS.domain,
    tagline: settings.tagline.trim().slice(0, 400),
    heroEyebrow: settings.heroEyebrow.trim().slice(0, 160),
    heroHeadline: settings.heroHeadline.trim().slice(0, 180) || DEFAULT_SETTINGS.heroHeadline,
    heroSubheadline: settings.heroSubheadline.trim().slice(0, 600),
    email: settings.email.trim().slice(0, 180) || DEFAULT_SETTINGS.email,
    phone: settings.phone.trim().slice(0, 40),
    whatsappDisplay: settings.whatsappDisplay.trim().slice(0, 40),
    whatsappUrl: settings.whatsappUrl.trim().slice(0, 256),
    address: settings.address.trim().slice(0, 240),
    officeHours: settings.officeHours.trim().slice(0, 120),
    facebook: settings.facebook.trim().slice(0, 256),
    instagram: settings.instagram.trim().slice(0, 256),
    youtube: settings.youtube.trim().slice(0, 256),
    pinterest: settings.pinterest.trim().slice(0, 256),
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
  leads: CrmLead[];
  media: MediaAsset[];
  settings: SiteSettings;
  integrations: IntegrationsConfig;
  pageEvents: PageEvent[];
  activityLogs: ActivityLog[];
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
  addLead: (input: {
    name: string;
    email: string;
    phone?: string;
    website: string;
    services: string[];
    budget: string;
    message: string;
    source?: 'Audit Form' | 'Manual Entry';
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

  if (existsOnServer && hasServerCreatedAt) {
    try {
      await updateDoc(docRef, buildUpdatePayload());
      return { isExisting: true, createdAt: cachedCreated };
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code !== 'not-found') {
        throw err;
      }
      existsOnServer = false;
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

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CmsState>(() => buildDefaultState());
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [seoConfig, setSeoConfig] = useState<GlobalSeoConfig>(DEFAULT_GLOBAL_SEO);
  const [integrations, setIntegrations] = useState<IntegrationsConfig>(DEFAULT_INTEGRATIONS);
  const [redirects, setRedirects] = useState<SeoRedirect[]>([]);
  const [linkRules, setLinkRules] = useState<InternalLinkRule[]>([]);
  const [notFoundLogs, setNotFoundLogs] = useState<NotFoundLog[]>([]);
  const [pageEvents, setPageEvents] = useState<PageEvent[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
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
          settingsSnap,
          seoSnap,
          integrationsSnap,
          redirectsSnap,
          linkRulesSnap,
        ] = await Promise.all([
          getDocs(query(collection(db, 'posts'), where('status', '==', 'published'), limit(100))),
          getDocs(query(collection(db, 'services'), where('enabled', '==', true), limit(100))),
          getDocs(query(collection(db, 'caseStudies'), where('enabled', '==', true), limit(100))),
          getDoc(doc(db, 'settings', 'site')),
          getDoc(doc(db, 'settings', 'seo')),
          getDoc(doc(db, 'settings', 'integrations')),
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
        leadsSnap,
        mediaSnap,
        settingsSnap,
        adminsSnap,
        seoSnap,
        integrationsSnap,
        redirectsSnap,
        linkRulesSnap,
        notFoundSnap,
        pageEventsSnap,
        activityLogsSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'posts'), limit(100))),
        getDocs(query(collection(db, 'services'), limit(100))),
        getDocs(query(collection(db, 'caseStudies'), limit(100))),
        getDocs(query(collection(db, 'leads'), limit(100))),
        getDocs(query(collection(db, 'media'), limit(100))),
        getDoc(doc(db, 'settings', 'site')),
        getDocs(query(collection(db, 'admins'), limit(100))),
        getDoc(doc(db, 'settings', 'seo')),
        getDoc(doc(db, 'settings', 'integrations')),
        getDocs(query(collection(db, 'redirects'), limit(100))),
        getDocs(query(collection(db, 'linkRules'), limit(100))),
        getDocs(query(collection(db, 'notFoundLogs'), limit(100))),
        getDocs(query(collection(db, 'pageEvents'), limit(250))),
        getDocs(query(collection(db, 'activityLogs'), limit(150))),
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
          source: data.source === 'Manual Entry' ? 'Manual Entry' : 'Audit Form',
          status: (data.status as LeadStatus) || 'New',
          internalNotes: String(data.internalNotes ?? ''),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        });
      });
      loadedLeads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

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
      await savePost({ ...target, status: nextStatus }, postId);
    },
    [state.posts, savePost]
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
      await saveService({ ...target, enabled: !target.enabled });
    },
    [state.services, saveService]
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
      await saveCaseStudy({ ...target, enabled: !target.enabled }, studyId);
    },
    [state.caseStudies, saveCaseStudy]
  );

  const toggleCaseStudyFeatured = useCallback(
    async (studyId: string) => {
      const target = state.caseStudies.find((item) => item.id === studyId);
      if (!target) return;
      await saveCaseStudy({ ...target, featured: !target.featured }, studyId);
    },
    [state.caseStudies, saveCaseStudy]
  );

  const addLead = useCallback<CmsContextValue['addLead']>(async (input) => {
    const leadId = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nowIso = new Date().toISOString();
    const leadPayload = {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 180),
      phone: (input.phone ?? '').trim().slice(0, 40),
      website: input.website.trim().slice(0, 256),
      services: input.services.slice(0, 25),
      budget: input.budget.slice(0, 80),
      message: input.message.trim().slice(0, 2000),
      source: input.source ?? 'Audit Form',
      status: input.status ?? 'New',
      internalNotes: (input.internalNotes ?? '').trim().slice(0, 2000),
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
      leads: state.leads,
      media: state.media,
      settings: state.settings,
      integrations,
      pageEvents,
      activityLogs,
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
      exportBackupJson,
      importBackupJson,
      exportLeadsCsv,
      resetToDefaults,
    }),
    [
      state,
      admins,
      seoConfig,
      integrations,
      pageEvents,
      activityLogs,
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

import { BlogArticle, BLOG_IMAGES } from '../data/blogData';
import { IMAGES, ServiceCategory } from '../data/agencyData';
import {
  BuiltInPageControl,
  CmsCaseStudy,
  CmsCustomPage,
  CmsPopup,
  CmsPost,
  CmsService,
  CrmLead,
  IntegrationsConfig,
  LeadStatus,
  PageControlConfig,
  SiteSettings,
  slugify,
  useCms,
} from './cmsStore';
import {
  EntitySeo,
  GlobalSeoConfig,
  InternalLinkRule,
  mergeEntitySeo,
  RedirectCode,
  RedirectMatchType,
  SeoRedirect,
} from './seoEngine';

export interface FreeModelOption {
  id: string;
  label: string;
  provider: 'gemini' | 'groq' | 'openrouter' | 'ollama';
  model: string;
  tier: string;
  description: string;
  available: boolean;
}

export interface AgentActionItem {
  id: string;
  type: string;
  targetId: string;
  label: string;
  summary: string;
  payload: Record<string, unknown>;
}

export type UndoSnapshot =
  | { kind: 'delete_custom_page'; id: string }
  | { kind: 'restore_custom_page'; page: CmsCustomPage }
  | { kind: 'restore_page_control'; pageControl: PageControlConfig }
  | { kind: 'delete_post'; id: string }
  | { kind: 'restore_post'; post: CmsPost }
  | { kind: 'delete_service'; id: string }
  | { kind: 'restore_service'; service: CmsService }
  | { kind: 'delete_case_study'; id: string }
  | { kind: 'restore_case_study'; study: CmsCaseStudy }
  | { kind: 'delete_popup'; id: string }
  | { kind: 'restore_popup'; popup: CmsPopup }
  | { kind: 'restore_settings'; settings: SiteSettings }
  | { kind: 'restore_seo_config'; seoConfig: GlobalSeoConfig }
  | { kind: 'delete_redirect'; id: string }
  | { kind: 'restore_redirect'; redirect: SeoRedirect }
  | { kind: 'delete_link_rule'; id: string }
  | { kind: 'restore_link_rule'; linkRule: InternalLinkRule }
  | { kind: 'restore_integrations'; integrations: IntegrationsConfig }
  | { kind: 'restore_lead'; leadId: string; previous: Partial<Omit<CrmLead, 'id' | 'createdAt'>> }
  | { kind: 'none' };

export type AdminTargetTab =
  | 'dashboard'
  | 'analytics'
  | 'posts'
  | 'services'
  | 'caseStudies'
  | 'pages'
  | 'popups'
  | 'leads'
  | 'media'
  | 'seo'
  | 'integrations'
  | 'activity'
  | 'team'
  | 'settings';

export interface AgentNavigationTarget {
  adminTab?: AdminTargetTab;
  entityId?: string;
  publicPath?: string;
}

export interface AgentExecutionResult {
  status: 'applied' | 'failed';
  message: string;
  targetTab?: AdminTargetTab;
  entityId?: string;
  publicPath?: string;
  undoSnapshot: UndoSnapshot;
}

type CmsHandle = ReturnType<typeof useCms>;

const VALID_POST_CATEGORIES: Exclude<BlogArticle['category'], 'All' | 'Saved'>[] = [
  'AI Search & GEO',
  'Technical SEO',
  'Paid Media',
  'Analytics & Data',
  'Creative & Content',
  'Company News',
];

function normalizePostCategory(
  raw: unknown,
  fallback: Exclude<BlogArticle['category'], 'All' | 'Saved'> = 'AI Search & GEO'
): Exclude<BlogArticle['category'], 'All' | 'Saved'> {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  if ((VALID_POST_CATEGORIES as string[]).includes(trimmed)) {
    return trimmed as Exclude<BlogArticle['category'], 'All' | 'Saved'>;
  }
  const lower = trimmed.toLowerCase();
  if (lower.includes('ai') || lower.includes('geo')) return 'AI Search & GEO';
  if (lower.includes('seo') || lower.includes('tech')) return 'Technical SEO';
  if (lower.includes('paid') || lower.includes('ads') || lower.includes('ppc')) return 'Paid Media';
  if (lower.includes('analytic') || lower.includes('data') || lower.includes('ga4'))
    return 'Analytics & Data';
  if (lower.includes('content') || lower.includes('creative') || lower.includes('pr'))
    return 'Creative & Content';
  if (lower.includes('news') || lower.includes('company')) return 'Company News';
  return fallback;
}

function normalizeServiceCategory(
  raw: unknown,
  fallback: Exclude<ServiceCategory, 'all'> = 'seo'
): Exclude<ServiceCategory, 'all'> {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  const lower = raw.trim().toLowerCase();
  if (
    lower === 'seo' ||
    lower === 'paid' ||
    lower === 'content' ||
    lower === 'social' ||
    lower === 'web' ||
    lower === 'data'
  ) {
    return lower;
  }
  if (lower.includes('analytic')) return 'data';
  return fallback;
}

function mergePartialSeo(
  existing: EntitySeo | undefined,
  incoming: unknown,
  defaultSchema: 'BlogPosting' | 'Service' | 'WebPage'
): EntitySeo | undefined {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    return existing;
  }
  const inc = incoming as Record<string, unknown>;
  const base = mergeEntitySeo(existing, defaultSchema);
  return mergeEntitySeo(
    {
      ...base,
      ...(typeof inc.metaTitle === 'string' ? { metaTitle: inc.metaTitle } : {}),
      ...(typeof inc.metaDescription === 'string' ? { metaDescription: inc.metaDescription } : {}),
      ...(Array.isArray(inc.focusKeywords)
        ? { focusKeywords: inc.focusKeywords.map(String).filter(Boolean).slice(0, 8) }
        : {}),
      ...(typeof inc.canonicalUrl === 'string' ? { canonicalUrl: inc.canonicalUrl } : {}),
      ...(typeof inc.schemaType === 'string' ? { schemaType: inc.schemaType as EntitySeo['schemaType'] } : {}),
      ...(typeof inc.ogTitle === 'string' ? { ogTitle: inc.ogTitle } : {}),
      ...(typeof inc.ogDescription === 'string' ? { ogDescription: inc.ogDescription } : {}),
      ...(typeof inc.ogImage === 'string' ? { ogImage: inc.ogImage } : {}),
      ...(inc.twitterCard === 'summary' || inc.twitterCard === 'summary_large_image'
        ? { twitterCard: inc.twitterCard }
        : {}),
      ...(typeof inc.breadcrumbTitle === 'string' ? { breadcrumbTitle: inc.breadcrumbTitle } : {}),
      ...(typeof inc.pillarContent === 'boolean' ? { pillarContent: inc.pillarContent } : {}),
      ...(Array.isArray(inc.faqs)
        ? {
            faqs: inc.faqs
              .filter((f): f is Record<string, unknown> => Boolean(f) && typeof f === 'object')
              .map((f) => ({
                question: String(f.question ?? ''),
                answer: String(f.answer ?? ''),
              }))
              .filter((f) => f.question && f.answer),
          }
        : {}),
      ...(Array.isArray(inc.howToSteps)
        ? {
            howToSteps: inc.howToSteps
              .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
              .map((s) => ({
                name: String(s.name ?? ''),
                text: String(s.text ?? ''),
              }))
              .filter((s) => s.name && s.text),
          }
        : {}),
      ...(inc.robots && typeof inc.robots === 'object'
        ? {
            robots: {
              ...base.robots,
              ...(typeof (inc.robots as Record<string, unknown>).index === 'boolean'
                ? { index: Boolean((inc.robots as Record<string, unknown>).index) }
                : {}),
              ...(typeof (inc.robots as Record<string, unknown>).follow === 'boolean'
                ? { follow: Boolean((inc.robots as Record<string, unknown>).follow) }
                : {}),
            },
          }
        : {}),
    },
    defaultSchema
  );
}

function asStringArray(value: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.map((v) => String(v).trim()).filter(Boolean);
}

export function buildCompactSiteContext(cms: CmsHandle) {
  return {
    settings: {
      brandName: cms.settings.brandName,
      fullName: cms.settings.fullName,
      domain: cms.settings.domain,
      tagline: cms.settings.tagline,
      heroEyebrow: cms.settings.heroEyebrow,
      heroHeadline: cms.settings.heroHeadline,
      heroSubheadline: cms.settings.heroSubheadline,
      email: cms.settings.email,
      phone: cms.settings.phone,
    },
    builtInPages: cms.pageControl.pages.map((p) => ({
      id: p.id,
      path: p.path,
      label: p.label,
      customTitle: p.customTitle,
      status: p.status,
      showInNav: p.showInNav,
      showInFooter: p.showInFooter,
      navOrder: p.navOrder,
      noindex: p.noindex,
    })),
    homepageProof: {
      heroMetricsCount: cms.pageControl.heroMetrics.length,
      clientBrands: cms.pageControl.clientBrands,
      testimonialsCount: cms.pageControl.testimonials.length,
    },
    customPages: cms.customPages.slice(0, 30).map((cp) => ({
      id: cp.id,
      title: cp.title,
      navLabel: cp.navLabel,
      status: cp.status,
      showInNav: cp.showInNav,
      showInFooter: cp.showInFooter,
    })),
    posts: cms.posts.slice(0, 35).map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      status: p.status,
      featured: Boolean(p.featured),
    })),
    services: cms.services.slice(0, 35).map((s) => ({
      id: s.id,
      index: s.index,
      title: s.title,
      category: s.category,
      enabled: s.enabled,
    })),
    caseStudies: cms.caseStudies.slice(0, 25).map((c) => ({
      id: c.id,
      client: c.client,
      category: c.category,
      metricPrimary: c.metricPrimary,
      enabled: c.enabled,
      featured: c.featured,
    })),
    popups: cms.popups.slice(0, 20).map((pop) => ({
      id: pop.id,
      name: pop.name,
      enabled: pop.enabled,
      layout: pop.layout,
      triggerType: pop.triggerType,
    })),
    integrations: {
      announcementEnabled: cms.integrations.announcementEnabled,
      announcementText: cms.integrations.announcementText,
      headerCtaLabel: cms.integrations.headerCtaLabel,
      headerCtaPath: cms.integrations.headerCtaPath,
      enableFirstPartyAnalytics: cms.integrations.enableFirstPartyAnalytics,
    },
    seoConfig: {
      titleSeparator: cms.seoConfig.titleSeparator,
      homeTitle: cms.seoConfig.homeTitle,
      homeDescription: cms.seoConfig.homeDescription,
      aiCrawlersPolicy: cms.seoConfig.aiCrawlersPolicy,
      enableLlmsTxt: cms.seoConfig.enableLlmsTxt,
      enable404Monitor: cms.seoConfig.enable404Monitor,
      enableClientRedirects: cms.seoConfig.enableClientRedirects,
      autoInternalLinking: cms.seoConfig.autoInternalLinking,
    },
    redirects: cms.redirects.slice(0, 20).map((r) => ({
      id: r.id,
      sourcePath: r.sourcePath,
      targetUrl: r.targetUrl,
      code: r.code,
      enabled: r.enabled,
    })),
    linkRules: cms.linkRules.slice(0, 20).map((lr) => ({
      id: lr.id,
      keyword: lr.keyword,
      targetPath: lr.targetPath,
      enabled: lr.enabled,
    })),
    mediaLibrary: cms.media.slice(0, 15).map((m) => ({
      label: m.label,
      category: m.category,
      url: m.url,
    })),
    leadsSummary: cms.leads.slice(0, 15).map((l) => ({
      id: l.id,
      name: l.name,
      email: l.email,
      status: l.status,
      budget: l.budget,
    })),
  };
}

export async function executeAgentAction(
  action: AgentActionItem,
  cms: CmsHandle,
  onNavigate?: (nav: AgentNavigationTarget) => void
): Promise<AgentExecutionResult> {
  const payload = action.payload || {};

  try {
    switch (action.type) {
      case 'save_custom_page': {
        const rawId = String(payload.id || action.targetId || payload.title || '');
        const cleanId = slugify(rawId) || `page-${Date.now().toString(36)}`;
        const existing = cms.customPages.find((p) => p.id === cleanId);
        const nowIso = new Date().toISOString();

        const rawSections = Array.isArray(payload.sections)
          ? payload.sections
              .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
              .map((s) => ({
                heading: String(s.heading ?? '').trim() || 'Overview',
                body: String(s.body ?? '').trim(),
              }))
              .filter((s) => s.heading || s.body)
          : undefined;

        const nextTitle =
          typeof payload.title === 'string' && payload.title.trim()
            ? payload.title.trim()
            : existing?.title || 'New Landing Page';

        const merged: CmsCustomPage = {
          id: cleanId,
          title: nextTitle,
          navLabel:
            typeof payload.navLabel === 'string' && payload.navLabel.trim()
              ? payload.navLabel.trim()
              : existing?.navLabel || nextTitle.slice(0, 40),
          eyebrow:
            typeof payload.eyebrow === 'string'
              ? payload.eyebrow
              : existing?.eyebrow || 'IGDMA · Growth Solutions',
          headline:
            typeof payload.headline === 'string' && payload.headline.trim()
              ? payload.headline.trim()
              : existing?.headline || nextTitle,
          subheadline:
            typeof payload.subheadline === 'string'
              ? payload.subheadline
              : existing?.subheadline || '',
          heroImage:
            typeof payload.heroImage === 'string'
              ? payload.heroImage.trim() || undefined
              : existing?.heroImage,
          sections: rawSections ?? existing?.sections ?? [],
          ctaLabel:
            typeof payload.ctaLabel === 'string'
              ? payload.ctaLabel
              : existing?.ctaLabel || 'Request Free Audit',
          ctaPath:
            typeof payload.ctaPath === 'string'
              ? payload.ctaPath
              : existing?.ctaPath || '/contact',
          status:
            payload.status === 'draft' || payload.status === 'published'
              ? payload.status
              : existing?.status || 'published',
          showInNav:
            typeof payload.showInNav === 'boolean' ? payload.showInNav : existing?.showInNav ?? false,
          showInFooter:
            typeof payload.showInFooter === 'boolean'
              ? payload.showInFooter
              : existing?.showInFooter ?? true,
          noindex:
            typeof payload.noindex === 'boolean' ? payload.noindex : existing?.noindex ?? false,
          seo: mergePartialSeo(existing?.seo, payload.seo, 'WebPage'),
          createdAt: existing?.createdAt || nowIso,
          updatedAt: nowIso,
        };

        await cms.saveCustomPage(merged, existing ? existing.id : undefined);
        return {
          status: 'applied',
          message: existing ? `Updated /p/${cleanId}` : `Created custom page /p/${cleanId}`,
          targetTab: 'pages',
          entityId: cleanId,
          publicPath: `/p/${cleanId}`,
          undoSnapshot: existing
            ? { kind: 'restore_custom_page', page: existing }
            : { kind: 'delete_custom_page', id: cleanId },
        };
      }

      case 'delete_custom_page': {
        const targetId = slugify(String(payload.id || action.targetId || ''));
        const existing = cms.customPages.find((p) => p.id === targetId);
        if (!existing) {
          return {
            status: 'failed',
            message: `Custom page "${targetId}" was not found.`,
            undoSnapshot: { kind: 'none' },
          };
        }
        await cms.deleteCustomPage(existing.id);
        return {
          status: 'applied',
          message: `Deleted custom page /p/${existing.id}`,
          targetTab: 'pages',
          undoSnapshot: { kind: 'restore_custom_page', page: existing },
        };
      }

      case 'update_built_in_page': {
        const prevControl: PageControlConfig = JSON.parse(JSON.stringify(cms.pageControl));
        const targetId = String(payload.id || action.targetId || '').trim();
        const idx = cms.pageControl.pages.findIndex(
          (p) => p.id === targetId || p.path === targetId
        );
        if (idx === -1) {
          return {
            status: 'failed',
            message: `Built-in page "${targetId}" was not found.`,
            undoSnapshot: { kind: 'none' },
          };
        }
        const current = cms.pageControl.pages[idx];
        const updatedPage: BuiltInPageControl = {
          ...current,
          ...(typeof payload.label === 'string' && payload.label.trim()
            ? { label: payload.label.trim() }
            : {}),
          ...(typeof payload.customTitle === 'string'
            ? { customTitle: payload.customTitle.trim() }
            : {}),
          ...(payload.status === 'live' ||
          payload.status === 'hidden' ||
          payload.status === 'maintenance'
            ? { status: payload.status }
            : {}),
          ...(typeof payload.showInNav === 'boolean' ? { showInNav: payload.showInNav } : {}),
          ...(typeof payload.showInFooter === 'boolean'
            ? { showInFooter: payload.showInFooter }
            : {}),
          ...(typeof payload.navOrder === 'number' && Number.isFinite(payload.navOrder)
            ? { navOrder: Math.round(payload.navOrder) }
            : {}),
          ...(typeof payload.noindex === 'boolean' ? { noindex: payload.noindex } : {}),
          ...(typeof payload.maintenanceMessage === 'string'
            ? { maintenanceMessage: payload.maintenanceMessage }
            : {}),
          ...(payload.seo ? { seo: mergePartialSeo(current.seo, payload.seo, 'WebPage') } : {}),
        };
        const nextPages = cms.pageControl.pages.map((p, i) => (i === idx ? updatedPage : p));
        await cms.updatePageControl({ pages: nextPages });
        return {
          status: 'applied',
          message: `Updated ${updatedPage.label} (${updatedPage.path})`,
          targetTab: 'pages',
          publicPath: updatedPage.path,
          undoSnapshot: { kind: 'restore_page_control', pageControl: prevControl },
        };
      }

      case 'update_homepage_blocks': {
        const prevControl: PageControlConfig = JSON.parse(JSON.stringify(cms.pageControl));
        const patch: Partial<PageControlConfig> = {};
        if (Array.isArray(payload.heroMetrics)) {
          patch.heroMetrics = payload.heroMetrics
            .filter((m): m is Record<string, unknown> => Boolean(m) && typeof m === 'object')
            .slice(0, 8)
            .map((m) => ({
              value: String(m.value ?? ''),
              label: String(m.label ?? ''),
              context: String(m.context ?? ''),
            }));
        }
        if (Array.isArray(payload.clientBrands)) {
          patch.clientBrands = asStringArray(payload.clientBrands).slice(0, 20);
        }
        if (Array.isArray(payload.testimonials)) {
          patch.testimonials = payload.testimonials
            .filter((t): t is Record<string, unknown> => Boolean(t) && typeof t === 'object')
            .slice(0, 12)
            .map((t) => ({
              quote: String(t.quote ?? ''),
              author: String(t.author ?? ''),
              role: String(t.role ?? ''),
              company: String(t.company ?? ''),
            }));
        }
        await cms.updatePageControl(patch);
        return {
          status: 'applied',
          message: 'Updated homepage proof metrics, brands, or testimonials.',
          targetTab: 'pages',
          publicPath: '/',
          undoSnapshot: { kind: 'restore_page_control', pageControl: prevControl },
        };
      }

      case 'save_post': {
        const rawId = String(payload.id || action.targetId || payload.title || '');
        const cleanId = slugify(rawId) || `post-${Date.now().toString(36)}`;
        const existing = cms.posts.find((p) => p.id === cleanId);
        const nowIso = new Date().toISOString();

        const rawSections = Array.isArray(payload.sections)
          ? payload.sections
              .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
              .map((s) => {
                const paras = Array.isArray(s.paragraphs)
                  ? s.paragraphs.map(String).filter(Boolean)
                  : typeof s.body === 'string' && s.body.trim()
                    ? s.body.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean)
                    : [];
                const bullets = Array.isArray(s.bullets)
                  ? s.bullets.map((b) => `• ${String(b).trim()}`).filter(Boolean)
                  : [];
                return {
                  heading: String(s.heading ?? '').trim() || 'Key Section',
                  paragraphs: [...paras, ...bullets],
                };
              })
          : undefined;

        const keyStatObj =
          payload.keyStat && typeof payload.keyStat === 'object'
            ? (payload.keyStat as Record<string, unknown>)
            : null;
        const pullQuoteObj =
          payload.pullQuote && typeof payload.pullQuote === 'object'
            ? (payload.pullQuote as Record<string, unknown>)
            : null;

        const nextTitle =
          typeof payload.title === 'string' && payload.title.trim()
            ? payload.title.trim()
            : existing?.title || 'Untitled Article';

        const merged: CmsPost = {
          id: cleanId,
          category: normalizePostCategory(payload.category, existing?.category || 'AI Search & GEO'),
          publishedDate:
            typeof payload.publishedDate === 'string' && payload.publishedDate.trim()
              ? payload.publishedDate.trim()
              : existing?.publishedDate || 'Dec 30, 2026',
          readTime:
            typeof payload.readTime === 'string' && payload.readTime.trim()
              ? payload.readTime.trim()
              : existing?.readTime || '6 min read',
          featured: typeof payload.featured === 'boolean' ? payload.featured : existing?.featured ?? false,
          editorsPick:
            typeof payload.editorsPick === 'boolean'
              ? payload.editorsPick
              : existing?.editorsPick ?? false,
          title: nextTitle,
          deck: typeof payload.deck === 'string' ? payload.deck : existing?.deck || '',
          excerpt: typeof payload.excerpt === 'string' ? payload.excerpt : existing?.excerpt || '',
          author:
            typeof payload.author === 'string' && payload.author.trim()
              ? payload.author.trim()
              : existing?.author || 'IGDMA Editorial Team',
          authorRole:
            typeof payload.authorRole === 'string'
              ? payload.authorRole
              : existing?.authorRole || 'Search & Growth Strategy',
          authorLocation:
            typeof payload.authorLocation === 'string'
              ? payload.authorLocation
              : existing?.authorLocation || 'Global',
          image:
            typeof payload.image === 'string' && payload.image.trim()
              ? payload.image.trim()
              : existing?.image || BLOG_IMAGES.aiPrism,
          quickSummary: Array.isArray(payload.quickSummary)
            ? asStringArray(payload.quickSummary)
            : existing?.quickSummary || [],
          keyStat: keyStatObj
            ? {
                value: String(keyStatObj.value ?? existing?.keyStat.value ?? '+120%'),
                label: String(keyStatObj.label ?? existing?.keyStat.label ?? 'Organic growth'),
                context: String(keyStatObj.context ?? existing?.keyStat.context ?? '12-month cohort'),
              }
            : existing?.keyStat || {
                value: '+120%',
                label: 'Visibility lift',
                context: '12-month cohort',
              },
          pullQuote: pullQuoteObj
            ? {
                text: String(pullQuoteObj.text ?? existing?.pullQuote.text ?? ''),
                attribution: String(
                  pullQuoteObj.attribution ?? existing?.pullQuote.attribution ?? 'IGDMA Research'
                ),
              }
            : existing?.pullQuote || { text: '', attribution: '' },
          sections: rawSections ?? existing?.sections ?? [],
          checklist: Array.isArray(payload.checklist)
            ? asStringArray(payload.checklist)
            : existing?.checklist || [],
          topics: Array.isArray(payload.topics)
            ? asStringArray(payload.topics)
            : existing?.topics || [],
          status:
            payload.status === 'draft' || payload.status === 'published'
              ? payload.status
              : existing?.status || 'published',
          updatedAt: nowIso,
          seo: mergePartialSeo(existing?.seo, payload.seo, 'BlogPosting'),
        };

        await cms.savePost(merged, existing ? existing.id : undefined);
        return {
          status: 'applied',
          message: existing ? `Updated post "${merged.title}"` : `Published post "${merged.title}"`,
          targetTab: 'posts',
          entityId: cleanId,
          publicPath: `/insights/${cleanId}`,
          undoSnapshot: existing
            ? { kind: 'restore_post', post: existing }
            : { kind: 'delete_post', id: cleanId },
        };
      }

      case 'delete_post': {
        const targetId = slugify(String(payload.id || action.targetId || ''));
        const existing = cms.posts.find((p) => p.id === targetId);
        if (!existing) {
          return {
            status: 'failed',
            message: `Post "${targetId}" was not found.`,
            undoSnapshot: { kind: 'none' },
          };
        }
        await cms.deletePost(existing.id);
        return {
          status: 'applied',
          message: `Deleted post "${existing.title}"`,
          targetTab: 'posts',
          undoSnapshot: { kind: 'restore_post', post: existing },
        };
      }

      case 'save_service': {
        const rawId = String(payload.id || action.targetId || payload.title || '');
        const cleanId = slugify(rawId) || `service-${Date.now().toString(36)}`;
        const existing = cms.services.find((s) => s.id === cleanId);
        const faqObj =
          payload.faq && typeof payload.faq === 'object'
            ? (payload.faq as Record<string, unknown>)
            : null;
        const nextCategory = normalizeServiceCategory(payload.category, existing?.category || 'seo');
        const defaultCategoryLabelMap: Record<Exclude<ServiceCategory, 'all'>, string> = {
          seo: 'SEO & AI Search',
          paid: 'Paid Media',
          content: 'Content & PR',
          social: 'Social & Email',
          web: 'Web & CRO',
          data: 'Data & Tech',
        };

        const merged: CmsService = {
          id: cleanId,
          index:
            typeof payload.index === 'string' && payload.index.trim()
              ? payload.index.trim()
              : existing?.index || String(cms.services.length + 1).padStart(2, '0'),
          category: nextCategory,
          categoryLabel:
            typeof payload.categoryLabel === 'string' && payload.categoryLabel.trim()
              ? payload.categoryLabel.trim()
              : existing?.categoryLabel || defaultCategoryLabelMap[nextCategory],
          title:
            typeof payload.title === 'string' && payload.title.trim()
              ? payload.title.trim()
              : existing?.title || 'Growth Service',
          shortDescription:
            typeof payload.shortDescription === 'string'
              ? payload.shortDescription
              : existing?.shortDescription || '',
          fullDescription:
            typeof payload.fullDescription === 'string'
              ? payload.fullDescription
              : existing?.fullDescription || '',
          whoItsFor:
            typeof payload.whoItsFor === 'string' ? payload.whoItsFor : existing?.whoItsFor || '',
          flagship:
            typeof payload.flagship === 'boolean' ? payload.flagship : existing?.flagship ?? false,
          metaNote:
            typeof payload.metaNote === 'string' ? payload.metaNote : existing?.metaNote || '',
          deliverables: Array.isArray(payload.deliverables)
            ? asStringArray(payload.deliverables)
            : existing?.deliverables || [],
          processSteps: Array.isArray(payload.processSteps)
            ? asStringArray(payload.processSteps)
            : existing?.processSteps || [],
          stack: Array.isArray(payload.stack) ? asStringArray(payload.stack) : existing?.stack || [],
          timeline:
            typeof payload.timeline === 'string'
              ? payload.timeline
              : existing?.timeline || 'Ongoing retainer',
          typicalOutcome:
            typeof payload.typicalOutcome === 'string'
              ? payload.typicalOutcome
              : existing?.typicalOutcome || '',
          image:
            typeof payload.image === 'string'
              ? payload.image.trim() || undefined
              : existing?.image || IMAGES.seoArchitecture,
          faq: faqObj
            ? {
                question: String(faqObj.question ?? existing?.faq.question ?? ''),
                answer: String(faqObj.answer ?? existing?.faq.answer ?? ''),
              }
            : existing?.faq || { question: '', answer: '' },
          enabled:
            typeof payload.enabled === 'boolean' ? payload.enabled : existing?.enabled ?? true,
          seo: mergePartialSeo(existing?.seo, payload.seo, 'Service'),
        };

        await cms.saveService(merged);
        return {
          status: 'applied',
          message: existing ? `Updated service "${merged.title}"` : `Created service "${merged.title}"`,
          targetTab: 'services',
          entityId: cleanId,
          publicPath: `/services/${cleanId}`,
          undoSnapshot: existing
            ? { kind: 'restore_service', service: existing }
            : { kind: 'delete_service', id: cleanId },
        };
      }

      case 'delete_service': {
        const targetId = slugify(String(payload.id || action.targetId || ''));
        const existing = cms.services.find((s) => s.id === targetId);
        if (!existing) {
          return {
            status: 'failed',
            message: `Service "${targetId}" was not found.`,
            undoSnapshot: { kind: 'none' },
          };
        }
        await cms.deleteService(existing.id);
        return {
          status: 'applied',
          message: `Deleted service "${existing.title}"`,
          targetTab: 'services',
          undoSnapshot: { kind: 'restore_service', service: existing },
        };
      }

      case 'save_case_study': {
        const rawId = String(payload.id || action.targetId || payload.client || '');
        const cleanId = slugify(rawId) || `case-${Date.now().toString(36)}`;
        const existing = cms.caseStudies.find((c) => c.id === cleanId);
        const rawCat = String(payload.category || existing?.category || 'saas').toLowerCase();
        const category: CmsCaseStudy['category'] =
          rawCat === 'ecommerce' ||
          rawCat === 'saas' ||
          rawCat === 'healthcare' ||
          rawCat === 'paid'
            ? rawCat
            : 'saas';

        const merged: CmsCaseStudy = {
          id: cleanId,
          client:
            typeof payload.client === 'string' && payload.client.trim()
              ? payload.client.trim()
              : existing?.client || 'Client Case Study',
          industry:
            typeof payload.industry === 'string'
              ? payload.industry
              : existing?.industry || 'B2B Technology',
          category,
          timeframe:
            typeof payload.timeframe === 'string'
              ? payload.timeframe
              : existing?.timeframe || '6 Months',
          headline:
            typeof payload.headline === 'string'
              ? payload.headline
              : existing?.headline || 'Verified Growth Case Study',
          challenge:
            typeof payload.challenge === 'string'
              ? payload.challenge
              : existing?.challenge || '',
          strategy:
            typeof payload.strategy === 'string' ? payload.strategy : existing?.strategy || '',
          summary: typeof payload.summary === 'string' ? payload.summary : existing?.summary || '',
          metricPrimary:
            typeof payload.metricPrimary === 'string'
              ? payload.metricPrimary
              : existing?.metricPrimary || '+140%',
          metricPrimaryLabel:
            typeof payload.metricPrimaryLabel === 'string'
              ? payload.metricPrimaryLabel
              : existing?.metricPrimaryLabel || 'Organic pipeline growth',
          metricSecondary:
            typeof payload.metricSecondary === 'string'
              ? payload.metricSecondary
              : existing?.metricSecondary || '',
          metricSecondaryLabel:
            typeof payload.metricSecondaryLabel === 'string'
              ? payload.metricSecondaryLabel
              : existing?.metricSecondaryLabel || '',
          servicesUsed: Array.isArray(payload.servicesUsed)
            ? asStringArray(payload.servicesUsed)
            : existing?.servicesUsed || [],
          image:
            typeof payload.image === 'string'
              ? payload.image.trim() || undefined
              : existing?.image || IMAGES.caseSaas,
          featured:
            typeof payload.featured === 'boolean' ? payload.featured : existing?.featured ?? true,
          enabled:
            typeof payload.enabled === 'boolean' ? payload.enabled : existing?.enabled ?? true,
        };

        await cms.saveCaseStudy(merged, existing ? existing.id : undefined);
        return {
          status: 'applied',
          message: existing
            ? `Updated case study "${merged.client}"`
            : `Created case study "${merged.client}"`,
          targetTab: 'caseStudies',
          entityId: cleanId,
          publicPath: `/results/${cleanId}`,
          undoSnapshot: existing
            ? { kind: 'restore_case_study', study: existing }
            : { kind: 'delete_case_study', id: cleanId },
        };
      }

      case 'delete_case_study': {
        const targetId = slugify(String(payload.id || action.targetId || ''));
        const existing = cms.caseStudies.find((c) => c.id === targetId);
        if (!existing) {
          return {
            status: 'failed',
            message: `Case study "${targetId}" was not found.`,
            undoSnapshot: { kind: 'none' },
          };
        }
        await cms.deleteCaseStudy(existing.id);
        return {
          status: 'applied',
          message: `Deleted case study "${existing.client}"`,
          targetTab: 'caseStudies',
          undoSnapshot: { kind: 'restore_case_study', study: existing },
        };
      }

      case 'save_popup': {
        const rawId = String(payload.id || action.targetId || payload.name || '');
        const cleanId = slugify(rawId) || `popup-${Date.now().toString(36)}`;
        const existing = cms.popups.find((p) => p.id === cleanId);
        const nowIso = new Date().toISOString();

        const merged: CmsPopup = {
          id: cleanId,
          name:
            typeof payload.name === 'string' && payload.name.trim()
              ? payload.name.trim()
              : existing?.name || 'Conversion Popup',
          enabled:
            typeof payload.enabled === 'boolean' ? payload.enabled : existing?.enabled ?? true,
          priority:
            typeof payload.priority === 'number' ? payload.priority : existing?.priority ?? 10,
          layout:
            payload.layout === 'center_modal' ||
            payload.layout === 'bottom_right' ||
            payload.layout === 'bottom_left' ||
            payload.layout === 'top_banner'
              ? payload.layout
              : existing?.layout || 'center_modal',
          theme:
            payload.theme === 'light' ||
            payload.theme === 'blue_accent' ||
            payload.theme === 'dark_slate'
              ? payload.theme
              : existing?.theme || 'light',
          eyebrow:
            typeof payload.eyebrow === 'string'
              ? payload.eyebrow
              : existing?.eyebrow || 'FREE AUDIT',
          headline:
            typeof payload.headline === 'string'
              ? payload.headline
              : existing?.headline || 'Get a complimentary SEO & AI Search audit',
          description:
            typeof payload.description === 'string'
              ? payload.description
              : existing?.description || '',
          bullets: Array.isArray(payload.bullets)
            ? asStringArray(payload.bullets)
            : existing?.bullets || [],
          image:
            typeof payload.image === 'string' ? payload.image.trim() || undefined : existing?.image,
          ctaLabel:
            typeof payload.ctaLabel === 'string'
              ? payload.ctaLabel
              : existing?.ctaLabel || 'Request Audit',
          ctaPath:
            typeof payload.ctaPath === 'string' ? payload.ctaPath : existing?.ctaPath || '/contact',
          dismissLabel:
            typeof payload.dismissLabel === 'string'
              ? payload.dismissLabel
              : existing?.dismissLabel || 'No thanks',
          includeLeadForm:
            typeof payload.includeLeadForm === 'boolean'
              ? payload.includeLeadForm
              : existing?.includeLeadForm ?? true,
          leadFormMode:
            payload.leadFormMode === 'none' ||
            payload.leadFormMode === 'email_only' ||
            payload.leadFormMode === 'audit_mini'
              ? payload.leadFormMode
              : existing?.leadFormMode || 'email_only',
          successMessage:
            typeof payload.successMessage === 'string'
              ? payload.successMessage
              : existing?.successMessage || 'Thanks! Our strategy team will reach out shortly.',
          showCloseButton:
            typeof payload.showCloseButton === 'boolean'
              ? payload.showCloseButton
              : existing?.showCloseButton ?? true,
          backdropBlur:
            typeof payload.backdropBlur === 'boolean'
              ? payload.backdropBlur
              : existing?.backdropBlur ?? true,
          triggerType:
            payload.triggerType === 'delay' ||
            payload.triggerType === 'scroll' ||
            payload.triggerType === 'exit_intent' ||
            payload.triggerType === 'immediate'
              ? payload.triggerType
              : existing?.triggerType || 'exit_intent',
          triggerDelaySeconds:
            typeof payload.triggerDelaySeconds === 'number'
              ? payload.triggerDelaySeconds
              : existing?.triggerDelaySeconds ?? 6,
          triggerScrollPercent:
            typeof payload.triggerScrollPercent === 'number'
              ? payload.triggerScrollPercent
              : existing?.triggerScrollPercent ?? 45,
          targetScope:
            payload.targetScope === 'specific' || payload.targetScope === 'all'
              ? payload.targetScope
              : existing?.targetScope || 'all',
          targetPaths: Array.isArray(payload.targetPaths)
            ? asStringArray(payload.targetPaths)
            : existing?.targetPaths || [],
          excludePaths: Array.isArray(payload.excludePaths)
            ? asStringArray(payload.excludePaths)
            : existing?.excludePaths || [],
          deviceTarget:
            payload.deviceTarget === 'all' ||
            payload.deviceTarget === 'desktop' ||
            payload.deviceTarget === 'mobile'
              ? payload.deviceTarget
              : existing?.deviceTarget || 'all',
          frequency:
            payload.frequency === 'once_per_session' ||
            payload.frequency === 'once_per_day' ||
            payload.frequency === 'once_per_week' ||
            payload.frequency === 'every_visit'
              ? payload.frequency
              : existing?.frequency || 'once_per_session',
          createdAt: existing?.createdAt || nowIso,
          updatedAt: nowIso,
        };

        await cms.savePopup(merged, existing ? existing.id : undefined);
        return {
          status: 'applied',
          message: existing ? `Updated popup "${merged.name}"` : `Created popup "${merged.name}"`,
          targetTab: 'popups',
          entityId: cleanId,
          undoSnapshot: existing
            ? { kind: 'restore_popup', popup: existing }
            : { kind: 'delete_popup', id: cleanId },
        };
      }

      case 'delete_popup': {
        const targetId = slugify(String(payload.id || action.targetId || ''));
        const existing = cms.popups.find((p) => p.id === targetId);
        if (!existing) {
          return {
            status: 'failed',
            message: `Popup "${targetId}" was not found.`,
            undoSnapshot: { kind: 'none' },
          };
        }
        await cms.deletePopup(existing.id);
        return {
          status: 'applied',
          message: `Deleted popup "${existing.name}"`,
          targetTab: 'popups',
          undoSnapshot: { kind: 'restore_popup', popup: existing },
        };
      }

      case 'update_site_settings': {
        const prevSettings: SiteSettings = { ...cms.settings };
        const patch: Partial<SiteSettings> = {};
        const keys: (keyof SiteSettings)[] = [
          'brandName',
          'fullName',
          'domain',
          'tagline',
          'heroEyebrow',
          'heroHeadline',
          'heroSubheadline',
          'email',
          'phone',
          'whatsappDisplay',
          'whatsappUrl',
          'address',
          'officeHours',
          'facebook',
          'instagram',
          'youtube',
          'pinterest',
        ];
        keys.forEach((k) => {
          if (typeof payload[k] === 'string') {
            patch[k] = payload[k] as string;
          }
        });
        await cms.updateSettings(patch);
        return {
          status: 'applied',
          message: 'Updated global site & hero settings.',
          targetTab: 'settings',
          publicPath: '/',
          undoSnapshot: { kind: 'restore_settings', settings: prevSettings },
        };
      }

      case 'update_seo_config': {
        const prevSeo: GlobalSeoConfig = JSON.parse(JSON.stringify(cms.seoConfig));
        const patch: Partial<GlobalSeoConfig> = {};
        const stringKeys: (keyof GlobalSeoConfig)[] = [
          'titleSeparator',
          'homeTitle',
          'homeDescription',
          'postTitleTemplate',
          'serviceTitleTemplate',
          'defaultOgImage',
          'twitterHandle',
          'orgName',
          'orgType',
          'brandEntityBio',
          'robotsTxtCustom',
          'llmsTxtCustomNotes',
        ];
        stringKeys.forEach((k) => {
          if (typeof payload[k] === 'string') {
            (patch as Record<string, unknown>)[k] = payload[k];
          }
        });
        const boolKeys: (keyof GlobalSeoConfig)[] = [
          'includePosts',
          'includeServices',
          'includeStaticPages',
          'includeImages',
          'enableLlmsTxt',
          'enable404Monitor',
          'enableClientRedirects',
          'autoInternalLinking',
        ];
        boolKeys.forEach((k) => {
          if (typeof payload[k] === 'boolean') {
            (patch as Record<string, unknown>)[k] = payload[k];
          }
        });
        if (
          payload.aiCrawlersPolicy === 'allowAll' ||
          payload.aiCrawlersPolicy === 'allowSearchOnly' ||
          payload.aiCrawlersPolicy === 'restrictTraining'
        ) {
          patch.aiCrawlersPolicy = payload.aiCrawlersPolicy;
        }
        await cms.updateSeoConfig(patch);
        return {
          status: 'applied',
          message: 'Updated global SEO, Schema & AI/GEO settings.',
          targetTab: 'seo',
          undoSnapshot: { kind: 'restore_seo_config', seoConfig: prevSeo },
        };
      }

      case 'save_redirect': {
        const candidateId = String(payload.id || action.targetId || '');
        const existing = cms.redirects.find((r) => r.id === candidateId);
        const sourcePath = String(payload.sourcePath || existing?.sourcePath || '/old-path');
        const saved = await cms.saveRedirect({
          id: existing?.id || (candidateId && /^[a-zA-Z0-9_-]+$/.test(candidateId) ? candidateId : undefined),
          sourcePath,
          targetUrl: String(payload.targetUrl ?? existing?.targetUrl ?? '/'),
          code: (['301', '302', '307', '410', '451'].includes(String(payload.code))
            ? String(payload.code)
            : existing?.code || '301') as RedirectCode,
          matchType: (['exact', 'prefix', 'regex'].includes(String(payload.matchType))
            ? String(payload.matchType)
            : existing?.matchType || 'exact') as RedirectMatchType,
          enabled: typeof payload.enabled === 'boolean' ? payload.enabled : existing?.enabled ?? true,
          notes: String(payload.notes ?? existing?.notes ?? 'Created via AI Agent'),
          hits: existing?.hits ?? 0,
        });
        return {
          status: 'applied',
          message: `${saved.code} redirect ${saved.sourcePath} -> ${saved.targetUrl || '410'}`,
          targetTab: 'seo',
          undoSnapshot: existing
            ? { kind: 'restore_redirect', redirect: existing }
            : { kind: 'delete_redirect', id: saved.id },
        };
      }

      case 'save_link_rule': {
        const candidateId = String(payload.id || action.targetId || '');
        const existing = cms.linkRules.find((r) => r.id === candidateId);
        const saved = await cms.saveLinkRule({
          id: existing?.id || (candidateId && /^[a-zA-Z0-9_-]+$/.test(candidateId) ? candidateId : undefined),
          keyword: String(payload.keyword || existing?.keyword || 'Technical SEO'),
          targetPath: String(payload.targetPath || existing?.targetPath || '/services/technical-seo'),
          titleAttr: String(payload.titleAttr ?? existing?.titleAttr ?? ''),
          maxPerPage:
            typeof payload.maxPerPage === 'number'
              ? Math.min(10, Math.max(1, Math.round(payload.maxPerPage)))
              : existing?.maxPerPage ?? 2,
          nofollow: typeof payload.nofollow === 'boolean' ? payload.nofollow : existing?.nofollow ?? false,
          openInNewTab:
            typeof payload.openInNewTab === 'boolean'
              ? payload.openInNewTab
              : existing?.openInNewTab ?? false,
          enabled: typeof payload.enabled === 'boolean' ? payload.enabled : existing?.enabled ?? true,
        });
        return {
          status: 'applied',
          message: `Auto-link "${saved.keyword}" -> ${saved.targetPath}`,
          targetTab: 'seo',
          undoSnapshot: existing
            ? { kind: 'restore_link_rule', linkRule: existing }
            : { kind: 'delete_link_rule', id: saved.id },
        };
      }

      case 'update_integrations': {
        const prevInt: IntegrationsConfig = JSON.parse(JSON.stringify(cms.integrations));
        const patch: Partial<IntegrationsConfig> = {};
        const stringKeys: (keyof IntegrationsConfig)[] = [
          'ga4MeasurementId',
          'gtmContainerId',
          'googleAdsConversionId',
          'clarityProjectId',
          'announcementText',
          'announcementCtaLabel',
          'announcementCtaPath',
          'headerCtaLabel',
          'headerCtaPath',
          'footerNewsletterHeading',
          'maintenanceNoticeText',
        ];
        stringKeys.forEach((k) => {
          if (typeof payload[k] === 'string') {
            (patch as Record<string, unknown>)[k] = payload[k];
          }
        });
        const boolKeys: (keyof IntegrationsConfig)[] = [
          'enableFirstPartyAnalytics',
          'announcementEnabled',
          'maintenanceNoticeEnabled',
        ];
        boolKeys.forEach((k) => {
          if (typeof payload[k] === 'boolean') {
            (patch as Record<string, unknown>)[k] = payload[k];
          }
        });
        await cms.updateIntegrations(patch);
        return {
          status: 'applied',
          message: 'Updated site chrome, announcement banner, or Google tags.',
          targetTab: 'integrations',
          undoSnapshot: { kind: 'restore_integrations', integrations: prevInt },
        };
      }

      case 'add_media': {
        const url = String(payload.url || '').trim();
        if (!url) {
          return {
            status: 'failed',
            message: 'Media URL is required to add a media asset.',
            undoSnapshot: { kind: 'none' },
          };
        }
        const label = String(payload.label || 'AI Added Asset').trim();
        const category = String(payload.category || 'Uploads').trim();
        await cms.addMedia({ label, url, category });
        return {
          status: 'applied',
          message: `Added media "${label}"`,
          targetTab: 'media',
          undoSnapshot: { kind: 'none' },
        };
      }

      case 'update_lead': {
        const leadId = String(payload.id || action.targetId || '').trim();
        const existing = cms.leads.find((l) => l.id === leadId);
        if (!existing) {
          return {
            status: 'failed',
            message: `CRM lead "${leadId}" was not found.`,
            undoSnapshot: { kind: 'none' },
          };
        }
        const previous: Partial<Omit<CrmLead, 'id' | 'createdAt'>> = {
          status: existing.status,
          internalNotes: existing.internalNotes,
          budget: existing.budget,
        };
        const patch: Partial<Omit<CrmLead, 'id' | 'createdAt'>> = {};
        if (
          payload.status === 'New' ||
          payload.status === 'Contacted' ||
          payload.status === 'Proposal' ||
          payload.status === 'Won' ||
          payload.status === 'Closed'
        ) {
          patch.status = payload.status as LeadStatus;
        }
        if (typeof payload.internalNotes === 'string') patch.internalNotes = payload.internalNotes;
        if (typeof payload.budget === 'string') patch.budget = payload.budget;
        await cms.updateLead(existing.id, patch);
        return {
          status: 'applied',
          message: `Updated CRM lead "${existing.name}"`,
          targetTab: 'leads',
          entityId: existing.id,
          undoSnapshot: { kind: 'restore_lead', leadId: existing.id, previous },
        };
      }

      case 'navigate_to': {
        const adminTab =
          typeof payload.adminTab === 'string' ? (payload.adminTab as AdminTargetTab) : undefined;
        const publicPath = typeof payload.publicPath === 'string' ? payload.publicPath : undefined;
        onNavigate?.({ adminTab, publicPath });
        return {
          status: 'applied',
          message: adminTab
            ? `Navigated console to ${adminTab}`
            : `Opened ${publicPath || 'target page'}`,
          targetTab: adminTab,
          publicPath,
          undoSnapshot: { kind: 'none' },
        };
      }

      default:
        return {
          status: 'failed',
          message: `Unsupported action type "${action.type}".`,
          undoSnapshot: { kind: 'none' },
        };
    }
  } catch (err) {
    return {
      status: 'failed',
      message: err instanceof Error ? err.message : 'Action failed to apply.',
      undoSnapshot: { kind: 'none' },
    };
  }
}

export async function undoAgentAction(snapshot: UndoSnapshot, cms: CmsHandle): Promise<string> {
  switch (snapshot.kind) {
    case 'delete_custom_page':
      await cms.deleteCustomPage(snapshot.id);
      return `Removed created page /p/${snapshot.id}`;
    case 'restore_custom_page':
      await cms.saveCustomPage(snapshot.page, snapshot.page.id);
      return `Restored page "${snapshot.page.title}"`;
    case 'restore_page_control':
      await cms.updatePageControl(snapshot.pageControl);
      return 'Restored previous navigation & page controls';
    case 'delete_post':
      await cms.deletePost(snapshot.id);
      return `Removed created post "${snapshot.id}"`;
    case 'restore_post':
      await cms.savePost(snapshot.post, snapshot.post.id);
      return `Restored post "${snapshot.post.title}"`;
    case 'delete_service':
      await cms.deleteService(snapshot.id);
      return `Removed created service "${snapshot.id}"`;
    case 'restore_service':
      await cms.saveService(snapshot.service);
      return `Restored service "${snapshot.service.title}"`;
    case 'delete_case_study':
      await cms.deleteCaseStudy(snapshot.id);
      return `Removed created case study "${snapshot.id}"`;
    case 'restore_case_study':
      await cms.saveCaseStudy(snapshot.study, snapshot.study.id);
      return `Restored case study "${snapshot.study.client}"`;
    case 'delete_popup':
      await cms.deletePopup(snapshot.id);
      return `Removed created popup "${snapshot.id}"`;
    case 'restore_popup':
      await cms.savePopup(snapshot.popup, snapshot.popup.id);
      return `Restored popup "${snapshot.popup.name}"`;
    case 'restore_settings':
      await cms.updateSettings(snapshot.settings);
      return 'Restored previous site settings';
    case 'restore_seo_config':
      await cms.updateSeoConfig(snapshot.seoConfig);
      return 'Restored previous global SEO config';
    case 'delete_redirect':
      await cms.deleteRedirect(snapshot.id);
      return 'Removed created redirect rule';
    case 'restore_redirect':
      await cms.saveRedirect(snapshot.redirect);
      return `Restored redirect ${snapshot.redirect.sourcePath}`;
    case 'delete_link_rule':
      await cms.deleteLinkRule(snapshot.id);
      return 'Removed created internal link rule';
    case 'restore_link_rule':
      await cms.saveLinkRule(snapshot.linkRule);
      return `Restored link rule "${snapshot.linkRule.keyword}"`;
    case 'restore_integrations':
      await cms.updateIntegrations(snapshot.integrations);
      return 'Restored previous integrations & site chrome';
    case 'restore_lead':
      await cms.updateLead(snapshot.leadId, snapshot.previous);
      return 'Restored previous CRM lead details';
    case 'none':
    default:
      return 'Nothing to revert for this step.';
  }
}

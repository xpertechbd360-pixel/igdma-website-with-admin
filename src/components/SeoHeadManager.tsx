import { useEffect, useRef } from 'react';
import { useCms } from '../lib/cmsStore';
import { RouteMatch, STATIC_ROUTES } from '../lib/seoRoutes';
import {
  buildRobotsContent,
  cleanDomainUrl,
  generateJsonLdGraph,
  mergeEntitySeo,
  resolveTemplate,
  SeoPageInput,
} from '../lib/seoEngine';

interface SeoHeadManagerProps {
  path: string;
  route: RouteMatch;
  onNavigate: (to: string) => void;
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => {
    el!.setAttribute(k, v);
  });
}

function removeMeta(selector: string) {
  const el = document.head.querySelector(selector);
  if (el) el.remove();
}

function upsertLink(rel: string, href: string, extraAttrs: Record<string, string> = {}) {
  const selector = extraAttrs.hreflang
    ? `link[rel="${rel}"][hreflang="${extraAttrs.hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    document.head.appendChild(el);
  }
  el.setAttribute('rel', rel);
  el.setAttribute('href', href);
  Object.entries(extraAttrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

export function SeoHeadManager({ path, route, onNavigate }: SeoHeadManagerProps) {
  const {
    posts,
    services,
    customPages,
    pageControl,
    settings,
    seoConfig,
    integrations,
    redirects,
    logNotFoundPath,
    recordPageEvent,
  } = useCms();

  const loggedPathsRef = useRef<Set<string>>(new Set());

  // 1. Live client-side redirect engine (301/302/307)
  useEffect(() => {
    if (route.page === 'admin' || !seoConfig.enableClientRedirects) return;
    const match = redirects.find((r) => {
      if (!r.enabled || r.code === '410' || r.code === '451' || !r.targetUrl) return false;
      const src = r.sourcePath.trim();
      if (!src) return false;
      if (r.matchType === 'exact') return path === src;
      if (r.matchType === 'prefix') return path.startsWith(src);
      if (r.matchType === 'regex') {
        try {
          return new RegExp(src).test(path);
        } catch {
          return false;
        }
      }
      return false;
    });

    if (match) {
      if (/^https?:\/\//i.test(match.targetUrl)) {
        window.location.replace(match.targetUrl);
      } else {
        const target = match.targetUrl.startsWith('/') ? match.targetUrl : `/${match.targetUrl}`;
        if (target !== path) {
          onNavigate(target);
        }
      }
    }
  }, [path, route.page, redirects, seoConfig.enableClientRedirects, onNavigate]);

  // 2. Live 404 monitor capture (never logs admin or valid routes)
  useEffect(() => {
    if (!seoConfig.enable404Monitor || route.page === 'admin') return;
    if (path === '/' || STATIC_ROUTES.has(path)) return;
    if (
      path.startsWith('/services/') ||
      path.startsWith('/insights/') ||
      path.startsWith('/results/') ||
      path.startsWith('/case-studies/')
    ) {
      return;
    }
    if (
      route.page === 'custom-page' &&
      customPages.some((p) => p.id === route.id && p.status === 'published')
    ) {
      return;
    }
    if (loggedPathsRef.current.has(path)) return;
    loggedPathsRef.current.add(path);
    void logNotFoundPath(path);
  }, [path, route, customPages, seoConfig.enable404Monitor, logNotFoundPath]);

  // 2b. First-party pageview telemetry + dynamic GA4 / GTM / Google Ads / Microsoft Clarity tags
  useEffect(() => {
    if (route.page === 'admin') return;
    void recordPageEvent(path, 'pageview');
  }, [path, route.page, recordPageEvent]);

  useEffect(() => {
    document.head
      .querySelectorAll('script[data-igdma-tag], meta[data-igdma-custom-meta]')
      .forEach((node) => node.remove());

    if (route.page === 'admin') return;

    // Custom safe meta tags
    integrations.customHeadMeta
      .filter((m) => /^[a-zA-Z0-9:._-]+$/.test(m.name.trim()) && m.content.trim())
      .forEach((m) => {
        const meta = document.createElement('meta');
        meta.setAttribute('name', m.name.trim());
        meta.setAttribute('content', m.content.trim());
        meta.setAttribute('data-igdma-custom-meta', '1');
        document.head.appendChild(meta);
      });

    // GA4 / Google Ads gtag.js injection when valid ID is set
    const ga4Id = integrations.ga4MeasurementId.trim();
    const adsId = integrations.googleAdsConversionId.trim();
    const validGa4 = /^G-[A-Z0-9]+$/i.test(ga4Id) ? ga4Id : '';
    const validAds = /^AW-[A-Z0-9]+$/i.test(adsId) ? adsId : '';
    const primaryGtagId = validGa4 || validAds;

    if (primaryGtagId) {
      const ext = document.createElement('script');
      ext.async = true;
      ext.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryGtagId)}`;
      ext.setAttribute('data-igdma-tag', 'gtag-src');
      document.head.appendChild(ext);

      const inline = document.createElement('script');
      inline.setAttribute('data-igdma-tag', 'gtag-init');
      inline.textContent = [
        'window.dataLayer = window.dataLayer || [];',
        'function gtag(){dataLayer.push(arguments);}',
        "gtag('js', new Date());",
        validGa4 ? `gtag('config', ${JSON.stringify(validGa4)});` : '',
        validAds ? `gtag('config', ${JSON.stringify(validAds)});` : '',
      ]
        .filter(Boolean)
        .join('\n');
      document.head.appendChild(inline);
    }

    // Google Tag Manager
    const gtmId = integrations.gtmContainerId.trim();
    if (/^GTM-[A-Z0-9]+$/i.test(gtmId)) {
      const gtmScript = document.createElement('script');
      gtmScript.setAttribute('data-igdma-tag', 'gtm');
      gtmScript.textContent = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`;
      document.head.appendChild(gtmScript);
    }

    // Microsoft Clarity
    const clarityId = integrations.clarityProjectId.trim();
    if (/^[a-zA-Z0-9]{6,24}$/.test(clarityId)) {
      const clarity = document.createElement('script');
      clarity.setAttribute('data-igdma-tag', 'clarity');
      clarity.textContent = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarityId)});`;
      document.head.appendChild(clarity);
    }
  }, [route.page, integrations]);

  // 3. Dynamic <title>, meta tags, OpenGraph, Twitter, verification, hreflang & JSON-LD @graph
  useEffect(() => {
    const baseUrl = cleanDomainUrl(settings.domain);
    const sitename = settings.brandName.toUpperCase() || 'IGDMA';
    const sep = seoConfig.titleSeparator || '—';

    let title = seoConfig.homeTitle || `${sitename} ${sep} ${settings.fullName}`;
    let description = seoConfig.homeDescription || settings.tagline;
    let canonical = `${baseUrl}/#${path}`;
    let ogImage = seoConfig.defaultOgImage || '/src/assets/images/igdma-logo.png';
    let ogType = 'website';
    let twitterCard: 'summary_large_image' | 'summary' = 'summary_large_image';
    let robotsContent = 'index, follow, max-snippet:-1, max-image-preview:large';
    let pageKind: 'home' | 'post' | 'service' | 'page' = 'page';
    let activePost = undefined;
    let activeService = undefined;
    let activePage: SeoPageInput | undefined = undefined;
    let ogTitleOverride = '';
    let ogDescriptionOverride = '';

    if (route.page === 'home') {
      pageKind = 'home';
      canonical = `${baseUrl}/`;
      const homeCtrl = pageControl.pages.find((p) => p.id === 'home');
      if (homeCtrl?.seo) {
        const homeSeo = mergeEntitySeo(homeCtrl.seo, 'WebPage');
        if (homeSeo.metaTitle) {
          title = resolveTemplate(homeSeo.metaTitle, {
            title: homeCtrl.customTitle || homeCtrl.defaultTitle || settings.fullName,
            sitename,
            sep,
          });
        } else if (homeCtrl.customTitle) {
          title = homeCtrl.customTitle;
        }
        if (homeSeo.metaDescription) description = homeSeo.metaDescription;
        if (homeSeo.canonicalUrl) canonical = homeSeo.canonicalUrl;
        if (homeSeo.ogImage) ogImage = homeSeo.ogImage;
        ogTitleOverride = homeSeo.ogTitle;
        ogDescriptionOverride = homeSeo.ogDescription;
        twitterCard = homeSeo.twitterCard;
        robotsContent =
          homeCtrl.noindex || homeCtrl.status === 'hidden'
            ? 'noindex, nofollow'
            : buildRobotsContent(homeSeo.robots);
        activePage = {
          id: homeCtrl.id,
          title: homeCtrl.customTitle || homeCtrl.defaultTitle || title,
          headline: settings.heroHeadline,
          subheadline: settings.heroSubheadline,
          routePath: '/',
          seo: homeSeo,
        };
      } else {
        if (homeCtrl?.customTitle) {
          title = homeCtrl.customTitle;
        }
        if (homeCtrl?.noindex || homeCtrl?.status === 'hidden') {
          robotsContent = 'noindex, nofollow';
        }
      }
    } else if (route.page === 'admin') {
      title = `Admin Console ${sep} ${sitename}`;
      robotsContent = 'noindex, nofollow';
    } else if (route.page === 'custom-page') {
      const custom = customPages.find((p) => p.id === route.id);
      if (custom) {
        const pageSeo = mergeEntitySeo(custom.seo, 'WebPage');
        activePage = {
          id: custom.id,
          title: custom.title,
          headline: custom.headline,
          subheadline: custom.subheadline,
          eyebrow: custom.eyebrow,
          sections: custom.sections,
          heroImage: custom.heroImage,
          ctaLabel: custom.ctaLabel,
          ctaPath: custom.ctaPath,
          status: custom.status,
          noindex: custom.noindex,
          updatedAt: custom.updatedAt,
          routePath: `/p/${custom.id}`,
          seo: pageSeo,
        };
        title = resolveTemplate(pageSeo.metaTitle || '%title% %sep% %sitename%', {
          title: custom.title,
          sitename,
          sep,
        });
        description = pageSeo.metaDescription || custom.subheadline || description;
        canonical = pageSeo.canonicalUrl || `${baseUrl}/#/p/${custom.id}`;
        ogImage = pageSeo.ogImage || custom.heroImage || ogImage;
        ogTitleOverride = pageSeo.ogTitle;
        ogDescriptionOverride = pageSeo.ogDescription;
        twitterCard = pageSeo.twitterCard;
        robotsContent =
          custom.noindex || custom.status !== 'published'
            ? 'noindex, nofollow'
            : buildRobotsContent(pageSeo.robots);
      } else {
        title = `Page Not Found ${sep} ${sitename}`;
        robotsContent = 'noindex, nofollow';
      }
    } else if (route.page === 'insight-detail') {
      const post = posts.find((p) => p.id === route.id);
      if (post) {
        pageKind = 'post';
        activePost = post;
        ogType = 'article';
        const seo = mergeEntitySeo(post.seo, 'BlogPosting');
        title = resolveTemplate(seo.metaTitle || seoConfig.postTitleTemplate, {
          title: post.title,
          sitename,
          sep,
          category: post.category,
        });
        description = seo.metaDescription || post.excerpt || post.deck || description;
        canonical = seo.canonicalUrl || `${baseUrl}/#/insights/${post.id}`;
        ogImage = seo.ogImage || post.image || ogImage;
        ogTitleOverride = seo.ogTitle;
        ogDescriptionOverride = seo.ogDescription;
        twitterCard = seo.twitterCard;
        robotsContent = buildRobotsContent(seo.robots);
      }
    } else if (route.page === 'service-detail') {
      const svc = services.find((s) => s.id === route.slug);
      if (svc) {
        pageKind = 'service';
        activeService = svc;
        const seo = mergeEntitySeo(svc.seo, 'Service');
        title = resolveTemplate(seo.metaTitle || seoConfig.serviceTitleTemplate, {
          title: svc.title,
          sitename,
          sep,
          category: svc.categoryLabel,
        });
        description = seo.metaDescription || svc.shortDescription || description;
        canonical = seo.canonicalUrl || `${baseUrl}/#/services/${svc.id}`;
        ogImage = seo.ogImage || svc.image || ogImage;
        ogTitleOverride = seo.ogTitle;
        ogDescriptionOverride = seo.ogDescription;
        twitterCard = seo.twitterCard;
        robotsContent = buildRobotsContent(seo.robots);
      }
    } else {
      const pageTitles: Record<string, string> = {
        services: 'Digital Marketing & SEO Services',
        solutions: 'Solutions by Industry & Growth Stage',
        results: 'Case Studies & Client Results',
        insights: 'Insights & SEO Guides',
        tools: 'SEO Audit & Growth Tools',
        pricing: 'Pricing & Retainer Plans',
        about: 'About IGDMA',
        careers: 'Careers',
        contact: 'Contact & Free Audit',
        blueprint: 'Growth Blueprint',
      };
      const ctrlKey = route.page === 'result-detail' ? 'results' : route.page;
      const ctrl = pageControl.pages.find((p) => p.id === ctrlKey);
      const label = ctrl?.customTitle || pageTitles[route.page] || ctrl?.defaultTitle;
      if (ctrl?.seo && route.page !== 'result-detail') {
        const pageSeo = mergeEntitySeo(ctrl.seo, 'WebPage');
        title = resolveTemplate(
          pageSeo.metaTitle || (ctrl.customTitle ? ctrl.customTitle : '%title% %sep% %sitename%'),
          {
            title: label || ctrl.defaultTitle || title,
            sitename,
            sep,
          }
        );
        if (pageSeo.metaDescription) description = pageSeo.metaDescription;
        if (pageSeo.canonicalUrl) canonical = pageSeo.canonicalUrl;
        if (pageSeo.ogImage) ogImage = pageSeo.ogImage;
        ogTitleOverride = pageSeo.ogTitle;
        ogDescriptionOverride = pageSeo.ogDescription;
        twitterCard = pageSeo.twitterCard;
        robotsContent =
          ctrl.noindex || ctrl.status === 'hidden'
            ? 'noindex, nofollow'
            : buildRobotsContent(pageSeo.robots);
        activePage = {
          id: ctrl.id,
          title: label || ctrl.defaultTitle,
          subheadline: pageSeo.metaDescription || description,
          routePath: path,
          seo: pageSeo,
        };
      } else {
        if (label) {
          title = ctrl?.customTitle
            ? ctrl.customTitle
            : resolveTemplate(`%title% %sep% %sitename%`, {
                title: label,
                sitename,
                sep,
              });
        }
        if (ctrl?.noindex || ctrl?.status === 'hidden') {
          robotsContent = 'noindex, nofollow';
        }
      }
    }

    document.title = title;
    upsertMeta('meta[name="description"]', { name: 'description', content: description });
    upsertMeta('meta[name="robots"]', { name: 'robots', content: robotsContent });
    upsertLink('canonical', canonical);

    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: ogType });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: sitename });
    upsertMeta('meta[property="og:title"]', {
      property: 'og:title',
      content: ogTitleOverride || title,
    });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: ogDescriptionOverride || description,
    });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: ogImage });

    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: twitterCard });
    upsertMeta('meta[name="twitter:title"]', {
      name: 'twitter:title',
      content: ogTitleOverride || title,
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: ogDescriptionOverride || description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: ogImage });
    if (seoConfig.twitterHandle) {
      upsertMeta('meta[name="twitter:site"]', {
        name: 'twitter:site',
        content: seoConfig.twitterHandle,
      });
    }

    // Webmaster verification codes
    const verifications: [string, string][] = [
      ['google-site-verification', seoConfig.googleVerification],
      ['msvalidate.01', seoConfig.bingVerification],
      ['yandex-verification', seoConfig.yandexVerification],
      ['p:domain_verify', seoConfig.pinterestVerification],
      ['baidu-site-verification', seoConfig.baiduVerification],
    ];
    verifications.forEach(([name, content]) => {
      if (content.trim()) {
        upsertMeta(`meta[name="${name}"]`, { name, content: content.trim() });
      } else {
        removeMeta(`meta[name="${name}"]`);
      }
    });

    // Hreflang alternates
    document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((node) => node.remove());
    seoConfig.hreflangEntries
      .filter((e) => e.lang.trim() && e.url.trim())
      .forEach((entry) => {
        upsertLink('alternate', entry.url.trim(), { hreflang: entry.lang.trim() });
      });

    // Dynamic JSON-LD @graph structured data
    if (route.page !== 'admin') {
      const schemaGraph = generateJsonLdGraph({
        pageKind,
        routePath: path,
        title,
        description,
        config: seoConfig,
        settings,
        post: activePost,
        service: activeService,
        page: activePage,
      });
      let script = document.head.querySelector<HTMLScriptElement>(
        'script#igdma-dynamic-jsonld'
      );
      if (!script) {
        script = document.createElement('script');
        script.id = 'igdma-dynamic-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(schemaGraph);
    }
  }, [path, route, posts, services, customPages, pageControl, settings, seoConfig]);

  return null;
}

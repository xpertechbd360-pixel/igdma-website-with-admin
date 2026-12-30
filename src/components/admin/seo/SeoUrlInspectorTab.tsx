import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Code2,
  ExternalLink,
  Search,
} from 'lucide-react';
import { useCms } from '../../../lib/cmsStore';
import {
  analyzePostSeo,
  analyzeServiceSeo,
  buildLinkGraph,
  buildRobotsContent,
  cleanDomainUrl,
  generateJsonLdGraph,
  mergeEntitySeo,
  resolveTemplate,
} from '../../../lib/seoEngine';
import { parseRoute } from '../../../lib/router';
import { STATIC_ROUTES } from '../../../lib/seoRoutes';

interface SeoUrlInspectorTabProps {
  onOpenPostEditor: (postId: string) => void;
  onOpenServiceEditor: (serviceId: string) => void;
}

export function SeoUrlInspectorTab({
  onOpenPostEditor,
  onOpenServiceEditor,
}: SeoUrlInspectorTabProps) {
  const { posts, services, caseStudies, settings, seoConfig, redirects, linkRules } = useCms();

  const [inspectedPath, setInspectedPath] = useState('/');

  const quickRoutes = useMemo(
    () => [
      { label: 'Homepage (/)', path: '/' },
      ...services.slice(0, 5).map((s) => ({
        label: `Service: ${s.title}`,
        path: `/services/${s.id}`,
      })),
      ...posts.slice(0, 5).map((p) => ({
        label: `Post: ${p.title}`,
        path: `/insights/${p.id}`,
      })),
      ...caseStudies.slice(0, 3).map((c) => ({
        label: `Case Study: ${c.client}`,
        path: `/results/${c.id}`,
      })),
    ],
    [services, posts, caseStudies]
  );

  const inspection = useMemo(() => {
    const cleanPath = inspectedPath.trim()
      ? inspectedPath.trim().startsWith('/')
        ? inspectedPath.trim()
        : `/${inspectedPath.trim()}`
      : '/';

    const baseUrl = cleanDomainUrl(settings.domain);
    const sitename = settings.brandName.toUpperCase() || 'IGDMA';
    const sep = seoConfig.titleSeparator || '—';

    // Check active redirect match
    const redirectMatch = redirects.find((r) => {
      if (!r.enabled) return false;
      const src = r.sourcePath.trim();
      if (!src) return false;
      if (r.matchType === 'exact') return cleanPath === src;
      if (r.matchType === 'prefix') return cleanPath.startsWith(src);
      if (r.matchType === 'regex') {
        try {
          return new RegExp(src).test(cleanPath);
        } catch {
          return false;
        }
      }
      return false;
    });

    const route = parseRoute(cleanPath);
    const linkGraph = buildLinkGraph(posts, services, linkRules);

    let title = seoConfig.homeTitle || `${sitename} ${sep} ${settings.fullName}`;
    let description = seoConfig.homeDescription || settings.tagline;
    let canonical = cleanPath === '/' ? `${baseUrl}/` : `${baseUrl}/#${cleanPath}`;
    let robots = 'index, follow, max-snippet:-1, max-image-preview:large';
    let pageKind: 'home' | 'post' | 'service' | 'page' = 'page';
    let entityType: 'home' | 'post' | 'service' | 'caseStudy' | 'static' | 'unknown' = 'static';
    let entityId = '';
    let seoScore: number | null = null;
    let geoScore: number | null = null;
    let inboundCount: number | null = null;
    let outboundCount: number | null = null;
    let schemaTypes: string[] = [];

    if (route.page === 'home') {
      pageKind = 'home';
      entityType = 'home';
      canonical = `${baseUrl}/`;
    } else if (route.page === 'insight-detail') {
      const post = posts.find((p) => p.id === route.id);
      if (post) {
        pageKind = 'post';
        entityType = 'post';
        entityId = post.id;
        const seo = mergeEntitySeo(post.seo, 'BlogPosting');
        title = resolveTemplate(seo.metaTitle || seoConfig.postTitleTemplate, {
          title: post.title,
          sitename,
          sep,
          category: post.category,
        });
        description = seo.metaDescription || post.excerpt || post.deck;
        canonical = seo.canonicalUrl || `${baseUrl}/#/insights/${post.id}`;
        robots = buildRobotsContent(seo.robots);
        const analysis = analyzePostSeo(post, seoConfig, settings, posts, services);
        seoScore = analysis.overallScore;
        geoScore = analysis.geoScore;
        const node = linkGraph.find((n) => n.id === post.id && n.type === 'post');
        if (node) {
          inboundCount = node.inboundCount;
          outboundCount = node.outboundCount;
        }
      } else {
        entityType = 'unknown';
      }
    } else if (route.page === 'service-detail') {
      const svc = services.find((s) => s.id === route.slug);
      if (svc) {
        pageKind = 'service';
        entityType = 'service';
        entityId = svc.id;
        const seo = mergeEntitySeo(svc.seo, 'Service');
        title = resolveTemplate(seo.metaTitle || seoConfig.serviceTitleTemplate, {
          title: svc.title,
          sitename,
          sep,
          category: svc.categoryLabel,
        });
        description = seo.metaDescription || svc.shortDescription;
        canonical = seo.canonicalUrl || `${baseUrl}/#/services/${svc.id}`;
        robots = buildRobotsContent(seo.robots);
        const analysis = analyzeServiceSeo(svc, seoConfig, settings);
        seoScore = analysis.overallScore;
        geoScore = analysis.geoScore;
        const node = linkGraph.find((n) => n.id === svc.id && n.type === 'service');
        if (node) {
          inboundCount = node.inboundCount;
          outboundCount = node.outboundCount;
        }
      } else {
        entityType = 'unknown';
      }
    } else if (route.page === 'result-detail') {
      const cs = caseStudies.find((c) => c.id === route.id);
      if (cs) {
        entityType = 'caseStudy';
        entityId = cs.id;
        title = `${cs.client}: ${cs.metricPrimary} ${sep} ${sitename}`;
        description = cs.headline;
      } else {
        entityType = 'unknown';
      }
    } else if (route.page === 'admin') {
      robots = 'noindex, nofollow';
      title = `Admin Console ${sep} ${sitename}`;
    } else if (!STATIC_ROUTES.has(cleanPath)) {
      entityType = 'unknown';
    }

    const activePost =
      entityType === 'post' ? posts.find((p) => p.id === entityId) : undefined;
    const activeService =
      entityType === 'service' ? services.find((s) => s.id === entityId) : undefined;

    const jsonLd = generateJsonLdGraph({
      pageKind,
      routePath: cleanPath,
      title,
      description,
      config: seoConfig,
      settings,
      post: activePost,
      service: activeService,
    });

    const graphList = Array.isArray((jsonLd as { '@graph'?: unknown[] })['@graph'])
      ? ((jsonLd as { '@graph': { '@type'?: string | string[] }[] })['@graph'] ?? [])
      : [];
    schemaTypes = graphList.flatMap((item) =>
      Array.isArray(item['@type'])
        ? item['@type']
        : item['@type']
          ? [String(item['@type'])]
          : []
    );

    const indexable =
      !redirectMatch && entityType !== 'unknown' && !robots.toLowerCase().includes('noindex');
    const excluded = seoConfig.excludedPaths.some((p) => p && cleanPath.startsWith(p));

    return {
      cleanPath,
      canonical,
      title,
      description,
      robots,
      redirectMatch,
      entityType,
      entityId,
      indexable: indexable && !excluded,
      excluded,
      seoScore,
      geoScore,
      inboundCount,
      outboundCount,
      schemaTypes,
      jsonLdString: JSON.stringify(jsonLd, null, 2),
    };
  }, [inspectedPath, settings, seoConfig, redirects, posts, services, caseStudies, linkRules]);

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#202124]">
              Google Search Console URL Inspector
            </h2>
            <p className="text-[12.5px] text-[#5F6368] mt-0.5">
              Inspect live canonical resolution, redirect rules, indexability, Schema @graph types,
              and internal link equity for any route on {settings.domain}.
            </p>
          </div>
          {inspection.entityType === 'post' && (
            <button
              type="button"
              onClick={() => onOpenPostEditor(inspection.entityId)}
              className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-[#E8F0FE] text-[#174EA6] text-[12.5px] font-medium cursor-pointer"
            >
              Edit post SEO
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {inspection.entityType === 'service' && (
            <button
              type="button"
              onClick={() => onOpenServiceEditor(inspection.entityId)}
              className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-[#E8F0FE] text-[#174EA6] text-[12.5px] font-medium cursor-pointer"
            >
              Edit service SEO
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inspectedPath}
              onChange={(e) => setInspectedPath(e.target.value)}
              placeholder="/services/technical-seo"
              className="w-full h-10 pl-10 pr-3 rounded-lg border border-[#DADCE0] font-mono text-[13px] focus:border-[#1A73E8] focus:outline-none"
            />
          </div>
          <select
            value={quickRoutes.some((r) => r.path === inspectedPath) ? inspectedPath : ''}
            onChange={(e) => {
              if (e.target.value) setInspectedPath(e.target.value);
            }}
            className="md:col-span-5 h-10 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
          >
            <option value="">Select a route to inspect…</option>
            {quickRoutes.map((r) => (
              <option key={r.path} value={r.path}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Indexing Verdict + Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            {inspection.indexable ? (
              <CheckCircle2 className="w-5 h-5 text-[#1E8E3E] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#D93025] shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-[15px] font-semibold text-[#202124]">
                {inspection.redirectMatch
                  ? `Redirect active (${inspection.redirectMatch.code} -> ${inspection.redirectMatch.targetUrl})`
                  : inspection.entityType === 'unknown'
                    ? 'Route does not match a known published page'
                    : inspection.indexable
                      ? 'URL is eligible for Google & AI Search indexing'
                      : 'Excluded from search indexing (noindex or excluded path)'}
              </div>
              <div className="text-[12.5px] text-[#5F6368] mt-1 font-mono break-all">
                Canonical: {inspection.canonical}
              </div>
            </div>
          </div>

          {/* SERP Live Preview */}
          <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#E8EAED] space-y-1">
            <div className="text-[12px] text-[#5F6368] flex items-center justify-between">
              <span>{settings.domain}</span>
              <span className="font-mono tabular-nums">
                Title: {inspection.title.length} chars · Desc: {inspection.description.length} chars
              </span>
            </div>
            <div className="text-[18px] text-[#1A0DAB] leading-snug">{inspection.title}</div>
            <p className="text-[13px] text-[#4D5156] leading-relaxed">{inspection.description}</p>
          </div>

          {/* Technical Diagnostics */}
          <div className="divide-y divide-[#E8EAED] text-[13px]">
            <div className="py-2 flex items-center justify-between gap-4">
              <span className="text-[#5F6368]">Meta robots directive</span>
              <span className="font-mono text-[#202124]">{inspection.robots}</span>
            </div>
            <div className="py-2 flex items-center justify-between gap-4">
              <span className="text-[#5F6368]">Sitemap eligibility</span>
              <span className="font-medium text-[#202124]">
                {inspection.indexable && !inspection.excluded ? 'Included in sitemap.xml' : 'Excluded'}
              </span>
            </div>
            <div className="py-2 flex items-center justify-between gap-4">
              <span className="text-[#5F6368]">Detected Schema @graph types</span>
              <span className="font-mono text-[12px] text-[#1A73E8] text-right">
                {inspection.schemaTypes.join(', ')}
              </span>
            </div>
            {inspection.seoScore !== null && (
              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5F6368]">On-page SEO &amp; AI/GEO score</span>
                <span className="font-mono font-semibold tabular-nums text-[#202124]">
                  SEO {inspection.seoScore}/100 · AI/GEO {inspection.geoScore}/100
                </span>
              </div>
            )}
            {inspection.inboundCount !== null && (
              <div className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#5F6368]">Internal link equity</span>
                <span className="font-mono text-[#202124] tabular-nums">
                  {inspection.inboundCount} inbound · {inspection.outboundCount} outbound
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Live JSON-LD Payload */}
        <div className="lg:col-span-5 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-[#202124] inline-flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-[#1A73E8]" />
              Rendered JSON-LD Output
            </h3>
            <a
              href={`#${inspection.cleanPath}`}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1A73E8] hover:underline"
            >
              Open route
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <pre className="p-3.5 rounded-lg bg-[#202124] text-[#E8EAED] text-[11.5px] font-mono overflow-x-auto max-h-80 leading-relaxed">
            {inspection.jsonLdString}
          </pre>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Globe,
  Sparkles,
} from 'lucide-react';
import { useCms } from '../../lib/cmsStore';
import {
  analyzePostSeo,
  analyzeServiceSeo,
  buildLinkGraph,
  cleanDomainUrl,
  detectCannibalization,
  generateSeoCsvReport,
  mergeEntitySeo,
} from '../../lib/seoEngine';
import { SeoBulkEditor } from './seo/SeoBulkEditor';
import { SeoRedirectsTab } from './seo/SeoRedirectsTab';
import { SeoLinkIntelTab } from './seo/SeoLinkIntelTab';
import { SeoAiGeoTab } from './seo/SeoAiGeoTab';
import { SeoGlobalConfigTab } from './seo/SeoGlobalConfigTab';
import { SeoUrlInspectorTab } from './seo/SeoUrlInspectorTab';

interface AdminSeoAuditProps {
  onOpenPostEditor: (postId: string) => void;
  onOpenServiceEditor: (serviceId: string) => void;
  onOpenSettings: () => void;
  onNotify: (message: string) => void;
}

type SeoTab =
  | 'overview'
  | 'inspector'
  | 'bulk'
  | 'redirects'
  | 'links'
  | 'geo'
  | 'schema'
  | 'technical';

export function AdminSeoAudit({
  onOpenPostEditor,
  onOpenServiceEditor,
  onOpenSettings,
  onNotify,
}: AdminSeoAuditProps) {
  const {
    posts,
    publishedPosts,
    services,
    activeServices,
    settings,
    seoConfig,
    redirects,
    notFoundLogs,
    linkRules,
  } = useCms();

  const [activeTab, setActiveTab] = useState<SeoTab>('overview');
  const [filterScope, setFilterScope] = useState<'all' | 'post' | 'service' | 'needs-work'>('all');

  const baseUrl = cleanDomainUrl(settings.domain);

  const scoredItems = useMemo(() => {
    const postRows = posts.map((p) => {
      const analysis = analyzePostSeo(p, seoConfig, settings, posts, services);
      const seo = mergeEntitySeo(p.seo, 'BlogPosting');
      return {
        id: p.id,
        type: 'post' as const,
        title: p.title,
        status: p.status,
        path: `/insights/${p.id}`,
        analysis,
        schemaType: seo.schemaType,
        indexable: seo.robots.index,
        pillar: seo.pillarContent,
      };
    });

    const serviceRows = services.map((s) => {
      const analysis = analyzeServiceSeo(s, seoConfig, settings);
      const seo = mergeEntitySeo(s.seo, 'Service');
      return {
        id: s.id,
        type: 'service' as const,
        title: s.title,
        status: s.enabled ? 'active' : 'hidden',
        path: `/services/${s.id}`,
        analysis,
        schemaType: seo.schemaType,
        indexable: seo.robots.index,
        pillar: seo.pillarContent,
      };
    });

    return [...postRows, ...serviceRows].sort(
      (a, b) => a.analysis.overallScore - b.analysis.overallScore
    );
  }, [posts, services, seoConfig, settings]);

  const summary = useMemo(() => {
    const total = scoredItems.length;
    const avgOverall =
      total > 0
        ? Math.round(scoredItems.reduce((s, r) => s + r.analysis.overallScore, 0) / total)
        : 0;
    const avgGeo =
      total > 0
        ? Math.round(scoredItems.reduce((s, r) => s + r.analysis.geoScore, 0) / total)
        : 0;
    const missingKw = scoredItems.filter((r) => !r.analysis.primaryKeyword).length;
    const cannibal = detectCannibalization(posts, services).length;
    const orphans = buildLinkGraph(posts, services, linkRules).filter((n) => n.isOrphan).length;
    return { total, avgOverall, avgGeo, missingKw, cannibal, orphans };
  }, [scoredItems, posts, services, linkRules]);

  const filteredLeaderboard = useMemo(
    () =>
      scoredItems.filter((item) => {
        if (filterScope === 'post') return item.type === 'post';
        if (filterScope === 'service') return item.type === 'service';
        if (filterScope === 'needs-work') return item.analysis.overallScore < 75;
        return true;
      }),
    [scoredItems, filterScope]
  );

  const exportCsvReport = () => {
    const csv = generateSeoCsvReport(posts, services, seoConfig, settings);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igdma-seo-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded full SEO audit CSV report.');
  };

  const tabs: { id: SeoTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview & audit' },
    { id: 'inspector', label: 'URL inspector' },
    { id: 'bulk', label: 'Bulk editor' },
    { id: 'redirects', label: 'Redirects & 404s', count: redirects.length + notFoundLogs.length },
    { id: 'links', label: 'Links & intelligence', count: summary.cannibal || undefined },
    { id: 'geo', label: 'AI / GEO & llms.txt' },
    { id: 'schema', label: 'Schema & local SEO' },
    { id: 'technical', label: 'Sitemap, robots & meta' },
  ];

  const siteReadiness = [
    {
      label: 'Primary domain configured',
      ok: Boolean(settings.domain && settings.domain.includes('.')),
      detail: settings.domain || 'Missing',
    },
    {
      label: 'Google Search Console verification meta',
      ok: Boolean(seoConfig.googleVerification.trim()),
      detail: seoConfig.googleVerification.trim() ? 'Verified token saved' : 'Not added yet',
    },
    {
      label: 'Organization Knowledge Graph complete',
      ok: Boolean(seoConfig.orgName && seoConfig.streetAddress && seoConfig.sameAs.length >= 2),
      detail: `${seoConfig.orgType} · ${seoConfig.sameAs.length} social profiles`,
    },
    {
      label: 'AI / llms.txt knowledge index enabled',
      ok: Boolean(seoConfig.enableLlmsTxt && seoConfig.brandEntityBio),
      detail: `Policy: ${seoConfig.aiCrawlersPolicy}`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124] flex items-center gap-2">
            SEO Command Center
            <span className="text-[12px] font-medium text-[#1A73E8] bg-[#E8F0FE] px-2.5 py-0.5 rounded-full">
              Pro + AI/GEO
            </span>
          </h1>
          <p className="text-[13.5px] text-[#5F6368] mt-1">
            Full technical SEO, bulk editor, redirects, 404 monitor, internal link graph,
            cannibalization detector, Schema @graph, and llms.txt for{' '}
            <span className="font-medium text-[#202124]">{baseUrl}</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsvReport}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export SEO CSV
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="h-9 px-3.5 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer whitespace-nowrap"
          >
            Site settings
          </button>
        </div>
      </div>

      {/* Sub-Navigation Bar */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#DADCE0]">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2.5 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'border-[#1A73E8] text-[#1A73E8]'
                  : 'border-transparent text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {tab.id === 'geo' && <Sparkles className="w-3.5 h-3.5" />}
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="text-[11px] font-mono text-[#5F6368] tabular-nums">
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                label: 'Average SEO score',
                value: `${summary.avgOverall}`,
                note: 'Out of 100 across all pages',
                accent: '#1A73E8',
              },
              {
                label: 'AI / GEO score',
                value: `${summary.avgGeo}`,
                note: 'Citation & LLM readiness',
                accent: '#1E8E3E',
              },
              {
                label: 'Missing keywords',
                value: `${summary.missingKw}`,
                note: `of ${summary.total} pages`,
                accent: '#F9AB00',
              },
              {
                label: 'Orphan pages',
                value: `${summary.orphans}`,
                note: '0 inbound links found',
                accent: '#8430CE',
              },
              {
                label: 'Cannibalization',
                value: `${summary.cannibal}`,
                note: 'Overlapping focus keywords',
                accent: '#D93025',
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden"
              >
                <div className="h-1 w-full" style={{ backgroundColor: kpi.accent }} />
                <div className="p-4">
                  <div className="text-[12px] font-medium text-[#5F6368]">{kpi.label}</div>
                  <div className="mt-1.5 font-display text-[26px] font-semibold text-[#202124] tabular-nums leading-none">
                    {kpi.value}
                  </div>
                  <div className="mt-1.5 text-[11.5px] text-[#70757A]">{kpi.note}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Site-Wide Technical Snapshot & Snippet Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
              <div className="text-[12.5px] font-medium text-[#5F6368] inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#1A73E8]" />
                Homepage Google snippet preview
              </div>
              <div className="space-y-1">
                <div className="text-[12.5px] text-[#202124] flex items-center gap-2">
                  <img
                    src="/src/assets/images/igdma-icon.png"
                    alt=""
                    className="w-4 h-4 rounded-sm object-contain"
                  />
                  <span>{settings.brandName.toUpperCase()}</span>
                  <span className="text-[#5F6368]">› {settings.domain}</span>
                </div>
                <div className="text-[19px] text-[#1A0DAB] leading-snug">
                  {seoConfig.homeTitle || `${settings.brandName.toUpperCase()} — ${settings.fullName}`}
                </div>
                <p className="text-[13px] text-[#4D5156] leading-relaxed">
                  {seoConfig.homeDescription || settings.tagline}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap gap-3 text-[12px] text-[#5F6368]">
                <span>{publishedPosts.length} published articles</span>
                <span>·</span>
                <span>{activeServices.length} active services</span>
                <span>·</span>
                <span>{redirects.length} redirects</span>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#DADCE0] rounded-xl divide-y divide-[#E8EAED]">
              {siteReadiness.map((item) => (
                <div
                  key={item.label}
                  className="px-5 py-3 flex items-center justify-between gap-3 text-[13px]"
                >
                  <div className="flex items-start gap-2.5">
                    {item.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-[#1E8E3E] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-medium text-[#202124]">{item.label}</div>
                      <div className="text-[11.5px] text-[#5F6368]">{item.detail}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* All Pages SEO Leaderboard */}
          <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[14.5px] font-semibold text-[#202124]">
                Content SEO &amp; AI/GEO leaderboard
              </h2>
              <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px]">
                {(
                  [
                    { id: 'all', label: `All (${scoredItems.length})` },
                    {
                      id: 'needs-work',
                      label: `Needs work (${scoredItems.filter((i) => i.analysis.overallScore < 75).length})`,
                    },
                    { id: 'post', label: `Posts (${posts.length})` },
                    { id: 'service', label: `Services (${services.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFilterScope(t.id)}
                    className={`px-3 py-1 rounded-md font-medium cursor-pointer whitespace-nowrap ${
                      filterScope === t.id ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                    <th className="py-2.5 px-4">Page</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Focus keyword</th>
                    <th className="py-2.5 px-3">SEO</th>
                    <th className="py-2.5 px-3">AI/GEO</th>
                    <th className="py-2.5 px-3">Words</th>
                    <th className="py-2.5 px-3">Schema</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED]">
                  {filteredLeaderboard.map((row) => (
                    <tr key={`${row.type}-${row.id}`} className="hover:bg-[#F8F9FA]">
                      <td className="py-3 px-4 min-w-[220px]">
                        <div className="font-medium text-[#202124] line-clamp-1">{row.title}</div>
                        <div className="text-[11.5px] font-mono text-[#70757A]">{row.path}</div>
                      </td>
                      <td className="py-3 px-3 text-[#5F6368] capitalize">{row.type}</td>
                      <td className="py-3 px-3 text-[12.5px]">
                        {row.analysis.primaryKeyword ? (
                          <span className="text-[#202124]">{row.analysis.primaryKeyword}</span>
                        ) : (
                          <span className="text-[#D93025]">Not set</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold tabular-nums">
                        <span
                          className={
                            row.analysis.overallScore >= 80
                              ? 'text-[#1E8E3E]'
                              : row.analysis.overallScore >= 55
                                ? 'text-[#B06000]'
                                : 'text-[#D93025]'
                          }
                        >
                          {row.analysis.overallScore}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold tabular-nums">
                        <span
                          className={
                            row.analysis.geoScore >= 80
                              ? 'text-[#1E8E3E]'
                              : row.analysis.geoScore >= 55
                                ? 'text-[#B06000]'
                                : 'text-[#D93025]'
                          }
                        >
                          {row.analysis.geoScore}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[#5F6368] tabular-nums">
                        {row.analysis.wordCount}
                      </td>
                      <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">
                        {row.schemaType}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            row.type === 'post'
                              ? onOpenPostEditor(row.id)
                              : onOpenServiceEditor(row.id)
                          }
                          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                        >
                          Optimize
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'inspector' && (
        <SeoUrlInspectorTab
          onOpenPostEditor={onOpenPostEditor}
          onOpenServiceEditor={onOpenServiceEditor}
        />
      )}

      {activeTab === 'bulk' && <SeoBulkEditor onNotify={onNotify} />}

      {activeTab === 'redirects' && <SeoRedirectsTab onNotify={onNotify} />}

      {activeTab === 'links' && (
        <SeoLinkIntelTab
          onOpenPostEditor={onOpenPostEditor}
          onOpenServiceEditor={onOpenServiceEditor}
          onNotify={onNotify}
        />
      )}

      {activeTab === 'geo' && (
        <SeoAiGeoTab onOpenPostEditor={onOpenPostEditor} onNotify={onNotify} />
      )}

      {activeTab === 'schema' && <SeoGlobalConfigTab mode="schema" onNotify={onNotify} />}

      {activeTab === 'technical' && <SeoGlobalConfigTab mode="technical" onNotify={onNotify} />}
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Link2,
  Monitor,
  Plus,
  Share2,
  Smartphone,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  analyzePageSeo,
  analyzePostSeo,
  analyzeServiceSeo,
  buildRobotsContent,
  cleanDomainUrl,
  EntitySeo,
  generateJsonLdGraph,
  mergeEntitySeo,
  SCHEMA_TYPES,
  SchemaType,
  SeoCheck,
  SeoPageInput,
  SeoPostInput,
  SeoServiceInput,
} from '../../../lib/seoEngine';
import { MediaAsset, useCms } from '../../../lib/cmsStore';

interface SeoEditorPanelProps {
  mode: 'post' | 'service' | 'page';
  post?: SeoPostInput;
  service?: SeoServiceInput;
  page?: SeoPageInput;
  value?: EntitySeo;
  onChange: (next: EntitySeo) => void;
  media: MediaAsset[];
}

function scoreColor(score: number): string {
  if (score >= 80) return '#1E8E3E';
  if (score >= 55) return '#D97706';
  return '#D93025';
}

function scoreLabel(score: number): string {
  if (score >= 80) return 'Strong';
  if (score >= 55) return 'Needs polish';
  return 'Critical';
}

export function SeoEditorPanel({
  mode,
  post,
  service,
  page,
  value,
  onChange,
  media,
}: SeoEditorPanelProps) {
  const { settings, seoConfig, posts, services } = useCms();
  const defaultSchema: SchemaType =
    mode === 'post' ? 'BlogPosting' : mode === 'service' ? 'Service' : 'WebPage';
  const seo = useMemo(() => mergeEntitySeo(value, defaultSchema), [value, defaultSchema]);

  const [tab, setTab] = useState<'general' | 'advanced' | 'schema' | 'social'>('general');
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [kwDraft, setKwDraft] = useState('');
  const [openGroups, setOpenGroups] = useState<Set<SeoCheck['group']>>(
    () => new Set(['Basic SEO', 'AI / GEO Search'])
  );
  const [showSocialMedia, setShowSocialMedia] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);

  const analysis = useMemo(() => {
    if (mode === 'post' && post) {
      return analyzePostSeo({ ...post, seo }, seoConfig, settings, posts, services);
    }
    if (mode === 'service' && service) {
      return analyzeServiceSeo({ ...service, seo }, seoConfig, settings);
    }
    if (mode === 'page' && page) {
      return analyzePageSeo({ ...page, seo }, seoConfig, settings, posts, services);
    }
    return null;
  }, [mode, post, service, page, seo, seoConfig, settings, posts, services]);

  const baseUrl = cleanDomainUrl(settings.domain);
  const routePath =
    mode === 'post'
      ? `/insights/${post?.id || 'your-slug'}`
      : mode === 'service'
        ? `/services/${service?.id || 'your-service'}`
        : page?.routePath || `/p/${page?.id || 'your-page'}`;
  const fullDisplayUrl = seo.canonicalUrl.trim() || `${baseUrl}/#${routePath}`;

  const schemaJson = useMemo(() => {
    if (!analysis) return '';
    return JSON.stringify(
      generateJsonLdGraph({
        pageKind: mode,
        routePath,
        title: analysis.resolvedTitle,
        description: analysis.resolvedDescription,
        config: seoConfig,
        settings,
        post: mode === 'post' && post ? { ...post, seo } : undefined,
        service: mode === 'service' && service ? { ...service, seo } : undefined,
        page: mode === 'page' && page ? { ...page, seo } : undefined,
      }),
      null,
      2
    );
  }, [analysis, mode, routePath, seoConfig, settings, post, service, page, seo]);

  const update = (patch: Partial<EntitySeo>) => {
    onChange({ ...seo, ...patch });
  };

  const addKeyword = () => {
    const clean = kwDraft.trim();
    if (!clean) return;
    if (seo.focusKeywords.some((k) => k.toLowerCase() === clean.toLowerCase())) {
      setKwDraft('');
      return;
    }
    update({ focusKeywords: [...seo.focusKeywords, clean].slice(0, 5) });
    setKwDraft('');
  };

  const removeKeyword = (kw: string) => {
    update({ focusKeywords: seo.focusKeywords.filter((k) => k !== kw) });
  };

  const insertToken = (field: 'metaTitle' | 'metaDescription', token: string) => {
    const current = seo[field] || '';
    const next = current ? `${current} ${token}` : token;
    update({ [field]: next });
  };

  const toggleGroup = (group: SeoCheck['group']) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  if (!analysis) return null;

  const groupedChecks = Array.from(
    analysis.checks.reduce((map, check) => {
      const list = map.get(check.group) || [];
      list.push(check);
      map.set(check.group, list);
      return map;
    }, new Map<SeoCheck['group'], SeoCheck[]>())
  );

  const previewOgImage =
    seo.ogImage ||
    (mode === 'post' ? post?.image : mode === 'service' ? service?.image : page?.heroImage) ||
    seoConfig.defaultOgImage;
  const previewOgTitle = seo.ogTitle || analysis.resolvedTitle;
  const previewOgDesc = seo.ogDescription || analysis.resolvedDescription;

  return (
    <section className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
      {/* Scoreboard Header */}
      <div className="px-5 py-4 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-4 bg-[#F8F9FA]">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl border-2 flex flex-col items-center justify-center bg-white shrink-0"
            style={{ borderColor: scoreColor(analysis.overallScore) }}
          >
            <span
              className="font-mono text-[15px] font-bold leading-none tabular-nums"
              style={{ color: scoreColor(analysis.overallScore) }}
            >
              {analysis.overallScore}
            </span>
            <span className="text-[9px] text-[#5F6368] uppercase tracking-wider">/100</span>
          </div>
          <div>
            <div className="text-[14.5px] font-semibold text-[#202124] flex items-center gap-2">
              SEO &amp; AI Search Optimizer
              <span
                className="text-[12px] font-medium"
                style={{ color: scoreColor(analysis.overallScore) }}
              >
                {scoreLabel(analysis.overallScore)}
              </span>
            </div>
            <div className="text-[12px] text-[#5F6368] flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 tabular-nums">
              <span>Basic: {analysis.basicScore}</span>
              <span>Readability: {analysis.readabilityScore}</span>
              <span>AI/GEO: {analysis.geoScore}</span>
              <span>{analysis.wordCount} words</span>
            </div>
          </div>
        </div>

        {/* Clean Tab Bar */}
        <div className="flex items-center gap-1 p-1 bg-[#E8EAED] rounded-lg text-[12.5px]">
          {(
            [
              { id: 'general', label: 'General' },
              { id: 'advanced', label: 'Advanced' },
              { id: 'schema', label: 'Schema' },
              { id: 'social', label: 'Social' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-5 text-[13px]">
        {tab === 'general' && (
          <>
            {/* Google SERP Preview */}
            <div className="rounded-xl border border-[#DADCE0] bg-[#FAFAFA] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5F6368]">
                  <Globe className="w-3.5 h-3.5 text-[#1A73E8]" />
                  Google snippet preview
                </div>
                <div className="flex items-center gap-1 bg-white border border-[#DADCE0] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setSerpDevice('desktop')}
                    className={`p-1 rounded-md cursor-pointer ${
                      serpDevice === 'desktop' ? 'bg-[#E8F0FE] text-[#1A73E8]' : 'text-[#5F6368]'
                    }`}
                    aria-label="Desktop snippet preview"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSerpDevice('mobile')}
                    className={`p-1 rounded-md cursor-pointer ${
                      serpDevice === 'mobile' ? 'bg-[#E8F0FE] text-[#1A73E8]' : 'text-[#5F6368]'
                    }`}
                    aria-label="Mobile snippet preview"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div
                className={`bg-white border border-[#E8EAED] rounded-lg p-4 space-y-1 ${
                  serpDevice === 'mobile' ? 'max-w-[360px]' : 'max-w-[600px]'
                }`}
              >
                <div className="flex items-center gap-2 text-[12px] text-[#202124]">
                  <img
                    src="/src/assets/images/igdma-icon.png"
                    alt=""
                    className="w-4 h-4 rounded-sm object-contain"
                  />
                  <span className="font-medium">{settings.brandName.toUpperCase()}</span>
                  <span className="text-[#5F6368] truncate">
                    › {seo.breadcrumbTitle || routePath.replace(/^\//, '').replace(/\//g, ' › ')}
                  </span>
                </div>
                <div className="text-[18px] leading-snug text-[#1A0DAB] font-normal break-words">
                  {analysis.resolvedTitle.slice(0, serpDevice === 'mobile' ? 60 : 70)}
                  {analysis.resolvedTitle.length > (serpDevice === 'mobile' ? 60 : 70) ? '…' : ''}
                </div>
                {seo.ratingValue && seo.ratingCount && (
                  <div className="text-[12px] text-[#70757A]">
                    Rating: {seo.ratingValue}/5 · {seo.ratingCount} reviews
                  </div>
                )}
                <p className="text-[13px] text-[#4D5156] leading-relaxed break-words">
                  {analysis.resolvedDescription.slice(0, serpDevice === 'mobile' ? 120 : 160)}
                  {analysis.resolvedDescription.length > (serpDevice === 'mobile' ? 120 : 160)
                    ? '…'
                    : ''}
                </p>
              </div>
            </div>

            {/* Focus Keywords (1 Primary + up to 4 Secondary) */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[12.5px] font-semibold text-[#202124]">
                  Focus keywords ({seo.focusKeywords.length}/5)
                </label>
                <label className="inline-flex items-center gap-2 text-[12.5px] text-[#3C4043] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={seo.pillarContent}
                    onChange={(e) => update({ pillarContent: e.target.checked })}
                  />
                  Pillar / Cornerstone content
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={kwDraft}
                  onChange={(e) => setKwDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addKeyword();
                    }
                  }}
                  placeholder="Add focus keyword and press Enter (first = primary)…"
                  className="flex-1 h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  disabled={seo.focusKeywords.length >= 5}
                  className="h-9 px-3.5 rounded-lg border border-[#DADCE0] bg-white font-medium text-[#1A73E8] hover:bg-[#F8F9FA] disabled:opacity-40 cursor-pointer"
                >
                  Add
                </button>
              </div>
              {seo.focusKeywords.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {seo.focusKeywords.map((kw, idx) => (
                    <span
                      key={kw}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12.5px] border ${
                        idx === 0
                          ? 'border-[#1A73E8]/35 bg-[#E8F0FE] text-[#174EA6] font-medium'
                          : 'border-[#DADCE0] bg-[#F8F9FA] text-[#3C4043]'
                      }`}
                    >
                      {idx === 0 ? `Primary: ${kw}` : kw}
                      <button
                        type="button"
                        onClick={() => removeKeyword(kw)}
                        aria-label={`Remove ${kw}`}
                        className="hover:text-[#D93025] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* SEO Title + Pixel Bar */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[12.5px] font-semibold text-[#202124]">SEO title</label>
                <span className="text-[12px] font-mono text-[#5F6368] tabular-nums">
                  {analysis.titleChars}/60 chars · ~{analysis.titlePixels}px / 580px
                </span>
              </div>
              <input
                type="text"
                value={seo.metaTitle}
                onChange={(e) => update({ metaTitle: e.target.value })}
                placeholder={
                  mode === 'post'
                    ? seoConfig.postTitleTemplate
                    : mode === 'service'
                      ? seoConfig.serviceTitleTemplate
                      : '%title% %sep% %sitename%'
                }
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
              />
              <div className="h-1.5 rounded-full bg-[#F1F3F4] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((analysis.titlePixels / 600) * 100))}%`,
                    backgroundColor:
                      analysis.titlePixels <= 580 && analysis.titleChars >= 30
                        ? '#1E8E3E'
                        : analysis.titlePixels <= 620
                          ? '#D97706'
                          : '#D93025',
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11.5px]">
                {['%title%', '%sep%', '%sitename%', '%category%', '%year%'].map((tok) => (
                  <button
                    key={tok}
                    type="button"
                    onClick={() => insertToken('metaTitle', tok)}
                    className="px-2 py-0.5 rounded border border-[#DADCE0] bg-[#F8F9FA] text-[#5F6368] hover:text-[#1A73E8] font-mono cursor-pointer"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>

            {/* Meta Description */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[12.5px] font-semibold text-[#202124]">
                  Meta description
                </label>
                <span className="text-[12px] font-mono text-[#5F6368] tabular-nums">
                  {analysis.descChars}/160 chars
                </span>
              </div>
              <textarea
                rows={2}
                value={seo.metaDescription}
                onChange={(e) => update({ metaDescription: e.target.value })}
                placeholder="Write a compelling search snippet including your primary keyword…"
                className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[13px]"
              />
              <div className="h-1.5 rounded-full bg-[#F1F3F4] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((analysis.descChars / 160) * 100))}%`,
                    backgroundColor:
                      analysis.descChars >= 110 && analysis.descChars <= 165
                        ? '#1E8E3E'
                        : analysis.descChars >= 60
                          ? '#D97706'
                          : '#D93025',
                  }}
                />
              </div>
            </div>

            {/* Canonical URL */}
            <div>
              <label className="block text-[12.5px] font-semibold text-[#202124] mb-1">
                Canonical URL override (optional)
              </label>
              <input
                type="url"
                value={seo.canonicalUrl}
                onChange={(e) => update({ canonicalUrl: e.target.value })}
                placeholder={fullDisplayUrl}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[12.5px] font-mono"
              />
            </div>

            {/* Grouped RankMath Pro+ Checks */}
            <div className="border border-[#E8EAED] rounded-xl overflow-hidden divide-y divide-[#E8EAED]">
              {groupedChecks.map(([group, items]) => {
                const isOpen = openGroups.has(group);
                const passCount = items.filter((i) => i.status === 'pass').length;
                const failCount = items.filter((i) => i.status === 'fail').length;
                return (
                  <div key={group}>
                    <button
                      type="button"
                      onClick={() => toggleGroup(group)}
                      className="w-full px-4 py-2.5 bg-[#F8F9FA] hover:bg-[#F1F3F4] flex items-center justify-between text-left cursor-pointer"
                    >
                      <span className="font-semibold text-[#202124] inline-flex items-center gap-2">
                        {group === 'AI / GEO Search' && (
                          <Sparkles className="w-3.5 h-3.5 text-[#1A73E8]" />
                        )}
                        {group}
                      </span>
                      <span className="text-[12px] font-mono text-[#5F6368] tabular-nums">
                        {passCount}/{items.length} passed
                        {failCount > 0 ? ` · ${failCount} error(s)` : ''}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="divide-y divide-[#F1F3F4]">
                        {items.map((check) => (
                          <div
                            key={check.id}
                            className="px-4 py-2.5 flex items-start gap-2.5 text-[12.5px]"
                          >
                            {check.status === 'pass' ? (
                              <CheckCircle2 className="w-4 h-4 text-[#1E8E3E] shrink-0 mt-0.5" />
                            ) : check.status === 'warn' ? (
                              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-[#D93025] shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <div className="font-medium text-[#202124]">{check.label}</div>
                              <div className="text-[#5F6368] mt-0.5">{check.detail}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Real-Time Internal Link Opportunities */}
            {analysis.linkSuggestions.length > 0 && (
              <div className="rounded-xl border border-[#DADCE0] p-4 space-y-2.5">
                <div className="text-[12.5px] font-semibold text-[#202124] inline-flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-[#1A73E8]" />
                  Suggested internal links for this content
                </div>
                <div className="divide-y divide-[#F1F3F4]">
                  {analysis.linkSuggestions.map((sug) => (
                    <div
                      key={`${sug.targetType}-${sug.targetId}`}
                      className="py-2 flex flex-wrap items-center justify-between gap-2 text-[12.5px]"
                    >
                      <div>
                        <span className="font-medium text-[#202124]">{sug.targetTitle}</span>
                        <div className="text-[11.5px] text-[#5F6368]">
                          Anchor: “{sug.anchorText}” · {sug.reason}
                        </div>
                      </div>
                      <span className="font-mono text-[11.5px] text-[#1A73E8]">{sug.targetPath}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'advanced' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[#E8EAED] bg-[#F8F9FA] px-3.5 py-2.5 text-[12px] font-mono text-[#3C4043]">
              meta name="robots" content="{buildRobotsContent(seo.robots)}"
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  ['index', 'Allow search indexing (index)'],
                  ['follow', 'Follow outbound links (follow)'],
                  ['noarchive', 'Prevent cached copy (noarchive)'],
                  ['nosnippet', 'Suppress text snippet (nosnippet)'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2.5 p-3 rounded-lg border border-[#DADCE0] cursor-pointer text-[#202124]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(seo.robots[key])}
                    onChange={(e) =>
                      update({ robots: { ...seo.robots, [key]: e.target.checked } })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Max snippet length (-1 = unlimited)
                </label>
                <input
                  type="text"
                  value={seo.robots.maxSnippet}
                  onChange={(e) =>
                    update({ robots: { ...seo.robots, maxSnippet: e.target.value } })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Max image preview
                </label>
                <select
                  value={seo.robots.maxImagePreview}
                  onChange={(e) =>
                    update({
                      robots: {
                        ...seo.robots,
                        maxImagePreview: e.target.value as 'none' | 'standard' | 'large',
                      },
                    })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                >
                  <option value="large">Large (Recommended for Discover)</option>
                  <option value="standard">Standard</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Breadcrumb title override
              </label>
              <input
                type="text"
                value={seo.breadcrumbTitle}
                onChange={(e) => update({ breadcrumbTitle: e.target.value })}
                placeholder="Shorter label shown in BreadcrumbList schema…"
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
          </div>
        )}

        {tab === 'schema' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Schema type
                </label>
                <select
                  value={seo.schemaType}
                  onChange={(e) => update({ schemaType: e.target.value as SchemaType })}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                >
                  {SCHEMA_TYPES.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label} ({st.group})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Rating value (optional)
                </label>
                <input
                  type="text"
                  value={seo.ratingValue}
                  onChange={(e) => update({ ratingValue: e.target.value })}
                  placeholder="4.9"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Review count (optional)
                </label>
                <input
                  type="text"
                  value={seo.ratingCount}
                  onChange={(e) => update({ ratingCount: e.target.value })}
                  placeholder="128"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
            </div>

            {/* Extra FAQ Rich Snippet Builder */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[12.5px] font-semibold text-[#202124]">
                  FAQ rich snippet items ({seo.faqs.length})
                </label>
                <button
                  type="button"
                  onClick={() => update({ faqs: [...seo.faqs, { question: '', answer: '' }] })}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add FAQ
                </button>
              </div>
              {seo.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-[#DADCE0] bg-[#FAFAFA] space-y-2"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        update({
                          faqs: seo.faqs.map((f, i) =>
                            i === idx ? { ...f, question: e.target.value } : f
                          ),
                        })
                      }
                      placeholder="Question"
                      className="flex-1 h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => update({ faqs: seo.faqs.filter((_, i) => i !== idx) })}
                      className="text-[#D93025] px-1.5 cursor-pointer"
                      aria-label="Remove FAQ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      update({
                        faqs: seo.faqs.map((f, i) =>
                          i === idx ? { ...f, answer: e.target.value } : f
                        ),
                      })
                    }
                    placeholder="Concise direct answer…"
                    className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white"
                  />
                </div>
              ))}
            </div>

            {seo.schemaType === 'HowTo' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[12.5px] font-semibold text-[#202124]">
                    How-To steps ({seo.howToSteps.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      update({ howToSteps: [...seo.howToSteps, { name: '', text: '' }] })
                    }
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add step
                  </button>
                </div>
                {seo.howToSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-[#DADCE0] bg-[#FAFAFA] space-y-2"
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={step.name}
                        onChange={(e) =>
                          update({
                            howToSteps: seo.howToSteps.map((s, i) =>
                              i === idx ? { ...s, name: e.target.value } : s
                            ),
                          })
                        }
                        placeholder={`Step ${idx + 1} title`}
                        className="flex-1 h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update({ howToSteps: seo.howToSteps.filter((_, i) => i !== idx) })
                        }
                        className="text-[#D93025] px-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={step.text}
                      onChange={(e) =>
                        update({
                          howToSteps: seo.howToSteps.map((s, i) =>
                            i === idx ? { ...s, text: e.target.value } : s
                          ),
                        })
                      }
                      placeholder="Step instructions…"
                      className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-white"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Live JSON-LD Preview */}
            <div className="rounded-xl border border-[#DADCE0] overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F8F9FA] border-b border-[#E8EAED] flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-[#202124]">
                  Live JSON-LD @graph output
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(schemaJson).catch(() => undefined);
                    setCopiedSchema(true);
                    window.setTimeout(() => setCopiedSchema(false), 1600);
                  }}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  {copiedSchema ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSchema ? 'Copied' : 'Copy JSON-LD'}
                </button>
              </div>
              <pre className="p-3.5 text-[11px] font-mono text-[#3C4043] bg-[#FAFAFA] overflow-x-auto max-h-56 leading-relaxed">
                {schemaJson}
              </pre>
            </div>
          </div>
        )}

        {tab === 'social' && (
          <div className="space-y-4">
            {/* Visual OpenGraph Card Preview */}
            <div className="max-w-lg rounded-xl border border-[#DADCE0] overflow-hidden bg-white">
              <div className="aspect-[1.91/1] bg-[#F1F3F4] flex items-center justify-center overflow-hidden">
                {previewOgImage ? (
                  <img
                    src={previewOgImage}
                    alt="Social share preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Share2 className="w-8 h-8 text-[#9AA0A6]" />
                )}
              </div>
              <div className="p-3.5 bg-[#F8F9FA] border-t border-[#E8EAED] space-y-0.5">
                <div className="text-[11px] uppercase tracking-wider text-[#5F6368]">
                  {settings.domain}
                </div>
                <div className="text-[14.5px] font-semibold text-[#202124] leading-snug line-clamp-2">
                  {previewOgTitle}
                </div>
                <div className="text-[12.5px] text-[#5F6368] line-clamp-2">{previewOgDesc}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Social title override
                </label>
                <input
                  type="text"
                  value={seo.ogTitle}
                  onChange={(e) => update({ ogTitle: e.target.value })}
                  placeholder={analysis.resolvedTitle}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  X / Twitter card type
                </label>
                <select
                  value={seo.twitterCard}
                  onChange={(e) =>
                    update({ twitterCard: e.target.value as 'summary_large_image' | 'summary' })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                >
                  <option value="summary_large_image">Large image card</option>
                  <option value="summary">Standard compact card</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Social description override
              </label>
              <textarea
                rows={2}
                value={seo.ogDescription}
                onChange={(e) => update({ ogDescription: e.target.value })}
                placeholder={analysis.resolvedDescription}
                className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-medium text-[#5F6368]">
                  Social image override (1200×630 recommended)
                </label>
                <button
                  type="button"
                  onClick={() => setShowSocialMedia((prev) => !prev)}
                  className="text-[12px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  {showSocialMedia ? 'Hide library' : 'Pick from library'}
                </button>
              </div>
              <input
                type="text"
                value={seo.ogImage}
                onChange={(e) => update({ ogImage: e.target.value })}
                placeholder={previewOgImage || 'https://...'}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
              {showSocialMedia && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-40 overflow-y-auto pt-1">
                  {media.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        update({ ogImage: asset.url });
                        setShowSocialMedia(false);
                      }}
                      className="aspect-video rounded-lg border border-[#DADCE0] overflow-hidden hover:border-[#1A73E8] cursor-pointer"
                    >
                      <img
                        src={asset.url}
                        alt={asset.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

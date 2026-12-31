import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Save, Trash2 } from 'lucide-react';
import { useCms } from '../../../lib/cmsStore';
import {
  buildSiteOrganizationSchema,
  generateRobotsTxt,
  generateSitemapXml,
  GlobalSeoConfig,
} from '../../../lib/seoEngine';

interface SeoGlobalConfigTabProps {
  mode: 'schema' | 'technical';
  onNotify: (message: string) => void;
}

export function SeoGlobalConfigTab({ mode, onNotify }: SeoGlobalConfigTabProps) {
  const {
    settings,
    seoConfig,
    updateSeoConfig,
    publishedPosts,
    activeServices,
    publishedCustomPages,
  } = useCms();
  const [draft, setDraft] = useState<GlobalSeoConfig>(seoConfig);
  const [foundersInput, setFoundersInput] = useState(seoConfig.founders.join(', '));
  const [sameAsInput, setSameAsInput] = useState(seoConfig.sameAs.join('\n'));
  const [excludedInput, setExcludedInput] = useState(seoConfig.excludedPaths.join('\n'));
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setDraft(seoConfig);
    setFoundersInput(seoConfig.founders.join(', '));
    setSameAsInput(seoConfig.sameAs.join('\n'));
    setExcludedInput(seoConfig.excludedPaths.join('\n'));
  }, [seoConfig]);

  const effectiveDraft = useMemo<GlobalSeoConfig>(
    () => ({
      ...draft,
      founders: foundersInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sameAs: sameAsInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      excludedPaths: excludedInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    }),
    [draft, foundersInput, sameAsInput, excludedInput]
  );

  const sitemapXml = useMemo(
    () =>
      generateSitemapXml(
        effectiveDraft,
        settings,
        publishedPosts,
        activeServices,
        publishedCustomPages
      ),
    [effectiveDraft, settings, publishedPosts, activeServices, publishedCustomPages]
  );

  const robotsTxt = useMemo(
    () => generateRobotsTxt(effectiveDraft, settings),
    [effectiveDraft, settings]
  );

  const orgJson = useMemo(
    () =>
      JSON.stringify(
        { '@context': 'https://schema.org', ...buildSiteOrganizationSchema(effectiveDraft, settings) },
        null,
        2
      ),
    [effectiveDraft, settings]
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSeoConfig(effectiveDraft);
      onNotify(
        mode === 'schema'
          ? 'Saved Knowledge Graph, Local SEO & Hreflang settings.'
          : 'Saved global SEO templates, verification codes & sitemap config.'
      );
    } catch {
      onNotify('Could not save SEO configuration.');
    } finally {
      setSaving(false);
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const downloadFile = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${filename}.`);
  };

  if (mode === 'schema') {
    return (
      <div className="space-y-6 text-[13px]">
        <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-semibold text-[#202124]">
                Organization &amp; Local SEO Knowledge Graph
              </h3>
              <p className="text-[12px] text-[#5F6368] mt-0.5">
                Injected automatically as Schema.org JSON-LD across every public route.
              </p>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving…' : 'Save schema'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Schema type
              </label>
              <select
                value={draft.orgType}
                onChange={(e) => setDraft((p) => ({ ...p, orgType: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
              >
                <option value="ProfessionalService">ProfessionalService</option>
                <option value="Organization">Organization</option>
                <option value="LocalBusiness">LocalBusiness</option>
                <option value="Corporation">Corporation</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Organization name
              </label>
              <input
                type="text"
                value={draft.orgName}
                onChange={(e) => setDraft((p) => ({ ...p, orgName: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Alternate name
              </label>
              <input
                type="text"
                value={draft.orgAlternateName}
                onChange={(e) => setDraft((p) => ({ ...p, orgAlternateName: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Street address
              </label>
              <input
                type="text"
                value={draft.streetAddress}
                onChange={(e) => setDraft((p) => ({ ...p, streetAddress: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                City / Locality
              </label>
              <input
                type="text"
                value={draft.locality}
                onChange={(e) => setDraft((p) => ({ ...p, locality: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Postal code
                </label>
                <input
                  type="text"
                  value={draft.postalCode}
                  onChange={(e) => setDraft((p) => ({ ...p, postalCode: e.target.value }))}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Country</label>
                <input
                  type="text"
                  value={draft.country}
                  onChange={(e) => setDraft((p) => ({ ...p, country: e.target.value }))}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Latitude / Longitude
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={draft.latitude}
                  onChange={(e) => setDraft((p) => ({ ...p, latitude: e.target.value }))}
                  placeholder="23.9999"
                  className="h-9 px-3 rounded-lg border border-[#DADCE0] font-mono"
                />
                <input
                  type="text"
                  value={draft.longitude}
                  onChange={(e) => setDraft((p) => ({ ...p, longitude: e.target.value }))}
                  placeholder="90.4203"
                  className="h-9 px-3 rounded-lg border border-[#DADCE0] font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Opening hours (schema)
              </label>
              <input
                type="text"
                value={draft.openingHours}
                onChange={(e) => setDraft((p) => ({ ...p, openingHours: e.target.value }))}
                placeholder="Su-Th 09:00-19:00"
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Price range
                </label>
                <input
                  type="text"
                  value={draft.priceRange}
                  onChange={(e) => setDraft((p) => ({ ...p, priceRange: e.target.value }))}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Founded</label>
                <input
                  type="text"
                  value={draft.foundingDate}
                  onChange={(e) => setDraft((p) => ({ ...p, foundingDate: e.target.value }))}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Area served
              </label>
              <input
                type="text"
                value={draft.areaServed}
                onChange={(e) => setDraft((p) => ({ ...p, areaServed: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Founders (comma separated)
              </label>
              <input
                type="text"
                value={foundersInput}
                onChange={(e) => setFoundersInput(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Social &amp; entity authority URLs — sameAs (one per line)
            </label>
            <textarea
              rows={3}
              value={sameAsInput}
              onChange={(e) => setSameAsInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] font-mono text-[12px]"
            />
          </div>
        </div>

        {/* Hreflang International SEO */}
        <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[14.5px] font-semibold text-[#202124]">
                Hreflang international SEO
              </h3>
              <p className="text-[12px] text-[#5F6368]">
                Emitted into both live HTML &lt;head&gt; and the XML sitemap.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setDraft((p) => ({
                  ...p,
                  hreflangEntries: [...p.hreflangEntries, { lang: '', url: '' }],
                }))
              }
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add locale
            </button>
          </div>
          <div className="space-y-2">
            {draft.hreflangEntries.map((entry, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={entry.lang}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      hreflangEntries: p.hreflangEntries.map((item, i) =>
                        i === idx ? { ...item, lang: e.target.value } : item
                      ),
                    }))
                  }
                  placeholder="en-GB or x-default"
                  className="w-36 h-9 px-3 rounded-lg border border-[#DADCE0] font-mono"
                />
                <input
                  type="url"
                  value={entry.url}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      hreflangEntries: p.hreflangEntries.map((item, i) =>
                        i === idx ? { ...item, url: e.target.value } : item
                      ),
                    }))
                  }
                  placeholder="https://igdma.com/"
                  className="flex-1 h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12px]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      hreflangEntries: p.hreflangEntries.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-[#D93025] px-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Organization JSON-LD Preview */}
        <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-[#E8EAED] flex items-center justify-between">
            <h3 className="text-[13.5px] font-semibold text-[#202124]">
              Global Organization JSON-LD preview
            </h3>
            <button
              type="button"
              onClick={() => copyText('org', orgJson)}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
            >
              {copiedKey === 'org' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'org' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 text-[11.5px] font-mono text-[#3C4043] bg-[#F8F9FA] overflow-x-auto max-h-64 leading-relaxed">
            {orgJson}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[13px]">
      {/* Global Title Templates & Verification */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#202124]">
              Global meta templates &amp; webmaster verification
            </h3>
            <p className="text-[12px] text-[#5F6368] mt-0.5">
              Supports <span className="font-mono">%title%</span>,{' '}
              <span className="font-mono">%sep%</span>, <span className="font-mono">%sitename%</span>,{' '}
              <span className="font-mono">%category%</span>, and{' '}
              <span className="font-mono">%year%</span>.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving…' : 'Save SEO settings'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Separator</label>
            <input
              type="text"
              value={draft.titleSeparator}
              onChange={(e) => setDraft((p) => ({ ...p, titleSeparator: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-center font-mono"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Post title template
            </label>
            <input
              type="text"
              value={draft.postTitleTemplate}
              onChange={(e) => setDraft((p) => ({ ...p, postTitleTemplate: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px]"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Service title template
            </label>
            <input
              type="text"
              value={draft.serviceTitleTemplate}
              onChange={(e) => setDraft((p) => ({ ...p, serviceTitleTemplate: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px]"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Homepage SEO title
            </label>
            <input
              type="text"
              value={draft.homeTitle}
              onChange={(e) => setDraft((p) => ({ ...p, homeTitle: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Default OpenGraph image URL
            </label>
            <input
              type="text"
              value={draft.defaultOgImage}
              onChange={(e) => setDraft((p) => ({ ...p, defaultOgImage: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              X / Twitter handle
            </label>
            <input
              type="text"
              value={draft.twitterHandle}
              onChange={(e) => setDraft((p) => ({ ...p, twitterHandle: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
            />
          </div>
          <div className="md:col-span-12">
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Homepage meta description
            </label>
            <textarea
              rows={2}
              value={draft.homeDescription}
              onChange={(e) => setDraft((p) => ({ ...p, homeDescription: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
            />
          </div>
        </div>

        {/* Webmaster Verification Meta Codes */}
        <div className="pt-3 border-t border-[#E8EAED] space-y-3">
          <div className="font-semibold text-[#202124]">Webmaster tools verification codes</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {(
              [
                ['googleVerification', 'Google Search Console'],
                ['bingVerification', 'Bing Webmaster'],
                ['yandexVerification', 'Yandex'],
                ['pinterestVerification', 'Pinterest'],
                ['baiduVerification', 'Baidu'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-[11.5px] font-medium text-[#5F6368] mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  value={draft[key]}
                  onChange={(e) => setDraft((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder="Paste token…"
                  className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] font-mono text-[11.5px]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Runtime Automation Toggles */}
        <div className="pt-3 border-t border-[#E8EAED] flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.enableClientRedirects}
              onChange={(e) =>
                setDraft((p) => ({ ...p, enableClientRedirects: e.target.checked }))
              }
            />
            Run live redirect rules
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.enable404Monitor}
              onChange={(e) => setDraft((p) => ({ ...p, enable404Monitor: e.target.checked }))}
            />
            Capture 404 misses automatically
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.autoInternalLinking}
              onChange={(e) => setDraft((p) => ({ ...p, autoInternalLinking: e.target.checked }))}
            />
            Enable auto internal link graph
          </label>
        </div>
      </div>

      {/* Sitemap Settings + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
          <h3 className="text-[14.5px] font-semibold text-[#202124]">XML sitemap options</h3>
          <div className="space-y-2.5">
            {(
              [
                ['includeStaticPages', 'Include static agency pages'],
                ['includeServices', 'Include enabled services'],
                ['includePosts', 'Include published articles'],
                ['includeImages', 'Include image sitemap tags'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft[key]}
                  onChange={(e) => setDraft((p) => ({ ...p, [key]: e.target.checked }))}
                />
                {label}
              </label>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Default frequency
              </label>
              <select
                value={draft.defaultChangeFreq}
                onChange={(e) => setDraft((p) => ({ ...p, defaultChangeFreq: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
              >
                <option value="daily">daily</option>
                <option value="weekly">weekly</option>
                <option value="monthly">monthly</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                Default priority
              </label>
              <input
                type="text"
                value={draft.defaultPriority}
                onChange={(e) => setDraft((p) => ({ ...p, defaultPriority: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Excluded paths (one per line)
            </label>
            <textarea
              rows={3}
              value={excludedInput}
              onChange={(e) => setExcludedInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] font-mono text-[12px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Custom robots.txt override (leave blank to auto-generate)
            </label>
            <textarea
              rows={3}
              value={draft.robotsTxtCustom}
              onChange={(e) => setDraft((p) => ({ ...p, robotsTxtCustom: e.target.value }))}
              placeholder="Optional manual override…"
              className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] font-mono text-[12px]"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[#E8EAED] flex items-center justify-between">
              <h3 className="text-[13.5px] font-semibold text-[#202124]">sitemap.xml preview</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText('sitemap', sitemapXml)}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  {copiedKey === 'sitemap' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'sitemap' ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('sitemap.xml', sitemapXml, 'application/xml')}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#1A73E8] text-white text-[12px] font-medium cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
              </div>
            </div>
            <pre className="p-4 text-[11px] font-mono text-[#3C4043] bg-[#F8F9FA] overflow-x-auto max-h-64 leading-relaxed">
              {sitemapXml}
            </pre>
          </div>

          <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[#E8EAED] flex items-center justify-between">
              <h3 className="text-[13.5px] font-semibold text-[#202124]">robots.txt preview</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText('robots', robotsTxt)}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  {copiedKey === 'robots' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'robots' ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('robots.txt', robotsTxt, 'text/plain')}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[#DADCE0] text-[#3C4043] text-[12px] font-medium cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
              </div>
            </div>
            <pre className="p-4 text-[12px] font-mono text-[#3C4043] bg-[#F8F9FA] overflow-x-auto leading-relaxed">
              {robotsTxt}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

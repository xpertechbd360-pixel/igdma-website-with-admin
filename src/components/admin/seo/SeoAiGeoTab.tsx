import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Save, Sparkles } from 'lucide-react';
import { useCms } from '../../../lib/cmsStore';
import {
  AiCrawlerPolicy,
  analyzePostSeo,
  cleanDomainUrl,
  generateLlmsTxt,
} from '../../../lib/seoEngine';

interface SeoAiGeoTabProps {
  onOpenPostEditor: (postId: string) => void;
  onNotify: (message: string) => void;
}

export function SeoAiGeoTab({ onOpenPostEditor, onNotify }: SeoAiGeoTabProps) {
  const { publishedPosts, activeServices, settings, seoConfig, updateSeoConfig } = useCms();
  const [policy, setPolicy] = useState<AiCrawlerPolicy>(seoConfig.aiCrawlersPolicy);
  const [enableLlmsTxt, setEnableLlmsTxt] = useState(seoConfig.enableLlmsTxt);
  const [brandEntityBio, setBrandEntityBio] = useState(seoConfig.brandEntityBio);
  const [llmsNotes, setLlmsNotes] = useState(seoConfig.llmsTxtCustomNotes);
  const [previewMode, setPreviewMode] = useState<'summary' | 'full'>('summary');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setPolicy(seoConfig.aiCrawlersPolicy);
    setEnableLlmsTxt(seoConfig.enableLlmsTxt);
    setBrandEntityBio(seoConfig.brandEntityBio);
    setLlmsNotes(seoConfig.llmsTxtCustomNotes);
  }, [seoConfig]);

  const draftConfig = useMemo(
    () => ({
      ...seoConfig,
      aiCrawlersPolicy: policy,
      enableLlmsTxt,
      brandEntityBio,
      llmsTxtCustomNotes: llmsNotes,
    }),
    [seoConfig, policy, enableLlmsTxt, brandEntityBio, llmsNotes]
  );

  const llmsOutput = useMemo(
    () =>
      generateLlmsTxt(
        draftConfig,
        settings,
        publishedPosts,
        activeServices,
        previewMode === 'full'
      ),
    [draftConfig, settings, publishedPosts, activeServices, previewMode]
  );

  const postGeoList = useMemo(
    () =>
      publishedPosts
        .map((post) => {
          const res = analyzePostSeo(post, draftConfig, settings, publishedPosts, activeServices);
          return { post, res };
        })
        .sort((a, b) => a.res.geoScore - b.res.geoScore),
    [publishedPosts, draftConfig, settings, activeServices]
  );

  const avgGeo =
    postGeoList.length > 0
      ? Math.round(postGeoList.reduce((s, x) => s + x.res.geoScore, 0) / postGeoList.length)
      : 0;

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSeoConfig({
        aiCrawlersPolicy: policy,
        enableLlmsTxt,
        brandEntityBio: brandEntityBio.trim(),
        llmsTxtCustomNotes: llmsNotes.trim(),
      });
      onNotify('Saved AI Search / GEO and llms.txt settings.');
    } catch {
      onNotify('Could not save GEO settings.');
    } finally {
      setSaving(false);
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${filename}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[15px] font-semibold text-[#202124] inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#1A73E8]" />
            AI Search Optimization (GEO) &amp; llms.txt
          </div>
          <p className="text-[13px] text-[#5F6368]">
            Next-generation controls not included in RankMath: govern AI crawlers and publish a
            clean knowledge index for ChatGPT Search, Perplexity, Claude, and Google AI Overviews.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving…' : 'Save GEO settings'}
        </button>
      </div>

      {/* AI Crawler Governance */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4 text-[13px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[14.5px] font-semibold text-[#202124]">AI crawler robots policy</h3>
            <p className="text-[12px] text-[#5F6368] mt-0.5">
              Automatically updates the generated <span className="font-mono">robots.txt</span> for
              GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, and Google-Extended.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-[#202124] cursor-pointer">
            <input
              type="checkbox"
              checked={enableLlmsTxt}
              onChange={(e) => setEnableLlmsTxt(e.target.checked)}
            />
            Reference llms.txt in robots.txt
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(
            [
              {
                id: 'allowSearchOnly',
                title: 'Allow AI search, block training',
                desc: 'Lets OAI-SearchBot & PerplexityBot cite your site while restricting GPTBot, ClaudeBot, and Google-Extended scrapers.',
              },
              {
                id: 'allowAll',
                title: 'Allow all AI & search bots',
                desc: 'Maximum visibility across live AI answers and foundation model knowledge indexes.',
              },
              {
                id: 'restrictTraining',
                title: 'Block all AI crawlers',
                desc: 'Restricts all major AI user-agents while keeping standard Googlebot & Bingbot indexing open.',
              },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setPolicy(option.id)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                policy === option.id
                  ? 'border-[#1A73E8] bg-[#E8F0FE]/45'
                  : 'border-[#DADCE0] bg-white hover:bg-[#F8F9FA]'
              }`}
            >
              <div className="font-semibold text-[#202124]">{option.title}</div>
              <p className="text-[12px] text-[#5F6368] mt-1 leading-relaxed">{option.desc}</p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Canonical brand entity bio (used in JSON-LD &amp; llms.txt)
            </label>
            <textarea
              rows={3}
              value={brandEntityBio}
              onChange={(e) => setBrandEntityBio(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
              Extra context / guidelines appended to llms.txt
            </label>
            <textarea
              rows={3}
              value={llmsNotes}
              onChange={(e) => setLlmsNotes(e.target.value)}
              placeholder="Pricing ranges, flagship case studies, preferred citation format…"
              className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
            />
          </div>
        </div>
      </div>

      {/* Live llms.txt & llms-full.txt Preview */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px]">
              <button
                type="button"
                onClick={() => setPreviewMode('summary')}
                className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                  previewMode === 'summary' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
                }`}
              >
                /llms.txt
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('full')}
                className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                  previewMode === 'full' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
                }`}
              >
                /llms-full.txt
              </button>
            </div>
            <span className="text-[12px] text-[#5F6368] font-mono hidden sm:inline">
              {cleanDomainUrl(settings.domain)}/{previewMode === 'full' ? 'llms-full.txt' : 'llms.txt'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(llmsOutput).catch(() => undefined);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              }}
              className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[#DADCE0] text-[12.5px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(previewMode === 'full' ? 'llms-full.txt' : 'llms.txt', llmsOutput)
              }
              className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#1A73E8] text-white text-[12.5px] font-medium hover:bg-[#1765CC] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        </div>
        <pre className="p-4 text-[12px] font-mono text-[#3C4043] bg-[#F8F9FA] overflow-x-auto max-h-80 leading-relaxed whitespace-pre-wrap">
          {llmsOutput}
        </pre>
      </div>

      {/* Article AI Citation Readiness Table */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
          <div>
            <h3 className="text-[14.5px] font-semibold text-[#202124]">
              Article citation readiness
            </h3>
            <p className="text-[12px] text-[#5F6368]">
              Average AI/GEO readiness score across published posts:{' '}
              <strong className="text-[#202124] tabular-nums">{avgGeo}/100</strong>
            </p>
          </div>
        </div>
        <div className="divide-y divide-[#E8EAED]">
          {postGeoList.map(({ post, res }) => (
            <div
              key={post.id}
              className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] hover:bg-[#F8F9FA]"
            >
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpenPostEditor(post.id)}
                  className="font-medium text-[#202124] hover:text-[#1A73E8] text-left cursor-pointer"
                >
                  {post.title}
                </button>
                <div className="text-[12px] text-[#5F6368] mt-0.5">
                  {post.quickSummary.length} takeaways ·{' '}
                  {post.keyStat?.value ? `Metric: ${post.keyStat.value}` : 'No citeable stat'} ·{' '}
                  {post.topics.length} entity tags
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    res.geoScore >= 80
                      ? 'text-[#1E8E3E]'
                      : res.geoScore >= 55
                        ? 'text-[#B06000]'
                        : 'text-[#D93025]'
                  }`}
                >
                  GEO {res.geoScore}/100
                </span>
                <button
                  type="button"
                  onClick={() => onOpenPostEditor(post.id)}
                  className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  Optimize
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ArrowRight, Check, Copy, Globe, Monitor, Smartphone } from 'lucide-react';
import { READINESS_CHECKLIST_ITEMS } from '../data/npAgencyData';
import { GrowthEstimator } from '../components/GrowthEstimator';

interface ToolsPageProps {
  onApplyPlan: (services: string[], budgetLabel: string) => void;
  onNavigate: (path: string) => void;
}

type ToolTab = 'serp' | 'readiness' | 'estimator';

export function ToolsPage({ onApplyPlan, onNavigate }: ToolsPageProps) {
  const [activeTool, setActiveTool] = useState<ToolTab>('serp');

  // SERP Snippet Previewer state
  const [serpTitle, setSerpTitle] = useState(
    'IGDMA | SEO Focused Digital Marketing Agency'
  );
  const [serpUrl, setSerpUrl] = useState('https://igdma.com/services/technical-seo');
  const [serpDesc, setSerpDesc] = useState(
    'Full-service digital marketing and engineering-led SEO. Audit crawl health, AI Overviews visibility, paid media overlap, and Core Web Vitals.'
  );
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedHtml, setCopiedHtml] = useState(false);

  // SEO & AI Search Readiness Checklist state
  const [checkedIds, setCheckedIds] = useState<string[]>(['crawl', 'schema', 'answer-first']);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const readinessScore = checkedIds.length * 10;
  const missingItems = READINESS_CHECKLIST_ITEMS.filter((item) => !checkedIds.includes(item.id));

  const titleStatus =
    serpTitle.length === 0
      ? 'Add a title'
      : serpTitle.length < 35
        ? 'Short — add primary keywords'
        : serpTitle.length <= 60
          ? 'Optimal length'
          : 'May truncate on Google';

  const descStatus =
    serpDesc.length === 0
      ? 'Add a description'
      : serpDesc.length < 110
        ? 'Short — add proof or CTA'
        : serpDesc.length <= 160
          ? 'Optimal length'
          : 'May truncate on Google';

  const htmlSnippet = `<title>${serpTitle}</title>\n<meta name="description" content="${serpDesc}" />\n<link rel="canonical" href="${serpUrl}" />`;

  const copySnippet = () => {
    navigator.clipboard?.writeText(htmlSnippet).catch(() => undefined);
    setCopiedHtml(true);
    window.setTimeout(() => setCopiedHtml(false), 1800);
  };

  let hostname = 'igdma.com';
  let breadcrumbPath = 'services › technical-seo';
  try {
    const parsed = new URL(serpUrl.startsWith('http') ? serpUrl : `https://${serpUrl}`);
    hostname = parsed.hostname;
    breadcrumbPath = parsed.pathname.split('/').filter(Boolean).join(' › ') || 'home';
  } catch {
    hostname = serpUrl || 'example.com';
  }

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
              Free interactive marketing tools · No sign-up required
            </p>
            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
              Practical utilities from our engineering team
            </h1>
            <p className="mt-5 text-[16px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
              Preview Google desktop & mobile search snippets, self-audit your Technical SEO and AI
              Search (GEO) readiness, and model a realistic 12-month channel allocation.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Free marketing tools"
            className="mt-10 flex items-center gap-1 p-1 rounded-full bg-[#F1F3F4] w-fit max-w-full overflow-x-auto"
          >
            {(
              [
                { id: 'serp', label: 'SERP Snippet Previewer' },
                { id: 'readiness', label: 'SEO & AI Readiness Check' },
                { id: 'estimator', label: 'Channel-Mix Planner' },
              ] as { id: ToolTab; label: string }[]
            ).map((tab) => {
              const active = activeTool === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTool(tab.id)}
                  className={`px-5 py-2.5 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#202124] shadow-xs'
                      : 'text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {activeTool === 'serp' && (
        <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8 space-y-6">
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <label htmlFor="serp-title" className="text-[13px] font-semibold text-[#202124]">
                    SEO Title Tag
                  </label>
                  <span
                    className={`text-[12px] font-mono tabular-nums ${
                      serpTitle.length > 60 ? 'text-[#D93025]' : 'text-[#1E8E3E]'
                    }`}
                  >
                    {serpTitle.length} / 60 · {titleStatus}
                  </span>
                </div>
                <input
                  id="serp-title"
                  type="text"
                  value={serpTitle}
                  onChange={(e) => setSerpTitle(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124] focus:bg-white focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <label htmlFor="serp-url" className="block text-[13px] font-semibold text-[#202124] mb-2">
                  Canonical Page URL
                </label>
                <input
                  id="serp-url"
                  type="text"
                  value={serpUrl}
                  onChange={(e) => setSerpUrl(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124] focus:bg-white focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <label htmlFor="serp-desc" className="text-[13px] font-semibold text-[#202124]">
                    Meta Description
                  </label>
                  <span
                    className={`text-[12px] font-mono tabular-nums ${
                      serpDesc.length > 160 ? 'text-[#D93025]' : 'text-[#1E8E3E]'
                    }`}
                  >
                    {serpDesc.length} / 160 · {descStatus}
                  </span>
                </div>
                <textarea
                  id="serp-desc"
                  rows={4}
                  value={serpDesc}
                  onChange={(e) => setSerpDesc(e.target.value)}
                  className="w-full p-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124] focus:bg-white focus:border-[#1A73E8] resize-none"
                />
              </div>

              <div className="pt-4 border-t border-[#E8EAED]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-semibold text-[#202124]">
                    Generated HTML Meta Tags
                  </span>
                  <button
                    type="button"
                    onClick={copySnippet}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
                  >
                    {copiedHtml ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy HTML
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-[#202124] text-[#E8EAED] font-mono text-[12px] overflow-x-auto leading-[1.6]">
                  <code>{htmlSnippet}</code>
                </pre>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-[18px] font-semibold text-[#202124]">
                  Live Google Search preview
                </h2>
                <div className="inline-flex items-center p-1 rounded-full bg-[#F1F3F4]">
                  <button
                    type="button"
                    onClick={() => setDevice('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium cursor-pointer ${
                      device === 'desktop' ? 'bg-white text-[#202124] shadow-xs' : 'text-[#5F6368]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium cursor-pointer ${
                      device === 'mobile' ? 'bg-white text-[#202124] shadow-xs' : 'text-[#5F6368]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Mobile
                  </button>
                </div>
              </div>

              <div
                className={`rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-6 mx-auto transition-all ${
                  device === 'mobile' ? 'max-w-[360px]' : 'w-full'
                }`}
              >
                <div className="flex items-center gap-2.5 text-[12px]">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white border border-[#DADCE0] text-[#1A73E8] shrink-0">
                    <Globe className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="text-[#202124] font-medium truncate">{hostname}</div>
                    <div className="text-[#5F6368] text-[11px] truncate">
                      {hostname} › {breadcrumbPath}
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-[20px] font-medium text-[#1A0DAB] leading-snug break-words">
                  {serpTitle.slice(0, 65)}
                  {serpTitle.length > 65 ? '…' : ''}
                </p>

                <p className="mt-1.5 text-[14px] text-[#4D5156] leading-[1.55] break-words">
                  {serpDesc.slice(0, 165)}
                  {serpDesc.length > 165 ? '…' : ''}
                </p>
              </div>

              <p className="text-[13px] leading-[1.6] text-[#5F6368]">
                Strong title tags lead with search intent, include the brand name cleanly at the
                end, and stay under ~60 characters so key commercial terms aren’t truncated.
              </p>
            </div>
          </div>
        </section>
      )}

      {activeTool === 'readiness' && (
        <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8 divide-y divide-[#E8EAED]">
              {READINESS_CHECKLIST_ITEMS.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(item.id)}
                      className="mt-1 w-4 h-4 accent-[#1A73E8] shrink-0 cursor-pointer"
                    />
                    <div>
                      <span className="text-[12px] font-medium text-[#1A73E8] block">
                        {item.area}
                      </span>
                      <span
                        className={`text-[14px] leading-[1.55] ${
                          checked ? 'text-[#202124]' : 'text-[#5F6368] group-hover:text-[#202124]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="lg:col-span-5 rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8 space-y-6">
              <div>
                <p className="text-[12px] font-medium text-[#5F6368]">Your readiness snapshot</p>
                <div className="mt-2 font-display text-[48px] font-semibold tracking-[-0.03em] text-[#202124] tabular-nums leading-none">
                  {readinessScore}%
                </div>
                <div className="mt-4 w-full h-2.5 rounded-full bg-[#F1F3F4] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      readinessScore >= 80
                        ? 'bg-[#1E8E3E]'
                        : readinessScore >= 50
                          ? 'bg-[#1A73E8]'
                          : 'bg-[#F9AB00]'
                    }`}
                    style={{ width: `${readinessScore}%` }}
                  />
                </div>
                <p className="mt-3 text-[13px] text-[#5F6368]">
                  {checkedIds.length} of {READINESS_CHECKLIST_ITEMS.length} foundations checked.
                </p>
              </div>

              <div className="pt-5 border-t border-[#E8EAED]">
                <h3 className="font-display text-[15px] font-semibold text-[#202124] mb-2">
                  {missingItems.length === 0
                    ? 'All core foundations checked'
                    : `${missingItems.length} priority gaps remaining`}
                </h3>
                {missingItems.length > 0 ? (
                  <ul className="space-y-2 text-[13px] text-[#5F6368]">
                    {missingItems.slice(0, 4).map((gap) => (
                      <li key={gap.id}>· {gap.area}: {gap.label}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-[#1E8E3E]">
                    Your site is well positioned for both Google Search and AI answer citations.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] transition-colors cursor-pointer"
              >
                Have our team audit these gaps
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {activeTool === 'estimator' && <GrowthEstimator onApplyPlan={onApplyPlan} />}
    </>
  );
}

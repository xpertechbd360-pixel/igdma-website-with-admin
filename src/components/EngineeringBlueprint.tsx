import { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import {
  BLUEPRINT_SECTIONS,
  COLOR_TOKENS,
  MEDIA_INVENTORY,
  MOTION_SPECS,
  SCHEMA_SNIPPET,
} from '../data/agencyData';

type BlueprintTab = 'architecture' | 'colors' | 'typography' | 'motion' | 'seo' | 'media';

const TABS: { id: BlueprintTab; label: string }[] = [
  { id: 'architecture', label: 'Section Plan' },
  { id: 'colors', label: 'Color System' },
  { id: 'typography', label: 'Typography' },
  { id: 'motion', label: 'Motion Curves' },
  { id: 'seo', label: 'SEO & Schema' },
  { id: 'media', label: 'Media Spec' },
];

export function EngineeringBlueprint() {
  const [activeTab, setActiveTab] = useState<BlueprintTab>('architecture');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [motionRunId, setMotionRunId] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1600);
  };

  const triggerMotionDemo = () => {
    setIsAnimating(false);
    setMotionRunId((prev) => prev + 1);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    });
  };

  return (
    <section id="blueprint" className="bg-[#F8F9FA] border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
            Open engineering specification
            <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
              ·
            </span>
            How Google teams plan this site
          </p>
          <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
            The full architecture & design blueprint
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368]">
            Every visual, typographic, motion, and performance decision powering this website is
            documented below—following the same principles published across Material 3, web.dev,
            and Google Search Central.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Engineering blueprint categories"
          className="mt-10 flex items-center gap-6 border-b border-[#DADCE0] overflow-x-auto"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#1A73E8]' : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#1A73E8]" />
                )}
              </button>
            );
          })}
        </div>

        <div
          key={activeTab}
          className="mt-8 rounded-[28px] bg-white border border-[#DADCE0] p-6 sm:p-8 animate-panel-in"
        >
          {activeTab === 'architecture' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px] min-w-[720px]">
                <thead>
                  <tr className="border-b border-[#DADCE0] text-[12px] font-medium text-[#5F6368]">
                    <th className="py-3 pr-4">Section</th>
                    <th className="py-3 px-4">Purpose</th>
                    <th className="py-3 px-4">Google Design Principle</th>
                    <th className="py-3 pl-4">Performance Budget</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED] align-top">
                  {BLUEPRINT_SECTIONS.map((row) => (
                    <tr key={row.step}>
                      <td className="py-4 pr-4">
                        <div className="font-display font-semibold text-[#202124] whitespace-nowrap">
                          {row.step}. {row.section}
                        </div>
                        <div className="text-[12px] text-[#5F6368] mt-1">{row.components}</div>
                      </td>
                      <td className="py-4 px-4 text-[#3C4043] leading-[1.55]">{row.purpose}</td>
                      <td className="py-4 px-4 text-[#5F6368] leading-[1.55]">
                        {row.googlePrinciple}
                      </td>
                      <td className="py-4 pl-4 font-mono text-[12px] text-[#1E8E3E] whitespace-nowrap">
                        {row.perfBudget}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'colors' && (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
                <p className="text-[14px] text-[#5F6368]">
                  Strict 60-30-10 distribution: 60% white & soft surface neutrals, 30% structural
                  ink & hairlines, 10% action & semantic accents. Click any swatch to copy its hex
                  value.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {COLOR_TOKENS.map((token) => {
                  const isCopied = copiedKey === token.hex;
                  return (
                    <button
                      key={token.hex}
                      type="button"
                      onClick={() => handleCopy(token.hex, token.hex)}
                      className="text-left rounded-2xl border border-[#DADCE0] overflow-hidden hover:border-[#1A73E8] transition-colors cursor-pointer group"
                    >
                      <div
                        className="h-20 px-4 py-3 flex items-end justify-between"
                        style={{ backgroundColor: token.hex }}
                      >
                        <span
                          className={`font-mono text-[13px] font-medium ${
                            token.lightText ? 'text-white' : 'text-[#202124]'
                          }`}
                        >
                          {token.hex}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            token.lightText ? 'text-white/90' : 'text-[#5F6368]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
                              {token.share}
                            </>
                          )}
                        </span>
                      </div>
                      <div className="p-4 bg-white">
                        <div className="font-display text-[14px] font-semibold text-[#202124]">
                          {token.name}
                        </div>
                        <div className="mt-1 text-[12px] text-[#5F6368]">{token.role}</div>
                        <div className="mt-2 font-mono text-[11px] text-[#70757A]">
                          {token.contrast}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'typography' && (
            <div className="divide-y divide-[#E8EAED]">
              {[
                {
                  role: 'Display & Headings',
                  family: 'Plus Jakarta Sans',
                  spec: 'clamp(2.35rem, 4.2vw, 3.75rem) · 600 SemiBold · -0.03em tracking · line-height 1.08',
                  sample: 'Built to rank first.',
                  sampleClass:
                    'font-display text-[36px] sm:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-[#202124]',
                },
                {
                  role: 'UI & Body Prose',
                  family: 'DM Sans',
                  spec: '16px–17px · 400 Regular / 500 Medium · 60–65ch measure · line-height 1.65',
                  sample:
                    'Readable, calm body prose engineered for long-form technical credibility across desktop and mid-tier mobile viewports.',
                  sampleClass: 'font-sans text-[17px] leading-[1.65] text-[#3C4043] max-w-[62ch]',
                },
                {
                  role: 'Telemetry, Code & Tabular Metrics',
                  family: 'IBM Plex Mono',
                  spec: '12px–14px · font-variant-numeric: tabular-nums · vertical column alignment',
                  sample: '+214%  |  LCP 1.1s  |  INP 64ms  |  CLS 0.01  |  ROAS 3.4x',
                  sampleClass: 'font-mono text-[15px] text-[#1A73E8] tabular-nums',
                },
              ].map((row) => (
                <div key={row.role} className="py-6 first:pt-2 last:pb-2 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
                    <span className="font-semibold text-[#202124]">
                      {row.role}
                      <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                        ·
                      </span>
                      <span className="font-medium text-[#1A73E8]">{row.family}</span>
                    </span>
                    <span className="font-mono text-[12px] text-[#5F6368]">{row.spec}</span>
                  </div>
                  <p className={row.sampleClass}>{row.sample}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'motion' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E8EAED]">
                <p className="text-[14px] text-[#5F6368] max-w-xl">
                  All motion runs exclusively on compositor properties (`transform`, `opacity`) and
                  automatically disables under <code className="font-mono">prefers-reduced-motion</code>.
                </p>
                <button
                  type="button"
                  onClick={triggerMotionDemo}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] transition-colors cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Play Curves
                </button>
              </div>

              <div className="mt-6 space-y-6">
                {MOTION_SPECS.map((spec) => (
                  <div key={spec.id} className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-display text-[16px] font-semibold text-[#202124]">
                          {spec.name}
                        </span>
                        <span className="ml-3 text-[13px] text-[#5F6368]">{spec.usage}</span>
                      </div>
                      <span className="font-mono text-[12px] text-[#1A73E8]">
                        {spec.duration} · {spec.bezier}
                      </span>
                    </div>

                    <div className="relative h-10 rounded-full bg-[#F1F3F4] border border-[#E8EAED] overflow-hidden flex items-center px-2">
                      <div
                        key={`${spec.id}-${motionRunId}`}
                        className="w-7 h-7 rounded-full bg-[#1A73E8] will-change-transform"
                        style={{
                          transform: isAnimating ? 'translateX(calc(min(680px, 75vw)))' : 'translateX(0px)',
                          transition: isAnimating
                            ? `transform ${spec.duration === '160ms' ? '700ms' : spec.duration === '200ms' ? '950ms' : '1200ms'} ${spec.bezier}`
                            : 'none',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-display text-[18px] font-semibold text-[#202124]">
                  Technical SEO & Performance Targets
                </h3>
                <div className="divide-y divide-[#E8EAED] border-y border-[#E8EAED] text-[14px] tabular-nums">
                  {[
                    { label: 'Largest Contentful Paint (LCP)', target: '< 1.8s (p75 mobile)' },
                    { label: 'Interaction to Next Paint (INP)', target: '< 100ms' },
                    { label: 'Cumulative Layout Shift (CLS)', target: '< 0.02' },
                    { label: 'Initial HTML + Critical CSS', target: '< 28 KB gzip' },
                    { label: 'Structured Data Validation', target: '0 errors · 0 warnings' },
                    { label: 'Accessibility Contrast', target: 'WCAG AA (4.5:1 min)' },
                  ].map((item) => (
                    <div key={item.label} className="py-3 flex items-center justify-between gap-4">
                      <span className="text-[#3C4043]">{item.label}</span>
                      <span className="font-mono text-[13px] font-medium text-[#1E8E3E] shrink-0">
                        {item.target}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[13px] font-medium text-[#202124]">
                    Production JSON-LD (`Organization` + `FAQPage`)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(SCHEMA_SNIPPET, 'schema')}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
                  >
                    {copiedKey === 'schema' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy JSON-LD
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-5 rounded-2xl bg-[#202124] text-[#E8EAED] text-[12px] leading-[1.6] font-mono overflow-x-auto max-h-[340px]">
                  <code>{SCHEMA_SNIPPET}</code>
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px] min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#DADCE0] text-[12px] font-medium text-[#5F6368]">
                    <th className="py-3 pr-4">Asset Slot</th>
                    <th className="py-3 px-4">Aspect Ratio</th>
                    <th className="py-3 px-4">Codec & Sizing</th>
                    <th className="py-3 px-4">Loading Strategy</th>
                    <th className="py-3 pl-4">Resilient Fallback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED] align-top">
                  {MEDIA_INVENTORY.map((item) => (
                    <tr key={item.asset}>
                      <td className="py-4 pr-4 font-display font-semibold text-[#202124]">
                        {item.asset}
                      </td>
                      <td className="py-4 px-4 font-mono text-[13px] text-[#1A73E8]">
                        {item.ratio}
                      </td>
                      <td className="py-4 px-4 text-[#3C4043]">{item.format}</td>
                      <td className="py-4 px-4 font-mono text-[12px] text-[#5F6368]">
                        {item.loading}
                      </td>
                      <td className="py-4 pl-4 text-[#5F6368]">{item.fallback}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

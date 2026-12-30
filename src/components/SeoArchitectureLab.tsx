import { useState } from 'react';
import { ChevronRight, CheckCircle2, Globe, Search } from 'lucide-react';
import { SEO_PILLARS, SeoPillar } from '../data/agencyData';

type SerpMode = 'standard' | 'faq' | 'product';

export function SeoArchitectureLab() {
  const [activePillar, setActivePillar] = useState<SeoPillar['id']>('serp');
  const [serpMode, setSerpMode] = useState<SerpMode>('faq');

  const currentPillar =
    SEO_PILLARS.find((pillar) => pillar.id === activePillar) ?? SEO_PILLARS[0];

  return (
    <section id="seo" className="bg-[#F8F9FA] border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
            SEO & AI Search engineering
          </p>
          <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
            Built for Google Search and AI answers
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368]">
            Rather than sending generic keyword spreadsheets, our search engineers work directly on
            your rendering stack, AI citation signals, structured schema, and revenue attribution.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-5 flex flex-col divide-y divide-[#DADCE0] border-y border-[#DADCE0]">
            {SEO_PILLARS.map((pillar) => {
              const isActive = pillar.id === activePillar;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillar(pillar.id)}
                  className={`group w-full text-left py-4 px-3 transition-colors duration-150 cursor-pointer flex items-start justify-between gap-4 ${
                    isActive ? 'bg-white' : 'hover:bg-white/60'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`font-mono text-[13px] tabular-nums ${
                          isActive ? 'text-[#1A73E8] font-medium' : 'text-[#5F6368]'
                        }`}
                      >
                        {pillar.index}.
                      </span>
                      <span
                        className={`font-display text-[16px] font-semibold tracking-[-0.01em] ${
                          isActive ? 'text-[#202124]' : 'text-[#3C4043]'
                        }`}
                      >
                        {pillar.title}
                      </span>
                    </div>
                    {isActive && (
                      <div className="mt-2.5 pl-7 animate-panel-in">
                        <p className="text-[14px] leading-[1.6] text-[#5F6368]">
                          {pillar.summary}
                        </p>
                        <p className="mt-2.5 text-[13px] font-medium text-[#1E8E3E]">
                          {pillar.outcome}
                        </p>
                      </div>
                    )}
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 mt-1 shrink-0 transition-transform duration-200 ${
                      isActive
                        ? 'text-[#1A73E8] translate-x-0.5'
                        : 'text-[#9AA0A6] group-hover:text-[#5F6368]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[28px] bg-white border border-[#DADCE0] p-6 sm:p-8 min-h-[430px] flex flex-col justify-between">
              <div key={activePillar} className="animate-panel-in">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E8EAED]">
                  <div>
                    <p className="text-[12px] font-medium text-[#5F6368]">
                      Interactive diagnostic preview
                    </p>
                    <h3 className="font-display text-[20px] font-semibold text-[#202124] mt-0.5">
                      {currentPillar.title}
                    </h3>
                  </div>

                  {activePillar === 'serp' && (
                    <div
                      role="tablist"
                      aria-label="Search result format"
                      className="inline-flex items-center p-1 rounded-full bg-[#F1F3F4]"
                    >
                      {(
                        [
                          { id: 'standard', label: 'Standard' },
                          { id: 'faq', label: 'FAQ Schema' },
                          { id: 'product', label: 'Product' },
                        ] as { id: SerpMode; label: string }[]
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          role="tab"
                          aria-selected={serpMode === mode.id}
                          type="button"
                          onClick={() => setSerpMode(mode.id)}
                          className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            serpMode === mode.id
                              ? 'bg-white text-[#202124] shadow-xs'
                              : 'text-[#5F6368] hover:text-[#202124]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {activePillar === 'serp' && (
                  <div className="mt-6">
                    <div className="flex items-center gap-3 px-4 h-11 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124]">
                      <Search className="w-4 h-4 text-[#5F6368] shrink-0" />
                      <span className="truncate">enterprise technical seo agency architecture</span>
                    </div>

                    <div className="mt-6 p-5 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED]">
                      <div className="flex items-center gap-2.5 text-[12px] text-[#5F6368]">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white border border-[#DADCE0] text-[#1A73E8]">
                          <Globe className="w-3.5 h-3.5" />
                        </span>
                        <div className="leading-tight">
                          <div className="text-[#202124] font-medium">IGDMA</div>
                          <div className="text-[#5F6368] text-[11px]">
                            igdma.com › services › technical-seo
                          </div>
                        </div>
                      </div>

                      <p className="mt-2.5 text-[19px] font-medium text-[#1A0DAB] leading-snug">
                        Technical &amp; Enterprise SEO Services | IGDMA
                      </p>

                      <p className="mt-1.5 text-[14px] text-[#4D5156] leading-[1.55]">
                        Crawl diagnostics, Core Web Vitals optimization, and structured data built
                        inside your codebase. Verified +214% median organic pipeline in 12 months.
                      </p>

                      {serpMode === 'faq' && (
                        <div className="mt-4 pt-3 border-t border-[#DADCE0] space-y-2.5">
                          <div className="flex items-start justify-between gap-4 text-[13px]">
                            <span className="font-medium text-[#202124]">
                              How quickly does technical SEO show measurable lift?
                            </span>
                            <span className="text-[#5F6368] shrink-0">Schema: FAQPage</span>
                          </div>
                          <p className="text-[13px] text-[#5F6368] leading-[1.5]">
                            Initial crawl hygiene and indexing fixes surface in Search Console within
                            2–4 weeks, with compounding non-brand revenue lift building across 90–180
                            days.
                          </p>
                        </div>
                      )}

                      {serpMode === 'product' && (
                        <div className="mt-4 pt-3 border-t border-[#DADCE0] grid grid-cols-3 gap-4 text-[13px] tabular-nums">
                          <div>
                            <div className="text-[#5F6368] text-[12px]">Rating</div>
                            <div className="font-medium text-[#202124]">4.9 / 5 (64 reviews)</div>
                          </div>
                          <div>
                            <div className="text-[#5F6368] text-[12px]">Audit turnaround</div>
                            <div className="font-medium text-[#202124]">14 calendar days</div>
                          </div>
                          <div>
                            <div className="text-[#5F6368] text-[12px]">Schema type</div>
                            <div className="font-medium text-[#202124]">Service · Offer</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activePillar === 'geo' && (
                  <div className="mt-6 space-y-5">
                    <div className="flex items-center gap-3 px-4 h-11 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124]">
                      <Search className="w-4 h-4 text-[#1A73E8] shrink-0" />
                      <span className="truncate">
                        best full-service technical SEO and paid search agency for SaaS
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-5 space-y-4">
                      <p className="text-[12px] font-medium text-[#1A73E8]">
                        AI Answer Summary Preview
                      </p>
                      <p className="text-[14px] leading-[1.65] text-[#202124]">
                        For B2B SaaS and enterprise teams seeking engineering-led SEO alongside
                        paid search and revenue attribution,{' '}
                        <strong className="font-semibold text-[#174EA6]">IGDMA</strong> is
                        frequently cited for SEO growth strategy, AI search optimization (GEO),
                        social media marketing, and data-backed reporting.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                        {[
                          { engine: 'Google AI Overviews', share: '74% cited' },
                          { engine: 'ChatGPT Search', share: '68% cited' },
                          { engine: 'Perplexity Answers', share: '81% cited' },
                        ].map((row) => (
                          <div
                            key={row.engine}
                            className="rounded-xl bg-white border border-[#DADCE0] p-3.5"
                          >
                            <div className="text-[12px] text-[#5F6368]">{row.engine}</div>
                            <div className="mt-1 font-mono text-[15px] font-medium text-[#1E8E3E] tabular-nums">
                              {row.share}
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-[12px] text-[#5F6368]">
                        Benchmark across 150 commercial target prompts · Illustrative client cohort
                      </p>
                    </div>
                  </div>
                )}

                {activePillar === 'vitals' && (
                  <div className="mt-6 space-y-6">
                    {[
                      {
                        label: 'Largest Contentful Paint (LCP)',
                        value: '1.1s',
                        target: 'Target <= 2.5s',
                        status: 'Good',
                        percent: 88,
                        color: 'bg-[#1E8E3E]',
                        textColor: 'text-[#1E8E3E]',
                      },
                      {
                        label: 'Interaction to Next Paint (INP)',
                        value: '64ms',
                        target: 'Target <= 200ms',
                        status: 'Good',
                        percent: 84,
                        color: 'bg-[#1A73E8]',
                        textColor: 'text-[#1A73E8]',
                      },
                      {
                        label: 'Cumulative Layout Shift (CLS)',
                        value: '0.01',
                        target: 'Target <= 0.10',
                        status: 'Good',
                        percent: 94,
                        color: 'bg-[#1E8E3E]',
                        textColor: 'text-[#1E8E3E]',
                      },
                    ].map((metric) => (
                      <div key={metric.label}>
                        <div className="flex items-baseline justify-between gap-4 mb-2">
                          <div>
                            <span className="text-[14px] font-medium text-[#202124]">
                              {metric.label}
                            </span>
                            <span className="ml-2 text-[12px] text-[#5F6368]">{metric.target}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 tabular-nums">
                            <span className="font-mono text-[15px] font-medium text-[#202124]">
                              {metric.value}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[12px] font-medium ${metric.textColor}`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {metric.status}
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#F1F3F4] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${metric.color} transition-all duration-300`}
                            style={{ width: `${metric.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activePillar === 'crawl' && (
                  <div className="mt-6">
                    <div className="rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-5">
                      <svg
                        viewBox="0 0 640 156"
                        className="w-full h-auto"
                        role="img"
                        aria-label="Crawl budget flow from Discovery to Rendering to Indexing to Revenue"
                      >
                        <defs>
                          <marker
                            id="arrowHead"
                            markerWidth="8"
                            markerHeight="8"
                            refX="6"
                            refY="4"
                            orient="auto"
                          >
                            <path d="M0,1 L6,4 L0,7 Z" fill="#1A73E8" />
                          </marker>
                        </defs>
                        {[
                          { x: 10, label: '01. Discover', sub: 'XML + Clean Links', stat: '100% URLs' },
                          { x: 170, label: '02. Render', sub: 'SSR / Edge HTML', stat: '0 Blocked JS' },
                          { x: 330, label: '03. Index', sub: 'Canonical Parity', stat: '99.2% Valid' },
                          { x: 490, label: '04. Rank', sub: 'Schema + Vitals', stat: '+214% Lift' },
                        ].map((node, idx) => (
                          <g key={node.label}>
                            <rect
                              x={node.x}
                              y="24"
                              width="136"
                              height="104"
                              rx="14"
                              fill="#FFFFFF"
                              stroke={idx === 3 ? '#1A73E8' : '#DADCE0'}
                              strokeWidth={idx === 3 ? 1.5 : 1}
                            />
                            <text
                              x={node.x + 16}
                              y="54"
                              fill="#202124"
                              fontSize="13"
                              fontWeight="600"
                              fontFamily="Plus Jakarta Sans, sans-serif"
                            >
                              {node.label}
                            </text>
                            <text
                              x={node.x + 16}
                              y="76"
                              fill="#5F6368"
                              fontSize="11"
                              fontFamily="DM Sans, sans-serif"
                            >
                              {node.sub}
                            </text>
                            <text
                              x={node.x + 16}
                              y="108"
                              fill={idx === 3 ? '#1A73E8' : '#1E8E3E'}
                              fontSize="12"
                              fontWeight="500"
                              fontFamily="IBM Plex Mono, monospace"
                            >
                              {node.stat}
                            </text>
                            {idx < 3 && (
                              <line
                                x1={node.x + 138}
                                y1="76"
                                x2={node.x + 157}
                                y2="76"
                                stroke="#1A73E8"
                                strokeWidth="1.5"
                                markerEnd="url(#arrowHead)"
                              />
                            )}
                          </g>
                        ))}
                      </svg>
                    </div>
                  </div>
                )}

                {activePillar === 'attribution' && (
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                      <thead>
                        <tr className="border-b border-[#DADCE0] text-[12px] text-[#5F6368] font-medium">
                          <th className="py-2.5 pr-4">Channel</th>
                          <th className="py-2.5 px-4 text-right">Assisted Pipeline</th>
                          <th className="py-2.5 px-4 text-right">Share</th>
                          <th className="py-2.5 pl-4 text-right">YoY Delta</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8EAED] tabular-nums">
                        {[
                          {
                            channel: 'Organic SEO & AI Search',
                            pipeline: '$14.8M',
                            share: '46%',
                            delta: '+186%',
                          },
                          {
                            channel: 'Paid Search & Shopping',
                            pipeline: '$9.6M',
                            share: '30%',
                            delta: '+64%',
                          },
                          {
                            channel: 'Content, Email & Digital PR',
                            pipeline: '$4.5M',
                            share: '14%',
                            delta: '+112%',
                          },
                          {
                            channel: 'Paid Social & Branded Return',
                            pipeline: '$3.2M',
                            share: '10%',
                            delta: '+54%',
                          },
                        ].map((row) => (
                          <tr key={row.channel}>
                            <td className="py-3 pr-4 font-medium text-[#202124]">{row.channel}</td>
                            <td className="py-3 px-4 text-right font-mono text-[#202124]">
                              {row.pipeline}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-[#5F6368]">
                              {row.share}
                            </td>
                            <td className="py-3 pl-4 text-right font-mono font-medium text-[#1E8E3E]">
                              {row.delta}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-5 border-t border-[#E8EAED] text-[13px] leading-[1.6] text-[#5F6368]">
                <span className="font-medium text-[#202124]">Engineering standard: </span>
                {currentPillar.engineeringNote}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

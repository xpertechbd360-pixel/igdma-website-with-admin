import { useState } from 'react';
import { CASE_STUDIES, CaseStudyCategory, TESTIMONIALS } from '../data/agencyData';
import { ImageWithFallback } from './ImageWithFallback';

const FILTERS: { id: CaseStudyCategory; label: string }[] = [
  { id: 'all', label: 'All Results' },
  { id: 'ecommerce', label: 'E-commerce' },
  { id: 'saas', label: 'B2B SaaS' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'paid', label: 'Paid & Email' },
];

export function CaseStudies() {
  const [filter, setFilter] = useState<CaseStudyCategory>('all');

  const visibleStudies =
    filter === 'all' ? CASE_STUDIES : CASE_STUDIES.filter((study) => study.category === filter);

  const [featured, ...secondary] = visibleStudies;

  return (
    <section id="results" className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#5F6368] mb-3">
              Verified client evidence
              <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                ·
              </span>
              Reconciled against CRM & GA4
            </p>
            <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
              Proof measured in revenue, not impressions
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter case studies by industry"
            className="flex items-center gap-1 p-1 rounded-full bg-[#F1F3F4] overflow-x-auto max-w-full"
          >
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#202124] shadow-xs'
                      : 'text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {featured && (
          <article className="mt-12 rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch animate-panel-in">
            <div className="lg:col-span-5 min-h-[280px]">
              {featured.image && (
                <ImageWithFallback
                  src={featured.image}
                  alt={featured.client}
                  className="w-full h-full"
                  label={featured.client}
                />
              )}
            </div>

            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <p className="text-[13px] text-[#5F6368]">
                  {featured.client}
                  <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                    ·
                  </span>
                  {featured.industry}
                  <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                    ·
                  </span>
                  {featured.timeframe}
                </p>
                <h3 className="mt-3 font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#202124]">
                  {featured.headline}
                </h3>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-[14px] leading-[1.6]">
                  <div>
                    <p className="font-semibold text-[#202124] mb-1">Challenge</p>
                    <p className="text-[#5F6368]">{featured.challenge}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#202124] mb-1">Strategy executed</p>
                    <p className="text-[#5F6368]">{featured.strategy}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#DADCE0] flex flex-wrap items-end justify-between gap-8">
                <div className="flex flex-wrap gap-10">
                  <div>
                    <div className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[#1E8E3E] tabular-nums leading-none">
                      {featured.metricPrimary}
                    </div>
                    <div className="mt-2 text-[13px] text-[#5F6368]">
                      {featured.metricPrimaryLabel}
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[#202124] tabular-nums leading-none">
                      {featured.metricSecondary}
                    </div>
                    <div className="mt-2 text-[13px] text-[#5F6368]">
                      {featured.metricSecondaryLabel}
                    </div>
                  </div>
                </div>

                <div className="text-[12px] text-[#5F6368]">
                  {featured.servicesUsed.join(' · ')}
                </div>
              </div>
            </div>
          </article>
        )}

        {secondary.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {secondary.map((study) => (
              <article
                key={study.id}
                className="rounded-[24px] bg-white border border-[#DADCE0] overflow-hidden flex flex-col justify-between"
              >
                {study.image && (
                  <div className="aspect-[16/10] overflow-hidden border-b border-[#E8EAED]">
                    <ImageWithFallback
                      src={study.image}
                      alt={study.client}
                      className="w-full h-full"
                      label={study.client}
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-[12px] text-[#5F6368]">
                      {study.client}
                      <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                        ·
                      </span>
                      {study.timeframe}
                    </p>
                    <h3 className="mt-2.5 font-display text-[19px] font-semibold tracking-[-0.015em] leading-[1.28] text-[#202124]">
                      {study.headline}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.6] text-[#5F6368]">
                      {study.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#E8EAED] flex items-end justify-between gap-4">
                    <div>
                      <div className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#202124] tabular-nums leading-none">
                        {study.metricPrimary}
                      </div>
                      <div className="mt-1.5 text-[12px] text-[#5F6368]">
                        {study.metricPrimaryLabel}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#1A73E8] tabular-nums leading-none">
                        {study.metricSecondary}
                      </div>
                      <div className="mt-1.5 text-[12px] text-[#5F6368]">
                        {study.metricSecondaryLabel}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-14 pt-12 border-t border-[#E8EAED] grid grid-cols-1 md:grid-cols-3 gap-10">
          {TESTIMONIALS.map((item) => (
            <blockquote key={item.author} className="flex flex-col justify-between">
              <p className="text-[16px] leading-[1.65] text-[#202124]">“{item.quote}”</p>
              <footer className="mt-5 text-[13px] text-[#5F6368]">
                <span className="font-semibold text-[#202124]">{item.author}</span>
                <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                  ·
                </span>
                <span>{item.role}</span>
                <span className="block mt-0.5 text-[#70757A]">{item.company}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

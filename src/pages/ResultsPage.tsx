import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CaseStudyCategory, HERO_METRICS, TESTIMONIALS } from '../data/agencyData';
import { useCms } from '../lib/cmsStore';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { IndustriesSection } from '../components/IndustriesSection';
import { CtaBanner } from '../components/CtaBanner';

interface ResultsPageProps {
  onNavigate: (path: string) => void;
}

const FILTERS: { id: CaseStudyCategory; label: string }[] = [
  { id: 'all', label: 'All Results' },
  { id: 'ecommerce', label: 'E-commerce' },
  { id: 'saas', label: 'B2B SaaS' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'paid', label: 'Paid & Email' },
];

export function ResultsPage({ onNavigate }: ResultsPageProps) {
  const { activeCaseStudies } = useCms();
  const [filter, setFilter] = useState<CaseStudyCategory>('all');
  const visible =
    filter === 'all'
      ? activeCaseStudies
      : activeCaseStudies.filter((study) => study.category === filter);

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
              Case studies & verified client evidence
            </p>
            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
              Proof measured in revenue, not vanity metrics
            </h1>
            <p className="mt-5 text-[16px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
              Every client story below is reconciled directly against GA4, backend order logs, or
              CRM opportunity data. Click any case study for the full strategy breakdown.
            </p>
          </div>

          <div className="mt-12 pt-10 border-t border-[#E8EAED] grid grid-cols-2 lg:grid-cols-4 gap-8">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label}>
                <div className="font-display text-[32px] font-semibold text-[#202124] tabular-nums leading-none">
                  {metric.value}
                </div>
                <div className="mt-2 text-[14px] font-medium text-[#202124]">{metric.label}</div>
                <div className="mt-1 text-[13px] text-[#5F6368]">{metric.context}</div>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-[#E8EAED] flex items-center gap-1 p-1 rounded-full bg-[#F1F3F4] w-fit max-w-full overflow-x-auto">
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'bg-white text-[#202124] shadow-xs' : 'text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {visible.map((study) => (
              <article
                key={study.id}
                onClick={() => onNavigate(`/results/${study.id}`)}
                className="group rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden flex flex-col cursor-pointer hover:-translate-y-0.5 transition-transform duration-200"
              >
                {study.image && (
                  <div className="aspect-[16/9] overflow-hidden border-b border-[#E8EAED]">
                    <ImageWithFallback
                      src={study.image}
                      alt={study.client}
                      className="w-full h-full"
                      label={study.client}
                    />
                  </div>
                )}
                <div className="p-7 sm:p-8 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-[12px] text-[#5F6368]">
                      {study.client} · {study.industry} · {study.timeframe}
                    </p>
                    <h2 className="mt-2.5 font-display text-[23px] font-semibold tracking-[-0.015em] leading-[1.25] text-[#202124]">
                      {study.headline}
                    </h2>
                    <p className="mt-3 text-[14px] leading-[1.6] text-[#5F6368]">
                      {study.challenge}
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#DADCE0] flex items-end justify-between gap-6">
                    <div className="flex gap-8">
                      <div>
                        <div className="font-display text-[28px] font-semibold text-[#1E8E3E] tabular-nums leading-none">
                          {study.metricPrimary}
                        </div>
                        <div className="mt-1.5 text-[12px] text-[#5F6368]">
                          {study.metricPrimaryLabel}
                        </div>
                      </div>
                      <div>
                        <div className="font-display text-[28px] font-semibold text-[#202124] tabular-nums leading-none">
                          {study.metricSecondary}
                        </div>
                        <div className="mt-1.5 text-[12px] text-[#5F6368]">
                          {study.metricSecondaryLabel}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1A73E8] shrink-0">
                      Read story
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-14 pt-12 border-t border-[#E8EAED] grid grid-cols-1 md:grid-cols-3 gap-10">
            {TESTIMONIALS.map((item) => (
              <blockquote key={item.author} className="flex flex-col justify-between">
                <p className="text-[16px] leading-[1.65] text-[#202124]">“{item.quote}”</p>
                <footer className="mt-5 text-[13px] text-[#5F6368]">
                  <strong className="font-semibold text-[#202124]">{item.author}</strong> ·{' '}
                  {item.role}
                  <span className="block mt-0.5 text-[#70757A]">{item.company}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <IndustriesSection />

      <CtaBanner
        title="Want a roadmap modeled on your category benchmarks?"
        description="Tell us your domain and goals and we’ll benchmark your organic, AI search, and paid visibility against your top 3 competitors."
        primaryLabel="Request Free Audit"
        onPrimary={() => onNavigate('/contact')}
      />
    </>
  );
}

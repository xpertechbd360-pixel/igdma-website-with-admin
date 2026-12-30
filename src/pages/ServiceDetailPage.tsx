import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { CASE_STUDIES } from '../data/agencyData';
import { useCms } from '../lib/cmsStore';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { CtaBanner } from '../components/CtaBanner';

interface ServiceDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onIncludeInAudit: (serviceTitle: string) => void;
}

export function ServiceDetailPage({
  slug,
  onNavigate,
  onIncludeInAudit,
}: ServiceDetailPageProps) {
  const { services } = useCms();
  const list = services.filter((s) => s.enabled);
  const pool = list.length > 0 ? list : services;
  const rawIndex = pool.findIndex((s) => s.id === slug);
  const index = rawIndex >= 0 ? rawIndex : 0;
  const service = pool[index];
  const prevService = pool[(index - 1 + pool.length) % pool.length];
  const nextService = pool[(index + 1) % pool.length];

  const relatedStudies = CASE_STUDIES.slice(0, 2);

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-14 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#5F6368] mb-8 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#202124] cursor-pointer">
              Home
            </button>
            <span>/</span>
            <button type="button" onClick={() => onNavigate('/services')} className="hover:text-[#202124] cursor-pointer">
              Services
            </button>
            <span>/</span>
            <span className="text-[#202124] font-medium">{service.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className={service.image ? 'lg:col-span-7 flex flex-col justify-center' : 'lg:col-span-10'}>
              <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
                {service.categoryLabel} · {service.timeline}
              </p>
              <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
                {service.index}. {service.title}
              </h1>
              <p className="mt-5 text-[17px] leading-[1.65] text-[#5F6368] max-w-[62ch]">
                {service.fullDescription}
              </p>
              <p className="mt-4 text-[14px] text-[#202124]">
                <strong className="font-semibold">Ideal for:</strong>{' '}
                <span className="text-[#5F6368]">{service.whoItsFor}</span>
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onIncludeInAudit(service.title)}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#1A73E8] text-white text-[15px] font-medium hover:bg-[#1765CC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Include in Free Audit
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-[14px] font-medium text-[#1E8E3E]">
                  {service.typicalOutcome}
                </span>
              </div>
            </div>

            {service.image && (
              <div className="lg:col-span-5 flex">
                <div className="relative w-full rounded-[28px] overflow-hidden border border-[#E8EAED] min-h-[280px]">
                  <ImageWithFallback
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full"
                    label={service.title}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-9">
            <h2 className="font-display text-[24px] font-semibold text-[#202124] tracking-[-0.02em] mb-5">
              What’s included in your scope
            </h2>
            <ul className="space-y-3.5">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] text-[#3C4043] leading-[1.55]">
                  <Check className="w-5 h-5 text-[#1E8E3E] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-6 border-t border-[#E8EAED] text-[14px] text-[#5F6368]">
              <strong className="font-semibold text-[#202124]">Primary tooling & stack: </strong>
              {service.stack.join(' · ')}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8">
              <h2 className="font-display text-[22px] font-semibold text-[#202124] mb-5">
                Execution roadmap
              </h2>
              <ol className="space-y-4 text-[14px] leading-[1.6] text-[#5F6368]">
                {service.processSteps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="font-mono text-[#1A73E8] font-medium shrink-0 mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8">
              <p className="text-[12px] font-medium text-[#1A73E8] mb-2">Common question</p>
              <h3 className="font-display text-[17px] font-semibold text-[#202124] leading-snug">
                {service.faq.question}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.6] text-[#5F6368]">
                {service.faq.answer}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-display text-[26px] font-semibold text-[#202124] tracking-[-0.02em]">
              Related client proof
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/results')}
              className="text-[14px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
            >
              View all results
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedStudies.map((study) => (
              <article
                key={study.id}
                onClick={() => onNavigate(`/results/${study.id}`)}
                className="group rounded-[24px] bg-[#F8F9FA] border border-[#DADCE0] p-7 flex flex-col justify-between cursor-pointer hover:bg-white transition-colors"
              >
                <div>
                  <p className="text-[12px] text-[#5F6368]">
                    {study.client} · {study.timeframe}
                  </p>
                  <h3 className="mt-2 font-display text-[20px] font-semibold text-[#202124]">
                    {study.headline}
                  </h3>
                </div>
                <div className="mt-6 pt-4 border-t border-[#DADCE0] flex items-center justify-between gap-4">
                  <span className="font-display text-[24px] font-semibold text-[#1E8E3E] tabular-nums">
                    {study.metricPrimary}{' '}
                    <span className="text-[13px] font-sans font-normal text-[#5F6368]">
                      {study.metricPrimaryLabel}
                    </span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#1A73E8] shrink-0" />
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => onNavigate(`/services/${prevService.id}`)}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous: {prevService.title}
            </button>
            <button
              type="button"
              onClick={() => onNavigate(`/services/${nextService.id}`)}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
            >
              Next: {nextService.title}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <CtaBanner
        eyebrow={service.categoryLabel}
        title={`Ready to scope ${service.title}?`}
        description="Add this discipline to your free audit and receive a prioritized 90-day plan built specifically around your domain and margin targets."
        primaryLabel="Add to Free Audit"
        onPrimary={() => onIncludeInAudit(service.title)}
        secondaryLabel="View Pricing"
        onSecondary={() => onNavigate('/pricing')}
      />
    </>
  );
}

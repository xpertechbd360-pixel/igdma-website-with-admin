import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CASE_STUDIES } from '../data/agencyData';
import { useCms } from '../lib/cmsStore';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { CtaBanner } from '../components/CtaBanner';

interface CaseStudyDetailPageProps {
  id: string;
  onNavigate: (path: string) => void;
  onApplyServices: (services: string[]) => void;
}

export function CaseStudyDetailPage({
  id,
  onNavigate,
  onApplyServices,
}: CaseStudyDetailPageProps) {
  const { activeCaseStudies, caseStudies } = useCms();
  const pool =
    activeCaseStudies.length > 0
      ? activeCaseStudies
      : caseStudies.length > 0
        ? caseStudies
        : CASE_STUDIES;
  const foundIndex = pool.findIndex((c) => c.id === id);
  const index = foundIndex >= 0 ? foundIndex : 0;
  const study = pool[index];
  const nextStudy = pool[(index + 1) % pool.length];

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-14 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#5F6368] mb-8 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#202124] cursor-pointer">
              Home
            </button>
            <span>/</span>
            <button type="button" onClick={() => onNavigate('/results')} className="hover:text-[#202124] cursor-pointer">
              Results
            </button>
            <span>/</span>
            <span className="text-[#202124] font-medium">{study.client}</span>
          </nav>

          <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
            {study.client} · {study.industry} · {study.timeframe}
          </p>
          <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.15rem,4vw,3.3rem)] max-w-4xl">
            {study.headline}
          </h1>

          {study.image && (
            <div className="mt-10 rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/9] max-h-[500px]">
              <ImageWithFallback
                src={study.image}
                alt={study.client}
                className="w-full h-full"
                label={study.client}
              />
            </div>
          )}

          <div className="mt-10 pt-8 border-t border-[#E8EAED] grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="font-display text-[36px] font-semibold text-[#1E8E3E] tabular-nums leading-none">
                {study.metricPrimary}
              </div>
              <div className="mt-2 text-[14px] text-[#5F6368]">{study.metricPrimaryLabel}</div>
            </div>
            <div>
              <div className="font-display text-[36px] font-semibold text-[#1A73E8] tabular-nums leading-none">
                {study.metricSecondary}
              </div>
              <div className="mt-2 text-[14px] text-[#5F6368]">{study.metricSecondaryLabel}</div>
            </div>
            <div>
              <div className="text-[13px] font-semibold text-[#202124] mb-1.5">
                Channels deployed
              </div>
              <p className="text-[14px] text-[#5F6368]">{study.servicesUsed.join(' · ')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[960px] mx-auto px-6 space-y-10">
          <div>
            <h2 className="font-display text-[24px] font-semibold text-[#202124] mb-3">
              01. The Challenge
            </h2>
            <p className="text-[16px] leading-[1.75] text-[#3C4043]">{study.challenge}</p>
          </div>
          <div>
            <h2 className="font-display text-[24px] font-semibold text-[#202124] mb-3">
              02. Strategy & Engineering Execution
            </h2>
            <p className="text-[16px] leading-[1.75] text-[#3C4043]">{study.strategy}</p>
          </div>
          <div>
            <h2 className="font-display text-[24px] font-semibold text-[#202124] mb-3">
              03. Verified Outcome
            </h2>
            <p className="text-[16px] leading-[1.75] text-[#3C4043]">{study.summary}</p>
          </div>

          <div className="pt-8 border-t border-[#DADCE0] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/results')}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to all case studies
            </button>
            <button
              type="button"
              onClick={() => onNavigate(`/results/${nextStudy.id}`)}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
            >
              Next case study: {nextStudy.client}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <CtaBanner
        eyebrow="Replicate this playbook"
        title={`Explore a similar engagement for your ${study.industry.toLowerCase()} team`}
        description="We’ll pre-select the core disciplines behind this case study inside your free diagnostic request."
        primaryLabel="Request Similar Audit"
        onPrimary={() => {
          onApplyServices(study.servicesUsed);
          onNavigate('/contact');
        }}
      />
    </>
  );
}

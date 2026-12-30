import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { INSIGHT_GUIDES, InsightGuide } from '../data/agencyData';
import { ImageWithFallback } from './ImageWithFallback';

interface InsightsHubProps {
  onRequestAudit: () => void;
}

export function InsightsHub({ onRequestAudit }: InsightsHubProps) {
  const [activeGuide, setActiveGuide] = useState<InsightGuide | null>(null);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveGuide(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const [featured, ...rest] = INSIGHT_GUIDES;

  return (
    <section id="insights" className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
            Insights & playbooks
            <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
              ·
            </span>
            Open methodology guides
          </p>
          <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
            Transparent frameworks from our practitioners
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368]">
            Explore the exact checklists and technical playbooks our teams apply on client accounts—no
            email gate required.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <article
            onClick={() => setActiveGuide(featured)}
            className="lg:col-span-6 group rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
          >
            {featured.image && (
              <div className="aspect-[16/9] overflow-hidden border-b border-[#E8EAED]">
                <ImageWithFallback
                  src={featured.image}
                  alt={featured.title}
                  className="w-full h-full"
                  label={featured.category}
                />
              </div>
            )}
            <div className="p-7 sm:p-8 flex flex-col justify-between flex-1">
              <div>
                <p className="text-[12px] text-[#5F6368]">
                  {featured.category}
                  <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                    ·
                  </span>
                  {featured.updated}
                  <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                    ·
                  </span>
                  {featured.readTime}
                </p>
                <h3 className="mt-3 font-display text-[24px] font-semibold tracking-[-0.02em] leading-[1.22] text-[#202124]">
                  {featured.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#5F6368]">{featured.excerpt}</p>
              </div>
              <div className="mt-7 pt-5 border-t border-[#DADCE0] flex items-center justify-between gap-4">
                <span className="text-[13px] text-[#5F6368]">
                  <strong className="font-medium text-[#202124]">{featured.author}</strong> ·{' '}
                  {featured.authorRole}
                </span>
                <span className="inline-flex items-center gap-1 text-[14px] font-medium text-[#1A73E8] shrink-0">
                  Read guide
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </article>

          <div className="lg:col-span-6 flex flex-col gap-5">
            {rest.map((guide) => (
              <article
                key={guide.id}
                onClick={() => setActiveGuide(guide)}
                className="flex-1 group rounded-[24px] bg-white border border-[#DADCE0] p-6 sm:p-7 flex flex-col justify-between cursor-pointer transition-colors hover:bg-[#F8F9FA]"
              >
                <div>
                  <p className="text-[12px] text-[#5F6368]">
                    {guide.category}
                    <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                      ·
                    </span>
                    {guide.updated}
                    <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                      ·
                    </span>
                    {guide.readTime}
                  </p>
                  <h3 className="mt-2 font-display text-[19px] font-semibold tracking-[-0.015em] leading-[1.28] text-[#202124]">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.55] text-[#5F6368]">{guide.excerpt}</p>
                </div>
                <div className="mt-5 flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-[#5F6368]">{guide.author}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#1A73E8]">
                    Read guide
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {activeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202124]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
          onClick={() => setActiveGuide(null)}
        >
          <article
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-10 shadow-xl animate-panel-in"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E8EAED]">
              <div>
                <p className="text-[12px] font-medium text-[#1A73E8]">
                  {activeGuide.category}
                  <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                    ·
                  </span>
                  {activeGuide.updated}
                  <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                    ·
                  </span>
                  {activeGuide.readTime}
                </p>
                <h3
                  id="guide-modal-title"
                  className="mt-2 font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#202124]"
                >
                  {activeGuide.title}
                </h3>
                <p className="mt-2 text-[13px] text-[#5F6368]">
                  By {activeGuide.author}, {activeGuide.authorRole}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-[#F8F9FA] border border-[#E8EAED] p-5">
              <h4 className="font-display text-[14px] font-semibold text-[#202124] mb-3">
                Key takeaways
              </h4>
              <ul className="space-y-2">
                {activeGuide.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[14px] text-[#3C4043]">
                    <Check className="w-4 h-4 text-[#1E8E3E] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-6">
              {activeGuide.sections.map((section) => (
                <div key={section.heading}>
                  <h4 className="font-display text-[19px] font-semibold text-[#202124]">
                    {section.heading}
                  </h4>
                  <p className="mt-2 text-[15px] leading-[1.7] text-[#3C4043]">{section.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8EAED]">
              <h4 className="font-display text-[15px] font-semibold text-[#202124] mb-3">
                Quick implementation checklist
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px] text-[#3C4043]">
                {activeGuide.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1A73E8] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13px] text-[#5F6368]">
                Want our team to audit these exact items on your site?
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveGuide(null)}
                  className="h-10 px-5 rounded-full text-[14px] font-medium text-[#5F6368] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveGuide(null);
                    onRequestAudit();
                  }}
                  className="h-10 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
                >
                  Request Free Audit
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

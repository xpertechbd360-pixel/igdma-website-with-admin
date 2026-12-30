import { ArrowUpRight } from 'lucide-react';
import { WEBSITE_PAGES } from '../data/sitePlanData';
import { EngineeringBlueprint } from '../components/EngineeringBlueprint';

interface BlueprintPageProps {
  onNavigate: (path: string) => void;
}

export function BlueprintPage({ onNavigate }: BlueprintPageProps) {
  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
              Complete website plan · 14 routes & section drafts
            </p>
            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
              Full sitemap, page drafts & design blueprint
            </h1>
            <p className="mt-5 text-[16px] leading-[1.65] text-[#5F6368] max-w-[62ch]">
              Every page of this full digital marketing website is mapped below with its target
              search intent, primary conversion action, and section-by-section content draft. Click
              any live route to jump directly there.
            </p>
          </div>

          <div className="mt-12 space-y-5">
            {WEBSITE_PAGES.map((page) => {
              const targetRoute = page.route.includes(':slug')
                ? '/services/technical-seo'
                : page.route.includes(':id')
                  ? page.route.startsWith('/results')
                    ? '/results/northfield-devices'
                    : '/insights/technical-seo-checklist'
                  : page.route;

              return (
                <article
                  key={page.route}
                  className="rounded-[24px] bg-[#F8F9FA] border border-[#DADCE0] p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#DADCE0]">
                    <div>
                      <p className="font-mono text-[12px] text-[#1A73E8] font-medium">
                        {page.route}
                      </p>
                      <h2 className="mt-1 font-display text-[21px] font-semibold text-[#202124]">
                        {page.pageName}
                      </h2>
                      <p className="mt-1 text-[13px] text-[#5F6368]">
                        Intent: {page.intent} · Primary CTA: {page.primaryCta}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(targetRoute)}
                      className="inline-flex items-center gap-1 h-9 px-4 rounded-full bg-white border border-[#DADCE0] text-[13px] font-medium text-[#202124] hover:border-[#1A73E8] hover:text-[#1A73E8] transition-colors cursor-pointer shrink-0"
                    >
                      Open page
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {page.sections.map((section, idx) => (
                      <div key={section.name} className="space-y-1">
                        <h3 className="font-display text-[14px] font-semibold text-[#202124]">
                          <span className="font-mono text-[#5F6368] mr-1.5">0{idx + 1}.</span>
                          {section.name}
                        </h3>
                        <p className="text-[13px] leading-[1.55] text-[#5F6368]">
                          {section.draftCopy}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <EngineeringBlueprint />
    </>
  );
}

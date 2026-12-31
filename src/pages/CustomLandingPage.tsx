import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { mergeEntitySeo } from '../lib/seoEngine';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface CustomLandingPageProps {
  id: string;
  onNavigate: (path: string) => void;
}

export function CustomLandingPage({ id, onNavigate }: CustomLandingPageProps) {
  const { customPages, isAdmin, recordPageEvent } = useCms();
  const page = customPages.find((p) => p.id === id);

  if (!page || (page.status !== 'published' && !isAdmin)) {
    return (
      <section className="bg-white py-24">
        <div className="max-w-[720px] mx-auto px-6 text-center space-y-5">
          <p className="text-[13px] font-medium text-[#5F6368]">Page unavailable</p>
          <h1 className="font-display text-[32px] font-semibold text-[#202124] tracking-[-0.02em]">
            This page could not be found
          </h1>
          <p className="text-[15px] text-[#5F6368] leading-relaxed">
            The requested URL does not match a published page or has been unpublished by the site
            administrator.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Homepage
            </button>
          </div>
        </div>
      </section>
    );
  }

  const pageSeo = mergeEntitySeo(page.seo, 'WebPage');
  const howToSteps =
    pageSeo.schemaType === 'HowTo'
      ? pageSeo.howToSteps.filter((step) => step.name.trim() || step.text.trim())
      : [];
  const faqItems = pageSeo.faqs.filter((faq) => faq.question.trim() && faq.answer.trim());

  return (
    <>
      {page.status !== 'published' && isAdmin && (
        <div className="bg-[#FEF7E0] border-b border-[#F9AB00]/30 text-[#7A4F01] text-[12.5px] px-4 py-2 text-center">
          Admin draft preview — only signed-in administrators can view this unpublished page.
        </div>
      )}

      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className={page.heroImage ? 'lg:col-span-7' : 'lg:col-span-9'}>
              {page.eyebrow && (
                <p className="text-[13px] font-medium text-[#1A73E8] mb-3">{page.eyebrow}</p>
              )}
              <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.1] text-[clamp(2.1rem,3.8vw,3.25rem)]">
                {page.headline || page.title}
              </h1>
              {page.subheadline && (
                <p className="mt-5 text-[16.5px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
                  {page.subheadline}
                </p>
              )}
              {page.ctaLabel && (
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      void recordPageEvent(`/p/${page.id}`, 'cta_click');
                      onNavigate(page.ctaPath || '/contact');
                    }}
                    className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-[#1A73E8] text-white text-[15px] font-medium hover:bg-[#1765CC] cursor-pointer"
                  >
                    {page.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {page.heroImage && (
              <div className="lg:col-span-5">
                <div className="rounded-[24px] overflow-hidden border border-[#E8EAED] aspect-[4/3]">
                  <ImageWithFallback
                    src={page.heroImage}
                    alt={page.headline || page.title}
                    className="w-full h-full"
                    label={page.title}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {page.sections.length > 0 && (
        <section className="bg-[#F8F9FA] py-16 lg:py-20">
          <div className="max-w-[960px] mx-auto px-6 space-y-6">
            {page.sections.map((section, idx) => (
              <article
                key={`${section.heading}-${idx}`}
                className="rounded-2xl bg-white border border-[#DADCE0] p-7 sm:p-8 space-y-3"
              >
                {section.heading && (
                  <h2 className="font-display text-[22px] font-semibold tracking-[-0.015em] text-[#202124]">
                    {section.heading}
                  </h2>
                )}
                {section.body && (
                  <div className="text-[15.5px] leading-[1.7] text-[#3C4043] whitespace-pre-line">
                    {section.body}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {howToSteps.length > 0 && (
        <section className="bg-white border-t border-[#E8EAED] py-16">
          <div className="max-w-[960px] mx-auto px-6 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#1A73E8]">
                <CheckCircle2 className="w-4 h-4" />
                Step-by-step guide
              </div>
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#202124]">
                How it works
              </h2>
            </div>
            <div className="space-y-4">
              {howToSteps.map((step, idx) => (
                <div
                  key={`${step.name}-${idx}`}
                  className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] p-6 flex items-start gap-4"
                >
                  <div className="w-8 h-8 rounded-full bg-[#1A73E8] text-white text-[13px] font-semibold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div className="space-y-1.5">
                    {step.name && (
                      <h3 className="text-[16.5px] font-semibold text-[#202124]">{step.name}</h3>
                    )}
                    {step.text && (
                      <p className="text-[14.5px] leading-[1.65] text-[#5F6368] whitespace-pre-line">
                        {step.text}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {faqItems.length > 0 && (
        <section className="bg-white border-t border-[#E8EAED] py-16">
          <div className="max-w-[960px] mx-auto px-6 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#1A73E8]">
                <HelpCircle className="w-4 h-4" />
                Frequently asked questions
              </div>
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#202124]">
                Questions &amp; answers
              </h2>
            </div>
            <div className="space-y-3">
              {faqItems.map((faq, idx) => (
                <article
                  key={`${faq.question}-${idx}`}
                  className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] p-6 space-y-2"
                >
                  <h3 className="text-[16px] font-semibold text-[#202124]">{faq.question}</h3>
                  <p className="text-[14.5px] leading-[1.65] text-[#3C4043] whitespace-pre-line">
                    {faq.answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

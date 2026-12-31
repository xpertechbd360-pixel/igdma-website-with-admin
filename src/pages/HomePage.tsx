import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  CLIENT_BRANDS,
  HERO_METRICS,
  IMAGES,
  SERVICE_CATEGORIES,
  ServiceCategory,
  TESTIMONIALS,
} from '../data/agencyData';
import { useCms } from '../lib/cmsStore';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SeoArchitectureLab } from '../components/SeoArchitectureLab';
import { MotionReel } from '../components/MotionReel';
import { CtaBanner } from '../components/CtaBanner';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onSelectCategory: (category: ServiceCategory) => void;
}

export function HomePage({ onNavigate, onSelectCategory }: HomePageProps) {
  const { services, activeServices, activeCaseStudies, publishedPosts, pageControl, settings } =
    useCms();
  const spotlightStudies = [
    ...activeCaseStudies.filter((c) => c.featured),
    ...activeCaseStudies.filter((c) => !c.featured),
  ].slice(0, 2);
  const flagshipService = activeServices[0] ?? services[0];
  const heroMetrics = pageControl.heroMetrics.length > 0 ? pageControl.heroMetrics : HERO_METRICS;
  const clientBrands =
    pageControl.clientBrands.length > 0 ? pageControl.clientBrands : CLIENT_BRANDS;
  const leadTestimonial = pageControl.testimonials[0] ?? TESTIMONIALS[0];
  const categorySummary = SERVICE_CATEGORIES.filter((cat) => cat.id !== 'all').map((cat) => ({
    ...cat,
    count: activeServices.filter((s) => s.category === cat.id).length,
    preview: activeServices
      .filter((s) => s.category === cat.id)
      .slice(0, 2)
      .map((s) => s.title)
      .join(' · '),
  }));

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED]">
        <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] font-medium text-[#5F6368] mb-4">
                {settings.heroEyebrow}
              </p>

              <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.35rem,4.2vw,3.75rem)] max-w-xl">
                {settings.heroHeadline}
              </h1>

              <p className="mt-6 text-[16px] lg:text-[17px] leading-[1.65] text-[#5F6368] max-w-[56ch]">
                {settings.heroSubheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#1A73E8] text-white text-[15px] font-medium hover:bg-[#1765CC] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  Get Free Growth Audit
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-1.5 h-12 text-[15px] font-medium text-[#1A73E8] hover:text-[#174EA6] underline-offset-4 hover:underline transition-colors whitespace-nowrap cursor-pointer"
                >
                  Explore all {activeServices.length || services.length} services
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
                <ImageWithFallback
                  src={IMAGES.heroStudio}
                  alt="Sunlit IGDMA digital marketing and SEO studio"
                  priority
                  className="w-full h-full"
                  label="IGDMA Studio"
                />
              </div>
            </div>
          </div>

          <div className="mt-14 pt-10 border-t border-[#E8EAED] grid grid-cols-2 lg:grid-cols-4 gap-8">
            {heroMetrics.map((metric) => (
              <div key={metric.label} className="flex flex-col">
                <span className="font-display font-semibold text-[32px] lg:text-[36px] leading-none tracking-[-0.02em] text-[#202124] tabular-nums">
                  {metric.value}
                </span>
                <span className="mt-2.5 text-[14px] font-medium text-[#202124]">
                  {metric.label}
                </span>
                <span className="mt-1 text-[13px] text-[#5F6368]">{metric.context}</span>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-1 border-t border-[#E8EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-[12px] font-medium text-[#70757A] shrink-0">
              Trusted by marketing & product teams at
            </span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-display font-semibold text-[#5F6368]">
              {clientBrands.map((brand) => (
                <span key={brand} className="whitespace-nowrap">
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
                Complete marketing architecture
              </p>
              <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
                Six integrated practices. One revenue ledger.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1A73E8] hover:text-[#174EA6] whitespace-nowrap cursor-pointer"
            >
              Browse full directory
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flagshipService && (
              <article
                onClick={() => onNavigate(`/services/${flagshipService.id}`)}
                className="md:col-span-2 group rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch cursor-pointer hover:-translate-y-0.5 transition-transform duration-200"
              >
                <div className="sm:col-span-7 p-7 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] font-medium text-[#1A73E8]">
                      {flagshipService.metaNote}
                    </p>
                    <h3 className="mt-3 font-display text-[26px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#202124]">
                      {flagshipService.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.6] text-[#5F6368]">
                      {flagshipService.shortDescription}
                    </p>
                  </div>
                  <div className="mt-7 pt-5 border-t border-[#DADCE0] flex items-center justify-between gap-4">
                    <span className="text-[13px] font-medium text-[#202124]">
                      {flagshipService.typicalOutcome}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[14px] font-medium text-[#1A73E8] shrink-0">
                      Open page
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
                {flagshipService.image && (
                  <div className="sm:col-span-5 min-h-[240px]">
                    <ImageWithFallback
                      src={flagshipService.image}
                      alt={flagshipService.title}
                      className="w-full h-full"
                      label={flagshipService.title}
                    />
                  </div>
                )}
              </article>
            )}

            {categorySummary.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.id);
                  onNavigate('/services');
                }}
                className="text-left group rounded-[24px] bg-white border border-[#DADCE0] p-7 flex flex-col justify-between hover:bg-[#F8F9FA] transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-[12px] text-[#5F6368] tabular-nums">
                    {cat.count} services
                  </p>
                  <h3 className="mt-2 font-display text-[21px] font-semibold text-[#202124] tracking-[-0.015em]">
                    {cat.label}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-[#5F6368]">{cat.preview}</p>
                </div>
                <span className="mt-6 pt-4 border-t border-[#E8EAED] inline-flex items-center justify-between w-full text-[13px] font-medium text-[#1A73E8]">
                  <span>View practice</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <SeoArchitectureLab />

      <section className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#5F6368] mb-3">
                Verified outcomes · CRM reconciled
              </p>
              <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
                Recent client results
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/results')}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1A73E8] hover:text-[#174EA6] whitespace-nowrap cursor-pointer"
            >
              All case studies & industries
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {spotlightStudies.map((study) => (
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
                <div className="p-7 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-[12px] text-[#5F6368]">
                      {study.client}
                      <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                        ·
                      </span>
                      {study.timeframe}
                    </p>
                    <h3 className="mt-2.5 font-display text-[22px] font-semibold tracking-[-0.015em] leading-[1.25] text-[#202124]">
                      {study.headline}
                    </h3>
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
                    <ArrowUpRight className="w-5 h-5 text-[#1A73E8] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </article>
            ))}
          </div>

          {leadTestimonial && (
            <blockquote className="mt-12 pt-10 border-t border-[#E8EAED] max-w-3xl">
              <p className="text-[19px] leading-[1.6] text-[#202124]">“{leadTestimonial.quote}”</p>
              <footer className="mt-4 text-[13px] text-[#5F6368]">
                <strong className="font-semibold text-[#202124]">{leadTestimonial.author}</strong> ·{' '}
                {leadTestimonial.role} · {leadTestimonial.company}
              </footer>
            </blockquote>
          )}
        </div>
      </section>

      <MotionReel />

      <section className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
                The IGDMA Blog · Featured stories
              </p>
              <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
                Fresh research from our search &amp; data teams
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/insights')}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1A73E8] hover:text-[#174EA6] whitespace-nowrap cursor-pointer"
            >
              Visit The IGDMA Blog
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {(() => {
              const lead = publishedPosts[0];
              if (!lead) return null;
              const stacked = publishedPosts.slice(1, 4);
              return (
                <>
                  <article
                    onClick={() => onNavigate(`/insights/${lead.id}`)}
                    className="lg:col-span-6 group rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden flex flex-col cursor-pointer hover:-translate-y-0.5 transition-transform duration-200"
                  >
                    <div className="aspect-[16/10] overflow-hidden border-b border-[#E8EAED]">
                      <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                        <ImageWithFallback
                          src={lead.image}
                          alt={lead.title}
                          className="w-full h-full"
                          label={lead.category}
                        />
                      </div>
                    </div>
                    <div className="p-7 sm:p-8 flex flex-col justify-between flex-1">
                      <div>
                        <p className="text-[12px] text-[#5F6368]">
                          <span className="text-[#1A73E8] font-medium">Featured</span>
                          <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                            ·
                          </span>
                          {lead.category}
                          <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                            ·
                          </span>
                          {lead.publishedDate}
                        </p>
                        <h3 className="mt-2.5 font-display text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                          {lead.title}
                        </h3>
                        <p className="mt-3 text-[15px] leading-[1.6] text-[#5F6368]">
                          {lead.deck}
                        </p>
                      </div>
                      <div className="mt-6 pt-5 border-t border-[#DADCE0] flex items-center justify-between text-[13px]">
                        <span className="text-[#5F6368]">
                          {lead.author} · {lead.readTime}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#1A73E8]">
                          Read story
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </article>

                  <div className="lg:col-span-6 flex flex-col justify-between divide-y divide-[#E8EAED] border-y border-[#E8EAED]">
                    {stacked.map((story) => (
                      <article
                        key={story.id}
                        onClick={() => onNavigate(`/insights/${story.id}`)}
                        className="py-5 first:pt-4 last:pb-4 grid grid-cols-12 gap-5 items-center group cursor-pointer"
                      >
                        <div className="col-span-8 space-y-1.5">
                          <p className="text-[12px] text-[#5F6368]">
                            <span className="text-[#1A73E8] font-medium">{story.category}</span>
                            <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                              ·
                            </span>
                            {story.publishedDate}
                          </p>
                          <h3 className="font-display text-[18px] sm:text-[19px] font-semibold tracking-[-0.015em] leading-[1.28] text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                            {story.title}
                          </h3>
                          <p className="text-[13px] text-[#5F6368]">
                            {story.author} · {story.readTime}
                          </p>
                        </div>
                        <div className="col-span-4 rounded-[18px] overflow-hidden border border-[#E8EAED] aspect-[4/3]">
                          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                            <ImageWithFallback
                              src={story.image}
                              alt={story.title}
                              className="w-full h-full"
                              label={story.category}
                            />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </section>

      <CtaBanner
        eyebrow="Start with data, not retainers"
        title="Get a prioritized 90-day SEO & digital marketing audit"
        description="See our exact recommendations across crawl health, AI search citations, paid media efficiency, email retention, and GA4 accuracy before committing."
        primaryLabel="Request Free Audit"
        onPrimary={() => onNavigate('/contact')}
        secondaryLabel="View Pricing & Estimator"
        onSecondary={() => onNavigate('/pricing')}
      />
    </>
  );
}

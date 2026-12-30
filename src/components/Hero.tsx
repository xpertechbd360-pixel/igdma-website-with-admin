import { ArrowRight } from 'lucide-react';
import { CLIENT_BRANDS, HERO_METRICS, IMAGES } from '../data/agencyData';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroProps {
  onRequestAudit: () => void;
}

export function Hero({ onRequestAudit }: HeroProps) {
  return (
    <section id="top" className="bg-white border-b border-[#E8EAED]">
      <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-[13px] font-medium text-[#5F6368] tracking-normal mb-4">
              IGDMA · International Growth &amp; Digital Marketing Agency
            </p>

            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.35rem,4.2vw,3.75rem)] max-w-xl">
              Full-funnel marketing. Built to win search.
            </h1>

            <p className="mt-6 text-[16px] lg:text-[17px] leading-[1.65] text-[#5F6368] max-w-[56ch]">
              IGDMA combines Technical SEO, AI Search Optimization (GEO), Paid Search &amp; Social,
              Content Strategy, Digital PR, Email Automation, CRO, Web Development, and GA4
              Attribution inside one accountable growth partner.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onRequestAudit}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#1A73E8] text-white text-[15px] font-medium hover:bg-[#1765CC] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Free Growth Audit
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#services"
                className="inline-flex items-center gap-1.5 h-12 text-[15px] font-medium text-[#1A73E8] hover:text-[#174EA6] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
              >
                Explore all 18 services
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
              <ImageWithFallback
                src={IMAGES.heroStudio}
                alt="Sunlit IGDMA digital marketing and SEO studio with pale oak tables and architectural glass windows"
                priority
                className="w-full h-full"
                label="IGDMA Digital Marketing Studio"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 pt-10 border-t border-[#E8EAED] grid grid-cols-2 lg:grid-cols-4 gap-8">
          {HERO_METRICS.map((metric) => (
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

        <div className="mt-10 pt-7 border-t border-[#E8EAED] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-[12px] font-medium text-[#70757A] shrink-0">
            Trusted by marketing & product teams at
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-display font-semibold text-[#5F6368]">
            {CLIENT_BRANDS.map((brand) => (
              <span key={brand} className="whitespace-nowrap">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

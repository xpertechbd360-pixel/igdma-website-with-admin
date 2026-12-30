import { ArrowRight, Check } from 'lucide-react';
import { PRICING_TIERS } from '../data/sitePlanData';
import { GrowthEstimator } from '../components/GrowthEstimator';
import { FaqSection } from '../components/FaqSection';

interface PricingPageProps {
  onApplyPlan: (services: string[], budgetLabel: string) => void;
}

export function PricingPage({ onApplyPlan }: PricingPageProps) {
  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
              Transparent engagement models
            </p>
            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
              Flexible pricing aligned to pipeline growth
            </h1>
            <p className="mt-5 text-[16px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
              Start with a fixed-scope diagnostic sprint, or embed a dedicated multi-channel team
              across SEO, AI search, paid media, content, email, and CRO.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-[28px] border p-7 sm:p-8 flex flex-col justify-between ${
                  tier.highlighted
                    ? 'bg-[#F8F9FA] border-[#1A73E8]'
                    : 'bg-white border-[#DADCE0]'
                }`}
              >
                <div>
                  <p className="text-[12px] font-medium text-[#1A73E8]">{tier.badge}</p>
                  <h2 className="mt-2 font-display text-[22px] font-semibold text-[#202124]">
                    {tier.name}
                  </h2>
                  <div className="mt-5 flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-[36px] font-semibold tracking-[-0.02em] text-[#202124] leading-none">
                      {tier.priceLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[#5F6368]">{tier.billingNote}</p>
                  <p className="mt-4 text-[14px] leading-[1.6] text-[#5F6368]">{tier.summary}</p>

                  <ul className="mt-6 pt-6 border-t border-[#DADCE0] space-y-3 text-[14px] text-[#3C4043]">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#1E8E3E] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyPlan(tier.defaultServices, tier.budgetValue)}
                  className={`mt-8 w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                    tier.highlighted
                      ? 'bg-[#1A73E8] text-white hover:bg-[#1765CC]'
                      : 'bg-white border border-[#DADCE0] text-[#202124] hover:bg-[#F1F3F4]'
                  }`}
                >
                  Select this plan
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GrowthEstimator onApplyPlan={onApplyPlan} />
      <FaqSection />
    </>
  );
}

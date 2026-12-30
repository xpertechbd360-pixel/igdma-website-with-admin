import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';

type IndustryKey = 'saas' | 'ecommerce' | 'healthcare' | 'enterprise';
type GoalKey = 'seo' | 'full-funnel' | 'paid';

interface GrowthEstimatorProps {
  onApplyPlan: (services: string[], budgetLabel: string) => void;
}

const INDUSTRY_OPTIONS: { id: IndustryKey; label: string; roasLow: number; roasHigh: number }[] = [
  { id: 'saas', label: 'B2B SaaS & Cloud', roasLow: 2.6, roasHigh: 4.1 },
  { id: 'ecommerce', label: 'E-commerce & DTC', roasLow: 3.1, roasHigh: 4.8 },
  { id: 'healthcare', label: 'Healthcare & Local', roasLow: 2.8, roasHigh: 4.4 },
  { id: 'enterprise', label: 'Finance & Enterprise', roasLow: 2.4, roasHigh: 3.7 },
];

const GOAL_OPTIONS: {
  id: GoalKey;
  label: string;
  mix: { label: string; share: number; color: string }[];
  recommendedServices: string[];
  timeline: string;
}[] = [
  {
    id: 'seo',
    label: 'Organic & AI Search',
    mix: [
      { label: 'Technical SEO & Web Vitals', share: 40, color: 'bg-[#1A73E8]' },
      { label: 'Content & AI Search (GEO)', share: 35, color: 'bg-[#1E8E3E]' },
      { label: 'Digital PR & Link Building', share: 25, color: 'bg-[#5F6368]' },
    ],
    recommendedServices: [
      'Technical & Enterprise SEO',
      'AI Search & GEO Optimization',
      'Content Strategy & Editorial SEO',
      'Digital PR & Link Building',
    ],
    timeline: 'Compounding lift across months 4–12',
  },
  {
    id: 'full-funnel',
    label: 'Full-Funnel Growth',
    mix: [
      { label: 'SEO & AI Search', share: 35, color: 'bg-[#1A73E8]' },
      { label: 'Paid Search & Paid Social', share: 35, color: 'bg-[#1E8E3E]' },
      { label: 'Email, CRO & Analytics', share: 30, color: 'bg-[#5F6368]' },
    ],
    recommendedServices: [
      'Technical & Enterprise SEO',
      'Paid Search & Google Shopping',
      'Paid Social Advertising',
      'Conversion Rate Optimization (CRO)',
      'Email, SMS & Lifecycle Automation',
    ],
    timeline: 'Balanced momentum from month 1 to 12',
  },
  {
    id: 'paid',
    label: 'Fast Pipeline & Paid',
    mix: [
      { label: 'Paid Search & Shopping', share: 45, color: 'bg-[#1A73E8]' },
      { label: 'Paid Social & Creative', share: 30, color: 'bg-[#1E8E3E]' },
      { label: 'Landing Pages & Analytics', share: 25, color: 'bg-[#5F6368]' },
    ],
    recommendedServices: [
      'Paid Search & Google Shopping',
      'Paid Social Advertising',
      'Web Design, UX & Landing Pages',
      'Analytics, GA4 & Attribution',
    ],
    timeline: 'Initial conversion lift within 30–60 days',
  },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function GrowthEstimator({ onApplyPlan }: GrowthEstimatorProps) {
  const [monthlyBudget, setMonthlyBudget] = useState(15000);
  const [industry, setIndustry] = useState<IndustryKey>('saas');
  const [goal, setGoal] = useState<GoalKey>('full-funnel');

  const activeIndustry = INDUSTRY_OPTIONS.find((item) => item.id === industry) ?? INDUSTRY_OPTIONS[0];
  const activeGoal = GOAL_OPTIONS.find((item) => item.id === goal) ?? GOAL_OPTIONS[1];

  const estimate = useMemo(() => {
    const annualSpend = monthlyBudget * 12;
    const goalMultiplier = goal === 'seo' ? 1.15 : goal === 'full-funnel' ? 1.05 : 0.96;
    const lowRevenue = Math.round((annualSpend * activeIndustry.roasLow * goalMultiplier) / 1000) * 1000;
    const highRevenue = Math.round((annualSpend * activeIndustry.roasHigh * goalMultiplier) / 1000) * 1000;
    const tierLabel =
      monthlyBudget < 10000
        ? '$5k–$10k / month'
        : monthlyBudget < 25000
          ? '$10k–$25k / month'
          : monthlyBudget < 50000
            ? '$25k–$50k / month'
            : '$50k+ / month';

    return { annualSpend, lowRevenue, highRevenue, tierLabel };
  }, [monthlyBudget, activeIndustry, goal]);

  return (
    <section id="planner" className="bg-[#F8F9FA] border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
            Channel-mix planner
          </p>
          <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
            Estimate a realistic 12-month growth plan
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368]">
            Choose your industry, primary objective, and target monthly investment to inspect a
            suggested allocation across search, paid media, content, and conversion optimization.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8 flex flex-col justify-between gap-7">
            <div className="space-y-6">
              <div>
                <span className="block text-[13px] font-semibold text-[#202124] mb-3">
                  01. Select your industry
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {INDUSTRY_OPTIONS.map((item) => {
                    const active = industry === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setIndustry(item.id)}
                        className={`h-11 px-4 rounded-xl border text-[13px] font-medium transition-colors cursor-pointer text-left truncate ${
                          active
                            ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#174EA6]'
                            : 'bg-white border-[#DADCE0] text-[#5F6368] hover:border-[#202124] hover:text-[#202124]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-[13px] font-semibold text-[#202124] mb-3">
                  02. Primary growth focus
                </span>
                <div className="flex flex-wrap gap-2">
                  {GOAL_OPTIONS.map((item) => {
                    const active = goal === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setGoal(item.id)}
                        className={`px-4 py-2 rounded-full border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#202124] border-[#202124] text-white'
                            : 'bg-white border-[#DADCE0] text-[#5F6368] hover:border-[#202124] hover:text-[#202124]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <label htmlFor="budget-range" className="text-[13px] font-semibold text-[#202124]">
                    03. Monthly marketing investment
                  </label>
                  <span className="font-mono text-[18px] font-semibold text-[#1A73E8] tabular-nums">
                    {formatCurrency(monthlyBudget)}/mo
                  </span>
                </div>
                <input
                  id="budget-range"
                  type="range"
                  min={5000}
                  max={75000}
                  step={2500}
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                  className="w-full accent-[#1A73E8] cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-[12px] text-[#70757A] font-mono tabular-nums">
                  <span>$5k</span>
                  <span>$25k</span>
                  <span>$50k</span>
                  <span>$75k+</span>
                </div>
              </div>
            </div>

            <p className="text-[12px] leading-[1.55] text-[#70757A]">
              Benchmarks reflect typical IGDMA client ranges over 12 months. Exact projections
              are verified against your Search Console, CRM margins, and auction data during audit.
            </p>
          </div>

          <div className="lg:col-span-6 rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-8 flex flex-col justify-between gap-7">
            <div className="space-y-6">
              <div className="pb-6 border-b border-[#E8EAED]">
                <p className="text-[12px] font-medium text-[#5F6368]">
                  Illustrative 12-month attributed revenue range
                </p>
                <div className="mt-2 font-display text-[30px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#202124] tabular-nums leading-tight">
                  {formatCurrency(estimate.lowRevenue)} – {formatCurrency(estimate.highRevenue)}
                </div>
                <p className="mt-2 text-[13px] text-[#1E8E3E] font-medium">
                  {activeGoal.timeline} · {activeIndustry.label}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between text-[13px] font-semibold text-[#202124] mb-3">
                  <span>Suggested channel allocation</span>
                  <span className="font-mono text-[12px] font-normal text-[#5F6368] tabular-nums">
                    100%
                  </span>
                </div>

                <div className="w-full h-3 rounded-full overflow-hidden flex gap-0.5 bg-[#F1F3F4]">
                  {activeGoal.mix.map((segment) => (
                    <div
                      key={segment.label}
                      className={`${segment.color} h-full transition-all duration-300`}
                      style={{ width: `${segment.share}%` }}
                    />
                  ))}
                </div>

                <div className="mt-4 space-y-2.5">
                  {activeGoal.mix.map((segment) => (
                    <div
                      key={segment.label}
                      className="flex items-center justify-between text-[13px]"
                    >
                      <span className="flex items-center gap-2 text-[#3C4043]">
                        <span className={`w-2.5 h-2.5 rounded-sm ${segment.color} shrink-0`} />
                        {segment.label}
                      </span>
                      <span className="font-mono text-[#202124] tabular-nums">
                        {segment.share}% ({formatCurrency(Math.round((monthlyBudget * segment.share) / 100))})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8EAED]">
                <p className="text-[12px] font-semibold text-[#202124] mb-1.5">
                  Included priority services
                </p>
                <p className="text-[13px] text-[#5F6368] leading-[1.6]">
                  {activeGoal.recommendedServices.join(' · ')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onApplyPlan(activeGoal.recommendedServices, estimate.tierLabel)}
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] active:scale-[0.99] transition-all cursor-pointer"
            >
              Use this plan in my free audit
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

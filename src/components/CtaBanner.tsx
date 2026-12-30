import { ArrowRight } from 'lucide-react';

interface CtaBannerProps {
  eyebrow?: string;
  title: string;
  description: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function CtaBanner({
  eyebrow = 'Ready to grow with clarity',
  title,
  description,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}: CtaBannerProps) {
  return (
    <section className="bg-white py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-2.5">{eyebrow}</p>
            <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.75rem,3vw,2.35rem)]">
              {title}
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#5F6368]">{description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onPrimary}
              className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
            >
              {primaryLabel}
              <ArrowRight className="w-4 h-4" />
            </button>
            {secondaryLabel && onSecondary && (
              <button
                type="button"
                onClick={onSecondary}
                className="inline-flex items-center justify-center h-12 px-6 rounded-full border border-[#DADCE0] bg-white text-[14px] font-medium text-[#202124] hover:bg-[#F1F3F4] transition-colors whitespace-nowrap cursor-pointer"
              >
                {secondaryLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

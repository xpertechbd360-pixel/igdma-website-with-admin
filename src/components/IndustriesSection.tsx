import { INDUSTRIES } from '../data/agencyData';

export function IndustriesSection() {
  return (
    <section id="industries" className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-[#5F6368] mb-3">
            Vertical expertise
            <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
              ·
            </span>
            6 core industries
          </p>
          <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
            Playbooks tailored to how your buyers search
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {INDUSTRIES.map((industry) => (
            <div
              key={industry.id}
              className="pt-6 border-t border-[#DADCE0] flex flex-col justify-between gap-5"
            >
              <div>
                <h3 className="font-display text-[20px] font-semibold text-[#202124] tracking-[-0.015em]">
                  {industry.name}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[#5F6368]">
                  {industry.summary}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[12px] text-[#5F6368]">
                  {industry.focusChannels.join(' · ')}
                </p>
                <div className="flex items-baseline gap-2.5 tabular-nums">
                  <span className="font-display text-[24px] font-semibold text-[#1A73E8] leading-none">
                    {industry.proofStat}
                  </span>
                  <span className="text-[13px] text-[#3C4043]">{industry.proofContext}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

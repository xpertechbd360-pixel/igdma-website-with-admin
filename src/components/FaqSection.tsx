import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/agencyData';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section id="faq" className="bg-[#F8F9FA] border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5">
          <p className="text-[13px] font-medium text-[#1A73E8] mb-3">Frequently asked questions</p>
          <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
            Clear answers before we talk
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368]">
            Straightforward details on timelines, pricing models, AI search optimization, ownership,
            and how we embed alongside internal teams.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#DADCE0] border-y border-[#DADCE0]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-start justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="font-display text-[17px] font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#5F6368] shrink-0 mt-0.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#1A73E8]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-5 pr-8 text-[15px] leading-[1.65] text-[#5F6368] animate-panel-in">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

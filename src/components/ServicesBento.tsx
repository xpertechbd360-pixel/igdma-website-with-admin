import { useState, useEffect, useMemo } from 'react';
import { ArrowUpRight, Check, Plus, Search, X } from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  SERVICES,
  SPECIALIZED_SERVICES,
  ServiceCategory,
  ServiceItem,
} from '../data/agencyData';
import { ImageWithFallback } from './ImageWithFallback';

interface ServicesBentoProps {
  selectedServices: string[];
  onSelectServiceForAudit: (serviceTitle: string) => void;
  activeCategoryOverride?: ServiceCategory | null;
  onClearCategoryOverride?: () => void;
}

export function ServicesBento({
  selectedServices,
  onSelectServiceForAudit,
  activeCategoryOverride,
  onClearCategoryOverride,
}: ServicesBentoProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [query, setQuery] = useState('');
  const [activeModalService, setActiveModalService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    if (activeCategoryOverride) {
      setActiveCategory(activeCategoryOverride);
      setQuery('');
      onClearCategoryOverride?.();
    }
  }, [activeCategoryOverride, onClearCategoryOverride]);

  const filteredServices = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return SERVICES.filter((service) => {
      const matchesCategory = activeCategory === 'all' || service.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalized) return true;
      return (
        service.title.toLowerCase().includes(normalized) ||
        service.shortDescription.toLowerCase().includes(normalized) ||
        service.categoryLabel.toLowerCase().includes(normalized) ||
        service.stack.some((tool) => tool.toLowerCase().includes(normalized)) ||
        service.deliverables.some((item) => item.toLowerCase().includes(normalized))
      );
    });
  }, [activeCategory, query]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveModalService(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section id="services" className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#5F6368] mb-3">
              Full digital marketing capabilities
              <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                ·
              </span>
              18 core disciplines + 4 specialties
            </p>
            <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
              Every popular marketing channel, under one roof
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
              Hire us for a single flagship capability like Technical SEO or Google Ads, or combine
              organic, AI search, paid media, creative, lifecycle email, and CRO inside one unified
              growth roadmap.
            </p>
          </div>

          <div className="w-full lg:w-72 shrink-0">
            <label htmlFor="service-search" className="sr-only">
              Search digital marketing services
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#5F6368] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="service-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search SEO, Klaviyo, Meta, CRO..."
                className="w-full h-11 pl-10 pr-4 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124] placeholder:text-[#70757A] focus:bg-white focus:border-[#1A73E8] transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 border-b border-[#E8EAED] pb-4">
          <div
            role="tablist"
            aria-label="Filter digital marketing services"
            className="flex items-center gap-1 p-1 rounded-full bg-[#F1F3F4] overflow-x-auto max-w-full"
          >
            {SERVICE_CATEGORIES.map((category) => {
              const active = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-white text-[#202124] shadow-xs'
                      : 'text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          <span className="hidden md:inline-block text-[13px] text-[#5F6368] tabular-nums shrink-0">
            Showing {filteredServices.length} of {SERVICES.length}
          </span>
        </div>

        {filteredServices.length === 0 ? (
          <div className="mt-10 rounded-[24px] bg-[#F8F9FA] border border-[#DADCE0] p-12 text-center">
            <p className="font-display text-[18px] font-semibold text-[#202124]">
              No matching services for “{query}”
            </p>
            <p className="mt-2 text-[14px] text-[#5F6368]">
              Try searching for SEO, AI overview, Google Ads, email, Webflow, or analytics.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="mt-5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const isFlagshipWide = service.flagship && activeCategory === 'all' && !query.trim();
              const isSelected = selectedServices.includes(service.title);

              if (isFlagshipWide) {
                return (
                  <article
                    key={service.id}
                    onClick={() => setActiveModalService(service)}
                    className="md:col-span-2 group rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="sm:col-span-7 p-7 sm:p-8 flex flex-col justify-between">
                      <div>
                        <p className="text-[12px] font-medium text-[#1A73E8]">{service.metaNote}</p>
                        <h3 className="mt-3 font-display text-[26px] sm:text-[28px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#202124]">
                          {service.index}. {service.title}
                        </h3>
                        <p className="mt-3 text-[15px] leading-[1.65] text-[#5F6368]">
                          {service.shortDescription}
                        </p>
                      </div>

                      <div className="mt-7 pt-5 border-t border-[#DADCE0] flex flex-wrap items-center justify-between gap-4">
                        <span className="text-[13px] font-medium text-[#202124]">
                          {service.typicalOutcome}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-[#1A73E8] group-hover:translate-x-0.5 transition-transform">
                          View full scope
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>

                    {service.image && (
                      <div className="sm:col-span-5 min-h-[240px]">
                        <ImageWithFallback
                          src={service.image}
                          alt="Strategists reviewing technical SEO architecture diagrams"
                          className="w-full h-full"
                          label="Technical SEO Architecture"
                        />
                      </div>
                    )}
                  </article>
                );
              }

              return (
                <article
                  key={service.id}
                  onClick={() => setActiveModalService(service)}
                  className="group rounded-[24px] bg-white border border-[#DADCE0] p-7 flex flex-col justify-between cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F8F9FA]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[12px] text-[#5F6368]">
                      <span>
                        {service.categoryLabel}
                        <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                          ·
                        </span>
                        {service.metaNote}
                      </span>
                      {isSelected && (
                        <span className="text-[#1E8E3E] font-medium shrink-0">Added</span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-[20px] font-semibold tracking-[-0.015em] leading-[1.25] text-[#202124]">
                      {service.index}. {service.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.6] text-[#5F6368]">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8EAED] flex items-center justify-between gap-3">
                    <span className="text-[13px] font-medium text-[#202124] truncate">
                      {service.typicalOutcome}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#1A73E8] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-12 pt-10 border-t border-[#E8EAED]">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-[20px] font-semibold text-[#202124]">
                Additional specialized channels
              </h3>
              <p className="mt-1 text-[14px] text-[#5F6368]">
                Click any specialty to include it directly in your audit proposal.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SPECIALIZED_SERVICES.map((specialty) => {
              const selected = selectedServices.includes(specialty.title);
              return (
                <button
                  key={specialty.title}
                  type="button"
                  onClick={() => onSelectServiceForAudit(specialty.title)}
                  className={`text-left rounded-[20px] border p-5 transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                    selected
                      ? 'bg-[#E8F0FE] border-[#1A73E8]'
                      : 'bg-[#F8F9FA] border-[#DADCE0] hover:bg-white hover:border-[#1A73E8]'
                  }`}
                >
                  <div>
                    <p className="text-[12px] text-[#5F6368]">{specialty.note}</p>
                    <h4 className="mt-1.5 font-display text-[16px] font-semibold text-[#202124] leading-snug">
                      {specialty.title}
                    </h4>
                    <p className="mt-2 text-[13px] leading-[1.55] text-[#5F6368]">
                      {specialty.scope}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1A73E8]">
                    {selected ? (
                      <>
                        <Check className="w-4 h-4" />
                        Included in audit
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Add to audit
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {activeModalService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202124]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={() => setActiveModalService(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-white border border-[#DADCE0] shadow-xl animate-panel-in"
            onClick={(event) => event.stopPropagation()}
          >
            {activeModalService.image && (
              <div className="h-52 w-full overflow-hidden border-b border-[#E8EAED]">
                <ImageWithFallback
                  src={activeModalService.image}
                  alt={activeModalService.title}
                  className="w-full h-full"
                  label={activeModalService.title}
                />
              </div>
            )}

            <div className="p-7 sm:p-9">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[13px] text-[#1A73E8] font-medium">
                    {activeModalService.categoryLabel}
                    <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                      ·
                    </span>
                    {activeModalService.timeline}
                  </p>
                  <h3
                    id="service-modal-title"
                    className="mt-2 font-display text-[26px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#202124]"
                  >
                    {activeModalService.index}. {activeModalService.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalService(null)}
                  aria-label="Close service details"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-4 text-[15px] leading-[1.65] text-[#5F6368]">
                {activeModalService.fullDescription}
              </p>

              <p className="mt-4 text-[14px] text-[#202124]">
                <span className="font-semibold">Ideal for: </span>
                <span className="text-[#5F6368]">{activeModalService.whoItsFor}</span>
              </p>

              <div className="mt-7 pt-6 border-t border-[#E8EAED] grid grid-cols-1 md:grid-cols-12 gap-8">
                <div className="md:col-span-7">
                  <h4 className="font-display text-[14px] font-semibold text-[#202124] mb-3">
                    Core deliverables
                  </h4>
                  <ul className="space-y-2.5">
                    {activeModalService.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#3C4043]">
                        <Check className="w-4 h-4 text-[#1E8E3E] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5">
                  <h4 className="font-display text-[14px] font-semibold text-[#202124] mb-3">
                    How we execute
                  </h4>
                  <ol className="space-y-3 text-[13px] leading-[1.55] text-[#5F6368]">
                    {activeModalService.processSteps.map((step, idx) => (
                      <li key={step}>
                        <span className="font-mono text-[#1A73E8] font-medium mr-1.5">
                          0{idx + 1}.
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E8EAED] space-y-2">
                <h4 className="font-display text-[14px] font-semibold text-[#202124]">
                  {activeModalService.faq.question}
                </h4>
                <p className="text-[14px] leading-[1.6] text-[#5F6368]">
                  {activeModalService.faq.answer}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E8EAED] text-[13px] text-[#5F6368]">
                <span className="font-medium text-[#202124]">Tooling & Stack: </span>
                {activeModalService.stack.join(' · ')}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <div className="text-[13px] font-medium text-[#1E8E3E]">
                  {activeModalService.typicalOutcome}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveModalService(null)}
                    className="h-11 px-5 rounded-full text-[14px] font-medium text-[#5F6368] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectServiceForAudit(activeModalService.title);
                      setActiveModalService(null);
                    }}
                    className="h-11 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Include in Free Audit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

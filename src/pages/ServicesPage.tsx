import { useMemo, useState, useEffect } from 'react';
import { ArrowUpRight, Check, Plus, Search } from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  SPECIALIZED_SERVICES,
  ServiceCategory,
} from '../data/agencyData';
import { useCms } from '../lib/cmsStore';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { CtaBanner } from '../components/CtaBanner';

interface ServicesPageProps {
  selectedServices: string[];
  onNavigate: (path: string) => void;
  onAddServiceToAudit: (title: string) => void;
  initialCategory?: ServiceCategory | null;
  onClearInitialCategory?: () => void;
}

export function ServicesPage({
  selectedServices,
  onNavigate,
  onAddServiceToAudit,
  initialCategory,
  onClearInitialCategory,
}: ServicesPageProps) {
  const { activeServices } = useCms();
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>(initialCategory ?? 'all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (initialCategory) {
      setActiveCategory(initialCategory);
      onClearInitialCategory?.();
    }
  }, [initialCategory, onClearInitialCategory]);

  const filteredServices = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return activeServices.filter((service) => {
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
  }, [activeServices, activeCategory, query]);

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
                Services directory · 18 core disciplines + 4 specialties
              </p>
              <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
                Every digital marketing capability, engineered as one system
              </h1>
              <p className="mt-5 text-[16px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
                Click any discipline to open its complete service page—including deliverables,
                execution timeline, tooling stack, adjacent proof, and frequently asked questions.
              </p>
            </div>

            <div className="w-full lg:w-72 shrink-0">
              <label htmlFor="directory-search" className="sr-only">
                Search services
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#5F6368] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="directory-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search SEO, Klaviyo, Meta..."
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124] placeholder:text-[#70757A] focus:bg-white focus:border-[#1A73E8] transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between gap-4 border-b border-[#E8EAED] pb-4">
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
                    className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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
              Showing {filteredServices.length} of {activeServices.length}
            </span>
          </div>

          {filteredServices.length === 0 ? (
            <div className="mt-10 rounded-[24px] bg-[#F8F9FA] border border-[#DADCE0] p-12 text-center">
              <p className="font-display text-[18px] font-semibold text-[#202124]">
                No matching services for “{query}”
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('all');
                }}
                className="mt-5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] cursor-pointer"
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
                      onClick={() => onNavigate(`/services/${service.id}`)}
                      className="md:col-span-2 group rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch cursor-pointer hover:-translate-y-0.5 transition-transform duration-200"
                    >
                      <div className="sm:col-span-7 p-7 sm:p-8 flex flex-col justify-between">
                        <div>
                          <p className="text-[12px] font-medium text-[#1A73E8]">
                            {service.metaNote}
                          </p>
                          <h2 className="mt-3 font-display text-[26px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#202124]">
                            {service.index}. {service.title}
                          </h2>
                          <p className="mt-3 text-[15px] leading-[1.6] text-[#5F6368]">
                            {service.shortDescription}
                          </p>
                        </div>
                        <div className="mt-7 pt-5 border-t border-[#DADCE0] flex items-center justify-between gap-4">
                          <span className="text-[13px] font-medium text-[#202124]">
                            {service.typicalOutcome}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[14px] font-medium text-[#1A73E8] shrink-0">
                            Open service page
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                      {service.image && (
                        <div className="sm:col-span-5 min-h-[240px]">
                          <ImageWithFallback
                            src={service.image}
                            alt={service.title}
                            className="w-full h-full"
                            label={service.title}
                          />
                        </div>
                      )}
                    </article>
                  );
                }

                return (
                  <article
                    key={service.id}
                    onClick={() => onNavigate(`/services/${service.id}`)}
                    className="group rounded-[24px] bg-white border border-[#DADCE0] p-7 flex flex-col justify-between cursor-pointer hover:bg-[#F8F9FA] transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[12px] text-[#5F6368]">
                        <span>
                          {service.categoryLabel} · {service.metaNote}
                        </span>
                        {isSelected && (
                          <span className="text-[#1E8E3E] font-medium shrink-0">Added</span>
                        )}
                      </div>
                      <h2 className="mt-3 font-display text-[20px] font-semibold tracking-[-0.015em] leading-[1.25] text-[#202124]">
                        {service.index}. {service.title}
                      </h2>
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
        </div>
      </section>

      <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-xl mb-8">
            <h2 className="font-display text-[26px] font-semibold text-[#202124] tracking-[-0.02em]">
              Specialized add-on channels
            </h2>
            <p className="mt-2 text-[15px] text-[#5F6368]">
              Expand any engagement with retail media, mobile app store growth, B2B ABM, or online
              reputation protection.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SPECIALIZED_SERVICES.map((specialty) => {
              const selected = selectedServices.includes(specialty.title);
              return (
                <button
                  key={specialty.title}
                  type="button"
                  onClick={() => onAddServiceToAudit(specialty.title)}
                  className={`text-left rounded-[20px] border p-6 transition-colors cursor-pointer flex flex-col justify-between gap-5 ${
                    selected
                      ? 'bg-[#E8F0FE] border-[#1A73E8]'
                      : 'bg-white border-[#DADCE0] hover:border-[#1A73E8]'
                  }`}
                >
                  <div>
                    <p className="text-[12px] text-[#5F6368]">{specialty.note}</p>
                    <h3 className="mt-1.5 font-display text-[17px] font-semibold text-[#202124]">
                      {specialty.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-[1.55] text-[#5F6368]">
                      {specialty.scope}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1A73E8]">
                    {selected ? (
                      <>
                        <Check className="w-4 h-4" />
                        Added to audit
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Include in audit
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Not sure which services to prioritize first?"
        description="Use our interactive 12-month growth planner or request a diagnostic review tailored to your current stack and competitors."
        primaryLabel="Compare Pricing & Estimator"
        onPrimary={() => onNavigate('/pricing')}
        secondaryLabel="Request Free Audit"
        onSecondary={() => onNavigate('/contact')}
      />
    </>
  );
}

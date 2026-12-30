import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { ServiceCategory } from '../data/agencyData';
import { useCms } from '../lib/cmsStore';
import { CAREER_ROLES, SOLUTIONS_MODELS } from '../data/npAgencyData';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onSelectCategory?: (category: ServiceCategory) => void;
}

const MEGA_COLUMNS: {
  title: string;
  category: Exclude<ServiceCategory, 'all'>;
  serviceIds: string[];
}[] = [
  {
    title: 'SEO & AI Search',
    category: 'seo',
    serviceIds: [
      'technical-seo',
      'ai-search-geo',
      'ecommerce-seo',
      'local-seo',
      'international-seo',
    ],
  },
  {
    title: 'Paid Media',
    category: 'paid',
    serviceIds: ['paid-search-shopping', 'paid-social', 'programmatic-display'],
  },
  {
    title: 'Content, Social & Email',
    category: 'content',
    serviceIds: [
      'content-marketing',
      'digital-pr-links',
      'video-youtube-seo',
      'organic-social-media',
      'email-crm-automation',
      'influencer-affiliate',
    ],
  },
  {
    title: 'Web, CRO & Data',
    category: 'web',
    serviceIds: [
      'cro-experimentation',
      'web-design-landing-pages',
      'analytics-attribution',
      'web-performance',
    ],
  },
];

const COMPANY_LINKS = [
  { path: '/about', label: 'About & Leadership', desc: 'Story, principles & global offices' },
  { path: '/pricing', label: 'Pricing & Packages', desc: 'Transparent tiers & estimator' },
  {
    path: '/careers',
    label: `Careers`,
    desc: `${CAREER_ROLES.length} open roles · Remote & Gazipur HQ`,
  },
  { path: '/blueprint', label: 'Site Plan & Blueprint', desc: 'Full sitemap, drafts & tokens' },
];

export function Navbar({ currentPath, onNavigate, onSelectCategory }: NavbarProps) {
  const { activeServices, settings, integrations, recordPageEvent } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const ctaLabel = integrations.headerCtaLabel.trim() || 'Free Audit';
  const ctaPath = integrations.headerCtaPath.trim() || '/contact';

  const isActive = (linkPath: string) =>
    linkPath === '/'
      ? currentPath === '/'
      : currentPath === linkPath || currentPath.startsWith(`${linkPath}/`);

  const companyActive = ['/about', '/pricing', '/careers', '/blueprint'].some((p) =>
    isActive(p)
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMegaOpen(false);
        setCompanyOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMegaOpen(false);
        setCompanyOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const go = (path: string) => {
    setMegaOpen(false);
    setCompanyOpen(false);
    setMobileOpen(false);
    onNavigate(path);
  };

  const goCategory = (category: ServiceCategory) => {
    onSelectCategory?.(category);
    go('/services');
  };

  return (
    <header
      ref={headerRef}
      onMouseLeave={() => {
        setMegaOpen(false);
        setCompanyOpen(false);
      }}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E8EAED]"
    >
      {integrations.announcementEnabled && !bannerDismissed && integrations.announcementText.trim() && (
        <div className="bg-[#1A73E8] text-white text-[12px] px-4 py-1.5 flex items-center justify-center gap-3 relative">
          <span className="truncate">{integrations.announcementText}</span>
          {integrations.announcementCtaLabel.trim() && (
            <button
              type="button"
              onClick={() => {
                void recordPageEvent(currentPath, 'cta_click');
                go(integrations.announcementCtaPath.trim() || '/contact');
              }}
              className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {integrations.announcementCtaLabel} →
            </button>
          )}
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => setBannerDismissed(true)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {integrations.maintenanceNoticeEnabled && integrations.maintenanceNoticeText.trim() && (
        <div className="bg-[#FEF7E0] border-b border-[#F9AB00]/30 text-[#7A4F01] text-[12px] px-4 py-1 text-center">
          {integrations.maintenanceNoticeText}
        </div>
      )}

      <div className="max-w-[1200px] mx-auto h-16 px-6 flex items-center justify-between gap-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            go('/');
          }}
          aria-label="IGDMA Home"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
        >
          <img
            src="/src/assets/images/igdma-logo.png"
            alt="IGDMA logo"
            className="h-8 w-auto object-contain"
          />
          <span className="font-display text-[19px] font-bold tracking-tight text-[#202124]">
            {settings.brandName}
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center md:gap-4 lg:gap-7 text-[14px] font-medium h-full"
        >
          <a
            href="#/"
            aria-current={isActive('/') ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
            onMouseEnter={() => {
              setMegaOpen(false);
              setCompanyOpen(false);
            }}
            className={`inline-flex items-center whitespace-nowrap shrink-0 h-full relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#1A73E8] after:transition-all after:duration-200 ${
              isActive('/')
                ? 'text-[#202124] after:w-full'
                : 'text-[#5F6368] hover:text-[#202124] after:w-0 hover:after:w-full'
            }`}
          >
            Home
          </a>

          <button
            type="button"
            aria-expanded={megaOpen}
            onMouseEnter={() => {
              setMegaOpen(true);
              setCompanyOpen(false);
            }}
            onClick={() => {
              setMegaOpen((prev) => !prev);
              setCompanyOpen(false);
            }}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 h-full relative cursor-pointer after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#1A73E8] after:transition-all after:duration-200 ${
              isActive('/services') || megaOpen
                ? 'text-[#202124] after:w-full'
                : 'text-[#5F6368] hover:text-[#202124] after:w-0 hover:after:w-full'
            }`}
          >
            Services
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                megaOpen ? 'rotate-180 text-[#1A73E8]' : ''
              }`}
            />
          </button>

          <a
            href="#/solutions"
            aria-current={isActive('/solutions') ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('/solutions');
            }}
            onMouseEnter={() => {
              setMegaOpen(false);
              setCompanyOpen(false);
            }}
            className={`inline-flex items-center whitespace-nowrap shrink-0 h-full relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#1A73E8] after:transition-all after:duration-200 ${
              isActive('/solutions')
                ? 'text-[#202124] after:w-full'
                : 'text-[#5F6368] hover:text-[#202124] after:w-0 hover:after:w-full'
            }`}
          >
            Solutions
          </a>

          <a
            href="#/results"
            aria-current={isActive('/results') ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('/results');
            }}
            onMouseEnter={() => {
              setMegaOpen(false);
              setCompanyOpen(false);
            }}
            className={`inline-flex items-center whitespace-nowrap shrink-0 h-full relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#1A73E8] after:transition-all after:duration-200 ${
              isActive('/results')
                ? 'text-[#202124] after:w-full'
                : 'text-[#5F6368] hover:text-[#202124] after:w-0 hover:after:w-full'
            }`}
          >
            Work
          </a>

          <a
            href="#/tools"
            aria-current={isActive('/tools') ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('/tools');
            }}
            onMouseEnter={() => {
              setMegaOpen(false);
              setCompanyOpen(false);
            }}
            className={`inline-flex items-center whitespace-nowrap shrink-0 h-full relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#1A73E8] after:transition-all after:duration-200 ${
              isActive('/tools')
                ? 'text-[#202124] after:w-full'
                : 'text-[#5F6368] hover:text-[#202124] after:w-0 hover:after:w-full'
            }`}
          >
            Tools
          </a>

          <a
            href="#/insights"
            aria-current={isActive('/insights') ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              go('/insights');
            }}
            onMouseEnter={() => {
              setMegaOpen(false);
              setCompanyOpen(false);
            }}
            className={`inline-flex items-center whitespace-nowrap shrink-0 h-full relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#1A73E8] after:transition-all after:duration-200 ${
              isActive('/insights')
                ? 'text-[#202124] after:w-full'
                : 'text-[#5F6368] hover:text-[#202124] after:w-0 hover:after:w-full'
            }`}
          >
            Blog
          </a>

          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => {
              setCompanyOpen(true);
              setMegaOpen(false);
            }}
          >
            <button
              type="button"
              aria-expanded={companyOpen}
              onClick={() => {
                setCompanyOpen((prev) => !prev);
                setMegaOpen(false);
              }}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 h-full relative cursor-pointer after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#1A73E8] after:transition-all after:duration-200 ${
                companyActive || companyOpen
                  ? 'text-[#202124] after:w-full'
                  : 'text-[#5F6368] hover:text-[#202124] after:w-0 hover:after:w-full'
              }`}
            >
              Company
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  companyOpen ? 'rotate-180 text-[#1A73E8]' : ''
                }`}
              />
            </button>

            {companyOpen && (
              <div className="absolute right-0 top-16 w-72 rounded-b-[24px] bg-white border border-t-0 border-[#DADCE0] shadow-xl p-3 animate-panel-in">
                {COMPANY_LINKS.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => go(item.path)}
                    className="w-full text-left rounded-xl px-4 py-3 hover:bg-[#F8F9FA] transition-colors cursor-pointer block"
                  >
                    <div className="text-[14px] font-medium text-[#202124]">{item.label}</div>
                    <div className="text-[12px] text-[#5F6368] mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              void recordPageEvent(currentPath, 'cta_click');
              go(ctaPath);
            }}
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {ctaLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#202124] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Full-Width Services Mega-Menu */}
      {megaOpen && (
        <div
          role="region"
          aria-label="Services mega menu"
          className="hidden md:block absolute left-0 right-0 top-16 bg-white border-b border-[#DADCE0] shadow-xl animate-panel-in"
        >
          <div className="max-w-[1200px] mx-auto px-6 py-8">
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-9 grid grid-cols-4 gap-6">
                {MEGA_COLUMNS.map((column) => {
                  const items = column.serviceIds
                    .map((id) => activeServices.find((s) => s.id === id))
                    .filter((s): s is NonNullable<typeof s> => Boolean(s));

                  return (
                    <div key={column.title} className="space-y-3">
                      <button
                        type="button"
                        onClick={() => goCategory(column.category)}
                        className="font-display text-[13px] font-semibold text-[#1A73E8] hover:text-[#174EA6] cursor-pointer text-left block"
                      >
                        {column.title}
                      </button>
                      <ul className="space-y-1.5">
                        {items.map((service) => (
                          <li key={service.id}>
                            <button
                              type="button"
                              onClick={() => go(`/services/${service.id}`)}
                              className="w-full text-left py-1 text-[13px] text-[#3C4043] hover:text-[#1A73E8] transition-colors cursor-pointer leading-snug"
                            >
                              {service.title}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="col-span-3 pl-6 border-l border-[#E8EAED] flex flex-col justify-between gap-5">
                <div>
                  <p className="font-display text-[13px] font-semibold text-[#202124] mb-3">
                    Solutions by stage
                  </p>
                  <ul className="space-y-2">
                    {SOLUTIONS_MODELS.map((sol) => (
                      <li key={sol.id}>
                        <button
                          type="button"
                          onClick={() => go('/solutions')}
                          className="w-full text-left group cursor-pointer"
                        >
                          <div className="text-[13px] font-medium text-[#202124] group-hover:text-[#1A73E8]">
                            {sol.name}
                          </div>
                          <div className="text-[11px] text-[#70757A]">{sol.budgetRange}</div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => go('/tools')}
                  className="text-left rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] p-4 hover:border-[#1A73E8] transition-colors cursor-pointer"
                >
                  <div className="text-[13px] font-semibold text-[#202124] flex items-center justify-between gap-2">
                    Free Marketing Tools
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#1A73E8]" />
                  </div>
                  <p className="mt-1 text-[12px] text-[#5F6368]">
                    SERP Previewer, AI/SEO Checklist & Growth Planner
                  </p>
                </button>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[#E8EAED] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => go('/services')}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#202124] hover:text-[#1A73E8] cursor-pointer"
              >
                Explore all 18 services + 4 specialized channels
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => go('/contact')}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
              >
                Request a Free Multi-Channel Audit
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#E8EAED] px-6 py-4 space-y-1 shadow-lg max-h-[85vh] overflow-y-auto animate-panel-in">
          <button
            type="button"
            onClick={() => go('/')}
            className={`flex items-center w-full h-11 text-[15px] font-medium text-left cursor-pointer ${
              isActive('/') ? 'text-[#1A73E8]' : 'text-[#202124]'
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => setMobileServicesOpen((prev) => !prev)}
            className="w-full flex items-center justify-between h-11 text-[15px] font-medium text-[#202124] cursor-pointer"
          >
            <span>Services (18)</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {mobileServicesOpen && (
            <div className="pl-3 pb-3 space-y-3 border-b border-[#E8EAED]">
              {MEGA_COLUMNS.map((col) => (
                <div key={col.title}>
                  <button
                    type="button"
                    onClick={() => goCategory(col.category)}
                    className="text-[12px] font-semibold text-[#1A73E8] mb-1 block cursor-pointer"
                  >
                    {col.title}
                  </button>
                  <div className="space-y-1">
                    {col.serviceIds.map((id) => {
                      const s = activeServices.find((item) => item.id === id);
                      if (!s) return null;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => go(`/services/${s.id}`)}
                          className="block w-full text-left py-1.5 text-[14px] text-[#3C4043] cursor-pointer"
                        >
                          {s.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => go('/services')}
                className="text-[13px] font-medium text-[#1A73E8] pt-1 cursor-pointer"
              >
                View all services →
              </button>
            </div>
          )}

          {[
            { path: '/solutions', label: 'Solutions' },
            { path: '/results', label: 'Work & Case Studies' },
            { path: '/tools', label: 'Free Tools' },
            { path: '/insights', label: 'Blog' },
            { path: '/pricing', label: 'Pricing' },
            { path: '/about', label: 'About & Leadership' },
            { path: '/careers', label: `Careers (${CAREER_ROLES.length})` },
            { path: '/blueprint', label: 'Site Plan & Blueprint' },
          ].map((link) => (
            <button
              key={link.path}
              type="button"
              onClick={() => go(link.path)}
              className={`flex items-center w-full h-11 text-[15px] font-medium text-left cursor-pointer ${
                isActive(link.path) ? 'text-[#1A73E8]' : 'text-[#202124]'
              }`}
            >
              {link.label}
            </button>
          ))}

          <div className="pt-3 border-t border-[#E8EAED]">
            <button
              type="button"
              onClick={() => {
                void recordPageEvent(currentPath, 'cta_click');
                go(ctaPath);
              }}
              className="w-full h-11 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] cursor-pointer"
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

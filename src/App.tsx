/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { ArrowLeft, Wrench } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { ResultsPage } from './pages/ResultsPage';
import { CaseStudyDetailPage } from './pages/CaseStudyDetailPage';
import { ToolsPage } from './pages/ToolsPage';
import { InsightsPage } from './pages/InsightsPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';
import { CareersPage } from './pages/CareersPage';
import { ContactPage } from './pages/ContactPage';
import { BlueprintPage } from './pages/BlueprintPage';
import { CustomLandingPage } from './pages/CustomLandingPage';
import { AdminPage } from './pages/AdminPage';
import { RouteMatch, useHashRoute } from './lib/router';
import { CmsProvider, useCms } from './lib/cmsStore';
import { ServiceCategory } from './data/agencyData';
import { SeoHeadManager } from './components/SeoHeadManager';
import { PopupManager } from './components/PopupManager';

function resolvePageGateKey(route: RouteMatch): string | null {
  switch (route.page) {
    case 'home':
      return 'home';
    case 'services':
    case 'service-detail':
      return 'services';
    case 'solutions':
      return 'solutions';
    case 'results':
    case 'result-detail':
      return 'results';
    case 'tools':
      return 'tools';
    case 'insights':
    case 'insight-detail':
      return 'insights';
    case 'pricing':
      return 'pricing';
    case 'about':
      return 'about';
    case 'careers':
      return 'careers';
    case 'contact':
      return 'contact';
    case 'blueprint':
      return 'blueprint';
    default:
      return null;
  }
}

interface AppContentProps {
  path: string;
  route: RouteMatch;
  navigate: (to: string) => void;
  selectedServices: string[];
  selectedBudget: string;
  categoryOverride: ServiceCategory | null;
  setSelectedBudget: (budget: string) => void;
  setCategoryOverride: (category: ServiceCategory | null) => void;
  handleToggleService: (serviceTitle: string) => void;
  handleIncludeAndContact: (serviceTitle: string) => void;
  handleApplyPlan: (services: string[], budgetLabel: string) => void;
  handleApplyServicesOnly: (services: string[]) => void;
  handleClearCategoryOverride: () => void;
}

function AppContent({
  path,
  route,
  navigate,
  selectedServices,
  selectedBudget,
  categoryOverride,
  setSelectedBudget,
  setCategoryOverride,
  handleToggleService,
  handleIncludeAndContact,
  handleApplyPlan,
  handleApplyServicesOnly,
  handleClearCategoryOverride,
}: AppContentProps) {
  const { pageControl } = useCms();

  if (route.page === 'admin') {
    return <AdminPage onNavigate={navigate} />;
  }

  const gateKey = resolvePageGateKey(route);
  const gatedPage = gateKey ? pageControl.pages.find((p) => p.id === gateKey) : undefined;

  const renderMainContent = () => {
    if (gatedPage?.status === 'hidden') {
      return (
        <section className="bg-white py-24">
          <div className="max-w-[680px] mx-auto px-6 text-center space-y-5">
            <p className="text-[13px] font-medium text-[#5F6368]">Page unavailable</p>
            <h1 className="font-display text-[30px] font-semibold text-[#202124] tracking-[-0.02em]">
              This section is currently hidden
            </h1>
            <p className="text-[15px] text-[#5F6368] leading-relaxed">
              The {gatedPage.label} page is temporarily disabled in Page Control. Visit our homepage
              or request a growth audit directly.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Homepage
              </button>
            </div>
          </div>
        </section>
      );
    }

    if (gatedPage?.status === 'maintenance') {
      return (
        <section className="bg-white py-24">
          <div className="max-w-[680px] mx-auto px-6 text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF7E0] border border-[#F9AB00]/30 text-[#B06000] flex items-center justify-center mx-auto">
              <Wrench className="w-6 h-6" />
            </div>
            <h1 className="font-display text-[30px] font-semibold text-[#202124] tracking-[-0.02em]">
              {gatedPage.label} is undergoing scheduled updates
            </h1>
            <p className="text-[15px] text-[#5F6368] leading-relaxed">
              {gatedPage.maintenanceMessage ||
                'We are updating this section with fresh data and will restore access shortly.'}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Return to Homepage
              </button>
            </div>
          </div>
        </section>
      );
    }

    return (
      <>
        {route.page === 'home' && (
          <HomePage onNavigate={navigate} onSelectCategory={setCategoryOverride} />
        )}
        {route.page === 'services' && (
          <ServicesPage
            selectedServices={selectedServices}
            onNavigate={navigate}
            onAddServiceToAudit={handleIncludeAndContact}
            initialCategory={categoryOverride}
            onClearInitialCategory={handleClearCategoryOverride}
          />
        )}
        {route.page === 'service-detail' && (
          <ServiceDetailPage
            slug={route.slug}
            onNavigate={navigate}
            onIncludeInAudit={handleIncludeAndContact}
          />
        )}
        {route.page === 'solutions' && (
          <SolutionsPage onApplyPlan={handleApplyPlan} onNavigate={navigate} />
        )}
        {route.page === 'results' && <ResultsPage onNavigate={navigate} />}
        {route.page === 'result-detail' && (
          <CaseStudyDetailPage
            id={route.id}
            onNavigate={navigate}
            onApplyServices={handleApplyServicesOnly}
          />
        )}
        {route.page === 'tools' && (
          <ToolsPage onApplyPlan={handleApplyPlan} onNavigate={navigate} />
        )}
        {route.page === 'insights' && <InsightsPage onNavigate={navigate} />}
        {route.page === 'insight-detail' && (
          <ArticleDetailPage id={route.id} onNavigate={navigate} />
        )}
        {route.page === 'pricing' && <PricingPage onApplyPlan={handleApplyPlan} />}
        {route.page === 'about' && <AboutPage onNavigate={navigate} />}
        {route.page === 'careers' && <CareersPage />}
        {route.page === 'contact' && (
          <ContactPage
            selectedServices={selectedServices}
            onToggleService={handleToggleService}
            selectedBudget={selectedBudget}
            onBudgetChange={setSelectedBudget}
          />
        )}
        {route.page === 'blueprint' && <BlueprintPage onNavigate={navigate} />}
        {route.page === 'custom-page' && (
          <CustomLandingPage id={route.id} onNavigate={navigate} />
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#202124] flex flex-col">
      <Navbar
        currentPath={path}
        onNavigate={navigate}
        onSelectCategory={setCategoryOverride}
      />
      <main className="flex-1">{renderMainContent()}</main>
      <Footer
        currentPath={path}
        onNavigate={navigate}
        onSelectCategory={setCategoryOverride}
      />
      <PopupManager currentPath={path} onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  const { path, route, navigate } = useHashRoute();
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Technical & Enterprise SEO',
  ]);
  const [selectedBudget, setSelectedBudget] = useState('$10k–$25k / month');
  const [categoryOverride, setCategoryOverride] = useState<ServiceCategory | null>(null);

  const handleToggleService = useCallback((serviceTitle: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceTitle)
        ? prev.filter((item) => item !== serviceTitle)
        : [...prev, serviceTitle]
    );
  }, []);

  const handleIncludeAndContact = useCallback(
    (serviceTitle: string) => {
      setSelectedServices((prev) =>
        prev.includes(serviceTitle) ? prev : [...prev, serviceTitle]
      );
      navigate('/contact');
    },
    [navigate]
  );

  const handleApplyPlan = useCallback(
    (services: string[], budgetLabel: string) => {
      setSelectedServices(services);
      setSelectedBudget(budgetLabel);
      navigate('/contact');
    },
    [navigate]
  );

  const handleApplyServicesOnly = useCallback((services: string[]) => {
    setSelectedServices(services);
  }, []);

  const handleClearCategoryOverride = useCallback(() => {
    setCategoryOverride(null);
  }, []);

  return (
    <CmsProvider>
      <SeoHeadManager path={path} route={route} onNavigate={navigate} />
      <AppContent
        path={path}
        route={route}
        navigate={navigate}
        selectedServices={selectedServices}
        selectedBudget={selectedBudget}
        categoryOverride={categoryOverride}
        setSelectedBudget={setSelectedBudget}
        setCategoryOverride={setCategoryOverride}
        handleToggleService={handleToggleService}
        handleIncludeAndContact={handleIncludeAndContact}
        handleApplyPlan={handleApplyPlan}
        handleApplyServicesOnly={handleApplyServicesOnly}
        handleClearCategoryOverride={handleClearCategoryOverride}
      />
    </CmsProvider>
  );
}

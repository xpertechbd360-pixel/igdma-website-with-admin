/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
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
import { AdminPage } from './pages/AdminPage';
import { useHashRoute } from './lib/router';
import { CmsProvider } from './lib/cmsStore';
import { ServiceCategory } from './data/agencyData';
import { SeoHeadManager } from './components/SeoHeadManager';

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

  const isAdmin = route.page === 'admin';

  return (
    <CmsProvider>
      <SeoHeadManager path={path} route={route} onNavigate={navigate} />
      {isAdmin ? (
        <AdminPage onNavigate={navigate} />
      ) : (
        <div className="min-h-screen bg-white text-[#202124] flex flex-col">
          <Navbar
            currentPath={path}
            onNavigate={navigate}
            onSelectCategory={setCategoryOverride}
          />
          <main className="flex-1">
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
          </main>
          <Footer onNavigate={navigate} onSelectCategory={setCategoryOverride} />
        </div>
      )}
    </CmsProvider>
  );
}

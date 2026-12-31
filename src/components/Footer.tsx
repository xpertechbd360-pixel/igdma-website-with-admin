import { FormEvent, useState } from 'react';
import { ServiceCategory } from '../data/agencyData';
import { useCms } from '../lib/cmsStore';

interface FooterProps {
  currentPath?: string;
  onNavigate: (path: string) => void;
  onSelectCategory?: (category: ServiceCategory) => void;
}

export function Footer({ currentPath = '/', onNavigate, onSelectCategory }: FooterProps) {
  const { settings, integrations, pageControl, publishedCustomPages, addSubscriber } = useCms();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const socialLinks = [
    { label: 'Facebook', href: settings.facebook },
    { label: 'Instagram', href: settings.instagram },
    { label: 'YouTube', href: settings.youtube },
    { label: 'Pinterest', href: settings.pinterest },
  ].filter((item) => Boolean(item.href));

  const footerAgencyPages = [...pageControl.pages]
    .filter((p) => p.showInFooter && p.status !== 'hidden' && p.path !== '/services' && p.path !== '/contact')
    .sort((a, b) => a.navOrder - b.navOrder);

  const footerCustomPages = publishedCustomPages.filter((p) => p.showInFooter);

  const jumpToCategory = (category: ServiceCategory) => {
    onSelectCategory?.(category);
    onNavigate('/services');
  };

  const handleSubscribe = async (event: FormEvent) => {
    event.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await addSubscriber(cleaned, 'Footer Newsletter', currentPath);
      setSubscribed(true);
      setEmail('');
    } catch {
      setError('Could not complete subscription. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#F8F9FA] border-t border-[#E8EAED] py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 pb-12 border-b border-[#E8EAED]">
          <div className="col-span-2 md:col-span-4 space-y-5">
            <div>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-2.5 cursor-pointer hover:opacity-85 transition-opacity"
              >
                <img
                  src="/src/assets/images/igdma-logo.png"
                  alt="IGDMA logo"
                  className="h-8 w-auto object-contain"
                />
                <span className="font-display text-[20px] font-bold tracking-tight text-[#202124]">
                  {settings.brandName}
                </span>
              </button>
              <p className="mt-1 text-[12px] font-medium text-[#1A73E8]">{settings.fullName}</p>
              <p className="mt-3 text-[14px] leading-[1.6] text-[#5F6368] max-w-xs">
                {settings.tagline}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-medium text-[#5F6368]">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#1A73E8] transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-1">
              <p className="text-[13px] font-semibold text-[#202124] mb-2">
                {integrations.footerNewsletterHeading || 'Monthly Search & Growth Briefing'}
              </p>
              {subscribed ? (
                <p className="text-[13px] font-medium text-[#1E8E3E]">
                  You’re subscribed to our monthly briefing.
                </p>
              ) : (
                <form
                  onSubmit={(e) => void handleSubscribe(e)}
                  noValidate
                  className="flex gap-2 max-w-xs"
                >
                  <label htmlFor="footer-email" className="sr-only">
                    Email address for newsletter
                  </label>
                  <input
                    id="footer-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="flex-1 min-w-0 h-10 px-3.5 rounded-full bg-white border border-[#DADCE0] text-[13px] text-[#202124] placeholder:text-[#70757A] focus:border-[#1A73E8]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-10 px-4 rounded-full bg-[#202124] text-white text-[13px] font-medium hover:bg-[#3C4043] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
                  >
                    {submitting ? 'Joining…' : 'Join'}
                  </button>
                </form>
              )}
              {error && <p className="mt-1.5 text-[12px] text-[#D93025]">{error}</p>}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-[14px]">
            <h3 className="font-display font-semibold text-[#202124] mb-3">Services</h3>
            <button
              type="button"
              onClick={() => jumpToCategory('seo')}
              className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              SEO &amp; AI Search (GEO)
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('paid')}
              className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              Paid Search &amp; Social Ads
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('content')}
              className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              Content, Video &amp; Digital PR
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('social')}
              className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              Organic Social &amp; Email
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('web')}
              className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              Web Design &amp; CRO
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('data')}
              className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              GA4, Data &amp; Web Vitals
            </button>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-[14px]">
            <h3 className="font-display font-semibold text-[#202124] mb-3">Agency</h3>
            {footerAgencyPages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onNavigate(p.path)}
                className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
            {footerCustomPages.map((cp) => (
              <button
                key={cp.id}
                type="button"
                onClick={() => onNavigate(`/p/${cp.id}`)}
                className="block text-left text-[#5F6368] hover:text-[#202124] cursor-pointer"
              >
                {cp.navLabel || cp.title}
              </button>
            ))}
          </div>

          <div className="md:col-span-3 space-y-2.5 text-[14px]">
            <h3 className="font-display font-semibold text-[#202124] mb-3">Contact</h3>
            <a
              href={`mailto:${settings.email}`}
              className="block text-[#5F6368] hover:text-[#202124]"
            >
              {settings.email}
            </a>
            <a
              href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
              className="block text-[#5F6368] hover:text-[#202124] tabular-nums"
            >
              {settings.phone}
            </a>
            <a
              href={settings.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="block text-[#1E8E3E] font-medium hover:underline"
            >
              WhatsApp Chat
            </a>
            <p className="text-[13px] leading-[1.55] text-[#70757A] pt-1">{settings.address}</p>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="block text-left text-[#1A73E8] font-medium hover:text-[#174EA6] cursor-pointer pt-1"
            >
              Request Free Audit
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#5F6368]">
          <p>
            © {new Date().getFullYear()} {settings.brandName.toUpperCase()} — {settings.fullName}.
            All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>{settings.domain} · Gazipur, Bangladesh</span>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="text-[#1A73E8] font-medium hover:underline cursor-pointer"
            >
              Admin Panel
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

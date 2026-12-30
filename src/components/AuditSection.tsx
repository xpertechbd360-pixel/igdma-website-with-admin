import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SERVICES, SPECIALIZED_SERVICES } from '../data/agencyData';
import { useCms } from '../lib/cmsStore';

interface AuditSectionProps {
  selectedServices: string[];
  onToggleService: (serviceTitle: string) => void;
  selectedBudget: string;
  onBudgetChange: (budget: string) => void;
}

const BUDGET_TIERS = [
  '$5k–$10k / month',
  '$10k–$25k / month',
  '$25k–$50k / month',
  '$50k+ / month',
  'One-time audit or project',
];

const QUICK_SERVICE_OPTIONS = [
  ...SERVICES.map((s) => s.title),
  ...SPECIALIZED_SERVICES.map((s) => s.title),
];

export function AuditSection({
  selectedServices,
  onToggleService,
  selectedBudget,
  onBudgetChange,
}: AuditSectionProps) {
  const { addLead, recordPageEvent } = useCms();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [notes, setNotes] = useState('');
  const [showAllServices, setShowAllServices] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const visibleServiceOptions = showAllServices
    ? QUICK_SERVICE_OPTIONS
    : Array.from(
        new Set([
          ...SERVICES.slice(0, 8).map((s) => s.title),
          ...selectedServices,
        ])
      );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedWebsite = website.trim();

    if (!trimmedName) {
      setError('Please enter your name so our strategy lead knows who to contact.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }

    if (!trimmedWebsite || !trimmedWebsite.includes('.')) {
      setError('Please provide your website domain (for example, company.com).');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await addLead({
        name: trimmedName,
        email: trimmedEmail,
        website: trimmedWebsite,
        services: selectedServices,
        budget: selectedBudget,
        message: notes.trim(),
        source: 'Audit Form',
        status: 'New',
      });
      void recordPageEvent('/contact', 'audit_submit');
      setSubmitted(true);
    } catch {
      setError('Could not send your audit request right now. Please try again or email contact@igdma.com.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setWebsite('');
    setNotes('');
    setError(null);
  };

  return (
    <section id="audit" className="bg-white border-b border-[#E8EAED] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5">
          <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
            Free digital marketing & SEO audit
          </p>
          <h2 className="font-display font-semibold text-[#202124] tracking-[-0.025em] leading-[1.15] text-[clamp(1.85rem,3vw,2.65rem)]">
            Start with a real multi-channel diagnostic
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368]">
            We review your crawl health, Core Web Vitals field data, AI search citations, paid
            media waste, email retention gaps, and GA4 accuracy—then return a prioritized 90-day
            roadmap.
          </p>

          <dl className="mt-8 pt-8 border-t border-[#E8EAED] space-y-5 text-[14px]">
            <div>
              <dt className="font-semibold text-[#202124]">01. Initial audit snapshot</dt>
              <dd className="text-[#5F6368] mt-1">
                Delivered before our first call so every minute focuses on revenue opportunities.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#202124]">02. Senior specialists, zero handoffs</dt>
              <dd className="text-[#5F6368] mt-1">
                Speak directly with our Principal Search Engineer and Performance Media Lead.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#202124]">03. Flexible 90-day roadmap</dt>
              <dd className="text-[#5F6368] mt-1">
                Start with one priority channel or integrate full-funnel growth—no deceptive lock-ins.
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[28px] bg-[#F8F9FA] border border-[#DADCE0] p-7 sm:p-10">
            {submitted ? (
              <div className="py-6 animate-panel-in">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#E6F4EA] text-[#1E8E3E]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="mt-5 font-display text-[24px] font-semibold text-[#202124]">
                  Audit request received for {website}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#5F6368]">
                  Thank you, {name}. Our strategy team will send your initial diagnostic summary
                  and calendar link to{' '}
                  <span className="font-medium text-[#202124]">{email}</span> within one business
                  day.
                </p>

                <div className="mt-6 pt-5 border-t border-[#DADCE0] space-y-3 text-[14px]">
                  <div>
                    <p className="font-medium text-[#202124]">Estimated monthly tier:</p>
                    <p className="text-[#5F6368]">{selectedBudget}</p>
                  </div>
                  <div>
                    <p className="font-medium text-[#202124]">Included focus areas:</p>
                    <p className="text-[#5F6368]">
                      {selectedServices.length > 0
                        ? selectedServices.join(' · ')
                        : 'Technical & Enterprise SEO'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-8 h-11 px-6 rounded-full border border-[#DADCE0] bg-white text-[14px] font-medium text-[#202124] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
                >
                  Submit another domain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="audit-name"
                      className="block text-[13px] font-medium text-[#202124] mb-2"
                    >
                      Full name
                    </label>
                    <input
                      id="audit-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Patel"
                      className="w-full h-12 px-4 rounded-xl bg-white border border-[#DADCE0] text-[15px] text-[#202124] placeholder:text-[#80868B] focus:border-[#1A73E8] transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="audit-email"
                      className="block text-[13px] font-medium text-[#202124] mb-2"
                    >
                      Work email
                    </label>
                    <input
                      id="audit-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jordan@company.com"
                      className="w-full h-12 px-4 rounded-xl bg-white border border-[#DADCE0] text-[15px] text-[#202124] placeholder:text-[#80868B] focus:border-[#1A73E8] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="audit-website"
                      className="block text-[13px] font-medium text-[#202124] mb-2"
                    >
                      Website domain
                    </label>
                    <input
                      id="audit-website"
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full h-12 px-4 rounded-xl bg-white border border-[#DADCE0] text-[15px] text-[#202124] placeholder:text-[#80868B] focus:border-[#1A73E8] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="audit-budget"
                      className="block text-[13px] font-medium text-[#202124] mb-2"
                    >
                      Monthly budget range
                    </label>
                    <select
                      id="audit-budget"
                      value={selectedBudget}
                      onChange={(e) => onBudgetChange(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-white border border-[#DADCE0] text-[15px] text-[#202124] focus:border-[#1A73E8] transition-colors cursor-pointer"
                    >
                      {BUDGET_TIERS.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[13px] font-medium text-[#202124]">
                      Priority services ({selectedServices.length} selected)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAllServices((prev) => !prev)}
                      className="text-[12px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
                    >
                      {showAllServices
                        ? 'Show fewer'
                        : `Show all ${QUICK_SERVICE_OPTIONS.length} services`}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {visibleServiceOptions.map((title) => {
                      const active = selectedServices.includes(title);
                      return (
                        <button
                          key={title}
                          type="button"
                          onClick={() => onToggleService(title)}
                          aria-pressed={active}
                          className={`px-3.5 py-2 rounded-full border text-[13px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#174EA6]'
                              : 'bg-white border-[#DADCE0] text-[#5F6368] hover:border-[#202124] hover:text-[#202124]'
                          }`}
                        >
                          {title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="audit-notes"
                    className="block text-[13px] font-medium text-[#202124] mb-2"
                  >
                    Primary goal (optional)
                  </label>
                  <textarea
                    id="audit-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Upcoming redesign, AI search visibility, scaling Google Ads & Meta, Klaviyo flows..."
                    className="w-full p-4 rounded-xl bg-white border border-[#DADCE0] text-[15px] text-[#202124] placeholder:text-[#80868B] focus:border-[#1A73E8] transition-colors resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-[13px] font-medium text-[#D93025]">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-[13px] text-[#5F6368]">
                    Typical response under 1 business day
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-12 px-8 rounded-full bg-[#1A73E8] text-white text-[15px] font-medium hover:bg-[#1765CC] active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {submitting ? 'Sending…' : 'Request Free Audit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

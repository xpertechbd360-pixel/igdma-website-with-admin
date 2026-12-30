import { FormEvent, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { CAREER_ROLES, CareerRole } from '../data/npAgencyData';
import { SITE_IMAGES } from '../data/sitePlanData';
import { ImageWithFallback } from '../components/ImageWithFallback';

const DEPARTMENTS = ['All Roles', 'Search & AI', 'Paid Media', 'Content & PR', 'Engineering & Data'];

const BENEFITS = [
  {
    title: 'Senior-first pods',
    detail: 'Small collaborative teams with direct ownership—never bloated junior handoff chains.',
  },
  {
    title: 'Remote & Gazipur HQ',
    detail: 'Flexible work with our core team in Gazipur, Bangladesh and remote collaborators worldwide.',
  },
  {
    title: 'Learning & conference budget',
    detail: 'Annual stipend for technical courses, books, tooling certifications, and events.',
  },
  {
    title: 'Health & paid rest',
    detail: 'Comprehensive medical coverage, flexible PTO, and paid year-end studio closure.',
  },
];

export function CareersPage() {
  const [department, setDepartment] = useState('All Roles');
  const [activeRole, setActiveRole] = useState<CareerRole | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveRole(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleRoles =
    department === 'All Roles'
      ? CAREER_ROLES
      : CAREER_ROLES.filter((role) => role.department === department);

  const openApplication = (role: CareerRole) => {
    setActiveRole(role);
    setSubmitted(false);
    setError(null);
    setName('');
    setEmail('');
    setPortfolio('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!portfolio.trim()) {
      setError('Please include a LinkedIn, GitHub, or portfolio link.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
              Careers · {CAREER_ROLES.length} open roles
            </p>
            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
              Build the future of search and performance marketing
            </h1>
            <p className="mt-5 text-[17px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
              We hire curious engineers, strategists, editors, and media buyers who care deeply
              about craft, measurable truth, and shipping real work.
            </p>
          </div>

          <div className="mt-12 rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/9] max-h-[440px]">
            <ImageWithFallback
              src={SITE_IMAGES.aboutTeam}
              alt="IGDMA team collaborating around a sunlit studio table"
              className="w-full h-full"
              label="IGDMA Team"
            />
          </div>

          <div className="mt-12 pt-10 border-t border-[#E8EAED] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {BENEFITS.map((benefit) => (
              <div key={benefit.title}>
                <h2 className="font-display text-[17px] font-semibold text-[#202124]">
                  {benefit.title}
                </h2>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#5F6368]">{benefit.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F8F9FA] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <h2 className="font-display text-[28px] font-semibold text-[#202124] tracking-[-0.02em]">
              Open positions
            </h2>

            <div className="flex items-center gap-1 p-1 rounded-full bg-[#E8EAED] overflow-x-auto max-w-full">
              {DEPARTMENTS.map((dept) => {
                const active = department === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setDepartment(dept)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'bg-white text-[#202124] shadow-xs' : 'text-[#5F6368] hover:text-[#202124]'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            {visibleRoles.map((role) => (
              <article
                key={role.id}
                className="rounded-[24px] bg-white border border-[#DADCE0] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="max-w-2xl">
                  <p className="text-[12px] text-[#5F6368]">
                    {role.department} · {role.location} · {role.type}
                  </p>
                  <h3 className="mt-1.5 font-display text-[21px] font-semibold text-[#202124]">
                    {role.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#5F6368]">{role.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => openApplication(role)}
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  Apply now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202124]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveRole(null)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-white border border-[#DADCE0] p-7 sm:p-9 shadow-xl animate-panel-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E8EAED]">
              <div>
                <p className="text-[12px] font-medium text-[#1A73E8]">
                  {activeRole.department} · {activeRole.location}
                </p>
                <h3 className="mt-1 font-display text-[23px] font-semibold text-[#202124]">
                  {activeRole.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRole(null)}
                aria-label="Close application modal"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="py-8 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#E6F4EA] text-[#1E8E3E]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="mt-4 font-display text-[22px] font-semibold text-[#202124]">
                  Application received
                </h4>
                <p className="mt-2 text-[14px] text-[#5F6368]">
                  Thank you, {name}. Our hiring lead for {activeRole.department} will review your
                  profile and reach out to {email}.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveRole(null)}
                  className="mt-6 h-10 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div>
                  <p className="text-[13px] font-semibold text-[#202124] mb-2">Key expectations</p>
                  <ul className="space-y-1.5 text-[13px] text-[#5F6368]">
                    {activeRole.requirements.map((req) => (
                      <li key={req}>· {req}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <label htmlFor="apply-name" className="block text-[13px] font-medium text-[#202124] mb-1.5">
                    Full name
                  </label>
                  <input
                    id="apply-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-[14px] focus:bg-white focus:border-[#1A73E8]"
                  />
                </div>

                <div>
                  <label htmlFor="apply-email" className="block text-[13px] font-medium text-[#202124] mb-1.5">
                    Email address
                  </label>
                  <input
                    id="apply-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-[14px] focus:bg-white focus:border-[#1A73E8]"
                  />
                </div>

                <div>
                  <label htmlFor="apply-link" className="block text-[13px] font-medium text-[#202124] mb-1.5">
                    LinkedIn, GitHub, or portfolio URL
                  </label>
                  <input
                    id="apply-link"
                    type="text"
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full h-11 px-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] text-[14px] focus:bg-white focus:border-[#1A73E8]"
                  />
                </div>

                {error && <p className="text-[13px] text-[#D93025] font-medium">{error}</p>}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveRole(null)}
                    className="h-11 px-5 rounded-full text-[14px] font-medium text-[#5F6368] hover:bg-[#F1F3F4] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-11 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] cursor-pointer"
                  >
                    Submit application
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

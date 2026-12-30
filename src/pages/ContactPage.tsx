import { OFFICES, SITE_IMAGES } from '../data/sitePlanData';
import { useCms } from '../lib/cmsStore';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { AuditSection } from '../components/AuditSection';

interface ContactPageProps {
  selectedServices: string[];
  onToggleService: (serviceTitle: string) => void;
  selectedBudget: string;
  onBudgetChange: (budget: string) => void;
}

export function ContactPage({
  selectedServices,
  onToggleService,
  selectedBudget,
  onBudgetChange,
}: ContactPageProps) {
  const { settings } = useCms();

  const contactChannels = [
    {
      label: 'Email us',
      value: settings.email,
      href: `mailto:${settings.email}`,
      note: 'Direct replies from our strategy team',
    },
    {
      label: 'Phone',
      value: settings.phone,
      href: `tel:${settings.phone.replace(/[^\d+]/g, '')}`,
      note: 'Direct line · Gazipur, Bangladesh',
    },
    {
      label: 'WhatsApp',
      value: settings.whatsappDisplay,
      href: settings.whatsappUrl,
      note: 'Fastest way to start a conversation',
      external: true,
    },
  ];

  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] pt-16 pb-12">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
              Contact IGDMA · Free Audit Report
            </p>
            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
              Let’s start a conversation about your growth
            </h1>
            <p className="mt-5 text-[16px] leading-[1.65] text-[#5F6368] max-w-[56ch]">
              Whether you’re looking to improve search rankings, strengthen AI search visibility
              (GEO), attract more qualified visitors, or build a stronger digital presence, tell us
              about your business and we’ll respond with a practical plan.
            </p>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E8EAED]">
              {contactChannels.map((channel) => (
                <div key={channel.label} className="space-y-0.5 text-[13px]">
                  <div className="text-[#5F6368]">{channel.label}</div>
                  <a
                    href={channel.href}
                    target={channel.external ? '_blank' : undefined}
                    rel={channel.external ? 'noreferrer' : undefined}
                    className="block font-medium text-[#1A73E8] hover:underline tabular-nums break-words"
                  >
                    {channel.value}
                  </a>
                  <div className="text-[12px] text-[#70757A]">{channel.note}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/9]">
              <ImageWithFallback
                src={SITE_IMAGES.contactLounge}
                alt="Sunlit IGDMA consultation and strategy meeting lounge"
                className="w-full h-full"
                label="IGDMA Consultation Lounge"
              />
            </div>
          </div>
        </div>
      </section>

      <AuditSection
        selectedServices={selectedServices}
        onToggleService={onToggleService}
        selectedBudget={selectedBudget}
        onBudgetChange={onBudgetChange}
      />

      <section className="bg-[#F8F9FA] py-16">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {OFFICES.map((office, idx) => (
            <div key={office.city} className="space-y-1.5 text-[14px]">
              <h2 className="font-display text-[17px] font-semibold text-[#202124]">
                {office.city} · <span className="font-normal text-[#5F6368]">{office.region}</span>
              </h2>
              <p className="text-[#5F6368]">
                {idx === 0
                  ? settings.address
                  : idx === 1
                    ? `Phone & WhatsApp: ${settings.phone}`
                    : office.address}
              </p>
              <p className="text-[#70757A] text-[13px] tabular-nums">
                {idx === 0 ? settings.officeHours : idx === 1 ? `Email: ${settings.email}` : office.hours}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

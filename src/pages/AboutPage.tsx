import { LEADERSHIP_TEAM, OFFICES, OPERATING_PRINCIPLES, SITE_IMAGES } from '../data/sitePlanData';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { CtaBanner } from '../components/CtaBanner';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <>
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-[13px] font-medium text-[#1A73E8] mb-3">
              About IGDMA · International Growth &amp; Digital Marketing Agency
            </p>
            <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.25rem,4vw,3.4rem)]">
              Two friends, one vision: making digital growth clearer and smarter
            </h1>
            <p className="mt-5 text-[17px] leading-[1.65] text-[#5F6368] max-w-[64ch]">
              IGDMA began with two friends, <strong>Avijit Shill</strong> and{' '}
              <strong>Hridoy Hossain</strong>, who collaborated for over two years on real-world
              projects in technology, creativity, and digital growth. Today, IGDMA is an
              SEO-focused growth partner uniting professional expertise, strategic thinking, and
              AI-powered search visibility so business owners can stay ahead while focusing on
              running their business.
            </p>
          </div>

          <div className="mt-12 rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/9] max-h-[500px]">
            <ImageWithFallback
              src={SITE_IMAGES.aboutTeam}
              alt="IGDMA leadership and strategy team reviewing SEO and digital growth roadmaps"
              className="w-full h-full"
              label="IGDMA Growth Strategy Team"
            />
          </div>
        </div>
      </section>

      <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <h2 className="font-display text-[28px] font-semibold text-[#202124] tracking-[-0.02em] mb-10">
            How we operate
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {OPERATING_PRINCIPLES.map((item) => (
              <div key={item.index} className="pt-6 border-t border-[#DADCE0]">
                <span className="font-mono text-[13px] font-medium text-[#1A73E8] tabular-nums">
                  {item.index}.
                </span>
                <h3 className="mt-2 font-display text-[20px] font-semibold text-[#202124]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.65] text-[#5F6368]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-[13px] font-medium text-[#5F6368] mb-2">Founders &amp; leadership</p>
            <h2 className="font-display text-[28px] font-semibold text-[#202124] tracking-[-0.02em]">
              Work directly with the founders and specialists leading your growth
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {LEADERSHIP_TEAM.map((person) => (
              <div
                key={person.name}
                className="rounded-[24px] bg-[#F8F9FA] border border-[#DADCE0] p-7 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-[12px] text-[#5F6368]">
                    {person.role} · {person.location}
                  </p>
                  <h3 className="mt-1.5 font-display text-[21px] font-semibold text-[#202124]">
                    {person.name}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.6] text-[#5F6368]">{person.bio}</p>
                </div>
                <p className="text-[12px] font-medium text-[#1A73E8] pt-4 border-t border-[#DADCE0]">
                  {person.focus}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-16 pt-12 border-t border-[#E8EAED]">
            <h2 className="font-display text-[22px] font-semibold text-[#202124] mb-6">
              Office &amp; global coverage
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {OFFICES.map((office) => (
                <div key={office.city} className="space-y-1.5 text-[14px]">
                  <h3 className="font-display text-[17px] font-semibold text-[#202124]">
                    {office.city}
                  </h3>
                  <p className="text-[12px] font-medium text-[#1A73E8]">{office.region}</p>
                  <p className="text-[#5F6368]">{office.address}</p>
                  <p className="text-[#70757A] text-[13px] tabular-nums">
                    {office.hours} · {office.timezone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        eyebrow="Work with IGDMA"
        title="Ready to turn online visibility into measurable growth?"
        description="Get a free SEO, AI Search (GEO), and digital marketing audit report—or explore open opportunities to join our team."
        primaryLabel="Request Free Audit"
        onPrimary={() => onNavigate('/contact')}
        secondaryLabel="View Open Roles"
        onSecondary={() => onNavigate('/careers')}
      />
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, Link2, Printer } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { useBookmarks } from '../lib/useBookmarks';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { CtaBanner } from '../components/CtaBanner';

interface ArticleDetailPageProps {
  id: string;
  onNavigate: (path: string) => void;
}

interface TocItem {
  id: string;
  label: string;
  mobileLabel: string;
}

export function ArticleDetailPage({ id, onNavigate }: ArticleDetailPageProps) {
  const { posts, publishedPosts } = useCms();
  const article =
    posts.find((item) => item.id === id) ?? publishedPosts[0] ?? posts[0];
  const related = publishedPosts.filter((item) => item.id !== article.id).slice(0, 3);
  const { toggleBookmark, isBookmarked } = useBookmarks();
  const saved = isBookmarked(article.id);

  const [readMode, setReadMode] = useState<'full' | 'quick'>('full');
  const [copiedLink, setCopiedLink] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState('key-takeaways');

  const mobileTocRef = useRef<HTMLDivElement>(null);
  const mobileBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lockHorizontalSyncRef = useRef(false);
  const lockTimeoutRef = useRef<number | null>(null);

  const tocItems = useMemo<TocItem[]>(() => {
    const items: TocItem[] = [
      { id: 'key-takeaways', label: 'Key takeaways', mobileLabel: 'Key takeaways' },
    ];
    if (readMode === 'full') {
      article.sections.forEach((section, idx) => {
        items.push({
          id: `section-${idx}`,
          label: section.heading,
          mobileLabel: section.heading,
        });
      });
    }
    items.push({
      id: 'implementation-checklist',
      label: 'Implementation checklist',
      mobileLabel: 'Checklist',
    });
    return items;
  }, [article, readMode]);

  useEffect(() => {
    setReadMode('full');
    setActiveId('key-takeaways');
    if (mobileTocRef.current) {
      mobileTocRef.current.scrollLeft = 0;
    }
  }, [article.id]);

  useEffect(() => {
    if (!tocItems.some((item) => item.id === activeId)) {
      setActiveId(tocItems[0]?.id ?? 'key-takeaways');
    }
  }, [tocItems, activeId]);

  useEffect(() => {
    let rafId: number | null = null;

    const updateOnScroll = () => {
      rafId = null;

      // Global reading progress bar
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / scrollable));
      setProgress(pct);

      // Resolve section positions for scroll-spy & continuous mobile bar sync
      const activationOffset = window.innerWidth >= 1024 ? 140 : 156;
      const sectionPositions = tocItems.map((item) => {
        const el = document.getElementById(item.id);
        return {
          id: item.id,
          top: el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY,
        };
      });

      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 28;

      let currentIndex = 0;
      if (nearBottom && tocItems.length > 0) {
        currentIndex = tocItems.length - 1;
      } else {
        for (let i = 0; i < sectionPositions.length; i += 1) {
          if (sectionPositions[i].top <= activationOffset) {
            currentIndex = i;
          }
        }
      }

      const nextActiveId = tocItems[currentIndex]?.id ?? 'key-takeaways';
      setActiveId(nextActiveId);

      // Continuously scroll the mobile horizontal TOC bar to match vertical scrolling
      const bar = mobileTocRef.current;
      if (bar && !lockHorizontalSyncRef.current && window.innerWidth < 1024) {
        const maxScroll = Math.max(0, bar.scrollWidth - bar.clientWidth);
        if (maxScroll > 0) {
          const getCenteredLeft = (itemId: string) => {
            const btn = mobileBtnRefs.current[itemId];
            if (!btn) return 0;
            const target = btn.offsetLeft - bar.clientWidth / 2 + btn.offsetWidth / 2;
            return Math.min(maxScroll, Math.max(0, target));
          };

          let desiredLeft = getCenteredLeft(nextActiveId);

          if (currentIndex < sectionPositions.length - 1) {
            const currTop = sectionPositions[currentIndex].top;
            const nextTop = sectionPositions[currentIndex + 1].top;
            const span = nextTop - currTop;
            if (span > 0 && Number.isFinite(currTop) && Number.isFinite(nextTop)) {
              const segProgress = Math.min(
                1,
                Math.max(0, (activationOffset - currTop) / span)
              );
              const currCenter = getCenteredLeft(tocItems[currentIndex].id);
              const nextCenter = getCenteredLeft(tocItems[currentIndex + 1].id);
              desiredLeft = currCenter + (nextCenter - currCenter) * segProgress;
            }
          }

          bar.scrollLeft = Math.min(maxScroll, Math.max(0, desiredLeft));
        }
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [article.id, tocItems]);

  useEffect(() => {
    return () => {
      if (lockTimeoutRef.current !== null) {
        window.clearTimeout(lockTimeoutRef.current);
      }
    };
  }, []);

  const handleJumpTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (!el) return;

    setActiveId(targetId);

    // Temporarily pause continuous scroll sync so smooth click-jump lands cleanly
    lockHorizontalSyncRef.current = true;
    if (lockTimeoutRef.current !== null) {
      window.clearTimeout(lockTimeoutRef.current);
    }
    lockTimeoutRef.current = window.setTimeout(() => {
      lockHorizontalSyncRef.current = false;
    }, 650);

    const bar = mobileTocRef.current;
    const btn = mobileBtnRefs.current[targetId];
    if (bar && btn && window.innerWidth < 1024) {
      const maxScroll = Math.max(0, bar.scrollWidth - bar.clientWidth);
      const targetLeft = Math.min(
        maxScroll,
        Math.max(0, btn.offsetLeft - bar.clientWidth / 2 + btn.offsetWidth / 2)
      );
      bar.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }

    const offset = window.innerWidth >= 1024 ? 92 : 128;
    const targetTop = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <>
      {/* Compositor-only reading progress line */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 right-0 h-[2.5px] bg-[#E8EAED] z-30 pointer-events-none"
      >
        <div
          className="h-full bg-[#1A73E8] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <article className="bg-white border-b border-[#E8EAED] py-12 lg:py-16">
        <div className="max-w-[780px] mx-auto px-6">
          <nav
            aria-label="Breadcrumb"
            className="text-[13px] text-[#5F6368] mb-8 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[#202124] cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate('/insights')}
              className="hover:text-[#202124] cursor-pointer"
            >
              Blog
            </button>
            <span>/</span>
            <span className="text-[#202124] font-medium">{article.category}</span>
          </nav>

          <p className="text-[13px] text-[#5F6368] mb-3">
            <span className="font-medium text-[#1A73E8]">{article.category}</span>
            <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
              ·
            </span>
            {article.publishedDate}
            <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
              ·
            </span>
            {article.readTime}
          </p>

          <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.1] text-[clamp(2rem,4vw,3.1rem)]">
            {article.title}
          </h1>

          <p className="mt-5 text-[18px] leading-[1.6] text-[#5F6368]">{article.deck}</p>

          {/* Author & Reader Action Bar */}
          <div className="mt-8 pt-6 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-4">
            <div className="text-[14px]">
              <div className="font-semibold text-[#202124]">{article.author}</div>
              <div className="text-[13px] text-[#5F6368]">
                {article.authorRole} · {article.authorLocation}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleBookmark(article.id)}
                className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-[13px] font-medium transition-colors cursor-pointer ${
                  saved
                    ? 'bg-[#E8F0FE] border-[#1A73E8]/30 text-[#174EA6]'
                    : 'bg-white border-[#DADCE0] text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                {saved ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#5F6368] hover:text-[#202124] transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1E8E3E]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    Share
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                aria-label="Print article"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#DADCE0] bg-white text-[#5F6368] hover:text-[#202124] transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Wide Lead Visual */}
        <div className="max-w-[1040px] mx-auto px-6 mt-10">
          <div className="rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/9]">
            <ImageWithFallback
              src={article.image}
              alt={article.title}
              priority
              className="w-full h-full"
              label={article.category}
            />
          </div>
        </div>

        {/* Mobile sticky horizontal Table of Contents bar — shown starting at article content */}
        <div
          aria-label="Table of contents"
          className="lg:hidden sticky top-16 z-20 mt-8 bg-white/95 backdrop-blur-sm border-y border-[#E8EAED]"
        >
          <div
            ref={mobileTocRef}
            className="flex items-center gap-1 overflow-x-auto no-scrollbar px-4 py-2.5"
          >
            {tocItems.map((item) => {
              const active = activeId === item.id;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    mobileBtnRefs.current[item.id] = node;
                  }}
                  type="button"
                  onClick={() => handleJumpTo(item.id)}
                  aria-current={active ? 'location' : undefined}
                  className={`relative shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E8F0FE] text-[#174EA6] font-medium'
                      : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4]'
                  }`}
                >
                  {item.mobileLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-w-[1160px] mx-auto px-6 mt-8 lg:mt-12 lg:grid lg:grid-cols-[240px_minmax(0,780px)] lg:gap-12 xl:gap-16 lg:justify-center lg:items-start">
          {/* Desktop sticky left Table of Contents */}
          <aside
            aria-label="On this page"
            className="hidden lg:block sticky top-24 self-start"
          >
            <p className="font-display text-[12px] font-semibold uppercase tracking-[0.06em] text-[#5F6368] mb-3.5">
              On this page
            </p>
            <nav aria-label="Table of contents">
              <ul className="border-l border-[#E8EAED] space-y-0.5">
                {tocItems.map((item) => {
                  const active = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleJumpTo(item.id)}
                        aria-current={active ? 'location' : undefined}
                        className={`block w-full text-left -ml-px border-l-2 pl-4 py-1.5 text-[13.5px] leading-[1.45] transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1A73E8] text-[#1A73E8] font-medium'
                            : 'border-transparent text-[#5F6368] hover:text-[#202124] hover:border-[#DADCE0]'
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Main Article Column */}
          <div className="max-w-[780px] mx-auto lg:mx-0 w-full min-w-0">
            {/* Interactive Quick Scan vs Full Article Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#E8EAED]">
            <span className="text-[13px] text-[#5F6368]">Reading view</span>
            <div
              role="tablist"
              aria-label="Article reading mode"
              className="inline-flex items-center p-1 rounded-full bg-[#F1F3F4]"
            >
              <button
                role="tab"
                aria-selected={readMode === 'full'}
                type="button"
                onClick={() => setReadMode('full')}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  readMode === 'full'
                    ? 'bg-white text-[#202124] shadow-xs'
                    : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                Full Article
              </button>
              <button
                role="tab"
                aria-selected={readMode === 'quick'}
                type="button"
                onClick={() => setReadMode('quick')}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  readMode === 'quick'
                    ? 'bg-white text-[#202124] shadow-xs'
                    : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                60-sec Quick Scan
              </button>
            </div>
          </div>

          {/* Summary / Key Takeaways */}
          <div
            id="key-takeaways"
            className="scroll-mt-36 lg:scroll-mt-24 mt-8 rounded-[24px] bg-[#F8F9FA] border border-[#DADCE0] p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#DADCE0]">
              <div>
                <p className="text-[12px] font-medium text-[#1A73E8]">Highlight metric</p>
                <div className="mt-1 font-display text-[36px] font-semibold tracking-[-0.02em] text-[#202124] tabular-nums leading-none">
                  {article.keyStat.value}
                </div>
                <p className="mt-1.5 text-[14px] font-medium text-[#202124]">
                  {article.keyStat.label}
                </p>
              </div>
              <p className="text-[13px] leading-[1.55] text-[#5F6368] max-w-xs">
                {article.keyStat.context}
              </p>
            </div>

            <h2 className="mt-6 font-display text-[15px] font-semibold text-[#202124] mb-3">
              Key takeaways
            </h2>
            <ul className="space-y-2.5">
              {article.quickSummary.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[14px] leading-[1.6] text-[#3C4043]"
                >
                  <Check className="w-4 h-4 text-[#1E8E3E] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {readMode === 'full' && (
            <div className="mt-10 space-y-10 animate-panel-in">
              {article.sections.map((section, idx) => (
                <section
                  key={section.heading}
                  id={`section-${idx}`}
                  className="scroll-mt-36 lg:scroll-mt-24 space-y-4"
                >
                  <h2 className="font-display text-[24px] font-semibold tracking-[-0.015em] text-[#202124]">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 28)}
                      className="text-[16.5px] leading-[1.78] text-[#3C4043]"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {idx === 0 && (
                    <blockquote className="my-8 py-8 border-y border-[#E8EAED]">
                      <p className="font-display text-[22px] sm:text-[24px] font-medium leading-[1.4] text-[#202124] tracking-[-0.015em]">
                        “{article.pullQuote.text}”
                      </p>
                      <footer className="mt-3 text-[13px] text-[#5F6368]">
                        — {article.pullQuote.attribution}
                      </footer>
                    </blockquote>
                  )}
                </section>
              ))}
            </div>
          )}

          {/* Action Checklist */}
          <section
            id="implementation-checklist"
            className="scroll-mt-36 lg:scroll-mt-24 mt-10 pt-8 border-t border-[#E8EAED]"
          >
            <h2 className="font-display text-[20px] font-semibold text-[#202124] mb-4">
              Implementation checklist
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px] text-[#3C4043]">
              {article.checklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#1A73E8] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8 pt-6 border-t border-[#E8EAED] text-[13px] text-[#5F6368]">
            <span className="font-medium text-[#202124]">Topics: </span>
            {article.topics.join(' · ')}
          </div>

          <div className="mt-10 pt-8 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/insights')}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to The IGDMA Blog
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
            >
              Audit these items on my site
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          </div>
        </div>
      </article>

      {/* Related Stories */}
      <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <h2 className="font-display text-[24px] font-semibold text-[#202124] mb-8">
            Related stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <article
                key={item.id}
                onClick={() => onNavigate(`/insights/${item.id}`)}
                className="group rounded-[24px] bg-white border border-[#DADCE0] overflow-hidden cursor-pointer hover:-translate-y-0.5 transition-transform duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden border-b border-[#E8EAED]">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full"
                      label={item.category}
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-[12px] text-[#5F6368]">
                      <span className="text-[#1A73E8] font-medium">{item.category}</span> ·{' '}
                      {item.publishedDate}
                    </p>
                    <h3 className="mt-2 font-display text-[18px] font-semibold leading-[1.3] text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="px-6 pb-5 text-[12px] text-[#5F6368]">
                  {item.author} · {item.readTime}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Turn this checklist into shipped pull requests"
        description="Book a diagnostic review and our practitioners will prioritize these exact improvements by revenue impact."
        primaryLabel="Request Free Audit"
        onPrimary={() => onNavigate('/contact')}
      />
    </>
  );
}

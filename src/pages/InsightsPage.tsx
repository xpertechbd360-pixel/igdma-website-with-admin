import { FormEvent, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Bookmark, Search } from 'lucide-react';
import { BLOG_CATEGORIES, BlogCategory } from '../data/blogData';
import { useCms } from '../lib/cmsStore';
import { useBookmarks } from '../lib/useBookmarks';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { CtaBanner } from '../components/CtaBanner';

interface InsightsPageProps {
  onNavigate: (path: string) => void;
}

export function InsightsPage({ onNavigate }: InsightsPageProps) {
  const { publishedPosts } = useCms();
  const [activeCategory, setActiveCategory] = useState<BlogCategory>('All');
  const [query, setQuery] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);
  const { savedIds, toggleBookmark, isBookmarked } = useBookmarks();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedPosts.filter((article) => {
      if (activeCategory === 'Saved' && !savedIds.includes(article.id)) return false;
      if (
        activeCategory !== 'All' &&
        activeCategory !== 'Saved' &&
        article.category !== activeCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.deck.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q) ||
        article.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [publishedPosts, activeCategory, query, savedIds]);

  const showFeaturedLayout = activeCategory === 'All' && !query.trim();
  const featured = showFeaturedLayout
    ? publishedPosts.find((a) => a.featured) ?? publishedPosts[0] ?? null
    : null;
  const editorsPicks = showFeaturedLayout
    ? publishedPosts.filter((a) => a.editorsPick && a.id !== featured?.id)
    : [];
  const moreStories = showFeaturedLayout
    ? publishedPosts.filter(
        (a) => a.id !== featured?.id && !editorsPicks.some((p) => p.id === a.id)
      )
    : filtered;

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subEmail.trim())) {
      setSubError('Please enter a valid email address.');
      return;
    }
    setSubError(null);
    setSubscribed(true);
    setSubEmail('');
  };

  return (
    <>
      {/* Google Blog-Inspired Editorial Masthead */}
      <section className="bg-white border-b border-[#E8EAED] pt-14 pb-6 lg:pt-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#1A73E8] mb-2">
                The IGDMA Blog · Stories, research &amp; playbooks
              </p>
              <h1 className="font-display font-semibold text-[#202124] tracking-[-0.03em] leading-[1.08] text-[clamp(2.3rem,4.2vw,3.5rem)]">
                Ideas shaping search and modern growth
              </h1>
            </div>

            <div className="w-full lg:w-72 shrink-0">
              <label htmlFor="blog-search" className="sr-only">
                Search stories
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#5F6368] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="blog-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search stories, topics, authors..."
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[14px] text-[#202124] placeholder:text-[#70757A] focus:bg-white focus:border-[#1A73E8] transition-colors"
                />
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Blog categories"
            className="mt-10 flex items-center gap-6 overflow-x-auto"
          >
            {BLOG_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              const label =
                category === 'Saved' && savedIds.length > 0
                  ? `Saved (${savedIds.length})`
                  : category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`relative pb-3.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#1A73E8]' : 'text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#1A73E8]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Hero Story (The Keyword signature asymmetric split) */}
      {featured && (
        <section className="bg-white border-b border-[#E8EAED] py-12 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-6">
            <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div
                onClick={() => onNavigate(`/insights/${featured.id}`)}
                className="lg:col-span-7 rounded-[28px] overflow-hidden border border-[#E8EAED] aspect-[16/10] cursor-pointer"
              >
                <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                  <ImageWithFallback
                    src={featured.image}
                    alt={featured.title}
                    priority
                    className="w-full h-full"
                    label={featured.category}
                  />
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[13px] text-[#5F6368]">
                    <span className="font-medium text-[#1A73E8]">Featured story</span>
                    <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                      ·
                    </span>
                    <span>{featured.category}</span>
                    <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                      ·
                    </span>
                    <span>{featured.publishedDate}</span>
                  </p>

                  <h2
                    onClick={() => onNavigate(`/insights/${featured.id}`)}
                    className="mt-4 font-display text-[30px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-[1.12] text-[#202124] group-hover:text-[#1A73E8] transition-colors cursor-pointer"
                  >
                    {featured.title}
                  </h2>

                  <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368]">
                    {featured.deck}
                  </p>
                </div>

                <div className="pt-6 border-t border-[#E8EAED] flex items-center justify-between gap-4">
                  <div className="text-[13px] text-[#5F6368]">
                    <strong className="font-medium text-[#202124]">{featured.author}</strong>
                    <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                      ·
                    </span>
                    <span>{featured.readTime}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleBookmark(featured.id)}
                      aria-label={isBookmarked(featured.id) ? 'Remove bookmark' : 'Save story'}
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors cursor-pointer ${
                        isBookmarked(featured.id)
                          ? 'bg-[#E8F0FE] text-[#1A73E8]'
                          : 'text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isBookmarked(featured.id) ? 'fill-current' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/insights/${featured.id}`)}
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] transition-colors cursor-pointer"
                    >
                      Read
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* Editor's Picks Trio */}
      {showFeaturedLayout && editorsPicks.length > 0 && (
        <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex items-baseline justify-between gap-4 mb-10">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#202124]">
                Editor’s picks
              </h2>
              <span className="text-[13px] text-[#5F6368]">Deep dives & engineering notes</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {editorsPicks.map((article) => {
                const saved = isBookmarked(article.id);
                return (
                  <article
                    key={article.id}
                    className="group rounded-[24px] bg-white border border-[#DADCE0] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div
                        onClick={() => onNavigate(`/insights/${article.id}`)}
                        className="aspect-[16/10] overflow-hidden border-b border-[#E8EAED] cursor-pointer"
                      >
                        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                          <ImageWithFallback
                            src={article.image}
                            alt={article.title}
                            className="w-full h-full"
                            label={article.category}
                          />
                        </div>
                      </div>
                      <div className="p-6">
                        <p className="text-[12px] text-[#5F6368]">
                          <span className="text-[#1A73E8] font-medium">{article.category}</span>
                          <span aria-hidden="true" className="mx-2 text-[#DADCE0]">
                            ·
                          </span>
                          {article.publishedDate}
                        </p>
                        <h3
                          onClick={() => onNavigate(`/insights/${article.id}`)}
                          className="mt-2.5 font-display text-[20px] font-semibold tracking-[-0.015em] leading-[1.28] text-[#202124] group-hover:text-[#1A73E8] transition-colors cursor-pointer"
                        >
                          {article.title}
                        </h3>
                        <p className="mt-2.5 text-[14px] leading-[1.6] text-[#5F6368]">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-5 pt-4 border-t border-[#E8EAED] flex items-center justify-between gap-3 text-[12px] text-[#5F6368]">
                      <span>
                        {article.author} · {article.readTime}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(article.id)}
                        aria-label={saved ? 'Remove bookmark' : 'Save story'}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                          saved
                            ? 'bg-[#E8F0FE] text-[#1A73E8]'
                            : 'text-[#5F6368] hover:bg-[#F1F3F4]'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Filtered Grid / Latest Stories List */}
      <section className="bg-white border-b border-[#E8EAED] py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#202124]">
              {showFeaturedLayout
                ? 'More stories'
                : activeCategory === 'Saved'
                  ? 'Your saved stories'
                  : `${activeCategory} stories`}
            </h2>
            <span className="text-[13px] text-[#5F6368] tabular-nums">
              {moreStories.length} {moreStories.length === 1 ? 'article' : 'articles'}
            </span>
          </div>

          {moreStories.length === 0 ? (
            <div className="rounded-[24px] bg-[#F8F9FA] border border-[#DADCE0] p-12 text-center">
              <p className="font-display text-[19px] font-semibold text-[#202124]">
                {activeCategory === 'Saved'
                  ? 'No saved stories yet'
                  : `No stories matching “${query}”`}
              </p>
              <p className="mt-2 text-[14px] text-[#5F6368]">
                {activeCategory === 'Saved'
                  ? 'Tap the bookmark icon on any article to keep it handy for later.'
                  : 'Try another keyword or return to all stories.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setQuery('');
                }}
                className="mt-5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium cursor-pointer"
              >
                Browse all stories
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAED] border-y border-[#E8EAED]">
              {moreStories.map((article) => {
                const saved = isBookmarked(article.id);
                return (
                  <article
                    key={article.id}
                    className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center group"
                  >
                    <div className="md:col-span-8 space-y-2.5">
                      <p className="text-[12px] text-[#5F6368]">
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

                      <h3
                        onClick={() => onNavigate(`/insights/${article.id}`)}
                        className="font-display text-[22px] sm:text-[25px] font-semibold tracking-[-0.02em] leading-[1.22] text-[#202124] group-hover:text-[#1A73E8] transition-colors cursor-pointer"
                      >
                        {article.title}
                      </h3>

                      <p className="text-[15px] leading-[1.6] text-[#5F6368] max-w-[65ch]">
                        {article.deck}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center gap-5 text-[13px]">
                        <span className="text-[#5F6368]">
                          <strong className="font-medium text-[#202124]">{article.author}</strong> ·{' '}
                          {article.authorRole}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(article.id)}
                          className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                            saved ? 'text-[#1A73E8]' : 'text-[#5F6368] hover:text-[#202124]'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                          {saved ? 'Saved' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/insights/${article.id}`)}
                          className="inline-flex items-center gap-1 font-medium text-[#1A73E8] hover:text-[#174EA6] cursor-pointer"
                        >
                          Read article
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div
                      onClick={() => onNavigate(`/insights/${article.id}`)}
                      className="md:col-span-4 rounded-[20px] overflow-hidden border border-[#E8EAED] aspect-[16/10] cursor-pointer"
                    >
                      <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                        <ImageWithFallback
                          src={article.image}
                          alt={article.title}
                          className="w-full h-full"
                          label={article.category}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Google Blog Style Newsletter Strip */}
      <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-16">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#202124]">
              Get the latest search & growth notes in your inbox
            </h2>
            <p className="mt-2 text-[15px] text-[#5F6368]">
              One monthly dispatch written by our engineers and strategists. No spam, no recycled
              lists.
            </p>
          </div>

          {subscribed ? (
            <p className="text-[15px] font-medium text-[#1E8E3E]">
              Subscribed! Watch for the next monthly briefing.
            </p>
          ) : (
            <form onSubmit={handleSubscribe} noValidate className="w-full max-w-md space-y-2">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="blog-newsletter" className="sr-only">
                  Work email
                </label>
                <input
                  id="blog-newsletter"
                  type="email"
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="flex-1 h-12 px-5 rounded-full bg-white border border-[#DADCE0] text-[14px] focus:border-[#1A73E8]"
                />
                <button
                  type="submit"
                  className="h-12 px-7 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] transition-colors shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </div>
              {subError && <p className="text-[12px] text-[#D93025] pl-2">{subError}</p>}
            </form>
          )}
        </div>
      </section>

      <CtaBanner
        eyebrow="Open architecture"
        title="Inspect the full website plan & design blueprint"
        description="Explore all 14 routes, section drafts, color tokens, typography scale, motion curves, and JSON-LD schema powering IGDMA (igdma.com)."
        primaryLabel="Open Site Blueprint"
        onPrimary={() => onNavigate('/blueprint')}
        secondaryLabel="Request Free Audit"
        onSecondary={() => onNavigate('/contact')}
      />
    </>
  );
}
